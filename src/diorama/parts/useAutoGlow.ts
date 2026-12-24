import { useEffect, useState } from 'react'
import type { ObjectId } from '../types'

/* Vòng sáng tự chạy: mỗi vòng sáng đủ các vật (thứ tự ngẫu nhiên) rồi nghỉ */
const GLOW_ITEMS: ObjectId[] = ['painting', 'youtube', 'blog', 'lingo', 'coffee', 'fire', 'console']
const STEP_MS = 900          // thời gian mỗi vật
const ROUND_PAUSE_MS = 5000  // nghỉ giữa hai vòng

export function useAutoGlow(hoverId: ObjectId | null) {
  const [autoId, setAutoId] = useState<ObjectId | null>(null)

  useEffect(() => {
    if (hoverId) { setAutoId(null); return } // đang hover: dừng tự chạy
    let timer: number
    let queue: ObjectId[] = []
    const show = () => {
      const next = queue.shift()
      setAutoId(next ?? null)
      timer = window.setTimeout(next ? show : newRound, next ? STEP_MS : ROUND_PAUSE_MS)
    }
    const newRound = () => {
      queue = [...GLOW_ITEMS].sort(() => Math.random() - 0.5)
      show()
    }
    newRound()
    return () => window.clearTimeout(timer)
  }, [hoverId])

  return autoId
}
