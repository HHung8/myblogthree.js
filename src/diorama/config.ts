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
/// <reference types="vite/client" />

import type { ObjectId, Vec3 } from './types';
import paintingImg from '../assets/painting.webp'
import coderImg from '../assets/code.webp'
import youtubeImg from '../assets/youtube.webp'
import lingoImg from '../assets/lingo.webp'
import aboutMeImg from '../assets/aboutme.webp'
import { CONTENT } from './content'
import { FLAME_SCALE } from './models/terrain';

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
    length: 5.35, // chiều dài mỗi tấm tường
    height: 6.2,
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
}

/* ─────────────────────────── 2. TEXT ─────────────────────────── */
export const TEXT = {
  font: '/fonts/VT323-Regular.ttf',
  walls: {
    back: [
      { text: 'Hover over an object to see where it leads. Click to explore.', top: 0.2, size: 0.38, lineHeight: 1.2 }, // 0.28 → 0.38
    ],
    left: [
      { text: "Welcome to\nmy little world!", top: 0.2, size: 0.7, lineHeight: 1.05 },      // 0.52 → 0.7
      { text: "I'm Hung. Pull up a seat by the fire\nand take a look around.", top: 2.0, size: 0.4, lineHeight: 1.2 }, // 0.28 → 0.4
    ],
  },
}

/** Popup khi bấm vào đồ vật (id khớp với `links` trong pages/About.tsx) */
/** Popup khi bấm vào đồ vật (id khớp với `links` trong pages/About.tsx)
 *  wall = vài ý chính hiện trên tường xanh khi hover
 *  desc = nội dung đầy đủ trong popup khi bấm */
export type InfoEntry = { title: string; wall: string; desc: string; cta: string }
export const INFO: Record<ObjectId, InfoEntry> = CONTENT
/* ─────────────────────────── 3. LAYOUT ─────────────────────────── */
export type Placement = { position: Vec3; rotation?: Vec3; scale?: number }

export const FIRE = {
  scale: 0.50, // tỉ lệ thu nhỏ cả bếp lửa
  offsetY: -0.9,
  flameScale: 0.6
}

export const LAYOUT = {
  /** Đồ vật bấm được (mở popup). Đổi vị trí/xoay/kích thước tại đây. */
  blog: { position: [21, -0.06, 10.6], rotation: [0, 0.675, 0], scale: 0.8 } as Placement, // gốc cây + laptop
  lingo: { position: [21, -0.15, -4], rotation: [0, 0.8, 0], scale: 0.6 } as Placement, // cặp sách
  youtube: { position: [6, -0.10, 22], rotation: [0, 223, 0], scale: 0.45 } as Placement, // máy ảnh + chân máy
  console: { position: [-9, 0, 19], rotation: [0, 0.65, 0], scale: 0.3 } as Placement,
  /** Đồ trang trí. `visible: false` để ẩn. */
  tent: { visible: true, position: [14, 0, -19], rotation: [0, -0.6, 0], scale: 1 } as Placement & { visible: boolean }, // lều
  easel: { visible: true, position: [-15, -0.1, 13], rotation: [0, 0.9, 0], scale: 0.7 } as Placement & { visible: boolean }, // giá vẽ
  lamp: { visible: true, position: [28, 5, 30], scale: 0.55 } as Placement & { visible: boolean },
  maple: { visible: true, position: [-14, 0, -13] } as Placement & { visible: boolean }, // cây phong cam
  coffee: { visible: true, position: [3, 0, -12.5], rotation: [0, 0, 0], scale: 0.7 } as Placement & { visible: boolean },
  /** Vị trí hai tấm tường kính (đơn vị thế giới, không phải ô voxel) */
  wallBack: { position: [0.025, 0, -2.64] as Vec3, rotationY: 0 },
  wallLeft: { position: [-2.65, 0, 0.025] as Vec3, rotationY: Math.PI / 2 },
}

/** Ảnh hiện trên màn hình LCD máy ảnh, ví dụ '/photo.jpg' (đặt file trong thư mục public/). undefined = hình mặc định */
export const PHOTO_URL: string | undefined = undefined

export const HOVER_IMAGES: Record<ObjectId, string | undefined> = {
  blog: lingoImg,
  lingo: coderImg,
  youtube: youtubeImg,
  painting: paintingImg,
  coffee: aboutMeImg,
  fire: "",
  console: undefined,
}

