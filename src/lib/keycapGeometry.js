import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { TessellateModifier } from 'three/examples/jsm/modifiers/TessellateModifier.js'

const KEY_H = 0.44
const TAPER = 0.84
const DISH = 0.055
const GAP = 0.08
const BEVEL = 0.03

/** Half-width the dish curve is normalised against — shared by cap and legend. */
const dishRef = (units) => ((units - GAP) * TAPER) / 2

/** Height of the dished top surface at a given (already tapered) x. */
function dishY(x, units) {
  const nx = THREE.MathUtils.clamp(x / dishRef(units), -1, 1)
  return KEY_H - DISH * (1 - nx * nx)
}

function roundedRect(w, d, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -d / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + d - r)
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d)
  s.lineTo(x + r, y + d)
  s.quadraticCurveTo(x, y + d, x, y + d - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

const cache = new Map()

/**
 * Keycap with its base at y=0 and a dished top around y=KEY_H.
 * `units` is the cap width in u (1u = one grid cell).
 *
 * ExtrudeGeometry triangulates its end caps from the outline alone, so the top
 * face has no interior vertices to displace. Tessellating first gives the dish
 * something to actually bend.
 */
export function keycapGeometry(units) {
  const key = units.toFixed(3)
  if (cache.has(key)) return cache.get(key)

  const w = units - GAP
  const d = 1 - GAP

  let geo = new THREE.ExtrudeGeometry(roundedRect(w - BEVEL * 2, d - BEVEL * 2, 0.07), {
    depth: KEY_H - BEVEL * 2,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelOffset: 0,
    bevelSegments: 3,
    curveSegments: 8,
  })

  geo.rotateX(-Math.PI / 2)
  geo.translate(0, BEVEL, 0)
  geo = new TessellateModifier(0.1, 12).modify(geo)

  // Taper the walls inward toward the top, then carve the dish into the face.
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i)
    let y = pos.getY(i)
    let z = pos.getZ(i)

    const shrink = THREE.MathUtils.lerp(1, TAPER, THREE.MathUtils.clamp(y / KEY_H, 0, 1))
    x *= shrink
    z *= shrink

    const topness = THREE.MathUtils.smoothstep(y, KEY_H - 0.09, KEY_H)
    y -= (KEY_H - dishY(x, units)) * topness

    pos.setXYZ(i, x, y, z)
  }
  pos.needsUpdate = true

  // Smooth the bevels but keep the silhouette edges crisp.
  const creased = toCreasedNormals(geo, THREE.MathUtils.degToRad(32))
  cache.set(key, creased)
  return creased
}

const legendCache = new Map()

/** Width/depth of the legend decal, inset so it never spills onto the bevel. */
export function legendSize(units) {
  return [dishRef(units) * 2 - 0.05, (1 - GAP) * TAPER - 0.05]
}

/**
 * A plane that hugs the dished top face, so legends curve with the cap instead
 * of hovering over it as a flat decal.
 */
export function legendGeometry(units) {
  const key = units.toFixed(3)
  if (legendCache.has(key)) return legendCache.get(key)

  const [w, d] = legendSize(units)
  const geo = new THREE.PlaneGeometry(w, d, 16, 8)
  geo.rotateX(-Math.PI / 2)

  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, dishY(pos.getX(i), units) + 0.004)
  }
  pos.needsUpdate = true
  geo.computeVertexNormals()

  legendCache.set(key, geo)
  return geo
}

export { KEY_H, TAPER, GAP }
