import * as THREE from 'three'

const { degToRad } = THREE.MathUtils

// Studio for the reflections: two window panels, a strip on the right, a dim table below.
export function studio(renderer) {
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
