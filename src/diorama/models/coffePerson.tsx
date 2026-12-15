import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Người ngồi uống cà phê trên khúc gỗ (phong cách voxel, 1 đơn vị = 1 ô).
 * Mặt quay về phía +z (hướng đống lửa / camera). Cao khoảng 18 ô khi scale = 1.
 * Mỗi phần tử: [x tâm, y đáy, z tâm, rộng, cao, sâu, màu]
 */
type Part = [number, number, number, number, number, number, string]

/* ───────────── CHUYỂN ĐỘNG: chỉnh ở đây ───────────── */
const CYCLE = 7          // một vòng uống kéo dài (giây)
const T_RAISE = [2.5, 3.5]   // nâng cốc lên (bắt đầu, xong)
const T_LOWER = [5.0, 6.0]   // hạ cốc xuống (bắt đầu, xong)
const LIFT_SHOULDER = 0.25   // góc nâng bắp tay (radian)
const LIFT_ELBOW = 0.35      // góc gập khuỷu tay (radian)
const SIP_TILT = 0.12        // nghiêng thêm cốc lúc nhấp
const HEAD_BACK = 0.1        // ngửa đầu nhẹ khi uống

const SKIN = '#f2c9a0', SKIN_D = '#e4b088'
const HAIR = '#4a2f20'
const SWEATER = '#3f8f7a', SWEATER_D = '#2f6f5e'
const CREAM = '#ddd5c0', RED = '#e0553a'
const DENIM = '#3a5a8c', BOOT = '#3b2618', SOLE = '#241810'
const EYE = '#2b1d14', BLUSH = '#f09aa0', MOUTH = '#a0522d'
const BARK = '#6b4426', BARK_D = '#4a2f1a'

/** Lấy đối xứng qua trục x */
const sym = (x: number, y: number, z: number, w: number, h: number, d: number, c: string): Part[] => [
  [-x, y, z, w, h, d, c], [x, y, z, w, h, d, c],
]

/* Phần đứng yên: ghế, chân, thân, khăn, bình giữ nhiệt */
const BODY: Part[] = [
  [0, 0, 0, 11, 3, 5, BARK],
  [0, 0, 0, 11.02, 0.7, 5.02, BARK_D],
  [-5.55, 0.3, 0, 0.2, 2.4, 4.4, '#c9955f'], [5.55, 0.3, 0, 0.2, 2.4, 4.4, '#c9955f'],
  [-5.68, 0.9, 0, 0.08, 1.2, 2.2, '#a8733f'], [5.68, 0.9, 0, 0.08, 1.2, 2.2, '#a8733f'],
  [-3, 0.8, 2.55, 1.6, 1.2, 0.12, BARK_D], [2.5, 1.4, 2.55, 2, 0.8, 0.12, BARK_D], [-0.5, 0.4, 2.55, 1, 0.6, 0.12, BARK_D],

  ...sym(1.1, 3, 1.25, 2, 2, 4.5, DENIM),
  ...sym(1.1, 0, 3.5, 2, 3, 2, DENIM),
  ...sym(1.1, 1.5, 3.5, 2.2, 0.6, 2.2, CREAM),
  ...sym(1.1, 0, 3.9, 2.2, 1.5, 3.2, BOOT),
  ...sym(1.1, 0, 3.9, 2.3, 0.4, 3.3, SOLE),

  [0, 5, -0.75, 5, 4.5, 3.5, SWEATER],
  [0, 5, -0.75, 5.06, 0.5, 3.56, SWEATER_D],
  [0, 7, -0.75, 5.06, 0.8, 3.56, CREAM],
  [0, 9.4, -0.75, 5.8, 1.3, 4.1, RED],
  [1.5, 6.6, 1.4, 1.3, 3.2, 0.6, RED],
  [1.5, 6.6, 1.4, 1.32, 0.5, 0.62, CREAM],

  [-7.2, 0, 1.5, 1.8, 3.2, 1.8, '#6e7f8d'],
  [-7.2, 3.2, 1.5, 1.9, 0.8, 1.9, RED],
]

/* Đầu (xoay quanh cổ): mặt, tóc, tai, mũ len — mắt tách riêng để nhắm lại được */
const HEAD: Part[] = [
  [0, 10.5, -0.5, 5, 4.4, 4.6, SKIN],
  [0, 11, -1.35, 5.2, 3.6, 2.9, HAIR],
  [-1.5, 13.1, 1.85, 1.8, 0.8, 0.2, HAIR],
  [1.2, 13.2, 1.85, 2.2, 0.7, 0.2, HAIR],
  ...sym(2.65, 11.5, 0.6, 0.3, 1, 1, SKIN),
  ...sym(1.9, 11.1, 1.83, 0.9, 0.5, 0.1, BLUSH),
  [0, 11.3, 1.85, 0.6, 0.6, 0.35, SKIN_D],
  [0, 10.85, 1.85, 1, 0.25, 0.1, MOUTH],
  [0, 13.9, -0.55, 5.4, 1, 5, CREAM],
  [0, 14.9, -0.55, 5.2, 1.9, 4.8, RED],
  [0, 16.8, -0.55, 3.6, 0.5, 3.2, RED],
  [0, 17.3, -0.55, 1.6, 1.5, 1.6, CREAM],
]

