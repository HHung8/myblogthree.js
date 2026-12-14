import { useLayoutEffect, useMemo, useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls, Text } from '@react-three/drei'
import { Bloom, BrightnessContrast, EffectComposer, HueSaturation, N8AO, Outline, SMAA, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { CAMERA, EFFECTS, FIRE, LAYOUT, LIGHTS, POSTFX, TEXT, THEME, type Placement } from './config'
import { Embers, FallingLeaves, Fireflies, Flame, Smoke, Stars } from './effects'
import { backpack } from './models/backpack'
import { CameraOnTripod } from './models/camera'
import { easel } from './models/easel'
import { Lamp } from './models/lamp'
import { Laptop } from './models/laptop'
import { Meditator } from './models/meditator'
import { stump } from './models/stump'
import { tent } from './models/tent'
import { ground, flowers, pit } from './models/terrain'
import { maple } from './models/trees'
import type { ObjectId } from './types'
import { Glow, TinyFlowers, V, Voxels } from './voxel'

/* ───────────── Khung kính xanh (hai tấm tường phía sau) ───────────── */
const { length: WALL_LEN, height: WALL_H } = THEME.wall

function Wall({ rotY, pos, w = WALL_LEN, children }: { rotY: number; pos: [number, number, number]; w?: number; children: React.ReactNode }) {
  const grid = useMemo(() => {
    const pts: THREE.Vector3[] = []
    const step = THEME.wall.gridStep
    for (let x = -w / 2; x <= w / 2 + 1e-3; x += step) pts.push(new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, WALL_H, 0))
    for (let y = 0; y <= WALL_H + 1e-3; y += step) pts.push(new THREE.Vector3(-w / 2, y, 0), new THREE.Vector3(w / 2, y, 0))
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [w])
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, WALL_H / 2, -0.005]}><planeGeometry args={[w, WALL_H]} /><meshBasicMaterial color={THEME.wall.glass} transparent opacity={THEME.wall.glassOpacity} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <lineSegments geometry={grid}><lineBasicMaterial color={THEME.wall.grid} transparent opacity={THEME.wall.gridOpacity} /></lineSegments>
      <Line points={[[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, WALL_H, 0], [-w / 2, WALL_H, 0], [-w / 2, 0, 0]]} color={THEME.accent} lineWidth={2} />
      {children}
    </group>
  )
}

/** Các đoạn chữ trên một tấm tường (cấu hình ở TEXT.walls) */
function WallTexts({ items }: { items: { text: string; top: number; size: number; lineHeight: number }[] }) {
  return (
    <>
      {items.map((t, i) => (
        <Text key={i} font={TEXT.font} position={[-WALL_LEN / 2 + 0.25, WALL_H - t.top, 0.01]} anchorX="left" anchorY="top"
          fontSize={t.size} maxWidth={WALL_LEN - 0.5} color={THEME.accent} lineHeight={t.lineHeight}>
          {t.text}
        </Text>
      ))}
    </>
  )
}

function FitCamera() {
  const { camera, size } = useThree()
  useLayoutEffect(() => {
    camera.zoom = Math.min(size.width / CAMERA.fit.width, size.height / CAMERA.fit.height)
    camera.updateProjectionMatrix()
  }, [camera, size])
  return null
}

/* Bọc một đồ vật: di chuột thì phóng nhẹ + đổi con trỏ, bấm thì mở popup */
function Interactive({ id, position, rotation, scale = 1, onSelect, onHover, onOutline, children }: {
  id: ObjectId; position: [number, number, number]; rotation?: [number, number, number]; scale?: number
  onSelect: (id: ObjectId) => void; onHover: (id: ObjectId | null) => void
  onOutline: (objs: THREE.Object3D[]) => void; children: React.ReactNode
}) {
  const ref = useRef<THREE.Group>(null!)
  const hov = useRef(false)
  const dom = useThree((st) => st.gl.domElement)
  useFrame((_, dt) => {
    const k = scale * (hov.current ? 1.07 : 1)
    ref.current.scale.setScalar(THREE.MathUtils.damp(ref.current.scale.x, k, 12, dt))
  })
  useEffect(() => () => { dom.style.cursor = '' }, [dom])
  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}
      onPointerOver={(e) => {
        e.stopPropagation(); hov.current = true; dom.style.cursor = 'pointer'; onHover(id)
        const list: THREE.Object3D[] = []
        ref.current.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.visible) list.push(o) }) // bỏ qua hitbox ẩn
        onOutline(list)
      }}
      onPointerOut={() => { hov.current = false; dom.style.cursor = ''; onHover(null); onOutline([]) }}
      onClick={(e) => { e.stopPropagation(); onSelect(id) }}>
      {children}
    </group>
  )
}

