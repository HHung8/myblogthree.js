import { useCallback, useEffect, useRef, useState } from 'react'
import PixelWindow from './PixelWindow'

/* Tự lấy mọi ảnh trong src/assets/photos/ (thêm ảnh vào là tự hiện) */
const PHOTOS = Object.values(
  import.meta.glob('../assets/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', {
    eager: true, query: '?url', import: 'default',
  }),
) as string[]

const COLOR_DIM = 'rgba(223,247,255,0.6)'
const COLOR_HOVER = '#8defff'
const COLOR_COUNT = '#ffc27a'

const navLink: React.CSSProperties = {
  background: 'none', border: 'none', padding: '4px 0',
  color: COLOR_DIM, fontFamily: 'inherit', fontSize: 18,
  cursor: 'pointer',
}

export default function Gallery({ onClose }: { onClose: () => void }) {
  const [idx, setIdx] = useState<number | null>(null) // vị trí ảnh đang xem, null = đang ở lưới
  const touchX = useRef<number | null>(null)
  const count = PHOTOS.length

  const next = useCallback(() => setIdx((i) => (i === null ? i : (i + 1) % count)), [count])
  const prev = useCallback(() => setIdx((i) => (i === null ? i : (i - 1 + count) % count)), [count])
  const backToGrid = useCallback(() => setIdx(null), [])

  // Phím mũi tên trái/phải khi đang xem ảnh lớn
  useEffect(() => {
    if (idx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx, next, prev])

  // Vuốt trái/phải trên điện thoại
  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) < 40) return
    dx < 0 ? next() : prev()
  }

  const hoverOn = (e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.color = COLOR_HOVER }
  const hoverOff = (e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.color = COLOR_DIM }

  return (
    <PixelWindow path="~/photos" title="My photos" onClose={onClose} onEsc={idx !== null ? backToGrid : onClose}>
      {count === 0 && <p>Chưa có ảnh. Hãy thêm ảnh vào src/assets/photos/</p>}

      {idx !== null ? (
        <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {/* Hàng trên: quay về lưới + số thứ tự */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <button style={navLink} onClick={backToGrid} onMouseEnter={hoverOn} onMouseLeave={hoverOff}>
              ← All photos
            </button>
            <span style={{ color: COLOR_COUNT, fontSize: 18 }}>{idx + 1} / {count}</span>
          </div>

          <img src={PHOTOS[idx]} alt="" onClick={backToGrid}
            style={{ display: 'block', width: '100%', maxHeight: '65vh', objectFit: 'contain', cursor: 'zoom-out' }} />

          {/* Hàng dưới: ảnh trước / ảnh sau */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <button style={navLink} disabled={count < 2} onClick={prev} onMouseEnter={hoverOn} onMouseLeave={hoverOff}>
              ← Prev
            </button>
            <button style={navLink} disabled={count < 2} onClick={next} onMouseEnter={hoverOn} onMouseLeave={hoverOff}>
              Next →
            </button>
          </div>
        </div>
      ) : (
        <div className="gal-grid">
          {PHOTOS.map((src, i) => (
            <button key={src} className="gal-item" aria-label={`Phóng to ảnh ${i + 1}`} onClick={() => setIdx(i)}>
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </PixelWindow>
  )
}