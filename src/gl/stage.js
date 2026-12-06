import {
  WebGLRenderer, Scene, OrthographicCamera, PlaneGeometry, ShaderMaterial, Mesh,
  TextureLoader, NoColorSpace, LinearFilter, Vector2, Vector4,
} from 'three'

/**
 * "I look closer." — the hero projection room, one full-screen fragment shader.
 *  · A projector beam (with drifting dust) is thrown from the lens at the bottom-left.
 *  · The portrait is a real alpha cutout, shown in its true colours.
 *  · The pointer carries a lens: inside it the photo is magnified with a chromatic split.
 *  · uIntro runs the projector "warming up": flicker, then a dissolve into the image.
 */

const vert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }
`

const frag = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uReady;
  uniform vec2 uRes;        // drawing buffer px
  uniform vec4 uRect;       // portrait rect: x, y (bottom-left), w, h  (px)
  uniform vec2 uLensPos;    // projector lens, px
  uniform vec2 uBeamDir;
  uniform vec2 uMouse;      // px
  uniform float uLens;      // 0..1 lens visibility
  uniform float uLensR;     // px
  uniform float uTime;
  uniform float uIntro;     // 0..1
  uniform float uScroll;    // 0..1 hero scrolled away
  uniform float uDpr;
  varying vec2 vUv;

  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i + vec2(1,0)), c = hash(i + vec2(0,1)), d = hash(i + vec2(1,1));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

  // Portrait sample from the real alpha cutout (straight alpha, true colour).
  vec4 portrait(vec2 uv){
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);
    vec4 t = texture2D(uMap, uv);
    t.a *= uReady * smoothstep(0.0, 0.035, uv.y);
    return t;
  }

  void main(){
    vec2 p = gl_FragCoord.xy;
    float H = uRes.y;
    float t = uTime;
    vec3 orange = vec3(0.725, 0.831, 0.639); // palette 100 #B9D4A3

    // --- Room: forest 900 with a soft 500 glow behind the subject --------
    vec3 col = vec3(0.106, 0.180, 0.122);
    vec2 c = uRect.xy + uRect.zw * vec2(0.52, 0.62);
    float glow = exp(-pow(distance(p, c) / (H * 0.55), 2.0));
    col += vec3(0.31, 0.475, 0.259) * glow * 0.22;

    // Projector flicker while warming up, then a slow living shimmer.
    float warm = smoothstep(0.0, 0.35, uIntro);
    float flick = mix(step(0.45, hash(vec2(floor(t * 18.0), 3.1))) , 1.0, smoothstep(0.25, 0.5, uIntro));
    float on = warm * flick * (0.94 + 0.06 * noise(vec2(t * 6.0, 1.0)));

    // --- Beam ---------------------------------------------------------------
    vec2 d = p - uLensPos;
    float dist = length(d);
    float ang = acos(clamp(dot(d / max(dist, 1.0), uBeamDir), -1.0, 1.0));
    float spread = 0.2;
    float cone = smoothstep(spread, 0.0, ang) * smoothstep(0.0, 30.0 * uDpr, dist);
    float reach = exp(-dist / (H * 0.9));
    float smoke = fbm(p / (H * 0.18) + vec2(-t * 0.05, t * 0.02));
    float beam = cone * reach * (0.45 + 0.75 * smoke);
    // dust motes caught in the light
    vec2 dp = p / (3.0 * uDpr) + vec2(t * 9.0, -t * 4.0);
    float mote = step(0.9965, hash(floor(dp))) * smoothstep(0.6, 0.0, length(fract(dp) - 0.5));
    beam += mote * cone * 1.4 * reach;
    // hot core at the lens
    float core = exp(-dist / (22.0 * uDpr));
    col += orange * (beam * 0.42 + core * 1.1) * on;

    // --- Portrait with the lens ---------------------------------------------
    vec2 uv = (p - uRect.xy) / uRect.zw;
    vec2 muv = (uMouse - uRect.xy) / uRect.zw;
    float ld = distance(p, uMouse);
    float lensMask = (1.0 - smoothstep(uLensR - 1.5 * uDpr, uLensR, ld)) * uLens;
    vec2 zuv = muv + (uv - muv) / 1.7;
    vec2 suv = mix(uv, zuv, lensMask);
    vec2 ca = (suv - muv) * 0.004 * lensMask;
    vec4 s = portrait(suv);
    s.r = mix(s.r, portrait(suv + ca).r, lensMask);
    s.b = mix(s.b, portrait(suv - ca).b, lensMask);

    // The photo is shown exactly as shot: no grading, no tint.
    vec3 pc = s.rgb;

    // Intro dissolve: the projected image "burns in" from the light.
    float n = fbm(uv * 5.0 + 3.0);
    float reveal = smoothstep(n - 0.12, n + 0.12, uIntro * 1.55 - 0.35 - (1.0 - uv.x) * 0.2);
    float alpha = s.a * reveal * on;
    col = mix(col, pc, alpha);
    // burn edge
    float edge = s.a * (smoothstep(n - 0.12, n, uIntro * 1.55 - 0.35 - (1.0 - uv.x) * 0.2) - reveal);
    col += orange * edge * 1.6;

    // Lens ring
    float ring = smoothstep(2.0 * uDpr, 0.0, abs(ld - uLensR)) * uLens;
    col += orange * ring * 0.85;

    // --- Film: vignette, grain, scroll fade ---------------------------------
    vec2 q = vUv - 0.5;
    col *= 1.0 - dot(q * vec2(0.9, 1.25), q * vec2(0.9, 1.25)) * 0.6;
    col += (hash(p * 0.5 + fract(t * 7.0)) - 0.5) * 0.03;
    col *= 1.0 - uScroll * 0.55;
    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`

