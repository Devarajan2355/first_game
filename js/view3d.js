// view3d.js - Free Fire style third-person 3D view (needs three.js, see index.html).
// RENDERING ONLY: the game logic (grid, guards, bullets, missions, scoring...) still runs exactly as before.
// Every frame this file reads the game state and draws it in 3D, with the anime characters.
// 1 world unit = 20 game pixels, so one map tile = 2 units. Pause menu has a "View" switch back to top-down.
(function(){
if(typeof THREE==='undefined'){console.warn('view3d.js: three.js not loaded - staying in top-down view');return}
const K=20,PI=Math.PI;

// ---- renderer, camera, lights ----
const R3=new THREE.WebGLRenderer({antialias:false});
R3.setPixelRatio(Math.min(1.25,devicePixelRatio||1));R3.setSize(innerWidth,innerHeight);
const s3=R3.domElement;s3.style.display='none';document.body.insertBefore(s3,cv);   // sits under the 2D canvas, which keeps drawing the HUD
const S3=new THREE.Scene();S3.background=new THREE.Color(0x05070a);S3.fog=new THREE.Fog(0x05070a,9,42);
const cam3=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,80);
S3.add(new THREE.HemisphereLight(0xaab8d8,0x20242c,.55));
const pl=new THREE.PointLight(0xfff0d0,1.1,16,1.5);S3.add(pl);
const torch=new THREE.SpotLight(0xfff4dc,2.2,24,.55,.5,1.2);S3.add(torch,torch.target);   // flashlight
const root=new THREE.Group();S3.add(root);                                              // level content, rebuilt per level
addEventListener('resize',()=>{R3.setSize(innerWidth,innerHeight);cam3.aspect=innerWidth/innerHeight;cam3.updateProjectionMatrix()});

// ---- anime look: toon shading + outline shell ----
const gm=new THREE.DataTexture(new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]),3,1,THREE.RGBAFormat);
gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.needsUpdate=true;
const tc={},tm=c=>tc[c]||(tc[c]=new THREE.MeshToonMaterial({color:c,gradientMap:gm}));
const olm=new THREE.MeshBasicMaterial({color:0x10131a,side:THREE.BackSide});
const bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,fog:false},o||{}));
const glow=c=>bas(c,{transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
function part(geo,c,x,y,z,p,sx,sy,sz,ol){
  const m=new THREE.Mesh(geo,tm(c));m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);p.add(m);
  if(ol!==0){const o=new THREE.Mesh(geo,olm);o.scale.setScalar(1.08);m.add(o)}
  return m;
}
const flat=(r,z,c,sx,sy,p)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,16),new THREE.MeshBasicMaterial({color:c}));m.position.z=z;m.scale.set(sx,sy,1);p.add(m);return m};

