import { useEffect, useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { CAMERA } from '../config'

const { yaw: YAW, pitch: PITCH, follow: FOLLOW } = CAMERA.sway

const target = new THREE.Vector3(...CAMERA.orbit.target)
const start = new THREE.Spherical().setFromVector3(new THREE.Vector3(...CAMERA.position).sub(target))
const goal = new THREE.Vector3()

// hộp bao khối đất + hai tấm kính (đơn vị thế giới)
const DIORAMA = new THREE.Box3(new THREE.Vector3(-2.7, -0.9, -2.7), new THREE.Vector3(2.7, 6.2, 2.7))
const raycaster = new THREE.Raycaster()
const ndc = new THREE.Vector2()

export function CameraRig() {
  const { camera, size, gl } = useThree()
  const mouse = useRef({ x: 0, y: 0 })                 // đích theo chuột
  const smooth = useRef({ x: 0, y: 0, cx: 0, cy: 0 })  // giá trị đã làm mượt

  useLayoutEffect(() => {
    camera.zoom = Math.min(size.width / CAMERA.fit.width, size.height / CAMERA.fit.height)
    camera.updateProjectionMatrix()
  }, [camera, size])

  useEffect(() => {
    const m = mouse.current
    // camera "ảo" đứng ở vị trí gốc, để vùng nhận chuột không xê dịch khi camera lắc
    const home = camera.clone()

    const move = (e: PointerEvent) => {
      const r = gl.domElement.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)

      home.copy(camera) // lấy zoom/projection mới nhất
      home.position.set(...CAMERA.position)
      home.lookAt(target)
      home.updateMatrixWorld()
      raycaster.setFromCamera(ndc, home)
      const inside = raycaster.ray.intersectsBox(DIORAMA)

      // chuột trên mô hình: quay về vị trí ban đầu
      m.x = inside ? 0 : THREE.MathUtils.clamp(ndc.x, -1, 1)
      m.y = inside ? 0 : THREE.MathUtils.clamp(-ndc.y, -1, 1)
    }
    const reset = () => { m.x = m.y = 0 } // chuột rời trang thì về giữa

    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', reset)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
    }
  }, [camera, gl])

  useFrame((_, delta) => {
    const m = mouse.current
    const s = smooth.current
    const dt = Math.min(delta, 1 / 30) // tránh nhảy khi bị tụt khung hình
    const { damp } = THREE.MathUtils

    // lớp 1: làm mềm đích
    s.x = damp(s.x, m.x, FOLLOW, dt)
    s.y = damp(s.y, m.y, FOLLOW, dt)
    // lớp 2: camera trôi theo đích đã làm mềm
    s.cx = damp(s.cx, s.x, FOLLOW, dt)
    s.cy = damp(s.cy, s.y, FOLLOW, dt)

    goal.setFromSphericalCoords(start.radius, start.phi - s.cy * PITCH, start.theta - s.cx * YAW)
    camera.position.copy(goal.add(target))
    camera.lookAt(target)
  })

  return null
}