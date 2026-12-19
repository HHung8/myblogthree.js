import { FIRE, PALETTE, TERRAIN } from '../config'
import { hash, pick, shade, type TinyFlower, type Vox } from '../voxel'

/** Tỉ lệ thu nhỏ ngọn lửa + tàn lửa (1 = như cũ). Scene dùng cùng số này; đáy ấm tự hạ theo. */
export const FLAME_SCALE = 0.7

/* Nền đất + cỏ + hoa, và hố lửa (có khung treo ấm) */
const terrain = (() => {
  const ground: Vox[] = [], pit: Vox[] = [], flowers: TinyFlower[] = []
  const { grass, dirt, stone, warmStone } = PALETTE
  const { groundMin: GMIN, groundMax: GMAX, pitRadius: RP } = TERRAIN

  /* ---------- Nền đất + cỏ + hoa ---------- */
  for (let x = GMIN; x <= GMAX; x++) for (let z = GMIN; z <= GMAX; z++) {
    if (Math.hypot(x, z) < RP * FIRE.scale + 0.2) continue // chừa chỗ cho hố lửa (tự theo FIRE.scale)
    const d = Math.hypot(x, z) + (hash(x, 13, z) - 0.5) * 3
    ground.push([x, -1, z, pick(grass, x, 2, z)])
    for (let y = -2; y >= -9; y--) // khối đất dày, càng xuống càng tối, lấm tấm đá xám xanh
      ground.push([x, y, z, hash(x, y, z) > 0.92 ? '#8c96a6' : shade(pick(dirt, x, y, z), 1 - (-y - 2) * 0.07)])
    const r = hash(x, 7, z)
    let top = -0.5 // mặt trên của cỏ tại ô này
    if (d >= 10.5 && r > 0.75) { // cỏ ngắn, thưa hơn
      ground.push([x, 0, z, pick(grass, x, 5, z)]) // chỉ cao đúng 1 ô
      top = 0.5
    }
    if (d >= 10.5) { // hoa nhỏ xíu, mỗi ô tối đa 2 bông
      for (let k = 0; k < 2; k++) {
        if (hash(x, 21 + k, z) > TERRAIN.flowerDensity) continue
        flowers.push([
          x + (hash(x, 31 + k, z) - 0.5) * 0.7,
          top + TERRAIN.flowerSize / 2,
          z + (hash(x, 41 + k, z) - 0.5) * 0.7,
          TERRAIN.flowerColors[Math.floor(hash(x, 51 + k, z) * TERRAIN.flowerColors.length)],
        ])
      }
    }
  }

  /* ---------- Hố lửa ---------- */
  // Các ô từ y >= 0 (đá, ván, cột, ấm) ghi vào đây để không bị chồng lên nhau
  const occ = new Set<string>()
  const put = (x: number, y: number, z: number, c: string) => {
    const k = `${x},${y},${z}`
    if (occ.has(k)) return
    occ.add(k)
    pit.push([x, y, z, c])
  }

  // Các thông số chỉnh nhanh (đơn vị: ô voxel của hố, chưa nhân FIRE.scale)
  const INNER = 11        // bán kính trong của vòng đá (lòng hố tối nằm bên trong)
  const OUTER = 18.5      // bán kính ngoài của vòng đá
  const STONE_MAX_H = 3.5 // độ cao tối đa thêm vào của cụm đá
  const PLANKS = 8        // số ván gỗ
  const PLANK_R = 9.5     // ván nằm cách tâm bao nhiêu (sát mép trong vòng đá)
  const S = 0.7           // tỉ lệ khung + ấm (1 = cỡ ban đầu, nhỏ hơn = bé hơn)
  const FRAME_R = Math.round(18 * S) // hai cột đứng cách tâm bao nhiêu
  const THICK = 1         // độ dày cột + xà ngang (ô voxel; 1 = mảnh, 2 = dày như trước)
  const FRAME_ANGLE = 0.14 // góc của xà ngang quanh trục dọc (rad). Đổi để xoay cả khung
  const POT_Y = Math.round(15 * FLAME_SCALE) // đáy ấm: tự hạ theo ngọn lửa để lửa vẫn chạm đáy
  // kích thước ấm (ô voxel)
  const pw = Math.max(4, Math.round(8 * S)), pd = Math.max(3, Math.round(7 * S)), ph = Math.max(3, Math.round(7 * S))
  const band = Math.max(1, Math.round(2 * S)), lidH = Math.max(1, Math.round(2 * S))
  const bailTop = ph + lidH + 1       // độ cao thanh quai (so với đáy ấm)
  const BAR_Y = POT_Y + bailTop + 4   // độ cao xà ngang: cao hơn quai 4 ô cho xích

  // 1) Ván gỗ nâu cam, ngắn, rời nhau, nằm tiếp tuyến sát mép trong vòng đá
  const plankSide = ['#8a4420', '#7a3a1c', '#96502a', '#843f1e']
  const plankTop = ['#b8672f', '#a85a2c', '#c4773a', '#b0602e']
  for (let i = 0; i < PLANKS; i++) {
    const a = (i / PLANKS) * Math.PI * 2 + 0.3 + (hash(i, 5, 9) - 0.5) * 0.25
    const r = PLANK_R + (hash(i, 6, 9) - 0.5) * 1.2
    const hgt = 2 + (hash(i, 7, 9) > 0.5 ? 1 : 0)
    const cx = Math.cos(a), cz = Math.sin(a) // hướng từ tâm ra ngoài
    for (let s = -2.6; s <= 2.6; s += 0.5) for (let w = -1; w <= 1; w += 0.5) {
      const x = Math.round(cx * (r + w) - cz * s)
      const z = Math.round(cz * (r + w) + cx * s)
      for (let y = 0; y < hgt; y++) put(x, y, z, y === hgt - 1 ? plankTop[i % 4] : plankSide[i % 4])
    }
  }

  // 2) Khung treo ấm: hai cột gỗ có chạng ba, xà ngang gác lên, xích thả xuống
  const wood = ['#6b3a22', '#5a2f1a', '#7a4428', '#84502c']
  const ca = Math.cos(FRAME_ANGLE), sa = Math.sin(FRAME_ANGLE)
  const block = (cx: number, cz: number, y: number, c: string) => { // khối THICK x THICK quanh (cx, cz)
    const x = Math.round(cx), z = Math.round(cz)
    for (let i = 0; i < THICK; i++) for (let j = 0; j < THICK; j++) put(x - i, y, z - j, c)
  }
  for (const sgn of [1, -1]) {
    const px = ca * FRAME_R * sgn, pz = sa * FRAME_R * sgn
    const x0 = Math.round(px), z0 = Math.round(pz)
    for (let y = 0; y < BAR_Y; y++) block(px, pz, y, pick(wood, x0, y, z0)) // thân cột
    for (const side of [1, -1]) for (let y = BAR_Y; y <= BAR_Y + THICK + 1; y++) { // hai nhánh chạng ba (mảnh, 1 ô)
      const near = y < BAR_Y + THICK
      const off = side > 0 ? (near ? 1 : 2) : (near ? -THICK : -THICK - 1) // vuông góc với xà, ôm lấy xà
      const x = x0 + Math.round(-sa * off), z = z0 + Math.round(ca * off)
      put(x, y, z, y === BAR_Y + THICK + 1 ? '#9a5a2c' : pick(wood, x, y, z))
    }
  }
  for (let t = -(FRAME_R + 3); t <= FRAME_R + 3; t += 0.5) // xà ngang, thò ra hai đầu cột
    for (let y = BAR_Y; y < BAR_Y + THICK; y++) block(ca * t, sa * t, y, pick(wood, Math.round(t), y, 3))

  // 3) Ấm treo giữa xà: thân xám tím, dải dưới đậm, nắp, quai, xích
  const potBand = '#6c6c86', potSide = '#9494ad', potTop = '#b4b4cc', potLid = '#c4c4da'
  const potDark = '#1d1d26', bail = '#3a3a46', chain = '#4a4a55'
  const x0 = -Math.floor(pw / 2), z0 = -Math.floor(pd / 2)
  for (let x = x0 + 1; x <= x0 + 2; x++) put(x, POT_Y + ph + lidH - 1, z0 + 1, potDark) // lỗ đen trên nắp
  for (let x = x0; x < x0 + pw; x++) for (let z = z0; z < z0 + pd; z++) for (let y = 0; y < ph; y++) // thân
    put(x, POT_Y + y, z, y < band ? potBand : y === ph - 1 ? potTop : potSide)
  for (let x = x0 + 1; x <= x0 + pw - 2; x++) for (let z = z0 + 1; z <= z0 + pd - 2; z++) for (let y = ph; y < ph + lidH; y++) // nắp
    put(x, POT_Y + y, z, potLid)
  for (let y = ph - 1; y <= bailTop; y++) { put(x0 - 1, POT_Y + y, 0, bail); put(x0 + pw, POT_Y + y, 0, bail) } // hai tai quai
  for (let x = x0 - 1; x <= x0 + pw; x++) put(x, POT_Y + bailTop, 0, bail) // thanh quai
  for (let y = POT_Y + bailTop + 1; y < BAR_Y; y++) put(0, y, 0, chain) // xích nối lên xà

  // 4) Lòng hố + vòng đá lổn nhổn
  for (let x = -RP; x <= RP; x++) for (let z = -RP; z <= RP; z++) {
    const d = Math.hypot(x, z) + (hash(x, 13, z) - 0.5) * 2.5
    if (d > RP) continue

    // mặt hố: tâm là than hồng + tro đen, ra ngoài chuyển nâu sẫm rồi sang cỏ
    let floor: string
    if (d < INNER) {
      const coal = d < 7 && hash(x, 4, z) > 0.9
      floor = coal ? (hash(x, 8, z) > 0.5 ? '#8a2d10' : '#5a1d0c')
        : d < 6 ? (hash(x, 1, z) > 0.5 ? '#120d0a' : '#1e1814')
        : (hash(x, 1, z) > 0.5 ? '#1e1814' : '#2a211b')
    } else if (d < 16) floor = hash(x, 3, z) > 0.6 ? '#3a2e24' : '#2a211b'
    else floor = pick(grass, x, 2, z)
    pit.push([x, -1, z, floor])
    for (let y = -2; y >= -20; y--)
      pit.push([x, y, z, shade(pick(dirt, x, y, z), Math.max(0.5, 1 - (-y - 2) * 0.07))])

    // vòng đá: cụm đá 3x3 cao thấp khác nhau, cao nhất ở giữa vòng
    if (d >= INNER && d < OUTER) {
      const mid = (INNER + OUTER) / 2
      const env = Math.max(0, 1 - Math.abs(d - mid) / ((OUTER - INNER) / 2)) // 0 ở mép, 1 ở giữa vòng
      const lump = hash(Math.floor(x / 3), 11, Math.floor(z / 3)) * 0.65 + hash(x, 17, z) * 0.35
      const h = Math.round(1 + lump * env * STONE_MAX_H)
      if (hash(x, 12, z) < 0.5 + 0.45 * env) {
        for (let y = 0; y < h; y++) {
          const base = d < mid - 1 ? pick(warmStone, x, y + 3, z) : pick(stone, x, y + 3, z) // trong ấm, ngoài trắng kem
          put(x, y, z, shade(base, 0.8 + 0.2 * (h > 1 ? y / (h - 1) : 1))) // lớp dưới tối hơn lớp trên
        }
      }
    } else if (d >= OUTER && hash(x, 19, z) > 0.93) {
      put(x, 0, z, pick(stone, x, 3, z)) // vài viên đá lẻ rơi ra ngoài cỏ
    }
  }

  return { ground, pit, flowers }
})()
export const { ground, pit, flowers } = terrain