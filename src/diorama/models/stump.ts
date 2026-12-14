import { box, dd, hash, pick, type Vox } from '../voxel'

/* ───────────── Gốc cây tròn (mặt cắt có vân năm, mặt trên phẳng để đặt laptop) ───────────── */
export const stump = (() => {
  const o: Vox[] = [], bark = ['#6b3a22', '#5a3420', '#7a4528', '#4a2e1c']
  for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) for (let y = 0; y <= 5; y++) {
    const r = Math.hypot(x, z)
    const R = (y <= 1 ? 6.3 : 5.4) + (hash(x, y + 3, z) - 0.5) * 0.5 // chân gốc loe ra một chút
    if (r > R) continue
    let col: string
    if (y === 5) col = r < 1.3 ? '#8a5a30' : r < 2.6 ? '#c9a06a' : r < 3.6 ? '#b8895a' : r < 4.6 ? '#c9a06a' : '#7a4528' // vân năm
    else col = hash(x, y, z) > 0.93 ? '#3f6b2a' : pick(bark, x, y, z) // vỏ cây, thỉnh thoảng có rêu
    o.push([x, y, z, col])
  }
  box(o, 6, 0, -1, 2, 1, 2, '#5a3420'); box(o, -8, 0, -1, 2, 1, 2, '#5a3420') // vài rễ nổi
  box(o, -1, 0, 6, 2, 1, 2, '#5a3420'); box(o, 0, 0, -8, 2, 1, 2, '#5a3420')
  return dd(o)
})()
