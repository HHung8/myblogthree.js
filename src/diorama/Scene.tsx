import { useLayoutEffect, useMemo, useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls, Text } from '@react-three/drei'
import { Bloom, BrightnessContrast, EffectComposer, HueSaturation, N8AO, SMAA, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { AURORA, CAMERA, EFFECTS, FIRE, HOVER_IMAGE, HOVER_IMAGES, HOVER_TEXT, INFO, LAYOUT, LIGHTS, POSTFX, TEXT, THEME, type Placement } from './config'
import { Embers, Flame, Smoke, ShootingStars, Aurora } from './effects'
import { backpack } from './models/backpack'
import { CameraOnTripod } from './models/camera'
import { easel } from './models/easel'
import { Lamp } from './models/lamp'
import { Laptop } from './models/laptop'
import { stump } from './models/stump'
import { tent } from './models/tent'
import { ground, flowers, pit, potFrame, FLAME_SCALE } from './models/terrain'
import { maple } from './models/trees'
import type { ObjectId } from './types'
import { Glow, TinyFlowers, V, Voxels } from './voxel'
import { CoffeePerson } from './models/coffePerson'
import { TOUCH } from './TouchFooter' // import này cũng tự gắn thanh dưới đáy
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

/* ───────────── Khung kính xanh (hai tấm tường phía sau) ───────────── */
const { length: WALL_LEN, height: WALL_H } = THEME.wall
function Wall({ rotY, pos, w = WALL_LEN, children }: { rotY: number; pos: [number, number, number]; w?: number; children: React.ReactNode }) {
  const grid = useMemo(() => {
    const pts: THREE.Vector3[] = []
    const step = THEME.wall.gridStep
    for (let x = -w / 2; x <= w / 2 + 1e-3; x += step) pts.push(new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, WALL_H, 0))
    for (let y = 0; y <= WALL_H + 1e-3; y += step) pts.push(new THREE.Vector3(-w / 2, y, 0), new THREE.Vector3(w / 2, y, 0))
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [w])
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, WALL_H / 2, -0.005]}><planeGeometry args={[w, WALL_H]} /><meshBasicMaterial color={THEME.wall.glass} transparent opacity={THEME.wall.glassOpacity} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <lineSegments geometry={grid}><lineBasicMaterial color={THEME.wall.grid} transparent opacity={THEME.wall.gridOpacity} /></lineSegments>
      <Line points={[[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, WALL_H, 0], [-w / 2, WALL_H, 0], [-w / 2, 0, 0]]} color={THEME.accent} lineWidth={2} />
      {children}
    </group>
  )
}

/** Các đoạn chữ trên một tấm tường (cấu hình ở TEXT.walls) */
function WallTexts({ items }: { items: { text: string; top: number; size: number; lineHeight: number }[] }) {
  return (
    <>
      {items.map((t, i) => (
        <Text key={i} font={TEXT.font} position={[-WALL_LEN / 2 + 0.25, WALL_H - t.top, 0.01]} anchorX="left" anchorY="top"
          fontSize={t.size} maxWidth={WALL_LEN - 0.5} color={THEME.accent} lineHeight={t.lineHeight}>
          {t.text}
        </Text>
      ))}
    </>
  )
}

/* ───────────── Ảnh khi hover trên tường ───────────── */

/** Viền xanh phát sáng quanh ảnh: nhiều lớp từ ngoài vào trong */
function GlowFrame({ w, h }: { w: number; h: number }) {
  const { color, glow, opacity } = HOVER_IMAGE.border
  const pts = useMemo<[number, number, number][]>(() => [
    [-w / 2, -h / 2, 0.001], [w / 2, -h / 2, 0.001],
    [w / 2, h / 2, 0.001], [-w / 2, h / 2, 0.001], [-w / 2, -h / 2, 0.001],
  ], [w, h])
  const bright = useMemo(() => new THREE.Color(color).multiplyScalar(glow), [color, glow])
  const core = useMemo(() => new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5).multiplyScalar(glow), [color, glow])

  // lineWidth tính bằng pixel; lớp ngoài rộng và mờ, lớp trong mảnh và đậm
  const layers = [
    { width: 7, op: 0.05, c: bright },   // cũ 18
    { width: 4, op: 0.12, c: bright },   // cũ 11
    { width: 2.5, op: 0.3, c: bright },  // cũ 6
    { width: 1.2, op: 1, c: core },      // cũ 3
  ]
  return (
    <>
      {layers.map((l, i) => (
        <Line key={i} points={pts} color={l.c} lineWidth={l.width}
          transparent opacity={l.op * opacity} toneMapped={false} depthWrite={false} />
      ))}
    </>
  )
}

