import {
  WebGLRenderer, Scene, PerspectiveCamera, BoxGeometry, PlaneGeometry, ShaderMaterial, Mesh, Group,
  TextureLoader, SRGBColorSpace, LinearMipmapLinearFilter, Color, Vector2,
} from 'three'
import gsap from 'gsap'

/**
 * Case studies on a 3D die. Four covers wrap the sides of a box whose faces share
 * the covers' own proportion, so each is shown whole and in its true colours
 * (fit inside the face, never cropped, no tint). Drag/swipe, arrows or keys roll
 * the die: it hops, turns a quarter, leans into the roll and lands with a bounce.
 */

const W = 1.6, H = 0.9, D = 1.6

const vert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  void main(){
    vUv = uv;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const faceFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReady, uRatio, uFaceRatio;
  uniform vec3 uBg;
  varying vec2 vUv;
  varying vec3 vN;
  void main(){
    // contain-fit the cover inside the face
    vec2 uv = vUv;
    if (uRatio < uFaceRatio) uv.x = (uv.x - 0.5) * uFaceRatio / uRatio + 0.5;
    else uv.y = (uv.y - 0.5) * uRatio / uFaceRatio + 0.5;
    bool inside = uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0;
    vec3 tex = texture2D(uMap, clamp(uv, 0.0, 1.0)).rgb;
    vec3 col = inside ? mix(uBg, tex, uReady) : uBg;
    // faces turning away fall into shadow; the face toward you is untouched
    float nz = clamp(vN.z, 0.0, 1.0);
    col *= mix(0.22, 1.0, smoothstep(0.15, 0.96, nz));
    // a crisp bevel line so the die reads as an object
    vec2 e = min(vUv, 1.0 - vUv) * vec2(${W.toFixed(1)}, ${H.toFixed(1)});
    float edge = 1.0 - smoothstep(0.0, 0.006, min(e.x, e.y));
    col = mix(col, vec3(0.0), edge * 0.65);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`
const capFrag = /* glsl */ `
  uniform vec3 uBg;
  varying vec2 vUv;
  varying vec3 vN;
  void main(){
    float nz = clamp(vN.z, 0.0, 1.0);
    vec3 col = uBg * (0.9 + 0.25 * (1.0 - distance(vUv, vec2(0.5)))) * mix(0.55, 1.15, nz);
    vec2 e = min(vUv, 1.0 - vUv);
    col += vec3(0.05) * (1.0 - smoothstep(0.0, 0.01, min(e.x, e.y)));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`
const shadowFrag = /* glsl */ `
  uniform float uK;
  varying vec2 vUv;
  void main(){
    float d = length((vUv - 0.5) * vec2(1.0, 2.2));
    gl_FragColor = vec4(vec3(0.0), smoothstep(0.5, 0.0, d) * 0.55 * uK);
  }
`

export function createDice(canvas, items, { onActive, reduced = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new Scene()
  const camera = new PerspectiveCamera(28, 1, 0.1, 50)
  const pivot = new Group()       // hop + lean
  const die = new Group()         // the quarter turns
  pivot.add(die)
  scene.add(pivot)

  const bg = new Color('#1d1b1a')
  const loader = new TextureLoader()
  const aniso = renderer.capabilities.getMaxAnisotropy()
  const N = items.length

  // BoxGeometry groups: +x, -x, +y, -y, +z, -z. Rolling left brings +z → +x → -z → -x.
  const sideOrder = { 4: 0, 0: 1, 5: 2, 1: 3 }
  const mats = []
  for (let g = 0; g < 6; g++) {
    const i = sideOrder[g]
    if (i === undefined || i >= N) {
      mats.push(new ShaderMaterial({ vertexShader: vert, fragmentShader: capFrag, uniforms: { uBg: { value: bg } } }))
      continue
    }
    const faceW = g === 0 || g === 1 ? D : W
    const m = new ShaderMaterial({
      vertexShader: vert, fragmentShader: faceFrag,
      uniforms: { uMap: { value: null }, uReady: { value: 0 }, uRatio: { value: items[i].ratio }, uFaceRatio: { value: faceW / H }, uBg: { value: bg } },
    })
    loader.load(items[i].src, (t) => {
      t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; t.minFilter = LinearMipmapLinearFilter
      m.uniforms.uMap.value = t
      gsap.to(m.uniforms.uReady, { value: 1, duration: 0.6 })
    })
    mats.push(m)
  }
  const box = new Mesh(new BoxGeometry(W, H, D), mats)
  die.add(box)

  const shadow = new Mesh(new PlaneGeometry(W * 1.9, D * 0.9), new ShaderMaterial({
    vertexShader: vert, fragmentShader: shadowFrag, transparent: true, depthWrite: false, uniforms: { uK: { value: 1 } },
  }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -H / 2 - 0.12
  scene.add(shadow)

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const t = 2 * Math.tan((camera.fov * Math.PI) / 360)
    // front face fills ~60% of the width or ~50% of the height (room to hop), whichever binds first
    const fw = w < 600 ? 0.72 : 0.6
    const d = Math.max(H / 0.5 / t, W / fw / t / camera.aspect)
    camera.position.set(0, d * 0.2, D / 2 + d)
    camera.lookAt(0, 0.08, 0)
    camera.updateProjectionMatrix()
  }

  // ---- state & rolling ----------------------------------------------------------
  const st = { rot: 0, hop: 0, lean: 0, pitch: 0 }
  let index = 0, tl = null, dragging = false, dragX = 0, dragStart = 0, lastX = 0, lastT = 0, flick = 0
  const tilt = new Vector2(), tiltT = new Vector2()
  const mod = (a) => ((a % N) + N) % N
  const STEP = Math.PI / 2

  const roll = (to) => {
    const dir = Math.sign(to - index) || Math.sign(-st.rot / STEP - index) || 1
    index = to
    onActive?.(mod(index))
    tl?.kill()
    const target = -index * STEP
    if (reduced) { st.rot = target; st.hop = st.lean = st.pitch = 0; return }
    tl = gsap.timeline()
      .to(st, { rot: target, duration: 1.05, ease: 'back.out(1.5)' }, 0)
      .to(st, { hop: 0.34, duration: 0.32, ease: 'power2.out' }, 0)
      .to(st, { hop: 0, duration: 0.7, ease: 'bounce.out' }, 0.32)
      .to(st, { lean: -0.32 * dir, pitch: -0.12, duration: 0.3, ease: 'power2.out' }, 0)
      .to(st, { lean: 0, pitch: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' }, 0.3)
  }

  const onDown = (e) => {
    dragging = true; dragX = lastX = e.clientX; lastT = performance.now(); flick = 0
    dragStart = st.rot; tl?.kill()
    canvas.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect()
    tiltT.set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5)
    if (!dragging) return
    const now = performance.now()
    const dx = e.clientX - dragX
    st.rot = dragStart + (dx / r.width) * Math.PI * 1.1
    st.hop = Math.min(Math.abs(dx) / r.width, 0.5) * 0.35
    st.lean = -Math.max(-0.3, Math.min(0.3, (e.clientX - lastX) * 0.01))
    flick = (e.clientX - lastX) / Math.max(now - lastT, 8)
    lastX = e.clientX; lastT = now
  }
  const onUp = () => {
    if (!dragging) return
    dragging = false
    const moved = (st.rot - dragStart) / STEP           // + = dragged right
    let next = index
    if (moved < -0.22 || flick < -0.6) next = index + 1
    else if (moved > 0.22 || flick > 0.6) next = index - 1
    roll(next)
  }
  const onLeave = () => tiltT.set(0, 0)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('pointerleave', onLeave)

  // ---- loop -------------------------------------------------------------------
  let visible = false, raf = 0, time = 0, last = performance.now()
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    if (!visible) return
    if (!reduced) time += dt
    tilt.lerp(tiltT, 1 - Math.pow(0.02, dt))
    const float = reduced ? 0 : Math.sin(time * 1.2) * 0.025
    die.rotation.y = st.rot - 0.17 + tilt.x * 0.14   // rest at a slight three-quarter view so it reads as a die
    pivot.position.y = st.hop + float
    pivot.rotation.z = st.lean
    pivot.rotation.x = st.pitch + tilt.y * 0.08
    const k = 1 - Math.min(st.hop + float, 0.4) * 1.4
    shadow.scale.set(k, k, 1)
    shadow.material.uniforms.uK.value = k
    renderer.render(scene, camera)
  }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { rootMargin: '10%' })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()
  raf = requestAnimationFrame(loop)

  return {
    next() { roll(index + 1) },
    prev() { roll(index - 1) },
    goTo(i) { const cur = mod(index); let d = i - cur; if (d > N / 2) d -= N; if (d < -N / 2) d += N; if (d) roll(index + d) },
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); tl?.kill()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      mats.forEach((m) => { m.uniforms.uMap?.value?.dispose(); m.dispose() })
      box.geometry.dispose(); shadow.geometry.dispose(); shadow.material.dispose(); renderer.dispose()
    },
  }
}
