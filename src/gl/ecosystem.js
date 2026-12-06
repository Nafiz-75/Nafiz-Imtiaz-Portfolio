import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh, Group, DoubleSide,
  CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, Raycaster, Vector2, Vector3, Color,
  BufferGeometry, BufferAttribute, Points, Line, LineBasicMaterial, IcosahedronGeometry, MeshBasicMaterial,
  AdditiveBlending, EllipseCurve, LineLoop,
} from 'three'
import { gsap } from 'gsap'
import { prewarmTexture, precompile } from './warm'

/**
 * Obaknil as one ecosystem, staged as a 3D carousel ring. The four product screens ride
 * a ring around the platform core; choosing one turns the whole ring, so every screen
 * travels its own arc in depth. While moving, the glass bends and slices like film in a
 * gate. On arrival, colour blooms out from the centre of the chosen screen behind a
 * palette rim, a glare sweeps across it, and a packet of bookings races down its cable.
 */

const PAL = { g900: '#1b2e1f', g700: '#2d4a32', g500: '#4f7942', g300: '#7fa66a', g100: '#b9d4a3', g50: '#eef5e6' }
const lin = (hex) => new Color().setStyle(hex)

const screenVert = /* glsl */ `
  uniform float uBend, uVel, uTime;
  uniform vec2 uSize;
  varying vec2 vUv;
  void main(){
    vUv = uv;
    vec3 p = position;
    float u = uv.x * 2.0 - 1.0;
    p.z -= uBend * (1.0 - u * u) * 0.14 * uSize.x;
    p.z += sin(uv.x * 9.0 - uTime * 6.0) * abs(uVel) * 0.035 * uSize.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const screenFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReady, uFocus, uHover, uBox, uSweep, uVel, uTime;
  uniform vec2 uSize;
  uniform vec3 uBg, uHi, uMid;
  varying vec2 vUv;
  float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  float hash(float n){ return fract(sin(n) * 43758.5453); }
  void main(){
    // film-gate slices while the ring turns
    float v = abs(uVel);
    float row = floor(vUv.y * 22.0);
    vec2 uv = vUv;
    uv.x += (hash(row + floor(uTime * 12.0)) - 0.5) * v * 0.05;
    vec4 t = texture2D(uMap, uv);
    vec3 col = t.rgb;
    // palette ghosting (100 / 500) instead of an RGB split
    float sp = v * 0.012;
    float gA = texture2D(uMap, uv + vec2(sp, 0.0)).a, gB = texture2D(uMap, uv - vec2(sp, 0.0)).a;
    col += uHi * max(gA - t.a, 0.0) * 0.6 + uMid * max(gB - t.a, 0.0) * 0.6;

    // boot: the screen loads top-down behind a scan line
    float line = 1.0 - uReady * 1.15;
    float reveal = smoothstep(line, line + 0.06, vUv.y);
    float scan = smoothstep(0.05, 0.0, abs(vUv.y - line - 0.03)) * (1.0 - step(0.999, uReady));

    // colour blooms out from the centre as the screen takes focus
    vec2 q = (vUv - 0.5) * uSize / max(uSize.x, uSize.y);
    float r = length(q) / 0.72;
    float f = uFocus * 1.25;
    float bloom = smoothstep(f, f - 0.18, r);
    float rim = smoothstep(0.09, 0.0, abs(r - f + 0.05)) * (1.0 - step(0.995, uFocus)) * step(0.02, uFocus);
    float grey = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 dim = mix(vec3(grey), col, 0.2) * 0.42 + uBg * 0.5;
    col = mix(dim, col, bloom);
    col += uHi * rim * 0.55;
    col += uHover * 0.05 + uHi * scan;

    float g = smoothstep(0.16, 0.0, abs(vUv.x + (1.0 - vUv.y) * 0.45 - uSweep * 1.6 + 0.2));
    col += uHi * g * 0.3 * step(0.0, uSweep) * (1.0 - step(1.0, uSweep));

    if (uBox > 0.5) {
      vec2 p = (vUv - 0.5) * uSize;
      float d = box(p, uSize * 0.5, 0.035);
      float aa = fwidth(d);
      float edge = smoothstep(aa * 2.5, 0.0, abs(d)) * max(uFocus * 0.75, uHover);
      col = mix(col, uHi, edge * 0.75);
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
const planeVert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }'

// Bookings flow along live cables: endpoints are uniforms, so the cables follow the ring.
const flowVert = /* glsl */ `
  attribute float aCable, aBack, aOff, aSpeed;
  uniform vec3 uCore, uMid[4], uEnd[4];
  uniform float uTime, uPx;
  varying float vA;
  void main(){
    int c = int(aCable + 0.5);
    vec3 m = uMid[0], e = uEnd[0];
    if (c == 1) { m = uMid[1]; e = uEnd[1]; } else if (c == 2) { m = uMid[2]; e = uEnd[2]; } else if (c == 3) { m = uMid[3]; e = uEnd[3]; }
    vec3 a = mix(uCore, e, aBack), b = mix(e, uCore, aBack);
    float t = fract(aOff + uTime * aSpeed);
    vec3 p = mix(mix(a, m, t), mix(m, b, t), t);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(uPx / max(-mv.z, 0.1), 0.0, 22.0);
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
    gl_PointSize = clamp(uPx / max(-mv.z, 0.1), 0.0, 20.0);
    vA = smoothstep(8.0, 2.0, length(position.xz - vec2(0.0, -2.0)));
  }
