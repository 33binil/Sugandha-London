import * as THREE from 'three'
import { MARK, WORD } from '../data/logo.js'
import { CONCENTRATION } from '../data/site.js'

// One unit is the radius of the bottle. Proportions are measured from the client's product shots.
const BODY_H = 1.95
const LABEL_ARC = 1.64
const LABEL_H = 1.5

// Outline of the pebble cap, traced from the product shot (pixels, clockwise from the top).
const CAP_RIGHT = [[275, 44], [350, 55], [470, 113], [600, 193], [700, 284], [745, 350], [761, 425], [745, 510], [700, 600], [645, 655], [610, 665]]
const CAP_LEFT = [[275, 44], [200, 82], [112, 180], [62, 290], [48, 400], [72, 505], [125, 597], [172, 655], [205, 665]]
const toUnits = ([x, y]) => new THREE.Vector2((x - 426) / 470, (665 - y) / 470)

function edgeSampler(points) {
  const line = new THREE.SplineCurve(points.map(toUnits)).getPoints(400)
  return (y) => {
    for (let i = 1; i < line.length; i++) {
      if (line[i].y <= y) {
        const a = line[i - 1], b = line[i]
        const t = a.y === b.y ? 0 : (a.y - y) / (a.y - b.y)
        return a.x + (b.x - a.x) * THREE.MathUtils.clamp(t, 0, 1)
      }
    }
    return line.at(-1).x
  }
}

function capGeometry(rings = 90, segments = 128) {
  const left = edgeSampler(CAP_LEFT)
  const right = edgeSampler(CAP_RIGHT)
  const top = toUnits(CAP_LEFT[0]).y
  const pos = []
  const index = []
  for (let r = 0; r <= rings; r++) {
    // Cosine spacing puts more rings where the surface curves over.
    const y = (top * (1 + Math.cos((r / rings) * Math.PI))) / 2
    const l = left(y), rt = right(y)
    const cx = (l + rt) / 2
    const half = Math.max((rt - l) / 2, 1e-4)
    const depth = half * 0.92
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * Math.PI * 2
      pos.push(cx + Math.cos(a) * half, y, Math.sin(a) * depth)
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segments; s++) {
      const a = r * segments + s
      const b = r * segments + ((s + 1) % segments)
      index.push(a, b, a + segments, b, b + segments, a + segments)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function bodyGeometry() {
  const p = [new THREE.Vector2(0, 0)]
  const corner = (cx, cy, r, from) => {
    for (let i = 0; i <= 10; i++) {
      const a = from + (i / 10) * (Math.PI / 2)
      p.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r))
    }
  }
  corner(0.92, 0.08, 0.08, -Math.PI / 2)
  corner(0.93, BODY_H - 0.07, 0.07, 0)
  p.push(new THREE.Vector2(0, BODY_H))
  return new THREE.LatheGeometry(p, 128)
}

function labelGeometry() {
  return new THREE.CylinderGeometry(1.004, 1.004, LABEL_H, 64, 1, true, -LABEL_ARC / 2, LABEL_ARC)
}

