import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh, Group, DoubleSide,
  CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, Raycaster, Vector2, Vector3, Color,
  BufferGeometry, BufferAttribute, Points, Line, LineBasicMaterial, IcosahedronGeometry, MeshBasicMaterial,
  QuadraticBezierCurve3, AdditiveBlending, EllipseCurve, LineLoop,
} from 'three'
import { gsap } from 'gsap'

/**
 * Obaknil as one ecosystem: the four product screens float around a central platform
 * core, and bookings stream between them as particles along cables. Choosing a product
 * flies the camera out through the constellation and in to that screen; the glass bends
 * with the flight. Inactive screens fall back to forest-tinted monochrome.
 */

const PAL = { g900: '#1b2e1f', g700: '#2d4a32', g500: '#4f7942', g300: '#7fa66a', g100: '#b9d4a3', g50: '#eef5e6' }
const lin = (hex) => new Color().setStyle(hex) // sRGB → linear (shaders add the output transform)

const screenVert = /* glsl */ `
  uniform float uBend;
  uniform vec2 uSize;
  varying vec2 vUv;
  void main(){
    vUv = uv;
    vec3 p = position;
    float u = uv.x * 2.0 - 1.0;
    p.z -= uBend * (1.0 - u * u) * 0.12 * uSize.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const screenFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReady, uFocus, uHover, uBox, uSweep;
  uniform vec2 uSize;
  uniform vec3 uBg, uHi;
  varying vec2 vUv;
  float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main(){
    vec4 t = texture2D(uMap, vUv);
    // load: the screen "boots" top-down behind a bright scan line
    float line = 1.0 - uReady * 1.15;
    float reveal = smoothstep(line, line + 0.06, vUv.y);
    vec3 col = t.rgb;
    float grey = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 dim = mix(vec3(grey), col, 0.25) * 0.5 + uBg * 0.45;
    col = mix(dim, col, uFocus);
    col += uHover * 0.05;
    float scan = smoothstep(0.05, 0.0, abs(vUv.y - line - 0.03)) * (1.0 - step(0.999, uReady));
    col += uHi * scan;
    // glare that sweeps across the screen when it arrives in focus
    float g = smoothstep(0.16, 0.0, abs(vUv.x + (1.0 - vUv.y) * 0.45 - uSweep * 1.6 + 0.2));
    col += uHi * g * 0.32 * step(0.0, uSweep) * (1.0 - step(1.0, uSweep));
    if (uBox > 0.5) {
      vec2 p = (vUv - 0.5) * uSize;
      float d = box(p, uSize * 0.5, 0.035);
      float aa = fwidth(d);
      float rim = smoothstep(aa * 2.5, 0.0, abs(d)) * max(uFocus * 0.75, uHover);
      col = mix(col, uHi, rim * 0.75);
    }
    gl_FragColor = vec4(col, t.a * reveal);
    #include <colorspace_fragment>
  }
`
const glowFrag = /* glsl */ `
  uniform vec3 uCol; uniform float uK;
  varying vec2 vUv;
  void main(){
    float d = length((vUv - 0.5) * vec2(1.0, 1.25));
    gl_FragColor = vec4(uCol, smoothstep(0.5, 0.0, d) * 0.55 * uK);
    #include <colorspace_fragment>
  }
`
const flowVert = /* glsl */ `
  attribute vec3 aP1; attribute vec3 aP2; attribute float aOff; attribute float aSpeed;
  uniform float uTime, uPx;
  varying float vA;
  void main(){
    float t = fract(aOff + uTime * aSpeed);
    vec3 p = mix(mix(position, aP1, t), mix(aP1, aP2, t), t);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(uPx / max(-mv.z, 0.1), 0.0, 24.0);
    vA = sin(t * 3.14159);
  }
`
const flowFrag = /* glsl */ `
  uniform vec3 uCol;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uCol, smoothstep(0.5, 0.05, d) * vA);
    #include <colorspace_fragment>
  }
`
const dotsVert = /* glsl */ `
  uniform float uPx, uTime;
  varying float vA;
  void main(){
    vec3 p = position;
    p.y += sin(p.x * 0.9 + uTime * 0.8) * 0.05 + cos(p.z * 1.1 + uTime * 0.6) * 0.05;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(uPx / max(-mv.z, 0.1), 0.0, 24.0);
    vA = smoothstep(7.0, 1.5, length(position.xz));
  }
`
const dotsFrag = /* glsl */ `
  uniform vec3 uCol;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uCol, smoothstep(0.5, 0.2, d) * vA * 0.55);
    #include <colorspace_fragment>
  }
`

