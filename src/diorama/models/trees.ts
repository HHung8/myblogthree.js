import { box, dd, type Vox } from '../voxel'

/* ───────────── Các kiểu cây: đổi cây đang dùng ở dòng cuối file ───────────── */

/** số giả ngẫu nhiên 0..1, cố định theo toạ độ (cây không đổi giữa các lần tải) */
const rnd = (x: number, y: number, z: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return n - Math.floor(n)
}

type P = [number, number, number]

/** cành: nối hai điểm, to ở gốc và thon dần, vỏ có vân sáng tối */
const limb = (o: Vox[], a: P, b: P, w0: number, w1: number, color: string) => {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.5)
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = Math.round(w0 + (w1 - w0) * t), half = Math.floor(w / 2)
    const [x, y, z] = a.map((v, k) => Math.round(v + (b[k] - v) * t))
    for (let dx = 0; dx < w; dx++)
      for (let dz = 0; dz < w; dz++) {
        const px = x - half + dx, pz = z - half + dz, v = rnd(px, Math.floor(y / 3), pz)
        o.push([px, y, pz, v > 0.8 ? '#7a5250' : v < 0.2 ? '#432a2e' : color])
      }
  }
}

/** khối bầu dục đặc: đỉnh sáng, đáy đậm. C xếp từ đậm đến sáng */
const pad = (o: Vox[], [cx, cy, cz]: P, r: number, h: number, C: string[]) => {
  for (let x = -r; x <= r; x++)
    for (let y = 0; y <= h; y++)
      for (let z = -r; z <= r; z++) {
        const d = Math.hypot(x / r, y / h, z / r) + (rnd(cx + x, cy + y, cz + z) - 0.5) * 0.25
        if (d > 1) continue
        const i = Math.floor((y / h) * (C.length - 1) + rnd(z, x, y) * 0.8)
        o.push([cx + x, cy + y, cz + z, C[Math.min(C.length - 1, i)]])
      }
}

/* 1. Anh đào dáng bonsai: thân nghiêng, vài tầng hoa dẹt, nhiều khoảng trống */
export const bonsaiSakura = () => {
  const o: Vox[] = [], C = ['#c8507e', '#e8799f', '#f6a5bd', '#ffd3df']
  const pads: [P, number, number, P][] = [
    [[-11, 17, 2], 7, 4, [-2, 11, 0]],
    [[11, 24, 0], 8, 4, [2, 18, 0]],
    [[-4, 31, -2], 9, 5, [1, 24, 0]],
  ]
  pads.forEach(([c, r, h]) => pad(o, c, r, h, C))
  limb(o, [0, 0, 0], [-3, 8, 0], 5, 4, '#5a3a3c')
  limb(o, [-3, 8, 0], [3, 19, 0], 4, 3, '#5a3a3c')
  limb(o, [3, 19, 0], [-3, 30, -2], 3, 2, '#5a3a3c')
  pads.forEach(([c, , , from]) => limb(o, from, c, 2, 2, '#5a3a3c'))
  for (let k = 0; k < 70; k++) {
    const th = rnd(k, 7, 8) * Math.PI * 2, r = 3 + rnd(k, 9, 10) * 11
    o.push([Math.round(Math.cos(th) * r), 0, Math.round(Math.sin(th) * r), C[1 + (k % 3)]])
  }
  return dd(o)
}

/* 2. Tử đằng: tán mỏng, hàng chục chùm hoa tím rủ xuống */
export const wisteria = () => {
  const o: Vox[] = [], C = ['#6d4bb5', '#8b66d1', '#ab8ae6', '#cdb5f5', '#eee3ff']
  pad(o, [0, 30, 0], 15, 6, ['#3f6b45', '#8b66d1', '#ab8ae6', '#cdb5f5'])
  for (let x = -14; x <= 14; x += 2)
    for (let z = -14; z <= 14; z += 2) {
      const r = Math.hypot(x, z)
      if (r > 14.5 || r < 4 || rnd(x, 1, z) < 0.3) continue
      const len = 4 + Math.floor(rnd(z, 2, x) * 7 + r * 0.4)
      for (let j = 0; j < len; j++) {
        const c = C[Math.min(4, Math.floor((j / len) * 5))]
        const w = j < len * 0.5 ? 2 : 1 // chùm hoa thon dần
        box(o, x, 29 - j, z, w, 1, w, c)
      }
    }
  limb(o, [0, 0, 0], [2, 14, 0], 5, 4, '#5b463c')
  limb(o, [2, 14, 0], [0, 31, 0], 4, 3, '#5b463c')
  return dd(o)
}