// Without a name the label carries only the logo and the concentration, for the opening screen.
export function labelTexture(name) {
  const w = 1312, h = 1200
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d')
  x.fillStyle = '#060606'
  x.fillRect(0, 0, w, h)
  x.strokeStyle = 'rgba(255,255,255,.22)'
  x.lineWidth = 3
  x.strokeRect(4, 4, w - 8, h - 8)
  x.fillStyle = '#fff'

  const drawPath = ({ d, w: pw }, width, top) => {
    x.save()
    x.translate((w - width) / 2, top)
    x.scale(width / pw, width / pw)
    x.fill(new Path2D(d), 'evenodd')
    x.restore()
  }
  drawPath(MARK, 400, 70)
  drawPath(WORD, 1010, 425)

  x.textBaseline = 'alphabetic'
  const spaced = (text, size, spacing, y) => {
    x.font = `${size}px Bellefair`
    const widths = [...text].map((ch) => x.measureText(ch).width + spacing)
    let at = (w - widths.reduce((a, b) => a + b, -spacing)) / 2
    ;[...text].forEach((ch, i) => {
      x.fillText(ch, at, y)
      at += widths[i]
    })
  }
  if (name) {
    spaced(name.toUpperCase(), 116, 14, 828)
    spaced(CONCENTRATION.toUpperCase(), 66, 11, 960)
    x.font = '72px Bellefair'
    x.fillText('50 ML', 88, 1125)
    x.textAlign = 'right'
    x.fillText('1.69 FL OZ', w - 88, 1125)
  } else {
    spaced(CONCENTRATION.toUpperCase(), 78, 13, 930)
  }

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// Adds a coloured edge light, and for the floor reflection a fade towards the ground.
export function withEdgeLight(material, uniforms, reflection) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vWorldY;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWorldY = (modelMatrix * vec4(transformed, 1.0)).y;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vWorldY;\nuniform vec3 uEdge;\nuniform float uEdgePower, uMirror;')
      .replace(
        '#include <opaque_fragment>',
        `float facing = saturate(dot(normal, normalize(vViewPosition)));
        float side = 0.3 + 0.7 * smoothstep(0.35, -0.7, normal.x);
        side *= 1.0 - 0.94 * smoothstep(0.35, 0.85, normal.y); // keep the flat shoulder dark
        outgoingLight += uEdge * uEdgePower * pow(1.0 - facing, 4.6) * side;
        ${reflection ? 'diffuseColor.a *= uMirror * smoothstep(-1.15, 0.0, vWorldY);' : ''}
        #include <opaque_fragment>`,
      )
  }
  material.customProgramCacheKey = () => `edge-${reflection}`
  if (reflection) material.transparent = true
  return material
}

let shared
const geometries = () => (shared ??= { body: bodyGeometry(), cap: capGeometry(), label: labelGeometry() })

export function createBottle(texture) {
  const geo = geometries()
  const uniforms = { uEdge: { value: new THREE.Color('#cda75f') }, uEdgePower: { value: 0 }, uMirror: { value: 0.24 } }
  const labels = []

  const build = (reflection) => {
    const g = new THREE.Group()
    const body = new THREE.Mesh(
      geo.body,
      withEdgeLight(new THREE.MeshPhysicalMaterial({ color: '#0c0c0c', roughness: 0.42 }), uniforms, reflection),
    )
    const cap = new THREE.Mesh(
      geo.cap,
      withEdgeLight(
        new THREE.MeshPhysicalMaterial({ color: '#020202', roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, ior: 1.7 }),
        uniforms,
        reflection,
      ),
    )
    cap.position.y = BODY_H
    const label = new THREE.Mesh(
      geo.label,
      withEdgeLight(
        new THREE.MeshPhysicalMaterial({
          map: texture, emissiveMap: texture, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.34,
        }),
        uniforms,
        reflection,
      ),
    )
    label.position.y = 0.96
    labels.push(label.material)
    g.add(body, cap, label)
    return g
  }

  const root = new THREE.Group()
  const upright = build(false)
  const mirrored = build(true)
  mirrored.scale.y = -1
  root.add(upright, mirrored)

  return {
    root,
    spin(y) {
      upright.rotation.y = y
      mirrored.rotation.y = y
    },
    setLabel(t) {
      for (const m of labels) {
        if (m.map === t) return
        m.map = m.emissiveMap = t
      }
    },
    setLight(color, amount, mirror) {
      uniforms.uMirror.value = mirror
      uniforms.uEdge.value.copy(color)
      uniforms.uEdgePower.value = 1.5 * amount
      for (const m of labels) m.emissiveIntensity = 0.55 * amount
    },
  }
}

export function disposeBottles() {
  if (shared) Object.values(shared).forEach((g) => g.dispose())
  shared = undefined
}
