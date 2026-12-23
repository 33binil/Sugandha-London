import * as THREE from 'three'
import { PERFUMES } from '../data/site.js'
import { createBackdrop } from './backdrop.js'
import { createBottle, disposeBottles, labelTexture } from './bottle.js'

const { clamp, lerp, smootherstep, degToRad } = THREE.MathUtils
const FOV = 26
const INTRO_DELAY = 1.5 // lets the logo finish drawing
const INTRO_LENGTH = 2.8
const WIDE = '(min-width: 768px) and (min-aspect-ratio: 11/10)'
const TURN = Math.PI * 2

// Distance between bottles in the line-up, as a share of the screen width.
// Matches the three-column grid in Collection.jsx (93vw / 3 and 66vw / 3).
const COLUMN = { narrow: 0.31, wide: 0.22 }

// Studio for the reflections: two window panels, a strip on the right, a dim table below.
function studio(renderer) {
  const room = new THREE.Scene()
  const panel = (w, h, color, power, az, el, dist = 6) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    const a = degToRad(az), e = degToRad(el)
    m.position.set(Math.sin(a) * Math.cos(e) * dist, Math.sin(e) * dist, Math.cos(a) * Math.cos(e) * dist)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  panel(2.6, 5.4, '#fff4e4', 7, -72, 24)
  panel(1.5, 4.4, '#ffffff', 5, -40, 28)
  panel(1.1, 4.6, '#ffe9cf', 5, 98, 18)
  panel(5, 1.2, '#ffffff', 2.2, 10, 78)
  panel(2.2, 6, '#ffd9a8', 6, -140, 10)
  panel(2.2, 6, '#ffd9a8', 4, 142, 10)
  panel(9, 9, '#8f8375', 0.22, 0, -80, 4)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(room, 0, 0.1, 50, { size: 512 })
  pmrem.dispose()
  room.traverse((o) => {
    o.geometry?.dispose()
    o.material?.dispose()
  })
  return target
}