/** Nội dung hiện lên tường khi hover vào hình người */
export const ABOUT_ME = {
  title: 'About Me',
  desc: 'Xin chào, mình là Hung. Mình làm app học ngôn ngữ và thích đi du lịch.',
  image: aboutMeImg,
}

export const HOVER_IMAGE = {
  opacity: 1,       // độ đậm của ảnh
  resolution: 23,   // thấp hơn = nhòe hơn
  saturation: 1.5,  // màu rực hơn
  width: 4,         // chiều rộng khung ảnh (tường dài 5.35)
  height: 3,        // chiều cao khung ảnh (tường cao 6.2)
  y: 4.2,           // độ cao tâm ảnh so với chân tường (tường cao 6.2)
  border: {
    enabled: true,
    color: '#4fb8dc', // màu xanh của viền
    glow: 3,          // độ chói: > 1 để bloom toả sáng, càng lớn càng sáng
    opacity: 1,
  },
}

export const HOVER_TEXT = {
  title: { top: 0.2, size: 0.8, lineHeight: 1.1 },
  desc: { top: 1.4, size: 0.36, lineHeight: 1.4 },
}

/* ─────────────────────────── 4. CAMERA ─────────────────────────── */
export const CAMERA = {
  /** Vị trí ban đầu, camera sẽ quay về đây khi chuột nằm trên mô hình */
  position: [8.8, 12, 11] as Vec3,
  zoom: 150, // giá trị khởi tạo, CameraRig tự tính lại theo kích thước màn hình
  near: 0.1,
  far: 100,
  dpr: [1.5, 2] as [number, number], // độ nét, máy yếu thì dùng [1, 1.5]

  /** zoom = min(rộng / fit.width, cao / fit.height). Số càng lớn thì cảnh càng nhỏ */
  fit: { width: 9, height: 11 },

  /** Chuyển động nhẹ theo chuột */
  sway: {
    yaw: 0.07,    // lắc trái/phải (radian)
    pitch: 0.035, // nghiêng lên/xuống (radian)
    follow: 3,    // tốc độ bám theo: lớn hơn = nhanh hơn
  },

  /** target: điểm camera nhìn vào. min/max: giới hạn khi kéo chuột xoay (radian) */
  orbit: {
    target: [0, 2.8, 0] as Vec3,
    minPolarAngle: 0.94,
    maxPolarAngle: 1.10,
    minAzimuthAngle: 0.42,
    maxAzimuthAngle: 0.82,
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
  smoke: { count: 45, height: 60, origin: [0, 20, 0] as Vec3 },
  embers: { count: 40 },
  fireflies: { count: 14, minX: -22, maxX: 32, minZ: -22, maxZ: 32 },
  stars: { count: 140 },
}

/* ─────────────────────────── 8. TERRAIN ─────────────────────────── */
export const PALETTE = {
  grass: ['#396f28', '#326624', '#417930', '#2d6023'],
  dirt: ['#4a2f20', '#3f281b', '#523524', '#46301f'],
  stone: ['#ece6d6', '#d6d0bf', '#b9b4a4', '#f4f0e4', '#9f9b8e'], // vòng đá quanh lửa (ngoài)
  warmStone: ['#ffd9a0', '#ffc27a', '#f2b070', '#ffe6bf', '#e8a566'], // vòng đá quanh lửa (trong, ấm hơn)
}

export const TERRAIN = {
  // phạm vi mặt đất (ô voxel). Phía sau giữ nguyên vì có tường kính
  groundMin: -26,
  groundMax: 26,
  pitRadius: 20, // bán kính hố lửa (trước khi nhân FIRE.scale)
  flowerSize: 0.24, // kích thước mỗi bông hoa
  flowerDensity: 0.12, // 0 → không hoa, càng lớn càng nhiều (mỗi ô tối đa 2 bông)
  flowerColors: ['#e0102b', '#ff5a00', '#ffb000', '#e8007f', '#7b1fd6', '#1f5bff', '#ff2e8a', '#00a86b', '#ffffff'],
}

// Độ cao cực quang
export const AURORA = {
  y: { desktop: 2.8, touch: 4.5 }, // độ cao chân cực quang; số càng lớn càng cao (mặc định cũ là 2.8)
}