export function createStage(canvas, { src, ratio, reduced = false, getLayout }) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
  const dpr = Math.min(window.devicePixelRatio, 1.75)
  renderer.setPixelRatio(dpr)
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const u = {
    uMap: { value: null }, uReady: { value: 0 },
    uRes: { value: new Vector2(1, 1) }, uRect: { value: new Vector4() },
    uLensPos: { value: new Vector2() }, uBeamDir: { value: new Vector2(0.8, 0.6) },
    uMouse: { value: new Vector2(-9999, -9999) }, uLens: { value: 0 }, uLensR: { value: 100 },
    uTime: { value: 0 }, uIntro: { value: reduced ? 1 : 0 }, uScroll: { value: 0 }, uDpr: { value: dpr },
  }
  const mesh = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: u, depthTest: false }))
  scene.add(mesh)

  // Resolves once the photo is decoded, uploaded and the shader compiled, so the
  // first visible frame costs nothing extra (the preloader waits for this).
  let markReady
  const ready = new Promise((res) => { markReady = res })
  // Compile the program now, while the preloader covers the page.
  try { renderer.compile(scene, camera) } catch { /* compiled lazily on first render instead */ }
  new TextureLoader().load(src, (tex) => {
    tex.colorSpace = NoColorSpace // shader works in display space: photo pixels pass through untouched
    tex.minFilter = LinearFilter
    tex.premultiplyAlpha = false
    tex.generateMipmaps = false
    u.uMap.value = tex
    u.uReady.value = 1
    renderer.initTexture(tex) // upload now, not on the first visible frame
    layout(); renderer.render(scene, camera) // one warm-up frame while still covered
    markReady()
  }, undefined, () => markReady())

  let W = 1, H = 1
  const layout = () => {
    W = canvas.clientWidth; H = canvas.clientHeight
    if (!W || !H) return
    renderer.setSize(W, H, false)
    u.uRes.value.set(W * dpr, H * dpr)
    const L = getLayout(W, H)
    // portrait: anchored to the floor, height-driven
    const ph = L.portraitH, pw = ph * ratio
    u.uRect.value.set((L.portraitX - pw / 2) * dpr, L.portraitBottom * dpr, pw * dpr, ph * dpr)
    u.uLensPos.value.set(L.lens.x * dpr, (H - L.lens.y) * dpr)
    const aim = new Vector2(L.aim.x - L.lens.x, -(L.aim.y - L.lens.y)).normalize()
    u.uBeamDir.value.copy(aim)
    u.uLensR.value = Math.max(70, Math.min(W, H) * 0.12) * dpr
  }

  const mouse = new Vector2(-9999, -9999)
  let lensTarget = 0
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect()
    const x = e.clientX - r.left, y = e.clientY - r.top
    mouse.set(x * dpr, (r.height - y) * dpr)
    if (u.uMouse.value.x < -999) u.uMouse.value.copy(mouse)
    // the lens only appears over the subject
    const R = u.uRect.value
    const inside = mouse.x > R.x && mouse.x < R.x + R.z && mouse.y > R.y && mouse.y < R.y + R.w * 0.98
    lensTarget = inside && e.pointerType === 'mouse' ? 1 : 0
  }
  const onLeave = () => { lensTarget = 0 }

  let visible = true, active = false, raf = 0, last = performance.now()
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min((now - last) / 1000, 0.05); last = now
    if (!visible || !active) return
    if (!reduced) u.uTime.value += dt
    u.uMouse.value.lerp(mouse, 1 - Math.pow(0.0004, dt))
    u.uLens.value += (lensTarget - u.uLens.value) * (1 - Math.pow(0.003, dt))
    renderer.render(scene, camera)
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
  io.observe(canvas)
  const ro = new ResizeObserver(layout)
  ro.observe(canvas)
  window.addEventListener('pointermove', onMove, { passive: true })
  canvas.parentElement.addEventListener('pointerleave', onLeave)
  layout()
  raf = requestAnimationFrame(loop)

  return {
    uniforms: u,
    ready,
    get hasLens() { return u.uLens.value > 0.5 },
    relayout: layout,
    // Start drawing every frame (after the loader lifts). Until then it renders nothing.
    start() { active = true },
    dispose() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      canvas.parentElement?.removeEventListener('pointerleave', onLeave)
      u.uMap.value?.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); renderer.dispose()
    },
  }
}
