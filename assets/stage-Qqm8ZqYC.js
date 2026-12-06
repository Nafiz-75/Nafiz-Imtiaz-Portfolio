import{D as e,E as t,O as n,S as r,_ as i,b as a,h as o,j as s,k as c,t as l}from"./three-B-LbWpOx.js";var u=`
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }
`,d=`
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
`;function f(f,{src:p,ratio:m,reduced:h=!1,getLayout:g}){let _=new l({canvas:f,antialias:!1,alpha:!1,powerPreference:`high-performance`}),v=Math.min(window.devicePixelRatio,1.75);_.setPixelRatio(v);let y=new t,b=new a(-1,1,1,-1,0,1),x={uMap:{value:null},uReady:{value:0},uRes:{value:new c(1,1)},uRect:{value:new s},uLensPos:{value:new c},uBeamDir:{value:new c(.8,.6)},uMouse:{value:new c(-9999,-9999)},uLens:{value:0},uLensR:{value:100},uTime:{value:0},uIntro:{value:+!!h},uScroll:{value:0},uDpr:{value:v}},S=new i(new r(1,1),new e({vertexShader:u,fragmentShader:d,uniforms:x,depthTest:!1}));y.add(S);let C,w=new Promise(e=>{C=e});try{_.compile(y,b)}catch{}new n().load(p,e=>{e.colorSpace=``,e.minFilter=o,e.premultiplyAlpha=!1,e.generateMipmaps=!1,x.uMap.value=e,x.uReady.value=1,_.initTexture(e),D(),_.render(y,b),C()},void 0,()=>C());let T=1,E=1,D=()=>{if(T=f.clientWidth,E=f.clientHeight,!T||!E)return;_.setSize(T,E,!1),x.uRes.value.set(T*v,E*v);let e=g(T,E),t=e.portraitH,n=t*m;x.uRect.value.set((e.portraitX-n/2)*v,e.portraitBottom*v,n*v,t*v),x.uLensPos.value.set(e.lens.x*v,(E-e.lens.y)*v);let r=new c(e.aim.x-e.lens.x,-(e.aim.y-e.lens.y)).normalize();x.uBeamDir.value.copy(r),x.uLensR.value=Math.max(70,Math.min(T,E)*.12)*v},O=new c(-9999,-9999),k=0,A=e=>{let t=f.getBoundingClientRect(),n=e.clientX-t.left,r=e.clientY-t.top;O.set(n*v,(t.height-r)*v),x.uMouse.value.x<-999&&x.uMouse.value.copy(O);let i=x.uRect.value;k=+(O.x>i.x&&O.x<i.x+i.z&&O.y>i.y&&O.y<i.y+i.w*.98&&e.pointerType===`mouse`)},j=()=>{k=0},M=!0,N=!1,P=0,F=performance.now(),I=e=>{P=requestAnimationFrame(I);let t=Math.min((e-F)/1e3,.05);F=e,M&&N&&(h||(x.uTime.value+=t),x.uMouse.value.lerp(O,1-4e-4**t),x.uLens.value+=(k-x.uLens.value)*(1-.003**t),_.render(y,b))},L=new IntersectionObserver(([e])=>{M=e.isIntersecting});L.observe(f);let R=new ResizeObserver(D);return R.observe(f),window.addEventListener(`pointermove`,A,{passive:!0}),f.parentElement.addEventListener(`pointerleave`,j),D(),P=requestAnimationFrame(I),{uniforms:x,ready:w,get hasLens(){return x.uLens.value>.5},relayout:D,start(){N=!0},dispose(){cancelAnimationFrame(P),L.disconnect(),R.disconnect(),window.removeEventListener(`pointermove`,A),f.parentElement?.removeEventListener(`pointerleave`,j),x.uMap.value?.dispose(),S.geometry.dispose(),S.material.dispose(),_.dispose()}}}export{f as createStage};