function WallImage({ url }: { url: string }) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null)
  useEffect(() => {
    let alive = true
    let created: THREE.CanvasTexture | null = null
    setTex(null)

    const img = new Image()
    img.onload = () => {
      if (!alive) return
      // thu nhỏ ảnh xuống rất bé, khi phóng lên sẽ tự nhòe mờ
      const frameRatio = HOVER_IMAGE.width / HOVER_IMAGE.height
      const w = HOVER_IMAGE.resolution
      const h = Math.max(1, Math.round(w / frameRatio))
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const ctx = c.getContext('2d')!
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.filter = `saturate(${HOVER_IMAGE.saturation})` // màu rực hơn

      // cắt giữa ảnh cho vừa tỉ lệ khung (không bị méo)
      const imgRatio = img.width / img.height
      let sx = 0, sy = 0, sw = img.width, sh = img.height
      if (imgRatio > frameRatio) {
        sw = img.height * frameRatio
        sx = (img.width - sw) / 2
      } else {
        sh = img.width / frameRatio
        sy = (img.height - sh) / 2
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h)

      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      t.magFilter = THREE.LinearFilter // phóng lên mượt = mờ
      t.minFilter = THREE.LinearFilter
      t.generateMipmaps = false
      created = t
      setTex(t)
    }
    img.onerror = () => setTex(null)
    img.src = url

    return () => { alive = false; created?.dispose() }
  }, [url])

  if (!tex) return null

  const w = HOVER_IMAGE.width
  const h = HOVER_IMAGE.height
  const gap = 0.7 // khoảng cách từ mép trên ảnh đến mép trên tường
  return (
    <group position={[0, WALL_H - gap - h / 2, -0.05]}>
      {HOVER_IMAGE.border.enabled && <GlowFrame w={w} h={h} />}
      <mesh renderOrder={-1}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} transparent opacity={HOVER_IMAGE.opacity} depthWrite={false} />
      </mesh>
    </group>
  )
}

function FitCamera() {
  const { camera, size } = useThree()
  useLayoutEffect(() => {
    camera.zoom = Math.min(size.width / CAMERA.fit.width, size.height / CAMERA.fit.height)
    camera.updateProjectionMatrix()
  }, [camera, size])
  return null
}

/* ───────────── Viền sáng bao ngoài đồ vật (stencil) ─────────────
 * Cần bật stencil: Canvas gl={{ stencil: true }} và <EffectComposer stencilBuffer depthBuffer>.
 * Cách làm: mặt nạ ghi stencil = 1 ở nơi vật hiện ra; sau đó vẽ nhiều bản sao màu sáng,
 * mỗi bản lệch vài pixel theo một hướng, chỉ vẽ ngoài vùng mặt nạ → ra viền bao ngoài.
 */
const GLOW_COLOR = '#ffd27a' // màu ánh sáng
const GLOW_POWER = 3 // > 1 để bloom toả sáng; càng lớn càng chói
/* Các lớp từ trong ra ngoài: px = độ toả (pixel), opacity = độ đậm */
const GLOW_RINGS = [{ px: 4, opacity: 0.9 }]
const GLOW_STEPS = 8 // số bản sao mỗi lớp; giảm xuống 8 nếu điện thoại bị giật

