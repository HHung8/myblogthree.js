/**
 * ════════════════════════════════════════════════════════════════
 *  CẤU HÌNH GIAO DIỆN DIORAMA — hầu hết mọi thứ cần chỉnh đều ở đây
 * ════════════════════════════════════════════════════════════════
 *  1. THEME      màu nền, màu tường kính, màu popup
 *  2. TEXT       chữ hiển thị (gợi ý, chữ trên tường kính, popup)
 *  3. LAYOUT     vị trí / góc xoay / kích thước từng đồ vật, bật/tắt
 *  4. CAMERA     góc nhìn, zoom, giới hạn xoay chuột
 *  5. LIGHTS     ánh sáng
 *  6. POSTFX     hiệu ứng hậu kỳ (bloom, viền trắng, AO…)
 *  7. EFFECTS    số lượng lửa, khói, đom đóm, lá rơi, sao
 *  8. TERRAIN    nền đất, cỏ, hoa
 *
 *  Đơn vị vị trí: "ô voxel" (1 ô = 0.1 đơn vị thế giới). x = ngang, y = cao, z = sâu (về phía camera).
 *  Góc xoay: radian (3.14 ≈ quay nửa vòng).
 */
import type { ObjectId, Vec3 } from './types';

/* ─────────────────────────── 1. THEME ─────────────────────────── */
export const THEME = {
  pageBackground: '#263563', // nền quanh khung 3D (trang About)
  sceneBackground: '#1a3270', // màu trời trong cảnh
  accent: '#8defff', // màu chữ tường kính, tiêu đề popup, nút chính
  wall: {
    glass: '#5fd4ff', // mặt kính
    glassOpacity: 0.07,
    grid: '#4fb8dc', // lưới ô vuông
    gridOpacity: 0.12,
    length: 5.7, // chiều dài mỗi tấm tường
    height: 6.6,
    gridStep: 0.3, // khoảng cách các đường lưới
  },
  popup: {
    overlay: 'rgba(8,16,40,0.55)',
    card: 'rgba(18,34,80,0.94)',
    border: '#4fb8dc',
    text: '#dff7ff',
    buttonText: '#0b1f4a', // chữ trên nút chính
    radius: 14,
    width: 'min(90%, 380px)',
  },
  hintText: 'rgb(165 243 252 / 0.9)', // dòng gợi ý góc dưới trái
}

/* ─────────────────────────── 2. TEXT ─────────────────────────── */
export const TEXT = {
  loading: 'Đang tải cảnh 3D…',
  hint: 'Kéo để xoay nhẹ. Di chuột vào giá vẽ, máy quay hoặc cuốn sách.', // dòng chữ dưới cùng khi chưa trỏ vào gì
  close: 'Đóng',
  /** URL font .ttf/.woff hỗ trợ tiếng Việt cho chữ trên tường (để undefined = font mặc định) */
  font: undefined as string | undefined,
  /**
   * Chữ trên hai tấm tường kính.
   * `top` = khoảng cách từ mép trên tường xuống; `size` = cỡ chữ; xuống dòng bằng \n
   */
  walls: {
    back: [
      { text: 'Di chuột vào một vật để xem nó dẫn đến đâu. Bấm vào để xem chi tiết.', top: 0.2, size: 0.23, lineHeight: 1.4 },
    ],
    left: [
      { text: 'こんにちは私はHungです', top: 0.2, size: 0.47, lineHeight: 1.15 },
    ],
  },
}

/** Popup khi bấm vào đồ vật (id khớp với `links` trong pages/About.tsx) */
export const INFO: Record<ObjectId, { title: string; desc: string; cta: string }> = {
  blog: { title: 'Blog', desc: 'Ghi chép về hành trình làm app lingoapp: kỹ thuật, bài học và những thứ mình đang thử.', cta: 'Mở blog' },
  youtube: { title: 'YouTube', desc: 'Video về hành trình du lịch của mình', cta: 'Mở YouTube' },
  lingo: { title: 'Lingo', desc: 'Ứng dụng mình làm để học ngôn ngữ mỗi ngày.', cta: 'Mở Lingo' },
  painting: { title: 'Khung ảnh', desc: 'Một số bức ảnh mình chụp khi du lịch.', cta: 'Xem tranh' },
}

/* ─────────────────────────── 3. LAYOUT ─────────────────────────── */
export type Placement = { position: Vec3; rotation?: Vec3; scale?: number }

export const FIRE = {
  scale: 0.45, // tỉ lệ thu nhỏ cả bếp lửa
  offsetY: -0.9,
}

