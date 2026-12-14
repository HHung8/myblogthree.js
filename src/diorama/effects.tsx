import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { EFFECTS } from './config'
import { hash, HOT } from './voxel'

/* Các hiệu ứng chuyển động: lửa, khói, than hồng, đom đóm, lá rơi, sao. Số lượng chỉnh trong config.ts */

/* ───────────── Lửa (hạt voxel), than hồng, khói ───────────── */
export function Flame({ count = 170 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const light = useRef<THREE.PointLight>(null)
  const d = useMemo(() => new THREE.Object3D(), [])
  const c = useMemo(() => new THREE.Color(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const s = hash(i, 1, 2), p = (t * (0.55 + 0.5 * s) + s * 7) % 1
      const a = hash(i, 3, 4) * 6.28 + t * 1.5, r = (1 - p) * 8 * hash(i, 5, 6)
      d.position.set(Math.cos(a) * r, 1 + p * 26, Math.sin(a) * r)
      d.scale.setScalar(1.3 + (1 - p) * 4.2)
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
      ref.current.setColorAt(i, p < 0.25 ? c.set('#fff0b0').multiplyScalar(3) : p < 0.6 ? c.set('#ffb52e').multiplyScalar(3.5) : c.set('#ff6a1a').multiplyScalar(3.5))
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor!.needsUpdate = true
    if (light.current) light.current.intensity = 5 + Math.sin(t * 11) * 0.6 + Math.sin(t * 17) * 0.4
  })
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry /><meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {([[-4, 3], [3, -4], [5, 4], [-2, -5.5], [0, 0]] as [number, number][]).map(([x, z], i) => (
        <mesh key={i} position={[x, -0.2, z]}><boxGeometry args={[4.5, 2, 4.5]} /><meshBasicMaterial color={HOT(i % 2 ? '#ff5a1a' : '#ff8a2a', 3)} toneMapped={false} /></mesh>
      ))}
      {([[10, 0.07], [16, 0.04]] as [number, number][]).map(([r, op], i) => (   // quầng sáng quanh lửa
        <mesh key={'g' + i} position={[0, 8, 0]}>
          <sphereGeometry args={[r, 24, 16]} />
          <meshBasicMaterial color="#ff9a3d" transparent opacity={op} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
      <pointLight ref={light} position={[0, 12, 0]} color="#ff9a3d" decay={2} />
    </group>
  )
}
export function Smoke({ count = 9, height = 22, origin = [0, 17, 0] }: { count?: number; height?: number; origin?: [number, number, number] }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const d = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const p = (t * 0.09 + i / count) % 1
      d.position.set(origin[0] + Math.sin(t * 0.7 + i * 2.1) * 1.3 * p + p * 2, origin[1] + p * height, origin[2] + Math.cos(t * 0.5 + i * 1.7) * 1.3 * p)
      d.scale.setScalar((0.8 + p * 1.2) * Math.min(1, (1 - p) * 4))
      d.rotation.set(p * 3, p * 4, 0)
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry />
      <meshBasicMaterial color="#9aa0b0" transparent opacity={0.55} depthWrite={false} />
    </instancedMesh>
  )
}
/* ───────────── Đom đóm bay quanh khung cảnh ───────────── */
export function Fireflies({ count = 14, minX = -22, maxX = 32, minZ = -22, maxZ = 32, seed = 0 }: {
  count?: number; minX?: number; maxX?: number; minZ?: number; maxZ?: number; seed?: number
}) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const d = useMemo(() => new THREE.Object3D(), [])
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => {
    const n = i + 1 + seed
    const fx = (0.5 + 0.7548776662 * n) % 1, fz = (0.5 + 0.569840291 * n) % 1   // chia đều khắp mặt đất
    return {
      x: minX + fx * (maxX - minX), z: minZ + fz * (maxZ - minZ), y: 3 + hash(n, 2, 9) * 10,
      ax: 2 + hash(n, 4, 9) * 4, ay: 1 + hash(n, 5, 9) * 2.5, az: 2 + hash(n, 6, 9) * 4,
      f: 0.25 + hash(n, 7, 9) * 0.45, b: 1.2 + hash(n, 8, 9) * 2.2, ph: hash(n, 9, 9) * 6.28,
    }
  }), [count, minX, maxX, minZ, maxZ, seed])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    seeds.forEach((s, i) => {
      d.position.set(
        s.x + Math.sin(t * s.f + s.ph) * s.ax,
        s.y + Math.sin(t * s.f * 1.7 + s.ph * 2) * s.ay,
        s.z + Math.cos(t * s.f * 0.9 + s.ph) * s.az,
      )
      const blink = Math.max(0, Math.sin(t * s.b + s.ph))
      d.scale.setScalar(0.2 + 0.9 * blink * blink)
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry />
      <meshBasicMaterial color={HOT('#d6ff4a', 3)} toneMapped={false} />
    </instancedMesh>
  )
}
/* ───────────── Trời đêm: sao nhấp nháy + trăng ───────────── */
export const CAM_R = new THREE.Vector3(0.78, 0, -0.62), CAM_U = new THREE.Vector3(-0.345, 0.829, -0.434), CAM_F = new THREE.Vector3(-0.52, -0.556, -0.65)
// r = ngang màn hình, u = cao màn hình, k = xa camera
export const skyPos = (r: number, u: number, k: number): [number, number, number] => {
  const p = new THREE.Vector3(0, 2.5, 0).addScaledVector(CAM_R, r).addScaledVector(CAM_U, u).addScaledVector(CAM_F, k)
  return [p.x, p.y, p.z]
}
export const starData = Array.from({ length: EFFECTS.stars.count }, (_, i) => ({
  p: skyPos((hash(i, 1, 7) - 0.5) * 12, 0.3 + hash(i, 2, 7) * 7, 14 + hash(i, 3, 7) * 6),
  s: 0.05 + hash(i, 4, 7) * 0.07, ph: hash(i, 5, 7) * 6.28, f: 0.6 + hash(i, 6, 7) * 1.6,
}))

