import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { ObjectId } from '../types'
import { TOUCH } from '../TouchFooter'
import { makeOutline } from './outline'
import { ObjectLabel } from './ObjectLabel'

const FADE_IN = 0.15  // giây
const FADE_OUT = 0.25 // giây

// Tên và icon hiện khi hover, sửa ở đây
const LABELS: Partial<Record<ObjectId, [string, string]>> = {
  coffee: ['About me', '☕'],
  painting: ['My photos', '🎨'],
  lingo: ['Lingo App', '💻'],
  blog: ['My Blogs', '🎒'],
  youtube: ['YouTube', '🎬'],
  console: ['Gaming', '🎮'],
  fire: ['Campfire', '🔥'],
}

export type InteractiveHandlers = {
  onSelect: (id: ObjectId) => void
  onHover: (id: ObjectId | null) => void
  hoverId?: ObjectId | null // vật đang được trỏ vào (không tính tự sáng)
}
export type GroupProps = { lit: (id: ObjectId) => boolean; interactive: InteractiveHandlers }

/* Bọc một đồ vật.
 * Máy tính: di chuột thì hiện viền + nhãn, bấm thì mở popup.
 * Điện thoại: chạm thì chỉ xem trước, mở bằng nút trên thanh dưới đáy. */
export function Interactive({ id, position, rotation, scale = 1, highlight = false, label, icon, labelAt, hoverId, onSelect, onHover, children }: InteractiveHandlers & {
  id: ObjectId; position: [number, number, number]; rotation?: [number, number, number]; scale?: number
  highlight?: boolean; children: ReactNode
  label?: string; icon?: ReactNode; labelAt?: [number, number, number]
}) {
  const ref = useRef<THREE.Group>(null!)
  const text = label ?? LABELS[id]?.[0] ?? String(id)
  const outlines = useRef<[THREE.Object3D, THREE.Object3D][]>([]) // [vật gốc, bản sao viền]
  const gl = useThree((st) => st.gl)
  const dom = gl.domElement
  const glow = useMemo(makeOutline, [])
  const level = useRef(0) // 0 = tắt, 1 = sáng hết
  const [mounted, setMounted] = useState(false) // đã tạo viền chưa (tạo một lần, sau đó chỉ ẩn/hiện)
  useEffect(() => { if (highlight) setMounted(true) }, [highlight])
  useEffect(() => () => { glow.mask.dispose(); glow.hulls.forEach((m) => m.dispose()) }, [glow])

  // Nhân bản mỗi mesh thành mặt nạ + các vỏ sáng
  useEffect(() => {
    if (!mounted) return
    const { mask, hulls } = glow
    const size = gl.getDrawingBufferSize(new THREE.Vector2())
    hulls.forEach((m) => {
      const [x, y] = m.userData.off
      m.userData.uOff.value.set(x * 2 / size.x, y * 2 / size.y)
    })

    const added: [THREE.Object3D, THREE.Object3D][] = []
    ref.current.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh || !o.visible || !o.parent || o.userData.isOutline) return
      const make = (material: THREE.Material, order: number) => {
        let c: THREE.Mesh
        if ((o as THREE.InstancedMesh).isInstancedMesh) {
          const im = o as THREE.InstancedMesh
          c = new THREE.InstancedMesh(im.geometry, material, im.count)
            ; (c as THREE.InstancedMesh).instanceMatrix = im.instanceMatrix
        } else {
          c = new THREE.Mesh(m.geometry, material)
        }
        c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale)
        c.frustumCulled = false
        c.renderOrder = order
        c.userData.isOutline = true
        c.raycast = () => { }
        added.push([o.parent!, c])
        outlines.current.push([o, c])
      }
      make(mask, 1000)
      hulls.forEach((hm) => make(hm, hm.userData.order))
    })
    added.forEach(([p, c]) => p.add(c))
    return () => { added.forEach(([p, c]) => p.remove(c)); outlines.current = [] }
  }, [mounted, gl, glow])

  useFrame((_, dt) => {
    if (mounted) { // hiện dần / tắt dần
      level.current = THREE.MathUtils.clamp(level.current + (highlight ? dt / FADE_IN : -dt / FADE_OUT), 0, 1)
      const eased = THREE.MathUtils.smoothstep(level.current, 0, 1)
      glow.hulls.forEach((m) => { m.opacity = m.userData.opacity * eased })
    }
    // viền chạy theo vật đang chuyển động, ẩn khi đã tắt
    const on = level.current > 0
    outlines.current.forEach(([src, c]) => {
      c.visible = on && src.visible
      if (!c.visible) return
      c.position.copy(src.position); c.quaternion.copy(src.quaternion); c.scale.copy(src.scale)
      if ((src as THREE.InstancedMesh).isInstancedMesh) (c as THREE.InstancedMesh).count = (src as THREE.InstancedMesh).count
    })
  })
  useEffect(() => () => { dom.style.cursor = '' }, [dom])

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}
      onPointerOver={(e) => {
        e.stopPropagation()
        if (TOUCH) return
        dom.style.cursor = 'pointer'
        onHover(id)
      }}
      onPointerOut={() => {
        if (TOUCH) return
        dom.style.cursor = ''
        onHover(null)
      }}
      onClick={(e) => {
        e.stopPropagation()
        if (TOUCH) { onHover(id); return }
        onSelect(id)
      }}>
      {children}
      {!TOUCH && <ObjectLabel target={ref} show={hoverId === id} text={text} icon={icon ?? LABELS[id]?.[1]} at={labelAt} />}
    </group>
  )
}