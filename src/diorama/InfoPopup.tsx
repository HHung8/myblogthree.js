import { INFO, THEME } from './config'
import Gallery from './Gallery'
import PixelWindow from './PixelWindow'
import type { ObjectId } from './types'
import { LINGO_URL } from '../components/Navbar'
import moonImg from '../assets/posts/moon.png'
import beachImg from '../assets/posts/beach.png'
import lingoImg from '../assets/lingo.png'

/* ID video YouTube (phần sau "watch?v="). Thêm video thì thêm ID vào đây */
const VIDEOS = ['CiPuI8S6bw8', 'esMM4rP8WdA']

/* Bài blog hiện khi bấm vào cặp sách. Thêm bài mới thì thêm một dòng vào đây.
   image: link ảnh đại diện của bài (có thể bỏ trống) */
const BLOG_POSTS: { title: string; excerpt: string; url: string; image?: string }[] = [
  {
    title: 'Càng hướng về ánh sáng, cái bóng càng lớn',
    excerpt: 'Sáu câu nói gắn với Carl Jung, và những điều chúng nói về việc sống thật với chính mình.',
    url: 'https://blogwithhung.vercel.app/blog/carjung',
    image: moonImg,
  },
  {
    title: 'Đi xa rồi, sao vẫn chưa đến nơi nào?',
    excerpt: 'Vé, khách sạn, lịch trình đều sẵn sàng. Vậy mà về nhà vẫn thấy thiếu một điều.',
    url: 'https://blogwithhung.vercel.app/blog/di-xa-hon-chua-chac-la-di-sau-hon',
    image: beachImg, // ← thay bằng link ảnh thật
  },
]

export default function InfoPopup({ id, onClose, onOpen }: { id: ObjectId; onClose: () => void; onOpen: () => void }) {
  if (id === 'painting') return <Gallery onClose={onClose} />

  const info = INFO[id]
  return (
    <PixelWindow path={`~/${id}`} title={info.title} onClose={onClose}>
      <p style={{
        margin: '0 0 24px', lineHeight: 1.6, fontFamily: 'system-ui, sans-serif',
        whiteSpace: 'pre-line',
      }}>{info.desc}</p>

      {id === 'youtube' && (
        <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', marginBottom: 24 }}>
          {VIDEOS.map((v, i) => (
            <a key={v} className="gal-item" href={`https://www.youtube.com/watch?v=${v}`} target="_blank" rel="noreferrer"
              aria-label={`Watch video ${i + 1} on YouTube`} style={{ display: 'block', aspectRatio: '16 / 9', cursor: 'pointer' }}>
              <img src={`https://i.ytimg.com/vi/${v}/mqdefault.jpg`} alt="" />
            </a>
          ))}
        </div>
      )}

      {id === 'blog' && (
        <div style={{
          display: 'grid', gap: 14, marginBottom: 24,
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
        }}>
          {BLOG_POSTS.map((p) => (
            /* Mở ngay trong tab hiện tại để tránh trình duyệt trong app chặn tab mới */
            <a key={p.url} className="gal-item" href={p.url}
              onClick={(e) => e.stopPropagation()}
              style={{
                display: 'flex', flexDirection: 'column', overflow: 'hidden',
                aspectRatio: 'auto', height: 'auto',
                textDecoration: 'none', color: 'inherit',
                fontFamily: 'system-ui, sans-serif', cursor: 'pointer',
                position: 'relative', zIndex: 1,
                pointerEvents: 'auto', touchAction: 'manipulation',
              }}>
              {p.image && (
                <img src={p.image} alt={p.title} loading="lazy"
                  style={{ display: 'block', width: '100%', height: 110, objectFit: 'cover' }} />
              )}
              <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.4, color: THEME.accent }}>{p.title}</div>
                <div style={{ marginTop: 4, fontSize: 13, lineHeight: 1.5, opacity: 0.8 }}>{p.excerpt}</div>
                <div style={{ marginTop: 'auto', paddingTop: 8, fontSize: 13, fontWeight: 600 }}>Đọc bài →</div>
              </div>
            </a>
          ))}
        </div>
      )}

      {id === 'lingo' && (
        <a href={LINGO_URL} aria-label="Mở app Lingo để học"
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            width: 'fit-content', margin: '0 auto 24px',
            textDecoration: 'none', color: THEME.accent,
            fontFamily: 'system-ui, sans-serif', cursor: 'pointer',
          }}>
          <img src={lingoImg} alt="Lingo"
            style={{ width: 96, height: 96, borderRadius: 20, objectFit: 'cover' }} />
          <span style={{ fontWeight: 700 }}>Vào học →</span>
        </a>
      )}

      <button onClick={onOpen} style={{
        padding: '10px 18px', border: 'none', background: THEME.accent, color: THEME.popup.buttonText,
        fontWeight: 700, fontSize: 14, cursor: 'pointer',
      }}>{info.cta}</button>
    </PixelWindow>
  )
}