export function Stars() {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const d = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    starData.forEach((s, i) => {
      d.position.set(...s.p)
      d.scale.setScalar(s.s * (0.65 + 0.35 * Math.sin(t * s.f + s.ph)))
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, starData.length]} frustumCulled={false}>
      <boxGeometry /><meshBasicMaterial color={HOT('#dff4ff', 2.5)} toneMapped={false} />
    </instancedMesh>
  )
}



export function Embers({ count = 40 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const d = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const s = hash(i, 11, 5), p = (t * (0.12 + 0.12 * s) + s * 9) % 1
      const a = hash(i, 12, 5) * 6.28 + t * 0.3, r = 2 + p * 10 * hash(i, 13, 5)
      d.position.set(Math.cos(a) * r + Math.sin(t * 2 + i) * 0.6, 4 + p * 40, Math.sin(a) * r)
      d.scale.setScalar(0.1 + 0.5 * (1 - p))
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry /><meshBasicMaterial color={HOT('#ffb04a', 3)} toneMapped={false} />
    </instancedMesh>
  )
}

export function Sway({ amp = 0.015, speed = 0.8, phase = 0, children }: { amp?: number; speed?: number; phase?: number; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase
    ref.current.rotation.z = Math.sin(t) * amp
    ref.current.rotation.x = Math.cos(t * 0.7) * amp * 0.6
  })
  return <group ref={ref}>{children}</group>
}

export function FallingLeaves({ count = 16, at = [-8, 0, -22] as [number, number, number], top = 52 }: { count?: number; at?: [number, number, number]; top?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const d = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const p = (t * 0.05 + i / count) % 1
      d.position.set(
        at[0] + (hash(i, 1, 3) - 0.5) * 18 + Math.sin(t * 0.6 + i * 2.3) * 2,
        24 * (1 - p) + 1,
        at[2] + (hash(i, 2, 3) - 0.5) * 18 + Math.cos(t * 0.5 + i * 1.9) * 2,
      )
      d.rotation.set(t * 1.5 + i, t + i * 2, 0)
      d.scale.setScalar(0.9)
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 0.2, 1]} /><meshBasicMaterial color="#f2a33a" />
    </instancedMesh>
  )
}
