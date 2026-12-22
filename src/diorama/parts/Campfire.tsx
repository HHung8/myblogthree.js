import { EFFECTS as FX, FIRE } from '../config'
import { Embers, Flame, Smoke } from '../effects'
import { pit, potFrame, FLAME_SCALE } from '../models/terrain'
import { Voxels } from '../voxel'
import { Interactive, type GroupProps } from './Interactive'

export function Campfire({ lit, interactive }: GroupProps) {
  const position: [number, number, number] = [0, FIRE.offsetY + 0.5 * FIRE.scale, 0]
  return (
    <>
      {/* đá, lòng hố, khói, tàn lửa: không bấm */}
      <group position={position} scale={FIRE.scale}>
        <Voxels items={pit} />
        <group scale={FLAME_SCALE * 0.5}><Embers count={FX.embers.count} /></group>
        <Smoke count={FX.smoke.count} origin={FX.smoke.origin} height={FX.smoke.height} />
      </group>

      {/* lửa, khung, ấm: bấm được */}
      <Interactive id="fire" highlight={lit('fire')} position={position} scale={FIRE.scale} {...interactive}>
        <Voxels items={potFrame} />
        <group scale={FLAME_SCALE * 0.5}><Flame count={FX.flame.count} /></group>
        {/* vùng bấm vô hình cho dễ trúng */}
        <mesh position={[0, 6, 0]} visible={false}>
          <cylinderGeometry args={[9, 9, 12, 12]} />
        </mesh>
      </Interactive>
    </>
  )
}
