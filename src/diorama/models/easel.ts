import { box, dd, line, type Vox } from '../voxel'

/* ───────────── Giá vẽ + tranh bình hoa ───────────── */
export const easel = (() => {
  const o: Vox[] = [], wood = '#5a3420', dark = '#3f2414', canvas = '#d9b878', G = '#2f7a2f'
  // khung: hai thanh đứng, thanh ngang trên, kẹp trên đầu, bệ đỡ
  box(o, -8, 8, 0, 1, 20, 1, wood); box(o, 8, 8, 0, 1, 20, 1, wood); box(o, -8, 27, 0, 17, 1, 1, wood)
  box(o, -2, 28, 0, 5, 1, 2, wood); box(o, -2, 29, 0, 1, 2, 1, wood); box(o, 2, 29, 0, 1, 2, 1, wood)
  box(o, -8, 8, 0, 17, 1, 4, wood); box(o, -8, 9, 3, 17, 1, 1, dark)
  // chân giá vẽ
  line(o, [-8, 8, 1], [-10, 0, 5], wood); line(o, [8, 8, 1], [10, 0, 5], wood); line(o, [0, 20, -1], [0, 0, -9], wood)
  // toan
  box(o, -7, 9, 1, 15, 18, 1, canvas)
  // tranh: thân cây, cuống, hoa, bình
  const flower = (cx: number, cy: number, r: number, petal: string, center: string) => {
    for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++)
      if (Math.abs(dx) + Math.abs(dy) <= r) o.push([cx + dx, cy + dy, 2, dx === 0 && dy === 0 ? center : petal])
  }
  line(o, [0, 16, 2], [0, 21, 2], G); line(o, [0, 17, 2], [-4, 19, 2], G); line(o, [0, 17, 2], [4, 19, 2], G)
  line(o, [-3, 17, 2], [-1, 16, 2], G); line(o, [3, 17, 2], [1, 16, 2], G); o.push([-1, 19, 2, G], [1, 19, 2, G])
  flower(0, 23, 2, '#f2a31a', '#4a2410'); flower(-4, 21, 2, '#d8342a', '#ffb02e'); flower(4, 21, 2, '#ff7aa8', '#ffd45e')
  flower(-3, 18, 1, '#fbf6ea', '#ffd45e'); flower(3, 18, 1, '#e8552a', '#ffd45e')
  for (let x = -2; x <= 2; x++) o.push([x, 10, 2, '#1d3f8f'], [x, 14, 2, '#1d3f8f'])
  for (let y = 11; y <= 13; y++) for (let x = -3; x <= 3; x++) o.push([x, y, 2, x === -2 && y > 11 ? '#3a6fd0' : '#1d3f8f'])
  o.push([-1, 15, 2, '#1d3f8f'], [0, 15, 2, '#1d3f8f'], [1, 15, 2, '#1d3f8f'])
  return dd(o)
})()
