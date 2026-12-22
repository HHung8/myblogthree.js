import { useEffect, useRef, useState } from 'react'
import type { ObjectId } from '../types'
import { TOUCH } from '../TouchFooter'

/* Trạng thái hover + giao tiếp với thanh dưới đáy trên điện thoại */
export function useHover(onSelect: (id: ObjectId) => void, onHover: (id: ObjectId | null) => void) {
  const [hoverId, setHoverId] = useState<ObjectId | null>(null)
  const timer = useRef<number>()

  const clear = () => { setHoverId(null); onHover(null) }

  const hover = (id: ObjectId | null) => {
    window.clearTimeout(timer.current)
    if (id) setHoverId(id)
    // chỉ coi là hết hover nếu 150ms sau vẫn chưa trỏ vào vật nào
    else timer.current = window.setTimeout(clear, 150)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Điện thoại: báo cho thanh dưới đáy biết đang chọn vật nào
  useEffect(() => {
    if (TOUCH) window.dispatchEvent(new CustomEvent('diorama-preview', { detail: hoverId }))
  }, [hoverId])

  // Rời trang thì ẩn thanh dưới đáy
  useEffect(() => () => { window.dispatchEvent(new CustomEvent('diorama-preview', { detail: null })) }, [])

  // Điện thoại: bấm nút "Mở" trên thanh dưới đáy thì mở popup
  useEffect(() => {
    const open = (e: Event) => onSelect((e as CustomEvent<ObjectId>).detail)
    window.addEventListener('diorama-open', open)
    return () => window.removeEventListener('diorama-open', open)
  }, [onSelect])

  return { hoverId, hover, clear }
}
