import { useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import {
  OrbitControls,
  Environment,
  Lightformer,
  ContactShadows,
  PerspectiveCamera,
} from '@react-three/drei'
import * as THREE from 'three'
import Keyboard from './Keyboard'

// The board floats a little so the underglow has a gap to spill through.
const FLOOR_Y = -1.6

const TARGET = [0, -1.2, 0]
const BOARD_W = 15.7
const BOARD_D = 6.2

/**
 * Pulls the camera back far enough that the whole board fits the viewport —
 * without this a portrait phone crops it down to a few rows. Only the distance
 * is touched, so it survives the user orbiting.
 */
function FitCamera() {
  const camera = useThree((s) => s.camera)
  const scene = useThree((s) => s.scene)
  const size = useThree((s) => s.size)

  useEffect(() => {
    const aspect = size.width / size.height
    const vHalf = THREE.MathUtils.degToRad(camera.fov / 2)
    const hHalf = Math.atan(Math.tan(vHalf) * aspect)
    // The margins look generous because the camera is tilted down: the board's
    // near edge sits closer than the orbit distance, so a plain half-width fit
    // crops it. These are calibrated against a known-good framing.
    const dist = THREE.MathUtils.clamp(
      Math.max((BOARD_W * 1.3) / 2 / Math.tan(hHalf), (BOARD_D * 1.7) / 2 / Math.tan(vHalf)),
      8,
      70,
    )

    const target = new THREE.Vector3(...TARGET)
    const dir = camera.position.clone().sub(target).normalize()
    camera.position.copy(target).addScaledVector(dir, dist)
    camera.updateProjectionMatrix()

    // Fog has to follow the fit distance, or a portrait viewport parks the
    // camera past `far` and dissolves the whole board into the background.
    scene.fog.near = dist * 0.95
    scene.fog.far = dist * 2.8
  }, [camera, scene, size])

  return null
}

/**
 * Neutral dark grey rather than the colorway's near-black, which would swallow
 * the underglow entirely.
 */
function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#1c1d22" roughness={0.62} metalness={0.15} />
    </mesh>
  )
}

/** Studio lighting built from lightformers — no HDRI to fetch. */
function Studio() {
  return (
    <Environment resolution={256}>
      <Lightformer intensity={2.2} position={[0, 6, 2]} scale={[14, 5, 1]} color="#ffffff" />
      <Lightformer
        intensity={1.1}
        rotation-y={Math.PI / 2}
        position={[-9, 2, 0]}
        scale={[12, 6, 1]}
        color="#9fc6ff"
      />
      <Lightformer
        intensity={1.4}
        rotation-y={-Math.PI / 2}
        position={[9, 2, 0]}
        scale={[12, 6, 1]}
        color="#ffd9b0"
      />
      <Lightformer intensity={0.7} position={[0, 2, -9]} scale={[14, 6, 1]} color="#ffffff" />
    </Environment>
  )
}

export default function Scene() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <PerspectiveCamera makeDefault position={[0, 7.8, 17.4]} fov={32} />
      <FitCamera />
      <color attach="background" args={['#0a0a0c']} />
      <fog attach="fog" args={['#0a0a0c', 22, 45]} />

      <Studio />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[5, 12, 8]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      >
        <orthographicCamera attach="shadow-camera" args={[-12, 12, 8, -8, 0.1, 40]} />
      </directionalLight>

      <Keyboard />
      <Floor />
      <ContactShadows
        position={[0, FLOOR_Y + 0.02, 0]}
        opacity={0.7}
        scale={30}
        blur={2.8}
        far={5}
        resolution={1024}
      />

      <OrbitControls
        makeDefault
        target={TARGET}
        enablePan={false}
        minDistance={8}
        maxDistance={70}
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI / 2 - 0.06}
        enableDamping
        dampingFactor={0.06}
      />
    </Canvas>
  )
}
