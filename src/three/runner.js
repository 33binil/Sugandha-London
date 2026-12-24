import * as THREE from 'three'
import { createBackdrop } from './backdrop.js'
import { studio } from './studio.js'

const { clamp, lerp } = THREE.MathUtils
const WIDE = '(min-width: 768px) and (min-aspect-ratio: 11/10)'
const DESK = '(min-width: 1200px) and (min-aspect-ratio: 11/10)'
export const FOV = 26

// Everything a scroll-driven scene shares: renderer, reflections, scroll position, pointer and clock.
export function createRunner(canvas) {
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

  const view = { w: 1, h: 1, narrow: false, desk: false }
  const sections = [...document.querySelectorAll('[data-scene]')]
  let stops = []

  function resize() {
    view.w = canvas.clientWidth || 1
    view.h = canvas.clientHeight || 1
    view.narrow = !matchMedia(WIDE).matches
    view.desk = matchMedia(DESK).matches
    renderer.setPixelRatio(Math.min(devicePixelRatio, view.narrow ? 1.75 : 2))
    renderer.setSize(view.w, view.h, false)
    camera.aspect = view.w / view.h
    camera.updateProjectionMatrix()
    stops = sections.map((el) => {
      const top = el.getBoundingClientRect().top + scrollY
      return { top, end: Math.max(top, top + el.offsetHeight - innerHeight) }
    })
  }

  // 0 = first section, 1 = second, and so on. Fractions happen while one section hands over to the next.
  function sceneAt(y) {
    for (let i = 0; i < stops.length; i++) {
      if (y <= stops[i].end || i === stops.length - 1) return i
      const next = stops[i + 1]
      if (y < next.top) return i + (y - stops[i].end) / (next.top - stops[i].end)
    }
    return 0
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  const onPointer = (e) => {
    if (e.pointerType !== 'mouse') return
    pointer.tx = (e.clientX / innerWidth) * 2 - 1
    pointer.ty = (e.clientY / innerHeight) * 2 - 1
  }
  let observer

  return {
    calm, renderer, scene, camera, view, pointer, backdrop: backdrop.uniforms,

    // draw(at, time, intro, dt) is called for every frame. `intro` runs from 0 to 1 once.
    start(draw, { introDelay, introLength }) {
      resize()
      observer = new ResizeObserver(resize)
      observer.observe(canvas)
      observer.observe(document.body)
      if (!calm) addEventListener('pointermove', onPointer, { passive: true })

      let at = sceneAt(scrollY)
      let time = 0
      let before = performance.now()
      // performance.now() counts from page load, so a slow download does not add to the wait.
      const introStart = Math.max(performance.now() / 1000, introDelay)

      renderer.setAnimationLoop((now) => {
        const dt = clamp((now - before) / 1000, 0, 0.1)
        before = now
        time += dt
        const target = sceneAt(scrollY)
        // Follows gently, and tightens up when the page moves fast so the bottle keeps pace.
        const follow = 7 + 14 * clamp(Math.abs(target - at) - 0.2, 0, 0.4)
        at = calm ? Math.round(target) : lerp(at, target, 1 - Math.exp(-dt * follow))
        if (Math.abs(at - target) < 0.0005) at = target
        pointer.x = lerp(pointer.x, pointer.tx, 1 - Math.exp(-dt * 4))
        pointer.y = lerp(pointer.y, pointer.ty, 1 - Math.exp(-dt * 4))
        draw(at, time, calm ? 1 : clamp((now / 1000 - introStart) / introLength, 0, 1), dt)
        renderer.render(scene, camera)
      })

      // Development only: lets a test freeze the loop and draw one exact frame.
      if (import.meta.env.DEV) {
        window.__stage = {
          freeze: () => renderer.setAnimationLoop(null),
          draw: (at, t = 3, intro = 1, dt = 0) => { resize(); draw(at, t, intro, dt); renderer.render(scene, camera) },
        }
      }
    },

    dispose() {
      renderer.setAnimationLoop(null)
      observer?.disconnect()
      removeEventListener('pointermove', onPointer)
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      env.dispose()
      renderer.dispose()
    },
  }
}