/** Đặt một đồ vật theo cấu hình LAYOUT */
const Place = ({ p, children }: { p: Placement; children: React.ReactNode }) => (
  <group position={p.position} rotation={p.rotation} scale={p.scale}>{children}</group>
)

export function Scene({ onSelect, onHover }: { onSelect: (id: ObjectId) => void; onHover: (id: ObjectId | null) => void }) {
  const [outlined, setOutlined] = useState<THREE.Object3D[]>([])
  const L = LAYOUT, O = CAMERA.orbit, FX = EFFECTS, PX = POSTFX
  const interactive = { onSelect, onHover, onOutline: setOutlined }
  return (
    <>
      <color attach="background" args={[THEME.sceneBackground]} />
      <Stars />
      <hemisphereLight args={[LIGHTS.hemisphere.sky, LIGHTS.hemisphere.ground, LIGHTS.hemisphere.intensity]} />
      <directionalLight position={LIGHTS.directional.position} intensity={LIGHTS.directional.intensity} color={LIGHTS.directional.color} />
      <group scale={V} position={[0, V / 2, 0]}>
        <Voxels items={ground} />
        <TinyFlowers items={flowers} />
        {/* Bếp lửa */}
        <group position={[0, FIRE.offsetY + 0.5 * FIRE.scale, 0]} scale={FIRE.scale}>
          <Voxels items={pit} />
          <Flame count={FX.flame.count} />
          <Embers count={FX.embers.count} />
          <Smoke count={FX.smoke.count} origin={FX.smoke.origin} height={FX.smoke.height} />
        </group>
        {/* Lều */}
        {L.tent.visible && (
          <Place p={L.tent}>
            <Voxels items={tent} />
            <Glow p={[0, 3, -6.3]} s={[4, 5, 0.3]} />
            <pointLight position={[0, 4, 3]} color="#ffb060" intensity={1.0} decay={2} />
          </Place>
        )}
        {/* Giá vẽ */}
        {L.easel.visible && <Place p={L.easel}><Voxels items={easel} /></Place>}
        {/* Người ngồi sưởi ấm bên đống lửa */}
        {L.meditator.visible && <Place p={L.meditator}><Meditator /></Place>}
        {/* Đèn lồng */}
        {L.lamp.visible && <Place p={L.lamp}><Lamp /></Place>}

        {/* ── Đồ vật bấm được ── */}
        {/* gốc cây tròn + laptop → blog */}
        <Interactive id="blog" {...L.blog} {...interactive}>
          <Voxels items={stump} />
          <group position={[0, 6, 0.5]}><Laptop /></group>
        </Interactive>
        {/* cặp sách → Lingo */}
        <Interactive id="lingo" {...L.lingo} {...interactive}>
          <Voxels items={backpack} />
        </Interactive>
        {/* máy ảnh trên chân máy → YouTube */}
        <Interactive id="youtube" {...L.youtube} {...interactive}>
          <CameraOnTripod />
        </Interactive>

        <Fireflies count={FX.fireflies.count} minX={FX.fireflies.minX} maxX={FX.fireflies.maxX} minZ={FX.fireflies.minZ} maxZ={FX.fireflies.maxZ} />
        {L.maple.visible && (
          <>
            <group position={L.maple.position}><Voxels items={maple} /></group>
            {FX.fallingLeaves.enabled && <FallingLeaves at={L.maple.position} count={FX.fallingLeaves.count} top={FX.fallingLeaves.top} />}
          </>
        )}
      </group>
      <Wall pos={L.wallBack.position} rotY={L.wallBack.rotationY}><WallTexts items={TEXT.walls.back} /></Wall>
      <Wall pos={L.wallLeft.position} rotY={L.wallLeft.rotationY}><WallTexts items={TEXT.walls.left} /></Wall>
      <FitCamera />
      <OrbitControls target={O.target} enablePan={false} enableZoom={false}
        minPolarAngle={O.minPolarAngle} maxPolarAngle={O.maxPolarAngle} minAzimuthAngle={O.minAzimuthAngle} maxAzimuthAngle={O.maxAzimuthAngle} />
      <EffectComposer multisampling={0}>
        <N8AO aoRadius={PX.ao.aoRadius} intensity={PX.ao.intensity} distanceFalloff={PX.ao.distanceFalloff} />
        <Outline selection={outlined} visibleEdgeColor={PX.outline.color} hiddenEdgeColor={PX.outline.color} edgeStrength={PX.outline.edgeStrength} blur xRay={false} />
        <Bloom luminanceThreshold={PX.bloom.luminanceThreshold} luminanceSmoothing={PX.bloom.luminanceSmoothing} intensity={PX.bloom.intensity} mipmapBlur />
        <HueSaturation saturation={PX.saturation} />
        <BrightnessContrast contrast={PX.contrast} />
        <SMAA />
        <Vignette offset={PX.vignette.offset} darkness={PX.vignette.darkness} />
      </EffectComposer>
    </>
  )
}
