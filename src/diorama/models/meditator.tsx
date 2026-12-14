import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { box, dd, Voxels, type Vox } from '../voxel'

/* ───────────── Người ngồi thiền dưới gốc cây (nhìn về +z) ───────────── */
export const medBody = (() => {
  const o: Vox[] = [], skin = '#f2c9a0', hair = '#1d1a24', robe = '#d9822b', sash = '#8f4a1e', pants = '#6b5a45'
  box(o, -4, 0, -1, 9, 2, 3, pants); box(o, -3, 0, 2, 6, 2, 2, pants)                        // chân xếp bằng
  box(o, -3, 0, 4, 2, 1, 1, skin); box(o, 1, 0, 4, 2, 1, 1, skin)                            // bàn chân
  box(o, -2, 2, -2, 5, 6, 3, robe); box(o, -2, 4, -2, 5, 1, 3, sash)                         // thân + dây thắt
  for (const x of [-3, 3]) {
    box(o, x, 3, -2, 1, 4, 2, robe)                                                          // bắp tay buông xuống
    box(o, x, 3, 0, 1, 1, 4, robe)                                                           // cẳng tay đưa về phía lửa
    box(o, x, 3, 4, 1, 2, 1, skin)                                                           // bàn tay xoè ra sưởi ấm
  }
  for (let y = 8; y <= 12; y++) for (let z = -2; z <= 1; z++) for (let x = -2; x <= 2; x++)  // đầu
    o.push([x, y, z, z === -2 || y === 12 || (y === 11 && z === 1) || (Math.abs(x) === 2 && y >= 10 && z <= 0) ? hair : skin])
  o.push([-1, 13, -1, hair], [0, 13, -1, hair], [0, 14, -1, hair])                           // búi tóc
  o.push([-1, 10, 2, '#3a2a20'], [1, 10, 2, '#3a2a20'], [0, 9, 2, '#e0a880'])                // mắt nhắm, mũi
  return dd(o)
})()

export function Meditator() {
  const root = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => { root.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.18 }) // nhịp thở chậm
  return <group ref={root}><Voxels items={medBody} /></group>
}
