import { box as _box, dd, hash, pick, type Vox } from '../voxel'

/* ───────────── Gốc cây tròn: thân thẳng nâu sẫm, mặt trên vân cam ───────────── */
export const stump = (() => {
  const o: Vox[] = []
  const bark = ['#2e1a10', '#28160d', '#341e12', '#23130b']

  for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) for (let y = 0; y <= 5; y++) {
    const r = Math.hypot(x, z)
    if (r > 6.3) continue // cùng một bán kính từ chân đến đỉnh

    let col: string
    if (y === 5) col = r > 5.3 ? '#3a2214' : r > 4.2 ? '#b8732f' : r > 3 ? '#6e3f1c' : '#a8652a'
    else col = pick(bark, x, y, z)
    o.push([x, y, z, col])
  }
  return dd(o)
})()