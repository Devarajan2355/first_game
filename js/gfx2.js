// gfx2.js - second graphics pass (3D view + menus). Loaded after gfx.js. Nothing in the older files is edited.
//
//  POST-PROCESSING (Medium + High): the 3D scene is drawn into a half-float buffer, then
//    - bloom: lamps, lasers, sparks, explosions, barrels and objective markers glow
//    - anti-aliasing (High): 4x MSAA - the original renderer had none, so edges were jagged
//    - cinematic grade per location (warm / cool / icy), ACES-style tone curve, soft vignette
//    - screen effects: radial blur while dashing, red edges + chromatic split when hurt, desaturation at low health,
//      blue tint in Focus Time, red tint during alarms, fine film grain (kills banding in dark areas)
//    - adaptive resolution: if the frame rate drops the 3D buffer shrinks before the quality level is lowered
//  If the GPU lacks float render targets or a shader fails to compile, post-processing switches itself off and the
//  game renders exactly as before. Pause menu -> "Post effects: On/Off" turns it off by hand.
//
//  TEXTURES (once per mission, no runtime cost): panelled walls, planked crates, hazard doors, floor with baked ambient
//    shading along walls, dirt, cracks and markings around the terminal, vault and extraction zone.
//  EFFECTS: glowing bullet tracers, footstep dust, red ground glow under alerted guards, halos on objectives,
//    dash field-of-view kick and a light camera bob.
//  MENUS: gradient panels, glowing buttons (pure CSS).
(function(){
if(!window.SA){console.warn('gfx2.js needs core2.js');return}
const PI=Math.PI,TAU=6.283;
const GF2=window.GF2={post:false,scale:1,why:'not started',f:0,d:0};
const qv=()=>window.GF?GF.q():2;

// ================= menus (CSS only) =================
function injectCSS(){
  const s=document.createElement('style');
  s.textContent=
   '.ov{background:radial-gradient(ellipse at 50% 28%,rgba(18,42,60,.95),rgba(4,6,10,.97) 72%)}'+
   '@media (pointer:fine){.ov{backdrop-filter:blur(4px)}}'+
   'h1{filter:drop-shadow(0 0 14px rgba(77,255,184,.5))}'+
   '@supports ((-webkit-background-clip:text) or (background-clip:text)){h1{background:linear-gradient(180deg,#c9ffee 0%,#4dffb8 55%,#1ea982 100%);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none}}'+
   'button{background:linear-gradient(180deg,#15293b,#0a141d);border-color:rgba(77,255,184,.75);border-radius:12px;'+
     'box-shadow:0 0 0 1px rgba(0,0,0,.45) inset,0 4px 14px rgba(0,0,0,.45),0 0 12px rgba(77,255,184,.12);transition:transform .08s,box-shadow .15s}'+
   '@media (hover:hover){button:hover{box-shadow:0 0 0 1px rgba(0,0,0,.45) inset,0 4px 16px rgba(0,0,0,.5),0 0 18px rgba(77,255,184,.35)}}'+
   'button:active{transform:scale(.97)}'+
   'button small{color:#9fc9bb}';
  document.head.appendChild(s);
}

// ================= 3D =================
function init3D(){
  const S=window.SA3D;
  if(!S||!S.root||typeof THREE==='undefined')return;
  const R3=S.R3,S3=S.S3,cam3=S.cam3,K=S.K,root=S.root;
  const orig=R3.render.bind(R3);
  GF2.fov0=cam3.fov||68;

  // ---------------- post-processing ----------------
  const POST={ok:false,key:'',checked:false,frames:0,acc:16,last:performance.now(),lastScale:performance.now()};
  const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
  const FS_BRIGHT=
   'uniform sampler2D tDiffuse;uniform vec2 texel;uniform float thresh;varying vec2 vUv;'+
   'void main(){'+
   ' vec3 c=texture2D(tDiffuse,vUv+texel*vec2(-1.0,-1.0)).rgb+texture2D(tDiffuse,vUv+texel*vec2(1.0,-1.0)).rgb'+
   '       +texture2D(tDiffuse,vUv+texel*vec2(-1.0,1.0)).rgb+texture2D(tDiffuse,vUv+texel*vec2(1.0,1.0)).rgb;'+
   ' c*=0.25;'+
   ' float l=max(c.r,max(c.g,c.b));'+
   ' float k=smoothstep(thresh,thresh+0.5,l);'+
   ' gl_FragColor=vec4(c*k,1.0);'+
   '}';
  const FS_BLUR=
   'uniform sampler2D tDiffuse;uniform vec2 dir;varying vec2 vUv;'+
   'void main(){'+
   ' vec3 c=texture2D(tDiffuse,vUv).rgb*0.2270270270;'+
   ' c+=texture2D(tDiffuse,vUv+dir*1.3846153846).rgb*0.3162162162;'+
   ' c+=texture2D(tDiffuse,vUv-dir*1.3846153846).rgb*0.3162162162;'+
   ' c+=texture2D(tDiffuse,vUv+dir*3.2307692308).rgb*0.0702702703;'+
   ' c+=texture2D(tDiffuse,vUv-dir*3.2307692308).rgb*0.0702702703;'+
   ' gl_FragColor=vec4(c,1.0);'+
   '}';
  const FS_COMP=
   'uniform sampler2D tScene;uniform sampler2D tBloom;uniform vec2 resolution;uniform float time;'+
   'uniform float bloom;uniform float exposure;uniform vec3 shadowTint;uniform vec3 highTint;uniform float sat;'+
   'uniform float vig;uniform float chroma;uniform float grain;uniform float dashBlur;uniform float hurt;'+
   'uniform float lowhp;uniform float focus;uniform float alarm;'+
   'varying vec2 vUv;'+
   'vec3 aces(vec3 x){float a=2.51;float b=0.03;float c=2.43;float d=0.59;float e=0.14;return clamp((x*(a*x+b))/(x*(c*x+d)+e),0.0,1.0);}'+
   'vec3 toSRGB(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-0.055,step(vec3(0.0031308),c));}'+
   'void main(){'+
   ' vec2 uv=vUv;vec2 d=uv-0.5;'+
   ' float edge=dot(d,d);'+
   ' vec3 col;'+
   ' if(dashBlur>0.001){'+
   '  vec3 s=vec3(0.0);'+
   '  for(int i=0;i<6;i++){float k=float(i)/5.0;s+=texture2D(tScene,uv-d*dashBlur*k*0.22).rgb;}'+
   '  col=s/6.0;'+
   ' }else{'+
   '  float ca=chroma*edge*2.0;'+
   '  col=vec3(texture2D(tScene,uv+d*ca).r,texture2D(tScene,uv).g,texture2D(tScene,uv-d*ca).b);'+
   ' }'+
   ' col+=texture2D(tBloom,uv).rgb*bloom;'+
   ' col*=exposure;'+
   ' float l=dot(col,vec3(0.299,0.587,0.114));'+
   ' col*=mix(shadowTint,highTint,smoothstep(0.0,0.8,l));'+
   ' col=mix(vec3(l),col,sat);'+
   ' col=mix(col,aces(col),0.85);'+
   ' col*=mix(1.0,1.0-smoothstep(0.12,0.5,edge),vig);'+
   ' col=mix(col,col*vec3(1.25,0.7,0.7),alarm*0.35);'+
   ' col=mix(col,col*vec3(1.3,0.45,0.45),hurt*smoothstep(0.05,0.4,edge));'+
   ' col=mix(col,vec3(dot(col,vec3(0.299,0.587,0.114))),lowhp*0.6);'+
   ' col=mix(col,col*vec3(0.75,0.95,1.25),focus);'+
   ' float g=fract(sin(dot(uv*resolution+vec2(time*37.0,time*11.0),vec2(12.9898,78.233)))*43758.5453);'+
   ' col+=(g-0.5)*grain;'+
   ' gl_FragColor=vec4(toSRGB(clamp(col,0.0,1.0)),1.0);'+
   '}';

  function fail(why){
    if(GF2.post)console.error('gfx2: post-processing off -',why);
    GF2.post=false;POST.ok=false;GF2.why=String(why);
    try{R3.setRenderTarget(null)}catch(e){}
  }
  // Self-check of the colour path: draw mid-grey (sRGB 128) into a tiny 8-bit target and read it back.
  // Linear storage gives ~55, an already sRGB-encoded target would give ~128. Anything else = don't trust the pipeline.
  function calibrate(){
    const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.UnsignedByteType});
    const sc=new THREE.Scene(),cm=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pl=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({color:0x808080}));
    pl.position.z=-.5;sc.add(pl);
    R3.setRenderTarget(rt);orig(sc,cm);
    const px=new Uint8Array(4);R3.readRenderTargetPixels(rt,0,0,1,1,px);
    R3.setRenderTarget(null);rt.dispose();pl.geometry.dispose();pl.material.dispose();
    return px[0];
  }
  function setupPost(){
    try{
      const ex=R3.extensions,hasF=!!(ex&&ex.has&&ex.has('EXT_color_buffer_float')),hasH=hasF||!!(ex&&ex.has&&ex.has('EXT_color_buffer_half_float'));
      if(!hasH){GF2.why='GPU has no float render targets';return false}
      POST.msaa=hasF&&!!(R3.capabilities&&R3.capabilities.maxSamples>=4);
      POST.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
      POST.scene=new THREE.Scene();
      POST.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);POST.quad.frustumCulled=false;POST.scene.add(POST.quad);
      const V2=(x,y)=>new THREE.Vector2(x,y),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
      const mat=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
      POST.mBright=mat(FS_BRIGHT,{tDiffuse:{value:null},texel:{value:V2(0,0)},thresh:{value:.6}});
      POST.mBlur=mat(FS_BLUR,{tDiffuse:{value:null},dir:{value:V2(0,0)}});
      POST.mComp=mat(FS_COMP,{tScene:{value:null},tBloom:{value:null},resolution:{value:V2(1,1)},time:{value:0},bloom:{value:.5},exposure:{value:1.1},
        shadowTint:{value:V3(1,1,1)},highTint:{value:V3(1,1,1)},sat:{value:1},vig:{value:.3},chroma:{value:.004},grain:{value:.03},dashBlur:{value:0},
        hurt:{value:0},lowhp:{value:0},focus:{value:0},alarm:{value:0}});
      const v=calibrate();
      if(v<40||v>72){GF2.why='colour check failed (read '+v+', expected ~55)';console.warn('gfx2: '+GF2.why);return false}
      return true;
    }catch(err){GF2.why='setup error: '+err.message;console.error('gfx2 setup',err);return false}
  }
  function ensure(){
    const v=POST.v||(POST.v=new THREE.Vector2());R3.getDrawingBufferSize(v);
    const Q=qv(),sc=Q>=2?GF2.scale:Math.min(.85,GF2.scale);
    const w=Math.max(16,Math.floor(v.x*sc)),h=Math.max(16,Math.floor(v.y*sc)),samples=(Q>=2&&POST.msaa)?4:0,key=w+'x'+h+':'+samples;
    if(key===POST.key)return;
    for(const k of['rt','a','b'])if(POST[k]){POST[k].dispose()}
    const o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
    POST.rt=new THREE.WebGLRenderTarget(w,h,Object.assign({depthBuffer:true,samples},o));
    const dv=Q>=2?4:6,bw=Math.max(4,Math.floor(w/dv)),bh=Math.max(4,Math.floor(h/dv));
    POST.a=new THREE.WebGLRenderTarget(bw,bh,Object.assign({depthBuffer:false},o));
    POST.b=new THREE.WebGLRenderTarget(bw,bh,Object.assign({depthBuffer:false},o));
    POST.key=key;POST.w=w;POST.h=h;POST.bw=bw;POST.bh=bh;
  }
  function pass(mat,src,dst){
    mat.uniforms.tDiffuse.value=src;POST.quad.material=mat;R3.setRenderTarget(dst);orig(POST.scene,POST.cam);
  }
  // colour grade per location: India warm, USA cool teal, Ukraine icy
  const GRADE=[
   {sh:[1.04,.95,.86],hi:[1.1,1.02,.9],sat:1.1},
   {sh:[.9,.99,1.1],hi:[1,1.03,1.06],sat:1.04},
   {sh:[.88,.98,1.12],hi:[1.02,1.06,1.12],sat:.96}
  ];
  function renderPost(scene,camera){
    ensure();
    const Q=qv(),u=POST.mComp.uniforms,g=GRADE[cIdx]||GRADE[0];
    // 1. scene -> float buffer (MSAA on High)
    R3.setRenderTarget(POST.rt);orig(scene,camera);
    // 2. bright pass + blur (two round trips, the second one wider)
    POST.mBright.uniforms.texel.value.set(2/POST.w,2/POST.h);POST.mBright.uniforms.thresh.value=.6;
    pass(POST.mBright,POST.rt.texture,POST.a);
    for(let i=0;i<2;i++){
      const r=i?1.7:1;
      POST.mBlur.uniforms.dir.value.set(r/POST.bw,0);pass(POST.mBlur,POST.a.texture,POST.b);
      POST.mBlur.uniforms.dir.value.set(0,r/POST.bh);pass(POST.mBlur,POST.b.texture,POST.a);
    }
    // 3. composite to the screen
    GF2.f+=((window.SK&&SK.focus>0?1:0)-GF2.f)*.15;GF2.d+=((window.SK&&SK.dash>0?1:0)-GF2.d)*.3;
    const hurtV=Math.min(1,Math.max(0,P.hurt||0)),low=(hp>0&&hp<maxHp*.3)?1-hp/(maxHp*.3):0,al=window.GF?(GF.al||0):0;
    u.tScene.value=POST.rt.texture;u.tBloom.value=POST.a.texture;u.resolution.value.set(POST.w,POST.h);u.time.value=t%100;
    u.bloom.value=Q>=2?.62:.42;u.exposure.value=1.12;u.sat.value=g.sat;u.vig.value=.3;
    u.shadowTint.value.set(g.sh[0],g.sh[1],g.sh[2]);u.highTint.value.set(g.hi[0],g.hi[1],g.hi[2]);
    u.chroma.value=.003+hurtV*.012;u.grain.value=Q>=2?.035:.02;u.dashBlur.value=GF2.d;u.hurt.value=hurtV;u.lowhp.value=low;u.focus.value=GF2.f*.35;u.alarm.value=al;
    R3.setRenderTarget(null);POST.quad.material=POST.mComp;orig(POST.scene,POST.cam);
    // 4. first frame only: make sure every shader really compiled, otherwise give up and render the old way
    if(!POST.checked){
      POST.checked=true;
      for(const m of[POST.mBright,POST.mBlur,POST.mComp]){
        const p=R3.properties&&R3.properties.get(m)&&R3.properties.get(m).currentProgram;
        if(p&&p.diagnostics&&p.diagnostics.runnable===false){fail('shader did not compile');return}
      }
    }
    // adaptive resolution: shrink the 3D buffer when slow, grow it back slowly when fast
    const n=performance.now(),d=n-POST.last;POST.last=n;
    if(d<250){
      POST.acc=POST.acc*.94+d*.06;
      if(n-POST.lastScale>1200){
        if(POST.acc>27&&GF2.scale>.6){GF2.scale=Math.max(.6,Math.round((GF2.scale-.1)*100)/100);POST.lastScale=n}
        else if(POST.acc<19&&GF2.scale<1){GF2.scale=Math.min(1,Math.round((GF2.scale+.05)*100)/100);POST.lastScale=n}
      }
    }
  }
  const active=()=>GF2.post&&POST.ok&&qv()>=1&&SET.post!==false;
  R3.render=function(scene,camera){
    if(scene!==S3||!active())return orig(scene,camera);
    try{renderPost(scene,camera)}catch(err){fail(err&&err.message||err);return orig(scene,camera)}
  };
  if(setupPost()){POST.ok=true;GF2.post=true;GF2.why='ok'}

  // ---------------- textures ----------------
  const TEX={};
  let seed=1;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  function speckle(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=(i&1)?'rgba(0,0,0,'+a+')':'rgba(255,255,255,'+a*.8+')';g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2)}}
  function wallTex(){
    const c=mkCanvas(256,400),g=c.getContext('2d');
    const gr=g.createLinearGradient(0,0,0,400);gr.addColorStop(0,'#f4f4f4');gr.addColorStop(.7,'#dadada');gr.addColorStop(1,'#a8a8a8');g.fillStyle=gr;g.fillRect(0,0,256,400);
    g.strokeStyle='rgba(0,0,0,.38)';g.lineWidth=3;g.strokeRect(5,5,246,390);
    g.beginPath();g.moveTo(5,135);g.lineTo(251,135);g.moveTo(5,270);g.lineTo(251,270);g.stroke();
    g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=2;g.strokeRect(8,8,240,384);
    g.fillStyle='rgba(0,0,0,.35)';for(const x of[16,240])for(const y of[16,124,147,258,282,384]){g.beginPath();g.arc(x,y,3,0,TAU);g.fill()}
    for(let i=0;i<7;i++){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(70,30+i*13,116,5)}
    g.save();g.beginPath();g.rect(5,340,246,40);g.clip();
    for(let x=-60;x<300;x+=28){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.moveTo(x,380);g.lineTo(x+14,380);g.lineTo(x+54,340);g.lineTo(x+40,340);g.fill()}
    g.restore();speckle(g,256,400,520,.07);
    return c;
  }
  function crateTex(){
    const c=mkCanvas(256,256),g=c.getContext('2d');
    g.fillStyle='#ead7ae';g.fillRect(0,0,256,256);
    for(let i=0;i<4;i++){g.fillStyle=i&1?'rgba(0,0,0,.06)':'rgba(255,255,255,.12)';g.fillRect(i*64,0,64,256)}
    g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=3;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,256);g.stroke()}
    g.lineWidth=14;g.strokeStyle='rgba(60,35,10,.55)';g.strokeRect(10,10,236,236);
    g.beginPath();g.moveTo(14,14);g.lineTo(242,242);g.moveTo(242,14);g.lineTo(14,242);g.stroke();
    g.fillStyle='rgba(0,0,0,.45)';for(const x of[18,238])for(const y of[18,238]){g.beginPath();g.arc(x,y,4,0,TAU);g.fill()}
    speckle(g,256,256,420,.08);return c;
  }
  function doorTex(){
    const c=mkCanvas(256,400),g=c.getContext('2d');
    g.fillStyle='#f2f2f2';g.fillRect(0,0,256,400);
    g.save();g.beginPath();g.rect(0,0,256,400);g.clip();
    for(let x=-400;x<300;x+=56){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.moveTo(x,400);g.lineTo(x+28,400);g.lineTo(x+428,0);g.lineTo(x+400,0);g.fill()}
    g.restore();
    g.fillStyle='rgba(20,20,20,.75)';g.fillRect(70,140,116,110);g.fillStyle='#e8e8e8';g.beginPath();g.arc(128,195,26,0,TAU);g.fill();
    g.fillStyle='rgba(20,20,20,.8)';g.beginPath();g.arc(128,195,10,0,TAU);g.fill();
    g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=4;g.strokeRect(4,4,248,392);speckle(g,256,400,300,.06);return c;
  }
  const tex=(k,fn)=>{if(!TEX[k]){const t=new THREE.CanvasTexture(fn());t.anisotropy=Math.min(8,(R3.capabilities&&R3.capabilities.getMaxAnisotropy&&R3.capabilities.getMaxAnisotropy())||4);TEX[k]=t}return TEX[k]};

  function paintFloor(f){
    const map=f.material.map,cv=map&&map.image;if(!cv||!cv.getContext)return;
    const g=cv.getContext('2d');seed=(lvl*7919+cIdx*104729+13)>>>0;
    const WW=W*T,HH=H*T;
    // dirt + stains
    for(let i=0;i<110;i++){
      const x=rnd()*WW,y=rnd()*HH,r=18+rnd()*46,rg=g.createRadialGradient(x,y,0,x,y,r);
      const warm=rnd()<.4;rg.addColorStop(0,warm?'rgba(110,85,55,.10)':'rgba(0,0,0,.10)');rg.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=rg;g.fillRect(x-r,y-r,r*2,r*2);
    }
    // cracks
    g.lineWidth=1.2;
    for(let i=0;i<26;i++){
      let x=rnd()*WW,y=rnd()*HH;g.strokeStyle='rgba(0,0,0,'+(.14+rnd()*.12)+')';g.beginPath();g.moveTo(x,y);
      for(let k=0;k<5;k++){x+=(rnd()-.5)*26;y+=(rnd()-.5)*26;g.lineTo(x,y)}g.stroke();
    }
    // baked ambient shading along every wall edge
    const edge=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(rx,ry,rw,rh)};
    const D=16;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(solid(x,y))continue;const px=x*T,py=y*T;
      if(solid(x,y-1))edge(0,py,0,py+D,px,py,T,D);
      if(solid(x,y+1))edge(0,py+T,0,py+T-D,px,py+T-D,T,D);
      if(solid(x-1,y))edge(px,0,px+D,0,px,py,D,T);
      if(solid(x+1,y))edge(px+T,0,px+T-D,0,px+T-D,py,D,T);
    }
    // markings: extraction zone, vault, terminal
    const ring=(x,y,r,col,w,dash)=>{g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.setLineDash([])};
    if(exit){ring(exit.x,exit.y,46,'rgba(77,255,184,.28)',3);ring(exit.x,exit.y,30,'rgba(77,255,184,.2)',2,[6,6]);
      g.strokeStyle='rgba(77,255,184,.3)';g.lineWidth=3;for(let i=0;i<4;i++){const a=i*PI/2+PI/4;g.beginPath();g.moveTo(exit.x+Math.cos(a)*54,exit.y+Math.sin(a)*54);g.lineTo(exit.x+Math.cos(a)*64,exit.y+Math.sin(a)*64);g.stroke()}}
    if(doc){ring(doc.x,doc.y,72,'rgba(255,216,77,.3)',4,[12,10]);ring(doc.x,doc.y,92,'rgba(255,216,77,.16)',2)}
    if(term){g.fillStyle='rgba(77,210,255,.10)';g.fillRect(term.x-28,term.y-24,56,48);g.strokeStyle='rgba(77,210,255,.3)';g.lineWidth=2;g.strokeRect(term.x-28,term.y-24,56,48);
      g.beginPath();g.moveTo(term.x-28,term.y);g.lineTo(term.x+28,term.y);g.moveTo(term.x,term.y-24);g.lineTo(term.x,term.y+24);g.stroke()}
    try{if(window.BASE&&BASE.paint)BASE.paint(g)}catch(err){console.error('base floor',err)}      // base.js: stencils for the room roles
    map.anisotropy=Math.min(8,(R3.capabilities&&R3.capabilities.getMaxAnisotropy&&R3.capabilities.getMaxAnisotropy())||4);
    map.needsUpdate=true;
  }
  let lastFloor=null;
  function upgradeLevel(){
    const f=root.children.find(o=>o.isMesh&&!o.isInstancedMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===W*2&&o.geometry.parameters.height===H*2&&o.material&&o.material.map);
    if(!f||f===lastFloor)return;lastFloor=f;
    paintFloor(f);
    for(const o of root.children){
      if(!o.isInstancedMesh||!o.geometry||!o.geometry.parameters||!o.material)continue;
      const h=o.geometry.parameters.height,k=h===3.2?'wall':h===1.3?'crate':h===3?'door':null;if(!k)continue;
      const m=o.material.clone();m.map=k==='wall'?tex('wall',wallTex):k==='crate'?tex('crate',crateTex):tex('door',doorTex);m.needsUpdate=true;o.material=m;
    }
  }

  // ---------------- effects: glows, halos ----------------
  const perm=new THREE.Group();S3.add(perm);
  const gc=mkCanvas(64,64),gg=gc.getContext('2d'),grd=gg.createRadialGradient(32,32,0,32,32,32);
  grd.addColorStop(0,'rgba(255,255,255,1)');grd.addColorStop(.4,'rgba(255,255,255,.4)');grd.addColorStop(1,'rgba(255,255,255,0)');gg.fillStyle=grd;gg.fillRect(0,0,64,64);
  const glowTex=new THREE.CanvasTexture(gc);
  const mkHalo=col=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.renderOrder=2;perm.add(s);return s};
  const hTerm=mkHalo(0x4dd2ff),hDoc=mkHalo(0xffd84d),hExit=mkHalo(0x4dffb8);
  const floorGlow=new Map();
  const mkFloorGlow=()=>{const m=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({map:glowTex,color:0xff3040,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.06;perm.add(m);return m};
  function glows(){
    const pulse=.5+.5*Math.sin(t*5);
    hTerm.visible=!term.done;hTerm.position.set(term.x/K,.85,term.y/K);hTerm.scale.setScalar(1.8+.3*pulse);hTerm.material.opacity=.5+.25*pulse;
    hDoc.visible=!hasDoc;hDoc.position.set(doc.x/K,.9,doc.y/K);hDoc.scale.setScalar(2.2+.5*pulse);hDoc.material.opacity=.55+.3*pulse;
    hExit.visible=!!hasDoc;hExit.position.set(exit.x/K,.5,exit.y/K);hExit.scale.setScalar(3+.4*pulse);hExit.material.opacity=.45+.25*pulse;
    const seen=new Set();
    for(const e of E){
      if(!e.st||e.tut)continue;seen.add(e);let m=floorGlow.get(e);if(!m){m=mkFloorGlow();floorGlow.set(e,m)}
      const r=(e.boss?3.4:2.3)*(1+.12*pulse);m.position.x=e.x/K;m.position.z=e.y/K;m.scale.set(r,r,1);m.material.opacity=.32+.18*pulse;
    }
    for(const [e,m] of floorGlow)if(!seen.has(e)){perm.remove(m);floorGlow.delete(e)}
  }
  // camera: field-of-view kick on dash, light bob while moving
  let cf=GF2.fov0,bob=0,lpx=0,lpy=0;
  function camera(dt){
    const dash=window.SK&&SK.dash>0,foc=window.SK&&SK.focus>0,tgt=GF2.fov0+(dash?9:0)-(foc?3:0);
    cf+=(tgt-cf)*Math.min(1,dt*10);
    if(Math.abs(cam3.fov-cf)>.05){cam3.fov=cf;cam3.updateProjectionMatrix()}
    const sp=dt>0?Math.hypot(P.x-lpx,P.y-lpy)/dt:0;lpx=P.x;lpy=P.y;
    const r=Math.min(1,sp/Math.max(60,SPD));bob+=r*dt*11;
    cam3.position.y+=Math.sin(bob)*.022*r;
  }
  const prev=S.hook;
  S.hook=function(dt){
    if(prev)prev.apply(this,arguments);
    try{upgradeLevel()}catch(err){console.error('gfx2 textures',err)}
    glows();camera(dt);
  };
}

// ---------------- tracers + dust (these also show up in the 2D view) ----------------
let dustT=0,lx=0,ly=0;
SA.on('level',()=>{dustT=0;lx=P.x;ly=P.y});
SA.on('tick',dt=>{
  if(qv()<1)return;
  if(SA.fx.length<190){
    for(const b of B)SA.puff(b.x,b.y,1.4,'#ffe9a0',10,.11);
    for(const b of EB)SA.puff(b.x,b.y,1.4,'#ff6a6a',10,.11);
  }
  const rdt=dt/((window.SK&&SK.focus>0)?.35:1),sp=Math.hypot(P.x-lx,P.y-ly)/Math.max(rdt,.001);lx=P.x;ly=P.y;
  dustT-=rdt;
  if(dustT<=0&&sp>SPD*.7&&SA.fx.length<200){dustT=.14;SA.puff(P.x,P.y,.12,'#9a9488',16,.7,{add:false,vz:.5,grow:16})}
});

function install(){
  if(install.done)return;install.done=true;
  try{injectCSS()}catch(err){console.error('gfx2 css',err)}
  try{init3D()}catch(err){console.error('gfx2 3D setup failed - old renderer stays',err);GF2.post=false;GF2.why='setup failed'}
  const _pu=pauseUI;
  pauseUI=function(){
    _pu();
    if(!window.SA3D||!GF2.post&&GF2.why!=='ok'&&SET.post!==false)return;       // nothing to switch when post-processing isn't available
    const b=document.createElement('button');
    b.textContent='Post effects: '+(SET.post===false?'Off':'On');
    b.onclick=()=>{SET.post=SET.post===false;saveSet();pauseUI()};
    pm.insertBefore(b,pm.lastChild);
  };
}
const go=()=>setTimeout(install,240);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
