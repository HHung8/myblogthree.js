import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { INFO } from './config'
import type { ObjectId } from './types'

export const TOUCH = window.matchMedia('(hover: none)').matches

const GOLD = '#f2c777', NAVY = '#141832', LINE = '#2b3563'

/* Màn nhỏ (iPhone 6s, SE...) thì dùng thanh gọn */
const SMALL = '(max-height: 700px), (max-width: 380px)'

/** Thanh dưới đáy màn hình cho điện thoại. Nói chuyện với Scene qua sự kiện của window */
function Footer() {
  const [id, setId] = useState<ObjectId | null>(null)
  const [small, setSmall] = useState(() => window.matchMedia(SMALL).matches)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onPreview = (e: Event) => setId((e as CustomEvent).detail)
    window.addEventListener('diorama-preview', onPreview)
    return () => window.removeEventListener('diorama-preview', onPreview)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia(SMALL)
    const onChange = () => setSmall(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  /* Ghi chiều cao thanh vào biến CSS --footer-h để khung hình chừa chỗ */
  useEffect(() => {
    const root = document.documentElement
    const el = ref.current
    if (!el) return
    const update = () => root.style.setProperty('--footer-h', `${el.offsetHeight + 16}px`)
    const observer = new ResizeObserver(update)
    observer.observe(el)
    update()
    return () => {
      observer.disconnect()
      root.style.removeProperty('--footer-h')
    }
  }, [id])

  if (!id) return null
  const info = INFO[id]
  if (!info) return null

  const gap = small ? 8 : 16

  return (
    <div ref={ref} style={{
      position: 'fixed', zIndex: 900, left: gap, right: gap,
      bottom: `calc(${gap}px + env(safe-area-inset-bottom, 0px))`,
      display: 'flex', alignItems: 'center', gap: small ? 8 : 12,
      padding: small ? '8px 10px' : '14px 16px',
      background: NAVY, border: `${small ? 2 : 3}px solid ${LINE}`, color: '#fff', fontFamily: 'system-ui, sans-serif',
      boxShadow: `0 -4px 0 ${GOLD}, 0 4px 0 ${GOLD}, -4px 0 0 ${GOLD}, 4px 0 0 ${GOLD}`,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: small ? 15 : 18, fontWeight: 700, color: GOLD }}>{info.title}</div>
        <div style={{
          fontSize: small ? 12 : 14, opacity: 0.85, overflow: 'hidden', display: '-webkit-box',
          WebkitLineClamp: small ? 1 : 2, WebkitBoxOrient: 'vertical',
        }}>{info.desc}</div>
      </div>
      <button onClick={() => window.dispatchEvent(new CustomEvent('diorama-open', { detail: id }))} style={{
        padding: small ? '10px 14px' : '12px 20px', border: 'none', background: GOLD, color: NAVY,
        fontSize: small ? 14 : 16, fontWeight: 700, cursor: 'pointer',
      }}>Open</button>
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