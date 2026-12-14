import { FIRE, PALETTE, TERRAIN } from '../config'
import { box, hash, pick, shade, type TinyFlower, type Vox } from '../voxel'

/* Nền đất + cỏ + hoa, và hố lửa */
const terrain = (() => {
  const ground: Vox[] = [], pit: Vox[] = [], flowers: TinyFlower[] = []
  const { grass, dirt, stone, warmStone } = PALETTE
  const { groundMin: GMIN, groundMax: GMAX, pitRadius: RP } = TERRAIN
  for (let x = GMIN; x <= GMAX; x++) for (let z = GMIN; z <= GMAX; z++) {
    if (Math.hypot(x, z) < RP * FIRE.scale + 0.2) continue // chừa chỗ cho hố lửa (tự theo FIRE.scale)
    const d = Math.hypot(x, z) + (hash(x, 13, z) - 0.5) * 3
    ground.push([x, -1, z, pick(grass, x, 2, z)])
    for (let y = -2; y >= -9; y--) // khối đất dày, càng xuống càng tối, lấm tấm đá xám xanh
      ground.push([x, y, z, hash(x, y, z) > 0.92 ? '#8c96a6' : shade(pick(dirt, x, y, z), 1 - (-y - 2) * 0.07)])
    const r = hash(x, 7, z)
    let top = -0.5 // mặt trên của cỏ tại ô này
    if (d >= 10.5 && r > 0.75) { // cỏ ngắn, thưa hơn (trước là r > 0.6)
      ground.push([x, 0, z, pick(grass, x, 5, z)]) // chỉ cao đúng 1 ô
      top = 0.5
    }
    if (d >= 10.5) { // hoa nhỏ xíu, mỗi ô tối đa 2 bông
      for (let k = 0; k < 2; k++) {
        if (hash(x, 21 + k, z) > TERRAIN.flowerDensity) continue // đổi 0.12 để chỉnh mật độ (nhỏ hơn = ít hoa hơn)
        flowers.push([
          x + (hash(x, 31 + k, z) - 0.5) * 0.7,
          top + TERRAIN.flowerSize / 2,
          z + (hash(x, 41 + k, z) - 0.5) * 0.7,
          TERRAIN.flowerColors[Math.floor(hash(x, 51 + k, z) * TERRAIN.flowerColors.length)],
        ])
      }
    }
  }
  for (let x = -RP; x <= RP; x++) for (let z = -RP; z <= RP; z++) {
    const d = Math.hypot(x, z) + (hash(x, 13, z) - 0.5) * 2.5
    if (d > RP) continue
    pit.push([x, -1, z, d < 10 ? (hash(x, 1, z) > 0.5 ? '#1e1814' : '#2a211b') : pick(grass, x, 2, z)])
    for (let y = -2; y >= -20; y--) pit.push([x, y, z, shade(pick(dirt, x, y, z), Math.max(0.5, 1 - (-y - 2) * 0.07))])
    if (d >= 11 && d < 18) { // vòng đá nham nhở, to hơn
      const h = 2 + Math.floor(hash(Math.floor(x / 2), 11, Math.floor(z / 2)) * 4)
      if (hash(x, 12, z) < 0.92) for (let y = 0; y < h; y++)
        pit.push([x, y, z, d < 13.5 ? pick(warmStone, x, y + 3, z) : pick(stone, x, y + 3, z)])
    }
  }
  const log = '#6b3a22', end = '#8a5a30'
  box(pit, -5, 0, -8, 10, 2, 2, log); box(pit, -5, 0, 7, 10, 2, 2, log)
  box(pit, -8, 0, -5, 2, 2, 10, log); box(pit, 7, 0, -5, 2, 2, 10, log)
  box(pit, -5, 0, -8, 1, 2, 2, end); box(pit, 4, 0, 7, 1, 2, 2, end); box(pit, -8, 0, 4, 2, 2, 1, end); box(pit, 7, 0, -5, 2, 2, 1, end)
  return { ground, pit, flowers }
})()
export const { ground, pit, flowers } = terrain
