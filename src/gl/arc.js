import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh, Group, DoubleSide,
  TextureLoader, SRGBColorSpace, LinearMipmapLinearFilter, Raycaster, Vector2, Vector3, Color,
} from 'three'
import { prewarmTexture, precompile } from './warm'

/**
 * Projects as an endless arc of film frames. Every cover keeps its own aspect ratio
 * at one shared height, so nothing is cropped and no frame dominates. Drag, throw,
 * trackpad-swipe or page-scroll it: in motion the frame passing the centre swells
 * toward you and the picture splits into colour; at rest the strip eases flat and
 * snaps a cover to the centre. A soft reflection sits on the floor beneath.
 */

const vert = /* glsl */ `
  uniform float uBend;
  varying vec2 vUv;
  void main(){
    vUv = uv;
    vec3 p = position;
    p.z += uBend * (1.0 - pow(uv.x * 2.0 - 1.0, 2.0)) * 0.12;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const frag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReady, uFocus, uHover, uSplit, uReflect;
  uniform vec2 uSize;
  uniform vec3 uBg, uAccent;
  varying vec2 vUv;
  float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main(){
    vec2 p = (vUv - 0.5) * uSize;
    float d = box(p, uSize * 0.5, 0.03);
    float aa = fwidth(d);
    float mask = 1.0 - smoothstep(-aa, aa, d);
    vec2 off = vec2(uSplit * 0.018, 0.0);
    vec3 tex = vec3(texture2D(uMap, vUv + off).r, texture2D(uMap, vUv).g, texture2D(uMap, vUv - off).b);
    vec3 col = mix(uBg * 1.4 + 0.02, tex, uReady);
    col = mix(mix(uBg, col, 0.55), col, uFocus);
    col += uHover * 0.05;
    float rim = smoothstep(aa * 3.0, 0.0, abs(d)) * max(uFocus * 0.6, uHover);
    col = mix(col, uAccent, rim * 0.6);
    float a = mask;
    if (uReflect > 0.5) { a *= smoothstep(0.55, 0.0, vUv.y) * 0.2; col = mix(uBg, col, 0.8); }
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`

