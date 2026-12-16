import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { THEME } from './config'

const R = 86
const C = 2 * Math.PI * R
const SETTLE_MS = 400      // phải "yên" liên tục ngần này ms mới coi là tải xong
const MAX_WAIT_MS = 30000  // chốt an toàn, tránh kẹt loader vô hạn khi asset lỗi
const FADE_MS = 700

/**
 * Loader: đống lửa trại pixel trong vòng tiến trình tròn.
 * Chỉ mờ dần (và cho vào app) khi dữ liệu đã tải đầy đủ:
 *   ready (app báo xong) + không còn asset đang tải + loaded >= total,
 * và trạng thái đó phải ổn định liên tục SETTLE_MS (debounce).
 * Hoạt động giống nhau ở cả dev (StrictMode, HMR) và production (cache, file nhỏ).
 */
export default function Loader({ ready }: { ready: boolean }) {
  const { progress, active, loaded, total, errors } = useProgress()
  const [done, setDone] = useState(false) // dữ liệu đã tải xong thật sự
  const [gone, setGone] = useState(false) // đã mờ xong, gỡ khỏi DOM
  const maxPct = useRef(0)

  // total === 0: không có asset nào cần tải (production có cache) -> vẫn cho vào
  const allLoaded =
    ready && !active && (total === 0 || (loaded >= total && progress >= 100))

  // Debounce: nếu trong SETTLE_MS có asset mới bắt đầu tải, allLoaded đổi -> hủy timer
  useEffect(() => {
    if (done || !allLoaded) return
    const t = setTimeout(() => setDone(true), SETTLE_MS)
    return () => clearTimeout(t)
  }, [allLoaded, done])

  // Chốt an toàn: ready mà vẫn kẹt (vd. asset lỗi) thì vẫn cho vào sau MAX_WAIT_MS
  useEffect(() => {
    if (done || !ready) return
    const t = setTimeout(() => {
      if (errors.length) console.warn('[Loader] Asset lỗi:', errors)
      setDone(true)
    }, MAX_WAIT_MS)
    return () => clearTimeout(t)
  }, [ready, done, errors])

  // Sau khi mờ xong thì gỡ khỏi DOM
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setGone(true), FADE_MS)
    return () => clearTimeout(t)
  }, [done])

  if (gone) return null

  // % luôn tăng, không tụt về 0 khi có đợt tải mới (hay gặp ở dev/HMR)
  maxPct.current = Math.max(maxPct.current, Math.round(progress))
  const pct = done ? 100 : Math.min(maxPct.current, 99) // chưa xong thì tối đa 99%
  const idle = pct <= 0

  return (
    <div className="dio-loader" role="status" style={{
      position: 'absolute', inset: 0, zIndex: 20,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20,
      background: THEME.pageBackground, color: THEME.accent,
      opacity: done ? 0 : 1, transition: `opacity ${FADE_MS / 1000}s ease`,
      pointerEvents: done ? 'none' : 'auto',
    }}>
      <style>{`
        .dio-circle { position: relative; width: 184px; height: 184px; display: grid; place-items: center; }
        .dio-ring { position: absolute; inset: 0; transform: rotate(-90deg); }
        .dio-ring circle { fill: none; stroke-width: 6; stroke-linecap: round; }
        .dio-ring .track { stroke: rgba(255,255,255,.12); }
        .dio-ring .value { stroke: ${THEME.accent}; transition: stroke-dashoffset .25s; }
        .dio-ring.idle { animation: dio-spin 1.2s linear infinite; }
        .dio-fire { position: relative; width: 96px; height: 110px; transform: translateY(-13px); image-rendering: pixelated; }
        .dio-fire > * { position: absolute; }
        .dio-glow { left: -40px; bottom: -10px; width: 176px; height: 140px; border-radius: 50%;
          background: radial-gradient(circle, rgba(255,160,60,.35), transparent 65%); animation: dio-pulse 1.4s ease-in-out infinite; }
        .dio-flame { bottom: 24px; transform-origin: 50% 100%; border-radius: 50% 50% 40% 40% / 65% 65% 35% 35%; }
        .dio-f1 { left: 24px; width: 48px; height: 44px; background: #ff5a00; animation: dio-flick .55s steps(3) infinite; }
        .dio-f2 { left: 32px; width: 32px; height: 60px; background: #ffb000; animation: dio-flick .7s steps(3) infinite reverse; }
        .dio-f3 { left: 40px; width: 16px; height: 40px; background: #fff3a0; animation: dio-flick .45s steps(2) infinite; }
        .dio-log { bottom: 14px; left: 14px; width: 68px; height: 10px; border-radius: 5px; background: #5a3820; box-shadow: inset 0 -3px #3f281b; }
        .dio-log.a { transform: rotate(12deg); } .dio-log.b { transform: rotate(-12deg); }
        .dio-stone { bottom: 0; width: 13px; height: 11px; border-radius: 50%; background: #d6d0bf; box-shadow: inset 0 -3px #9f9b8e; }
        .dio-ember { bottom: 60px; width: 5px; height: 5px; border-radius: 50%; background: #ffb060; opacity: 0; animation: dio-rise 2.2s linear infinite; }
        .dio-text { font: 700 16px ui-rounded, 'Nunito', system-ui, sans-serif; letter-spacing: .05em; }
        .dio-dots { display: inline-block; width: 1.5em; text-align: left; }
        .dio-dots::after { content: ''; animation: dio-dots 1.2s steps(1) infinite; }
        @keyframes dio-spin { from { transform: rotate(-90deg) } to { transform: rotate(270deg) } }
        @keyframes dio-flick { 0%,100% { transform: scaleY(.8) } 50% { transform: scaleY(1.12) } }
        @keyframes dio-pulse { 0%,100% { opacity: .7; transform: scale(.95) } 50% { opacity: 1; transform: scale(1.05) } }
        @keyframes dio-rise { 0% { transform: translate(0,0); opacity: 0 } 15% { opacity: 1 }
          100% { transform: translate(var(--dx), -70px); opacity: 0 } }
        @keyframes dio-dots { 0% { content: '' } 25% { content: '.' } 50% { content: '..' } 75% { content: '...' } }
      `}</style>

      <div className="dio-circle">
        <svg className={idle ? 'dio-ring idle' : 'dio-ring'} viewBox="0 0 184 184" aria-hidden="true">
          <circle className="track" cx="92" cy="92" r={R} />
          <circle className="value" cx="92" cy="92" r={R}
            strokeDasharray={C} strokeDashoffset={C * (1 - (idle ? 0.25 : pct / 100))} />
        </svg>

        <div className="dio-fire">
          <div className="dio-glow" />
          <div className="dio-log a" /><div className="dio-log b" />
          <div className="dio-flame dio-f1" />
          <div className="dio-flame dio-f2" />
          <div className="dio-flame dio-f3" />
          {[0, 14, 28, 42, 56, 70, 84].map((x, i) => (
            <div key={i} className="dio-stone" style={{ left: x, filter: i % 2 ? 'brightness(.9)' : undefined }} />
          ))}
          {[
            { x: 36, dx: '-14px', d: '0s' }, { x: 52, dx: '10px', d: '.5s' },
            { x: 44, dx: '-4px', d: '1.1s' }, { x: 30, dx: '16px', d: '1.6s' },
          ].map((e, i) => (
            <div key={i} className="dio-ember" style={{ left: e.x, animationDelay: e.d, ['--dx' as string]: e.dx }} />
          ))}
        </div>
      </div>

      <div className="dio-text">Loading<span className="dio-dots" aria-hidden="true" /></div>
    </div>
  )
}