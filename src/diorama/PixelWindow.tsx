
import { useEffect, type ReactNode } from 'react'

const GOLD = '#f2c777', NAVY = '#141832', LINE = '#2b3563'

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DotGothic16&family=Nunito:wght@800&display=swap');
.gal-bar button, .gal-bar span { font: 18px 'DotGothic16', monospace; color: ${GOLD}; }
.gal-bar button { background: none; border: 0; cursor: pointer; font-size: 26px; }
.gal-grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(min(45%, 200px), 1fr)); }
.gal-item { padding: 0; border: 2px solid ${LINE}; background: none; aspect-ratio: 1; cursor: zoom-in; }
.gal-item:hover, .gal-item:focus-visible { border-color: ${GOLD}; outline: none; }
.gal-item img { display: block; width: 100%; height: 100%; object-fit: cover; }
`

/** Khung cửa sổ pixel dùng chung. Esc gọi onEsc (mặc định là đóng) */
export default function PixelWindow({ path, title, onClose, onEsc = onClose, children }: {
  path: string; title: string; onClose: () => void; onEsc?: () => void; children: ReactNode
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onEsc() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onEsc])

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, boxSizing: 'border-box', background: 'rgba(12,16,40,0.85)',
    }}>
      <style>{CSS}</style>
      <div role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()} style={{
        width: 'min(100%, 960px)', maxHeight: '100%', display: 'flex', flexDirection: 'column',
        background: NAVY, border: `3px solid ${LINE}`,
        // 4 bóng lệch nhau tạo viền vàng khuyết góc kiểu pixel
        boxShadow: `0 -4px 0 ${GOLD}, 0 4px 0 ${GOLD}, -4px 0 0 ${GOLD}, 4px 0 0 ${GOLD}, 12px 12px 0 rgba(0,0,0,.4)`,
      }}>
        <div className="gal-bar" style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '12px 20px', borderBottom: `3px solid ${LINE}`,
        }}>
          <span>{path}</span>
          <button onClick={onClose} aria-label="Đóng">×</button>
        </div>

        <div style={{ overflowY: 'auto', padding: '24px clamp(16px, 4vw, 40px)', color: '#fff', fontFamily: 'Nunito, system-ui, sans-serif' }}>
          <h2 style={{ margin: '0 0 24px', fontSize: 34, fontWeight: 800 }}>{title}</h2>
          {children}
        </div>
      </div>
    </div>
  )
}