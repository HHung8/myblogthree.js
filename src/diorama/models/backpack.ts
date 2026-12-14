import { box, dd, type Vox } from '../voxel'

/* ───────────── Cặp sách (mặt trước hướng +z) ───────────── */
export const backpack = (() => {
  const o: Vox[] = [], main = '#2a5fb0', dark = '#1b2f55', pocket = '#3a74cc', zip = '#e8d9a8'
  box(o, -5, 0, -3, 10, 11, 6, main); box(o, -4, 11, -3, 8, 1, 6, main)    // thân + đỉnh bo
  box(o, -4, 1, 3, 8, 6, 2, pocket); box(o, -4, 7, 3, 8, 1, 2, dark)       // túi trước + nắp túi
  for (let x = -4; x <= 3; x++) o.push([x, 6, 4, zip])                     // khoá kéo túi trước
  for (let x = -4; x <= 4; x++) o.push([x, 9, 2, zip])                     // khoá kéo ngăn chính
  box(o, -6, 1, -1, 1, 5, 3, pocket); box(o, 5, 1, -1, 1, 5, 3, pocket)    // hai túi bên hông
  box(o, -3, 1, -4, 1, 9, 1, dark); box(o, 2, 1, -4, 1, 9, 1, dark)        // hai quai đeo phía sau
  o.push([-2, 12, 0, dark], [2, 12, 0, dark]); box(o, -2, 13, 0, 5, 1, 1, dark) // quai xách
  box(o, -1, 3, 5, 3, 2, 1, '#f2a31a')                                     // miếng logo
  o.push([4, 8, 3, '#ffd45e'], [4, 7, 3, '#e0443a'])                       // móc khoá treo ở khoá kéo
  return dd(o)
})()
