import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { TERRAIN } from './config'

/* Bộ máy voxel nhỏ: hàm tiện ích + component vẽ hàng loạt khối. Thường không cần sửa file này. */
export type Vox = [number, number, number, string]
export type TinyFlower = [number, number, number, string]
export const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return s - Math.floor(s)
}
export const pick = (a: string[], x: number, y: number, z: number) => a[Math.floor(hash(x, y, z) * a.length)]
export const box = (o: Vox[], x: number, y: number, z: number, w: number, h: number, d: number, c: string) => {
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) o.push([x + i, y + j, z + k, c])
}
export const HOT = (hex: string, k = 3) => new THREE.Color(hex).multiplyScalar(k)
export const V = 0.1
export const shade = (hex: string, f: number) => '#' + new THREE.Color(hex).multiplyScalar(f).getHexString()
export const dd = (o: Vox[]) => [...new Map(o.map((v) => [`${v[0]},${v[1]},${v[2]}`, v] as [string, Vox])).values()]
export const blob = (o: Vox[], cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, cols: string[]) => {
  for (let x = -rx; x <= rx; x++) for (let y = -ry; y <= ry; y++) for (let z = -rz; z <= rz; z++) {
    const d = (x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 + (hash(x + cx, y + cy, z + cz) - 0.5) * 0.45
    if (d < 1) o.push([cx + x, cy + y, cz + z, cols[Math.floor(hash(x, y + 9, z) * cols.length)]])
  }
}



export const line = (o: Vox[], a: [number, number, number], b: [number, number, number], c: string) => {
  const n = Math.max(...a.map((v, i) => Math.abs(v - b[i])))
  for (let i = 0; i <= n; i++) o.push([...(a.map((v, k) => Math.round(v + ((b[k] - v) * i) / n)) as [number, number, number]), c])
}

export function Voxels({ items }: { items: Vox[] }) {
  const mesh = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), c = new THREE.Color()
    items.forEach(([x, y, z, col], i) => {
      mesh.current.setMatrixAt(i, m.makeTranslation(x, y, z))
      mesh.current.setColorAt(i, c.set(col).multiplyScalar(0.94 + 0.12 * hash(x, y, z)))
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.instanceColor!.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [items])
  return (
    <instancedMesh key={items.length} ref={mesh} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      <boxGeometry />
      <meshStandardMaterial roughness={1} />
    </instancedMesh>
  )
}
/* ───────────── Hoa nhỏ xíu (khối lập phương nhỏ, đặt tự do trên cỏ) ───────────── */
export function TinyFlowers({ items, size = TERRAIN.flowerSize }: { items: TinyFlower[]; size?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), c = new THREE.Color()
    items.forEach(([x, y, z, col], i) => {
      mesh.current.setMatrixAt(i, m.makeScale(size, size, size).setPosition(x, y, z))
      mesh.current.setColorAt(i, c.set(col))
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.instanceColor!.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [items, size])
  return (
    <instancedMesh key={items.length} ref={mesh} args={[undefined, undefined, items.length]}>
      <boxGeometry />
      <meshStandardMaterial roughness={0.6} />
    </instancedMesh>
  )
}
export const Glow = ({ p, s, c = '#ffc94a' }: { p: [number, number, number]; s: [number, number, number]; c?: string }) => (
  <mesh position={p}><boxGeometry args={s} /><meshBasicMaterial color={HOT(c, 2.5)} toneMapped={false} /></mesh>
)
