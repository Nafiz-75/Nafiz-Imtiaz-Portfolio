import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh, Group,
  TextureLoader, SRGBColorSpace, LinearMipmapLinearFilter, Vector2, Vector3, Color,
  BufferGeometry, Float32BufferAttribute, Points, AdditiveBlending,
} from 'three'

/**
 * Case studies as a projection room you travel through.
 * Covers hang in depth; scroll flies the camera from one to the next. The cover in
 * focus is lit and perfectly flat at its true aspect ratio; the ones ahead wait in
 * haze; the one you've passed slides away. Velocity adds a brief chromatic split.
 */

const vert = /* glsl */ `
  uniform float uBend;
  varying vec2 vUv;
  void main(){
    vUv = uv;
    vec3 p = position;
    p.z += uBend * (1.0 - pow(abs(uv.x * 2.0 - 1.0), 2.0)) * 0.18;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const frag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReady, uFocus, uAlpha, uSplit, uFog, uTime, uRadius;
  uniform vec2 uSize;
  uniform vec3 uBg, uAccent;
  varying vec2 vUv;
  float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main(){
    vec2 p = (vUv - 0.5) * uSize;
    float d = box(p, uSize * 0.5, uRadius);
    float aa = fwidth(d);
    float mask = 1.0 - smoothstep(-aa, aa, d);
    vec2 off = vec2(uSplit * 0.012, 0.0);
    vec3 tex = vec3(texture2D(uMap, vUv + off).r, texture2D(uMap, vUv).g, texture2D(uMap, vUv - off).b);
    vec3 col = mix(vec3(0.08), tex, uReady);
    float l = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(l), col, 0.35 + 0.65 * uFocus);
    col *= 0.4 + 0.6 * uFocus;
    // a slow band of projector light drifting across the focused cover
    float band = exp(-pow((vUv.x + vUv.y * 0.35 - fract(uTime * 0.07) * 2.2 + 0.4) * 3.2, 2.0));
    col += uAccent * band * 0.07 * uFocus;
    // accent edge when focused
    float rim = smoothstep(aa * 3.0, 0.0, abs(d)) * uFocus;
    col = mix(col, uAccent, rim * 0.5);
    col = mix(col, uBg, uFog);
    gl_FragColor = vec4(col, mask * uAlpha);
    #include <colorspace_fragment>
  }
`

const dustVert = /* glsl */ `
  uniform float uTime, uDpr;
  attribute float aR;
  varying float vA;
  void main(){
    vec3 p = position;
    p.y += sin(uTime * 0.3 + aR * 20.0) * 0.06;
    p.x += cos(uTime * 0.2 + aR * 13.0) * 0.05;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (1.2 + aR * 2.4) * uDpr * (6.0 / -mv.z);
    vA = smoothstep(14.0, 2.0, -mv.z) * (0.25 + aR * 0.5);
    gl_Position = projectionMatrix * mv;
  }
`
const dustFrag = /* glsl */ `
  uniform vec3 uAccent;
  varying float vA;
  void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uAccent, smoothstep(0.5, 0.0, d) * vA); }
`

