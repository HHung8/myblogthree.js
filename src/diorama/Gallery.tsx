import { useState } from 'react'
import PixelWindow from './PixelWindow'

/* Tự lấy mọi ảnh trong src/assets/photos/ (thêm ảnh vào là tự hiện) */
const PHOTOS = Object.values(
  import.meta.glob('../assets/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', {
    eager: true, query: '?url', import: 'default',
  }),
) as string[]

export default function Gallery({ onClose }: { onClose: () => void }) {
  const [big, setBig] = useState<string | null>(null)
  return (
    <PixelWindow path="~/photos" title="Ảnh của mình" onClose={onClose} onEsc={big ? () => setBig(null) : onClose}>
      {PHOTOS.length === 0 && <p>Chưa có ảnh. Hãy thêm ảnh vào src/assets/photos/</p>}
      {big ? (
        <img src={big} alt="" onClick={() => setBig(null)}
          style={{ display: 'block', width: '100%', maxHeight: '65vh', objectFit: 'contain', cursor: 'zoom-out' }} />
      ) : (
        <div className="gal-grid">
          {PHOTOS.map((src, i) => (
            <button key={src} className="gal-item" aria-label={`Phóng to ảnh ${i + 1}`} onClick={() => setBig(src)}>
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </PixelWindow>
  )
}