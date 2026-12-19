import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { hash, HOT } from './voxel'

/* Các hiệu ứng chuyển động: lửa, khói, than hồng, đom đóm, lá rơi, sao băng. Số lượng chỉnh trong config.ts */

/* ───────────── Lửa (hạt voxel), than hồng, khói ───────────── */

const FLAME = {
  height: 28,        // chiều cao ngọn lửa (cũ: 26)
  width: 18,          // độ rộng chân lửa (cũ: 8)
  particleBase: 1.3, // kích thước hạt nhỏ nhất, ở đỉnh (cũ: 1.3)
  particleGrow: 4.2, // hạt to thêm ở chân lửa (cũ: 4.2)
  speed: 1.5,        // tốc độ xoáy (cũ: 1.5)
  glowScale: 2,      // quầng sáng quanh lửa (1 = như cũ)
  light: 5,          // cường độ đèn cam (cũ: 5)
}

export function Flame({ count = 170 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const light = useRef<THREE.PointLight>(null)
  const d = useMemo(() => new THREE.Object3D(), [])
  const c = useMemo(() => new THREE.Color(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const s = hash(i, 1, 2), p = (t * (0.55 + 0.5 * s) + s * 7) % 1
      const a = hash(i, 3, 4) * 6.28 + t * FLAME.speed, r = (1 - p) * FLAME.width * hash(i, 5, 6)
      d.position.set(Math.cos(a) * r, 1 + p * FLAME.height, Math.sin(a) * r)
      d.scale.setScalar(FLAME.particleBase + (1 - p) * FLAME.particleGrow)
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
      ref.current.setColorAt(i, p < 0.25 ? c.set('#fff0b0').multiplyScalar(3) : p < 0.6 ? c.set('#ffb52e').multiplyScalar(3.5) : c.set('#ff6a1a').multiplyScalar(3.5))
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor!.needsUpdate = true
    if (light.current) light.current.intensity = FLAME.light + Math.sin(t * 11) * 0.6 + Math.sin(t * 17) * 0.4
  })
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry /><meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {([[-4, 3], [3, -4], [5, 4], [-2, -5.5], [0, 0]] as [number, number][]).map(([x, z], i) => (
        <mesh key={i} position={[x, -0.2, z]}><boxGeometry args={[4.5, 2, 4.5]} /><meshBasicMaterial color={HOT(i % 2 ? '#ff5a1a' : '#ff8a2a', 3)} toneMapped={false} /></mesh>
      ))}
      {([[10, 0.07], [16, 0.04]] as [number, number][]).map(([r, op], i) => (
        <mesh key={'g' + i} position={[0, 8 * FLAME.glowScale, 0]}>
          <sphereGeometry args={[r * FLAME.glowScale, 24, 16]} />
          <meshBasicMaterial color="#ff9a3d" transparent opacity={op} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
      <pointLight ref={light} position={[0, 12 * FLAME.glowScale, 0]} color="#ff9a3d" decay={2} />
    </group>
  )
}

// Khói
const SMOKE_DARK = new THREE.Color('#717171')
const SMOKE_LIGHT = new THREE.Color('#636467')
const SMOKE_SPEED = 0.14 // tốc độ bay lên: tăng = nhanh hơn
export function Smoke({ count = 28, height = 64, origin = [0, 17, 0] }: { count?: number; height?: number; origin?: [number, number, number] }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const d = useMemo(() => new THREE.Object3D(), [])
  const c = useMemo(() => new THREE.Color(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const u = t * SMOKE_SPEED + i / count // các cục cách đều nhau theo thời gian nên khói chảy liền mạch
      const p = u % 1
      const rnd = hash(i, Math.floor(u), 7) // mỗi lượt bay lên lệch một chút, không lặp y hệt
      d.position.set(
        origin[0] + (rnd - 0.5) * 2.5 + Math.sin(t * 0.9 + i * 2.1) * 2 * p + p * 3.5,
        origin[1] + p * height,
        origin[2] + (hash(i, Math.floor(u), 8) - 0.5) * 2.5 + Math.cos(t * 0.6 + i * 1.7) * 2 * p,
      )
      // to dần khi lên cao; nhỏ lại ở hai đầu để xuất hiện và tan đi mượt, không bị bật ra đột ngột
      d.scale.setScalar((1.6 + p * 2.2) * (0.85 + rnd * 0.3) * Math.min(1, p * 8) * Math.min(1, (1 - p) * 3))
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
      ref.current.setColorAt(i, c.copy(SMOKE_DARK).lerp(SMOKE_LIGHT, p * p * p))
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor!.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 14, 10]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.9} depthWrite={false} />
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
// Tàn lửa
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
// Lá rơi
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

/* ───────────── Sao băng: thi thoảng lướt dài qua bầu trời ───────────── */
const SKY_TARGET = new THREE.Vector3(0, 2.8, 0) // trùng CAMERA.orbit.target
export function ShootingStars({
  count = 1, minGap = 6, maxGap = 14,
  duration = 0.55, // trước đây 1.2, nhanh gấp ~2 lần
  length = 9, trail = 30, depth = 30,
  size = 0.06,     // trước đây 0.12
}: {
  count?: number; minGap?: number; maxGap?: number; duration?: number
  length?: number; trail?: number; depth?: number; size?: number
}) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const d = useMemo(() => new THREE.Object3D(), [])
  const v = useMemo(() => ({
    right: new THREE.Vector3(), up: new THREE.Vector3(), back: new THREE.Vector3(),
    base: new THREE.Vector3(), p: new THREE.Vector3(),
  }), [])
  const meteors = useMemo(() => Array.from({ length: count }, () => ({
    next: 2 + Math.random() * minGap, // lần xuất hiện đầu tiên
    t0: -1,                           // -1 = đang nghỉ
    sx: 0, sy: 0, dx: 1, dy: -0.2,
  })), [count, minGap])

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime
    v.right.setFromMatrixColumn(camera.matrixWorld, 0)
    v.up.setFromMatrixColumn(camera.matrixWorld, 1)
    v.back.setFromMatrixColumn(camera.matrixWorld, 2)
    v.base.copy(SKY_TARGET).addScaledVector(v.back, -depth) // lùi ra sau cảnh, xa camera

    meteors.forEach((m, mi) => {
      if (m.t0 < 0 && t >= m.next) { // bắt đầu một lần lướt mới
        const dir = Math.random() < 0.5 ? -1 : 1 // lướt từ trái sang phải hoặc ngược lại
        const a = 0.12 + Math.random() * 0.18    // độ dốc
        m.dx = dir * Math.cos(a); m.dy = -Math.sin(a)
        m.sx = -dir * (3 + Math.random() * 2.5)  // điểm bắt đầu (toạ độ màn hình, 0 = giữa)
        m.sy = 3.6 + Math.random() * 1.6         // cao hơn tâm cảnh -> phần trời phía trên
        m.t0 = t
      }
      let p = -1
      if (m.t0 >= 0) {
        p = (t - m.t0) / duration
        if (p >= 1) { m.t0 = -1; m.next = t + minGap + Math.random() * (maxGap - minGap); p = -1 }
      }
      const fade = p < 0 ? 0 : Math.sin(Math.PI * p) // sáng dần rồi tắt dần
      const hx = m.sx + m.dx * p * length, hy = m.sy + m.dy * p * length
      for (let k = 0; k < trail; k++) {
        const off = k * size * 1.25 // khoảng cách các ô co theo kích thước sao
        v.p.copy(v.base)
          .addScaledVector(v.right, hx - m.dx * off)
          .addScaledVector(v.up, hy - m.dy * off)
        d.position.copy(v.p)
        d.quaternion.copy(camera.quaternion) // ô vuông luôn hướng thẳng vào màn hình
        d.scale.setScalar(fade * (1 - k / trail) * size)
        d.updateMatrix(); ref.current.setMatrixAt(mi * trail + k, d.matrix)
      }
    })
    ref.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count * trail]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 0.2]} />
      <meshBasicMaterial color={HOT('#d9f0ff', 3)} toneMapped={false} />
    </instancedMesh>
  )
}

