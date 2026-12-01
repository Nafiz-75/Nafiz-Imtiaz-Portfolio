import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh, Group,
  TextureLoader, SRGBColorSpace, Raycaster, Vector2, Vector3, Color, LinearMipmapLinearFilter,
} from 'three'

/**
 * Project ring: covers mounted on a cylinder. The front card is presented flat
 * and at full brightness (the real image, never cropped — planes take each
 * image's own aspect ratio). Cards only bend while the ring is moving, and
 * settle back to perfectly flat at rest.
 */

const vert = /* glsl */ `
  uniform float uBend;
  varying vec2 vUv;
  void main(){
    vUv = uv;
    vec3 p = position;
    p.z -= uBend * (p.x * p.x) * 0.35;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const frag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReady;
  uniform float uFace;
  uniform float uHover;
  uniform vec2 uSize;
  uniform float uRadius;
  uniform vec3 uBase;
  varying vec2 vUv;
  float roundedBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main(){
    vec2 p = (vUv - 0.5) * uSize;
    float d = roundedBox(p, uSize * 0.5, uRadius);
    float aa = fwidth(d);
    float mask = 1.0 - smoothstep(-aa, aa, d);
    vec3 tex = texture2D(uMap, vUv).rgb;
    vec3 col = mix(uBase, tex, uReady);
    // Cards turned away dim toward the base tone; the front card is untouched.
    col = mix(uBase, col, mix(0.28, 1.0, uFace));
    col += uHover * 0.04;
    gl_FragColor = vec4(col, mask * mix(0.35, 1.0, uFace));
    #include <colorspace_fragment>
  }
`

