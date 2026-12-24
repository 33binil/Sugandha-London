import * as THREE from 'three'
import { MARK, WORD } from '../data/logo.js'
import { withEdgeLight } from './bottle.js'

// The customised set: amber bottle, tube box and bag. Proportions are measured from the client's
// photographs (IMG_2852 to IMG_2854), with the radius of the tube box at 1.64 units.
const TUBE_R = 1.64
const TUBE_H = 7.3
const BASE_H = 1.2
const RING_TOP = 2.1
const BAND_TOP = 1.56 // the lid stops here, leaving a gold band showing
const BOTTLE_Y = 1.9
const GOLD = '#d8a354'

const v2 = (x, y) => new THREE.Vector2(x, y)
function lathe(points, segments = 96) {
  const g = new THREE.LatheGeometry(points.map(([x, y]) => v2(x, y)), segments)
  // Lay the paper grain on by height, so it is not stretched between far-apart points.
  const { position, uv } = g.attributes
  for (let i = 0; i < uv.count; i++) uv.setY(i, position.getY(i) / (2 * Math.PI * TUBE_R))
  return g
}

// Rounded corner for a lathe outline: centre, radius, start and end angle in degrees.
const arc = (cx, cy, r, from, to, n = 8) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = THREE.MathUtils.degToRad(from + ((to - from) * i) / n)
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  })

// White logo on black, used as an alpha map so the print itself can be metal.
function logoTexture() {
  const c = document.createElement('canvas')
  c.width = 1280
  c.height = 800
  const x = c.getContext('2d')
  x.fillStyle = '#000'
  x.fillRect(0, 0, c.width, c.height)
  x.fillStyle = '#fff'
  const drawPath = ({ d, w }, width, top) => {
    x.save()
    x.translate((c.width - width) / 2, top)
    x.scale(width / w, width / w)
    x.fill(new Path2D(d), 'evenodd')
    x.restore()
  }
  drawPath(MARK, 570, 8)
  drawPath(WORD, 1270, 512)
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 8
  return t
}

// Fine creased grain of the black paper.
function grainTexture() {
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const x = c.getContext('2d')
  const img = x.createImageData(size, size)
  // Tiling value noise, so the grain has no seam round the tube.
  const lattice = (n) => Float32Array.from({ length: n * n }, () => Math.random())
  const layers = [[10, 0.6], [22, 0.3], [64, 0.1]].map(([n, k]) => ({ n, k, v: lattice(n) }))
  const smooth = (t) => t * t * (3 - 2 * t)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let sum = 0
      for (const { n, k, v } of layers) {
        const fx = (i / size) * n, fy = (j / size) * n
        const a = Math.floor(fx), b = Math.floor(fy)
        const u = smooth(fx - a), w = smooth(fy - b)
        const at = (p, q) => v[(q % n) * n + (p % n)]
        const value = (at(a, b) * (1 - u) + at(a + 1, b) * u) * (1 - w) + (at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u) * w
        sum += k * Math.min(1, Math.abs(value - 0.5) * 5) // ridges
      }
      const p = (j * size + i) * 4
      img.data[p] = img.data[p + 1] = img.data[p + 2] = sum * 255
      img.data[p + 3] = 255
    }
  }
  x.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(4, 4)
  return t
}

// Perfume: lit from inside, darker towards the edge with a bright rim, as thick amber glass looks.
function liquidMaterial(uniforms) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#000000', roughness: 0.12, ior: 1.36 })
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vH;\nuniform vec3 uLiquid;\nuniform float uGlow;')
      .replace(
        '#include <opaque_fragment>',
        `float facing = saturate(dot(normal, normalize(vViewPosition)));
        float side = normal.x;
        float body = mix(0.05, 0.4, smoothstep(0.3, 1.0, facing));
        body += 0.42 * exp(-pow((side - 0.66) / 0.1, 2.0));   // light gathered on the right
        body += 0.3 * exp(-pow((side + 0.76) / 0.07, 2.0));   // and a thinner band on the left
        body += 0.55 * pow(1.0 - facing, 5.0);
        body *= mix(1.3, 0.6, smoothstep(0.1, 2.3, vH));
        body += 0.35 * exp(-pow((vH - 0.18) / 0.12, 2.0));    // glow at the heel of the bottle
        vec3 thin = mix(uLiquid, vec3(1.0, 0.7, 0.25), 0.3);
        outgoingLight += mix(uLiquid, thin, smoothstep(0.45, 1.0, body)) * body * uGlow;
        #include <opaque_fragment>`,
      )
  }
  return m
}