// ---- Texture composition: each product drawn into its device chrome ------------
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src })
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r) }
const FONT = `600 24px 'SF Pro Text', -apple-system, 'Inter Variable', Inter, system-ui, sans-serif`

async function browserCanvas(src, host) {
  const img = await loadImg(src)
  const W = 1600, bar = 54, ih = Math.round(W * img.height / img.width)
  const c = document.createElement('canvas'); c.width = W; c.height = ih + bar
  const x = c.getContext('2d')
  rr(x, 0, 0, W, c.height, 26); x.save(); x.clip()
  x.fillStyle = PAL.g700; x.fillRect(0, 0, W, bar)
  ;[PAL.g100, PAL.g500, PAL.g500].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(30 + i * 26, bar / 2, 8, 0, 7); x.fill() })
  x.font = FONT; const tw = x.measureText(host).width + 48
  x.fillStyle = PAL.g900; rr(x, (W - tw) / 2, 11, tw, bar - 22, 16); x.fill()
  x.fillStyle = PAL.g100; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(host, W / 2, bar / 2 + 1)
  x.drawImage(img, 0, bar, W, ih)
  x.restore()
  return c
}
async function phonesCanvas(srcs) {
  const imgs = await Promise.all(srcs.map(loadImg))
  const pw = 560, ph = Math.round(pw * imgs[0].height / imgs[0].width) + 32
  const c = document.createElement('canvas'); c.width = pw * 2 + 120; c.height = ph + 90
  const x = c.getContext('2d')
  imgs.forEach((img, i) => {
    const ox = i * (pw + 120), oy = i ? 90 : 0
    x.fillStyle = PAL.g900; rr(x, ox, oy, pw, ph, 70); x.fill()
    x.strokeStyle = PAL.g500; x.lineWidth = 3; x.stroke()
    x.save(); rr(x, ox + 16, oy + 16, pw - 32, ph - 32, 56); x.clip()
    x.drawImage(img, ox + 16, oy + 16, pw - 32, ph - 32); x.restore()
  })
  return c
}

// Constellation layout (world units). Normals face the viewer with a slight yaw.
const SLOTS = [
  { pos: [-1.3, 0.6, 0.3], yaw: 0.2 },
  { pos: [1.45, 0.72, -0.45], yaw: -0.24 },
  { pos: [1.25, -0.9, 0.45], yaw: -0.16 },
  { pos: [-1.4, -0.98, -0.55], yaw: 0.26 },
]
const CORE = new Vector3(0, -0.1, -1.35)