export function createRing(canvas, items, { onActive, onSelect, onHover, reduced = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  const group = new Group()
  scene.add(group)

  const N = items.length
  const BOX_W = 1.6, BOX_H = 1.0
  const R = (N * BOX_W * 1.1) / (Math.PI * 2)
  const step = (Math.PI * 2) / N
  const loader = new TextureLoader()
  const maxAniso = renderer.capabilities.getMaxAnisotropy()

  const cards = items.map((it, i) => {
    const ratio = it.ratio
    const w = ratio >= BOX_W / BOX_H ? BOX_W : BOX_H * ratio
    const h = ratio >= BOX_W / BOX_H ? BOX_W / ratio : BOX_H
    const geo = new PlaneGeometry(w, h, 24, 1)
    const mat = new ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true,
      uniforms: {
        uMap: { value: null }, uReady: { value: 0 }, uFace: { value: 1 }, uHover: { value: 0 },
        uBend: { value: 0 }, uSize: { value: new Vector2(w, h) }, uRadius: { value: 0.045 },
        uBase: { value: hexToVec(it.base) },
      },
    })
    const mesh = new Mesh(geo, mat)
    const a = i * step
    mesh.position.set(Math.sin(a) * R, 0, Math.cos(a) * R)
    mesh.rotation.y = a
    mesh.userData.index = i
    group.add(mesh)
    return mesh
  })

  // Textures stream in nearest-first so the visible card is never waiting.
  const loadTex = (i) => {
    const m = cards[i]
    if (m.userData.loading) return
    m.userData.loading = true
    loader.load(items[i].src, (t) => {
      t.colorSpace = SRGBColorSpace
      t.anisotropy = maxAniso
      t.minFilter = LinearMipmapLinearFilter
      m.material.uniforms.uMap.value = t
      const start = performance.now()
      const fade = () => {
        const k = Math.min((performance.now() - start) / 500, 1)
        m.material.uniforms.uReady.value = k
        dirty = true
        if (k < 1) requestAnimationFrame(fade)
      }
      fade()
    })
  }

  let target = 0, current = 0, velocity = 0, dirty = true
  let lastActive = -1
  const tilt = new Vector2(), tiltTarget = new Vector2()

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Fit the front card to ~78% of the narrower canvas dimension.
    const fitH = BOX_H / 0.6, fitW = BOX_W / 0.56
    const dist = Math.max(fitH / (2 * Math.tan((camera.fov * Math.PI) / 360)), fitW / (2 * Math.tan((camera.fov * Math.PI) / 360)) / camera.aspect)
    camera.position.set(0, 0.42, R + dist)
    camera.lookAt(0, 0, R)
    camera.updateProjectionMatrix()
    dirty = true
  }

  // ----- Input: drag (pointer), hover + click (raycast) -----
  const ray = new Raycaster(), ndc = new Vector2()
  let dragging = false, dragX = 0, dragStart = 0, moved = 0, hovered = -1
  const pick = (e) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(cards)[0]
    return hit ? hit.object.userData.index : -1
  }
  const onDown = (e) => { dragging = true; dragX = e.clientX; dragStart = target; moved = 0 }
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect()
    tiltTarget.set(((e.clientX - r.left) / r.width - 0.5), ((e.clientY - r.top) / r.height - 0.5))
    if (dragging) {
      const dx = e.clientX - dragX
      moved = Math.max(moved, Math.abs(dx))
      if (moved > 6) target = dragStart - dx / (r.width * 0.42)
    } else if (e.pointerType === 'mouse') {
      const h = pick(e)
      if (h !== hovered) { hovered = h; onHover?.(h); canvas.style.cursor = h >= 0 ? 'pointer' : 'grab' }
    }
  }
  const onUp = (e) => {
    if (!dragging) return
    dragging = false
    if (moved > 6) { target = Math.round(target); api.onDragEnd?.(mod(target, N)) }
    else {
      const h = pick(e)
      if (h >= 0) {
        const nearest = nearestTurn(current, h, N)
        if (Math.abs(nearest - current) < 0.5) onSelect?.(h)
        else { target = nearest; api.onDragEnd?.(h) }
      }
    }
  }
  const onLeave = () => { tiltTarget.set(0, 0); if (hovered !== -1) { hovered = -1; onHover?.(-1) } }

  canvas.addEventListener('pointerdown', onDown)
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointerleave', onLeave)

  // ----- Loop: only while visible -----
  let visible = false, raf = 0, last = performance.now()
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    if (!visible) return
    const k = reduced ? 1 : 1 - Math.pow(0.0025, dt)
    const prev = current
    current += (target - current) * k
    if (Math.abs(target - current) < 0.0005) current = target
    velocity += ((current - prev) / Math.max(dt, 0.001) - velocity) * 0.2
    tilt.lerp(tiltTarget, 1 - Math.pow(0.01, dt))
    if (prev === current && Math.abs(velocity) < 0.001 && tilt.distanceTo(tiltTarget) < 0.0005 && !dirty) return

    group.rotation.y = -current * step
    group.rotation.x = 0.06 + tilt.y * 0.06
    group.rotation.z = -tilt.x * 0.02
    const bend = reduced ? 0 : Math.max(-0.6, Math.min(0.6, velocity * 0.12))
    cards.forEach((m, i) => {
      const rel = angleDiff(i * step, current * step)
      const face = Math.max(0, Math.cos(rel))
      const u = m.material.uniforms
      u.uFace.value = Math.pow(face, 3)
      u.uBend.value = bend
      u.uHover.value += ((i === hovered ? 1 : 0) - u.uHover.value) * 0.15
      m.renderOrder = Math.round(face * 100)
      if (face > 0.2) loadTex(i)
    })
    const active = mod(Math.round(current), N)
    if (active !== lastActive) { lastActive = active; onActive?.(active) }
    renderer.render(scene, camera)
    dirty = false
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; dirty = true }, { rootMargin: '20%' })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()
  loadTex(0); loadTex(1); loadTex(N - 1)
  raf = requestAnimationFrame(loop)

  const api = {
    setTarget(v) { target = v; dirty = true },
    goTo(i) { target = nearestTurn(current, i, N); dirty = true },
    get value() { return target },
    setBase(hex) { const v = hexToVec(hex); cards.forEach((m) => m.material.uniforms.uBase.value.copy(v)); dirty = true },
    onDragEnd: null,
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      cards.forEach((m) => { m.geometry.dispose(); m.material.uniforms.uMap.value?.dispose(); m.material.dispose() })
      renderer.dispose()
    },
  }
  return api
}

const mod = (a, n) => ((Math.round(a) % n) + n) % n
function angleDiff(a, b) { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d }
function nearestTurn(current, i, n) { const base = Math.round(current) - mod(current, n); let t = base + i; if (t - current > n / 2) t -= n; if (current - t > n / 2) t += n; return t }
// Color() converts sRGB hex into three's linear working space, matching the decoded textures.
function hexToVec(hex) { const c = new Color(hex); return new Vector3(c.r, c.g, c.b) }
