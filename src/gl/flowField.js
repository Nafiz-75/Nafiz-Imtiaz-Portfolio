import {
  WebGLRenderer, Scene, OrthographicCamera, PlaneGeometry, InstancedBufferGeometry,
  InstancedBufferAttribute, ShaderMaterial, Mesh, Vector2, Vector3, DoubleSide,
} from 'three'

/**
 * "Friction → Flow" field.
 * A grid of short strokes. Each stroke's heading is turbulent simplex noise
 * (friction) blended toward a calm laminar current (flow). Order rises near the
 * pointer and as the visitor scrolls, so the hero literally smooths itself out.
 * Everything is computed in the vertex shader: one draw call, zero per-frame JS
 * work beyond a handful of uniforms.
 */

const vert = /* glsl */ `
  attribute vec2 aPos;
  attribute float aRand;
  uniform float uTime;
  uniform float uOrder;
  uniform float uIntro;
  uniform vec2 uMouse;
  uniform float uMouseOn;
  uniform float uRadius;
  uniform float uLen;
  uniform float uThick;
  uniform vec2 uRes;
  varying float vAlpha;
  varying float vHeat;
  varying vec2 vUv;

  vec3 permute(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m; m = m*m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main(){
    vec2 p = aPos;
    float t = uTime;

    // Friction: turbulent, multi-octave heading.
    float n = snoise(p * 0.0032 + vec2(t * 0.035, -t * 0.02)) + 0.5 * snoise(p * 0.009 - t * 0.05);
    float chaos = n * 3.14159 * 1.35 + aRand * 0.9;

    // Flow: a calm current drifting left→right with a slow swell.
    float laminar = sin(p.x * 0.0026 + t * 0.22 + p.y * 0.0012) * 0.22;

    float d = distance(p, uMouse);
    float heat = smoothstep(uRadius, 0.0, d) * uMouseOn;
    float order = clamp(uOrder + heat * 1.15, 0.0, 1.0);
    order = order * order * (3.0 - 2.0 * order);
    float ang = mix(chaos, laminar, order);

    // Strokes lengthen as they align — the current "pulls" them.
    float len = uLen * mix(0.62, 1.25, order) * (0.85 + aRand * 0.3);
    vec2 dir = vec2(cos(ang), sin(ang));
    vec2 nor = vec2(-dir.y, dir.x);
    vec2 world = p + dir * position.x * len + nor * position.y * uThick;

    // Intro: strokes unfurl from their own centres in a diagonal wave.
    float wave = clamp(uIntro * 1.6 - (p.x / uRes.x) * 0.45 - (1.0 - p.y / uRes.y) * 0.15 - aRand * 0.1, 0.0, 1.0);
    world = mix(p, world, wave);

    vUv = position.xy + 0.5;
    vHeat = heat;
    // Soft vignette so the type sitting over the field stays the loudest thing.
    vec2 q = p / uRes - 0.5;
    float vig = smoothstep(0.78, 0.18, length(q * vec2(1.0, 1.25)));
    // Quieter behind the intro copy at the bottom, so body text is never crossed by strong strokes.
    float foot = smoothstep(0.98, 0.7, p.y / uRes.y);
    vAlpha = wave * mix(0.35, 1.0, vig) * mix(0.22, 1.0, foot) * (0.55 + aRand * 0.45);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 0.0, 1.0);
  }
`

const frag = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uAccent;
  uniform float uAlpha;
  varying float vAlpha;
  varying float vHeat;
  varying vec2 vUv;
  void main(){
    float cap = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    vec3 col = mix(uInk, uAccent, smoothstep(0.05, 0.75, vHeat));
    float a = vAlpha * cap * mix(uAlpha, min(uAlpha * 1.9, 1.0), vHeat);
    gl_FragColor = vec4(col, a);
  }
