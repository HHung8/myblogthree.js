import * as THREE from 'three'

/* ───────────── Viền sáng bao ngoài đồ vật (stencil) ─────────────
 * Cần bật stencil: Canvas gl={{ stencil: true }} và <EffectComposer stencilBuffer depthBuffer>.
 */
const GLOW_COLOR = '#ffd27a'
const GLOW_POWER = 3 // > 1 để bloom toả sáng
const GLOW_RINGS = [{ px: 4, opacity: 0.9 }] // px = độ toả, opacity = độ đậm
const GLOW_STEPS = 8 // số bản sao mỗi lớp

export function makeOutline() {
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
    m.userData.opacity = ring.opacity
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
