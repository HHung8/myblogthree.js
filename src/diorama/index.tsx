import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { CAMERA } from './config'
import InfoPopup from './InfoPopup'
import { Scene } from './Scene'
import type { Links, ObjectId } from './types'
import Loader from './Loader'



export type { Links }

/**
 * Cảnh 3D diorama.
 *  - Chỉnh giao diện (màu, chữ, vị trí, camera, hiệu ứng): ./config.ts
 *  - Chỉnh hình dạng từng đồ vật: ./models/*
 */


function Ready({ onReady }: { onReady: () => void }) {
  const n = useRef(0)
  useFrame(() => {
    if (n.current < 6 && ++n.current === 6) onReady()
  })
  return null
}

export default function Diorama({ links, onHover }: { links: Links; onHover: (l: string | null) => void }) {
  const [sel, setSel] = useState<ObjectId | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!sel) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSel(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sel])
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Canvas flat orthographic shadows="soft"
        gl={{ antialias: false, stencil: true, powerPreference: 'high-performance' }}
        camera={{ position: CAMERA.position, zoom: CAMERA.zoom, near: CAMERA.near, far: CAMERA.far }} dpr={CAMERA.dpr}
        onPointerMissed={() => setSel(null)}>
        <Suspense fallback={null}>
          <Scene onSelect={setSel} onHover={onHover} />
          <Ready onReady={() => setReady(true)} />
        </Suspense>
      </Canvas>
      <Loader ready={ready} />
      {sel && <InfoPopup id={sel} onClose={() => setSel(null)} onOpen={() => { links[sel](); setSel(null) }} />}
    </div>
  )
}
