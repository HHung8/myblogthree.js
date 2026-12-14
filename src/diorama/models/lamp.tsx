import * as THREE from 'three'
import { box, dd, Glow, Voxels, type Vox } from '../voxel'

/* ───────────── Đèn lồng đặt dưới đất: khung đen, kính vàng phát sáng, quai tròn ───────────── */
export const lampBody = (() => {
  const o: Vox[] = [], dark = '#16161c', trim = '#2a2a33'
  box(o, -2, 0, -2, 5, 1, 5, trim)                                                           // đáy
  for (const x of [-2, 2]) for (const z of [-2, 2]) box(o, x, 1, z, 1, 5, 1, dark)           // bốn thanh khung
  box(o, -2, 6, -2, 5, 1, 5, trim); box(o, -1, 7, -1, 3, 1, 3, dark)                         // nắp
  o.push([0, 8, 0, dark], [-1, 9, 0, dark], [1, 9, 0, dark], [0, 10, 0, dark])               // quai vòng
  return dd(o)
})()

export function Lamp({ c = '#ffd36a' }: { c?: string }) {
  return (
    <>
      <Voxels items={lampBody} />
      <Glow p={[0, 3.5, 0]} s={[3, 5, 3]} c={c} />
      {([[4, 0.08], [7, 0.04]] as [number, number][]).map(([r, op], i) => (   // quầng sáng nhỏ quanh đèn
        <mesh key={i} position={[0, 3.5, 0]}>
          <sphereGeometry args={[r, 20, 14]} />
          <meshBasicMaterial color="#ffb04a" transparent opacity={op} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 3.5, 0]} color="#ffb04a" intensity={0.9} decay={2} />
    </>
  )
}