/* Bắp tay (xoay quanh vai) */
const UPPER_ARM: Part[] = [
  ...sym(3.1, 6.4, -0.8, 1.6, 3.2, 1.6, SWEATER),
]

/* Cẳng tay + bàn tay + cốc (xoay quanh khuỷu) */
const FOREARM_AND_CUP: Part[] = [
  ...sym(2.4, 6.5, 1.5, 1.4, 1.4, 2.8, SWEATER),
  ...sym(2.4, 6.5, 2.9, 1.5, 1.5, 0.3, CREAM),
  ...sym(1.7, 6.6, 3.4, 1.2, 1.3, 1.4, SKIN),
  [0, 7, 3.9, 2.2, 2.4, 2.2, '#f4efe6'],
  [0, 7.7, 3.9, 2.26, 0.5, 2.26, RED],
  [0, 9.4, 3.9, 1.7, 0.1, 1.7, '#3b2314'],
  [0, 7.6, 5.15, 0.5, 1.3, 0.5, '#f4efe6'],
]

/* Điểm xoay (theo toạ độ gốc của model) */
const SHOULDER: [number, number, number] = [0, 9.2, -0.8]
const ELBOW: [number, number, number] = [0, 7.2, -0.3]
const NECK: [number, number, number] = [0, 10.5, -0.5]

const UNIT = new THREE.BoxGeometry(1, 1, 1)
const mats = new Map<string, THREE.MeshStandardMaterial>()
const mat = (c: string) => {
  let m = mats.get(c)
  if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: 1 }); mats.set(c, m) }
  return m
}
const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })

const neg = (p: [number, number, number]): [number, number, number] => [-p[0], -p[1], -p[2]]

function Boxes({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map(([x, y, z, w, h, d, c], i) => (
        <mesh key={i} geometry={UNIT} material={mat(c)} position={[x, y + h / 2, z]} scale={[w, h, d]} />
      ))}
    </>
  )
}

/** Hơi nước bốc lên từ cốc */
function Steam({ position }: { position: [number, number, number] }) {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const t = (clock.elapsedTime * 0.35 + i / 4) % 1
      m.position.y = t * 7
      m.position.x = Math.sin(t * 6 + i * 2) * 0.5
      m.scale.setScalar(0.45 + t * 0.6)
      ;(m.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.6
    })
  })
  return (
    <group position={position}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el }} geometry={UNIT}>
          <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** k: 0 = tay hạ, 1 = cốc ở miệng. s: 0→1→0 trong lúc nhấp ngụm. */
function pose(time: number) {
  const u = time % CYCLE
  const k = smooth(T_RAISE[0], T_RAISE[1], u) * (1 - smooth(T_LOWER[0], T_LOWER[1], u))
  const hold0 = T_RAISE[1], hold1 = T_LOWER[0]
  const s = u > hold0 && u < hold1 ? Math.sin(((u - hold0) / (hold1 - hold0)) * Math.PI) : 0
  return { k, s }
}

export function CoffeePerson() {
  const shoulder = useRef<THREE.Group>(null!)
  const elbow = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const eyes = useRef<(THREE.Mesh | null)[]>([])
  const glints = useRef<(THREE.Mesh | null)[]>([])

  useFrame(({ clock }) => {
    const { k, s } = pose(clock.elapsedTime)
    shoulder.current.rotation.x = -LIFT_SHOULDER * k
    elbow.current.rotation.x = -(LIFT_ELBOW * k + SIP_TILT * s)
    head.current.rotation.x = -HEAD_BACK * (k + 0.5 * s)
    // nhắm mắt dần khi cốc lên tới miệng
    const open = 1 - 0.85 * smooth(0.5, 0.9, k)
    eyes.current.forEach((m) => { if (m) m.scale.y = open })
    glints.current.forEach((m) => { if (m) m.visible = k < 0.5 })
  })

  return (
    <group>
      <Boxes parts={BODY} />

      {/* đầu */}
      <group ref={head} position={NECK}>
        <group position={neg(NECK)}>
          <Boxes parts={HEAD} />
          {[-1.2, 1.2].map((x, i) => (
            <mesh key={x} ref={(el) => { eyes.current[i] = el }} geometry={UNIT} material={mat(EYE)}
              position={[x, 12.3, 1.85]} scale={[0.7, 1, 0.12]} />
          ))}
          {[-1.05, 1.35].map((x, i) => (
            <mesh key={x} ref={(el) => { glints.current[i] = el }} geometry={UNIT} material={glintMat}
              position={[x, 12.64, 1.93]} scale={[0.28, 0.28, 0.06]} />
          ))}
        </group>
      </group>

      {/* tay: vai → khuỷu → cốc */}
      <group ref={shoulder} position={SHOULDER}>
        <group position={neg(SHOULDER)}>
          <Boxes parts={UPPER_ARM} />
          <group ref={elbow} position={ELBOW}>
            <group position={neg(ELBOW)}>
              <Boxes parts={FOREARM_AND_CUP} />
              <Steam position={[0, 9.8, 3.9]} />
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}