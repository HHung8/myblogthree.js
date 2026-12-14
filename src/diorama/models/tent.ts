import { box, dd, type Vox } from '../voxel'

/* ───────────── Lều cắm trại chữ A (cửa mở về +z) ───────────── */
export const tent = (() => {
  const o: Vox[] = []
  for (let z = -7; z <= 6; z++) {
    const c = z % 4 < 2 ? '#d9702a' : '#c9602a'
    for (let y = 0; y < 10; y++) {
      const w = 7 - Math.floor(y * 0.75)
      for (const x of [-w, -w + 1, w - 1, w]) if (x * x <= w * w) o.push([x, y, z, c])
    }
    o.push([0, 10, z, '#5a3420'], [-1, 9, z, c], [0, 9, z, c], [1, 9, z, c])
  }
  for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) o.push([x, 0, z, '#3a2a20']) // sàn
  for (let y = 1; y < 10; y++) for (let x = -(7 - Math.floor(y * 0.75)); x <= 7 - Math.floor(y * 0.75); x++) o.push([x, y, -7, '#8f4a1e']) // vách sau
  for (const [x, z] of [[-9, 8], [9, 8], [-9, -8], [9, -8]]) box(o, x, 0, z, 1, 2, 1, '#6b4226') // cọc dây
  return dd(o)
})()