function makeOutline() {
  const mask = new THREE.MeshBasicMaterial({
    colorWrite: false, depthWrite: false, depthTest: false,
    stencilWrite: true, stencilRef: 1,
    stencilFunc: THREE.AlwaysStencilFunc,
    stencilFail: THREE.ReplaceStencilOp,
    stencilZFail: THREE.ReplaceStencilOp,
    stencilZPass: THREE.ReplaceStencilOp,
  })
  const hulls = GLOW_RINGS.flatMap((ring, level) => Array.from({ length: GLOW_STEPS }, (_, i) => {
    const uOff = { value: new THREE.Vector2() }
    const angle = (i / GLOW_STEPS) * Math.PI * 2
    const m = new THREE.MeshBasicMaterial({
      color: new THREE.Color(GLOW_COLOR).multiplyScalar(GLOW_POWER), toneMapped: false,
      transparent: true, opacity: 0,
      depthTest: false, depthWrite: false,
      // chỉ vẽ vào pixel còn trống rồi đánh dấu, để các bản sao không chồng đậm lên nhau
      stencilWrite: true, stencilRef: 0, stencilFunc: THREE.EqualStencilFunc,
      stencilZPass: THREE.IncrementStencilOp,
    })
    m.userData.off = [Math.cos(angle) * ring.px, Math.sin(angle) * ring.px]
    m.userData.order = 1001 + level // lớp trong vẽ trước
    m.userData.uOff = uOff
    m.userData.opacity = ring.opacity // độ đậm tối đa
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uOff = uOff
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'uniform vec2 uOff;\nvoid main() {')
        .replace('#include <project_vertex>', '#include <project_vertex>\n gl_Position.xy += uOff * gl_Position.w;')
    }
    m.customProgramCacheKey = () => 'outline-hull'
    return m
  }))
  return { mask, hulls }
}

/* ───────────── Vật hover được ───────────── */
type HoverId = ObjectId

/* Bọc một đồ vật.
 * Máy tính: di chuột thì hiện viền, bấm thì mở popup.
 * Điện thoại: chạm thì chỉ xem trước, mở bằng nút trên thanh dưới đáy.
 * `highlight` = hiện viền theo vòng tự chạy. */
function Interactive({ id, position, rotation, scale = 1, highlight = false, onSelect, onHover, children }: {
  id: HoverId; position: [number, number, number]; rotation?: [number, number, number]; scale?: number
  highlight?: boolean
  onSelect: (id: ObjectId) => void; onHover: (id: HoverId | null) => void
  children: React.ReactNode
}) {
  const ref = useRef<THREE.Group>(null!)
  const outlines = useRef<[THREE.Object3D, THREE.Object3D][]>([]) // [vật gốc, bản sao viền]
  const gl = useThree((st) => st.gl)
  const dom = gl.domElement
  const glow = useMemo(makeOutline, []) // mỗi vật có vật liệu riêng để mờ/rõ độc lập
  const level = useRef(0) // độ sáng hiện tại: 0 = tắt, 1 = sáng hết
  const [mounted, setMounted] = useState(false) // còn gắn quầng sáng hay không
  useEffect(() => { if (highlight) setMounted(true) }, [highlight])
  useEffect(() => () => { glow.mask.dispose(); glow.hulls.forEach((m) => m.dispose()) }, [glow])

  // Hiện viền: nhân bản mỗi mesh thành mặt nạ + các vỏ sáng, gỡ đi khi hết hover/highlight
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
    // hiện dần / tắt dần
    if (mounted) {
      level.current = THREE.MathUtils.clamp(level.current + (highlight ? dt / FADE_IN : -dt / FADE_OUT), 0, 1)
      const eased = THREE.MathUtils.smoothstep(level.current, 0, 1)
      glow.hulls.forEach((m) => { m.opacity = m.userData.opacity * eased })
      // if (!highlight && level.current === 0) setMounted(false)
    }
    // viền chạy theo khi lửa hoặc người chuyển động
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
    </group>
  )
}

/** Đặt một đồ vật theo cấu hình LAYOUT */
const Place = ({ p, children }: { p: Placement; children: React.ReactNode }) => (
  <group position={p.position} rotation={p.rotation} scale={p.scale}>{children}</group>
)

/* Quầng sáng tự chạy: chọn ngẫu nhiên một vật, sáng dần, tắt dần, nghỉ một nhịp rồi sang vật khác */
const GLOW_ITEMS: HoverId[] = ['painting', 'youtube', 'blog', 'lingo', 'coffee', 'fire']
const FADE_IN = 0.15   // giây
const FADE_OUT = 0.25  // giây
const STEP_MS = 1000    // cứ 0.5 giây nhảy sang vật khác
const ROUND_PAUSE_MS = 5000


