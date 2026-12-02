import{A as e,C as t,D as n,E as r,S as i,T as a,_ as o,a as s,c,f as l,g as u,i as d,k as f,l as p,m,o as h,p as g,r as _,s as ee,t as te,v as ne,w as re,x as ie}from"./three-B-LbWpOx.js";import{i as v}from"./gsap-DMp-CHTo.js";var y={g900:`#1b2e1f`,g700:`#2d4a32`,g500:`#4f7942`,g300:`#7fa66a`,g100:`#b9d4a3`,g50:`#eef5e6`},b=e=>new h().setStyle(e),ae=`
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
`,oe=`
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
`,se=`
  uniform vec3 uCol; uniform float uK;
  varying vec2 vUv;
  void main(){
    float d = length((vUv - 0.5) * vec2(1.0, 1.25));
    gl_FragColor = vec4(uCol, smoothstep(0.5, 0.0, d) * 0.55 * uK);
    #include <colorspace_fragment>
  }
`,ce=`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,le=`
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
`,ue=`
  uniform vec3 uCol;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uCol, smoothstep(0.5, 0.05, d) * vA);
    #include <colorspace_fragment>
  }
`,de=`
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
`,fe=`
  uniform vec3 uCol;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uCol, smoothstep(0.5, 0.2, d) * vA * 0.5);
    #include <colorspace_fragment>
  }
