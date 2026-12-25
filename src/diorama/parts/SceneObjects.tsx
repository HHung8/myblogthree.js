import type { ReactNode } from 'react'
import { LAYOUT as L, type Placement } from '../config'
import { backpack } from '../models/backpack'
import { CameraOnTripod } from '../models/camera'
import { CoffeePerson } from '../models/coffePerson'
import { easel } from '../models/easel'
import { Lamp } from '../models/lamp'
import { Laptop } from '../models/laptop'
import { stump } from '../models/stump'
import { tent } from '../models/tent'
import { GameConsole } from './GameConsole'
import { BodhiTree } from '../models/bodhiTree'
import { Glow, Voxels } from '../voxel'
import { Interactive, type GroupProps } from './Interactive'

/** Đặt một đồ vật theo cấu hình LAYOUT */
const Place = ({ p, children }: { p: Placement; children: ReactNode }) => (
  <group position={p.position} rotation={p.rotation} scale={p.scale}>{children}</group>
)

export function SceneObjects({ lit, interactive }: GroupProps) {
  return (
    <>
      {/* ── Trang trí ── */}
      {L.tent.visible && (
        <Place p={L.tent}>
          <Voxels items={tent} />
          <Glow p={[0, 3, -6.3]} s={[4, 5, 0.3]} />
          <pointLight position={[0, 4, 3]} color="#ffb060" intensity={1.0} decay={2} />
        </Place>
      )}
      {L.lamp.visible && <Place p={L.lamp}><Lamp /></Place>}
      {L.maple.visible && <group position={L.maple.position} scale={0.6}><BodhiTree /></group>}

      {/* ── Đồ vật bấm được ── */}
      {L.coffee.visible && (
        <Interactive id="coffee" highlight={lit('coffee')}
          position={L.coffee.position} rotation={L.coffee.rotation} scale={L.coffee.scale} {...interactive}>
          <CoffeePerson />
        </Interactive>
      )}
      {L.easel.visible && (
        <Interactive id="painting" highlight={lit('painting')}
          position={L.easel.position} rotation={L.easel.rotation} scale={L.easel.scale} {...interactive}>
          <Voxels items={easel} />
        </Interactive>
      )}
      {/* gốc cây + laptop: id 'lingo' dùng vị trí L.blog */}
      <Interactive id="lingo" highlight={lit('lingo')} {...L.blog} {...interactive}>
        <Voxels items={stump} />
        <group position={[0, 6, 0.5]}><Laptop /></group>
      </Interactive>
      {/* cặp sách: id 'blog' dùng vị trí L.lingo */}
      <Interactive id="blog" highlight={lit('blog')} {...L.lingo} {...interactive}>
        <Voxels items={backpack} />
      </Interactive>
      <Interactive id="youtube" highlight={lit('youtube')} {...L.youtube} {...interactive}>
        <CameraOnTripod />
      </Interactive>
      <GameConsole lit={lit} interactive={interactive} />
    </>
  )
}