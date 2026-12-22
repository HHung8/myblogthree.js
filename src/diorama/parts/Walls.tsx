import { useMemo, type ReactNode } from 'react'
import { Line, Text } from '@react-three/drei'
import * as THREE from 'three'
import { HOVER_IMAGES, HOVER_TEXT, INFO, TEXT, THEME, type LAYOUT } from '../config'
import type { ObjectId } from '../types'
import { TOUCH } from '../TouchFooter'
import { WallImage } from './WallImage'

const { length: WALL_LEN, height: WALL_H } = THEME.wall

/* Khung kính xanh */
function Wall({ rotY, pos, children }: { rotY: number; pos: [number, number, number]; children: ReactNode }) {
  const w = WALL_LEN
  const grid = useMemo(() => {
    const pts: THREE.Vector3[] = []
    const step = THEME.wall.gridStep
    for (let x = -w / 2; x <= w / 2 + 1e-3; x += step) pts.push(new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, WALL_H, 0))
    for (let y = 0; y <= WALL_H + 1e-3; y += step) pts.push(new THREE.Vector3(-w / 2, y, 0), new THREE.Vector3(w / 2, y, 0))
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [w])
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, WALL_H / 2, -0.005]}>
        <planeGeometry args={[w, WALL_H]} />
        <meshBasicMaterial color={THEME.wall.glass} transparent opacity={THEME.wall.glassOpacity} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <lineSegments geometry={grid}><lineBasicMaterial color={THEME.wall.grid} transparent opacity={THEME.wall.gridOpacity} /></lineSegments>
      <Line points={[[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, WALL_H, 0], [-w / 2, WALL_H, 0], [-w / 2, 0, 0]]} color={THEME.accent} lineWidth={2} />
      {children}
    </group>
  )
}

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

/* Hai bức tường: trái hiện chữ, sau hiện ảnh khi hover */
export function Walls({ hoverId, layout }: { hoverId: ObjectId | null; layout: typeof LAYOUT }) {
  const info = hoverId ? INFO[hoverId] : undefined
  const leftItems = info
    ? [{ text: info.title, ...HOVER_TEXT.title }, { text: info.wall, ...HOVER_TEXT.desc }]
    : TEXT.walls.left
  const backItems = TOUCH
    ? [{ ...TEXT.walls.back[0], text: 'Tap an object to preview it, then press Open below.' }]
    : TEXT.walls.back
  const backImage = hoverId ? HOVER_IMAGES[hoverId] : undefined
  return (
    <>
      <Wall pos={layout.wallBack.position} rotY={layout.wallBack.rotationY}>
        {backImage ? <WallImage url={backImage} /> : <WallTexts items={backItems} />}
      </Wall>
      <Wall pos={layout.wallLeft.position} rotY={layout.wallLeft.rotationY}>
        <WallTexts items={leftItems} />
      </Wall>
    </>
  )
}
