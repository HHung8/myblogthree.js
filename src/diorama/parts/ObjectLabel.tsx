import { useEffect, useState, type ReactNode, type RefObject } from 'react'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

type Vec3 = [number, number, number]

/* Nhãn tên + mũi tên, đặt ngay trên đỉnh đồ vật.
 * Phải là con trực tiếp của group được truyền vào qua `target`. */
export function ObjectLabel({ target, show, text, icon, at }: {
  target: RefObject<THREE.Group>; show: boolean; text: string; icon?: ReactNode
  at?: Vec3 // tự chỉ định vị trí (toạ độ trong group) nếu vị trí tự đo bị lệch
}) {
  const [auto, setAuto] = useState<Vec3 | null>(null)

  // Đo đỉnh đồ vật mỗi lần bắt đầu hover
  useEffect(() => { 
    const group = target.current
    if (!show || at || !group) return
    group.updateWorldMatrix(true, true)
    const box = new THREE.Box3().setFromObject(group)
    if (box.isEmpty()) return
    const top = box.getCenter(new THREE.Vector3())
    top.y = box.max.y
    setAuto(group.worldToLocal(top).toArray() as Vec3)
  }, [show, at, target])

  const position = at ?? auto
  if (!position) return null

  return (
    <Html position={position} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
      {/* lớp ngoài canh vị trí, lớp trong lo hiện/ẩn: hai cái cùng dùng translate nên phải tách */}
      <div className="w-max -translate-x-1/2 -translate-y-full select-none pb-1.5">
        <div className={`flex flex-col items-center gap-2 transition-all starting:translate-y-1.5 starting:opacity-0 ${
          show ? 'visible translate-y-0 opacity-100 duration-150' : 'invisible translate-y-1.5 opacity-0 duration-250'
        }`}>
          <div className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-mint/60 bg-field/95 px-3.5 py-1.5 font-sans text-[15px] font-bold text-slate-100 shadow-lg shadow-black/35">
            {icon && <span className="flex text-[17px] text-mint">{icon}</span>}
            {text}
          </div>
          <div className="size-0 border-x-8 border-t-10 border-x-transparent border-t-mint drop-shadow-[0_0_4px_var(--color-mint)]" />
        </div>
      </div>
    </Html>
  )
}