/* 3. Thông Giáng sinh phủ tuyết, có đèn và sao */
export const xmasPine = () => {
  const o: Vox[] = [], lights = ['#ff4d4d', '#ffd84d', '#6ad1ff']
  box(o, -2, 0, -2, 5, 8, 5, '#5a3a2a')
  for (let t = 0; t < 5; t++) {
    const base = 7 + t * 6, R = 14 - t * 2.4
    for (let y = 0; y < 8; y++) {
      const r = R * (1 - y / 9), n = Math.ceil(r)
      for (let x = -n; x <= n; x++)
        for (let z = -n; z <= n; z++) {
          const d = Math.hypot(x, z)
          if (d > r) continue
          const edge = d > r - 1.3, v = rnd(x, base + y, z)
          let c = v > 0.5 ? '#1f6b4a' : '#2a8259'
          if (y === 0 && edge) c = '#175239'
          if (edge && y > 0 && v > 0.72) c = '#eef6ff' // tuyết
          if (edge && v < 0.035) c = lights[(x + z + 99) % 3]
          o.push([x, base + y, z, c])
        }
    }
  }
  const star = '#ffe066'
  box(o, -2, 40, 0, 5, 1, 1, star); box(o, 0, 38, 0, 1, 5, 1, star); box(o, -1, 39, 0, 3, 3, 1, star)
  return dd(o)
}

/* 4. Bồ đề: chỉ gồm bệ đá, thân, cành. Lá và chuông gió nằm ở parts/BodhiTree.tsx */

// cành chính: [điểm mọc trên thân, khuỷu cành, các đầu nhánh]
const BRANCHES: [P, P, P[]][] = [
  [[0, 15, 0], [-12, 25, 3], [[-25, 30, 3], [-18, 35, 13]]],
  [[0, 17, 0], [12, 27, 0], [[25, 33, -2], [19, 37, 12]]],
  [[0, 18, 0], [2, 26, 12], [[1, 30, 23], [-10, 38, 17]]],
  [[0, 19, 0], [-6, 30, -11], [[-19, 34, -15], [-3, 36, -23]]],
  [[0, 20, 0], [9, 31, -10], [[20, 35, -16], [9, 43, -15]]],
  [[0, 22, 0], [-4, 35, 2], [[-14, 45, 0], [-2, 41, 10]]],
  [[0, 23, 0], [3, 38, 0], [[2, 50, -2], [14, 45, 4]]],
]
/** đầu các nhánh: BodhiTree gắn mỗi chùm lá vào một điểm */
export const bodhiTips: P[] = BRANCHES.flatMap(([, , tips]) => tips)

export const bodhiTrunk = () => {
  const o: Vox[] = [], bark = '#7a6656'

  // // bệ đá tròn hai bậc
  // for (let x = -17; x <= 17; x++)
  //   for (let z = -17; z <= 17; z++) {
  //     const d = Math.hypot(x, z), v = rnd(x, 0, z)
  //     if (d <= 16.5) o.push([x, 0, z, v > 0.5 ? '#9a978d' : '#86837a'])
  //     if (d <= 16.5 && d > 14) o.push([x, 1, z, v > 0.5 ? '#c4c0b2' : '#b3afa2'])
  //   }

  // thân chính + các múi thân + rễ bò trên bệ
  limb(o, [0, 1, 0], [0, 24, 0], 9, 6, bark)
  for (let k = 0; k < 7; k++) {
    const th = (k / 7) * Math.PI * 2
    const at = (r: number, y: number): P => [Math.round(Math.cos(th) * r), y, Math.round(Math.sin(th) * r)]
    limb(o, at(13, 1), at(5, 5), 2, 3, bark)
    limb(o, at(5, 5), at(4, 19), 3, 2, bark)
  }

  BRANCHES.forEach(([from, elbow, tips]) => {
    limb(o, from, elbow, 5, 3, bark)
    tips.forEach((tip) => limb(o, elbow, tip, 3, 1, bark))
  })

  // dải lụa cầu may quấn thân
  for (let x = -8; x <= 8; x++)
    for (let z = -8; z <= 8; z++) {
      const d = Math.hypot(x, z)
      if (d > 5.6 && d <= 7) o.push([x, 11, z, '#e8b32a'], [x, 10, z, '#c8362e'])
    }
  return dd(o).map(([x, y, z, c]) => [x, y - 1, z, c] as Vox)
}

// ĐỔI CÂY Ở ĐÂY: bodhiTrunk(), bonsaiSakura(), wisteria() hoặc xmasPine()
export const maple = bodhiTrunk()
export const mapleRed = wisteria()