// ---- the anime character (same body as the 3D demo) ----
function human(o){
  const g=new THREE.Group(),L={},U=new THREE.Group(),sk=0xffd9bf,jm=[],cap=(r,l)=>new THREE.CapsuleGeometry(r,l,4,10);
  g.rotation.order='YXZ';U.position.y=.96;g.add(U);L.U=U;
  const leg=x=>{
    const J=new THREE.Group();J.position.set(x,.96,0);g.add(J);
    part(cap(.085,.26),sk,0,-.22,0,J);
    const Kn=new THREE.Group();Kn.position.y=-.44;J.add(Kn);
    part(cap(.07,.3),o.sock,0,-.22,0,Kn);
    part(new THREE.SphereGeometry(.09,10,8),o.shoe,0,-.46,-.04,Kn,1,.6,1.5);
    return[J,Kn];
  };
  [L.ll,L.lk]=leg(-.1);[L.rl,L.rk]=leg(.1);
  const arm=x=>{const J=new THREE.Group();J.position.set(x,.5,0);U.add(J);jm.push(part(cap(.05,.34),o.jk,0,-.24,0,J));part(new THREE.SphereGeometry(.058,8,8),sk,0,-.5,0,J);return J};
  L.la=arm(-.2);L.ra=arm(.2);
  jm.push(part(cap(.15,.3),o.jk,0,.32,0,U,1,1,.75));
  part(new THREE.CylinderGeometry(.17,.28,.22,14),o.sk,0,.02,0,U);
  part(new THREE.CylinderGeometry(.05,.05,.12,8),sk,0,.6,0,U);
  part(new THREE.TorusGeometry(.1,.035,8,16),o.ac,0,.58,0,U).rotation.x=PI/2;
  L.sc=new THREE.Group();L.sc.position.set(0,.56,.1);U.add(L.sc);part(new THREE.BoxGeometry(.1,.4,.03),o.ac,0,-.2,.02,L.sc);
  part(new THREE.SphereGeometry(.21,18,14),sk,0,.74,0,U,1,1.05,.95);
  part(new THREE.SphereGeometry(.225,18,14),o.hr,0,.78,.06,U);
  for(let i=-2;i<=2;i++){const l=.12+(i%2?0:.04),b=part(new THREE.ConeGeometry(.055,l,6),o.hr,i*.06,.93-l/2,-.15+Math.abs(i)*.04,U);b.rotation.set(PI,0,i*.12)}
  for(const sx of[-1,1]){
    const E=new THREE.Group();E.position.set(sx*.078,.7,-.188);E.rotation.y=PI-sx*.35;U.add(E);
    flat(.058,0,0x10131a,.85,1.3,E);flat(.048,.003,o.eye,.85,1.3,E);flat(.022,.006,0x10131a,.85,1.3,E);flat(.014,.009,0xffffff,1,1,E).position.set(.012,.022,.009);
  }
  L.t=(o.style==='short'?[]:o.style==='pony'?[0]:[-1,1]).map(sx=>{        // twin tails, one ponytail, or short hair
    const T=new THREE.Group(),ln=sx?.5:.7;T.position.set(sx*.2,sx?.9:.84,sx?.08:.2);T.userData.sx=sx;U.add(T);
    part(new THREE.SphereGeometry(.04,8,6),o.ac,0,0,0,T);
    part(new THREE.ConeGeometry(.075,ln,8),o.hr,0,-ln/2-.02,0,T).rotation.x=PI;return T;
  });
  L.gp=new THREE.Group();L.gp.position.set(0,.5,0);U.add(L.gp);
  part(new THREE.BoxGeometry(.07,.1,.6),0x39414d,0,0,-.5,L.gp);part(new THREE.BoxGeometry(.03,.03,.35),0x20252d,0,.01,-.95,L.gp);
  part(new THREE.BoxGeometry(.05,.12,.06),0x20252d,0,-.09,-.35,L.gp);part(new THREE.BoxGeometry(.05,.14,.06),0xd0742b,0,-.1,-.55,L.gp);
  L.gp.visible=!o.calm;
  Object.assign(g.userData,{L,jm,calm:!!o.calm,jn:tm(o.jk)});return g;
}
function anim(g,sp,dt,pitch,rc,air){
  const u=g.userData,L=u.L,k=air?0:Math.min(1,sp/4);u.ph=(u.ph||0)+sp*dt*1.7;u.t=(u.t||0)+dt;
  const s=Math.sin(u.ph),c=Math.cos(u.ph);
  L.ll.rotation.x=s*.9*k;L.rl.rotation.x=-s*.9*k;
  L.lk.rotation.x=-Math.max(0,c)*.9*k;L.rk.rotation.x=-Math.max(0,-c)*.9*k;
  L.U.rotation.x=-.1*k;L.U.rotation.y=s*.07*k;L.U.position.y=.96+Math.abs(s)*.035*k+Math.sin(u.t*2)*.006;
  if(u.calm){L.la.rotation.set(-s*.5*k,0,.12);L.ra.rotation.set(s*.5*k,0,-.12)}
  else{L.la.rotation.set(PI/2+pitch+rc,0,.42);L.ra.rotation.set(PI/2+pitch+rc,0,-.42);L.gp.rotation.x=pitch+rc}
  for(const T of L.t){T.rotation.x=-.12-k*.5+Math.sin(u.t*3+T.userData.sx)*.05+Math.sin(u.ph*2)*.12*k;T.rotation.z=T.userData.sx*(.3+Math.sin(u.t*2.3)*.04+k*.15)}
  L.sc.rotation.x=-.2-k*.7+Math.sin(u.t*5)*.06*(1+k);
}
function tint(g,mat){const u=g.userData;if(u.jt!==mat){u.jt=mat;for(const m of u.jm)m.material=mat}}
// place a character on a game object {x,y,a,(cd)} and animate it from how fast it really moves
function pose(m,o,dt){
  const u=m.userData,px=o.x/K,pz=o.y/K;
  if(u.px===undefined){u.px=px;u.pz=pz;u.sp=0;u.rc=0;u.pcd=0}
  if(dt>0){u.sp+=(Math.min(14,Math.hypot(px-u.px,pz-u.pz)/dt)-u.sp)*.3;u.px=px;u.pz=pz;u.rc=Math.max(0,u.rc-dt*7)}
  m.position.set(px,0,pz);m.rotation.y=Math.atan2(-Math.cos(o.a),-Math.sin(o.a));
  if(o.cd!==undefined){if(o.cd>u.pcd+.001)u.rc=1;u.pcd=o.cd}      // cooldown jumped up = a shot was fired
  anim(m,u.sp,dt,0,u.rc*.22,false);
}

