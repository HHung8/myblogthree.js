import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { CAMERA } from './config'
import InfoPopup from './InfoPopup'
import { Scene } from './Scene'
import type { Links, ObjectId } from './types'
import Loader from './Loader'
import { preloadImages } from './preload'

export type { Links }

/**
 * Cảnh 3D diorama.
 *  - Chỉnh giao diện (màu, chữ, vị trí, camera, hiệu ứng): ./config.ts
 *  - Chỉnh hình dạng từng đồ vật: ./models/*
 */

/** Báo sẵn sàng sau vài frame đầu tiên được render */
function Ready({ onReady }: { onReady: () => void }) {
  const n = useRef(0)
  useFrame(() => {
    if (n.current < 6 && ++n.current === 6) onReady()
  })
  return null
}

export default function Diorama({ links, onHover }: { links: Links; onHover: (l: string | null) => void }) {
  const [sel, setSel] = useState<ObjectId | null>(null)
  const [sceneReady, setSceneReady] = useState(false)   // cảnh 3D đã render
  const [imagesReady, setImagesReady] = useState(false) // ảnh trong src/assets đã tải + giải mã

  // Tải sẵn toàn bộ ảnh (popup/hover) để production không bị chậm ở lần hover đầu tiên
  useEffect(() => {
    let cancelled = false
    preloadImages().finally(() => { if (!cancelled) setImagesReady(true) })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!sel) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSel(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sel])

  // Chỉ cho vào khi cả cảnh 3D lẫn ảnh đều đã sẵn sàng
  const ready = sceneReady && imagesReady

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Canvas flat orthographic shadows="soft"
        gl={{ antialias: false, stencil: true, powerPreference: 'high-performance' }}
        camera={{ position: CAMERA.position, zoom: CAMERA.zoom, near: CAMERA.near, far: CAMERA.far }} dpr={CAMERA.dpr}
        onPointerMissed={() => setSel(null)}>
        <Suspense fallback={null}>
          <Scene onSelect={setSel} onHover={onHover} />
          <Ready onReady={() => setSceneReady(true)} />
        </Suspense>
      </Canvas>
      <Loader ready={ready} />
      {sel && <InfoPopup id={sel} onClose={() => setSel(null)} onOpen={() => { links[sel](); setSel(null) }} />}
    </div>
  )
}