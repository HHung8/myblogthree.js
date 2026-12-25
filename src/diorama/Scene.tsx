import { AURORA, LAYOUT, LIGHTS, THEME } from './config'
import { ShootingStars, Aurora } from './effects'
import { ground, flowers } from './models/terrain'
import type { ObjectId } from './types'
import { TinyFlowers, V, Voxels } from './voxel'
import { TOUCH } from './TouchFooter' // import này cũng tự gắn thanh dưới đáy
import { Campfire } from './parts/Campfire'
import { CameraRig } from './parts/CameraRig'
import { PostFX } from './parts/PostFX'
import { SceneObjects } from './parts/SceneObjects'
import { Walls } from './parts/Walls'
import { useAutoGlow } from './parts/useAutoGlow'
import { useHover } from './parts/useHover'

const GAME_URL = 'https://gamewithhung.vercel.app/'

/* Scene chỉ làm nhiệm vụ ghép các phần lại với nhau */
export function Scene({ onSelect, onHover }: { onSelect: (id: ObjectId) => void; onHover: (id: ObjectId | null) => void }) {
  // máy game: vào thẳng trang, các đồ vật khác vẫn mở popup
  const handleSelect = (id: ObjectId) => {
    if (id === 'console') window.location.assign(GAME_URL)
    else onSelect(id)
  }

  const { hoverId, hover, clear } = useHover(handleSelect, onHover)
  const autoId = useAutoGlow(hoverId)

  const lit = (id: ObjectId) => (hoverId ? hoverId === id : autoId === id)
  const interactive = { onSelect: handleSelect, onHover: hover, hoverId }

  return (
    <>
      <color attach="background" args={[THEME.sceneBackground]} />
      <hemisphereLight args={[LIGHTS.hemisphere.sky, LIGHTS.hemisphere.ground, LIGHTS.hemisphere.intensity]} />
      <directionalLight position={LIGHTS.directional.position} intensity={LIGHTS.directional.intensity} color={LIGHTS.directional.color} />

      <group scale={V} position={[0, V / 2, 0]}>
        {/* chạm vào nền đất để bỏ chọn (điện thoại) */}
        <group onClick={() => { if (TOUCH) clear() }}>
          <Voxels items={ground} />
        </group>
        <TinyFlowers items={flowers} />
        <Campfire lit={lit} interactive={interactive} />
        <SceneObjects lit={lit} interactive={interactive} />
      </group>

      <Aurora y={TOUCH ? AURORA.y.touch : AURORA.y.desktop} />
      <ShootingStars count={2} minGap={8} maxGap={20} duration={1.5} length={10} />
      <Walls hoverId={hoverId} layout={LAYOUT} />
      <CameraRig />
      <PostFX />
    </>
  )
}