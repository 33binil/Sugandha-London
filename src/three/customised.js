import * as THREE from 'three'
import { createGiftSet } from './giftset.js'
import { FOV, createRunner } from './runner.js'

const { clamp, lerp, smoothstep, smootherstep, degToRad } = THREE.MathUtils
const TAN = Math.tan(degToRad(FOV / 2))

// Perfume colours shown while the bottle is close up. It starts and ends on amber.
const LIQUIDS = ['#e07608', '#e0a21e', '#cf2f4c', '#e07608'].map((c) => new THREE.Color(c))
const HOLD = 1.1 // seconds on each colour
const BLEND = 1.2 // seconds from one to the next

// Framing per scene. h: world height that fits the screen, w: world width that must fit,
// y: height of the subject's middle, mid: where that sits on the screen, from the bottom.
const SHOTS = {
  wide: [
    { h: 11.4, w: 0, y: 3.65, mid: 0.47 },
    { h: 9.8, w: 0, y: 3.1, mid: 0.49 },
    { h: 6.7, w: 0, y: 3.75, mid: 0.47 },
    { h: 13.4, w: 19.5, y: 4.2, mid: 0.52 },
  ],
  narrow: [
    { h: 13.4, w: 5, y: 3.65, mid: 0.43 },
    { h: 11.6, w: 4.6, y: 3.1, mid: 0.56 },
    { h: 9.8, w: 4.2, y: 3.4, mid: 0.59 },
    { h: 19, w: 9, y: 4, mid: 0.5 },
  ],
}

// Where the tube box and the bag stand in the last scene.
const PLACES = {
  wide: { tube: [-6, -2.6], bag: [6.9, -3.8] },
  narrow: { tube: [-2.6, -3.4], bag: [3.1, -5.6] },
}

// Dark polished table with a pool of perfume-coloured light round the stand.
function createFloor() {
  const uniforms = { uPool: { value: new THREE.Color() } }
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      varying vec2 vP;
      uniform vec3 uPool;
      void main() {
        float fade = 1.0 - smoothstep(4.0, 12.0, -vP.y);
        float cover = mix(0.74, 0.97, smoothstep(1.5, 8.0, vP.y)) * fade;
        vec2 q = (vP - vec2(0.5, 1.5)) / vec2(2.6, 2.9);
        gl_FragColor = vec4(uPool * exp(-dot(q, q)) / max(cover, 0.01), cover);
      }`,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), material)
  mesh.rotation.x = -Math.PI / 2
  mesh.renderOrder = 4
  return { mesh, uniforms }
}

// Customised page: closed box, the bottle revealed, its colours, then the full set.
export async function createCustomisedStage(canvas, isCancelled) {
  if (isCancelled()) return null
  const runner = createRunner(canvas)
  const { calm, scene, camera, view, pointer, backdrop } = runner
  const set = createGiftSet()
  const floor = createFloor()
  scene.add(set.root, set.mirrored, floor.mesh)

  const tint = new THREE.Color()
  const gold = new THREE.Color('#d9a04e')
  const perfume = new THREE.Color()
  let clock = 0

  function draw(at, time, intro, dt) {
    const kind = view.narrow ? 'narrow' : 'wide'
    const i = clamp(Math.floor(at), 0, 3)
    const f = smootherstep(at - i, 0, 1)
    const lit = smootherstep(intro, 0, 1)
    const reveal = smootherstep(at, 0.35, 1)
    const together = smootherstep(at, 2.1, 3)

    // The colours play once each time the visitor arrives at the close-up.
    const close = 1 - clamp(Math.abs(at - 2) * 1.6, 0, 1)
    clock = close > 0 && !calm ? clock + (close > 0.9 ? dt : 0) : 0
    const part = Math.min(clock / (HOLD + BLEND), LIQUIDS.length - 1.001)
    const n = Math.floor(part)
    const blend = smoothstep((part - n) * (HOLD + BLEND), HOLD, HOLD + BLEND)
    perfume.copy(LIQUIDS[n]).lerp(LIQUIDS[n + 1], blend)
    perfume.lerp(LIQUIDS[0], 1 - close)

    // The lid rises out of the picture while the bottle turns once behind it.
    const lift = smootherstep(at, 0, 0.92)
    set.lid.position.y = lift * 11
    set.lid.visible = lift < 0.999
    const sway = calm ? 0 : Math.sin(time * 0.4) * 0.1
    set.bottle.rotation.y = (calm ? 0 : (smootherstep(at, 0.2, 1.05) - 1) * Math.PI * 2) + sway + pointer.x * 0.25

    const place = PLACES[kind]
    set.tube.visible = set.bag.visible = together > 0.001
    set.tube.position.set(place.tube[0] - (1 - together) * 7, 0, place.tube[1])
    set.bag.position.set(place.bag[0] + (1 - together) * 8, 0, place.bag[1])
    set.bag.rotation.y = -0.32 - (1 - together) * 0.6
    set.sync()

    // Framing
    const a = SHOTS[kind][i], b = SHOTS[kind][Math.min(i + 1, 3)]
    const mix = (key) => lerp(a[key], b[key], f)
    const visibleH = Math.max(mix('h'), mix('w') / camera.aspect) * (1 + (1 - lit) * 0.08)
    const dist = visibleH / (2 * TAN)
    const lookY = mix('y') + (0.5 - mix('mid')) * visibleH
    camera.position.set(pointer.x * 0.5, lookY + dist * 0.085 - pointer.y * 0.3, dist)
    camera.lookAt(0, lookY, 0)

    // In the first scene the light travels slowly round the closed box.
    const closed = 1 - smootherstep(at, 0, 0.8)
    scene.environmentIntensity = lit * 1.05
    scene.environmentRotation.y = (1 - lit) * 2.3 + pointer.x * 0.2 + (calm ? 0 : Math.sin(time * 0.45) * 0.55 * closed)
    set.setLight(lit, perfume, lit * lerp(0.15, 1, reveal))
    floor.uniforms.uPool.value.copy(perfume).multiplyScalar(0.1 * lit * reveal)

    tint.copy(gold).lerp(perfume, close * 0.6)
    backdrop.uTint.value.copy(tint)
    backdrop.uAmount.value = lit * (view.narrow ? 0.7 : 0.95)
    backdrop.uTime.value = calm ? 0 : time
    backdrop.uAspect.value = camera.aspect
    backdrop.uHorizon.value = clamp(mix('mid') - (mix('y') - 0.6) / visibleH, 0.05, 0.6)
    backdrop.uCentre.value = mix('mid') + 0.05
    backdrop.uSpread.value = lerp(1.1, view.narrow ? 1 : 1.9, together)
  }

  runner.start(draw, { introDelay: 0.2, introLength: 2 })

  return {
    dispose() {
      runner.dispose()
      set.dispose()
    },
  }
}
