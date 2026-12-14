import { useLayoutEffect } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { PHOTO_URL } from '../config'
import { box, dd, HOT, line, pick, Voxels, type Vox } from '../voxel'

/* ───────────── Máy ảnh DSLR trên chân máy (ống kính hướng +z, màn hình LCD ở mặt sau -z) ───────────── */
export const LCD_W = 7, LCD_H = 4

export const camera = (() => {
  const o: Vox[] = []
  const black = ['#0f0f14', '#14141a', '#0c0c10'], top = '#c8c8dc', topDark = '#a9a9c2', red = '#e0302a'
  // thân đen (x -5..4, y 0..5, z -2..2)
  for (let x = -5; x <= 4; x++) for (let y = 0; y <= 5; y++) for (let z = -2; z <= 2; z++) o.push([x, y, z, pick(black, x, y, z)])
  // nắp trên bạc tím, dày 2 ô, hơi thụt vào so với thân
  box(o, -5, 6, -2, 10, 1, 5, top); box(o, -4, 7, -1, 8, 1, 3, topDark)
  // nút chụp đỏ
  box(o, 1, 8, 0, 2, 1, 1, red)
  // viền đen mặt sau để gắn màn hình LCD
  box(o, -4, 0, -3, 8, 6, 1, '#0a0a0e')
  // ống kính ngắn, tròn, hướng +z
  for (let z = 3; z <= 6; z++) for (let x = -3; x <= 2; x++) for (let y = 0; y <= 5; y++) {
    const d = Math.hypot(x + 0.5, y - 2.5)
    const R = z === 3 ? 3.0 : 2.6
    if (d > R) continue
    let col = '#0c0c10'
    if (z === 3) col = '#1c1c24'
    else if (z === 6) col = d < 1.0 ? '#4a86e8' : d < 1.8 ? '#16295e' : '#1c1c24'
    o.push([x, y, z, col])
  }
  o.push([-1, 3, 6, '#bcd7ff'], [-1, 4, 6, '#8fb8ff'])                      // ánh phản chiếu trên kính
  return dd(o)
})()

export const TRIPOD_H = 24
export const tripod = (() => {
  const o: Vox[] = [], leg = '#0c0c10'
  box(o, -1, TRIPOD_H, -1, 3, 1, 3, '#15151a')                              // đĩa gắn máy
  box(o, 0, TRIPOD_H - 3, 0, 1, 3, 1, leg)                                  // trụ giữa
  for (const [fx, fz] of [[0, -11], [-10, 7], [10, 7]]) line(o, [0, TRIPOD_H - 3, 0], [fx, 0, fz], leg) // ba chân mảnh 1 ô
  return dd(o)
})()

export function PhotoPlane({ url }: { url: string }) {
  const tex = useTexture(url)
  useLayoutEffect(() => { tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true }, [tex])
  return <mesh><planeGeometry args={[LCD_W, LCD_H]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
}

export function CameraLcd() {
  return (
    <group position={[-0.5, 2.5, -3.56]} rotation={[0, Math.PI, 0]}>
      {PHOTO_URL ? <PhotoPlane url={PHOTO_URL} /> : (
        <>
          <mesh><planeGeometry args={[LCD_W, LCD_H]} /><meshBasicMaterial color={HOT('#7fd0ff', 1.3)} toneMapped={false} /></mesh>
          <mesh position={[0, -1.2, 0.01]}><planeGeometry args={[LCD_W, 1.6]} /><meshBasicMaterial color="#3f8f4a" toneMapped={false} /></mesh>
          <mesh position={[2, 0.9, 0.02]}><planeGeometry args={[0.8, 0.8]} /><meshBasicMaterial color={HOT('#ffd45e', 1.3)} toneMapped={false} /></mesh>
        </>
      )}
    </group>
  )
}

export function CameraOnTripod() {
  return (
    <>
      <mesh position={[0, 13, 0]} visible={false}><boxGeometry args={[24, 28, 24]} /></mesh>{/* vùng bấm rộng cho dễ trỏ */}
      <Voxels items={tripod} />
      <group position={[0, TRIPOD_H + 1, 0]}>
        <Voxels items={camera} />
        <CameraLcd />
      </group>
    </>
  )
}
