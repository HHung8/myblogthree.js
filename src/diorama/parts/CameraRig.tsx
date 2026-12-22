import { useEffect, useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { CAMERA } from '../config'

const SPEED = 0.004 // độ nhạy khi kéo
const FOLLOW = 8    // bám theo tay
const RETURN = 4    // tốc độ về vị trí ban đầu

const O = CAMERA.orbit
const target = new THREE.Vector3(...O.target)
const start = new THREE.Spherical().setFromVector3(new THREE.Vector3(...CAMERA.position).sub(target))
const midYaw = start.theta // góc trái/phải ban đầu
const midPitch = start.phi // góc lên/xuống ban đầu
const yawRange = (O.maxAzimuthAngle - O.minAzimuthAngle) / 2
const pitchRange = (O.maxPolarAngle - O.minPolarAngle) / 2

// giới hạn mềm: tiến dần đến mép chứ không dừng đột ngột
const soft = (v: number, range: number) => (range > 0 ? range * Math.tanh(v / range) : 0)

export function CameraRig() {
  const { camera, size, gl } = useThree()
  const drag = useRef({ on: false, x: 0, y: 0, dx: 0, dy: 0 })
  const angle = useRef({ yaw: midYaw, pitch: midPitch })

  useLayoutEffect(() => {
    camera.zoom = Math.min(size.width / CAMERA.fit.width, size.height / CAMERA.fit.height)
    camera.updateProjectionMatrix()
  }, [camera, size])

  useEffect(() => {
    const el = gl.domElement
    el.style.touchAction = 'none'
    const down = (e: PointerEvent) => {
      drag.current = { on: true, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }
    }
    const move = (e: PointerEvent) => {
      const d = drag.current
      if (!d.on) return
      d.dx = (e.clientX - d.x) * SPEED
      d.dy = (e.clientY - d.y) * SPEED
    }
    const up = () => { drag.current.on = false; drag.current.dx = drag.current.dy = 0 }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [gl])

  useFrame((_, dt) => {
    const d = drag.current, a = angle.current
    const k = d.on ? FOLLOW : RETURN
    a.yaw = THREE.MathUtils.damp(a.yaw, midYaw - soft(d.dx, yawRange), k, dt)
    a.pitch = THREE.MathUtils.damp(a.pitch, midPitch - soft(d.dy, pitchRange), k, dt)
    camera.position.setFromSphericalCoords(start.radius, a.pitch, a.yaw).add(target)
    camera.lookAt(target)
  })

  return null
}