// ---- helpers for vision cones, markers, beacons ----
const sg={},secGeo=h=>sg[h]||(sg[h]=new THREE.CircleGeometry(1,24,-h,2*h));
function sector(h,col){
  const g=new THREE.Group(),mt=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide,fog:false}),m=new THREE.Mesh(secGeo(h),mt);
  m.rotation.x=-PI/2;g.add(m);g.userData.mt=mt;g.position.y=.06;g.rotation.y=PI/2;return g;   // +x of the fan points where the object faces
}
function txtTex(ch){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  g.font='bold 52px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=6;g.strokeStyle='#10131a';g.strokeText(ch,32,34);g.fillStyle='#fff';g.fillText(ch,32,34);
  return new THREE.CanvasTexture(c);
}
const tEx=txtTex('!'),tQ=txtTex('?');
const mkSpr=(tex,col)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:col,depthTest:false,fog:false}));s.scale.set(.8,.8,1);s.position.y=2.9;s.visible=false;s.renderOrder=5;return s};
const geoBeam=new THREE.CylinderGeometry(.35,.35,8,12,1,true),beam=c=>{const m=new THREE.Mesh(geoBeam,glow(c));m.position.y=4;return m};
const geoB=new THREE.BoxGeometry(.07,.07,1),matB=bas(0xfff0a0),matEB=bas(0xff5050),geoS=new THREE.SphereGeometry(1,12,8),geoBox=new THREE.BoxGeometry(1,.07,.07);
const heading=a=>Math.atan2(-Math.cos(a),-Math.sin(a));

