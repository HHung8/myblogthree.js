import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { bodhiTips, maple } from '../models/trees'
import { Voxels } from '../voxel'
import { TOUCH } from '../TouchFooter'

const PER_TIP = 110 // số lá mỗi chùm
const COUNT = bodhiTips.length * PER_TIP
const GREENS = ['#2c6b30', '#3f8f3a', '#55a63f', '#6fbb45', '#8fcd4f', '#b2dc5c']

const CANOPY_SCALE = 0.87 // độ to của tán: 1 = như cũ
const CANOPY_LIFT = 2     // nâng tán lên (ô voxel)
const LEAF_SIZE = 0.88    // cỡ lá: 1 = như cũ

/** tâm tán = trung bình các đầu nhánh */
const CENTER = [0, 1, 2].map((k) => bodhiTips.reduce((sum, p) => sum + p[k], 0) / bodhiTips.length)

/** thu một điểm về phía tâm tán rồi nâng lên */
const fit = (p: readonly number[]): [number, number, number] => [
    CENTER[0] + (p[0] - CENTER[0]) * CANOPY_SCALE,
    CENTER[1] + (p[1] - CENTER[1]) * CANOPY_SCALE + CANOPY_LIFT,
    CENTER[2] + (p[2] - CENTER[2]) * CANOPY_SCALE,
]

/** số giả ngẫu nhiên 0..1, cố định */
const rnd = (n: number) => { const v = Math.sin(n * 91.7) * 43758.5453; return v - Math.floor(v) }

/** lá bồ đề: cuống ở gốc toạ độ, hai vai tròn, chóp kéo thành đuôi dài */
function leafShape() {
    const s = new THREE.Shape()
    s.moveTo(0, -0.5)
    s.bezierCurveTo(0.8, 0.3, 2.6, -0.4, 2.4, -2.1)
    s.bezierCurveTo(2.2, -3.8, 0.5, -3.9, 0.18, -5.2)
    s.lineTo(0, -6.8)
    s.lineTo(-0.18, -5.2)
    s.bezierCurveTo(-0.5, -3.9, -2.2, -3.8, -2.4, -2.1)
    s.bezierCurveTo(-2.6, -0.4, -0.8, 0.3, 0, -0.5)
    return s
}

/** gân lá: một sống giữa và ba cặp gân bên */
function veinShapes() {
    const line = (x0: number, y0: number, x1: number, y1: number, w: number) => {
        const s = new THREE.Shape()
        s.moveTo(x0 - w, y0); s.lineTo(x0 + w, y0); s.lineTo(x1, y1)
        return s
    }
    const side = [-1.2, -2.2, -3.2].flatMap((y) => [-1, 1].map((d) => line(0, y, d * 1.7, y + 0.5, 0.09)))
    return [line(0, -0.3, 0, -6, 0.13), ...side]
}