`,x=e=>new Promise((t,n)=>{let r=new Image;r.decoding=`async`,r.onload=()=>t(r),r.onerror=n,r.src=e});function S(e,t,n,r,i,a){e.beginPath(),e.roundRect(t,n,r,i,a)}var pe=`600 24px 'SF Pro Text', -apple-system, 'Inter Variable', Inter, system-ui, sans-serif`;async function me(e,t){let n=await x(e),r=1600,i=Math.round(r*n.height/n.width),a=document.createElement(`canvas`);a.width=r,a.height=i+54;let o=a.getContext(`2d`);S(o,0,0,r,a.height,26),o.save(),o.clip(),o.fillStyle=y.g700,o.fillRect(0,0,r,54),[y.g100,y.g500,y.g500].forEach((e,t)=>{o.fillStyle=e,o.beginPath(),o.arc(30+t*26,27,8,0,7),o.fill()}),o.font=pe;let s=o.measureText(t).width+48;return o.fillStyle=y.g900,S(o,(r-s)/2,11,s,32,16),o.fill(),o.fillStyle=y.g100,o.textAlign=`center`,o.textBaseline=`middle`,o.fillText(t,r/2,28),o.drawImage(n,0,54,r,i),o.restore(),a}async function he(e){let t=await Promise.all(e.map(x)),n=Math.round(560*t[0].height/t[0].width)+32,r=document.createElement(`canvas`);r.width=1240,r.height=n+90;let i=r.getContext(`2d`);return t.forEach((e,t)=>{let r=t*680,a=t?90:0;i.fillStyle=y.g900,S(i,r,a,560,n,70),i.fill(),i.strokeStyle=y.g500,i.lineWidth=3,i.stroke(),i.save(),S(i,r+16,a+16,528,n-32,56),i.clip(),i.drawImage(e,r+16,a+16,528,n-32),i.restore()}),r}var ge=2.3,_e=1.4,ve=(e,t)=>{let n=(e%t+t)%t;return n>t/2?n-t:n};function ye(h,x,{labels:S=[],onPick:pe,onSelect:ye,onHover:be,reduced:C=!1}={}){let w=new te({canvas:h,antialias:!0,alpha:!0,powerPreference:`high-performance`}),T=Math.min(window.devicePixelRatio,1.75);w.setPixelRatio(T);let xe=new r,E=new ie(30,1,.1,60),D=new c;xe.add(D);let Se=w.capabilities.getMaxAnisotropy(),O={bg:b(y.g900),hi:b(y.g100),mid:b(y.g300),deep:b(y.g500)},k=x.length,Ce=[],A=(...e)=>(Ce.push(...e),e[0]),j={sx:2.6,sz:1.7,lift:.95},M=new e(0,.05,-j.sz),N={value:0},we=(e,t)=>{let n=e/k*Math.PI*2;return t.x=Math.sin(n)*j.sx,t.z=-(1-Math.cos(n))*j.sz,t.y=(1-Math.cos(n))*.5*j.lift,t.yaw=-Math.sin(n)*.62,t},P=x.map((e,t)=>{let r=e.ratio,l=Math.min(_e,ge/r),d=l*r,p=new c,m={uMap:{value:null},uReady:{value:0},uFocus:{value:0},uHover:{value:0},uBend:{value:0},uVel:{value:0},uTime:N,uBox:{value:e.kind===`phone`?0:1},uSweep:{value:-1},uSize:{value:new f(d,l)},uBg:{value:O.bg},uHi:{value:O.hi},uMid:{value:O.deep}},h=new o(A(new i(d,l,40,1)),A(new n({vertexShader:ae,fragmentShader:oe,uniforms:m,transparent:!0,side:2,depthWrite:!1})));h.userData.i=t;let g={uCol:{value:O.deep},uK:{value:0}},_=new o(A(new i(d*1.7,l*1.9)),A(new n({vertexShader:ce,fragmentShader:se,uniforms:g,transparent:!0,depthWrite:!1,blending:2})));return _.position.z=-.08,p.add(_,h),D.add(p),(e.kind===`phone`?he(e.srcs):me(e.srcs[0],e.host)).then(e=>{let n=A(new s(e));n.colorSpace=a,n.anisotropy=Se,n.minFilter=u,m.uMap.value=n,v.to(m.uReady,{value:1,duration:C?0:1.4,delay:C?0:.15*t,ease:`power2.inOut`})}).catch(()=>{}),{g:p,mesh:h,u:m,glowU:g,w:d,h:l,hover:0,at:{x:0,y:0,z:0,yaw:0},d:0}}),F=new c;F.position.copy(M),D.add(F);let I=new o(A(new p(.34,1)),A(new ne({color:y.g300,wireframe:!0,transparent:!0,opacity:.55}))),Te=new o(A(new p(.13,2)),A(new ne({color:y.g100}))),Ee=new o(A(new i(2.4,2.4)),A(new n({vertexShader:ce,fragmentShader:se,uniforms:{uCol:{value:O.mid},uK:{value:.9}},transparent:!0,depthWrite:!1,blending:2})));F.add(Ee,I,Te);let De=[.62,.9].map((t,n)=>{let r=new ee(0,0,t,t*.92).getPoints(96).map(t=>new e(t.x,t.y,0)),i=new m(A(new d().setFromPoints(r)),A(new g({color:n?y.g500:y.g300,transparent:!0,opacity:n?.45:.6})));return i.rotation.set(1.1+n*.5,n*.7,0),F.add(i),i}),L=P.map(()=>new e),R=P.map(()=>new e),Oe=A(new g({color:y.g500,transparent:!0,opacity:.45})),ke=P.map(()=>{let e=A(new d);e.setAttribute(`position`,new _(new Float32Array(99),3));let t=new l(e,Oe);return t.frustumCulled=!1,D.add(t),t}),Ae=(e,t,n,r,i)=>{let a=1-r;return i[0]=a*a*e.x+2*a*r*t.x+r*r*n.x,i[1]=a*a*e.y+2*a*r*t.y+r*r*n.y,i[2]=a*a*e.z+2*a*r*t.z+r*r*n.z,i},z=[0,0,0],je=C?0:40,B=je*k,V=A(new d);V.setAttribute(`position`,new _(new Float32Array(B*3),3)),V.setAttribute(`aCable`,new _(Float32Array.from({length:B},(e,t)=>Math.floor(t/Math.max(je,1))),1)),V.setAttribute(`aBack`,new _(Float32Array.from({length:B},(e,t)=>+(t%3==0)),1)),V.setAttribute(`aOff`,new _(Float32Array.from({length:B},()=>Math.random()),1)),V.setAttribute(`aSpeed`,new _(Float32Array.from({length:B},()=>.12+Math.random()*.14),1));let Me={uTime:N,uPx:{value:24*T},uCol:{value:O.hi},uCore:{value:M},uMid:{value:R},uEnd:{value:L}},Ne=new t(V,A(new n({vertexShader:le,fragmentShader:ue,uniforms:Me,transparent:!0,depthWrite:!1,blending:2})));Ne.frustumCulled=!1,D.add(Ne);let H=A(new d);H.setAttribute(`position`,new _(new Float32Array(54),3)),H.setAttribute(`aIdx`,new _(Float32Array.from({length:18},(e,t)=>t/18),1));let U={uK:{value:0},uA:{value:M},uB:{value:new e},uC:{value:new e},uPx:{value:64*T},uCol:{value:O.hi}},Pe=new t(H,A(new n({vertexShader:`
      attribute float aIdx; uniform float uK, uPx; uniform vec3 uA, uB, uC; varying float vA;
      void main(){
        float t = clamp(uK * 1.5 - aIdx * 0.5, 0.0, 1.0);
        vec3 p = mix(mix(uA, uB, t), mix(uB, uC, t), t);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uPx * (1.0 - aIdx * 0.85) / max(-mv.z, 0.1), 0.0, 44.0);
        vA = step(0.001, t) * (1.0 - step(0.999, t)) * (1.0 - aIdx);
      }`,fragmentShader:ue,uniforms:U,transparent:!0,depthWrite:!1,blending:2})));Pe.frustumCulled=!1,D.add(Pe);let Fe=[];for(let e=-8;e<=8;e+=.34)for(let t=-7;t<=2.5;t+=.34)Fe.push(e,-1.3,t);let Ie={uPx:{value:9*T},uTime:N,uCol:{value:O.mid}},Le=A(new d);Le.setAttribute(`position`,new _(new Float32Array(Fe),3)),D.add(new t(Le,A(new n({vertexShader:de,fragmentShader:fe,uniforms:Ie,transparent:!0,depthWrite:!1}))));let W={pos:new e(0,.55,8),look:new e(0,.16,0)},Re=()=>{let e=2*Math.tan(E.fov*Math.PI/360),t=E.aspect<1,n=t?.84:.6,r=Math.max(_e/.6,ge/E.aspect/n)/e,i=r*e*E.aspect/2;j.sx=t?i*1.6:Math.min(i*1.08,3.4),W.pos.set(0,.32+r*.06,r)},G=0,K=0,q={cur:0},ze=null,Be=null,Ve=0,He=0,Ue=e=>{U.uB.value.copy(R[e]),U.uC.value.copy(L[e]),v.fromTo(U.uK,{value:0},{value:1,duration:1.1,ease:`power2.inOut`}),v.fromTo(P[e].u.uSweep,{value:0},{value:1,duration:1.1,delay:.55,ease:`power2.inOut`,onComplete:()=>{P[e].u.uSweep.value=-1}})},We=e=>{let t=ve(e-G,k);G=e,K+=t,ze?.kill(),Be?.kill(),C?q.cur=K:(ze=v.to(q,{cur:K,duration:1.3+Math.abs(t)*.15,ease:`expo.inOut`}),Be=v.delayedCall(.75,()=>Ue(e)))},Ge=()=>{let e=h.clientWidth,t=h.clientHeight;e&&t&&(w.setSize(e,t,!1),E.aspect=e/t,E.updateProjectionMatrix(),Re())},Ke=new re,qe=new f,Je=new f,J=new f,Y=-1,Ye=e=>{let t=h.getBoundingClientRect();qe.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height)*2+1),Ke.setFromCamera(qe,E);let n=Ke.intersectObjects(P.map(e=>e.mesh));return n.sort((e,t)=>Math.abs(P[e.object.userData.i].d)-Math.abs(P[t.object.userData.i].d)),n[0]?n[0].object.userData.i:-1},Xe=e=>{let t=h.getBoundingClientRect();if(Je.set((e.clientX-t.left)/t.width*2-1,(e.clientY-t.top)/t.height*2-1),e.pointerType!==`mouse`)return;let n=Ye(e);n!==Y&&(Y=n,be?.(n),h.style.cursor=n>=0?`pointer`:`grab`)},X=null,Ze=e=>{X={x:e.clientX,y:e.clientY}},Qe=e=>{if(!X)return;let t=e.clientX-X.x,n=e.clientY-X.y;if(X=null,Math.abs(t)>50&&Math.abs(t)>Math.abs(n)){pe?.(((G+(t<0?1:-1))%k+k)%k);return}if(Math.hypot(t,n)>8)return;let r=Ye(e);r<0||(r===G?ye?.(r,{x:e.clientX,y:e.clientY}):pe?.(r))},$e=()=>{Je.set(0,0),Y!==-1&&(Y=-1,be?.(-1))};h.addEventListener(`pointermove`,Xe),h.addEventListener(`pointerdown`,Ze),h.addEventListener(`pointerup`,Qe),h.addEventListener(`pointerleave`,$e);let et=!1,tt=!1,nt=0,rt=performance.now(),Z=0,it=+!!C,Q=it,$=new e,at=new e,ot=new e,st=e=>{nt=requestAnimationFrame(st);let t=Math.min((e-rt)/1e3,.05);if(rt=e,!et)return;Z+=C?0:t,N.value=Z,De[0].rotation.z=Z*.35,De[1].rotation.z=-Z*.22,I.rotation.y=Z*.25,I.rotation.x=Z*.12,Te.scale.setScalar(1+Math.sin(Z*2.2)*.08),Ee.quaternion.copy(E.quaternion);let n=t>0?(q.cur-He)/t:0;He=q.cur,Ve+=(n-Ve)*(1-5e-4**t);let r=Math.max(-1,Math.min(1,Ve*.45));Q+=(it-Q)*(1-.004**t);let i=1-Q;J.lerp(Je,1-.02**t),D.rotation.x=i*.55,D.rotation.y=i*-.4+J.x*.05,D.position.set(0,-i*1.1,-i*3),at.setFromMatrixColumn(E.matrixWorld,0),ot.setFromMatrixColumn(E.matrixWorld,1),E.position.copy(W.pos).addScaledVector(at,J.x*.18).addScaledVector(ot,-J.y*.12),E.lookAt(W.look),E.updateMatrixWorld();let a=h.clientWidth,o=h.clientHeight,s=Math.abs(q.cur-K)<.3;P.forEach((e,n)=>{e.d=ve(n-q.cur,k);let i=we(e.d,e.at),c=Math.abs(e.d),l=n===G;e.g.position.set(i.x,i.y+Math.sin(Z*.7+n*1.7)*.02,i.z),e.g.rotation.y=i.yaw+(l?J.x*.08:0),e.g.rotation.x=l?J.y*.05:0,e.g.renderOrder=10-Math.round(c*2);let u=l&&s?1:0;e.u.uFocus.value+=(u-e.u.uFocus.value)*(1-(u?.12:5e-4)**t),e.hover+=(+(n===Y)-e.hover)*(1-.01**t),e.u.uHover.value=e.hover,e.u.uVel.value=r,e.u.uBend.value=Math.abs(r)*.9,e.glowU.uK.value=e.u.uFocus.value,e.mesh.position.z=e.hover*.06,L[n].set(i.x,i.y,i.z-.06),R[n].copy(M).lerp(L[n],.5),R[n].y-=.55,R[n].z-=.4;let d=ke[n].geometry.attributes.position;for(let e=0;e<=32;e++)Ae(M,R[n],L[n],e/32,z),d.setXYZ(e,z[0],z[1],z[2]);d.needsUpdate=!0;let f=S[n];if(f){e.g.updateMatrixWorld(),$.set(-e.w/2,e.h/2+.1,0),e.g.localToWorld($),$.project(E);let t=$.z<1&&Math.abs($.x)<1.15&&Math.abs($.y)<1.2&&c<1.4;f.style.transform=`translate3d(${($.x+1)/2*a}px, ${(1-$.y)/2*o}px, 0)`,f.style.opacity=t?String(Math.max(0,1-c*.5)):`0`}}),U.uK.value>0&&U.uK.value<1&&(U.uB.value.copy(R[G]),U.uC.value.copy(L[G])),tt||(tt=!0,Ue(G)),w.render(xe,E)},ct=new IntersectionObserver(([e])=>{et=e.isIntersecting},{rootMargin:`10%`});ct.observe(h);let lt=new ResizeObserver(Ge);return lt.observe(h),Ge(),nt=requestAnimationFrame(st),{setEnter:e=>{it=C?1:e},focus:e=>{e!==G&&We(e)},dispose(){cancelAnimationFrame(nt),ct.disconnect(),lt.disconnect(),ze?.kill(),Be?.kill(),h.removeEventListener(`pointermove`,Xe),h.removeEventListener(`pointerdown`,Ze),h.removeEventListener(`pointerup`,Qe),h.removeEventListener(`pointerleave`,$e),Ce.forEach(e=>e.dispose?.()),w.dispose()}}}export{ye as createEcosystem};