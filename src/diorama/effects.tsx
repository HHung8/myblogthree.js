import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { hash, HOT } from './voxel'

/* Các hiệu ứng chuyển động: lửa, khói, than hồng, đom đóm, lá rơi, sao băng. Số lượng chỉnh trong config.ts */

/* ───────────── Lửa (hạt voxel), than hồng, khói ───────────── */
const FLAME = {
  height: 28,
  width: 16,
  particleBase: 1.1,
  particleGrow: 3.5,
  speed: 1.5,
  glowScale: 1.2,
  light: 5,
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
      d.scale.setScalar((FLAME.particleBase + (1 - p) * FLAME.particleGrow) * Math.min(1, (1 - p) * 3))
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
      ref.current.setColorAt(i, p < 0.25 ? c.set('#fff0b0').multiplyScalar(2.5) : p < 0.6 ? c.set('#ffb52e').multiplyScalar(2.5) : c.set('#ff6a1a').multiplyScalar(2.5))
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
      {/* lòng bếp tối */}
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[13, 13, 1, 12]} />
        <meshStandardMaterial color="#1c1512" roughness={1} />
      </mesh>
      {/* củi xếp vòng quanh */}
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 8, 1.5, Math.sin(a) * 8]} rotation={[0, -a, 0.25]}>
            <boxGeometry args={[9, 2.5, 2.5]} />
            <meshStandardMaterial color={i % 2 ? '#6b3a1f' : '#8a4f2a'} roughness={1} />
          </mesh>
        )
      })}
      {/* quầng sáng: không tạo viền, không nhận chuột */}
      {([[10, 0.05], [16, 0.025]] as [number, number][]).map(([r, op], i) => (
        <mesh key={'g' + i} position={[0, 8 * FLAME.glowScale, 0]} raycast={() => null} userData={{ isOutline: true }}>
          <sphereGeometry args={[r * FLAME.glowScale, 24, 16]} />
          <meshBasicMaterial color="#ff9a3d" transparent opacity={op} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
      <pointLight ref={light} position={[0, 12 * FLAME.glowScale, 0]} color="#ff9a3d" decay={2} />
    </group>
  )
}

// Khói
const SMOKE_SPEED = 0.12 // tốc độ bay lên: tăng = nhanh hơn
const SMOKE_OPACITY = 0.55 // độ đậm: 0 → 1
const SMOKE_UNIFORMS = {
  uLow: { value: new THREE.Color('#d8d2cc') },  // màu lúc mới bốc lên (hơi ấm)
  uHigh: { value: new THREE.Color('#8f9fc4') }, // màu khi tan (ngả xanh theo trời đêm)
  uOpacity: { value: SMOKE_OPACITY },
}
const SMOKE_VERTEX = `
  attribute float aLife;
  varying float vLife;
  void main() {
    vLife = aLife;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`
const SMOKE_FRAGMENT = `
  uniform vec3 uLow;
  uniform vec3 uHigh;
  uniform float uOpacity;
  varying float vLife;
  void main() {
    // hiện dần lúc đầu, mờ dần khi lên cao
    float alpha = uOpacity * smoothstep(0.0, 0.15, vLife) * pow(1.0 - vLife, 1.5);
    gl_FragColor = vec4(mix(uLow, uHigh, vLife), alpha);
    #include <colorspace_fragment>
  }
`
export function Smoke({ count = 18, height = 30, origin = [0, 20, 0] }: { count?: number; height?: number; origin?: [number, number, number] }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const d = useMemo(() => new THREE.Object3D(), [])
  const life = useMemo(() => new Float32Array(count), [count])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const u = t * SMOKE_SPEED + i / count
      const p = u % 1
      const turn = Math.floor(u)
      const rx = hash(i, turn, 7) - 0.5
      const rz = hash(i, turn, 8) - 0.5
      const spread = 1.5 + p * 7 // càng cao càng tản rộng
      d.position.set(
        origin[0] + rx * spread + Math.sin(t * 0.8 + p * 6) * 1.5 * p + p * p * 6,
        origin[1] + p * height,
        origin[2] + rz * spread + Math.cos(t * 0.6 + p * 5) * 1.5 * p,
      )
      d.rotation.set(0, rx * 3 + p * 1.5, 0)
      d.scale.setScalar((1.6 + p * 3.5) * (0.6 + hash(i, turn, 9) * 0.8))
      d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix)
      life[i] = p
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.geometry.attributes.aLife.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false} raycast={() => null} userData={{ isOutline: true }}>
      <sphereGeometry args={[0.62, 14, 10]}>
        <instancedBufferAttribute attach="attributes-aLife" args={[life, 1]} />
      </sphereGeometry>
      <shaderMaterial
        uniforms={SMOKE_UNIFORMS}
        vertexShader={SMOKE_VERTEX}
        fragmentShader={SMOKE_FRAGMENT}
        transparent
        depthWrite={false}
      />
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