export function createTunnel(canvas, items, { reduced = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  const dpr = Math.min(window.devicePixelRatio, 2)
  renderer.setPixelRatio(dpr)
  const scene = new Scene()
  const camera = new PerspectiveCamera(34, 1, 0.1, 60)
  const group = new Group()
  scene.add(group)

  const N = items.length
  const D = 2.8
  const BOX_W = 1.6, BOX_H = 1.0
  const bg = new Vector3(), accent = new Vector3()
  const loader = new TextureLoader()
  const aniso = renderer.capabilities.getMaxAnisotropy()

  const covers = items.map((it, i) => {
    const w = it.ratio >= BOX_W / BOX_H ? BOX_W : BOX_H * it.ratio
    const h = it.ratio >= BOX_W / BOX_H ? BOX_W / it.ratio : BOX_H
    const mat = new ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false,
      uniforms: {
        uMap: { value: null }, uReady: { value: 0 }, uFocus: { value: 0 }, uAlpha: { value: 1 }, uSplit: { value: 0 },
        uFog: { value: 0 }, uTime: { value: 0 }, uRadius: { value: 0.035 }, uBend: { value: 0 },
        uSize: { value: new Vector2(w, h) }, uBg: { value: bg }, uAccent: { value: accent },
      },
    })
    const m = new Mesh(new PlaneGeometry(w, h, 24, 1), mat)
    const side = i % 2 ? -1 : 1
    m.userData = { base: new Vector3(side * 0.5, side * 0.05, -i * D), side }
    m.position.copy(m.userData.base)
    group.add(m)
    loader.load(items[i].src, (t) => {
      t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; t.minFilter = LinearMipmapLinearFilter
      mat.uniforms.uMap.value = t
      const s = performance.now()
      const fade = () => { const k = Math.min((performance.now() - s) / 600, 1); mat.uniforms.uReady.value = k; if (k < 1) requestAnimationFrame(fade) }
      fade()
    })
    return m
  })

  // Dust hanging in the projector light along the whole route.
  const COUNT = 700
  const pos = new Float32Array(COUNT * 3), rnd = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 7
    pos[i * 3 + 1] = (Math.random() - 0.5) * 4
    pos[i * 3 + 2] = 4 - Math.random() * (N * D + 6)
    rnd[i] = Math.random()
  }
  const dg = new BufferGeometry()
  dg.setAttribute('position', new Float32BufferAttribute(pos, 3))
  dg.setAttribute('aR', new Float32BufferAttribute(rnd, 1))
  const dust = new Points(dg, new ShaderMaterial({
    vertexShader: dustVert, fragmentShader: dustFrag, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uDpr: { value: dpr }, uAccent: { value: accent } },
  }))
  scene.add(dust)

  const readTheme = () => {
    const cs = getComputedStyle(document.documentElement)
    const toLin = (v) => { const [r, g, b] = v.split(',').map((x) => parseFloat(x) / 255); const c = new Color().setRGB(r, g, b, 'srgb'); return [c.r, c.g, c.b] }
    bg.set(...toLin(cs.getPropertyValue('--gl-bg')))
    accent.set(...toLin(cs.getPropertyValue('--gl-accent')))
  }

  let dist = 4, shift = 0
  const resize = () => {
    const W = canvas.clientWidth, H = canvas.clientHeight
    if (!W || !H) return
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    const wide = W / H > 1.15
    // On wide screens the covers live in the right ~60% (the copy owns the left).
    shift = wide ? 0.17 : 0
    const t = 2 * Math.tan((camera.fov * Math.PI) / 360)
    const fracW = wide ? 0.42 : 0.84, fracH = wide ? 0.5 : 0.5
    dist = Math.max(BOX_H / fracH / t, BOX_W / fracW / t / camera.aspect)
    if (shift) camera.setViewOffset(W, H, -W * shift, wide ? 0 : 0, W, H)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
  }

  let target = 0, current = 0, vel = 0, visible = false, raf = 0, last = performance.now(), time = 0
  const mouse = new Vector2(), mouseT = new Vector2()
  const onMove = (e) => { const r = canvas.getBoundingClientRect(); mouseT.set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5) }

  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    if (!visible) return
    if (!reduced) time += dt
    const prev = current
    current += (target - current) * (reduced ? 1 : 1 - Math.pow(0.002, dt))
    vel += ((current - prev) / Math.max(dt, 0.001) - vel) * 0.15
    mouse.lerp(mouseT, 1 - Math.pow(0.02, dt))

    const i0 = Math.round(current)
    const focusX = covers[Math.max(0, Math.min(N - 1, i0))].userData.base.x
    camera.position.set(focusX * 0.82 + mouse.x * 0.25, 0.05 - mouse.y * 0.18, -current * D + dist)
    camera.lookAt(focusX * 0.82, 0, -current * D - 4)

    covers.forEach((m, i) => {
      const rel = i - current
      const focus = 1 - Math.min(Math.abs(rel), 1)
      const u = m.material.uniforms
      const { base, side } = m.userData
      // passed covers slide out to their side and turn away
      const gone = Math.max(0, -rel)
      m.position.set(base.x + side * gone * 1.6, base.y, base.z + gone * 0.6)
      m.rotation.y = -side * (0.22 * Math.min(Math.abs(rel), 1.4)) - side * gone * 0.5
      u.uFocus.value = Math.pow(focus, 1.5)
      u.uAlpha.value = rel < 0 ? Math.max(0, 1 - gone * 1.8) : 1
      u.uFog.value = Math.min(Math.max(rel - 0.15, 0) * 0.3, 0.8)
      u.uSplit.value = reduced ? 0 : Math.max(-1, Math.min(1, vel * 0.35))
      u.uBend.value = reduced ? 0 : Math.max(-1, Math.min(1, vel * 0.5))
      u.uTime.value = time
      m.renderOrder = 100 - Math.round(Math.abs(rel) * 10)
    })
    dust.material.uniforms.uTime.value = time
    renderer.render(scene, camera)
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { rootMargin: '10%' })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('themechange', readTheme)
  readTheme(); resize()
  raf = requestAnimationFrame(loop)

  return {
    setProgress(v) { target = v },
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('themechange', readTheme)
      covers.forEach((m) => { m.geometry.dispose(); m.material.uniforms.uMap.value?.dispose(); m.material.dispose() })
      dg.dispose(); dust.material.dispose(); renderer.dispose()
    },
  }
}