function Leaves() {
    const blade = useRef<THREE.InstancedMesh>(null!)
    const veins = useRef<THREE.InstancedMesh>(null!)
    const bladeGeo = useMemo(() => new THREE.ShapeGeometry(leafShape(), 10), [])
    const veinGeo = useMemo(() => new THREE.ShapeGeometry(veinShapes()).translate(0, 0, 0.06), [])

    useLayoutEffect(() => {
        const o = new THREE.Object3D(), color = new THREE.Color()
        for (let i = 0; i < COUNT; i++) {
            // mỗi đầu nhánh một chùm lá hình bầu dục, rải theo xoắn ốc Fibonacci, đáy để hở
            const tip = bodhiTips[Math.floor(i / PER_TIP)]
            const [cx, cy, cz] = fit(tip)
            const h = 1 - ((i % PER_TIP) / PER_TIP) * 1.5, th = i * 2.39996
            const r = Math.sqrt(1 - h * h), depth = 0.7 + rnd(i) * 0.4
            const R = depth * CANOPY_SCALE
            o.position.set(cx + Math.cos(th) * r * 10 * R, cy + 3 + h * 7 * R, cz + Math.sin(th) * r * 10 * R)
            // mặt lá quay ra ngoài, đuôi chúc xuống
            o.rotation.set(-h * 0.7 + (rnd(i + 1) - 0.5) * 0.4, Math.PI / 2 - th + (rnd(i + 2) - 0.5) * 0.6, (rnd(i + 3) - 0.5) * 0.7, 'YXZ')
            o.scale.setScalar((0.7 + rnd(i + 4) * 0.35) * LEAF_SIZE)
            o.updateMatrix()
            blade.current.setMatrixAt(i, o.matrix)
            veins.current.setMatrixAt(i, o.matrix)
            // trên và ngoài sáng, dưới và trong tối
            const k = Math.floor((h + 0.5) / 1.5 * 2.5 + (tip[1] - 30) / 20 * 1.5 + (depth - 0.9) * 5 + rnd(i + 5) + 1)
            blade.current.setColorAt(i, color.set(GREENS[Math.max(0, Math.min(GREENS.length - 1, k))]))
        }
        blade.current.instanceMatrix.needsUpdate = veins.current.instanceMatrix.needsUpdate = true
        blade.current.instanceColor!.needsUpdate = true
    }, [])

    return (
        <>
            <instancedMesh ref={blade} args={[bladeGeo, undefined, COUNT]} frustumCulled={false}>
                <meshLambertMaterial side={THREE.DoubleSide} emissive="#14300f" />
            </instancedMesh>
            <instancedMesh ref={veins} args={[veinGeo, undefined, COUNT]} frustumCulled={false}>
                <meshLambertMaterial color="#e4f29a" emissive="#2c3810" />
            </instancedMesh>
        </>
    )
}

const TUBES = [7, 8.5, 10, 8, 9]

/** một chiếc chuông gió, đung đưa nhẹ quanh điểm treo */
function WindChime({ position }: { position: [number, number, number] }) {
    const ref = useRef<THREE.Group>(null!)
    useFrame(({ clock }) => {
        const t = clock.elapsedTime
        const amp = TOUCH ? 0.07 : 0.05
        ref.current.rotation.z = Math.sin(t * 1.2) * amp
        ref.current.rotation.x = Math.sin(t * 0.8 + 1) * amp * 0.5
    })
    const brass = <meshStandardMaterial color="#e0ab3e" metalness={0.5} roughness={0.35} emissive="#3a2605" />
    return (
        <group ref={ref} position={position}>
            <mesh position={[0, -2.5, 0]}><cylinderGeometry args={[0.12, 0.12, 5]} /><meshBasicMaterial color="#e8dfc8" /></mesh>
            <mesh position={[0, -5.5, 0]}><coneGeometry args={[3, 1.6, 16]} />{brass}</mesh>
            {TUBES.map((len, i) => {
                const a = (i / TUBES.length) * Math.PI * 2
                return (
                    <mesh key={i} position={[Math.cos(a) * 2, -7 - len / 2, Math.sin(a) * 2]}>
                        <cylinderGeometry args={[0.45, 0.45, len, 10]} />
                        <meshStandardMaterial color="#e6f2fa" metalness={0.4} roughness={0.25} emissive="#25333c" />
                    </mesh>
                )
            })}
            <mesh position={[0, -13, 0]}><cylinderGeometry args={[0.12, 0.12, 14]} /><meshBasicMaterial color="#e8dfc8" /></mesh>
            <mesh position={[0, -12, 0]}><cylinderGeometry args={[1.2, 1.2, 0.6, 16]} />{brass}</mesh>
            <mesh position={[0, -22, 0]}><boxGeometry args={[2.6, 5.5, 0.2]} /><meshLambertMaterial color="#d6392f" emissive="#3a0d0a" /></mesh>
        </group>
    )
}

export function BodhiTree() {
    return (
        <>
            <Voxels items={maple} />
            <Leaves />
            <WindChime position={fit([3, 26, 25])} />
        </>
    )
}