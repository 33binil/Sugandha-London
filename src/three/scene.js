import * as THREE from 'three'
import { PERFUMES } from '../data/site.js'
import { createBottle, disposeBottles, labelTexture } from './bottle.js'
import { FOV, createRunner } from './runner.js'

const { clamp, lerp, smootherstep, degToRad } = THREE.MathUtils
const TURN = Math.PI * 2

// Home page: one bottle carries the hero and every perfume, then goes dark under the customised poster.
// The closing words after the poster have only the golden light behind them.
export async function createStage(canvas, isCancelled) {
  // Label textures are drawn with the web font, so it has to be ready first.
  await document.fonts.load('60px Bellefair', 'AMRVEDNY')
  if (isCancelled()) return null

  const runner = createRunner(canvas)
  const { calm, renderer, scene, camera, view, pointer, backdrop } = runner

  // The opening screen has a label of its own, without a perfume name.
  const textures = [labelTexture(), ...PERFUMES.map((p) => labelTexture(p.name))]
  textures.forEach((t) => renderer.initTexture(t))
  const neutral = new THREE.Color('#d9b36c')
  const colours = [neutral, ...PERFUMES.map((p) => new THREE.Color(p.glow)), neutral]
  const colour = new THREE.Color()
  const last = PERFUMES.length

  const bottle = createBottle(textures[0])
  scene.add(bottle.root)

  // 0 = hero, 1..n = perfumes, n + 1 = poster, n + 2 = closing words.
  function draw(at, time, intro) {
    const i = clamp(Math.floor(at), 0, colours.length - 1)
    const f = smootherstep(at - i, 0, 1)
    colour.copy(colours[i]).lerp(colours[Math.min(i + 1, colours.length - 1)], f)

    const opening = smootherstep(intro, 0, 1)
    const leaving = smootherstep(at, last, last + 0.8)
    const lit = opening * (1 - leaving)

    // One full turn per hand-over. The label is swapped while it faces away.
    const turns = calm ? 0 : Math.min(i + f, last)
    const idle = calm ? 0 : Math.sin(time * 0.35) * 0.16
    bottle.spin(turns * TURN + idle + pointer.x * 0.28 + (1 - opening) * -0.9)
    bottle.setLabel(textures[clamp(Math.floor(at + 0.5), 0, last)])
    bottle.setLight(colour, lit, 0.24)
    bottle.root.visible = leaving < 1

    // Framing
    const tan = Math.tan(degToRad(FOV / 2))
    const chapter = smootherstep(at, 0, 1)
    const soloDist = view.narrow ? Math.max(13.4, 2.5 / (tan * camera.aspect)) : 11.9
    // Upright tablets: stand back a little on the opening screen, so the cap clears the words above it.
    const room = view.narrow && camera.aspect > 0.6 ? 2.6 * (1 - chapter) : 0
    const dist = soloDist + room - chapter * (view.narrow ? 0 : 0.3) + (1 - opening) * 1.2
    const visibleH = 2 * tan * dist
    // Share of the screen height at which the bottle's middle sits.
    const mid = lerp(view.narrow ? 0.45 : 0.485, view.narrow ? 0.61 : 0.485, chapter)
    const lookY = 1.62 + (0.5 - mid) * visibleH
    camera.position.set(0, lookY + 0.9 - pointer.y * 0.25, dist)
    camera.lookAt(0, lookY, 0)

    // On desktop the opening picture slides to the right, clear of the words. Shifting the lens
    // rather than the bottle keeps the label square to the viewer. 1 is half the screen width.
    const slide = view.desk ? 0.46 * (1 - chapter) : 0
    camera.projectionMatrix.elements[8] = -slide

    // The key light swings round the cap as it comes up, and leans with the pointer.
    scene.environmentIntensity = lit * 1.05
    scene.environmentRotation.y = (1 - opening) * 2.3 + pointer.x * 0.22

    backdrop.uTint.value.copy(colour)
    backdrop.uAmount.value = smootherstep(intro, 0.35, 1) * (view.narrow ? 0.62 : 0.85)
      * Math.max(1 - leaving, smootherstep(at, last + 1.1, last + 2))
    backdrop.uTime.value = calm ? 0 : time
    backdrop.uAspect.value = camera.aspect
    backdrop.uHorizon.value = clamp(mid - 1.35 / visibleH, 0.12, 0.6)
    backdrop.uCentre.value = mid + 0.04
    backdrop.uSlide.value = (slide / 2) * camera.aspect
  }

  // The delay lets the logo finish drawing.
  runner.start(draw, { introDelay: 1.5, introLength: 2.8 })

  return {
    dispose() {
      runner.dispose()
      disposeBottles()
      textures.forEach((t) => t.dispose())
    },
  }
}
