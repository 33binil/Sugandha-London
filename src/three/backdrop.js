import * as THREE from 'three'

// The leaf-dappled light from the client's posters, turned down to almost nothing on black.
export function createBackdrop() {
  const uniforms = {
    uTint: { value: new THREE.Color() },
    uAmount: { value: 0 },
    uTime: { value: 0 },
    uAspect: { value: 1 },
    uHorizon: { value: 0.3 },
    uSpread: { value: 1 },
    uCentre: { value: 0.5 },
    uSlide: { value: 0 }, // how far the light behind the bottle sits to the right
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec3 uTint;
      uniform float uAmount, uTime, uAspect, uHorizon, uSpread, uCentre, uSlide;

      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) { return noise(p) * 0.6 + noise(p * 2.1 + 7.0) * 0.28 + noise(p * 4.3 + 3.0) * 0.12; }

      void main() {
        vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y);
        float t = uTime * 0.035;

        // Light through leaves, falling from the upper left across the wall.
        float c = cos(0.72), s = sin(0.72);
        vec2 q = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
        q += 0.06 * (fbm(p * 2.0 + t) - 0.5);
        float leaves = smoothstep(0.46, 0.74, fbm(vec2(q.x * 1.5 + t, q.y * 5.5 + sin(uTime * 0.21) * 0.12)));
        float fall = smoothstep(0.75, -0.75, p.x / max(uAspect, 0.9)) * smoothstep(0.0, 0.5, vUv.y - uHorizon + 0.2);

        // The same light raking across the table.
        float depth = (uHorizon - vUv.y) / uHorizon;
        float table = smoothstep(0.44, 0.8, fbm(vec2(p.x * 1.6 - depth * 1.2 + t, vUv.y * 26.0)));
        float onTable = smoothstep(-0.03, 0.12, depth) * smoothstep(1.1, 0.2, depth);

        vec2 g = (p - vec2(uSlide, uCentre)) / vec2(0.62 * uSpread, 0.52);
        float halo = exp(-dot(g, g) * 1.7);
        float haze = 0.75 + 0.5 * fbm(p * 1.6 + vec2(t * 2.0, -t));

        float light = halo * 0.3 * haze + leaves * fall * 0.24 * (1.0 - onTable) + table * onTable * 0.2 * exp(-abs(p.x - uSlide) * 0.9);
        vec3 col = uTint * light * uAmount;
        col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0; // hides banding
        gl_FragColor = vec4(col, 1.0);
      }`,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
  mesh.frustumCulled = false
  mesh.renderOrder = -1
  return { mesh, uniforms }
}