/* Sao lấp lánh quanh cực quang */
function AuroraStars({ count, width, y, height, depth }: { count: number; width: number; y: number; height: number; depth: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const d = useMemo(() => new THREE.Object3D(), [])
  const v = useMemo(() => ({
    right: new THREE.Vector3(), up: new THREE.Vector3(), back: new THREE.Vector3(), base: new THREE.Vector3(),
  }), [])

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime
    v.right.setFromMatrixColumn(camera.matrixWorld, 0)
    v.up.setFromMatrixColumn(camera.matrixWorld, 1)
    v.back.setFromMatrixColumn(camera.matrixWorld, 2)
    v.base.copy(SKY_TARGET).addScaledVector(v.back, -(depth + 1)) // nằm sau cực quang

    for (let i = 0; i < count; i++) {
      const x = (hash(i, 31, 7) - 0.5) * width * 1.15
      const sy = y - 0.3 + hash(i, 32, 7) * (height + 1.5)
      d.position.copy(v.base).addScaledVector(v.right, x).addScaledVector(v.up, sy)
      d.quaternion.copy(camera.quaternion)
      const twinkle = 0.5 + 0.5 * Math.sin(t * (0.8 + hash(i, 33, 7) * 2) + hash(i, 34, 7) * 6.28)
      const size = 0.025 + hash(i, 35, 7) * 0.035
      d.scale.setScalar(size * (0.4 + 0.6 * twinkle))
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 0.2]} />
      <meshBasicMaterial color={HOT('#e8f4ff', 2)} toneMapped={false} />
    </instancedMesh>
  )
}

