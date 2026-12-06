// gfx.js - graphics upgrade for BOTH views.
//  3D view: flashlight shadows (High), lamp fixtures + light shafts, glowing wall strips, alarm lighting, weather per location,
//           3D sparks, explosions, grenades, corpses, blood/scorch decals, hologram decoy, guard gear (shield, medic pack, cape...)
//  2D view: the same things drawn on the canvas.
//  HUD:     damage direction arcs, off-screen threat arrows, objective compass, hit markers, low-health pulse
//  Pause menu -> "Graphics: High / Medium / Low" (it also lowers itself if the game runs slowly)
(function(){
if(!window.SA){console.warn('gfx.js needs core2.js');return}
const TAU=6.283,PI=Math.PI;
const GF=window.GF={dmg:[],lastHp:100,al:0,pf:false};
const q=()=>SET.gfx===undefined?((typeof TOUCH!=='undefined'&&TOUCH)?1:2):SET.gfx;   // 0 low, 1 medium, 2 high
GF.q=q;
const QN=['Low','Medium','High'];
const hexA=(()=>{const c=new Map();return(h,a)=>{let v=c.get(h);if(!v){let s=h.replace('#','');if(s.length===3)s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2];const n=parseInt(s,16);v=[n>>16&255,n>>8&255,n&255];c.set(h,v)}return'rgba('+v[0]+','+v[1]+','+v[2]+','+a+')'}})();

// ================= shared: 3D height for sparks, damage direction, muzzle flash =================
SA.on('level',()=>{GF.dmg.length=0;GF.lastHp=hp;GF.al=0});
SA.on('tick',dt=>{
  if(hp<GF.lastHp){
    let src=(SA.lastBlast&&SA.tt-SA.lastBlast.t<.3)?SA.lastBlast:null,bd=1e9;
    if(!src)for(const e of E)if(e.st){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;src=e}}
    if(src)GF.dmg.push({a:Math.atan2(src.y-P.y,src.x-P.x),l:1});
  }
  GF.lastHp=hp;
  for(let i=GF.dmg.length-1;i>=0;i--){GF.dmg[i].l-=dt*1.3;if(GF.dmg[i].l<=0)GF.dmg.splice(i,1)}
  const fl=P.fl>0;
  if(fl&&!GF.pf){
    const c=Math.cos(P.a),s=Math.sin(P.a);
    SA.puff(P.x+c*28,P.y+s*28,1.45,'#ffe6a0',30,.07);
    SA.puff(P.x-s*8,P.y+c*8,1.3,'#ffd84d',3,.9,{k:'shell',vx:-s*70+Math.random()*30,vy:c*70+Math.random()*30,vz:2.2,g:11});
  }
  GF.pf=fl;
});
function install2D(){
  const _sp=spark;
  spark=function(x,y,c,n){const s=PS.length;_sp.apply(this,arguments);for(let i=s;i<PS.length;i++){const p=PS[i];p.z=1+Math.random()*.5;p.vz=Math.random()*4-1}};
  const _ue=updateEffects;
  updateEffects=function(dt){_ue.apply(this,arguments);for(const p of PS)if(p.vz!==undefined){p.z+=p.vz*dt;p.vz-=11*dt;if(p.z<.05){p.z=.05;p.vz*=-.3}}};

  // ---- 2D view: floor decals + corpses under the characters ----
  const _do=drawObjects;
  drawObjects=function(){
    _do.apply(this,arguments);
    try{
      for(const d of SA.dec){
        ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.rot);
        if(d.k==='blood'){ctx.fillStyle='rgba(110,10,25,.5)';for(let i=0;i<5;i++){const a=i*1.26;ctx.beginPath();ctx.ellipse(Math.cos(a)*d.r*.35,Math.sin(a)*d.r*.35,d.r*.45,d.r*.3,a,0,TAU);ctx.fill()}}
        else{const g=ctx.createRadialGradient(0,0,0,0,0,d.r);g.addColorStop(0,'rgba(0,0,0,.65)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,d.r,0,TAU);ctx.fill()}
        ctx.restore();
      }
      for(const b of SA.bodies){
        ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a+b.roll);
        ctx.fillStyle=b.col;ctx.beginPath();ctx.ellipse(0,0,13,7,0,0,TAU);ctx.fill();
        ctx.fillStyle='#2a1a1a';ctx.beginPath();ctx.arc(11,0,5.5,0,TAU);ctx.fill();
        ctx.fillStyle='#1c1c1c';ctx.fillRect(-4,7,16,3);
        ctx.restore();
      }
    }catch(err){}
  };
  // ---- 2D view: glows, smoke, explosions, grenades, decoy, guard marks (after the darkness layer) ----
  const _dg=drawGadgets;
  drawGadgets=function(){
    _dg.apply(this,arguments);
    try{draw2dFx()}catch(err){}
  };
}
function draw2dFx(){
  ctx.save();
  for(const p of SA.fx){
    const a=Math.max(0,p.l/p.m),y=p.y-p.z*7;
    if(p.k==='shell'){ctx.fillStyle=hexA(p.c,a);ctx.fillRect(p.x-1,y-1,2.5,1.5);continue}
    ctx.globalCompositeOperation=p.add?'lighter':'source-over';
    const g=ctx.createRadialGradient(p.x,y,0,p.x,y,p.s*.55);g.addColorStop(0,hexA(p.c,a*(p.add?.8:.45)));g.addColorStop(1,hexA(p.c,0));
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,y,p.s*.55,0,TAU);ctx.fill();
  }
  ctx.globalCompositeOperation='lighter';
  for(const b of SA.booms){
    const k=1-b.l/b.m,R=b.r;
    const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,R*(.3+.7*Math.min(1,k*1.8)));g.addColorStop(0,'rgba(255,230,150,'+(1-k)+')');g.addColorStop(.5,'rgba(255,140,40,'+(1-k)*.7+')');g.addColorStop(1,'rgba(255,80,0,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,R,0,TAU);ctx.fill();
    ctx.strokeStyle='rgba(255,220,160,'+Math.max(0,1-k*1.2)+')';ctx.lineWidth=4;ctx.beginPath();ctx.arc(b.x,b.y,R*(.2+1.1*k),0,TAU);ctx.stroke();
  }
  ctx.globalCompositeOperation='source-over';
  for(const b of SA.bombs){
    if(b.src==='e'){
      const pl=.5+.5*Math.sin(t*14);ctx.strokeStyle='rgba(255,60,50,'+(.5+pl*.4)+')';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(b.tx,b.ty,b.r,0,TAU);ctx.stroke();
      ctx.fillStyle='rgba(255,60,50,'+(.08+pl*.1)+')';ctx.fill();
    }
    ctx.fillStyle='#4a5a3a';ctx.beginPath();ctx.arc(b.x,b.y-b.z*7,5,0,TAU);ctx.fill();ctx.strokeStyle='#10131a';ctx.lineWidth=1.5;ctx.stroke();
  }
  const D=window.SK&&SK.decoy;
  if(D){
    const fl=.35+.15*Math.sin(t*20);
    ctx.save();ctx.translate(D.x,D.y);ctx.rotate(D.a);ctx.fillStyle='rgba(77,210,255,'+fl+')';
    ctx.beginPath();ctx.ellipse(-1,0,8,13,0,0,TAU);ctx.fill();ctx.beginPath();ctx.arc(1,0,8,0,TAU);ctx.fill();
    ctx.strokeStyle='rgba(77,210,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,19+Math.sin(t*6)*2,0,TAU);ctx.stroke();ctx.restore();
  }
  for(const e of E){
    if(e.tut)continue;
    if(e.sh){ctx.strokeStyle='rgba(159,220,255,.8)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,19,e.a-.9,e.a+.9);ctx.stroke()}
    if(e.kind==='medic'||e.kind==='gren'||e.boss){
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(-camR);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 15px system-ui,sans-serif';
      ctx.fillStyle=e.kind==='medic'?'#4dff9a':e.kind==='gren'?'#ff9a4d':'#ffd84d';
      ctx.fillText(e.kind==='medic'?'+':e.kind==='gren'?'\u25CF':'\u2605',0,-42);ctx.restore();
    }
  }
  ctx.restore();
}

