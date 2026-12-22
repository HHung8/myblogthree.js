import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { THEME } from './config'

const SETTLE_MS = 400     // phải "yên" ngần này ms mới coi là tải xong
const MAX_WAIT_MS = 15000 // chốt an toàn khi asset lỗi
const FADE_MS = 500

export default function Loader({ ready }: { ready: boolean }) {
  const { progress, active, loaded, total } = useProgress()
  const [done, setDone] = useState(false)
  const [gone, setGone] = useState(false)
  const maxPct = useRef(0)

  const allLoaded = ready && !active && loaded >= total

  useEffect(() => {
    if (done || !allLoaded) return
    const t = setTimeout(() => setDone(true), SETTLE_MS)
    return () => clearTimeout(t)
  }, [allLoaded, done])

  useEffect(() => {
    if (done || !ready) return
    const t = setTimeout(() => setDone(true), MAX_WAIT_MS)
    return () => clearTimeout(t)
  }, [ready, done])

  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setGone(true), FADE_MS)
    return () => clearTimeout(t)
  }, [done])

  if (gone) return null

  maxPct.current = Math.max(maxPct.current, Math.round(progress))
  const pct = done ? 100 : Math.min(maxPct.current, 99)

  return (
    <div className="ld" role="status" style={{
      background: THEME.pageBackground, color: THEME.accent,
      opacity: done ? 0 : 1, pointerEvents: done ? 'none' : 'auto',
    }}>
      <style>{`
        .ld { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 36px; transition: opacity ${FADE_MS}ms; }
        .ld-cube { width: 56px; height: 56px; position: relative; transform-style: preserve-3d;
          animation: ld-spin 3s linear infinite; }
        .ld-cube i { position: absolute; inset: 0; border: 1.5px solid ${THEME.accent}; }
        .ld-cube i:nth-child(1) { transform: translateZ(28px); }
        .ld-cube i:nth-child(2) { transform: rotateY(180deg) translateZ(28px); }
        .ld-cube i:nth-child(3) { transform: rotateY(90deg) translateZ(28px); }
        .ld-cube i:nth-child(4) { transform: rotateY(-90deg) translateZ(28px); }
        @keyframes ld-spin {
          from { transform: rotateX(-30deg) rotateY(0deg); }
          to { transform: rotateX(-30deg) rotateY(360deg); }
        }
      `}</style>

      <div className="ld-cube" aria-hidden="true"><i /><i /><i /><i /></div>
      <div style={{ font: '500 13px monospace' }}>{pct}%</div>
    </div>
  )
}