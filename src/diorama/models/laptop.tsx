import { box, dd, Glow, Voxels, type Vox } from '../voxel'

/* ───────────── Laptop (đặt trên khúc gỗ, màn hình hướng về +z) ───────────── */
export const laptopBody = (() => {
  const o: Vox[] = [], silver = '#b8bdc6'
  box(o, -4, 0, -2, 8, 1, 5, silver)                                       // thân
  for (let x = -3; x <= 3; x++) for (let z = -2; z <= 0; z++) o.push([x, 0, z, '#2a2d33']) // bàn phím
  for (let x = -1; x <= 1; x++) o.push([x, 0, 2, '#8d929a'])               // touchpad
  box(o, -4, 0, -3, 8, 1, 1, '#8d929a')                                    // bản lề
  box(o, -4, 1, -3, 8, 7, 1, '#2b2e35')                                    // khung màn hình
  return dd(o)
})()

export function Laptop() {
  return (
    <>
      <Voxels items={laptopBody} />
      <Glow p={[-0.5, 4, -2.42]} s={[6, 5, 0.2]} c="#6fc4ec" />
      {([[5.6, 3.6], [4.8, 2.4], [4.0, 4.2], [3.2, 1.6], [2.4, 3.0]] as [number, number][]).map(([y, w], i) => ( // vài dòng "code" trên màn hình
        <mesh key={i} position={[-3.2 + w / 2, y, -2.27]}>
          <boxGeometry args={[w, 0.45, 0.1]} /><meshBasicMaterial color="#0f3a55" />
        </mesh>
      ))}
      <pointLight position={[0, 5, 3]} color="#7fd0ff" intensity={0.35} decay={2} />
    </>
  )
}