// ================= HUD extras (both views) =================
function objective(){
  if(!term.done)return term;
  if(!hasDoc)return doc;
  const M=MS;
  if(M.type==='rescue'&&M.H&&!M.H.free)return M.H;
  if(M.type==='sabotage'){let b=null,bd=1e9;for(const c of M.CH)if(!c.done){const d=Math.hypot(c.x-P.x,c.y-P.y);if(d<bd){bd=d;b=c}}if(b)return b}
  if(M.type==='boss'){const b=E.find(e=>e.boss);if(b)return b}
  return exit;
}
function hudPlus(w,h){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const cx=w/2,cy=h/2,R=Math.min(w,h)*.3,tut=typeof TUT!=='undefined'&&TUT.on;
  if(hp>0&&hp<maxHp*.3){
    const a=.14+.1*Math.sin(t*6),g=ctx.createRadialGradient(cx,cy,Math.min(w,h)*.35,cx,cy,Math.max(w,h)*.7);
    g.addColorStop(0,'rgba(255,0,0,0)');g.addColorStop(1,'rgba(255,30,30,'+a*2+')');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  }
  ctx.lineCap='round';
  for(const d of GF.dmg){
    const a=-PI/2+angd(d.a,P.a);
    ctx.strokeStyle='rgba(255,50,60,'+Math.min(1,d.l)*.85+')';ctx.lineWidth=10;ctx.beginPath();ctx.arc(cx,cy,R*1.35,a-.32,a+.32);ctx.stroke();
  }
  // alerted guards you can't see (behind or beside you)
  let n=0;
  for(const e of E){
    if(!e.st||e.tut||n>=6)continue;
    const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy),rel=angd(Math.atan2(dy,dx),P.a);
    if(d>560||Math.abs(rel)<.8)continue;n++;
    const a=-PI/2+rel,x=cx+Math.cos(a)*R*1.15,y=cy+Math.sin(a)*R*1.15;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='rgba(255,70,80,.85)';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-7);ctx.lineTo(-6,7);ctx.closePath();ctx.fill();ctx.restore();
  }
  // objective compass
  if(!tut){
    const o=objective();
    if(o){
      const dx=o.x-P.x,dy=o.y-P.y,d=Math.hypot(dx,dy);
      if(d>90){
        const a=-PI/2+angd(Math.atan2(dy,dx),P.a),x=cx+Math.cos(a)*R*.95,y=cy+Math.sin(a)*R*.95;
        ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=.75;ctx.fillStyle='#ffd84d';ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-7,-8);ctx.lineTo(-3,0);ctx.lineTo(-7,8);ctx.closePath();ctx.fill();ctx.restore();
        ctx.globalAlpha=.8;ctx.fillStyle='#ffd84d';ctx.font='bold 11px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(Math.round(d/20)+'m',cx+Math.cos(a)*R*.95-Math.cos(a)*22,cy+Math.sin(a)*R*.95-Math.sin(a)*22);ctx.globalAlpha=1;
      }
    }
  }
  // hit marker on the crosshair
  if(SA.hit>0){
    const x=cx,y=Math.abs(camCy-cy)<1?cy:camCy-150*z,k=SA.hit/(SA.hitK?.45:.28),s=7+(1-k)*5;
    ctx.strokeStyle=SA.hitK?'rgba(255,70,70,'+k+')':'rgba(255,255,255,'+k+')';ctx.lineWidth=2.5;ctx.beginPath();
    ctx.moveTo(x-s,y-s);ctx.lineTo(x-s*.4,y-s*.4);ctx.moveTo(x+s,y-s);ctx.lineTo(x+s*.4,y-s*.4);ctx.moveTo(x-s,y+s);ctx.lineTo(x-s*.4,y+s*.4);ctx.moveTo(x+s,y+s);ctx.lineTo(x+s*.4,y+s*.4);ctx.stroke();
  }
}