`

const rgb = (s) => s.split(',').map((v) => parseFloat(v) / 255)

export function createFlowField(canvas, { reduced = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new Scene()
  const camera = new OrthographicCamera(0, 1, 0, 1, -10, 10)

  const uniforms = {
    uTime: { value: 0 },
    uOrder: { value: 0.06 },
    uIntro: { value: reduced ? 1 : 0 },
    uMouse: { value: new Vector2(-9999, -9999) },
    uMouseOn: { value: 0 },
    uRadius: { value: 220 },
    uLen: { value: 18 },
    uThick: { value: 1.25 },
    uRes: { value: new Vector2(1, 1) },
    uInk: { value: new Vector3() },
    uAccent: { value: new Vector3() },
    uAlpha: { value: 0.5 },
  }
  const material = new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false, side: DoubleSide }) // y-down ortho flips winding
  let mesh = null

  const readTheme = () => {
    const cs = getComputedStyle(document.documentElement)
    uniforms.uInk.value.set(...rgb(cs.getPropertyValue('--gl-ink')))
    uniforms.uAccent.value.set(...rgb(cs.getPropertyValue('--gl-accent')))
    uniforms.uAlpha.value = parseFloat(cs.getPropertyValue('--gl-alpha')) || 0.5
    needsFrame = true
  }

  const build = (w, h) => {
    if (mesh) { mesh.geometry.dispose(); scene.remove(mesh) }
    const cell = w < 640 ? 24 : w < 1200 ? 28 : 32
    const cols = Math.ceil(w / cell) + 1
    const rows = Math.ceil(h / cell) + 1
    const count = cols * rows
    const base = new PlaneGeometry(1, 1)
    const geo = new InstancedBufferGeometry()
    geo.index = base.index
    geo.attributes.position = base.attributes.position
    const pos = new Float32Array(count * 2)
    const rnd = new Float32Array(count)
    let k = 0
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const r = Math.random()
      pos[k * 2] = x * cell + (y % 2 ? cell / 2 : 0) + (r - 0.5) * cell * 0.3
      pos[k * 2 + 1] = y * cell + (Math.random() - 0.5) * cell * 0.3
      rnd[k] = r
      k++
    }
    geo.setAttribute('aPos', new InstancedBufferAttribute(pos, 2))
    geo.setAttribute('aRand', new InstancedBufferAttribute(rnd, 1))
    geo.instanceCount = count
    mesh = new Mesh(geo, material)
    mesh.frustumCulled = false
    scene.add(mesh)
    uniforms.uLen.value = cell * 0.62
  }

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.right = w; camera.bottom = h; camera.updateProjectionMatrix()
    uniforms.uRes.value.set(w, h)
    uniforms.uRadius.value = Math.max(160, Math.min(w, h) * 0.26)
    build(w, h)
    needsFrame = true
  }

  // Pointer, eased so the "calm zone" glides rather than snaps.
  const target = new Vector2(-9999, -9999)
  let mouseOnTarget = 0
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect()
    target.set(e.clientX - r.left, e.clientY - r.top)
    if (uniforms.uMouse.value.x < -999) uniforms.uMouse.value.copy(target)
    mouseOnTarget = 1
  }
  const onLeave = () => { mouseOnTarget = 0 }

  let visible = true, needsFrame = true, raf = 0, last = performance.now()
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    if (!visible) return
    if (!reduced) uniforms.uTime.value += dt
    uniforms.uMouse.value.lerp(target, 1 - Math.pow(0.0008, dt))
    uniforms.uMouseOn.value += (mouseOnTarget - uniforms.uMouseOn.value) * (1 - Math.pow(0.02, dt))
    if (reduced && !needsFrame) return
    renderer.render(scene, camera)
    needsFrame = false
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const onVis = () => { visible = !document.hidden }
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  window.addEventListener('themechange', readTheme)
  readTheme(); resize()
  raf = requestAnimationFrame(loop)

  return {
    uniforms,
    setOrder(v) { uniforms.uOrder.value = v; needsFrame = true },
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('themechange', readTheme)
      mesh?.geometry.dispose(); material.dispose(); renderer.dispose()
    },
  }
}
