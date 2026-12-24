import { LAYOUT as L } from '../config'
import { Interactive, type GroupProps } from './Interactive'

// Máy chơi game cầm tay, thiết kế riêng. Vị trí chỉnh ở LAYOUT.console.
const C = {
  body: '#ffb3c7',
  edge: '#e8739a',
  dark: '#2b2140',
  sky: '#7fd4ff',
  grass: '#5cc46a',
  gold: '#ffd24a',
  mint: '#4fe3c1',
  lilac: '#9b7bff',
  white: '#ffffff',
}

type Vec3 = [number, number, number]
// p = tâm khối, s = kích thước, c = màu, glow > 1 thì bloom toả sáng
type Block = { p: Vec3; s: Vec3; c: string; glow?: number }

const box = (p: Vec3, s: Vec3, c: string, glow?: number): Block => ({ p, s, c, glow })
// điểm ảnh trên mặt màn hình
const px = (x: number, y: number, w: number, h: number, c: string) =>
  box([x, y, 2], [w, h, 0.2], c, 1.3)

const blocks: Block[] = [
  // thân máy bo góc bậc thang
  box([0, 6, 0], [24, 10, 3], C.mint),
  box([0, 6, 0], [22, 12, 3], C.mint),
  // nút vai
  ...[-8, 8].map((x) => box([x, 12.4, 0], [4, 0.8, 2], C.lilac)),
  // màn hình
  box([0, 6, 1.6], [12.4, 9.4, 0.4], C.dark),
  box([0, 6, 1.85], [11, 8, 0.2], C.sky, 1.05),
  px(0, 2.8, 11, 1.6, C.grass),
  px(-2.2, 4.4, 1.6, 1.6, C.white),
  px(1.8, 6.2, 3, 0.6, C.grass),
  px(1.8, 7.4, 1, 1, C.gold),
  px(3.6, 8.8, 1.4, 1.4, C.gold),
  // phím chữ thập
  box([-9, 7, 1.9], [3.8, 1.3, 0.8], C.dark),
  box([-9, 7, 1.9], [1.3, 3.8, 0.8], C.dark),
  // bốn nút bấm
  box([9, 8.6, 1.9], [1.4, 1.4, 0.8], C.gold),
  box([9, 5.4, 1.9], [1.4, 1.4, 0.8], C.lilac),
  box([7.5, 7, 1.9], [1.4, 1.4, 0.8], C.body),
  box([10.5, 7, 1.9], [1.4, 1.4, 0.8], C.edge),
  // hai nút nhỏ
  ...[-10, -8].map((x) => box([x, 2.5, 1.7], [1.4, 0.6, 0.4], C.dark)),
  // loa
  ...[7.8, 9, 10.2].map((x) => box([x, 2.6, 1.6], [0.5, 1.8, 0.3], C.dark)),
]

export function GameConsole({ lit, interactive }: GroupProps) {
  return (
    <Interactive id="console" highlight={lit('console')} {...L.console} {...interactive}>
      {/* máy dựng hơi ngả ra sau */}
      <group position={[0, 0.3, 0]} rotation={[-0.2, 0, 0]}>
        {blocks.map(({ p, s, c, glow }, i) => (
          <mesh key={i} position={p} castShadow receiveShadow>
            <boxGeometry args={s} />
            <meshStandardMaterial
              color={c}
              emissive={glow ? c : '#000000'}
              emissiveIntensity={glow ? glow * 0.6 : 0}
              flatShading
            />
          </mesh>
        ))}
      </group>
    </Interactive>
  )
}