// ---- level (rebuilt whenever the game makes a new grid) ----
let lastG=null,lastC=-1,lastT=0,floorTx=null,M={},O={},ghosts=[],Pm=null,bad=false;
function floorTexture(C){
  const c=document.createElement('canvas');c.width=W*T;c.height=H*T;const g=c.getContext('2d');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const px=x*T,py=y*T,fs=FLR[y*W+x];
    g.fillStyle=(x+y)&1?C.fa:C.fb;g.fillRect(px,py,T,T);
    if(fs===1){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(px+4,py+4,T-8,T-8)}
    else if(fs===2){g.fillStyle='rgba(120,160,255,.09)';g.fillRect(px,py,T,T)}
    else if(fs===3){g.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<T;k+=8)g.fillRect(px,py+k,T,2)}
    g.strokeStyle='rgba(0,0,0,.25)';g.strokeRect(px+.5,py+.5,T-1,T-1);
  }
  const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;return tx;
}
function rebuild(C){
  lastG=grid;lastC=cIdx;
  root.traverse(o=>{if(o.geometry)o.geometry.dispose()});root.clear();
  if(floorTx)floorTx.dispose();floorTx=floorTexture(C);
  M={};for(const k of['e','pk','b','eb','cam','las','sn','sm','gr','ch','h'])M[k]=new Map();
  ghosts=[];O={};
  const f=new THREE.Mesh(new THREE.PlaneGeometry(W*2,H*2),new THREE.MeshLambertMaterial({map:floorTx}));f.rotation.x=-PI/2;f.position.set(W,0,H);root.add(f);
  const cnt=[0,0,0,0],d=new THREE.Object3D();for(let i=0;i<W*H;i++)if(grid[i]>0&&grid[i]<4)cnt[grid[i]]++;
  const inst=(v,hg,col)=>{
    if(!cnt[v])return null;
    const im=new THREE.InstancedMesh(new THREE.BoxGeometry(2,hg,2),tm(col),cnt[v]);let n=0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[y*W+x]===v){d.position.set(x*2+1,hg/2,y*2+1);d.updateMatrix();im.setMatrixAt(n++,d.matrix)}
    im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;root.add(im);return im;
  };
  inst(1,3.2,C.wall);inst(3,1.3,'#8a6a3a');O.doors=inst(2,3,'#7a2e2e');
  // objective markers with tall light beams so they can be found in the dark
  O.doc=new THREE.Group();O.doc.position.set(doc.x/K,0,doc.y/K);O.cube=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),bas(0xffd84d));O.doc.add(O.cube,beam(0xffd84d));root.add(O.doc);
  O.term=new THREE.Group();O.term.position.set(term.x/K,0,term.y/K);
  const tb=new THREE.Mesh(new THREE.BoxGeometry(.9,1.1,.6),tm(0x1d3347));tb.position.y=.55;
  O.scr=new THREE.Mesh(new THREE.BoxGeometry(.7,.5,.05),bas(0x4dd2ff));O.scr.position.set(0,.8,.31);O.term.add(tb,O.scr,beam(0x4dd2ff));root.add(O.term);
  O.ex=new THREE.Group();O.ex.position.set(exit.x/K,0,exit.y/K);
  O.ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.06,8,32),bas(0x2a4a40));O.ring.rotation.x=PI/2;O.ring.position.y=.08;O.exb=beam(0x4dffb8);O.ex.add(O.ring,O.exb);root.add(O.ex);
  const K_=window.SKIN;                                                   // chosen character look (skins.js)
  Pm=human(K_?{jk:K_.jk,sk:K_.sk,hr:K_.hr,eye:K_.eye,ac:K_.ac,sock:K_.sock,shoe:K_.shoe,style:K_.style}:{jk:'#2f6bff',sk:0x4a3470,hr:0xff8fb3,eye:0x35d4ff,ac:0x4dd2ff,sock:0x2a2f3d,shoe:0xf4f0e8});root.add(Pm);
  O.flash=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),bas(0xfff2a8));O.flash.visible=false;root.add(O.flash);
}
const HAIRS=[0x3b2530,0x2a2f3b,0x4a3a2a,0x30303a,0x5a2f2f];
function mkEnemy(e){
  const vk=e.vk===undefined?(e.vk=Math.random()):e.vk;                   // every guard gets its own hair style and colour
  const m=human({jk:e.col,sk:0x30343a,hr:e.boss?0x8a6a14:HAIRS[Math.floor(vk*97)%5],eye:0xff3b4d,ac:0xff3b4d,sock:0x1a1c20,shoe:0x222222,style:['twin','pony','short'][Math.floor(vk*3)]});
  if(e.boss)m.scale.setScalar(1.3);
  const sec=sector(.6,0xff3c3c),ex=mkSpr(tEx,0xff4d5e),q=mkSpr(tQ,0xffd84d);
  m.add(sec,ex,q);Object.assign(m.userData,{sec,ex,q,bs:e.boss?1.3:1});return m;
}
function sync(name,list,make,upd){
  const mp=M[name],seen=new Set();
  for(const it of list){seen.add(it);let m=mp.get(it);if(!m){m=make(it);mp.set(it,m);root.add(m)}upd(m,it)}
  for(const [it,m] of mp)if(!seen.has(it)){root.remove(m);mp.delete(it)}
}
const v3=new THREE.Vector3();
function scr(x,y,z,w,h){v3.set(x,y,z).project(cam3);return v3.z>1?null:[(v3.x*.5+.5)*w,(-v3.y*.5+.5)*h]}

