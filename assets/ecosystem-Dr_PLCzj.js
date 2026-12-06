import{A as e,C as t,D as n,E as r,S as i,T as a,_ as o,a as s,c,f as l,g as ee,i as u,k as d,l as f,m as p,o as m,p as h,r as g,s as te,t as ne,v as re,w as ie,x as ae}from"./three-B-LbWpOx.js";import{r as _}from"./gsap-eiMn6HAD.js";import{n as oe,t as se}from"./warm-Bu_qH3bX.js";var v={g900:`#1b2e1f`,g700:`#2d4a32`,g500:`#4f7942`,g300:`#7fa66a`,g100:`#b9d4a3`,g50:`#eef5e6`},y=e=>new m().setStyle(e),ce=`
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
`,le=`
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
`,ue=`
  uniform vec3 uCol; uniform float uK;
  varying vec2 vUv;
  void main(){
    float d = length((vUv - 0.5) * vec2(1.0, 1.25));
    gl_FragColor = vec4(uCol, smoothstep(0.5, 0.0, d) * 0.55 * uK);
    #include <colorspace_fragment>
  }
`,de=`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,fe=`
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
`,pe=`
  uniform vec3 uCol;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uCol, smoothstep(0.5, 0.05, d) * vA);
    #include <colorspace_fragment>
  }
`,me=`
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
`,he=`
  uniform vec3 uCol;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uCol, smoothstep(0.5, 0.2, d) * vA * 0.5);
    #include <colorspace_fragment>
  }
