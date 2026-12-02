import{A as e,D as t,E as n,O as r,S as i,T as a,_ as o,c as s,d as ee,g as te,k as c,n as ne,o as re,t as ie,u as ae,x as oe,y as se}from"./three-B-LbWpOx.js";import{i as l}from"./gsap-DMp-CHTo.js";var u=1.6,d=.9,f=1.6,p=12,m=7,ce=-.17,h=Math.PI/2,g=`
  vec2 fitUv(vec2 uv, float ratio, float faceRatio){
    if (ratio < faceRatio) uv.x = (uv.x - 0.5) * faceRatio / ratio + 0.5;
    else uv.y = (uv.y - 0.5) * ratio / faceRatio + 0.5;
    return uv;
  }
  bool inUnit(vec2 uv){ return uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0; }
`,_=`
  varying vec2 vUv;
  varying vec3 vN;
  void main(){
    vUv = uv;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,le=`
  uniform sampler2D uMap;
  uniform float uReady, uRatio, uFaceRatio;
  uniform vec3 uBg;
  varying vec2 vUv;
  varying vec3 vN;
  ${g}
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
`,ue=`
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
`,de=`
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
`,fe=`
  uniform sampler2D uA, uB;
  uniform float uRatioA, uRatioB, uDir;
  uniform vec2 uCellSize;
  uniform vec3 uCube;
  uniform vec3 uBg;
  varying vec3 vLocal;
  varying vec3 vNormalL;
  varying vec3 vN;
  varying vec2 vCell;
  ${g}
  vec3 sampleCover(sampler2D map, float ratio, vec2 local){
    vec2 uv = fitUv(vCell + local * uCellSize, ratio, ${(u/d).toFixed(4)});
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
`,pe=`
  uniform float uK;
  varying vec2 vUv;
  void main(){
    float d = length((vUv - 0.5) * vec2(1.0, 2.2));
    gl_FragColor = vec4(vec3(0.0), smoothstep(0.5, 0.0, d) * 0.55 * uK);
  }
`;function v(g,v,{onActive:me,reduced:y=!1,autoplay:b=5}={}){let x=new ie({canvas:g,antialias:!0,alpha:!0,powerPreference:`high-performance`});x.setPixelRatio(Math.min(window.devicePixelRatio,2));let S=new n,C=new oe(28,1,.1,50),w=new s,T=new s;w.add(T),S.add(w);let E=new re().setStyle(getComputedStyle(document.documentElement).getPropertyValue(`--g700`).trim()||`#2d4a32`),he=new r,ge=x.capabilities.getMaxAnisotropy(),D=v.length,O=Array(D).fill(null),_e={4:0,0:1,5:2,1:3},k=[];for(let e=0;e<6;e++){let n=_e[e];if(n===void 0||n>=D){k.push(new t({vertexShader:_,fragmentShader:ue,uniforms:{uBg:{value:E}}}));continue}let r=e===0||e===1?f:u,i=new t({vertexShader:_,fragmentShader:le,uniforms:{uMap:{value:null},uReady:{value:0},uRatio:{value:v[n].ratio},uFaceRatio:{value:r/d},uBg:{value:E}}});he.load(v[n].src,e=>{e.colorSpace=a,e.anisotropy=ge,e.minFilter=te,O[n]=e,i.uniforms.uMap.value=e,l.to(i.uniforms.uReady,{value:1,duration:.6})}),k.push(i)}let A=new o(new ne(u,d,f),k);T.add(A);let j=u/p,M=d/m,N=new t({vertexShader:de,fragmentShader:fe,uniforms:{uA:{value:null},uB:{value:null},uRatioA:{value:1},uRatioB:{value:1},uDir:{value:1},uCellSize:{value:new c(1/p,1/m)},uCube:{value:new e(j,M,M)},uBg:{value:E}}}),P=new ne(j,M,M),F=new Float32Array(168),ve=[];for(let e=0,t=0;e<m;e++)for(let n=0;n<p;n++,t++)F[t*2]=(n+.5)/p,F[t*2+1]=(e+.5)/m,ve.push({x:-.8+j*(n+.5),y:-.45+M*(e+.5),c:n,r:e,rnd:Math.random()});P.setAttribute(`aCell`,new ae(F,2));let I=new ee(P,N,84);I.visible=!1,I.frustumCulled=!1;let L=new s;L.add(I),w.add(L);let R=new o(new i(u*1.9,f*.9),new t({vertexShader:_,fragmentShader:pe,transparent:!0,depthWrite:!1,uniforms:{uK:{value:1}}}));R.rotation.x=-Math.PI/2,R.position.y=-.45-.12,S.add(R);let ye=()=>{let e=g.clientWidth,t=g.clientHeight;if(!e||!t)return;x.setSize(e,t,!1),C.aspect=e/t;let n=2*Math.tan(C.fov*Math.PI/360),r=e<600?.88:.8,i=Math.max(d/.64/n,u/r/n/C.aspect);C.position.set(0,i*.2,f/2+i),C.lookAt(0,.08,0),C.updateProjectionMatrix()},z={rot:0,shatter:0},B=0,V=null,H=!1,U=1,W=!1,be=0,G=0,xe=0,Se=0,K=0,Ce=!1,q=0,J=0,we=new c,Te=new c,Y=e=>(e%D+D)%D,X=e=>{if(H)return;B=e,me?.(Y(B)),V?.kill();let t=-B*h;y?z.rot=t:V=l.to(z,{rot:t,duration:1.15,ease:`power3.inOut`})},Z=new se,Ee=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,De=1.9,Oe=e=>{for(let t=0;t<84;t++){let n=ve[t],r=(U>0?n.c:11-n.c)/p*.6+n.r/m*.18+n.rnd*.12,i=Math.min(Math.max((e*De-r)/.95,0),1),a=Ee(i),o=Math.sin(Math.PI*i);Z.position.set(n.x+n.x/u*o*.22,n.y+n.y/d*o*.18,o*(.32+n.rnd*.25)),Z.rotation.set(a*h*U,o*(n.rnd-.5)*.5,o*(n.rnd-.5)*.3);let s=1-o*.22;Z.scale.set(s,s,s),Z.updateMatrix(),I.setMatrixAt(t,Z.matrix)}I.instanceMatrix.needsUpdate=!0},ke=e=>{if(H)return;let t=Y(B),n=Y(B+e);if(y||!O[t]||!O[n]){X(B+e);return}H=!0,V?.kill(),z.rot=-B*h,U=e;let r=N.uniforms;r.uA.value=O[t],r.uB.value=O[n],r.uRatioA.value=v[t].ratio,r.uRatioB.value=v[n].ratio,r.uDir.value=e,B+=e,me?.(Y(B)),Oe(0),A.visible=!1,I.visible=!0,z.shatter=0,V=l.to(z,{shatter:1,duration:De,ease:`none`,onUpdate:()=>Oe(z.shatter),onComplete:()=>{z.rot=-B*h,A.visible=!0,I.visible=!1,H=!1}})},Ae=e=>{H||(W=!0,be=xe=e.clientX,Se=performance.now(),K=0,G=z.rot,V?.kill(),q=0,g.setPointerCapture?.(e.pointerId))},je=e=>{let t=g.getBoundingClientRect();if(Te.set((e.clientX-t.left)/t.width-.5,(e.clientY-t.top)/t.height-.5),!W)return;let n=performance.now();z.rot=G+(e.clientX-be)/t.width*Math.PI*1.1,K=(e.clientX-xe)/Math.max(n-Se,8),xe=e.clientX,Se=n},Q=()=>{if(!W)return;W=!1,q=0;let e=(z.rot-G)/h,t=B;e<-.22||K<-.6?t=B+1:(e>.22||K>.6)&&(t=B-1),X(t)},Me=()=>{Ce=!0},Ne=()=>{Ce=!1,Te.set(0,0)};g.addEventListener(`pointerdown`,Ae),g.addEventListener(`pointermove`,je),g.addEventListener(`pointerup`,Q),g.addEventListener(`pointercancel`,Q),g.addEventListener(`pointerenter`,Me),g.addEventListener(`pointerleave`,Ne);let Pe=!1,$=0,Fe=0,Ie=performance.now(),Le=e=>{$=requestAnimationFrame(Le);let t=Math.min((e-Ie)/1e3,.05);if(Ie=e,!Pe)return;y||(Fe+=t),q+=t,!y&&b&&!H&&!W&&!Ce&&!document.hidden?(J+=t,J>b&&q>b&&(J=0,X(B+1))):J=0,we.lerp(Te,1-.02**t);let n=y?0:Math.sin(Fe*1.2)*.025,r=ce+we.x*.14;T.rotation.y=z.rot+r,L.rotation.y=r;let i=f/2-M/2;L.position.set(Math.sin(r)*i,0,Math.cos(r)*i),w.position.y=n,w.rotation.x=we.y*.08;let a=1-Math.min(n,.4)*1.4;R.scale.set(a,a,1),x.render(S,C)},Re=new IntersectionObserver(([e])=>{Pe=e.isIntersecting},{rootMargin:`10%`});Re.observe(g);let ze=new ResizeObserver(ye);return ze.observe(g),ye(),$=requestAnimationFrame(Le),{next(){q=0,ke(1)},prev(){q=0,ke(-1)},goTo(e){q=0;let t=e-Y(B);t>D/2&&(t-=D),t<-D/2&&(t+=D),t&&X(B+t)},dispose(){cancelAnimationFrame($),Re.disconnect(),ze.disconnect(),V?.kill(),g.removeEventListener(`pointerdown`,Ae),g.removeEventListener(`pointermove`,je),g.removeEventListener(`pointerup`,Q),g.removeEventListener(`pointercancel`,Q),g.removeEventListener(`pointerenter`,Me),g.removeEventListener(`pointerleave`,Ne),k.forEach(e=>{e.uniforms.uMap?.value?.dispose(),e.dispose()}),A.geometry.dispose(),P.dispose(),N.dispose(),R.geometry.dispose(),R.material.dispose(),x.dispose()}}}export{v as createDice};