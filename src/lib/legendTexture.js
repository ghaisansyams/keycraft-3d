import * as THREE from 'three'

const cache = new Map()
const PX = 224

/**
 * Legend rendered to a canvas. `aspect` is the decal's width/depth so wide
 * modifier caps don't stretch their text.
 */
export function legendTexture(label, color, aspect) {
  const a = Math.max(1, Math.round(aspect * 100) / 100)
  const key = `${label}|${color}|${a}`
  if (cache.has(key)) return cache.get(key)

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(PX * a)
  canvas.height = PX
  const ctx = canvas.getContext('2d')

  const long = label.length > 2
  ctx.fillStyle = color
  ctx.font = `600 ${long ? 60 : 92}px ui-sans-serif, -apple-system, "Segoe UI", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 2)

  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 8
  tex.colorSpace = THREE.SRGBColorSpace
  cache.set(key, tex)
  return tex
}