export function Scene({ onSelect, onHover }: { onSelect: (id: ObjectId) => void; onHover: (id: ObjectId | null) => void }) {
  const L = LAYOUT, O = CAMERA.orbit, FX = EFFECTS, PX = POSTFX
  const [autoId, setAutoId] = useState<HoverId | null>(null)
  const lastId = useRef<HoverId | null>(null)
  const [hoverId, setHoverId] = useState<HoverId | null>(null)
  useEffect(() => {
    if (hoverId) { setAutoId(null); return } // đang hover: dừng tự chạy
    let timer: number
    let queue: HoverId[] = [] // các vật còn lại trong vòng này
    const newRound = () => {
      queue = [...GLOW_ITEMS].sort(() => Math.random() - 0.5) // xáo thứ tự
      show()
    }
    const show = () => {
      const next = queue.shift()
      if (!next) { // hết vòng: tắt, nghỉ rồi chạy lại
        setAutoId(null)
        timer = window.setTimeout(newRound, ROUND_PAUSE_MS)
        return
      }
      setAutoId(next)
      timer = window.setTimeout(show, STEP_MS)
    }
    newRound()
    return () => window.clearTimeout(timer)
  }, [hoverId])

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

  const lit = (id: HoverId) => (hoverId ? hoverId === id : autoId === id)
  const hoverTimer = useRef<number>()
  const interactive = {
    onSelect,
    onHover: (id: HoverId | null) => {
      window.clearTimeout(hoverTimer.current)
      if (id) {
        setHoverId(id)
      } else {
        // chỉ coi là hết hover nếu 150ms sau vẫn chưa trỏ vào vật nào
        hoverTimer.current = window.setTimeout(() => { setHoverId(null); onHover(null) }, 150)
      }
    },
  }
  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])
  const controls = useRef<OrbitControlsImpl>(null!)
  const dragging = useRef(false)
  useFrame((_, dt) => {
    const c = controls.current
    if (!c || dragging.current) return
    const target = (O.minAzimuthAngle + O.maxAzimuthAngle) / 2
    const a = c.getAzimuthalAngle()
    c.setAzimuthalAngle?.(THREE.MathUtils.damp(a, target, 1.5, dt))
    c.update()
  })
  const info = hoverId ? INFO[hoverId] : undefined
  const leftItems = info
    ? [
      { text: info.title, ...HOVER_TEXT.title },
      { text: info.wall, ...HOVER_TEXT.desc },
    ]
    : TEXT.walls.left
  const backItems = TOUCH
    ? [{ ...TEXT.walls.back[0], text: 'Tap an object to preview it, then press Open below.' }]
    : TEXT.walls.back
  const backImage = hoverId ? HOVER_IMAGES[hoverId] : undefined
  return (
    <>
      <color attach="background" args={[THEME.sceneBackground]} />
      <hemisphereLight args={[LIGHTS.hemisphere.sky, LIGHTS.hemisphere.ground, LIGHTS.hemisphere.intensity]} />
      <directionalLight position={LIGHTS.directional.position} intensity={LIGHTS.directional.intensity} color={LIGHTS.directional.color} />
      <group scale={V} position={[0, V / 2, 0]}>
        {/* chạm vào nền đất để bỏ chọn (điện thoại) */}
        <group onClick={() => { if (TOUCH) { setHoverId(null); onHover(null) } }}>
          <Voxels items={ground} />
        </group>
        <TinyFlowers items={flowers} />

        {/* Bếp lửa */}
        {/* đá, lòng hố, khói, tàn lửa: không bấm, không viền */}
        <group position={[0, FIRE.offsetY + 0.5 * FIRE.scale, 0]} scale={FIRE.scale}>
          <Voxels items={pit} />
          <group scale={FLAME_SCALE * 0.5}>
            <Embers count={FX.embers.count} />
          </group>
          <Smoke count={FX.smoke.count} origin={FX.smoke.origin} height={FX.smoke.height} />
        </group>

        {/* lửa, khung, ấm: bấm được */}
        <Interactive id="fire" highlight={lit('fire')}
          position={[0, FIRE.offsetY + 0.5 * FIRE.scale, 0]} scale={FIRE.scale} {...interactive}>
          <Voxels items={potFrame} />
          <group scale={FLAME_SCALE * 0.5}>
            <Flame count={FX.flame.count} />
          </group>
          {/* vùng bấm vô hình cho dễ trúng */}
          <mesh position={[0, 6, 0]} visible={false}>
            <cylinderGeometry args={[9, 9, 12, 12]} />
          </mesh>
        </Interactive>

        {/* Lều */}
        {L.tent.visible && (
          <Place p={L.tent}>
            <Voxels items={tent} />
            <Glow p={[0, 3, -6.3]} s={[4, 5, 0.3]} />
            <pointLight position={[0, 4, 3]} color="#ffb060" intensity={1.0} decay={2} />
          </Place>
        )}
        {/* Người uống cà phê bên đống lửa → About Me */}
        {L.coffee.visible && (
          <Interactive id="coffee" highlight={lit('coffee')}
            position={L.coffee.position} rotation={L.coffee.rotation} scale={L.coffee.scale} {...interactive}>
            <CoffeePerson />
          </Interactive>
        )}
        {/* Đèn lồng */}
        {L.lamp.visible && <Place p={L.lamp}><Lamp /></Place>}

        {/* ── Đồ vật bấm được ── */}
        {/* giá vẽ + bức tranh → painting */}
        {L.easel.visible && (
          <Interactive id="painting" highlight={lit('painting')}
            position={L.easel.position} rotation={L.easel.rotation} scale={L.easel.scale} {...interactive}>
            <Voxels items={easel} />
          </Interactive>
        )}
        {/* gốc cây tròn + laptop → Lingo */}
        <Interactive id="lingo" highlight={lit('lingo')} {...L.blog} {...interactive}>
          <Voxels items={stump} />
          <group position={[0, 6, 0.5]}><Laptop /></group>
        </Interactive>

        {/* cặp sách → Blog */}
        <Interactive id="blog" highlight={lit('blog')} {...L.lingo} {...interactive}>
          <Voxels items={backpack} />
        </Interactive>

        {/* máy ảnh trên chân máy → YouTube */}
        <Interactive id="youtube" highlight={lit('youtube')} {...L.youtube} {...interactive}>
          <CameraOnTripod />
        </Interactive>


        {L.maple.visible && (
          <group position={L.maple.position}><Voxels items={maple} /></group>
        )}
      </group>

      <Aurora y={TOUCH ? AURORA.y.touch : AURORA.y.desktop} />
      <ShootingStars count={2} minGap={8} maxGap={20} duration={1.5} length={10} />

      <Wall pos={L.wallBack.position} rotY={L.wallBack.rotationY}>
        {backImage ? <WallImage url={backImage} /> : <WallTexts items={backItems} />}
      </Wall>
      <Wall pos={L.wallLeft.position} rotY={L.wallLeft.rotationY}>
        <WallTexts items={leftItems} />
      </Wall>
      <FitCamera />

      <OrbitControls ref={controls} target={O.target} enablePan={false} enableZoom={false}
        enableDamping dampingFactor={0.06} rotateSpeed={0.5}
        minPolarAngle={O.minPolarAngle} maxPolarAngle={O.maxPolarAngle}
        minAzimuthAngle={O.minAzimuthAngle} maxAzimuthAngle={O.maxAzimuthAngle}
        onStart={() => { dragging.current = true }}
        onEnd={() => { dragging.current = false }}
      />
      <EffectComposer multisampling={0} stencilBuffer depthBuffer>
        <N8AO aoRadius={PX.ao.aoRadius} intensity={PX.ao.intensity} distanceFalloff={PX.ao.distanceFalloff} />
        <Bloom luminanceThreshold={PX.bloom.luminanceThreshold} luminanceSmoothing={PX.bloom.luminanceSmoothing} intensity={PX.bloom.intensity} mipmapBlur />
        <HueSaturation saturation={PX.saturation} />
        <BrightnessContrast contrast={PX.contrast} />
        <SMAA />
        <Vignette offset={PX.vignette.offset} darkness={PX.vignette.darkness} />
      </EffectComposer>
    </>
  )
}