`,b=e=>new Promise((t,n)=>{let r=new Image;r.decoding=`async`,r.onload=()=>r.decode().catch(()=>{}).then(()=>t(r)),r.onerror=n,r.src=e});function x(e,t,n,r,i,a){e.beginPath(),e.roundRect(t,n,r,i,a)}var S=`600 24px 'SF Pro Text', -apple-system, 'Inter Variable', Inter, system-ui, sans-serif`;async function ge(e,t){let n=await b(e),r=1600,i=Math.round(r*n.height/n.width),a=document.createElement(`canvas`);a.width=r,a.height=i+54;let o=a.getContext(`2d`);x(o,0,0,r,a.height,26),o.save(),o.clip(),o.fillStyle=v.g700,o.fillRect(0,0,r,54),[v.g100,v.g500,v.g500].forEach((e,t)=>{o.fillStyle=e,o.beginPath(),o.arc(30+t*26,27,8,0,7),o.fill()}),o.font=S;let s=o.measureText(t).width+48;return o.fillStyle=v.g900,x(o,(r-s)/2,11,s,32,16),o.fill(),o.fillStyle=v.g100,o.textAlign=`center`,o.textBaseline=`middle`,o.fillText(t,r/2,28),o.drawImage(n,0,54,r,i),o.restore(),a}async function _e(e){let t=await Promise.all(e.map(b)),n=Math.round(560*t[0].height/t[0].width)+32,r=document.createElement(`canvas`);r.width=1240,r.height=n+90;let i=r.getContext(`2d`);return t.forEach((e,t)=>{let r=t*680,a=t?90:0;i.fillStyle=v.g900,x(i,r,a,560,n,70),i.fill(),i.strokeStyle=v.g500,i.lineWidth=3,i.stroke(),i.save(),x(i,r+16,a+16,528,n-32,56),i.clip(),i.drawImage(e,r+16,a+16,528,n-32),i.restore()}),r}var ve=2.3,ye=1.4,be=(e,t)=>{let n=(e%t+t)%t;return n>t/2?n-t:n};function xe(m,b,{labels:x=[],onPick:S,onSelect:xe,onHover:Se,reduced:C=!1}={}){let w=new ne({canvas:m,antialias:!0,alpha:!0,powerPreference:`high-performance`}),T=Math.min(window.devicePixelRatio,1.75);w.setPixelRatio(T);let E=new r,D=new ae(30,1,.1,60),O=new c;E.add(O);let Ce=w.capabilities.getMaxAnisotropy(),k={bg:y(v.g900),hi:y(v.g100),mid:y(v.g300),deep:y(v.g500)},A=b.length,we=[],j=(...e)=>(we.push(...e),e[0]),M={sx:2.6,sz:1.7,lift:.95},N=new e(0,.05,-M.sz),P={value:0},Te=(e,t)=>{let n=e/A*Math.PI*2;return t.x=Math.sin(n)*M.sx,t.z=-(1-Math.cos(n))*M.sz,t.y=(1-Math.cos(n))*.5*M.lift,t.yaw=-Math.sin(n)*.62,t},F=b.map((e,t)=>{let r=e.ratio,l=Math.min(ye,ve/r),u=l*r,f=new c,p={uMap:{value:null},uReady:{value:0},uFocus:{value:0},uHover:{value:0},uBend:{value:0},uVel:{value:0},uTime:P,uBox:{value:e.kind===`phone`?0:1},uSweep:{value:-1},uSize:{value:new d(u,l)},uBg:{value:k.bg},uHi:{value:k.hi},uMid:{value:k.deep}},m=new o(j(new i(u,l,40,1)),j(new n({vertexShader:ce,fragmentShader:le,uniforms:p,transparent:!0,side:2,depthWrite:!1})));m.userData.i=t;let h={uCol:{value:k.deep},uK:{value:0}},g=new o(j(new i(u*1.7,l*1.9)),j(new n({vertexShader:de,fragmentShader:ue,uniforms:h,transparent:!0,depthWrite:!1,blending:2})));return g.position.z=-.08,f.add(g,m),O.add(f),(e.kind===`phone`?_e(e.srcs):ge(e.srcs[0],e.host)).then(e=>{let n=j(new s(e));n.colorSpace=a,n.anisotropy=Ce,n.minFilter=ee,p.uMap.value=n,oe(w,n),_.to(p.uReady,{value:1,duration:C?0:1.4,delay:C?0:.15*t,ease:`power2.inOut`})}).catch(()=>{}),{g:f,mesh:m,u:p,glowU:h,w:u,h:l,hover:0,at:{x:0,y:0,z:0,yaw:0},d:0}}),I=new c;I.position.copy(N),O.add(I);let L=new o(j(new f(.34,1)),j(new re({color:v.g300,wireframe:!0,transparent:!0,opacity:.55}))),Ee=new o(j(new f(.13,2)),j(new re({color:v.g100}))),De=new o(j(new i(2.4,2.4)),j(new n({vertexShader:de,fragmentShader:ue,uniforms:{uCol:{value:k.mid},uK:{value:.9}},transparent:!0,depthWrite:!1,blending:2})));I.add(De,L,Ee);let Oe=[.62,.9].map((t,n)=>{let r=new te(0,0,t,t*.92).getPoints(96).map(t=>new e(t.x,t.y,0)),i=new p(j(new u().setFromPoints(r)),j(new h({color:n?v.g500:v.g300,transparent:!0,opacity:n?.45:.6})));return i.rotation.set(1.1+n*.5,n*.7,0),I.add(i),i}),R=F.map(()=>new e),z=F.map(()=>new e),ke=j(new h({color:v.g500,transparent:!0,opacity:.45})),Ae=F.map(()=>{let e=j(new u);e.setAttribute(`position`,new g(new Float32Array(99),3));let t=new l(e,ke);return t.frustumCulled=!1,O.add(t),t}),je=(e,t,n,r,i)=>{let a=1-r;return i[0]=a*a*e.x+2*a*r*t.x+r*r*n.x,i[1]=a*a*e.y+2*a*r*t.y+r*r*n.y,i[2]=a*a*e.z+2*a*r*t.z+r*r*n.z,i},B=[0,0,0],Me=C?0:40,V=Me*A,H=j(new u);H.setAttribute(`position`,new g(new Float32Array(V*3),3)),H.setAttribute(`aCable`,new g(Float32Array.from({length:V},(e,t)=>Math.floor(t/Math.max(Me,1))),1)),H.setAttribute(`aBack`,new g(Float32Array.from({length:V},(e,t)=>+(t%3==0)),1)),H.setAttribute(`aOff`,new g(Float32Array.from({length:V},()=>Math.random()),1)),H.setAttribute(`aSpeed`,new g(Float32Array.from({length:V},()=>.12+Math.random()*.14),1));let Ne={uTime:P,uPx:{value:24*T},uCol:{value:k.hi},uCore:{value:N},uMid:{value:z},uEnd:{value:R}},Pe=new t(H,j(new n({vertexShader:fe,fragmentShader:pe,uniforms:Ne,transparent:!0,depthWrite:!1,blending:2})));Pe.frustumCulled=!1,O.add(Pe);let U=j(new u);U.setAttribute(`position`,new g(new Float32Array(54),3)),U.setAttribute(`aIdx`,new g(Float32Array.from({length:18},(e,t)=>t/18),1));let W={uK:{value:0},uA:{value:N},uB:{value:new e},uC:{value:new e},uPx:{value:64*T},uCol:{value:k.hi}},Fe=new t(U,j(new n({vertexShader:`
      attribute float aIdx; uniform float uK, uPx; uniform vec3 uA, uB, uC; varying float vA;
      void main(){
        float t = clamp(uK * 1.5 - aIdx * 0.5, 0.0, 1.0);
        vec3 p = mix(mix(uA, uB, t), mix(uB, uC, t), t);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uPx * (1.0 - aIdx * 0.85) / max(-mv.z, 0.1), 0.0, 44.0);
        vA = step(0.001, t) * (1.0 - step(0.999, t)) * (1.0 - aIdx);
      }`,fragmentShader:pe,uniforms:W,transparent:!0,depthWrite:!1,blending:2})));Fe.frustumCulled=!1,O.add(Fe);let Ie=[];for(let e=-8;e<=8;e+=.34)for(let t=-7;t<=2.5;t+=.34)Ie.push(e,-1.3,t);let Le={uPx:{value:9*T},uTime:P,uCol:{value:k.mid}},Re=j(new u);Re.setAttribute(`position`,new g(new Float32Array(Ie),3)),O.add(new t(Re,j(new n({vertexShader:me,fragmentShader:he,uniforms:Le,transparent:!0,depthWrite:!1}))));let ze={pos:new e(0,.55,8),look:new e(0,.16,0)},Be=()=>{let e=2*Math.tan(D.fov*Math.PI/360),t=D.aspect<1,n=t?.84:.6,r=Math.max(ye/.6,ve/D.aspect/n)/e,i=r*e*D.aspect/2;M.sx=t?i*1.6:Math.min(i*1.08,3.4),ze.pos.set(0,.32+r*.06,r)},G=0,K=0,q={cur:0},Ve=null,He=null,Ue=0,We=0,Ge=e=>{W.uB.value.copy(z[e]),W.uC.value.copy(R[e]),_.fromTo(W.uK,{value:0},{value:1,duration:1.1,ease:`power2.inOut`}),_.fromTo(F[e].u.uSweep,{value:0},{value:1,duration:1.1,delay:.55,ease:`power2.inOut`,onComplete:()=>{F[e].u.uSweep.value=-1}})},Ke=e=>{let t=be(e-G,A);G=e,K+=t,Ve?.kill(),He?.kill(),C?q.cur=K:(Ve=_.to(q,{cur:K,duration:1.3+Math.abs(t)*.15,ease:`expo.inOut`}),He=_.delayedCall(.75,()=>Ge(e)))},qe=()=>{let e=m.clientWidth,t=m.clientHeight;e&&t&&(w.setSize(e,t,!1),D.aspect=e/t,D.updateProjectionMatrix(),Be())},Je=new ie,Ye=new d,Xe=new d,J=new d,Y=-1,Ze=e=>{let t=m.getBoundingClientRect();Ye.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height)*2+1),Je.setFromCamera(Ye,D);let n=Je.intersectObjects(F.map(e=>e.mesh));return n.sort((e,t)=>Math.abs(F[e.object.userData.i].d)-Math.abs(F[t.object.userData.i].d)),n[0]?n[0].object.userData.i:-1},Qe=e=>{let t=m.getBoundingClientRect();if(Xe.set((e.clientX-t.left)/t.width*2-1,(e.clientY-t.top)/t.height*2-1),e.pointerType!==`mouse`)return;let n=Ze(e);n!==Y&&(Y=n,Se?.(n),m.style.cursor=n>=0?`pointer`:`grab`)},X=null,$e=e=>{X={x:e.clientX,y:e.clientY}},et=e=>{if(!X)return;let t=e.clientX-X.x,n=e.clientY-X.y;if(X=null,Math.abs(t)>50&&Math.abs(t)>Math.abs(n)){S?.(((G+(t<0?1:-1))%A+A)%A);return}if(Math.hypot(t,n)>8)return;let r=Ze(e);r<0||(r===G?xe?.(r,{x:e.clientX,y:e.clientY}):S?.(r))},tt=()=>{Xe.set(0,0),Y!==-1&&(Y=-1,Se?.(-1))};m.addEventListener(`pointermove`,Qe),m.addEventListener(`pointerdown`,$e),m.addEventListener(`pointerup`,et),m.addEventListener(`pointerleave`,tt);let nt=!1,rt=!1,Z=0,it=performance.now(),Q=0,at=+!!C,ot=at,$=new e,st=new e,ct=new e,lt=e=>{Z=requestAnimationFrame(lt);let t=Math.min((e-it)/1e3,.05);if(it=e,!nt)return;Q+=C?0:t,P.value=Q,Oe[0].rotation.z=Q*.35,Oe[1].rotation.z=-Q*.22,L.rotation.y=Q*.25,L.rotation.x=Q*.12,Ee.scale.setScalar(1+Math.sin(Q*2.2)*.08),De.quaternion.copy(D.quaternion);let n=t>0?(q.cur-We)/t:0;We=q.cur,Ue+=(n-Ue)*(1-5e-4**t);let r=Math.max(-1,Math.min(1,Ue*.45));ot+=(at-ot)*(1-.004**t);let i=1-ot;J.lerp(Xe,1-.02**t),O.rotation.x=i*.55,O.rotation.y=i*-.4+J.x*.05,O.position.set(0,-i*1.1,-i*3),st.setFromMatrixColumn(D.matrixWorld,0),ct.setFromMatrixColumn(D.matrixWorld,1),D.position.copy(ze.pos).addScaledVector(st,J.x*.18).addScaledVector(ct,-J.y*.12),D.lookAt(ze.look),D.updateMatrixWorld();let a=m.clientWidth,o=m.clientHeight,s=Math.abs(q.cur-K)<.3;F.forEach((e,n)=>{e.d=be(n-q.cur,A);let i=Te(e.d,e.at),c=Math.abs(e.d),l=n===G;e.g.position.set(i.x,i.y+Math.sin(Q*.7+n*1.7)*.02,i.z),e.g.rotation.y=i.yaw+(l?J.x*.08:0),e.g.rotation.x=l?J.y*.05:0,e.g.renderOrder=10-Math.round(c*2);let ee=l&&s?1:0;e.u.uFocus.value+=(ee-e.u.uFocus.value)*(1-(ee?.12:5e-4)**t),e.hover+=(+(n===Y)-e.hover)*(1-.01**t),e.u.uHover.value=e.hover,e.u.uVel.value=r,e.u.uBend.value=Math.abs(r)*.9,e.glowU.uK.value=e.u.uFocus.value,e.mesh.position.z=e.hover*.06,R[n].set(i.x,i.y,i.z-.06),z[n].copy(N).lerp(R[n],.5),z[n].y-=.55,z[n].z-=.4;let u=Ae[n].geometry.attributes.position;for(let e=0;e<=32;e++)je(N,z[n],R[n],e/32,B),u.setXYZ(e,B[0],B[1],B[2]);u.needsUpdate=!0;let d=x[n];if(d){e.g.updateMatrixWorld(),$.set(-e.w/2,e.h/2+.1,0),e.g.localToWorld($),$.project(D);let t=$.z<1&&Math.abs($.x)<1.15&&Math.abs($.y)<1.2&&c<1.4;d.style.transform=`translate3d(${($.x+1)/2*a}px, ${(1-$.y)/2*o}px, 0)`,d.style.opacity=t?String(Math.max(0,1-c*.5)):`0`}}),W.uK.value>0&&W.uK.value<1&&(W.uB.value.copy(z[G]),W.uC.value.copy(R[G])),rt||(rt=!0,Ge(G)),w.render(E,D)},ut=new IntersectionObserver(([e])=>{nt=e.isIntersecting},{rootMargin:`10%`});ut.observe(m);let dt=new ResizeObserver(qe);return dt.observe(m),qe(),se(w,E,D),Z=requestAnimationFrame(lt),{setEnter:e=>{at=C?1:e},focus:e=>{e!==G&&Ke(e)},dispose(){cancelAnimationFrame(Z),ut.disconnect(),dt.disconnect(),Ve?.kill(),He?.kill(),m.removeEventListener(`pointermove`,Qe),m.removeEventListener(`pointerdown`,$e),m.removeEventListener(`pointerup`,et),m.removeEventListener(`pointerleave`,tt),we.forEach(e=>e.dispose?.()),w.dispose()}}}export{xe as createEcosystem};