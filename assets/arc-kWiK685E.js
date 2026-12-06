import{A as e,D as t,E as n,O as r,S as i,T as a,_ as o,c as s,g as c,k as l,o as u,t as d,w as f,x as p}from"./three-B-LbWpOx.js";import{n as ee,t as te}from"./warm-Bu_qH3bX.js";var ne=`
  uniform float uBend;
  varying vec2 vUv;
  void main(){
    vUv = uv;
    vec3 p = position;
    p.z += uBend * (1.0 - pow(uv.x * 2.0 - 1.0, 2.0)) * 0.12;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`,re=`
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
`;function m(m,h,{onActive:ie,onSelect:ae,onHover:g,reduced:_=!1,autoplay:v=3.4}={}){let y=new d({canvas:m,antialias:!0,alpha:!0,powerPreference:`high-performance`}),oe=Math.min(window.devicePixelRatio,2);y.setPixelRatio(oe);let b=new n,x=new p(30,1,.1,80),se=new s;b.add(se);let S=new e,C=new e,ce=new r,le=y.capabilities.getMaxAnisotropy(),w=0,T=h.map((e,n)=>{let r=+e.ratio,s=w+r/2;w+=r+.2;let u=new i(r,1,24,1),d=e=>new t({vertexShader:ne,fragmentShader:re,transparent:!0,depthWrite:!1,side:2,uniforms:{uMap:{value:null},uReady:{value:0},uFocus:{value:0},uHover:{value:0},uSplit:{value:0},uBend:{value:0},uReflect:{value:+!!e},uSize:{value:new l(r,1)},uBg:{value:S},uAccent:{value:C}}}),f=new o(u,d(!1)),p=new o(u,d(!0));return p.scale.y=-1,f.userData={i:n,x:s,w:r},se.add(f,p),ce.load(e.src,e=>{e.colorSpace=a,e.anisotropy=le,e.minFilter=c,f.material.uniforms.uMap.value=e,p.material.uniforms.uMap.value=e,ee(y,e);let t=performance.now(),n=()=>{let e=Math.min((performance.now()-t)/600,1);f.material.uniforms.uReady.value=e,p.material.uniforms.uReady.value=e,e<1&&requestAnimationFrame(n)};n()}),{mesh:f,refl:p}}),E=w,D=e=>e-E*Math.floor((e+E/2)/E),O=()=>{let e=getComputedStyle(document.documentElement),t=e=>{let[t,n,r]=e.split(`,`).map(e=>parseFloat(e)/255),i=new u().setRGB(t,n,r,`srgb`);return[i.r,i.g,i.b]};S.set(...t(e.getPropertyValue(`--gl-bg`))),C.set(...t(e.getPropertyValue(`--gl-accent`)))},k=.003,A=()=>{let e=m.clientWidth,t=m.clientHeight;if(!e||!t)return;y.setSize(e,t,!1),x.aspect=e/t;let n=2*Math.tan(x.fov*Math.PI/360),r=Math.max(2/n,(e<700?1.7:2.2)/.92/n/x.aspect);x.position.set(0,.12,r),x.lookAt(0,-.12,0),x.updateProjectionMatrix(),k=r*n*x.aspect/e},j=T[0].mesh.userData.x,M=j,N=0,P=!1,F=0,I=0,L=0,R=0,z=0,B=0,V=-1,H=-1,U=new f,W=new l,G=e=>{let t=m.getBoundingClientRect();W.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height)*2+1),U.setFromCamera(W,x);let n=U.intersectObjects(T.map(e=>e.mesh))[0];return n?n.object.userData.i:-1},K=e=>{let t=T[e].mesh.userData.x;return t+E*Math.round((M-t)/E)},ue=()=>{let e=0,t=1/0;T.forEach((n,r)=>{let i=Math.abs(D(n.mesh.userData.x-j));i<t&&(t=i,e=r)}),j=T[e].mesh.userData.x+E*Math.round((j-T[e].mesh.userData.x)/E)},q=e=>{P=!0,F=I=e.clientX,L=performance.now(),R=0,z=0,m.setPointerCapture?.(e.pointerId)},J=e=>{if(P){let t=e.clientX-I,n=performance.now();R=Math.max(R,Math.abs(e.clientX-F)),j-=t*k*1.4,z=-t*k*1.4/Math.max((n-L)/1e3,.008),I=e.clientX,L=n,B=0}else if(e.pointerType===`mouse`){let t=G(e);t!==V&&(V=t,g?.(t),m.style.cursor=t>=0?`pointer`:`grab`)}},Y=e=>{if(P){if(P=!1,R<6){let t=G(e);t>=0&&(t===H?ae?.(t):(j=K(t),B=1))}else j+=Math.max(-4,Math.min(4,z*.22))}},X=e=>{Math.abs(e.deltaX)<=Math.abs(e.deltaY)||(e.preventDefault(),j+=e.deltaX*k*1.2,B=0)},Z=!1,Q=0,de=()=>{Z=!0},fe=()=>{Z=!1,V!==-1&&(V=-1,g?.(-1))};m.addEventListener(`pointerdown`,q),m.addEventListener(`pointermove`,J),m.addEventListener(`pointerup`,Y),m.addEventListener(`pointercancel`,Y),m.addEventListener(`pointerleave`,fe),m.addEventListener(`pointerenter`,de),m.addEventListener(`wheel`,X,{passive:!1});let pe=!1,$=0,me=performance.now(),he=e=>{$=requestAnimationFrame(he);let t=Math.min((e-me)/1e3,.05);if(me=e,!pe)return;if(P||(B+=t,B>.35&&B-t<=.35&&ue()),!_&&v&&!P&&!Z&&!document.hidden){if(Q+=t,Q>v&&B>v){Q=0;let e=B;ve.step(1),B=e}}else Q=0;let n=M;M+=(j-M)*(_?1:1-(P?1e-4:.0022)**t),N+=((M-n)/Math.max(t,.001)-N)*.2;let r=Math.min(Math.abs(N),6),i=0,a=1/0;T.forEach(({mesh:e,refl:t},n)=>{let{x:o,w:s}=e.userData,c=D(o-M);Math.abs(c)<a&&(a=Math.abs(c),i=n);let l=Math.exp(-(c*c)/1.4),u=_?0:l*r*.09-(1-l)*r*.03,d=-.055*c*c*3+u,f=e.material.uniforms;f.uHover.value+=(+(n===V)-f.uHover.value)*.15;let p=f.uHover.value*.035;e.position.set(c,p,d),e.rotation.y=Math.atan(.33*c),t.position.set(c,-1.06-p,d),t.rotation.y=e.rotation.y;let ee=Math.max(0,1-Math.abs(c)/(s*.5+.9)),te=_?0:Math.max(-1,Math.min(1,N*.18));for(let n of[e,t]){let e=n.material.uniforms;e.uFocus.value=ee,e.uSplit.value=te,e.uBend.value=_?0:Math.max(-1.5,Math.min(1.5,N*.25)),e.uHover.value=f.uHover.value}e.visible=t.visible=Math.abs(c)<6}),i!==H&&(H=i,ie?.(i)),y.render(b,x)},ge=new IntersectionObserver(([e])=>{pe=e.isIntersecting},{rootMargin:`15%`});ge.observe(m);let _e=new ResizeObserver(A);_e.observe(m),window.addEventListener(`themechange`,O),O(),A(),te(y,b,x),$=requestAnimationFrame(he);let ve={goTo(e){j=K(e),B=1},step(e){let t=((H+e)%h.length+h.length)%h.length;j=K(t),e>0&&j<M&&(j+=E),e<0&&j>M&&(j-=E),B=1},dispose(){cancelAnimationFrame($),ge.disconnect(),_e.disconnect(),window.removeEventListener(`themechange`,O),m.removeEventListener(`pointerdown`,q),m.removeEventListener(`pointermove`,J),m.removeEventListener(`pointerup`,Y),m.removeEventListener(`pointercancel`,Y),m.removeEventListener(`pointerleave`,fe),m.removeEventListener(`pointerenter`,de),m.removeEventListener(`wheel`,X),T.forEach(({mesh:e,refl:t})=>{e.geometry.dispose(),e.material.uniforms.uMap.value?.dispose(),e.material.dispose(),t.material.dispose()}),y.dispose()}};return ve}export{m as createArc};