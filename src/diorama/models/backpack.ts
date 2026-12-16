import { box, dd, type Vox } from '../voxel'

/* ───────────── Balo leo núi (mặt trước hướng +z) ───────────── */
export const backpack = (() => {
  const o: Vox[] = []
  const main = '#26272b', light = '#3a3c42', dark = '#17181b', strap = '#6b6f78'
  const buckle = '#e8d9a8', red = '#c0392b'

  // thân cao + đáy tối
  box(o, -5, 0, -3, 10, 13, 6, main)
  box(o, -5, 0, -3, 10, 3, 6, dark)
  // nắp trên (hơi chờm ra trước) + đỉnh bo
  box(o, -5, 13, -3, 10, 2, 7, light)
  box(o, -4, 15, -3, 8, 1, 6, light)
  // túi trước + khoá kéo
  box(o, -3, 4, 3, 6, 6, 2, light)
  box(o, -2, 8, 4, 4, 1, 1, strap)
  o.push([1, 7, 4, buckle])
  // hai dây nén từ nắp xuống đáy, có khoá cài
  for (const x of [-4, 3]) {
    box(o, x, 3, 3, 1, 10, 1, strap)
    box(o, x, 13, 4, 1, 2, 1, strap)
    o.push([x, 11, 3, buckle])
  }

  // thảm cuộn lớn trên đỉnh (bo tròn)
  const sea = '#1f4486', seaDark = '#193870', seaEnd = '#142c5a'
   const X0 = -7, LEN = 14      // điểm bắt đầu và chiều dài
  const CY = 16, CZ = -1       // tâm cuộn
  const R2 = 6    
  for (let x = X0; x < X0 + LEN; x++) {
    const end = x === X0 || x === X0 + LEN - 1
    const strapHere = x === -4 || x === 3   // vị trí hai dây đỏ
    for (let dy = -5; dy <= 5; dy++) for (let dz = -5; dz <= 5; dz++) {
      const d = dy * dy + dz * dz
      if (d > R2) continue
      let c = (dy + dz) % 2 === 0 ? sea : seaDark
      if (end) c = d <= 2 ? sea : seaEnd    // hai đầu cuộn
      if (strapHere) c = red
      o.push([x, CY + dy, CZ + dz, c])
    }
  }
  // bên trái: bình nước trong túi lưới
  box(o, -7, 3, -1, 2, 7, 2, '#3fb5a8')
  box(o, -7, 10, -1, 2, 1, 2, buckle)
  box(o, -7, 2, -1, 2, 3, 2, strap)
  // bên phải: túi hông + ca sắt treo
  box(o, 5, 2, -2, 1, 5, 4, dark)
  box(o, 6, 5, 0, 2, 3, 2, '#e8e4d8')
  box(o, 6, 8, 0, 2, 1, 2, '#3a5a8c')
  // gậy leo núi dựng sau túi hông
  box(o, 5, 0, -3, 1, 15, 1, '#c9ccd4')
  box(o, 5, 13, -3, 1, 3, 1, strap)

  // hai quai đeo + đai hông phía sau
  box(o, -3, 2, -4, 2, 11, 1, strap)
  box(o, 1, 2, -4, 2, 11, 1, strap)
  box(o, -5, 2, -4, 10, 2, 1, dark)

  return dd(o)
})()