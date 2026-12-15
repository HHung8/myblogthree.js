import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { TEXT, THEME } from './config'

/** Loader: đống lửa trại pixel. Mờ dần khi `ready` = true */
export default function Loader({ ready }: { ready: boolean }) {
  const { progress } = useProgress()
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setGone(true), 700)
    return () => clearTimeout(t)
  }, [ready])

  if (gone) return null
  const pct = ready ? 100 : Math.round(progress)

  return (
    <div className="dio-loader" style={{
      position: 'absolute', inset: 0, zIndex: 20,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28,
      background: THEME.pageBackground, color: THEME.accent,
      opacity: ready ? 0 : 1, transition: 'opacity 0.7s ease',
      pointerEvents: ready ? 'none' : 'auto',
    }}>
      <style>{`
        .dio-fire { position: relative; width: 96px; height: 110px; image-rendering: pixelated; }
        .dio-fire > * { position: absolute; }
        .dio-glow { left: -40px; bottom: -10px; width: 176px; height: 140px; border-radius: 50%;
          background: radial-gradient(circle, rgba(255,160,60,.35), transparent 65%); animation: dio-pulse 1.4s ease-in-out infinite; }
        .dio-flame { bottom: 24px; transform-origin: 50% 100%; }
        .dio-f1 { left: 24px; width: 48px; height: 44px; background: #ff5a00; animation: dio-flick .55s steps(3) infinite; }
        .dio-f2 { left: 32px; width: 32px; height: 60px; background: #ffb000; animation: dio-flick .7s steps(3) infinite reverse; }
        .dio-f3 { left: 40px; width: 16px; height: 40px; background: #fff3a0; animation: dio-flick .45s steps(2) infinite; }
        .dio-log { bottom: 14px; left: 14px; width: 68px; height: 10px; background: #5a3820; box-shadow: inset 0 -3px #3f281b; }
        .dio-log.a { transform: rotate(12deg); } .dio-log.b { transform: rotate(-12deg); }
        .dio-stone { bottom: 0; width: 12px; height: 10px; background: #d6d0bf; box-shadow: inset 0 -3px #9f9b8e; }
        .dio-ember { bottom: 60px; width: 5px; height: 5px; background: #ffb060; opacity: 0; animation: dio-rise 2.2s linear infinite; }
        .dio-bar { position: relative; width: 160px; height: 6px; background: rgba(255,255,255,.12); overflow: hidden; }
        .dio-bar > i { position: absolute; top: 0; left: 0; height: 100%; background: ${THEME.accent}; transition: width .25s; }
        .dio-bar > i.idle { width: 35%; animation: dio-slide 1.2s ease-in-out infinite; }
        .dio-dots::after { content: ''; animation: dio-dots 1.2s steps(4) infinite; }
        @keyframes dio-flick { 0%,100% { transform: scaleY(.8) } 50% { transform: scaleY(1.12) } }
        @keyframes dio-pulse { 0%,100% { opacity: .7; transform: scale(.95) } 50% { opacity: 1; transform: scale(1.05) } }
        @keyframes dio-rise { 0% { transform: translate(0,0); opacity: 0 } 15% { opacity: 1 }
          100% { transform: translate(var(--dx), -90px); opacity: 0 } }
        @keyframes dio-slide { 0% { left: -40% } 100% { left: 100% } }
        @keyframes dio-dots { 0% { content: '' } 25% { content: '.' } 50% { content: '..' } 75%,100% { content: '...' } }
      `}</style>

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

      <div style={{ textAlign: 'center' }}>
        <div className="dio-bar" style={{ margin: '0 auto 12px' }}>
          {pct > 0 ? <i style={{ width: `${pct}%` }} /> : <i className="idle" />}
        </div>
        <p style={{ margin: 0, fontSize: 14, letterSpacing: '.04em', color: THEME.hintText }}>
          {TEXT.loading.replace('…', '')}<span className="dio-dots" />
        </p>
      </div>
    </div>
  )
}