function draw3(){
  const w=innerWidth,h=innerHeight,C=COUNTRIES[cIdx];
  let dt=t-lastT;lastT=t;if(dt<0||dt>.2)dt=0;
  if(grid!==lastG||cIdx!==lastC)rebuild(C);
  if(s3.style.display!=='block')s3.style.display='block';
  const pulse=Math.sin(t*4);
  // objectives
  O.doc.visible=!hasDoc;O.cube.position.y=.9+Math.sin(t*3)*.15;O.cube.rotation.y=t*2;
  O.term.visible=!term.done;O.scr.material.color.set(term.cool>0?0xff4d5e:0x4dd2ff);
  if(O.doors)O.doors.visible=!term.done;
  O.ring.scale.setScalar(1+.06*pulse);O.ring.material.color.set(hasDoc?0x4dffb8:0x2a4a40);O.exb.material.opacity=hasDoc?.3:.08;
  // player
  pose(Pm,P,dt);tint(Pm,P.hurt>.5?tm('#ff7a7a'):Pm.userData.jn);
  O.flash.visible=P.fl>0;if(P.fl>0)O.flash.position.set(P.x/K+Math.cos(P.a)*1.15,1.35,P.y/K+Math.sin(P.a)*1.15);
  // guards (+ fall-away when one disappears)
  const seen=new Set();
  for(const e of E){
    seen.add(e);let m=M.e.get(e);if(!m){m=mkEnemy(e);M.e.set(e,m);root.add(m)}
    const u=m.userData;pose(m,e,dt);tint(m,e.fl>0?tm('#ffffff'):u.jn);
    const r=SIGHT/K/u.bs;u.sec.scale.set(r,1,r);u.sec.visible=!e.tut;u.sec.userData.mt.opacity=e.st?.3:.13;
    u.ex.visible=!!e.st;u.q.visible=!e.st&&e.sr>0;
  }
  for(const [e,m] of M.e)if(!seen.has(e)){M.e.delete(e);m.userData.sec.visible=m.userData.ex.visible=m.userData.q.visible=false;ghosts.push({m,age:0})}
  for(let i=ghosts.length-1;i>=0;i--){
    const g=ghosts[i];if(dt>0)g.age+=dt;
    g.m.rotation.x=-Math.min(1.5,g.age*4);if(g.age>.9)g.m.position.y=-(g.age-.9)*1.2;
    if(g.age>2){root.remove(g.m);ghosts.splice(i,1)}
  }
  sync('pk',PK,k=>new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),bas(k.t==='a'?0x4da6ff:0x4dff7a)),(m,k)=>{m.position.set(k.x/K,.6+Math.sin(t*3+k.x)*.1,k.y/K);m.rotation.y=t*2});
  sync('b',B,()=>new THREE.Mesh(geoB,matB),(m,b)=>{m.position.set(b.x/K,1.4,b.y/K);m.rotation.y=Math.atan2(b.vx,b.vy)});
  sync('eb',EB,()=>new THREE.Mesh(geoB,matEB),(m,b)=>{m.position.set(b.x/K,1.4,b.y/K);m.rotation.y=Math.atan2(b.vx,b.vy)});
  sync('cam',CAM,()=>{
    const g=new THREE.Group(),piv=new THREE.Group(),sec=sector(.45,0xffd23c),lens=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.14),bas(0x44ff44));
    const bd=new THREE.Mesh(new THREE.BoxGeometry(.5,.35,.4),tm(0x889988));bd.position.y=2.7;lens.position.set(0,2.7,-.25);sec.scale.set(230/K,1,230/K);
    piv.add(bd,lens,sec);g.add(piv);Object.assign(g.userData,{piv,sec,lens});return g;
  },(g,c)=>{
    const u=g.userData;g.position.set(c.x/K,0,c.y/K);u.piv.rotation.y=heading(c.a);
    u.sec.visible=!c.dead;u.sec.userData.mt.color.set(c.see?0xff3232:0xffd23c);u.sec.userData.mt.opacity=EMP>0?.05:(c.see?.32:.13);
    u.lens.material.color.set(c.dead?0x222222:(c.see?0xff3333:0x44ff44));
  });
  sync('sn',SN,()=>{
    const g=new THREE.Group(),piv=new THREE.Group(),sec=sector(.5,0xbb55ff),bm=new THREE.Mesh(geoBox,bas(0xff2828));
    const bd=new THREE.Mesh(new THREE.BoxGeometry(.4,.4,.7),tm(0x665577));bd.position.y=2.6;sec.scale.set(430/K,1,430/K);
    piv.add(bd,sec);g.add(piv,bm);Object.assign(g.userData,{piv,sec,bm});return g;
  },(g,s)=>{
    const u=g.userData;g.position.set(s.x/K,0,s.y/K);u.piv.rotation.y=heading(s.a);
    u.sec.visible=!s.dead&&EMP<=0;u.sec.userData.mt.opacity=.1;
    const on=s.see&&EMP<=0&&!s.dead;u.bm.visible=on;
    if(on){const dx=(P.x-s.x)/K,dz=(P.y-s.y)/K;u.bm.position.set(dx/2,1.8,dz/2);u.bm.scale.set(Math.hypot(dx,dz),1+s.aim*2,1+s.aim*2);u.bm.rotation.y=-Math.atan2(dz,dx)}
  });
  sync('las',LAS,()=>new THREE.Mesh(geoBox,new THREE.MeshBasicMaterial({color:0xff2828,transparent:true,fog:false})),(m,l)=>{
    const dx=(l.x2-l.x1)/K,dz=(l.y2-l.y1)/K,on=laserOn(l),warn=!on&&EMP<=0&&(t+l.ph)%3.2>2.7&&Math.floor(t*12)%2===0;
    m.position.set((l.x1+l.x2)/2/K,.9,(l.y1+l.y2)/2/K);m.scale.set(Math.hypot(dx,dz),on?2:1,on?2:1);m.rotation.y=-Math.atan2(dz,dx);
    m.material.opacity=on?.95:(warn?.6:.12);m.material.color.set(warn?0xffc850:0xff2828);
  });
  sync('sm',SM,()=>new THREE.Mesh(geoS,new THREE.MeshBasicMaterial({color:0xb9c3cd,transparent:true,depthWrite:false})),(m,s)=>{m.position.set(s.x/K,1.2,s.y/K);m.scale.setScalar(s.r/K*.9);m.material.opacity=.45*Math.min(1,s.l/2)});
  sync('gr',GR,()=>new THREE.Mesh(geoS,bas(0xcccccc)),(m,g)=>{m.position.set(g.x/K,1.3,g.y/K);m.scale.setScalar(.12)});
  sync('ch',MS.CH,()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.6,.35,.6),bas(0xff8a3d)),b=beam(0xff8a3d);m.add(b);m.userData.b=b;return m},(m,c)=>{
    m.position.set(c.x/K,.18,c.y/K);m.scale.y=1+c.prog*.8;m.material.color.set(c.done?0x2fd16a:0xff8a3d);m.userData.b.visible=!c.done;
  });
  sync('h',MS.H?[MS.H]:[],()=>{
    const m=human({jk:'#ffd84d',sk:0x6b5a2a,hr:0x5a4a3a,eye:0x35d4ff,ac:0xffffff,sock:0x2a2f3d,shoe:0x888888,calm:true}),b=beam(0xffd84d);m.add(b);m.userData.b=b;return m;
  },(m,H)=>{pose(m,H,dt);m.userData.b.visible=!H.free});
  // lights follow the player
  pl.position.set(P.x/K,1.6,P.y/K);pl.intensity=P.fl>0?2.2:1.1;
  torch.position.set(P.x/K,1.5,P.y/K);torch.target.position.set(P.x/K+Math.cos(P.a)*10,1.2,P.y/K+Math.sin(P.a)*10);
  // chase camera: behind and a little above, over the right shoulder, pulled in when a wall is in the way
  const fx=Math.cos(P.a),fz=Math.sin(P.a),rx=-fz,rz=fx;let sb=3.4;
  for(let s=.4;s<=3.4;s+=.2){
    const cx=P.x+(-fx*s+rx*.55*s/3.4)*K,cy=P.y+(-fz*s+rz*.55*s/3.4)*K;
    if(solid(Math.floor(cx/T),Math.floor(cy/T))){sb=Math.max(.3,s-.2);break}
  }
  cam3.position.set(P.x/K-fx*sb+rx*.55*sb/3.4+(Math.random()-.5)*shake*.015,2.3-(3.4-sb)*.15,P.y/K-fz*sb+rz*.55*sb/3.4+(Math.random()-.5)*shake*.015);
  cam3.lookAt(P.x/K+fx*16,1.4,P.y/K+fz*16);     // aims along the bullet line, so the crosshair is where shots go
  R3.render(S3,cam3);
  // ---- 2D overlay: bars, damage numbers, then the normal HUD ----
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(dpr,0,0,dpr,0,0);
  camR=-PI/2-P.a;camCx=w/2;camCy=h/2;
  for(const e of E)if(e.hp<e.mh||e.st){
    const p=scr(e.x/K,e.boss?3.2:2.45,e.y/K,w,h);
    if(p){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(p[0]-16,p[1]-3,32,6);ctx.fillStyle='#ff4d5e';ctx.fillRect(p[0]-15,p[1]-2,30*Math.max(0,e.hp)/e.mh,4)}
  }
  ctx.font='bold 15px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';
  for(const d of DT){const p=scr(d.x/K,2.2+(.8-d.l)*1.2,(d.y+16)/K,w,h);if(p){ctx.globalAlpha=Math.min(1,d.l*2);ctx.fillStyle=d.c;ctx.fillText(d.v,p[0],p[1])}}
  ctx.globalAlpha=1;
  drawVignette(w,h);drawHUD(w,h,C);drawMission(w,h);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const x=w/2,y=h/2;ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,9,0,6.283);
  ctx.moveTo(x-17,y);ctx.lineTo(x-5,y);ctx.moveTo(x+5,y);ctx.lineTo(x+17,y);ctx.moveTo(x,y-17);ctx.lineTo(x,y-5);ctx.moveTo(x,y+5);ctx.lineTo(x,y+17);ctx.stroke();
}

window.SA3D={human,anim};                                                 // lets the character screen show a 3D preview
function install(){
  if(install.done)return;install.done=true;
  const _d=draw;
  draw=function(){
    if(bad||SET.view3d===false){if(s3.style.display!=='none')s3.style.display='none';return _d.apply(this,arguments)}
    try{draw3()}catch(e){console.error('view3d error - back to top-down',e);bad=true;s3.style.display='none';toast('3D view failed - using top-down');return _d()}
  };
  setInterval(()=>{if(state==='menu')s3.style.display='none'},200);
  const _pu=pauseUI;
  pauseUI=function(){
    _pu();
    const b=document.createElement('button');
    b.textContent='View: '+(SET.view3d===false?'Top-down':'Free Fire 3D');
    b.onclick=()=>{SET.view3d=SET.view3d===false;saveSet();pauseUI()};
    pm.insertBefore(b,pm.lastChild);
  };
}
if(document.readyState==='complete')install();else addEventListener('load',install);
})();
