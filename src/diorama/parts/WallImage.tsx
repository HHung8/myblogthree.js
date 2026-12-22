import { useEffect, useMemo, useState } from 'react'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { HOVER_IMAGE, THEME } from '../config'

/** Viền xanh phát sáng quanh ảnh */
function GlowFrame({ w, h }: { w: number; h: number }) {
  const { color, glow, opacity } = HOVER_IMAGE.border
  const pts = useMemo<[number, number, number][]>(() => [
    [-w / 2, -h / 2, 0.001], [w / 2, -h / 2, 0.001],
    [w / 2, h / 2, 0.001], [-w / 2, h / 2, 0.001], [-w / 2, -h / 2, 0.001],
  ], [w, h])
  const bright = useMemo(() => new THREE.Color(color).multiplyScalar(glow), [color, glow])
  const core = useMemo(() => new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5).multiplyScalar(glow), [color, glow])
  const layers = [
    { width: 7, op: 0.05, c: bright },
    { width: 4, op: 0.12, c: bright },
    { width: 2.5, op: 0.3, c: bright },
    { width: 1.2, op: 1, c: core },
  ]
  return (
    <>
      {layers.map((l, i) => (
        <Line key={i} points={pts} color={l.c} lineWidth={l.width}
          transparent opacity={l.op * opacity} toneMapped={false} depthWrite={false} />
      ))}
    </>
  )
}

/** Tải ảnh, cắt giữa và thu nhỏ để khi phóng lên sẽ nhòe mờ */
function useBlurTexture(url: string) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null)
  useEffect(() => {
    let alive = true
    let created: THREE.CanvasTexture | null = null
    setTex(null)

    const img = new Image()
    img.onload = () => {
      if (!alive) return
      const frameRatio = HOVER_IMAGE.width / HOVER_IMAGE.height
      const c = document.createElement('canvas')
      c.width = HOVER_IMAGE.resolution
      c.height = Math.max(1, Math.round(c.width / frameRatio))
      const ctx = c.getContext('2d')!
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.filter = `saturate(${HOVER_IMAGE.saturation})`

      let sx = 0, sy = 0, sw = img.width, sh = img.height
      if (img.width / img.height > frameRatio) {
        sw = img.height * frameRatio
        sx = (img.width - sw) / 2
      } else {
        sh = img.width / frameRatio
        sy = (img.height - sh) / 2
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height)

      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      t.magFilter = THREE.LinearFilter
      t.minFilter = THREE.LinearFilter
      t.generateMipmaps = false
      created = t
      setTex(t)
    }
    img.onerror = () => setTex(null)
    img.src = url

    return () => { alive = false; created?.dispose() }
  }, [url])
  return tex
}

export function WallImage({ url }: { url: string }) {
  const tex = useBlurTexture(url)
  if (!tex) return null

  const { width: w, height: h } = HOVER_IMAGE
  const gap = 0.7 // khoảng cách đến mép trên tường
  return (
    <group position={[0, THEME.wall.height - gap - h / 2, -0.05]}>
      {HOVER_IMAGE.border.enabled && <GlowFrame w={w} h={h} />}
      <mesh renderOrder={-1}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} transparent opacity={HOVER_IMAGE.opacity} depthWrite={false} />
      </mesh>
    </group>
  )
}
