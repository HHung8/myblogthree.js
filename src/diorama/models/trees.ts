import { blob, box, dd, hash, pick, type Vox } from '../voxel'

/* ───────────── Cây phong: tán nhiều tầng hình sao 5 cánh, thu nhỏ dần thành dáng tam giác ───────────── */
export const mapleTree = (L: string[], T: string[], tiers = 6, trunk = '#4a2e1c') => {
  const o: Vox[] = []
  box(o, -1, 0, -1, 3, 24, 3, trunk)                                                          // thân
  box(o, -3, 0, 0, 2, 2, 1, trunk); box(o, 2, 0, -1, 2, 2, 1, trunk); box(o, 0, 0, 2, 1, 2, 2, trunk) // rễ nổi
  for (let i = 0; i < tiers; i++) {
    const base = 11 + i * 4, R = 14 - i * 2.3, rot = i * 0.6                                  // mỗi tầng xoay lệch một chút
    const cols = i >= tiers - 2 ? T : L                                                       // hai tầng trên cùng sáng hơn
    for (let x = -15; x <= 15; x++) for (let z = -15; z <= 15; z++) {
      const r = Math.hypot(x, z), th = Math.atan2(z, x)
      const lobe = 0.62 + 0.38 * Math.pow(Math.abs(Math.cos(2.5 * (th + rot))), 2)          // 5 cánh nhọn
      const edge = R * lobe
      if (r > edge) continue
      const rim = r > edge - 1.6                                                              // mép lá cụp xuống
      const y0 = rim ? base : base + 1, y1 = base + 2 + (r < R * 0.45 ? 1 : 0)
      for (let y = y0; y <= y1; y++) o.push([x, y, z, pick(cols, x, y + i, z)])
    }
  }
  const topY = 11 + tiers * 4
  box(o, 0, topY - 2, 0, 1, 3, 1, T[0]); o.push([0, topY + 1, 0, T[1]])                      // chóp nhọn trên đỉnh
  return dd(o)
}

/* ───────────── Cây to ───────────── */
export const oak = (() => {
  const o: Vox[] = [], L = ['#2f7a25', '#3a8a2c', '#256a1f', '#4a9a32']
  box(o, -2, 0, -2, 4, 14, 4, '#5a3420'); box(o, -4, 0, -1, 2, 2, 2, '#5a3420'); box(o, 2, 0, -1, 2, 2, 2, '#5a3420')
  blob(o, 0, 19, 0, 10, 6, 10, L); blob(o, -5, 15, 2, 6, 4, 6, L); blob(o, 6, 16, -2, 6, 4, 6, L); blob(o, 0, 25, 0, 6, 3, 6, L)
  return dd(o)
})()

/* ───────────── Cây lá phong cam ───────────── */
export const maple = mapleTree(
  ['#e8731a', '#f08a24', '#d9561a', '#f2a33a', '#c9461a'],
  ['#f5b94a', '#f2a33a', '#f8c85a'])
export const mapleRed = mapleTree(
  ['#c9302a', '#d9442a', '#b32424', '#e0562a', '#a01f20'],
  ['#f08a24', '#e8731a', '#f2a33a'], 5)