// Clear glass: only its reflections and edges are visible.
function glassMaterial(uniforms) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#000000', roughness: 0.03, ior: 1.5, transparent: true, depthWrite: false })
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uLiquid;\nuniform float uGlow;')
      .replace(
        '#include <opaque_fragment>',
        `float edge = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6);
        outgoingLight += (vec3(0.5) + uLiquid * 0.35) * edge * 0.4 * uGlow;
        diffuseColor.a = clamp(max(max(outgoingLight.r, outgoingLight.g), outgoingLight.b) * 1.1 + edge * 0.25, 0.0, 1.0);
        outgoingLight /= max(diffuseColor.a, 0.02);
        #include <opaque_fragment>`,
      )
  }
  return m
}

function bagGeometry(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d, 1, 8, 1).toNonIndexed()
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const up = p.getY(i) / h + 0.5
    p.setZ(i, p.getZ(i) * (1 - 0.42 * up)) // the gussets draw in towards the top
    p.setX(i, p.getX(i) * (1 - 0.03 * up))
    p.setY(i, p.getY(i) + h / 2)
  }
  g.computeVertexNormals()
  return g
}

// Two-strand gold cord along a hanging arc.
function cordGeometries(half, bottom, top, z) {
  const path = new THREE.CatmullRomCurve3(
    [[-half, bottom], [-half * 0.99, bottom + (top - bottom) * 0.45], [-half * 0.62, top - 0.35], [0, top], [half * 0.62, top - 0.35], [half * 0.99, bottom + (top - bottom) * 0.45], [half, bottom]]
      .map(([x, y]) => new THREE.Vector3(x, y, z)),
  )
  const n = 260
  const frames = path.computeFrenetFrames(n, false)
  return [0, Math.PI].map((phase) => {
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n) * Math.PI * 2 * 24 + phase
      return path.getPointAt(i / n)
        .addScaledVector(frames.normals[i], Math.cos(a) * 0.055)
        .addScaledVector(frames.binormals[i], Math.sin(a) * 0.055)
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 520, 0.075, 6)
  })
}

