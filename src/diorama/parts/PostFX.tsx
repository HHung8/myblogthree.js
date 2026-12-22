import { Bloom, BrightnessContrast, EffectComposer, HueSaturation, N8AO, SMAA, Vignette } from '@react-three/postprocessing'
import { POSTFX as PX } from '../config'

export function PostFX() {
  return (
    <EffectComposer multisampling={0} stencilBuffer depthBuffer>
      <N8AO aoRadius={PX.ao.aoRadius} intensity={PX.ao.intensity} distanceFalloff={PX.ao.distanceFalloff} />
      <Bloom luminanceThreshold={PX.bloom.luminanceThreshold} luminanceSmoothing={PX.bloom.luminanceSmoothing} intensity={PX.bloom.intensity} mipmapBlur />
      <HueSaturation saturation={PX.saturation} />
      <BrightnessContrast contrast={PX.contrast} />
      <SMAA />
      <Vignette offset={PX.vignette.offset} darkness={PX.vignette.darkness} />
    </EffectComposer>
  )
}