// Cực quang
// màu từ chân rèm lên đỉnh: xanh lục -> xanh ngọc -> tím
const AURORA_LOW = new THREE.Color('#4dff9a')
const AURORA_MID = new THREE.Color('#29d3c8')
const AURORA_TOP = new THREE.Color('#8a4dff')
export function Aurora({ bands = 3, columns = 70, rows = 14, width = 12, y = 2.8, height = 2.2, depth = 32, intensity = 0.55 }: {
  bands?: number; columns?: number; rows?: number; width?: number; y?: number; height?: number; depth?: number; intensity?: number
}) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const d = useMemo(() => new THREE.Object3D(), [])
  const c = useMemo(() => new THREE.Color(), [])
  const v = useMemo(() => ({
    right: new THREE.Vector3(), up: new THREE.Vector3(), back: new THREE.Vector3(), base: new THREE.Vector3(),
  }), [])

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime
    v.right.setFromMatrixColumn(camera.matrixWorld, 0)
    v.up.setFromMatrixColumn(camera.matrixWorld, 1)
    v.back.setFromMatrixColumn(camera.matrixWorld, 2)
    v.base.copy(SKY_TARGET).addScaledVector(v.back, -depth)

    const cw = width / columns
    let n = 0
    for (let b = 0; b < bands; b++) {
      for (let i = 0; i < columns; i++) {
        const u = i / (columns - 1)
        const x = (u - 0.5) * width
        // chân rèm uốn lượn chậm
        const foot = y + b * 0.45
          + Math.sin(u * 7 + t * 0.25 + b * 2) * 0.35
          + Math.sin(u * 17 - t * 0.4 + b) * 0.12
        // chiều cao từng cột và các vệt sáng chạy dọc rèm
        const h = height * (0.55 + 0.45 * Math.sin(u * 11 + t * 0.5 + b * 4 + hash(i, b, 21)))
        const ray = 0.55 + 0.45 * Math.sin(u * 38 - t * 1.1 + b * 3 + hash(i, b, 22) * 2)
        const edge = Math.sin(Math.PI * u) // mờ dần ở hai đầu
        const cell = h / rows

        for (let k = 0; k < rows; k++) {
          const q = k / (rows - 1)
          d.position.copy(v.base)
            .addScaledVector(v.right, x)
            .addScaledVector(v.up, foot + k * cell)
          d.quaternion.copy(camera.quaternion)
          d.scale.set(cw * 0.92, Math.max(cell, 0.01) * 0.92, 0.05)
          d.updateMatrix(); ref.current.setMatrixAt(n, d.matrix)

          if (q < 0.45) c.lerpColors(AURORA_LOW, AURORA_MID, q / 0.45)
          else c.lerpColors(AURORA_MID, AURORA_TOP, (q - 0.45) / 0.55)
          // cộng màu (additive): màu càng tối thì càng trong suốt
          const fade = Math.min(1, q * 6 + 0.25) * Math.pow(1 - q, 1.4)
          ref.current.setColorAt(n, c.multiplyScalar(intensity * fade * ray * edge * (1 - b * 0.22)))
          n++
        }
      }
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor!.needsUpdate = true
  })

  return (
    <>
      <AuroraStars count={45} width={width} y={y} height={height} depth={depth} />
      <instancedMesh ref={ref} args={[undefined, undefined, bands * columns * rows]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} />
      </instancedMesh>
    </>
  )
}