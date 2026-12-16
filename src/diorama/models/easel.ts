import { box, dd, line, type Vox } from '../voxel'

/* ───────────── Giá vẽ + dây phơi ảnh ───────────── */
export const easel = (() => {
  const o: Vox[] = [], wood = '#5a3420', dark = '#3f2414', canvas = '#d9b878', rope = '#7a4a28'
  // khung: hai thanh đứng, thanh ngang trên, kẹp trên đầu, bệ đỡ
  box(o, -8, 8, 0, 1, 20, 1, wood); box(o, 8, 8, 0, 1, 20, 1, wood); box(o, -8, 27, 0, 17, 1, 1, wood)
  box(o, -2, 28, 0, 5, 1, 2, wood); box(o, -2, 29, 0, 1, 2, 1, wood); box(o, 2, 29, 0, 1, 2, 1, wood)
  box(o, -8, 8, 0, 17, 1, 4, wood); box(o, -8, 9, 3, 17, 1, 1, dark)
  // chân giá vẽ
  line(o, [-8, 8, 1], [-10, 0, 5], wood); line(o, [8, 8, 1], [10, 0, 5], wood); line(o, [0, 20, -1], [0, 0, -9], wood)
  // toan
  box(o, -7, 9, 1, 15, 18, 1, canvas)

  // x: mép trái, y: mép dưới của tấm ảnh (rộng 5, cao 6)
  const polaroid = (x: number, y: number, sky: string, hill: string) => {
    box(o, x, y, 2, 5, 6, 1, '#fbf6ea')   // viền trắng
    const art = ['SSO', 'SHS', 'HHH']      // hàng trên → dưới: trời, đồi, mặt trời
    art.forEach((row, r) => [...row].forEach((c, i) =>
      o.push([x + 1 + i, y + 4 - r, 3, c === 'S' ? sky : c === 'H' ? hill : '#ffd45e'])))
    box(o, x + 2, y + 5, 3, 1, 2, 1, '#d8342a') // kẹp
  }

  // hai dây, mỗi dây hai ảnh
  line(o, [-7, 24, 2], [7, 24, 2], rope); line(o, [-7, 16, 2], [7, 16, 2], rope)
  polaroid(-6, 18, '#7ec8f0', '#2f7a2f'); polaroid(2, 18, '#ff9a6a', '#6a3d7a')
  polaroid(-6, 10, '#1d3f8f', '#c9d8ee'); polaroid(2, 10, '#bfe6f5', '#1d6f8f')
  return dd(o)
})()