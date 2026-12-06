import{A as e,D as t,E as n,O as r,S as i,T as a,_ as o,c as s,d as ee,g as te,k as c,n as ne,o as re,t as ie,u as ae,x as oe,y as se}from"./three-B-LbWpOx.js";import{r as ce}from"./gsap-eiMn6HAD.js";import{n as le,t as ue}from"./warm-Bu_qH3bX.js";var l=1.6,u=.9,d=1.6,f=12,p=7,de=-.17,m=Math.PI/2,h=`
  vec2 fitUv(vec2 uv, float ratio, float faceRatio){
    if (ratio < faceRatio) uv.x = (uv.x - 0.5) * faceRatio / ratio + 0.5;
    else uv.y = (uv.y - 0.5) * ratio / faceRatio + 0.5;
    return uv;
  }
  bool inUnit(vec2 uv){ return uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0; }
`,g=`
  varying vec2 vUv;
  varying vec3 vN;
  void main(){
    vUv = uv;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,fe=`
  uniform sampler2D uMap;
  uniform float uReady, uRatio, uFaceRatio;
  uniform vec3 uBg;
  varying vec2 vUv;
  varying vec3 vN;
  ${h}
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
`,pe=`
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
`,me=`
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
`,he=`
  uniform sampler2D uA, uB;
  uniform float uRatioA, uRatioB, uDir;
  uniform vec2 uCellSize;
  uniform vec3 uCube;
  uniform vec3 uBg;
  varying vec3 vLocal;
  varying vec3 vNormalL;
  varying vec3 vN;
  varying vec2 vCell;
  ${h}
  vec3 sampleCover(sampler2D map, float ratio, vec2 local){
    vec2 uv = fitUv(vCell + local * uCellSize, ratio, ${(l/u).toFixed(4)});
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
`,ge=`
  uniform float uK;
  varying vec2 vUv;
  void main(){
    float d = length((vUv - 0.5) * vec2(1.0, 2.2));
    gl_FragColor = vec4(vec3(0.0), smoothstep(0.5, 0.0, d) * 0.55 * uK);
  }
`;function _(h,_,{onActive:_e,reduced:v=!1,autoplay:ve=5}={}){let y=new ie({canvas:h,antialias:!0,alpha:!0,powerPreference:`high-performance`});y.setPixelRatio(Math.min(window.devicePixelRatio,2));let b=new n,x=new oe(28,1,.1,50),S=new s,ye=new s;S.add(ye),b.add(S);let be=new re().setStyle(getComputedStyle(document.documentElement).getPropertyValue(`--g700`).trim()||`#2d4a32`),xe=new r,Se=y.capabilities.getMaxAnisotropy(),C=_.length,w=Array(C).fill(null),Ce=[4,0,5,1],we={4:0,0:1,5:2,1:3},T=[],E=[-1,-1,-1,-1];for(let e=0;e<6;e++){if(we[e]===void 0||C===0){T.push(new t({vertexShader:g,fragmentShader:pe,uniforms:{uBg:{value:be}}}));continue}let n=e===0||e===1?d:l;T.push(new t({vertexShader:g,fragmentShader:fe,uniforms:{uMap:{value:null},uReady:{value:0},uRatio:{value:1},uFaceRatio:{value:n/u},uBg:{value:be}}}))}let D=e=>{let t=(e%4+4)%4,n=(e%C+C)%C,r=T[Ce[t]].uniforms;(E[t]!==n||r.uMap.value!==w[n])&&(E[t]=n,r.uMap.value=w[n],r.uRatio.value=_[n].ratio,r.uReady.value=+!!w[n])},O=(e,t)=>{if(!C)return;let n=Math.min(e,t),r=Math.max(e,t);for(let e=n;e<=r;e++)D(e);let i=new Set;for(let e=n;e<=r;e++)i.add((e%4+4)%4);for(let e of[1,-1,2]){let n=t+e;i.has((n%4+4)%4)||(D(n),i.add((n%4+4)%4))}};_.forEach((e,t)=>{xe.load(e.src,e=>{e.colorSpace=a,e.anisotropy=Se,e.minFilter=te,w[t]=e,le(y,e),E.forEach((n,r)=>{if(n!==t)return;let i=T[Ce[r]].uniforms;i.uMap.value=e,ce.to(i.uReady,{value:1,duration:.6})})})});for(let e=-1;e<=2;e++)C&&D(e);let k=new o(new ne(l,u,d),T);ye.add(k);let A=l/f,j=u/p,M=new t({vertexShader:me,fragmentShader:he,uniforms:{uA:{value:null},uB:{value:null},uRatioA:{value:1},uRatioB:{value:1},uDir:{value:1},uCellSize:{value:new c(1/f,1/p)},uCube:{value:new e(A,j,j)},uBg:{value:be}}}),N=new ne(A,j,j),P=new Float32Array(168),Te=[];for(let e=0,t=0;e<p;e++)for(let n=0;n<f;n++,t++)P[t*2]=(n+.5)/f,P[t*2+1]=(e+.5)/p,Te.push({x:-.8+A*(n+.5),y:-.45+j*(e+.5),c:n,r:e,rnd:Math.random()});N.setAttribute(`aCell`,new ae(P,2));let F=new ee(N,M,84);F.visible=!1,F.frustumCulled=!1;let I=new s;I.add(F),S.add(I);let L=new o(new i(l*1.9,d*.9),new t({vertexShader:g,fragmentShader:ge,transparent:!0,depthWrite:!1,uniforms:{uK:{value:1}}}));L.rotation.x=-Math.PI/2,L.position.y=-.45-.12,b.add(L);let Ee=()=>{let e=h.clientWidth,t=h.clientHeight;if(!e||!t)return;y.setSize(e,t,!1),x.aspect=e/t;let n=2*Math.tan(x.fov*Math.PI/360),r=e<600?.88:.8,i=Math.max(u/.64/n,l/r/n/x.aspect);x.position.set(0,i*.2,d/2+i),x.lookAt(0,.08,0),x.updateProjectionMatrix()},R={rot:0,shatter:0},z=0,B=null,V=!1,H=1,U=!1,De=0,W=0,G=0,Oe=0,K=0,ke=!1,q=0,J=0,Ae=new c,je=new c,Y=e=>(e%C+C)%C,X=e=>{if(V)return;let t=Math.round(-R.rot/m);z=e,O(t,z),_e?.(Y(z)),B?.kill();let n=-z*m;v?(R.rot=n,O(z,z)):B=ce.to(R,{rot:n,duration:1.15,ease:`power3.inOut`,onComplete:()=>O(z,z)})},Z=new se,Me=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,Ne=1.9,Pe=e=>{for(let t=0;t<84;t++){let n=Te[t],r=(H>0?n.c:11-n.c)/f*.6+n.r/p*.18+n.rnd*.12,i=Math.min(Math.max((e*Ne-r)/.95,0),1),a=Me(i),o=Math.sin(Math.PI*i);Z.position.set(n.x+n.x/l*o*.22,n.y+n.y/u*o*.18,o*(.32+n.rnd*.25)),Z.rotation.set(a*m*H,o*(n.rnd-.5)*.5,o*(n.rnd-.5)*.3);let s=1-o*.22;Z.scale.set(s,s,s),Z.updateMatrix(),F.setMatrixAt(t,Z.matrix)}F.instanceMatrix.needsUpdate=!0},Fe=e=>{if(V)return;let t=Y(z),n=Y(z+e);if(v||!w[t]||!w[n]){X(z+e);return}V=!0,B?.kill(),R.rot=-z*m,H=e;let r=M.uniforms;r.uA.value=w[t],r.uB.value=w[n],r.uRatioA.value=_[t].ratio,r.uRatioB.value=_[n].ratio,r.uDir.value=e,z+=e,_e?.(Y(z)),Pe(0),k.visible=!1,F.visible=!0,R.shatter=0,B=ce.to(R,{shatter:1,duration:Ne,ease:`none`,onUpdate:()=>Pe(R.shatter),onComplete:()=>{R.rot=-z*m,O(z,z),k.visible=!0,F.visible=!1,V=!1}})},Ie=e=>{V||(U=!0,De=G=e.clientX,Oe=performance.now(),K=0,W=R.rot,B?.kill(),q=0,h.setPointerCapture?.(e.pointerId))},Le=e=>{let t=h.getBoundingClientRect();if(je.set((e.clientX-t.left)/t.width-.5,(e.clientY-t.top)/t.height-.5),!U)return;let n=performance.now();R.rot=W+(e.clientX-De)/t.width*Math.PI*1.1,K=(e.clientX-G)/Math.max(n-Oe,8),G=e.clientX,Oe=n},Q=()=>{if(!U)return;U=!1,q=0;let e=(R.rot-W)/m,t=z;e<-.22||K<-.6?t=z+1:(e>.22||K>.6)&&(t=z-1),X(t)},Re=()=>{ke=!0},ze=()=>{ke=!1,je.set(0,0)};h.addEventListener(`pointerdown`,Ie),h.addEventListener(`pointermove`,Le),h.addEventListener(`pointerup`,Q),h.addEventListener(`pointercancel`,Q),h.addEventListener(`pointerenter`,Re),h.addEventListener(`pointerleave`,ze);let Be=!1,$=0,Ve=0,He=performance.now(),Ue=e=>{$=requestAnimationFrame(Ue);let t=Math.min((e-He)/1e3,.05);if(He=e,!Be)return;v||(Ve+=t),q+=t,!v&&ve&&!V&&!U&&!ke&&!document.hidden?(J+=t,J>ve&&q>ve&&(J=0,X(z+1))):J=0,Ae.lerp(je,1-.02**t);let n=v?0:Math.sin(Ve*1.2)*.025,r=de+Ae.x*.14;ye.rotation.y=R.rot+r,I.rotation.y=r;let i=d/2-j/2;I.position.set(Math.sin(r)*i,0,Math.cos(r)*i),S.position.y=n,S.rotation.x=Ae.y*.08;let a=1-Math.min(n,.4)*1.4;L.scale.set(a,a,1),y.render(b,x)},We=new IntersectionObserver(([e])=>{Be=e.isIntersecting},{rootMargin:`10%`});We.observe(h);let Ge=new ResizeObserver(Ee);return Ge.observe(h),Ee(),ue(y,b,x),$=requestAnimationFrame(Ue),{next(){q=0,Fe(1)},prev(){q=0,Fe(-1)},goTo(e){q=0;let t=e-Y(z);t>C/2&&(t-=C),t<-C/2&&(t+=C),t&&X(z+t)},dispose(){cancelAnimationFrame($),We.disconnect(),Ge.disconnect(),B?.kill(),h.removeEventListener(`pointerdown`,Ie),h.removeEventListener(`pointermove`,Le),h.removeEventListener(`pointerup`,Q),h.removeEventListener(`pointercancel`,Q),h.removeEventListener(`pointerenter`,Re),h.removeEventListener(`pointerleave`,ze),w.forEach(e=>e?.dispose()),T.forEach(e=>e.dispose()),k.geometry.dispose(),N.dispose(),M.dispose(),L.geometry.dispose(),L.material.dispose(),y.dispose()}}}export{_ as createDice};