export async function createStage(canvas, isCancelled) {
  // Label textures are drawn with the web font, so it has to be ready first.
  await document.fonts.load('60px Bellefair', 'AMRVEDNY')
  if (isCancelled()) return null

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.setClearColor(0x000000, 1)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  const env = studio(renderer)
  scene.environment = env.texture

  const backdrop = createBackdrop()
  scene.add(backdrop.mesh)

  const textures = PERFUMES.map((p) => labelTexture(p.name))
  const glows = PERFUMES.map((p) => new THREE.Color(p.glow))
  const neutral = new THREE.Color('#d9b36c')
  textures.forEach((t) => renderer.initTexture(t))

  // The last bottle in the list is the one that carries the whole scroll story.
  const last = PERFUMES.length - 1
  const bottles = PERFUMES.map((_, i) => createBottle(textures[i]))
  bottles.forEach((b) => scene.add(b.root))
  const lead = bottles[last]

  const view = { w: 1, h: 1, narrow: false }
  const sections = [...document.querySelectorAll('[data-scene]')]
  let stops = []

  function resize() {
    view.w = canvas.clientWidth || 1
    view.h = canvas.clientHeight || 1
    view.narrow = !matchMedia(WIDE).matches
    renderer.setPixelRatio(Math.min(devicePixelRatio, view.narrow ? 1.75 : 2))
    renderer.setSize(view.w, view.h, false)
    camera.aspect = view.w / view.h
    camera.updateProjectionMatrix()
    stops = sections.map((el) => {
      const top = el.getBoundingClientRect().top + scrollY
      return { top, end: top + el.offsetHeight - innerHeight }
    })
  }

  // 0 = hero, 1..n = perfumes, n + 1 = line-up. Fractions happen while one section hands over to the next.
  function sceneAt(y) {
    for (let i = 0; i < stops.length; i++) {
      if (y <= stops[i].end || i === stops.length - 1) return i
      const next = stops[i + 1]
      if (y < next.top) return i + (y - stops[i].end) / (next.top - stops[i].end)
    }
    return 0
  }

  const colour = new THREE.Color()
  const colours = [neutral, ...glows, neutral]
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

  function render(at, time, intro) {
    const lineup = smootherstep(at, last + 1, last + 2)
    const i = clamp(Math.floor(at), 0, colours.length - 1)
    const f = smootherstep(at - i, 0, 1)
    colour.copy(colours[i]).lerp(colours[Math.min(i + 1, colours.length - 1)], f)

    const lit = smootherstep(intro, 0, 1)

    // One full turn per hand-over. The label is swapped while it faces away.
    const turns = calm ? 0 : Math.min(i + f, last + 1)
    const idle = calm ? 0 : Math.sin(time * 0.35) * 0.16
    const spin = turns * TURN + (idle + pointer.x * 0.28) * (1 - lineup) + (1 - lit) * -0.9
    lead.spin(spin)
    lead.setLabel(textures[clamp(Math.floor(at + 0.5) - 1, 0, last)])

    // Framing
    const tan = Math.tan(degToRad(FOV / 2))
    const share = view.narrow ? COLUMN.narrow : COLUMN.wide
    const soloDist = view.narrow ? Math.max(13.4, 2.5 / (tan * camera.aspect)) : 11.9
    const push = smootherstep(at, 0, 1) * (view.narrow ? 0 : 0.3)
    const lineDist = Math.max(view.narrow ? 13 : 16.2, 2.35 / (2 * tan * camera.aspect * share))
    const dist = lerp(soloDist - push + (1 - lit) * 1.2, lineDist, lineup)
    const visibleH = 2 * tan * dist
    // Share of the screen height at which the bottle's middle sits.
    const heroMid = view.narrow ? 0.45 : 0.485
    const chapterMid = view.narrow ? 0.61 : 0.485
    const lineMid = view.narrow ? 0.52 : 0.515
    const mid = lerp(lerp(heroMid, chapterMid, smootherstep(at, 0, 1)), lineMid, lineup)
    const lookY = 1.62 + (0.5 - mid) * visibleH
    camera.position.set(0, lookY + 0.9 - pointer.y * 0.25, dist)
    camera.lookAt(0, lookY, 0)

    const gap = 2 * tan * dist * camera.aspect * share
    bottles.forEach((b, n) => {
      const slot = (n - last / 2) * gap
      if (b === lead) {
        b.root.position.x = slot * lineup
        b.setLight(colour.clone().lerp(glows[n], lineup), lit, lerp(0.24, 0.1, lineup))
        return
      }
      const arrive = smootherstep(at, last + 1.15 + (last - n) * 0.08, last + 1.9 + (last - n) * 0.05)
      b.root.visible = arrive > 0.001
      b.root.position.x = slot - (1 - arrive) * gap * 1.6
      b.spin((1 - arrive) * -1.8)
      b.setLight(glows[n], arrive, 0.1)
    })

    // The key light swings round the cap as it comes up, and leans with the pointer.
    scene.environmentIntensity = lit * 1.05
    scene.environmentRotation.y = (1 - lit) * 2.3 + pointer.x * 0.22

    const u = backdrop.uniforms
    u.uTint.value.copy(colour)
    u.uAmount.value = smootherstep(intro, 0.35, 1) * (view.narrow ? 0.62 : 0.85)
    u.uTime.value = calm ? 0 : time
    u.uAspect.value = camera.aspect
    u.uHorizon.value = clamp(mid - 1.35 / visibleH, 0.12, 0.6)
    u.uCentre.value = mid + 0.04
    u.uSpread.value = lerp(1, view.narrow ? 0.9 : 1.9, lineup)

    renderer.render(scene, camera)
  }

  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  observer.observe(document.body)

  const onPointer = (e) => {
    if (e.pointerType !== 'mouse') return
    pointer.tx = (e.clientX / innerWidth) * 2 - 1
    pointer.ty = (e.clientY / innerHeight) * 2 - 1
  }
  if (!calm) addEventListener('pointermove', onPointer, { passive: true })

  let at = sceneAt(scrollY)
  let time = 0
  let before = performance.now()
  // performance.now() counts from page load, so a slow download does not add to the wait.
  const introStart = Math.max(performance.now() / 1000, INTRO_DELAY)

  function loop(now) {
    const dt = Math.min((now - before) / 1000, 0.1)
    before = now
    time += dt
    const target = sceneAt(scrollY)
    // Follows gently, and tightens up when the page moves fast so the bottle keeps pace.
    const follow = 7 + 14 * clamp(Math.abs(target - at) - 0.2, 0, 0.4)
    at = calm ? Math.round(target) : lerp(at, target, 1 - Math.exp(-dt * follow))
    if (Math.abs(at - target) < 0.0005) at = target
    pointer.x = lerp(pointer.x, pointer.tx, 1 - Math.exp(-dt * 4))
    pointer.y = lerp(pointer.y, pointer.ty, 1 - Math.exp(-dt * 4))
    render(at, time, calm ? 1 : clamp((now / 1000 - introStart) / INTRO_LENGTH, 0, 1))
  }
  renderer.setAnimationLoop(loop)

  // Development only: lets a test freeze the loop and draw one exact frame.
  if (import.meta.env.DEV) {
    window.__stage = {
      freeze: () => renderer.setAnimationLoop(null),
      draw: (y, t = 3, intro = 1) => { resize(); render(sceneAt(y), t, intro) },
    }
  }

  return {
    dispose() {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      removeEventListener('pointermove', onPointer)
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      disposeBottles()
      textures.forEach((t) => t.dispose())
      env.dispose()
      renderer.dispose()
    },
  }
}