export function createEcosystem(canvas, items, { labels = [], onPick, onSelect, onHover, reduced = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  const dpr = Math.min(window.devicePixelRatio, 1.75)
  renderer.setPixelRatio(dpr)
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 60)
  const world = new Group(); scene.add(world)
  const aniso = renderer.capabilities.getMaxAnisotropy()
  const C = { bg: lin(PAL.g900), hi: lin(PAL.g100), mid: lin(PAL.g300), deep: lin(PAL.g500) }
  const disposables = []
  const track = (...o) => { disposables.push(...o); return o[0] }

  // ---- Screens ------------------------------------------------------------------
  const screens = items.map((it, i) => {
    const slot = SLOTS[i % SLOTS.length]
    const r = it.ratio
    const h = Math.min(1.22, 2.05 / r), w = h * r
    const g = new Group()
    g.position.set(...slot.pos); g.rotation.y = slot.yaw
    const u = {
      uMap: { value: null }, uReady: { value: 0 }, uFocus: { value: 0 }, uHover: { value: 0 }, uBend: { value: 0 },
      uBox: { value: it.kind === 'phone' ? 0 : 1 }, uSweep: { value: -1 }, uSize: { value: new Vector2(w, h) }, uBg: { value: C.bg }, uHi: { value: C.hi },
    }
    const mesh = new Mesh(track(new PlaneGeometry(w, h, 32, 1)), track(new ShaderMaterial({
      vertexShader: screenVert, fragmentShader: screenFrag, uniforms: u, transparent: true, side: DoubleSide, depthWrite: false,
    })))
    mesh.userData.i = i
    const glowU = { uCol: { value: C.deep }, uK: { value: 0 } }
    const glow = new Mesh(track(new PlaneGeometry(w * 1.7, h * 1.9)), track(new ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: glowFrag, uniforms: glowU, transparent: true, depthWrite: false, blending: AdditiveBlending,
    })))
    glow.position.z = -0.08
    g.add(glow, mesh)
    world.add(g)
    const make = it.kind === 'phone' ? phonesCanvas(it.srcs) : browserCanvas(it.srcs[0], it.host)
    make.then((cv) => {
      const t = track(new CanvasTexture(cv)); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; t.minFilter = LinearMipmapLinearFilter
      u.uMap.value = t
      gsap.to(u.uReady, { value: 1, duration: reduced ? 0 : 1.4, delay: reduced ? 0 : 0.15 * i, ease: 'power2.inOut' })
    }).catch(() => {})
    const normal = new Vector3(Math.sin(slot.yaw), 0, Math.cos(slot.yaw))
    return { g, mesh, u, glowU, w, h, normal, base: new Vector3(...slot.pos), hover: 0 }
  })

  // ---- Core: the platform every product plugs into ---------------------------------
  const core = new Group(); core.position.copy(CORE); world.add(core)
  const shell = new Mesh(track(new IcosahedronGeometry(0.34, 1)), track(new MeshBasicMaterial({ color: PAL.g300, wireframe: true, transparent: true, opacity: 0.55 })))
  const heart = new Mesh(track(new IcosahedronGeometry(0.13, 2)), track(new MeshBasicMaterial({ color: PAL.g100 })))
  const halo = new Mesh(track(new PlaneGeometry(1.6, 1.6)), track(new ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: glowFrag, uniforms: { uCol: { value: C.mid }, uK: { value: 0.9 } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
  })))
  core.add(halo, shell, heart)

  // ---- Cables + flowing bookings ---------------------------------------------------
  const curves = screens.map((s) => {
    const end = s.base.clone().addScaledVector(s.normal, -0.1)
    const mid = CORE.clone().lerp(end, 0.5); mid.z -= 0.7; mid.y += (end.y > 0 ? 0.35 : -0.35)
    return new QuadraticBezierCurve3(CORE.clone(), mid, end)
  })
  const cableMat = track(new LineBasicMaterial({ color: PAL.g500, transparent: true, opacity: 0.5 }))
  curves.forEach((c) => world.add(new Line(track(new BufferGeometry().setFromPoints(c.getPoints(48))), cableMat)))
  const PER = reduced ? 0 : 46
  const n = PER * curves.length
  const P0 = new Float32Array(n * 3), P1 = new Float32Array(n * 3), P2 = new Float32Array(n * 3), OFF = new Float32Array(n), SPD = new Float32Array(n)
  curves.forEach((c, ci) => {
    for (let k = 0; k < PER; k++) {
      const j = ci * PER + k, back = k % 3 === 0 // a third flow back from product to platform
      const a = back ? c.v2 : c.v0, b = back ? c.v0 : c.v2
      P0.set([a.x, a.y, a.z], j * 3); P1.set([c.v1.x, c.v1.y, c.v1.z], j * 3); P2.set([b.x, b.y, b.z], j * 3)
      OFF[j] = Math.random(); SPD[j] = 0.12 + Math.random() * 0.14
    }
  })
  const flowGeo = track(new BufferGeometry())
  flowGeo.setAttribute('position', new BufferAttribute(P0, 3))
  flowGeo.setAttribute('aP1', new BufferAttribute(P1, 3))
  flowGeo.setAttribute('aP2', new BufferAttribute(P2, 3))
  flowGeo.setAttribute('aOff', new BufferAttribute(OFF, 1))
  flowGeo.setAttribute('aSpeed', new BufferAttribute(SPD, 1))
  const flowU = { uTime: { value: 0 }, uPx: { value: 26 * dpr }, uCol: { value: C.hi } }
  const flow = new Points(flowGeo, track(new ShaderMaterial({ vertexShader: flowVert, fragmentShader: flowFrag, uniforms: flowU, transparent: true, depthWrite: false, blending: AdditiveBlending })))
  flow.frustumCulled = false
  world.add(flow)

  // ---- Burst: a bright packet of bookings races to the chosen product ---------------
  const BN = 18
  const burstGeo = track(new BufferGeometry())
  burstGeo.setAttribute('position', new BufferAttribute(new Float32Array(BN * 3), 3))
  burstGeo.setAttribute('aIdx', new BufferAttribute(Float32Array.from({ length: BN }, (_, k) => k / BN), 1))
  const burstU = { uK: { value: 0 }, uA: { value: new Vector3() }, uB: { value: new Vector3() }, uC: { value: new Vector3() }, uPx: { value: 70 * dpr }, uCol: { value: C.hi } }
  const burst = new Points(burstGeo, track(new ShaderMaterial({
    vertexShader: `
      attribute float aIdx; uniform float uK, uPx; uniform vec3 uA, uB, uC; varying float vA;
      void main(){
        float t = clamp(uK * 1.5 - aIdx * 0.5, 0.0, 1.0);
        vec3 p = mix(mix(uA, uB, t), mix(uB, uC, t), t);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uPx * (1.0 - aIdx * 0.85) / max(-mv.z, 0.1), 0.0, 48.0);
        vA = step(0.001, t) * (1.0 - step(0.999, t)) * (1.0 - aIdx);
      }`,
    fragmentShader: flowFrag.replace('varying float vA;', 'varying float vA;'), uniforms: burstU, transparent: true, depthWrite: false, blending: AdditiveBlending,
  })))
  burst.frustumCulled = false
  world.add(burst)

  // ---- Orbit rings round the core --------------------------------------------------------
  const rings = [0.62, 0.86].map((r, k) => {
    const pts = new EllipseCurve(0, 0, r, r * 0.92).getPoints(96).map((p) => new Vector3(p.x, p.y, 0))
    const ring = new LineLoop(track(new BufferGeometry().setFromPoints(pts)), track(new LineBasicMaterial({ color: k ? PAL.g500 : PAL.g300, transparent: true, opacity: k ? 0.45 : 0.6 })))
    ring.rotation.set(1.1 + k * 0.5, k * 0.7, 0)
    core.add(ring)
    return ring
  })

  // ---- Floor of points ---------------------------------------------------------------
  const pts = []
  for (let x = -7; x <= 7; x += 0.32) for (let z = -6; z <= 3; z += 0.32) pts.push(x, -1.95, z)
  const dotsU = { uPx: { value: 9 * dpr }, uTime: { value: 0 }, uCol: { value: C.mid } }
  const dotsGeo = track(new BufferGeometry()); dotsGeo.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3))
  world.add(new Points(dotsGeo, track(new ShaderMaterial({ vertexShader: dotsVert, fragmentShader: dotsFrag, uniforms: dotsU, transparent: true, depthWrite: false }))))

  // ---- Camera rig ----------------------------------------------------------------------
  const cam = { pos: new Vector3(0, 0.6, 11), look: new Vector3(0, -0.1, 0) }
  const fit = (i) => {
    const s = screens[i]
    const t = 2 * Math.tan((camera.fov * Math.PI) / 360)
    const wide = camera.aspect < 1 ? 0.84 : 0.6
    const dist = Math.max(s.h / 0.64, s.w / camera.aspect / wide) / t
    return { pos: s.base.clone().addScaledVector(s.normal, dist), look: s.base.clone() }
  }
  let active = 0, flight = null, bend = { v: 0 }, enter = reduced ? 1 : 0, enterS = enter
  const focus = (i, instant = false) => {
    active = i
    const to = fit(i)
    flight?.kill()
    if (instant || reduced) { cam.pos.copy(to.pos); cam.look.copy(to.look); return }
    const fromP = cam.pos.clone(), fromL = cam.look.clone()
    const ctrl = fromP.clone().lerp(to.pos, 0.5); ctrl.z += 2.6; ctrl.y += 0.35
    const p = { k: 0 }
    const cv = curves[i]
    burstU.uA.value.copy(cv.v0); burstU.uB.value.copy(cv.v1); burstU.uC.value.copy(cv.v2)
    gsap.fromTo(burstU.uK, { value: 0 }, { value: 1, duration: 1.3, ease: 'power2.inOut' })
    gsap.fromTo(screens[i].u.uSweep, { value: 0 }, { value: 1, duration: 1.1, delay: 1.25, ease: 'power2.inOut', onComplete: () => { screens[i].u.uSweep.value = -1 } })
    flight = gsap.to(p, {
      k: 1, duration: 1.6, ease: 'expo.inOut',
      onUpdate() {
        const k = p.k, a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k
        cam.pos.set(fromP.x * a + ctrl.x * b + to.pos.x * c, fromP.y * a + ctrl.y * b + to.pos.y * c, fromP.z * a + ctrl.z * b + to.pos.z * c)
        cam.look.copy(fromL).lerp(to.look, gsap.parseEase('power2.inOut')(k))
        bend.v = Math.sin(Math.PI * k) * 0.9
      },
    })
  }

  const resize = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight
    if (!W || !H) return
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.updateProjectionMatrix()
    if (!flight?.isActive()) { const f = fit(active); if (entered) { cam.pos.copy(f.pos); cam.look.copy(f.look) } }
  }

  // ---- Pointer ---------------------------------------------------------------------------
  const ray = new Raycaster(), ndc = new Vector2(), mouse = new Vector2(), mouseS = new Vector2()
  let hovered = -1
  const pick = (e) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(screens.map((s) => s.mesh))[0]
    return hit ? hit.object.userData.i : -1
  }
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect()
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
    if (e.pointerType !== 'mouse') return
    const h = pick(e)
    if (h !== hovered) { hovered = h; onHover?.(h); canvas.style.cursor = h >= 0 ? 'pointer' : 'default' }
  }
  let downAt = null
  const onDown = (e) => { downAt = { x: e.clientX, y: e.clientY } }
  const onUp = (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8) { downAt = null; return }
    downAt = null
    const h = pick(e)
    if (h < 0) return
    if (h === active) onSelect?.(h, { x: e.clientX, y: e.clientY })
    else onPick?.(h)
  }
  const onLeave = () => { mouse.set(0, 0); if (hovered !== -1) { hovered = -1; onHover?.(-1) } }
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointerleave', onLeave)

  // ---- Loop --------------------------------------------------------------------------------
  let visible = false, entered = false, raf = 0, last = performance.now(), time = 0
  const proj = new Vector3()
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    if (!visible) return
    if (!entered) { entered = true; focus(active) } // first sight: fly in from the overview
    time += reduced ? 0 : dt
    flowU.uTime.value = time
    dotsU.uTime.value = time
    rings[0].rotation.z = time * 0.35; rings[1].rotation.z = -time * 0.22
    // Scroll entry (21st.dev "container scroll"): the constellation arrives tilted
    // back and low, and rights itself as the section scrolls into place.
    enterS += (enter - enterS) * (1 - Math.pow(0.004, dt))
    const ke = 1 - enterS
    world.rotation.x = ke * 0.62
    world.rotation.y = ke * -0.35
    world.position.set(0, -ke * 1.1, -ke * 3.2)
    mouseS.lerp(mouse, 1 - Math.pow(0.02, dt))
    shell.rotation.y = time * 0.25; shell.rotation.x = time * 0.12
    heart.scale.setScalar(1 + Math.sin(time * 2.2) * 0.08)
    halo.quaternion.copy(camera.quaternion)

    const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
    const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1)
    camera.position.copy(cam.pos).addScaledVector(right, mouseS.x * 0.22).addScaledVector(up, -mouseS.y * 0.14)
    camera.lookAt(cam.look)
    camera.updateMatrixWorld()

    world.updateMatrixWorld()
    const W = canvas.clientWidth, H = canvas.clientHeight
    screens.forEach((s, i) => {
      s.g.position.y = s.base.y + Math.sin(time * 0.7 + i * 1.7) * 0.025
      s.g.rotation.y = SLOTS[i % SLOTS.length].yaw + mouseS.x * 0.09 * s.u.uFocus.value
      s.g.rotation.x = mouseS.y * 0.06 * s.u.uFocus.value
      const isA = i === active ? 1 : 0
      s.u.uFocus.value += (isA - s.u.uFocus.value) * (1 - Math.pow(0.03, dt))
      s.hover += ((i === hovered ? 1 : 0) - s.hover) * (1 - Math.pow(0.01, dt))
      s.u.uHover.value = s.hover
      s.u.uBend.value = bend.v
      s.glowU.uK.value = s.u.uFocus.value
      s.mesh.position.z = s.hover * 0.06
      const el = labels[i]
      if (el) {
        proj.set(-s.w / 2, s.h / 2 + 0.1, 0); s.g.localToWorld(proj); proj.project(camera)
        const on = proj.z < 1 && Math.abs(proj.x) < 1.2 && Math.abs(proj.y) < 1.2
        el.style.transform = `translate3d(${((proj.x + 1) / 2) * W}px, ${((1 - proj.y) / 2) * H}px, 0)`
        el.style.opacity = on ? '' : '0'
      }
    })
    const cl = labels[screens.length]
    if (cl) {
      proj.set(0, -0.62, 0); core.localToWorld(proj); proj.project(camera)
      cl.style.transform = `translate3d(${((proj.x + 1) / 2) * W}px, ${((1 - proj.y) / 2) * H}px, 0) translateX(-50%)`
      cl.style.opacity = proj.z < 1 && Math.abs(proj.x) < 1.1 && Math.abs(proj.y) < 1.1 ? '' : '0'
    }
    renderer.render(scene, camera)
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { rootMargin: '10%' })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()
  if (reduced) focus(0, true)
  raf = requestAnimationFrame(loop)

  return {
    setEnter: (v) => { enter = reduced ? 1 : v },
    focus: (i) => { if (i !== active || !entered) { if (entered) focus(i); else active = i } },
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); flight?.kill()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      disposables.forEach((d) => d.dispose?.())
      renderer.dispose()
    },
  }
}