`
const dotsFrag = /* glsl */ `
  uniform vec3 uCol;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uCol, smoothstep(0.5, 0.2, d) * vA * 0.5);
    #include <colorspace_fragment>
  }
`

// ---- Texture composition: each product drawn into its device chrome ------------
// decode() runs off the main thread, so drawImage below doesn't decode synchronously
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => i.decode().catch(() => {}).then(() => res(i)); i.onerror = rej; i.src = src })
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

const BW = 2.3, BH = 1.4 // every screen is contain-fitted into this box
const wrap = (v, n) => { const m = ((v % n) + n) % n; return m > n / 2 ? m - n : m } // (-n/2, n/2]

export function createEcosystem(canvas, items, { labels = [], onPick, onSelect, onHover, reduced = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  const dpr = Math.min(window.devicePixelRatio, 1.75)
  renderer.setPixelRatio(dpr)
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 60)
  const world = new Group(); scene.add(world)
  const aniso = renderer.capabilities.getMaxAnisotropy()
  const C = { bg: lin(PAL.g900), hi: lin(PAL.g100), mid: lin(PAL.g300), deep: lin(PAL.g500) }
  const N = items.length
  const disposables = []
  const track = (...o) => { disposables.push(...o); return o[0] }
  const ring = { sx: 2.6, sz: 1.7, lift: 0.95 }
  const core = new Vector3(0, 0.05, -ring.sz)
  const timeU = { value: 0 }

  // Ring position for a signed slot offset d (0 = front and centre).
  const place = (d, out) => {
    const a = (d / N) * Math.PI * 2
    out.x = Math.sin(a) * ring.sx
    out.z = -(1 - Math.cos(a)) * ring.sz
    out.y = (1 - Math.cos(a)) * 0.5 * ring.lift
    out.yaw = -Math.sin(a) * 0.62
    return out
  }

  // ---- Screens ------------------------------------------------------------------
  const screens = items.map((it, i) => {
    const r = it.ratio
    const h = Math.min(BH, BW / r), w = h * r
    const g = new Group()
    const u = {
      uMap: { value: null }, uReady: { value: 0 }, uFocus: { value: 0 }, uHover: { value: 0 }, uBend: { value: 0 }, uVel: { value: 0 }, uTime: timeU,
      uBox: { value: it.kind === 'phone' ? 0 : 1 }, uSweep: { value: -1 }, uSize: { value: new Vector2(w, h) }, uBg: { value: C.bg }, uHi: { value: C.hi }, uMid: { value: C.deep },
    }
    const mesh = new Mesh(track(new PlaneGeometry(w, h, 40, 1)), track(new ShaderMaterial({
      vertexShader: screenVert, fragmentShader: screenFrag, uniforms: u, transparent: true, side: DoubleSide, depthWrite: false,
    })))
    mesh.userData.i = i
    const glowU = { uCol: { value: C.deep }, uK: { value: 0 } }
    const glow = new Mesh(track(new PlaneGeometry(w * 1.7, h * 1.9)), track(new ShaderMaterial({
      vertexShader: planeVert, fragmentShader: glowFrag, uniforms: glowU, transparent: true, depthWrite: false, blending: AdditiveBlending,
    })))
    glow.position.z = -0.08
    g.add(glow, mesh)
    world.add(g)
    const make = it.kind === 'phone' ? phonesCanvas(it.srcs) : browserCanvas(it.srcs[0], it.host)
    make.then((cv) => {
      const t = track(new CanvasTexture(cv)); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; t.minFilter = LinearMipmapLinearFilter
      u.uMap.value = t
      prewarmTexture(renderer, t)
      gsap.to(u.uReady, { value: 1, duration: reduced ? 0 : 1.4, delay: reduced ? 0 : 0.15 * i, ease: 'power2.inOut' })
    }).catch(() => {})
    return { g, mesh, u, glowU, w, h, hover: 0, at: { x: 0, y: 0, z: 0, yaw: 0 }, d: 0 }
  })

  // ---- Core: the platform every product plugs into ---------------------------------
  const coreG = new Group(); coreG.position.copy(core); world.add(coreG)
  const shell = new Mesh(track(new IcosahedronGeometry(0.34, 1)), track(new MeshBasicMaterial({ color: PAL.g300, wireframe: true, transparent: true, opacity: 0.55 })))
  const heart = new Mesh(track(new IcosahedronGeometry(0.13, 2)), track(new MeshBasicMaterial({ color: PAL.g100 })))
  const halo = new Mesh(track(new PlaneGeometry(2.4, 2.4)), track(new ShaderMaterial({
    vertexShader: planeVert, fragmentShader: glowFrag, uniforms: { uCol: { value: C.mid }, uK: { value: 0.9 } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
  })))
  coreG.add(halo, shell, heart)
  const rings = [0.62, 0.9].map((r, k) => {
    const pts = new EllipseCurve(0, 0, r, r * 0.92).getPoints(96).map((p) => new Vector3(p.x, p.y, 0))
    const l = new LineLoop(track(new BufferGeometry().setFromPoints(pts)), track(new LineBasicMaterial({ color: k ? PAL.g500 : PAL.g300, transparent: true, opacity: k ? 0.45 : 0.6 })))
    l.rotation.set(1.1 + k * 0.5, k * 0.7, 0)
    coreG.add(l)
    return l
  })

  // ---- Cables (rebuilt every frame as the ring turns) --------------------------------
  const SEG = 32
  const ends = screens.map(() => new Vector3()), mids = screens.map(() => new Vector3())
  const cableMat = track(new LineBasicMaterial({ color: PAL.g500, transparent: true, opacity: 0.45 }))
  const cables = screens.map(() => {
    const geo = track(new BufferGeometry()); geo.setAttribute('position', new BufferAttribute(new Float32Array((SEG + 1) * 3), 3))
    const l = new Line(geo, cableMat); l.frustumCulled = false; world.add(l); return l
  })
  const bez = (a, m, b, t, o) => { const u = 1 - t; o[0] = u * u * a.x + 2 * u * t * m.x + t * t * b.x; o[1] = u * u * a.y + 2 * u * t * m.y + t * t * b.y; o[2] = u * u * a.z + 2 * u * t * m.z + t * t * b.z; return o }
  const tmp = [0, 0, 0]

  const PER = reduced ? 0 : 40
  const n = PER * N
  const flowGeo = track(new BufferGeometry())
  flowGeo.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3))
  flowGeo.setAttribute('aCable', new BufferAttribute(Float32Array.from({ length: n }, (_, j) => Math.floor(j / Math.max(PER, 1))), 1))
  flowGeo.setAttribute('aBack', new BufferAttribute(Float32Array.from({ length: n }, (_, j) => (j % 3 === 0 ? 1 : 0)), 1))
  flowGeo.setAttribute('aOff', new BufferAttribute(Float32Array.from({ length: n }, () => Math.random()), 1))
  flowGeo.setAttribute('aSpeed', new BufferAttribute(Float32Array.from({ length: n }, () => 0.12 + Math.random() * 0.14), 1))
  const flowU = { uTime: timeU, uPx: { value: 24 * dpr }, uCol: { value: C.hi }, uCore: { value: core }, uMid: { value: mids }, uEnd: { value: ends } }
  const flow = new Points(flowGeo, track(new ShaderMaterial({ vertexShader: flowVert, fragmentShader: flowFrag, uniforms: flowU, transparent: true, depthWrite: false, blending: AdditiveBlending })))
  flow.frustumCulled = false
  world.add(flow)

  // ---- Burst: a bright packet of bookings races to the chosen product ---------------
  const BN = 18
  const burstGeo = track(new BufferGeometry())
  burstGeo.setAttribute('position', new BufferAttribute(new Float32Array(BN * 3), 3))
  burstGeo.setAttribute('aIdx', new BufferAttribute(Float32Array.from({ length: BN }, (_, k) => k / BN), 1))
  const burstU = { uK: { value: 0 }, uA: { value: core }, uB: { value: new Vector3() }, uC: { value: new Vector3() }, uPx: { value: 64 * dpr }, uCol: { value: C.hi } }
  const burst = new Points(burstGeo, track(new ShaderMaterial({
    vertexShader: `
      attribute float aIdx; uniform float uK, uPx; uniform vec3 uA, uB, uC; varying float vA;
      void main(){
        float t = clamp(uK * 1.5 - aIdx * 0.5, 0.0, 1.0);
        vec3 p = mix(mix(uA, uB, t), mix(uB, uC, t), t);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uPx * (1.0 - aIdx * 0.85) / max(-mv.z, 0.1), 0.0, 44.0);
        vA = step(0.001, t) * (1.0 - step(0.999, t)) * (1.0 - aIdx);
      }`,
    fragmentShader: flowFrag, uniforms: burstU, transparent: true, depthWrite: false, blending: AdditiveBlending,
  })))
  burst.frustumCulled = false
  world.add(burst)

  // ---- Floor of points ---------------------------------------------------------------
  const pts = []
  for (let x = -8; x <= 8; x += 0.34) for (let z = -7; z <= 2.5; z += 0.34) pts.push(x, -1.3, z)
  const dotsU = { uPx: { value: 9 * dpr }, uTime: timeU, uCol: { value: C.mid } }
  const dotsGeo = track(new BufferGeometry()); dotsGeo.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3))
  world.add(new Points(dotsGeo, track(new ShaderMaterial({ vertexShader: dotsVert, fragmentShader: dotsFrag, uniforms: dotsU, transparent: true, depthWrite: false }))))

  // ---- Camera: fixed framing, the ring does the moving -------------------------------
  const cam = { pos: new Vector3(0, 0.55, 8), look: new Vector3(0, 0.16, 0) }
  const frame = () => {
    const t = 2 * Math.tan((camera.fov * Math.PI) / 360)
    const narrow = camera.aspect < 1
    const fillW = narrow ? 0.84 : 0.6
    const dist = Math.max(BH / 0.6, BW / camera.aspect / fillW) / t
    const halfW = (dist * t * camera.aspect) / 2
    ring.sx = narrow ? halfW * 1.6 : Math.min(halfW * 1.08, 3.4)
    cam.pos.set(0, 0.32 + dist * 0.06, dist)
  }

  // ---- Ring motion ---------------------------------------------------------------------
  let active = 0, target = 0
  const rot = { cur: 0 }
  let spin = null, arrival = null, vel = 0, prevCur = 0
  const arrive = (i) => {
    burstU.uB.value.copy(mids[i]); burstU.uC.value.copy(ends[i])
    gsap.fromTo(burstU.uK, { value: 0 }, { value: 1, duration: 1.1, ease: 'power2.inOut' })
    gsap.fromTo(screens[i].u.uSweep, { value: 0 }, { value: 1, duration: 1.1, delay: 0.55, ease: 'power2.inOut', onComplete: () => { screens[i].u.uSweep.value = -1 } })
  }
  const focus = (i) => {
    const step = wrap(i - active, N) // shortest way round
    active = i
    target += step
    spin?.kill(); arrival?.kill()
    if (reduced) { rot.cur = target; return }
    spin = gsap.to(rot, { cur: target, duration: 1.3 + Math.abs(step) * 0.15, ease: 'expo.inOut' })
    arrival = gsap.delayedCall(0.75, () => arrive(i))
  }

  const resize = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight
    if (!W || !H) return
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.updateProjectionMatrix()
    frame()
  }

  // ---- Pointer ---------------------------------------------------------------------------
  const ray = new Raycaster(), ndc = new Vector2(), mouse = new Vector2(), mouseS = new Vector2()
  let hovered = -1
  const pick = (e) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hits = ray.intersectObjects(screens.map((s) => s.mesh))
    hits.sort((a, b) => Math.abs(screens[a.object.userData.i].d) - Math.abs(screens[b.object.userData.i].d)) // the frontmost wins
    return hits[0] ? hits[0].object.userData.i : -1
  }
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect()
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
    if (e.pointerType !== 'mouse') return
    const h = pick(e)
    if (h !== hovered) { hovered = h; onHover?.(h); canvas.style.cursor = h >= 0 ? 'pointer' : 'grab' }
  }
  let downAt = null
  const onDown = (e) => { downAt = { x: e.clientX, y: e.clientY } }
  const onUp = (e) => {
    if (!downAt) return
    const dx = e.clientX - downAt.x, dy = e.clientY - downAt.y
    downAt = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { onPick?.((((active + (dx < 0 ? 1 : -1)) % N) + N) % N); return } // swipe turns the ring
    if (Math.hypot(dx, dy) > 8) return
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
  let enter = reduced ? 1 : 0, enterS = enter
  const proj = new Vector3(), right = new Vector3(), up = new Vector3()
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    if (!visible) return
    time += reduced ? 0 : dt
    timeU.value = time
    rings[0].rotation.z = time * 0.35; rings[1].rotation.z = -time * 0.22
    shell.rotation.y = time * 0.25; shell.rotation.x = time * 0.12
    heart.scale.setScalar(1 + Math.sin(time * 2.2) * 0.08)
    halo.quaternion.copy(camera.quaternion)

    // ring velocity drives the bend, the wave and the film-gate slicing
    const v = dt > 0 ? (rot.cur - prevCur) / dt : 0; prevCur = rot.cur
    vel += (v - vel) * (1 - Math.pow(0.0005, dt))
    const vk = Math.max(-1, Math.min(1, vel * 0.45))

    // scroll entry: the ring arrives tilted back and low, and rights itself
    enterS += (enter - enterS) * (1 - Math.pow(0.004, dt))
    const ke = 1 - enterS
    mouseS.lerp(mouse, 1 - Math.pow(0.02, dt))
    world.rotation.x = ke * 0.55
    world.rotation.y = ke * -0.4 + mouseS.x * 0.05
    world.position.set(0, -ke * 1.1, -ke * 3)

    right.setFromMatrixColumn(camera.matrixWorld, 0)
    up.setFromMatrixColumn(camera.matrixWorld, 1)
    camera.position.copy(cam.pos).addScaledVector(right, mouseS.x * 0.18).addScaledVector(up, -mouseS.y * 0.12)
    camera.lookAt(cam.look)
    camera.updateMatrixWorld()

    const W = canvas.clientWidth, H = canvas.clientHeight
    const settled = Math.abs(rot.cur - target) < 0.3
    screens.forEach((s, i) => {
      s.d = wrap(i - rot.cur, N)
      const a = place(s.d, s.at)
      const ad = Math.abs(s.d)
      const isA = i === active
      s.g.position.set(a.x, a.y + Math.sin(time * 0.7 + i * 1.7) * 0.02, a.z)
      s.g.rotation.y = a.yaw + (isA ? mouseS.x * 0.08 : 0)
      s.g.rotation.x = isA ? mouseS.y * 0.05 : 0
      s.g.renderOrder = 10 - Math.round(ad * 2)
      const want = isA && settled ? 1 : 0
      s.u.uFocus.value += (want - s.u.uFocus.value) * (1 - Math.pow(want ? 0.12 : 0.0005, dt))
      s.hover += ((i === hovered ? 1 : 0) - s.hover) * (1 - Math.pow(0.01, dt))
      s.u.uHover.value = s.hover
      s.u.uVel.value = vk
      s.u.uBend.value = Math.abs(vk) * 0.9
      s.glowU.uK.value = s.u.uFocus.value
      s.mesh.position.z = s.hover * 0.06
      ends[i].set(a.x, a.y, a.z - 0.06)
      mids[i].copy(core).lerp(ends[i], 0.5); mids[i].y -= 0.55; mids[i].z -= 0.4
      const arr = cables[i].geometry.attributes.position
      for (let k = 0; k <= SEG; k++) { bez(core, mids[i], ends[i], k / SEG, tmp); arr.setXYZ(k, tmp[0], tmp[1], tmp[2]) }
      arr.needsUpdate = true
      const el = labels[i]
      if (el) {
        s.g.updateMatrixWorld()
        proj.set(-s.w / 2, s.h / 2 + 0.1, 0); s.g.localToWorld(proj); proj.project(camera)
        const on = proj.z < 1 && Math.abs(proj.x) < 1.15 && Math.abs(proj.y) < 1.2 && ad < 1.4
        el.style.transform = `translate3d(${((proj.x + 1) / 2) * W}px, ${((1 - proj.y) / 2) * H}px, 0)`
        el.style.opacity = on ? String(Math.max(0, 1 - ad * 0.5)) : '0'
      }
    })
    if (burstU.uK.value > 0 && burstU.uK.value < 1) { burstU.uB.value.copy(mids[active]); burstU.uC.value.copy(ends[active]) }
    if (!entered) { entered = true; arrive(active) }
    renderer.render(scene, camera)
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { rootMargin: '10%' })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()
  precompile(renderer, scene, camera)
  raf = requestAnimationFrame(loop)

  return {
    setEnter: (v) => { enter = reduced ? 1 : v },
    focus: (i) => { if (i !== active) focus(i) },
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); spin?.kill(); arrival?.kill()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      disposables.forEach((d) => d.dispose?.())
      renderer.dispose()
    },
  }
}
