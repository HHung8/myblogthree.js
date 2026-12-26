import { box, dd, line, type Vox } from '../voxel'

/* ───────────── Giá vẽ + tranh núi tuyết và rừng thông ───────────── */
export const easel = (() => {
  const o: Vox[] = [], wood = '#5a3420', dark = '#3f2414'
  // khung: hai thanh đứng, thanh ngang trên, kẹp trên đầu, bệ đỡ
  box(o, -8, 8, 0, 1, 20, 2, wood); box(o, 8, 8, 0, 1, 20, 2, wood); box(o, -8, 27, 0, 17, 1, 2, wood)
  box(o, -2, 28, 0, 5, 1, 2, wood); box(o, -2, 29, 0, 1, 2, 1, wood); box(o, 2, 29, 0, 1, 2, 1, wood)
  box(o, -8, 8, 0, 17, 1, 4, wood); box(o, -8, 9, 3, 17, 1, 1, dark)
  // chân giá vẽ
  line(o, [-8, 8, 1], [-10, 0, 5], wood); line(o, [8, 8, 1], [10, 0, 5], wood); line(o, [0, 20, -1], [0, 0, -9], wood)

  // màu từng ô của tranh
  const paint = (x: number, y: number) => {
    // rừng thông: 5 cây, cao thấp xen kẽ
    const c = Math.round(x / 3) * 3   // tâm cây gần nhất
    const dx = Math.abs(x - c)
    const top = c % 6 === 0 ? 18 : 17
    if (y >= 13 && y <= top - dx * 2) return c % 6 === 0 ? '#0d4a2b' : '#1c7a42'
    if (y === 12 && dx === 0) return '#6b3a1f' // thân cây
    if (y <= 12) return '#eef6ff'              // nền tuyết

    // núi tuyết
    if (y <= 24 - Math.abs(x)) {
      const snowLine = x % 2 === 0 ? 19 : 20   // mép tuyết răng cưa
      if (y >= snowLine) return x <= 0 ? '#ffffff' : '#c9dcf5'
      return x <= 0 ? '#7488b8' : '#46598c'    // sườn sáng, sườn tối
    }

    if ((x - 5) ** 2 + (y - 23) ** 2 <= 2) return '#ffd21f' // mặt trời
    if (y === 23 && x >= -6 && x <= -4) return '#ffffff'    // mây
    return y >= 21 ? '#1f7fe0' : '#5cb8ff'                  // trời
  }
  for (let x = -7; x <= 7; x++)
    for (let y = 10; y <= 26; y++) o.push([x, y, 1, paint(x, y)])

  return dd(o)
})()