import { INFO, THEME } from './config'
import Gallery from './Gallery'
import Lingo from './Lingo'
import PixelWindow from './PixelWindow'
import type { ObjectId } from './types'

/* ID video YouTube (phần sau "watch?v="). Thêm video thì thêm ID vào đây */
const VIDEOS = ['CiPuI8S6bw8', 'esMM4rP8WdA']

export default function InfoPopup({ id, onClose, onOpen }: { id: ObjectId; onClose: () => void; onOpen: () => void }) {
  if (id === 'painting') return <Gallery onClose={onClose} />
  if (id === 'lingo') return <Lingo onClose={onClose} />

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

      <button onClick={onOpen} style={{
        padding: '10px 18px', border: 'none', background: THEME.accent, color: THEME.popup.buttonText,
        fontWeight: 700, fontSize: 14, cursor: 'pointer',
      }}>{info.cta}</button>
    </PixelWindow>
  )
}