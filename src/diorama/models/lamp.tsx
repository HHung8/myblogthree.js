import * as THREE from 'three'
import { box, dd, Glow, Voxels, type Vox } from '../voxel'

/* ───────────── Đèn lồng: hộp đứng, khung tối, kính vàng lớn ───────────── */
export const lampBody = (() => {
  const o: Vox[] = [], dark = '#16161c', trim = '#2a2a33'
  box(o, -2, 0, -2, 5, 1, 5, trim)                                           // đáy
  for (const x of [-2, 2]) for (const z of [-2, 2]) box(o, x, 1, z, 1, 7, 1, dark) // 4 cột cao
  box(o, -2, 8, -2, 5, 1, 5, dark)                                           // nắp
  box(o, -1, 9, -1, 3, 1, 3, trim)                                           // chóp
  return dd(o)
})()

export function Lamp({ c = '#ffd36a' }: { c?: string }) {
  return (
    <>
      <Voxels items={lampBody} />
      {/* kính gần sát mặt ngoài, cột góc vẫn nhô ra làm viền */}
      <Glow p={[0, 4.5, 0]} s={[4.4, 7, 4.4]} c={c} />
      {([[6, 0.07], [10, 0.03]] as [number, number][]).map(([r, op], i) => (   // quầng sáng mờ quanh đèn
        <mesh key={i} position={[0, 4.5, 0]}>
          <sphereGeometry args={[r, 20, 14]} />
          <meshBasicMaterial color="#ffb04a" transparent opacity={op} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 4.5, 0]} color="#ffb04a" intensity={0.9} decay={2} />
    </>
  )
}