export const LAYOUT = {
  /** Đồ vật bấm được (mở popup). Đổi vị trí/xoay/kích thước tại đây. */
  blog: { position: [25, -0.06, 10.6], rotation: [0, 0.675, 0], scale: 0.9 } as Placement, // gốc cây + laptop
  lingo: { position: [26, -0.15, -5], rotation: [0, 0.8, 0], scale: 0.7 } as Placement, // cặp sách
  youtube: { position: [2.5, -0.9, 24], rotation: [0, 223, 0], scale: 0.45 } as Placement, // máy ảnh + chân máy

  /** Đồ trang trí. `visible: false` để ẩn. */
  tent: { visible: true, position: [13, 0, -19], rotation: [0, -0.6, 0], scale: 1 } as Placement & { visible: boolean },
  easel: { visible: true, position: [-15, -0.1, 20], rotation: [0, 0.9, 0], scale: 0.7 } as Placement & { visible: boolean },
  lamp: { visible: true, position: [29, -0.05, 30], scale: 0.55 } as Placement & { visible: boolean },
  meditator: { visible: false, position: [6, -0.04, 14.4], rotation: [0, 3, 0], scale: 0.9 } as Placement & { visible: boolean }, // người ngồi thiền (đang ẩn)
  maple: { visible: true, position: [-14, 0, -13] } as Placement & { visible: boolean }, // cây phong cam
  coffee: { visible: true, position: [3, 0, -12.5], rotation: [0, 0, 0], scale: 0.6 } as Placement & { visible: boolean },
  /** Vị trí hai tấm tường kính (đơn vị thế giới, không phải ô voxel) */
  wallBack: { position: [0.2, 0, -2.65] as Vec3, rotationY: 0 },
  wallLeft: { position: [-2.65, 0, 0.2] as Vec3, rotationY: Math.PI / 2 },
}

/** Ảnh hiện trên màn hình LCD máy ảnh, ví dụ '/photo.jpg' (đặt file trong thư mục public/). undefined = hình mặc định */
export const PHOTO_URL: string | undefined = undefined

export const HOVER_IMAGES: Record<ObjectId, string | undefined> = {
  blog: '/hover-blog.jpg',
  lingo: '/hover-lingo.jpg',
  youtube: '',
  painting: '/hover-painting.jpg',
}

export const HOVER_TEXT = {
  title: { top: 0.2, size: 0.6, lineHeight: 1.15 },
  desc: { top: 1.25, size: 0.26, lineHeight: 1.4 },
}
/* ─────────────────────────── 4. CAMERA ─────────────────────────── */
export const CAMERA = {
  position: [8.8, 11.9, 11] as Vec3,
  zoom: 150, // giá trị khởi tạo; FitCamera sẽ tự tính lại theo kích thước màn hình
  near: 0.1,
  far: 100,
  dpr: [1.5, 2] as [number, number], // độ nét (giảm xuống [1, 1.5] nếu máy yếu)
  /** FitCamera: zoom = min(chiềuRộng / fit.width, chiềuCao / fit.height). Số càng lớn → cảnh càng nhỏ. */
  fit: { width: 8.8, height: 10.6 },
  /** Giới hạn khi người dùng kéo chuột xoay (radian) */
  orbit: {
    target: [0, 2.8, 0] as Vec3,
    minPolarAngle: 0.98, maxPolarAngle: 0.98,// nghiêng lên/xuống
    minAzimuthAngle: 0.64, maxAzimuthAngle: 0.70, // xoay trái/phải
  },
}

/* ─────────────────────────── 5. LIGHTS ─────────────────────────── */
export const LIGHTS = {
  hemisphere: { sky: '#cfdcff', ground: '#7a6a5a', intensity: 2.0 },
  directional: { position: [5, 24, 7] as Vec3, color: '#eef3ff', intensity: 1.1 },
}

/* ─────────────────────────── 6. POSTFX ─────────────────────────── */
export const POSTFX = {
  ao: { aoRadius: 0.25, intensity: 1.2, distanceFalloff: 1 }, // bóng đổ mềm ở góc
  outline: { color: 0xffffff, edgeStrength: 5 }, // viền trắng khi trỏ chuột vào đồ vật
  bloom: { luminanceThreshold: 1, luminanceSmoothing: 0.4, intensity: 0.9 }, // vầng sáng (lửa, đèn, màn hình)
  saturation: 0.1,
  contrast: 0.06,
  vignette: { offset: 0.35, darkness: 0.35 }, // tối dần ở bốn góc
}

/* ─────────────────────────── 7. EFFECTS ─────────────────────────── */
export const EFFECTS = {
  flame: { count: 170 },
  smoke: { count: 9, height: 30, origin: [0, 28, 0] as Vec3 },
  embers: { count: 40 },
  fireflies: { count: 14, minX: -22, maxX: 32, minZ: -22, maxZ: 32 },
  fallingLeaves: { enabled: true, count: 16, top: 52 }, // rơi quanh cây phong
  stars: { count: 140 },
}

/* ─────────────────────────── 8. TERRAIN ─────────────────────────── */
export const PALETTE = {
  grass: ['#4f9a38', '#468e32', '#5aa842', '#3f8530'],
  dirt: ['#4a2f20', '#3f281b', '#523524', '#46301f'],
  stone: ['#ece6d6', '#d6d0bf', '#b9b4a4', '#f4f0e4', '#9f9b8e'], // vòng đá quanh lửa (ngoài)
  warmStone: ['#ffd9a0', '#ffc27a', '#f2b070', '#ffe6bf', '#e8a566'], // vòng đá quanh lửa (trong, ấm hơn)
}

export const TERRAIN = {
  // phạm vi mặt đất (ô voxel). Phía sau giữ nguyên vì có tường kính
  groundMin: -26,
  groundMax: 30,
  pitRadius: 20, // bán kính hố lửa (trước khi nhân FIRE.scale)
  flowerSize: 0.24, // kích thước mỗi bông hoa
  flowerDensity: 0.12, // 0 → không hoa, càng lớn càng nhiều (mỗi ô tối đa 2 bông)
  flowerColors: ['#e0102b', '#ff5a00', '#ffb000', '#e8007f', '#7b1fd6', '#1f5bff', '#ff2e8a', '#00a86b', '#ffffff'],
}

