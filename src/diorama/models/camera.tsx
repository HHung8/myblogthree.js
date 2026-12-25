import { useLayoutEffect } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { PHOTO_URL } from '../config'
import { box, dd, HOT, line, pick, Voxels, type Vox } from '../voxel'

/* ───────────── Máy ảnh trên chân máy (ống kính hướng +z, màn hình LCD ở mặt sau -z) ───────────── */
export const LCD_W = 7, LCD_H = 4
const HEAD_SCALE = 0.8;


export const camera = (() => {
  const o: Vox[] = []
  const black = ['#0f0f14', '#14141a', '#0c0c10']
  const grey = '#8f8ba8', greyL = '#a9a5c2', red = '#c4302a'

  box(o, -5, 0, -2, 10, 2, 5, grey)          // lớp xám dưới
  for (let x = -5; x <= 4; x++) for (let y = 2; y <= 4; y++) for (let z = -2; z <= 2; z++)
    o.push([x, y, z, pick(black, x, y, z)])  // thân đen ở giữa
  box(o, -5, 5, -2, 10, 2, 5, greyL)         // lớp xám trên

  box(o, -3, 7, -1, 6, 1, 3, grey)           // gù: bậc dưới
  box(o, -2, 8, -1, 4, 1, 2, greyL)          // gù: bậc trên

  box(o, -4, 0, -3, 8, 5, 1, '#0a0a0e')      // viền màn hình mặt sau

  box(o, -3, 1, 3, 6, 5, 4, '#0c0c10')       // ống kính vuông
  box(o, 1, 6, 4, 1, 1, 1, red)              // nút đỏ trên ống kính
  return dd(o)
})()

export const TRIPOD_H = 28
/* Vị trí 3 bàn chân [x, z]: số càng nhỏ thì chân càng hẹp */
const FEET: [number, number][] = [[0, -8], [-6, 4], [6, 4]]

export const tripod = (() => {
  const o: Vox[] = [], leg = '#0c0c10'
  box(o, -1, TRIPOD_H, -1, 3, 1, 3, '#15151a')                    // đĩa gắn máy
  box(o, 0, TRIPOD_H - 12, 0, 1, 12, 1, leg)                      // trụ giữa dài
  for (const [fx, fz] of FEET) {
    line(o, [0, TRIPOD_H - 3, 0], [fx, 0, fz], leg)               // chân
    line(o, [0, TRIPOD_H - 12, 0], [Math.round(fx / 2), 10, Math.round(fz / 2)], leg) // thanh giằng
  }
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
      {/* vùng bấm, rộng vừa đủ để không che vật bên cạnh */}
      <mesh position={[0, 18, 0]} visible={false}><boxGeometry args={[14, 36, 14]} /></mesh>
      <Voxels items={tripod} />
      <group position={[0, TRIPOD_H + 0.5 + 0.5 * HEAD_SCALE, 0]} scale={HEAD_SCALE}>
        <Voxels items={camera} />
        <CameraLcd />
      </group>
    </>
  )
}