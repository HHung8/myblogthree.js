import { FIRE, PALETTE, TERRAIN } from '../config'
import { hash, pick, shade, type TinyFlower, type Vox } from '../voxel'

export const FLAME_SCALE = 0.7

const terrain = (() => {
  const ground: Vox[] = [], pit: Vox[] = [], potFrame: Vox[] = [], flowers: TinyFlower[] = []
  const { grass, dirt } = PALETTE
  const { groundMin: GMIN, groundMax: GMAX, pitRadius: RP } = TERRAIN

  /* ---------- Nền đất + cỏ + hoa ---------- */
  for (let x = GMIN; x <= GMAX; x++) for (let z = GMIN; z <= GMAX; z++) {
    if (Math.hypot(x, z) < RP * FIRE.scale + 0.2) continue
    const d = Math.hypot(x, z) + (hash(x, 13, z) - 0.5) * 3
    ground.push([x, -1, z, pick(grass, x, 2, z)])
    for (let y = -2; y >= -9; y--)
      ground.push([x, y, z, hash(x, y, z) > 0.92 ? '#8c96a6' : shade(pick(dirt, x, y, z), 1 - (-y - 2) * 0.07)])
    let top = -0.5
    if (d >= 10.5 && hash(x, 7, z) > 0.75) {
      ground.push([x, 0, z, pick(grass, x, 5, z)])
      top = 0.5
    }
    if (d >= 10.5) {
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

  const occ = new Set<string>()
  let target = potFrame
  const put = (x: number, y: number, z: number, c: string) => {
    const k = `${x},${y},${z}`
    if (occ.has(k)) return
    occ.add(k)
    target.push([x, y, z, c])
  }

  /* ---------- Khung + ấm ---------- */
  const FRAME_R = 13, FRAME_ANGLE = 0.14
  const POT_Y = Math.round(15 * FLAME_SCALE)
  const pw = 6, pd = 5, ph = 5, lidH = 1
  const bailTop = ph + lidH + 1
  const BAR_Y = POT_Y + bailTop + 4

  const wood = ['#6b3a22', '#5a2f1a', '#7a4428', '#84502c']
  const ca = Math.cos(FRAME_ANGLE), sa = Math.sin(FRAME_ANGLE)
  for (const sgn of [1, -1]) {
    const px = Math.round(ca * FRAME_R * sgn), pz = Math.round(sa * FRAME_R * sgn)
    for (let y = 0; y < BAR_Y + 3; y++) put(px, y, pz, pick(wood, px, y, pz))
  }
  for (let t = -(FRAME_R + 3); t <= FRAME_R + 3; t += 0.5)
    put(Math.round(ca * t), BAR_Y, Math.round(sa * t), pick(wood, Math.round(t), BAR_Y, 3))

  const x0 = -Math.floor(pw / 2), z0 = -Math.floor(pd / 2)
  for (let x = x0; x < x0 + pw; x++) for (let z = z0; z < z0 + pd; z++) for (let y = 0; y < ph; y++)
    put(x, POT_Y + y, z, y === 0 ? '#6c6c86' : '#9494ad')
  for (let x = x0 + 1; x < x0 + pw - 1; x++) for (let z = z0 + 1; z < z0 + pd - 1; z++)
    put(x, POT_Y + ph, z, x === 0 && z === 0 ? '#1d1d26' : '#c4c4da')
  for (let y = ph - 1; y <= bailTop; y++) { put(x0 - 1, POT_Y + y, 0, '#3a3a46'); put(x0 + pw, POT_Y + y, 0, '#3a3a46') }
  for (let x = x0 - 1; x <= x0 + pw; x++) put(x, POT_Y + bailTop, 0, '#3a3a46')
  for (let y = POT_Y + bailTop + 1; y < BAR_Y; y++) put(0, y, 0, '#4a4a55')

  /* ---------- Hố lửa ---------- */
  target = pit

  // lòng hố tối + đất bên dưới
  for (let x = -RP; x <= RP; x++) for (let z = -RP; z <= RP; z++) {
    const d = Math.hypot(x, z)
    if (d > RP) continue
    const floor = d < 13
      ? (hash(x, 1, z) > 0.5 ? '#17110e' : '#231b16')
      : pick(grass, x, 2, z)
    pit.push([x, -1, z, floor])
    for (let y = -2; y >= -20; y--)
      pit.push([x, y, z, shade(pick(dirt, x, y, z), Math.max(0.5, 1 - (-y - 2) * 0.07))])
  }

  // vòng đá: các cụm tròn cao thấp khác nhau
  const rock = ['#e8e0d0', '#d6cdbd', '#c4bcae', '#f2ebdd']
  const STONES = 16, RING = 10.5
  for (let i = 0; i < STONES; i++) {
    const a = (i / STONES) * Math.PI * 2
    const cx = Math.round(Math.cos(a) * RING), cz = Math.round(Math.sin(a) * RING)
    const h = 2 + Math.floor(hash(i, 2, 8) * 2) // cao 2 hoặc 3
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
      const dist = Math.abs(dx) + Math.abs(dz)
      if (dist > 3) continue // bo góc
      const top = dist > 1 ? h - 1 : h
      for (let y = 0; y < top; y++)
        put(cx + dx, y, cz + dz, shade(pick(rock, cx + dx, y, cz + dz), y === 0 ? 0.8 : 1))
    }
  }

  // khúc gỗ dựng quanh mép trong
  const LOGS = 6, LOG_R = 6.5
  for (let i = 0; i < LOGS; i++) {
    const a = (i / LOGS) * Math.PI * 2 + 0.3
    const cx = Math.cos(a), cz = Math.sin(a)
    for (let s = -2; s <= 2; s += 0.5) for (let y = 0; y < 3; y++)
      put(Math.round(cx * LOG_R - cz * s), y, Math.round(cz * LOG_R + cx * s), y === 2 ? '#b8672f' : '#7a3a1c')
  }

  return { ground, pit, potFrame, flowers }
})()
export const { ground, pit, potFrame, flowers } = terrain