export function createGiftSet() {
  const logo = logoTexture()
  const grain = grainTexture()
  const uniforms = {
    uEdge: { value: new THREE.Color(GOLD) },
    uEdgePower: { value: 0 },
    uMirror: { value: 1 },
    uLiquid: { value: new THREE.Color() },
    uGlow: { value: 0 },
  }

  const paper = withEdgeLight(
    new THREE.MeshPhysicalMaterial({ color: '#0d0c0b', roughness: 0.5, bumpMap: grain, bumpScale: 0.22, side: THREE.DoubleSide }),
    uniforms, false,
  )
  const gold = new THREE.MeshPhysicalMaterial({ color: GOLD, metalness: 1, roughness: 0.3, side: THREE.DoubleSide })
  const print = new THREE.MeshPhysicalMaterial({
    color: GOLD, metalness: 1, roughness: 0.35, emissive: '#f0c27c', emissiveIntensity: 0,
    alphaMap: logo, transparent: true, depthWrite: false,
  })
  const black = new THREE.MeshPhysicalMaterial({ color: '#030303', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 })
  const steel = new THREE.MeshPhysicalMaterial({ color: '#b9b4ac', metalness: 1, roughness: 0.18 })
  const liquid = liquidMaterial(uniforms)
  const glass = glassMaterial(uniforms)

  const mesh = (geometry, material, order = 0) => {
    const m = new THREE.Mesh(geometry, material)
    m.renderOrder = order
    return m
  }

  const baseGeo = lathe([[0, 0], ...arc(TUBE_R - 0.04, 0.04, 0.04, -90, 0), ...arc(TUBE_R - 0.03, BASE_H - 0.03, 0.03, 0, 90), [1.4, BASE_H]])
  const ringGeo = lathe([[1.57, BASE_H - 0.02], ...arc(1.55, RING_TOP - 0.02, 0.02, 0, 90, 4), ...arc(1.44, RING_TOP - 0.02, 0.02, 90, 180, 4), [1.42, BASE_H]])
  const seatGeo = lathe([[0, BOTTLE_Y], [1.42, BOTTLE_Y]])
  const lidGeo = lathe([[TUBE_R - 0.07, BAND_TOP], [TUBE_R, BAND_TOP], ...arc(TUBE_R - 0.05, TUBE_H - 0.05, 0.05, 0, 90), [0, TUBE_H]])

  const stand = () => {
    const g = new THREE.Group()
    g.add(mesh(baseGeo, paper), mesh(ringGeo, gold), mesh(seatGeo, paper))
    return g
  }

  function createFlacon() {
    const g = new THREE.Group()
    const outer = lathe([
      [0, 0], [0.98, 0], ...arc(1.03, 0.15, 0.15, -90, 0), ...arc(0.8, 1.98, 0.38, 0, 72, 14), [0.72, 2.42], [0.68, 2.5],
      [0.68, 2.58], ...arc(0.76, 2.65, 0.07, -60, 90, 6), [0.64, 2.76], [0.58, 2.84], [0.58, 3.4],
      ...arc(0.75, 3.43, 0.03, -90, 0, 3), ...arc(0.75, 3.67, 0.03, 0, 90, 3), [0.45, 3.7],
    ])
    const inner = lathe([[0, 0.12], [0.98, 0.12], ...arc(1.0, 0.22, 0.1, -90, 0, 6), ...arc(0.76, 1.95, 0.34, 0, 74, 14), [0.62, 2.34], [0.6, 2.42], [0, 2.42]])
    const collar = lathe([[0.42, 2.45], [0.42, 3.62], [0, 3.62]], 64)
    const cap = lathe([[0.55, 3.7], [0.55, 3.99], [0.75, 3.99], ...arc(0.76, 4.02, 0.03, -90, 0, 3), ...arc(0.75, 4.24, 0.04, 0, 90, 4), [0, 4.28]])
    const arcWidth = 1.72
    const label = new THREE.CylinderGeometry(1.187, 1.187, (1.187 * arcWidth * 800) / 1280, 48, 1, true, -arcWidth / 2, arcWidth)
    const badge = mesh(label, print, 7)
    badge.position.y = 0.95
    g.add(mesh(inner, liquid), mesh(collar, steel), mesh(cap, black), mesh(outer, glass, 6), badge)
    return g
  }

  const root = new THREE.Group()
  const bottle = createFlacon()
  bottle.position.y = BOTTLE_Y
  bottle.name = 'bottle'
  const lid = mesh(lidGeo, paper)
  lid.name = 'lid'

  const tube = stand()
  tube.add(mesh(lidGeo, paper))
  tube.name = 'tube'

  const bag = new THREE.Group()
  bag.name = 'bag'
  const [bw, bh, bd] = [6, 6.7, 2.5]
  const bagLogo = mesh(new THREE.PlaneGeometry(2.6, 2.6 * 0.625), print, 7)
  const lean = Math.atan((bd * 0.21) / bh)
  bagLogo.position.set(0, bh * 0.5, (bd / 2) * (1 - 0.42 * 0.5) + 0.02)
  bagLogo.rotation.x = -lean
  bag.add(mesh(bagGeometry(bw, bh, bd), paper), bagLogo)
  for (const z of [0.76, -0.76]) {
    for (const cord of cordGeometries(1.45, bh - 0.55, bh + 2.3, z)) bag.add(mesh(cord, gold))
  }

  root.add(stand(), bottle, lid, tube, bag)

  // The table is polished: an upside-down copy, seen through a dark floor (see customised.js).
  const mirrored = root.clone(true)
  mirrored.scale.y = -1
  mirrored.traverse((o) => { o.renderOrder = o.renderOrder ? o.renderOrder - 5 : 0 })
  const moving = [bottle, lid, tube, bag].map((o) => [o, mirrored.getObjectByName(o.name)])

  return {
    root, mirrored, bottle, lid, tube, bag,
    sync() {
      for (const [from, to] of moving) {
        to.position.copy(from.position)
        to.rotation.copy(from.rotation)
        to.visible = from.visible
      }
    },
    setLight(amount, liquidColour, glow) {
      uniforms.uEdgePower.value = 1.1 * amount
      uniforms.uLiquid.value.copy(liquidColour)
      uniforms.uGlow.value = glow
      print.emissiveIntensity = 0.75 * amount
    },
    dispose() {
      logo.dispose()
      grain.dispose()
    },
  }
}
