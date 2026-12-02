import{A as e,D as t,E as n,O as r,S as i,T as a,_ as o,c as s,g as c,k as l,o as u,t as d,w as f,x as p}from"./three-B-LbWpOx.js";var ee=`
  uniform float uBend;
  varying vec2 vUv;
  void main(){
    vUv = uv;
    vec3 p = position;
    p.z += uBend * (1.0 - pow(uv.x * 2.0 - 1.0, 2.0)) * 0.12;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`,m=`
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
`;function h(h,g,{onActive:te,onSelect:ne,onHover:_,reduced:v=!1,autoplay:y=3.4}={}){let b=new d({canvas:h,antialias:!0,alpha:!0,powerPreference:`high-performance`}),re=Math.min(window.devicePixelRatio,2);b.setPixelRatio(re);let x=new n,S=new p(30,1,.1,80),C=new s;x.add(C);let w=new e,ie=new e,ae=new r,oe=b.capabilities.getMaxAnisotropy(),T=0,E=g.map((e,n)=>{let r=+e.ratio,s=T+r/2;T+=r+.2;let u=new i(r,1,24,1),d=e=>new t({vertexShader:ee,fragmentShader:m,transparent:!0,depthWrite:!1,side:2,uniforms:{uMap:{value:null},uReady:{value:0},uFocus:{value:0},uHover:{value:0},uSplit:{value:0},uBend:{value:0},uReflect:{value:+!!e},uSize:{value:new l(r,1)},uBg:{value:w},uAccent:{value:ie}}}),f=new o(u,d(!1)),p=new o(u,d(!0));return p.scale.y=-1,f.userData={i:n,x:s,w:r},C.add(f,p),ae.load(e.src,e=>{e.colorSpace=a,e.anisotropy=oe,e.minFilter=c,f.material.uniforms.uMap.value=e,p.material.uniforms.uMap.value=e;let t=performance.now(),n=()=>{let e=Math.min((performance.now()-t)/600,1);f.material.uniforms.uReady.value=e,p.material.uniforms.uReady.value=e,e<1&&requestAnimationFrame(n)};n()}),{mesh:f,refl:p}}),D=T,O=e=>e-D*Math.floor((e+D/2)/D),k=()=>{let e=getComputedStyle(document.documentElement),t=e=>{let[t,n,r]=e.split(`,`).map(e=>parseFloat(e)/255),i=new u().setRGB(t,n,r,`srgb`);return[i.r,i.g,i.b]};w.set(...t(e.getPropertyValue(`--gl-bg`))),ie.set(...t(e.getPropertyValue(`--gl-accent`)))},A=.003,j=()=>{let e=h.clientWidth,t=h.clientHeight;if(!e||!t)return;b.setSize(e,t,!1),S.aspect=e/t;let n=2*Math.tan(S.fov*Math.PI/360),r=Math.max(2/n,(e<700?1.7:2.2)/.92/n/S.aspect);S.position.set(0,.12,r),S.lookAt(0,-.12,0),S.updateProjectionMatrix(),A=r*n*S.aspect/e},M=E[0].mesh.userData.x,N=M,P=0,F=!1,I=0,L=0,R=0,z=0,B=0,V=0,H=-1,U=-1,W=new f,G=new l,K=e=>{let t=h.getBoundingClientRect();G.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height)*2+1),W.setFromCamera(G,S);let n=W.intersectObjects(E.map(e=>e.mesh))[0];return n?n.object.userData.i:-1},q=e=>{let t=E[e].mesh.userData.x;return t+D*Math.round((N-t)/D)},se=()=>{let e=0,t=1/0;E.forEach((n,r)=>{let i=Math.abs(O(n.mesh.userData.x-M));i<t&&(t=i,e=r)}),M=E[e].mesh.userData.x+D*Math.round((M-E[e].mesh.userData.x)/D)},J=e=>{F=!0,I=L=e.clientX,R=performance.now(),z=0,B=0,h.setPointerCapture?.(e.pointerId)},Y=e=>{if(F){let t=e.clientX-L,n=performance.now();z=Math.max(z,Math.abs(e.clientX-I)),M-=t*A*1.4,B=-t*A*1.4/Math.max((n-R)/1e3,.008),L=e.clientX,R=n,V=0}else if(e.pointerType===`mouse`){let t=K(e);t!==H&&(H=t,_?.(t),h.style.cursor=t>=0?`pointer`:`grab`)}},X=e=>{if(F){if(F=!1,z<6){let t=K(e);t>=0&&(t===U?ne?.(t):(M=q(t),V=1))}else M+=Math.max(-4,Math.min(4,B*.22))}},ce=e=>{Math.abs(e.deltaX)<=Math.abs(e.deltaY)||(e.preventDefault(),M+=e.deltaX*A*1.2,V=0)},Z=!1,Q=0,le=()=>{Z=!0},ue=()=>{Z=!1,H!==-1&&(H=-1,_?.(-1))};h.addEventListener(`pointerdown`,J),h.addEventListener(`pointermove`,Y),h.addEventListener(`pointerup`,X),h.addEventListener(`pointercancel`,X),h.addEventListener(`pointerleave`,ue),h.addEventListener(`pointerenter`,le),h.addEventListener(`wheel`,ce,{passive:!1});let de=!1,$=0,fe=performance.now(),pe=e=>{$=requestAnimationFrame(pe);let t=Math.min((e-fe)/1e3,.05);if(fe=e,!de)return;if(F||(V+=t,V>.35&&V-t<=.35&&se()),!v&&y&&!F&&!Z&&!document.hidden){if(Q+=t,Q>y&&V>y){Q=0;let e=V;ge.step(1),V=e}}else Q=0;let n=N;N+=(M-N)*(v?1:1-(F?1e-4:.0022)**t),P+=((N-n)/Math.max(t,.001)-P)*.2;let r=Math.min(Math.abs(P),6),i=0,a=1/0;E.forEach(({mesh:e,refl:t},n)=>{let{x:o,w:s}=e.userData,c=O(o-N);Math.abs(c)<a&&(a=Math.abs(c),i=n);let l=Math.exp(-(c*c)/1.4),u=v?0:l*r*.09-(1-l)*r*.03,d=-.055*c*c*3+u,f=e.material.uniforms;f.uHover.value+=(+(n===H)-f.uHover.value)*.15;let p=f.uHover.value*.035;e.position.set(c,p,d),e.rotation.y=Math.atan(.33*c),t.position.set(c,-1.06-p,d),t.rotation.y=e.rotation.y;let ee=Math.max(0,1-Math.abs(c)/(s*.5+.9)),m=v?0:Math.max(-1,Math.min(1,P*.18));for(let n of[e,t]){let e=n.material.uniforms;e.uFocus.value=ee,e.uSplit.value=m,e.uBend.value=v?0:Math.max(-1.5,Math.min(1.5,P*.25)),e.uHover.value=f.uHover.value}e.visible=t.visible=Math.abs(c)<6}),i!==U&&(U=i,te?.(i)),b.render(x,S)},me=new IntersectionObserver(([e])=>{de=e.isIntersecting},{rootMargin:`15%`});me.observe(h);let he=new ResizeObserver(j);he.observe(h),window.addEventListener(`themechange`,k),k(),j(),$=requestAnimationFrame(pe);let ge={goTo(e){M=q(e),V=1},step(e){let t=((U+e)%g.length+g.length)%g.length;M=q(t),e>0&&M<N&&(M+=D),e<0&&M>N&&(M-=D),V=1},dispose(){cancelAnimationFrame($),me.disconnect(),he.disconnect(),window.removeEventListener(`themechange`,k),h.removeEventListener(`pointerdown`,J),h.removeEventListener(`pointermove`,Y),h.removeEventListener(`pointerup`,X),h.removeEventListener(`pointercancel`,X),h.removeEventListener(`pointerleave`,ue),h.removeEventListener(`pointerenter`,le),h.removeEventListener(`wheel`,ce),E.forEach(({mesh:e,refl:t})=>{e.geometry.dispose(),e.material.uniforms.uMap.value?.dispose(),e.material.dispose(),t.material.dispose()}),b.dispose()}};return ge}export{h as createArc};