import { INFO, THEME } from './config'
import PixelWindow from './PixelWindow'

const URL = 'https://lingoodaily.vercel.app/ja'

export default function Lingo({ onClose }: { onClose: () => void }) {
  return (
    <PixelWindow path="~/lingo" title={INFO.lingo.title} onClose={onClose}>
      <p style={{ margin: '0 0 16px', lineHeight: 1.6, fontFamily: 'system-ui, sans-serif' }}>{INFO.lingo.desc}</p>

      {/* chỉ để xem: iframe không nhận chuột/bàn phím, bấm vào là mở trang thật ở tab mới */}
      <a href={URL} target="_blank" rel="noreferrer" aria-label={INFO.lingo.cta} className="gal-item"
        style={{ display: 'block', aspectRatio: 'auto', cursor: 'pointer', marginBottom: 16 }}>
        <iframe src={URL} title={INFO.lingo.title} tabIndex={-1} scrolling="no"
          style={{ display: 'block', width: '100%', height: '55vh', border: 0, background: '#fff', pointerEvents: 'none' }} />
      </a>

      <a href={URL} target="_blank" rel="noreferrer" style={{
        display: 'inline-block', padding: '10px 18px', background: THEME.accent, color: THEME.popup.buttonText,
        fontWeight: 700, fontSize: 14, textDecoration: 'none',
      }}>{INFO.lingo.cta}</a>
    </PixelWindow>
  )
}