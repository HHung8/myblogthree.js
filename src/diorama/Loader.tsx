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

  // % chỉ tăng, chưa xong thì tối đa 99%
  maxPct.current = Math.max(maxPct.current, Math.round(progress))
  const pct = done ? 100 : Math.min(maxPct.current, 99)

  return (
    <div role="status" style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'grid', placeItems: 'center',
      background: THEME.pageBackground, color: THEME.accent,
      opacity: done ? 0 : 1, transition: `opacity ${FADE_MS}ms`,
      pointerEvents: done ? 'none' : 'auto',
    }}>
      <style>{`
        .ld-ring {
          grid-area: 1 / 1; width: 80px; height: 80px; border-radius: 50%;
          border: 4px solid rgba(255,255,255,.15); border-top-color: ${THEME.accent};
          animation: ld-spin .9s linear infinite;
        }
        @keyframes ld-spin { to { transform: rotate(360deg) } }
      `}</style>

      <div className="ld-ring" />
      <div style={{ gridArea: '1 / 1', font: '600 16px monospace' }}>{pct}%</div>
    </div>
  )
}