// ================= 3D view =================
function init3D(){
  const S=window.SA3D;
  if(!S||!S.root||typeof THREE==='undefined')return;
  const K=S.K,tm=S.tm,bas=S.bas,R3=S.R3,S3=S.S3,torch=S.torch,pl=S.pl,cam3=S.cam3;
  R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;
  torch.shadow.mapSize.set(1024,1024);torch.shadow.bias=-.0005;torch.shadow.normalBias=.03;

  const mk=fn=>{const c=document.createElement('canvas');c.width=c.height=128;fn(c.getContext('2d'));return new THREE.CanvasTexture(c)};
  const glowTex=mk(g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
  const bloodTex=mk(g=>{for(let i=0;i<16;i++){const a=i*2.4,d=8+(i*37%30),r=10+(i*13%18);g.fillStyle='rgba(120,12,28,'+(.35+(i%3)*.12)+')';g.beginPath();g.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,r,0,6.283);g.fill()}});
  const scorchTex=mk(g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(0,0,0,.85)');r.addColorStop(.6,'rgba(10,8,6,.5)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
  const planeGeo=new THREE.PlaneGeometry(1,1),boxGeo=new THREE.BoxGeometry(1,1,1);
  const decalMat={blood:new THREE.MeshLambertMaterial({map:bloodTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
                  scorch:new THREE.MeshLambertMaterial({map:scorchTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})};
  const cc=new Map(),rgb=c=>{let v=cc.get(c);if(!v){const k=new THREE.Color(c);v=[k.r,k.g,k.b];cc.set(c,v)}return v};
  const holoMat=new THREE.MeshBasicMaterial({color:0x4dd2ff,wireframe:true,transparent:true,opacity:.6,fog:false});

  // persistent objects (they live in the scene itself, so a level rebuild doesn't delete them)
  const perm=new THREE.Group();S3.add(perm);
  const pools={a:[],n:[]};
  const sprite=(kind,i)=>{let s=pools[kind][i];if(!s){s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,fog:false,blending:kind==='a'?THREE.AdditiveBlending:THREE.NormalBlending}));s.renderOrder=3;pools[kind][i]=s;perm.add(s)}return s};
  const NS=400,sPos=new Float32Array(NS*3),sCol=new Float32Array(NS*3),sGeo=new THREE.BufferGeometry();
  sGeo.setAttribute('position',new THREE.BufferAttribute(sPos,3));sGeo.setAttribute('color',new THREE.BufferAttribute(sCol,3));sGeo.setDrawRange(0,0);
  const sPts=new THREE.Points(sGeo,new THREE.PointsMaterial({size:.16,map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true}));sPts.frustumCulled=false;perm.add(sPts);
  const boomP=[];for(let i=0;i<4;i++){
    const fire=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
    const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),new THREE.MeshBasicMaterial({color:0xffe0a0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));
    ring.rotation.x=-PI/2;fire.visible=ring.visible=false;perm.add(fire,ring);boomP.push([fire,ring]);
  }
  const beam=new THREE.Mesh(new THREE.ConeGeometry(5,10,24,1,true),new THREE.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:.035,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));
  beam.frustumCulled=false;perm.add(beam);
  const _dn=new THREE.Vector3(0,-1,0),_f=new THREE.Vector3();

  // weather / dust: 0 golden dust, 1 rain, 2 snow
  let amb=null,ambKey='';
  function buildAmb(Q){
    const key=cIdx+':'+Q;if(key===ambKey)return;ambKey=key;
    if(amb){perm.remove(amb);amb=null}
    if(Q<1)return;
    const N=Q>=2?220:120;
    if(cIdx===1){
      const pos=new Float32Array(N*6),g=new THREE.BufferGeometry();
      for(let i=0;i<N;i++){const x=(Math.random()-.5)*28,y=Math.random()*5,z=(Math.random()-.5)*28;pos.set([x,y,z,x-.05,y+.45,z],i*6)}
      g.setAttribute('position',new THREE.BufferAttribute(pos,3));
      amb=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x9fb7d9,transparent:true,opacity:.35,fog:false}));amb.userData={mode:'rain',N};
    }else{
      const pos=new Float32Array(N*3),g=new THREE.BufferGeometry();
      for(let i=0;i<N;i++)pos.set([(Math.random()-.5)*28,Math.random()*4,(Math.random()-.5)*28],i*3);
      g.setAttribute('position',new THREE.BufferAttribute(pos,3));
      amb=new THREE.Points(g,new THREE.PointsMaterial({size:cIdx===2?.13:.09,color:cIdx===2?0xffffff:0xffd9a0,map:glowTex,transparent:true,opacity:cIdx===2?.8:.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
      amb.userData={mode:cIdx===2?'snow':'dust',N};
    }
    amb.frustumCulled=false;perm.add(amb);
  }
  function stepAmb(dt){
    if(!amb)return;const u=amb.userData,a=amb.geometry.attributes.position,p=a.array,W2=14,px=P.x/K,pz=P.y/K;
    const wrap=(v,c)=>{while(v-c>W2)v-=2*W2;while(v-c<-W2)v+=2*W2;return v};
    if(u.mode==='rain'){
      for(let i=0;i<u.N;i++){const o=i*6;for(let k=0;k<2;k++){p[o+k*3+1]-=14*dt;p[o+k*3]-=.8*dt}
        if(p[o+1]<0){const dy=5-p[o+1];p[o+1]+=dy;p[o+4]+=dy}
        for(let k=0;k<2;k++){p[o+k*3]=wrap(p[o+k*3],px);p[o+k*3+2]=wrap(p[o+k*3+2],pz)}}
    }else{
      const fall=u.mode==='snow'?1.1:-.05;
      for(let i=0;i<u.N;i++){const o=i*3;p[o+1]-=fall*dt;p[o]+=Math.sin(t*.7+i)*.25*dt;p[o+2]+=Math.cos(t*.5+i*1.7)*.25*dt;
        if(p[o+1]<0)p[o+1]=4;if(p[o+1]>4.2)p[o+1]=0;p[o]=wrap(p[o],px);p[o+2]=wrap(p[o+2],pz)}
    }
    a.needsUpdate=true;
  }

  // per-level objects (children of view3d's root: they disappear when it rebuilds, then we build again)
  let grp=null,built=null,lamps=[],strip=null,doorStrip=null,edge=null,pm=null;
  const MB=new Map(),MD=new Map(),MBomb=new Map(),MH=new Map();
  function build(){
    if(grp&&grp.parent)grp.parent.remove(grp);
    grp=new THREE.Group();S.root.add(grp);built=grid;
    MB.clear();MD.clear();MBomb.clear();MH.clear();lamps=[];
    const Q=q(),C=COUNTRIES[cIdx];edge=new THREE.Color(C.edge);
    let n1=0,n2=0;for(let i=0;i<W*H;i++){if(grid[i]===1)n1++;else if(grid[i]===2)n2++}
    const mkStrip=(n,col,gy)=>{
      if(!n)return null;
      const im=new THREE.InstancedMesh(new THREE.BoxGeometry(2.05,.12,2.05),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75}),n),d=new THREE.Object3D();let k=0;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[y*W+x]===gy){d.position.set(x*2+1,gy===2?1.6:.5,y*2+1);d.updateMatrix();im.setMatrixAt(k++,d.matrix)}
      im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;grp.add(im);return im;
    };
    strip=mkStrip(n1,C.edge,1);doorStrip=mkStrip(n2,0xff4040,2);
    // lamp fixtures, floor glow pools and light shafts
    (typeof LAMPS!=='undefined'?LAMPS:[]).forEach((l,i)=>{
      const g=new THREE.Group();g.position.set(l[0]/K,0,l[1]/K);
      const fix=new THREE.Mesh(boxGeo,bas(0xfff0c0,{fog:false}));fix.scale.set(.9,.12,.9);fix.position.y=3.08;
      const glow=new THREE.Mesh(new THREE.CircleGeometry(3.6,24),new THREE.MeshBasicMaterial({map:glowTex,color:0xffc88a,transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false}));
      glow.rotation.x=-PI/2;glow.position.y=.05;g.add(fix,glow);
      let cone=null;
      if(Q>=1){cone=new THREE.Mesh(new THREE.CylinderGeometry(.5,2.6,3,16,1,true),new THREE.MeshBasicMaterial({color:0xffc88a,transparent:true,opacity:.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));cone.position.y=1.55;g.add(cone)}
      grp.add(g);lamps.push({fix,glow,cone,ph:i*1.7,fl:i%3===0});
    });
    pm=S.root.children.find(c=>c.userData&&c.userData.L)||null;          // the player's own model must not shadow the flashlight
    if(pm)pm.traverse(o=>{o.castShadow=false});
    buildAmb(Q);
  }
  function syncMap(map,list,make,upd){
    const seen=new Set();
    for(const it of list){seen.add(it);let m=map.get(it);if(!m){m=make(it);map.set(it,m);grp.add(m)}upd(m,it)}
    for(const [it,m] of map)if(!seen.has(it)){grp.remove(m);map.delete(it)}
  }
  function mkCorpse(b){
    const g=new THREE.Group(),body=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.5,4,8),tm(b.col)),head=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),tm(0x30343a));
    body.rotation.z=PI/2;body.position.set(0,.17,0);head.position.set(.52,.16,.03);
    const gun=new THREE.Mesh(boxGeo,tm(0x1c1c1c));gun.scale.set(.6,.06,.07);gun.position.set(.1,.05,.32);gun.rotation.y=.4;
    g.add(body,head,gun);g.traverse(o=>{o.castShadow=true});if(b.boss)g.scale.setScalar(1.3);return g;
  }
  function mkHolo(){
    const l=window.SKIN,o=l?{jk:l.jk,sk:l.sk,hr:l.hr,eye:l.eye,ac:l.ac,sock:l.sock,shoe:l.shoe,style:l.style,calm:true}:{jk:'#2f6bff',sk:0x4a3470,hr:0xff8fb3,eye:0x35d4ff,ac:0x4dd2ff,sock:0x2a2f3d,shoe:0xf4f0e8,style:'twin',calm:true};
    const m=S.human(o);
    m.traverse(x=>{if(x.isMesh){if(x.material&&x.material.side===THREE.BackSide)x.visible=false;else{x.material=holoMat;x.castShadow=false}}});
    const ring=new THREE.Mesh(new THREE.RingGeometry(.7,.85,32),new THREE.MeshBasicMaterial({color:0x4dd2ff,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-PI/2;ring.position.y=.05;m.add(ring);return m;
  }
  function mkBomb(b){
    const g=new THREE.Group(),ball=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),tm(0x4a5a3a));
    const led=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff3030,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));led.scale.set(.5,.5,1);ball.add(led);
    g.add(ball);g.userData={ball,led};
    if(b.src==='e'){
      const ring=new THREE.Mesh(new THREE.RingGeometry(.93,1,40),new THREE.MeshBasicMaterial({color:0xff3c32,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,fog:false}));
      const disc=new THREE.Mesh(new THREE.CircleGeometry(.93,40),new THREE.MeshBasicMaterial({color:0xff3c32,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,fog:false}));
      ring.rotation.x=disc.rotation.x=-PI/2;ring.position.y=disc.position.y=.06;ring.scale.setScalar(b.r/K);disc.scale.setScalar(b.r/K);
      g.add(ring,disc);g.userData.ring=ring;g.userData.disc=disc;
    }
    return g;
  }

  // ---- frame-time watchdog: lower the quality by itself on slow devices ----
  let fAcc=16,lowT=0,lastNow=performance.now();
  function perf(){
    const n=performance.now(),d=n-lastNow;lastNow=n;if(d>250)return;
    fAcc=fAcc*.95+d*.05;const Q=q();
    if((Q>=2&&fAcc>38)||(Q===1&&fAcc>60)){lowT+=d;if(lowT>4000){SET.gfx=Q-1;saveSet();toast('Graphics lowered for speed');lowT=0;fAcc=16}}else lowT=0;
  }
  const _c=new THREE.Color(),_red=new THREE.Color(0xff3030);
  S.hook=function(dt){
    const Q=q();
    if(!grp||grp.parent!==S.root||built!==grid)build();
    perf();buildAmb(Q);
    // shadows (High): the flashlight is moved just in front of the player so his own body can't block it
    if(torch.castShadow!==(Q>=2))torch.castShadow=Q>=2;
    if(Q>=2)torch.position.set(P.x/K+Math.cos(P.a)*.55,1.75,P.y/K+Math.sin(P.a)*.55);
    // alarm lighting
    const al=update.alert?1:0;GF.al+=(al-GF.al)*Math.min(1,dt*3);
    const pulse=.5+.5*Math.sin(t*6),A=GF.al;
    if(S3.background&&S3.background.setRGB){const r=.02+.1*pulse*A,g=.027*(1-.5*A),b=.04*(1-.4*A);S3.background.setRGB(r,g,b);if(S3.fog)S3.fog.color.setRGB(r,g,b)}
    for(const L of lamps){
      const f=L.fl&&Math.sin(t*37+L.ph)>.93?.25:1,m=1-A;
      _c.setRGB(1,.78*m+.18*A,.54*m+.14*A);
      L.glow.material.color.copy(_c);L.glow.material.opacity=.32*f*(1-.25*A+.3*A*pulse);
      if(L.cone){L.cone.material.color.copy(_c);L.cone.material.opacity=.05*f}
      L.fix.material.color.setRGB(1,.94*m+.2*A,.75*m+.15*A);
    }
    if(strip){_c.copy(edge).lerp(_red,A*pulse);strip.material.color.copy(_c)}
    if(doorStrip){doorStrip.visible=!term.done;doorStrip.material.opacity=.5+.4*pulse}
    // corpses + decals
    syncMap(MB,SA.bodies,mkCorpse,(m,b)=>{m.position.set(b.x/K,0,b.y/K);m.rotation.y=-b.a+b.roll});
    syncMap(MD,SA.dec,d=>{const m=new THREE.Mesh(planeGeo,decalMat[d.k]);m.rotation.set(-PI/2,0,d.rot);m.scale.set(d.r*2/K,d.r*2/K,1);m.position.set(d.x/K,.02+(d.k==='scorch'?.004:0),d.y/K);m.receiveShadow=true;return m},()=>{});
    // glow / smoke / shell sprites
    let ia=0,inn=0;
    for(const p of SA.fx){
      const add=p.add,i=add?ia++:inn++;if(i>=240)continue;
      const s=sprite(add?'a':'n',i);s.visible=true;s.position.set(p.x/K,p.z,p.y/K);
      const sz=p.k==='shell'?.07:p.s/K;s.scale.set(sz,sz,1);
      if(!p._c)p._c=new THREE.Color(p.c);s.material.color.copy(p._c);
      s.material.opacity=p.k==='shell'?1:(add?.85:.5)*Math.min(1,p.l/p.m*1.6);
    }
    for(let i=ia;i<pools.a.length;i++)pools.a[i].visible=false;
    for(let i=inn;i<pools.n.length;i++)pools.n[i].visible=false;
    // sparks (the 2D particle list, now also visible in 3D)
    const ns=Math.min(NS,PS.length);
    for(let i=0;i<ns;i++){const p=PS[i],c=rgb(p.c),f=Math.min(1,p.l*3);sPos[i*3]=p.x/K;sPos[i*3+1]=p.z===undefined?1.1:p.z;sPos[i*3+2]=p.y/K;sCol[i*3]=c[0]*f;sCol[i*3+1]=c[1]*f;sCol[i*3+2]=c[2]*f}
    sGeo.setDrawRange(0,ns);sGeo.attributes.position.needsUpdate=true;sGeo.attributes.color.needsUpdate=true;
    // explosions
    for(let i=0;i<boomP.length;i++){
      const b=SA.booms[i],[fire,ring]=boomP[i];
      if(!b){fire.visible=ring.visible=false;continue}
      const k=1-b.l/b.m,R=b.r/K;fire.visible=ring.visible=true;
      fire.position.set(b.x/K,.7,b.y/K);fire.scale.setScalar(R*(.3+.7*Math.min(1,k*1.8))*.9);fire.material.opacity=Math.max(0,1-k)*.9;
      ring.position.set(b.x/K,.06,b.y/K);ring.scale.setScalar(R*(.2+1.1*k));ring.material.opacity=Math.max(0,1-k*1.2)*.8;
    }
    // grenades + hologram decoy
    syncMap(MBomb,SA.bombs,mkBomb,(m,b)=>{
      const u=m.userData;u.ball.position.set(b.x/K,b.z,b.y/K);u.led.material.opacity=Math.sin(t*(b.landed?30:8))>0?1:.2;
      if(u.ring){const p=.5+.5*Math.sin(t*14);u.ring.position.set(b.tx/K,.06,b.ty/K);u.disc.position.set(b.tx/K,.06,b.ty/K);u.ring.material.opacity=.5+p*.4;u.disc.material.opacity=.08+p*.1}
    });
    const D=window.SK&&SK.decoy;
    syncMap(MH,D?[D]:[],mkHolo,(m,d)=>{m.position.set(d.x/K,0,d.y/K);m.rotation.y=Math.atan2(-Math.cos(d.a),-Math.sin(d.a));holoMat.opacity=.35+.25*Math.sin(t*18);S.anim(m,0,dt,0,0,false);m.position.y=.04*Math.sin(t*3)});
    stepAmb(dt);
    // volumetric flashlight shaft
    beam.visible=Q>=1&&state==='play';
    if(beam.visible){_f.set(Math.cos(P.a),0,Math.sin(P.a));beam.quaternion.setFromUnitVectors(_dn,_f);beam.position.set(P.x/K+_f.x*5.2,1.45,P.y/K+_f.z*5.2)}
  };
  // gear for special guards
  S.decor=function(m,e){
    const U=m.userData.L&&m.userData.L.U;if(!U)return;
    const box=(w,h,d,c,x,y,z,flat)=>{const o=new THREE.Mesh(boxGeo,flat?flat:tm(c));o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=true;U.add(o);return o};
    const k=e.kind;
    if(k==='medic'){
      box(.34,.4,.14,0xf2f4f8,0,.3,.17);
      box(.06,.22,.02,0x2fd16a,0,.3,.25,bas(0x2fd16a));box(.22,.06,.02,0x2fd16a,0,.3,.25,bas(0x2fd16a));
      const r=new THREE.Mesh(new THREE.RingGeometry(.9,1,32),new THREE.MeshBasicMaterial({color:0x4dff9a,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));
      r.rotation.x=-PI/2;r.position.y=.05;r.scale.setScalar(110/K);m.add(r);
    }else if(k==='gren'){
      for(let i=-1;i<=1;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),tm(0x3a4a2a));s.position.set(i*.11,.12,-.17);U.add(s)}
      box(.46,.06,.34,0x2b2b2b,0,.1,0);
    }else if(k==='heavy'){
      m.scale.setScalar(1.18);box(.44,.42,.08,0x3a3f4a,0,.3,-.2);box(.2,.12,.3,0x3a3f4a,-.27,.52,0);box(.2,.12,.3,0x3a3f4a,.27,.52,0);
    }else if(k==='boss'){
      box(.24,.1,.32,0xd4a017,-.27,.52,0);box(.24,.1,.32,0xd4a017,.27,.52,0);
      const cape=new THREE.Mesh(new THREE.PlaneGeometry(.7,1),new THREE.MeshBasicMaterial({color:0x6a0f1a,side:THREE.DoubleSide}));cape.position.set(0,.1,.2);cape.rotation.x=.12;U.add(cape);
    }
    if(e.sh){const sh=box(.8,.9,.07,0,0,.1,-.42,new THREE.MeshBasicMaterial({color:0x6fb7e6,transparent:true,opacity:.5}))}
  };
}

// ================= settings: pause-menu button =================
function install(){
  if(install.done)return;install.done=true;
  install2D();
  try{init3D()}catch(err){console.error('gfx 3D setup failed - 3D extras off',err);if(window.SA3D)SA3D.hook=null}
  const _dm=drawMission;
  drawMission=function(w,h){_dm.apply(this,arguments);try{hudPlus(w,h)}catch(err){}};
  const _pu=pauseUI;
  pauseUI=function(){
    _pu();
    const b=document.createElement('button');
    b.textContent='Graphics: '+QN[q()];
    b.onclick=()=>{SET.gfx=(q()+1)%3;saveSet();pauseUI()};
    pm.insertBefore(b,pm.lastChild);
  };
}
const go=()=>setTimeout(install,170);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
