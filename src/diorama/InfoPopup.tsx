import { INFO, TEXT, THEME } from './config'
import type { ObjectId } from './types'

/** Popup hiện khi bấm vào một đồ vật. Nội dung: INFO trong config.ts; màu: THEME.popup */
export default function InfoPopup({ id, onClose, onOpen }: { id: ObjectId; onClose: () => void; onOpen: () => void }) {
  const info = INFO[id], P = THEME.popup
  return (
    <div onClick={onClose} style={{
      position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: P.overlay, backdropFilter: 'blur(3px)', animation: 'dioramaFade .18s ease-out',
    }}>
      <style>{'@keyframes dioramaFade{from{opacity:0}to{opacity:1}}@keyframes dioramaPop{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}'}</style>
      <div role="dialog" aria-label={info.title} onClick={(e) => e.stopPropagation()} style={{
        width: P.width, padding: '22px 22px 18px', borderRadius: P.radius, color: P.text,
        background: P.card, border: `1px solid ${P.border}`, boxShadow: '0 12px 40px rgba(0,0,0,.45)',
        animation: 'dioramaPop .22s ease-out', fontFamily: 'system-ui, sans-serif',
      }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: THEME.accent, marginBottom: 8 }}>{info.title}</div>
        <div style={{ fontSize: 15, lineHeight: 1.5, opacity: 0.92, marginBottom: 18 }}>{info.desc}</div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{
            padding: '9px 16px', borderRadius: 8, border: `1px solid ${P.border}`, background: 'transparent', color: P.text, cursor: 'pointer', fontSize: 14,
          }}>{TEXT.close}</button>
          <button onClick={onOpen} style={{
            padding: '9px 16px', borderRadius: 8, border: 'none', background: THEME.accent, color: P.buttonText, fontWeight: 600, cursor: 'pointer', fontSize: 14,
          }}>{info.cta}</button>
        </div>
      </div>
    </div>
  )
}
