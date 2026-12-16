import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ABOUT_ME, INFO } from './config'
import type { ObjectId } from './types'

export const TOUCH = window.matchMedia('(hover: none)').matches
console.log(`check touchi123`, TOUCH);

const GOLD = '#f2c777', NAVY = '#141832', LINE = '#2b3563'

/** Thanh dưới đáy màn hình cho điện thoại. Nói chuyện với Scene qua sự kiện của window */
function Footer() {
  const [id, setId] = useState<ObjectId | 'coffee' | null>(null)

  useEffect(() => {
    const onPreview = (e: Event) => setId((e as CustomEvent).detail)
    window.addEventListener('diorama-preview', onPreview)
    return () => window.removeEventListener('diorama-preview', onPreview)
  }, [])

  if (!id) return null
  const info = id === 'coffee' ? ABOUT_ME : INFO[id]

  return (
    <div style={{
      position: 'fixed', zIndex: 900, left: 16, right: 16,
      bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))',
      display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
      background: NAVY, border: `3px solid ${LINE}`, color: '#fff', fontFamily: 'system-ui, sans-serif',
      boxShadow: `0 -4px 0 ${GOLD}, 0 4px 0 ${GOLD}, -4px 0 0 ${GOLD}, 4px 0 0 ${GOLD}`,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: GOLD }}>{info.title}</div>
        <div style={{
          fontSize: 14, opacity: 0.85, overflow: 'hidden', display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        }}>{info.desc}</div>
      </div>
      {id !== 'coffee' && (
        <button onClick={() => window.dispatchEvent(new CustomEvent('diorama-open', { detail: id }))} style={{
          padding: '12px 20px', border: 'none', background: GOLD, color: NAVY,
          fontSize: 16, fontWeight: 700, cursor: 'pointer',
        }}>Open</button>
      )}
    </div>
  )
}

/* Tự gắn vào <body> khi Scene import file này, không cần đặt trong About.tsx */
if (TOUCH) {
  document.getElementById('diorama-footer')?.remove()
  const host = document.createElement('div')
  host.id = 'diorama-footer'
  document.body.append(host)
  createRoot(host).render(<Footer />)
}

/* Giữ để dòng <TouchFooter /> cũ (nếu có) không báo lỗi */
export default function TouchFooter() {
  return null
}