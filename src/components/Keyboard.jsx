import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { KEYS, KEY_BY_CODE } from '../lib/layout'
import { keycapGeometry, legendGeometry, legendSize } from '../lib/keycapGeometry'
import { legendTexture } from '../lib/legendTexture'
import { playKey } from '../lib/audio'
import { useStore } from '../store'

const TRAVEL = 0.17
const CASE_TOP = 0.1
const BASE_Y = 0.06

// Deterministic per-key detune so a held-down row doesn't sound like one loop.
// Bigger caps get a lower body tone, the way they actually do.
function pitchFor(k) {
  let h = 0
  for (let i = 0; i < k.code.length; i++) h = (h * 31 + k.code.charCodeAt(i)) >>> 0
  return (0.92 + (h % 17) / 100) / (1 + (k.units - 1) * 0.08)
}

function Keycap({ k, cw, groupRef, onDown, onUp }) {
  const geo = useMemo(() => keycapGeometry(k.units), [k.units])
  const legendGeo = useMemo(() => legendGeometry(k.units), [k.units])
  const showLegends = useStore((s) => s.legends)

  const capColor = k.mod ? cw.accent : cw.keycap
  const legendColor = k.mod ? cw.accentLegend : cw.legend
  const tex = useMemo(() => {
    if (!k.label) return null
    const [w, d] = legendSize(k.units)
    return legendTexture(k.label, legendColor, w / d)
  }, [k.label, legendColor, k.units])

  return (
    <group ref={groupRef} position={[k.x, BASE_Y, k.z]}>
      <mesh
        geometry={geo}
        castShadow
        receiveShadow
        onPointerDown={(e) => {
          e.stopPropagation()
          onDown(k.code)
        }}
        onPointerUp={(e) => {
          e.stopPropagation()
          onUp(k.code)
        }}
        onPointerOut={() => onUp(k.code)}
      >
        <meshStandardMaterial color={capColor} roughness={0.52} metalness={0.02} />
      </mesh>

      {showLegends && tex && (
        <mesh geometry={legendGeo} raycast={() => null}>
          <meshStandardMaterial
            map={tex}
            transparent
            depthWrite={false}
            roughness={0.45}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  )
}

export default function Keyboard() {
  const cw = useStore((s) => s.colorway())
  const sw = useStore((s) => s.switchProfile())
  const glow = useStore((s) => s.glow)

  const groups = useRef([])
  const down = useRef(new Set())
  const swRef = useRef(sw)
  swRef.current = sw

  const press = (code) => {
    if (down.current.has(code)) return
    const k = KEY_BY_CODE.get(code)
    if (!k) return
    down.current.add(code)
    playKey(swRef.current, pitchFor(k), true)
  }

  const release = (code) => {
    if (!down.current.has(code)) return
    down.current.delete(code)
    const k = KEY_BY_CODE.get(code)
    if (k) playKey(swRef.current, pitchFor(k), false)
  }

  // Typing on the real keyboard drives the 3D one.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!KEY_BY_CODE.has(e.code)) return
      // Only swallow keys that would scroll or navigate, and only when no UI
      // control has focus — Tab must stay free or the page can't be tabbed.
      const bare = e.target === document.body
      if (bare && (e.code === 'Space' || e.code === 'Backspace')) e.preventDefault()
      press(e.code)
    }
    const onKeyUp = (e) => release(e.code)
    const onBlur = () => [...down.current].forEach(release)
    const onPointerUp = () => [...down.current].forEach(release)

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    window.addEventListener('pointerup', onPointerUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  // One frame loop for all 61 caps instead of 61 subscriptions.
  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.0008, dt)
    for (let i = 0; i < KEYS.length; i++) {
      const g = groups.current[i]
      if (!g) continue
      const target = down.current.has(KEYS[i].code) ? BASE_Y - TRAVEL : BASE_Y
      g.position.y = THREE.MathUtils.lerp(g.position.y, target, k)
    }
  })

  return (
    <group rotation={[0.07, 0, 0]}>
      <RoundedBox
        args={[15.7, 0.95, 5.7]}
        radius={0.14}
        smoothness={4}
        creaseAngle={0.5}
        position={[0, CASE_TOP - 0.95 / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={cw.case} roughness={0.34} metalness={0.55} />
      </RoundedBox>

      {/* Plate sits flush with the case lip so it shows through the key gaps. */}
      <RoundedBox
        args={[15.16, 0.9, 5.16]}
        radius={0.06}
        smoothness={3}
        position={[0, CASE_TOP + 0.001 - 0.9 / 2, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={cw.plate} roughness={0.75} metalness={0.1} />
      </RoundedBox>

      {KEYS.map((k, i) => (
        <Keycap
          key={k.id}
          k={k}
          cw={cw}
          groupRef={(el) => (groups.current[i] = el)}
          onDown={press}
          onUp={release}
        />
      ))}

      {glow &&
        [-5.6, -1.9, 1.9, 5.6].map((x) => (
          <pointLight
            key={x}
            position={[x, -1.05, 0]}
            color={cw.glow}
            intensity={16}
            distance={8}
            decay={2}
          />
        ))}
    </group>
  )
}