export function createArc(canvas, items, { onActive, onSelect, onHover, reduced = false, autoplay = 3.4 } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  const dpr = Math.min(window.devicePixelRatio, 2)
  renderer.setPixelRatio(dpr)
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 80)
  const group = new Group()
  scene.add(group)

  const H = 1, GAP = 0.2, K = 0.055
  const bg = new Vector3(), accent = new Vector3()
  const loader = new TextureLoader()
  const aniso = renderer.capabilities.getMaxAnisotropy()

  let acc = 0
  const cards = items.map((it, i) => {
    const w = H * it.ratio
    const x = acc + w / 2
    acc += w + GAP
    const geo = new PlaneGeometry(w, H, 24, 1)
    const mk = (reflect) => new ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, side: DoubleSide,
      uniforms: {
        uMap: { value: null }, uReady: { value: 0 }, uFocus: { value: 0 }, uHover: { value: 0 }, uSplit: { value: 0 },
        uBend: { value: 0 }, uReflect: { value: reflect ? 1 : 0 }, uSize: { value: new Vector2(w, H) },
        uBg: { value: bg }, uAccent: { value: accent },
      },
    })
    const mesh = new Mesh(geo, mk(false))
    const refl = new Mesh(geo, mk(true))
    refl.scale.y = -1
    mesh.userData = { i, x, w }
    group.add(mesh, refl)
    loader.load(it.src, (t) => {
      t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; t.minFilter = LinearMipmapLinearFilter
      mesh.material.uniforms.uMap.value = t
      refl.material.uniforms.uMap.value = t
      prewarmTexture(renderer, t)
      const s = performance.now()
      const fade = () => {
        const k = Math.min((performance.now() - s) / 600, 1)
        mesh.material.uniforms.uReady.value = k; refl.material.uniforms.uReady.value = k
        if (k < 1) requestAnimationFrame(fade)
      }
      fade()
    })
    return { mesh, refl }
  })
  const L = acc
  const wrap = (s) => s - L * Math.floor((s + L / 2) / L)

  const readTheme = () => {
    const cs = getComputedStyle(document.documentElement)
    const toLin = (v) => { const [r, g, b] = v.split(',').map((x) => parseFloat(x) / 255); const c = new Color().setRGB(r, g, b, 'srgb'); return [c.r, c.g, c.b] }
    bg.set(...toLin(cs.getPropertyValue('--gl-bg')))
    accent.set(...toLin(cs.getPropertyValue('--gl-accent')))
  }

  let pxToWorld = 0.003
  const resize = () => {
    const W = canvas.clientWidth, Hh = canvas.clientHeight
    if (!W || !Hh) return
    renderer.setSize(W, Hh, false)
    camera.aspect = W / Hh
    const t = 2 * Math.tan((camera.fov * Math.PI) / 360)
    const frac = W < 700 ? 0.5 : 0.5
    const dist = Math.max(H / frac / t, (W < 700 ? 1.7 : 2.2) / 0.92 / t / camera.aspect)
    camera.position.set(0, 0.12, dist)
    camera.lookAt(0, -0.12, 0)
    camera.updateProjectionMatrix()
    pxToWorld = (dist * t * camera.aspect) / W
  }

  // ---- State -----------------------------------------------------------------
  let target = cards[0].mesh.userData.x, current = target, vel = 0
  let dragging = false, downX = 0, lastX = 0, lastT = 0, moved = 0, flick = 0, idle = 0
  let hovered = -1, active = -1
  const ray = new Raycaster(), ndc = new Vector2()
  const pick = (e) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(cards.map((c) => c.mesh))[0]
    return hit ? hit.object.userData.i : -1
  }
  const nearestOf = (i) => { const x = cards[i].mesh.userData.x; return x + L * Math.round((current - x) / L) }
  const snap = () => {
    let best = 0, bd = Infinity
    cards.forEach((c, i) => { const d = Math.abs(wrap(c.mesh.userData.x - target)); if (d < bd) { bd = d; best = i } })
    target = cards[best].mesh.userData.x + L * Math.round((target - cards[best].mesh.userData.x) / L)
  }

  const onDown = (e) => {
    dragging = true; downX = lastX = e.clientX; lastT = performance.now(); moved = 0; flick = 0
    canvas.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e) => {
    if (dragging) {
      const dx = e.clientX - lastX
      const now = performance.now()
      moved = Math.max(moved, Math.abs(e.clientX - downX))
      target -= dx * pxToWorld * 1.4
      flick = (-dx * pxToWorld * 1.4) / Math.max((now - lastT) / 1000, 0.008)
      lastX = e.clientX; lastT = now; idle = 0
    } else if (e.pointerType === 'mouse') {
      const h = pick(e)
      if (h !== hovered) { hovered = h; onHover?.(h); canvas.style.cursor = h >= 0 ? 'pointer' : 'grab' }
    }
  }
  const onUp = (e) => {
    if (!dragging) return
    dragging = false
    if (moved < 6) {
      const h = pick(e)
      if (h >= 0) { if (h === active) onSelect?.(h); else { target = nearestOf(h); idle = 1 } }
    } else {
      target += Math.max(-4, Math.min(4, flick * 0.22))
    }
  }
  const onWheel = (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    e.preventDefault()
    target += e.deltaX * pxToWorld * 1.2; idle = 0
  }
  let inside = false, auto = 0
  const onEnter = () => { inside = true }
  const onLeave = () => { inside = false; if (hovered !== -1) { hovered = -1; onHover?.(-1) } }

  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('pointerenter', onEnter)
  canvas.addEventListener('wheel', onWheel, { passive: false })

  // ---- Loop -------------------------------------------------------------------
  let visible = false, raf = 0, last = performance.now()
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    if (!visible) return
    // page scroll nudges the strip, so it's alive even without touching it
    if (!dragging) { idle += dt; if (idle > 0.35 && idle - dt <= 0.35) snap() }
    // Autoplay: advance one cover every few seconds; pauses while the pointer is on
    // the strip, while dragging, and for a while after any interaction.
    if (!reduced && autoplay && !dragging && !inside && !document.hidden) {
      auto += dt
      if (auto > autoplay && idle > autoplay) { auto = 0; const keep = idle; api.step(1); idle = keep }
    } else auto = 0
    const prev = current
    current += (target - current) * (reduced ? 1 : 1 - Math.pow(dragging ? 0.0001 : 0.0022, dt))
    vel += ((current - prev) / Math.max(dt, 0.001) - vel) * 0.2
    const speed = Math.min(Math.abs(vel), 6)

    let best = 0, bd = Infinity
    cards.forEach(({ mesh, refl }, i) => {
      const { x, w } = mesh.userData
      const s = wrap(x - current)
      if (Math.abs(s) < bd) { bd = Math.abs(s); best = i }
      const near = Math.exp(-(s * s) / 1.4)
      const swell = reduced ? 0 : near * speed * 0.09 - (1 - near) * speed * 0.03
      const z = -K * s * s * 3 + swell
      const u = mesh.material.uniforms
      u.uHover.value += ((i === hovered ? 1 : 0) - u.uHover.value) * 0.15
      const lift = u.uHover.value * 0.035
      mesh.position.set(s, lift, z)
      mesh.rotation.y = Math.atan(2 * K * 3 * s)
      refl.position.set(s, -H - 0.06 - lift, z)
      refl.rotation.y = mesh.rotation.y
      const focus = Math.max(0, 1 - Math.abs(s) / (w * 0.5 + 0.9))
      const split = reduced ? 0 : Math.max(-1, Math.min(1, vel * 0.18))
      for (const m of [mesh, refl]) {
        const v = m.material.uniforms
        v.uFocus.value = focus; v.uSplit.value = split; v.uBend.value = reduced ? 0 : Math.max(-1.5, Math.min(1.5, vel * 0.25))
        v.uHover.value = u.uHover.value
      }
      const vis = Math.abs(s) < 6
      mesh.visible = refl.visible = vis
    })
    if (best !== active) { active = best; onActive?.(best) }
    renderer.render(scene, camera)
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { rootMargin: '15%' })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  window.addEventListener('themechange', readTheme)
  readTheme(); resize()
  precompile(renderer, scene, camera)
  raf = requestAnimationFrame(loop)

  const api = {
    goTo(i) { target = nearestOf(i); idle = 1 },
    step(d) { const n = ((active + d) % items.length + items.length) % items.length; target = nearestOf(n); if (d > 0 && target < current) target += L; if (d < 0 && target > current) target -= L; idle = 1 },
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      window.removeEventListener('themechange', readTheme)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointerenter', onEnter)
      canvas.removeEventListener('wheel', onWheel)
      cards.forEach(({ mesh, refl }) => { mesh.geometry.dispose(); mesh.material.uniforms.uMap.value?.dispose(); mesh.material.dispose(); refl.material.dispose() })
      renderer.dispose()
    },
  }
  return api
}
