import {
  WebGLRenderer, Scene, PerspectiveCamera, BoxGeometry, PlaneGeometry, ShaderMaterial, Mesh, Group,
  InstancedMesh, InstancedBufferAttribute, Object3D, TextureLoader, SRGBColorSpace, LinearMipmapLinearFilter,
  Color, Vector2, Vector3,
} from 'three'
import gsap from 'gsap'
import { prewarmTexture, precompile } from './warm'

/**
 * Case studies on a 3D die.
 *  · Normal mode is a carousel: the die turns smoothly from cover to cover on its
 *    own (pausing on hover), and drag/swipe turns it by hand.
 *  · The arrows trigger the shatter: the die breaks into a wall of mini dice;
 *    each one spins a quarter turn in a wave, revealing its slice of the next
 *    case study on its other side, and the wall reassembles into the die.
 * Every cover is contain-fitted inside its face, in true colour (no tint).
 */

const W = 1.6, H = 0.9, D = 1.6
const COLS = 12, ROWS = 7
const REST_YAW = -0.17
const STEP = Math.PI / 2

const fitGlsl = /* glsl */ `
  vec2 fitUv(vec2 uv, float ratio, float faceRatio){
    if (ratio < faceRatio) uv.x = (uv.x - 0.5) * faceRatio / ratio + 0.5;
    else uv.y = (uv.y - 0.5) * ratio / faceRatio + 0.5;
    return uv;
  }
  bool inUnit(vec2 uv){ return uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0; }
`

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
  ${fitGlsl}
  void main(){
    vec2 uv = fitUv(vUv, uRatio, uFaceRatio);
    vec3 tex = texture2D(uMap, clamp(uv, 0.0, 1.0)).rgb;
    vec3 col = inUnit(uv) ? mix(uBg, tex, uReady) : uBg;
    col *= mix(0.22, 1.0, smoothstep(0.15, 0.96, clamp(vN.z, 0.0, 1.0)));
    vec2 e = min(vUv, 1.0 - vUv) * vec2(1.6, 0.9);
    col = mix(col, vec3(0.0), (1.0 - smoothstep(0.0, 0.006, min(e.x, e.y))) * 0.65);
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

// Mini dice: one instanced draw. Front face shows the slice of cover A; the face
// that rotates to the front (top for "next", bottom for "prev") shows cover B.
const miniVert = /* glsl */ `
  attribute vec2 aCell;
  varying vec3 vLocal;
  varying vec3 vNormalL;
  varying vec3 vN;
  varying vec2 vCell;
  void main(){
    vLocal = position;
    vNormalL = normal;
    vCell = aCell;
    vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`
const miniFrag = /* glsl */ `
  uniform sampler2D uA, uB;
  uniform float uRatioA, uRatioB, uDir;
  uniform vec2 uCellSize;
  uniform vec3 uCube;
  uniform vec3 uBg;
  varying vec3 vLocal;
  varying vec3 vNormalL;
  varying vec3 vN;
  varying vec2 vCell;
  ${fitGlsl}
  vec3 sampleCover(sampler2D map, float ratio, vec2 local){
    vec2 uv = fitUv(vCell + local * uCellSize, ratio, ${(W / H).toFixed(4)});
    return inUnit(uv) ? texture2D(map, uv).rgb : uBg;
  }
  void main(){
    vec3 col = uBg * 0.8;
    vec3 n = vNormalL;
    if (n.z > 0.5) {
      col = sampleCover(uA, uRatioA, vec2(vLocal.x / uCube.x, vLocal.y / uCube.y));
    } else if ((uDir > 0.0 && n.y > 0.5) || (uDir < 0.0 && n.y < -0.5)) {
      // +90deg about X brings the top face forward with screen-y = -z (bottom face: +z)
      col = sampleCover(uB, uRatioB, vec2(vLocal.x / uCube.x, -uDir * vLocal.z / uCube.z));
    }
    col *= mix(0.25, 1.0, smoothstep(0.1, 0.95, clamp(vN.z, 0.0, 1.0)));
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

export function createDice(canvas, items, { onActive, reduced = false, autoplay = 5 } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new Scene()
  const camera = new PerspectiveCamera(28, 1, 0.1, 50)
  const pivot = new Group()
  const die = new Group()
  pivot.add(die)
  scene.add(pivot)

  const bg = new Color().setStyle(getComputedStyle(document.documentElement).getPropertyValue('--g700').trim() || '#2d4a32')
  const loader = new TextureLoader()
  const aniso = renderer.capabilities.getMaxAnisotropy()
  const N = items.length
  const textures = new Array(N).fill(null)

  // BoxGeometry groups: +x, -x, +y, -y, +z, -z. Turning left brings +z → +x → -z → -x.
  // The four side faces are slots; covers are painted onto them as the die turns, so
  // any number of case studies can share four faces (slot s shows item index mod N).
  const slotGroup = [4, 0, 5, 1]
  const sideOrder = { 4: 0, 0: 1, 5: 2, 1: 3 }
  const mats = []
  const slotItem = [-1, -1, -1, -1]
  for (let g = 0; g < 6; g++) {
    if (sideOrder[g] === undefined || N === 0) {
      mats.push(new ShaderMaterial({ vertexShader: vert, fragmentShader: capFrag, uniforms: { uBg: { value: bg } } }))
      continue
    }
    const faceW = g === 0 || g === 1 ? D : W
    mats.push(new ShaderMaterial({
      vertexShader: vert, fragmentShader: faceFrag,
      uniforms: { uMap: { value: null }, uReady: { value: 0 }, uRatio: { value: 1 }, uFaceRatio: { value: faceW / H }, uBg: { value: bg } },
    }))
  }
  const paintSlot = (i) => {
    const s = ((i % 4) + 4) % 4, item = ((i % N) + N) % N
    const u = mats[slotGroup[s]].uniforms
    if (slotItem[s] === item && u.uMap.value === textures[item]) return
    slotItem[s] = item
    u.uMap.value = textures[item]
    u.uRatio.value = items[item].ratio
    u.uReady.value = textures[item] ? 1 : 0
  }
  // paint the faces between a and b (the turn's path), then the remaining neighbours of b
  const paint = (a, b) => {
    if (!N) return
    const lo = Math.min(a, b), hi = Math.max(a, b)
    for (let i = lo; i <= hi; i++) paintSlot(i)
    const done = new Set(); for (let i = lo; i <= hi; i++) done.add(((i % 4) + 4) % 4)
    for (const o of [1, -1, 2]) { const i = b + o; if (!done.has(((i % 4) + 4) % 4)) { paintSlot(i); done.add(((i % 4) + 4) % 4) } }
  }
  items.forEach((it, i) => {
    loader.load(it.src, (t) => {
      t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; t.minFilter = LinearMipmapLinearFilter
      textures[i] = t
      prewarmTexture(renderer, t)
      slotItem.forEach((item, s) => {
        if (item !== i) return
        const u = mats[slotGroup[s]].uniforms
        u.uMap.value = t
        gsap.to(u.uReady, { value: 1, duration: 0.6 })
      })
    })
  })
  for (let i = -1; i <= 2; i++) if (N) paintSlot(i)
  const box = new Mesh(new BoxGeometry(W, H, D), mats)
  die.add(box)

  // ---- mini dice wall (sits exactly on the die's front face) ----------------------
  const cw = W / COLS, ch = H / ROWS
  const miniMat = new ShaderMaterial({
    vertexShader: miniVert, fragmentShader: miniFrag,
    uniforms: {
      uA: { value: null }, uB: { value: null }, uRatioA: { value: 1 }, uRatioB: { value: 1 }, uDir: { value: 1 },
      uCellSize: { value: new Vector2(1 / COLS, 1 / ROWS) }, uCube: { value: new Vector3(cw, ch, ch) }, uBg: { value: bg },
    },
  })
  const miniGeo = new BoxGeometry(cw, ch, ch)
  const COUNT = COLS * ROWS
  const cells = new Float32Array(COUNT * 2)
  const cellPos = []
  for (let r = 0, k = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++, k++) {
    cells[k * 2] = (c + 0.5) / COLS
    cells[k * 2 + 1] = (r + 0.5) / ROWS
    cellPos.push({ x: -W / 2 + cw * (c + 0.5), y: -H / 2 + ch * (r + 0.5), c, r, rnd: Math.random() })
  }
  miniGeo.setAttribute('aCell', new InstancedBufferAttribute(cells, 2))
  const minis = new InstancedMesh(miniGeo, miniMat, COUNT)
  minis.visible = false
  minis.frustumCulled = false
  const wall = new Group()
  wall.add(minis)
  pivot.add(wall)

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
    const fw = w < 600 ? 0.88 : 0.8
    const d = Math.max(H / 0.64 / t, W / fw / t / camera.aspect)
    camera.position.set(0, d * 0.2, D / 2 + d)
    camera.lookAt(0, 0.08, 0)
    camera.updateProjectionMatrix()
  }

  // ---- state ----------------------------------------------------------------------
  const st = { rot: 0, shatter: 0 }
  let index = 0, tl = null, busy = false, shatterDir = 1
  let dragging = false, dragX = 0, dragStart = 0, lastX = 0, lastT = 0, flick = 0
  let inside = false, sinceInput = 0, autoT = 0
  const tilt = new Vector2(), tiltT = new Vector2()
  const mod = (a) => ((a % N) + N) % N

  // Carousel turn (normal mode, drag, index clicks).
  const turn = (to) => {
    if (busy) return
    const from = Math.round(-st.rot / STEP)
    index = to
    paint(from, index)
    onActive?.(mod(index))
    tl?.kill()
    const target = -index * STEP
    if (reduced) { st.rot = target; paint(index, index); return }
    tl = gsap.to(st, { rot: target, duration: 1.15, ease: 'power3.inOut', onComplete: () => paint(index, index) })
  }

  const o = new Object3D()
  const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
  const SHATTER_T = 1.9
  const layoutMinis = (t) => {
    // a diagonal wave travelling in the arrow's direction
    const dur = 0.95
    for (let k = 0; k < COUNT; k++) {
      const p0 = cellPos[k]
      const col = shatterDir > 0 ? p0.c : COLS - 1 - p0.c
      const delay = (col / COLS) * 0.6 + (p0.r / ROWS) * 0.18 + p0.rnd * 0.12
      const p = Math.min(Math.max((t * SHATTER_T - delay) / dur, 0), 1)
      const e = easeIO(p)
      const lift = Math.sin(Math.PI * p)
      o.position.set(p0.x + (p0.x / W) * lift * 0.22, p0.y + (p0.y / H) * lift * 0.18, lift * (0.32 + p0.rnd * 0.25))
      o.rotation.set(e * STEP * shatterDir, lift * (p0.rnd - 0.5) * 0.5, lift * (p0.rnd - 0.5) * 0.3)
      const sc = 1 - lift * 0.22
      o.scale.set(sc, sc, sc)
      o.updateMatrix()
      minis.setMatrixAt(k, o.matrix)
    }
    minis.instanceMatrix.needsUpdate = true
  }

  // Arrow press: shatter into mini dice that spin to the next cover, then reassemble.
  const shatter = (dir) => {
    if (busy) return
    const from = mod(index), to = mod(index + dir)
    if (reduced || !textures[from] || !textures[to]) { turn(index + dir); return }
    busy = true
    tl?.kill()
    st.rot = -index * STEP
    shatterDir = dir
    const u = miniMat.uniforms
    u.uA.value = textures[from]; u.uB.value = textures[to]
    u.uRatioA.value = items[from].ratio; u.uRatioB.value = items[to].ratio
    u.uDir.value = dir
    index += dir
    onActive?.(mod(index))
    layoutMinis(0)
    box.visible = false
    minis.visible = true
    st.shatter = 0
    tl = gsap.to(st, {
      shatter: 1, duration: SHATTER_T, ease: 'none',
      onUpdate: () => layoutMinis(st.shatter),
      onComplete: () => {
        st.rot = -index * STEP
        paint(index, index)
        box.visible = true
        minis.visible = false
        busy = false
      },
    })
  }

  // ---- input ----------------------------------------------------------------------
  const onDown = (e) => {
    if (busy) return
    dragging = true; dragX = lastX = e.clientX; lastT = performance.now(); flick = 0
    dragStart = st.rot; tl?.kill(); sinceInput = 0
    canvas.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect()
    tiltT.set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5)
    if (!dragging) return
    const now = performance.now()
    st.rot = dragStart + ((e.clientX - dragX) / r.width) * Math.PI * 1.1
    flick = (e.clientX - lastX) / Math.max(now - lastT, 8)
    lastX = e.clientX; lastT = now
  }
  const onUp = () => {
    if (!dragging) return
    dragging = false
    sinceInput = 0
    const moved = (st.rot - dragStart) / STEP
    let next = index
    if (moved < -0.22 || flick < -0.6) next = index + 1
    else if (moved > 0.22 || flick > 0.6) next = index - 1
    turn(next)
  }
  const onEnter = () => { inside = true }
  const onLeave = () => { inside = false; tiltT.set(0, 0) }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('pointerenter', onEnter)
  canvas.addEventListener('pointerleave', onLeave)

  // ---- loop -------------------------------------------------------------------------
  let visible = false, raf = 0, time = 0, last = performance.now()
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    if (!visible) return
    if (!reduced) time += dt
    sinceInput += dt
    if (!reduced && autoplay && !busy && !dragging && !inside && !document.hidden) {
      autoT += dt
      if (autoT > autoplay && sinceInput > autoplay) { autoT = 0; turn(index + 1) }
    } else autoT = 0

    tilt.lerp(tiltT, 1 - Math.pow(0.02, dt))
    const float = reduced ? 0 : Math.sin(time * 1.2) * 0.025
    const yaw = REST_YAW + tilt.x * 0.14
    die.rotation.y = st.rot + yaw
    // the wall stands on the die's front face, whatever the current yaw
    wall.rotation.y = yaw
    const fz = D / 2 - ch / 2
    wall.position.set(Math.sin(yaw) * fz, 0, Math.cos(yaw) * fz)
    pivot.position.y = float
    pivot.rotation.x = tilt.y * 0.08
    const k = 1 - Math.min(float, 0.4) * 1.4
    shadow.scale.set(k, k, 1)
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
    next() { sinceInput = 0; shatter(1) },
    prev() { sinceInput = 0; shatter(-1) },
    goTo(i) { sinceInput = 0; const cur = mod(index); let d = i - cur; if (d > N / 2) d -= N; if (d < -N / 2) d += N; if (d) turn(index + d) },
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); tl?.kill()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerenter', onEnter)
      canvas.removeEventListener('pointerleave', onLeave)
      textures.forEach((t) => t?.dispose()); mats.forEach((m) => m.dispose())
      box.geometry.dispose(); miniGeo.dispose(); miniMat.dispose()
      shadow.geometry.dispose(); shadow.material.dispose(); renderer.dispose()
    },
  }
}
