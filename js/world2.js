// world2.js - things in the world + life in the guards.
//  * Explosive barrels: shoot one (or let a guard / grenade hit it) and it explodes. Barrels next to each other chain-react.
//    A barrel you shoot hurts guards badly (and counts for the Demolition achievement); one hit by a guard's bullet is weaker.
//  * Barks: guards shout when they spot you, lose you, or find a body (text floats over their head).
// Barrel positions come from a stable hash, so the daily mission has the same barrels for everyone.
// Needs core2.js. Draws in the 2D view and, through the 3D hook, in the 3D view.
(function(){
if(!window.SA){console.warn('world2.js needs core2.js');return}
const TAU=6.283;
SA.barrels=[];
const tut=()=>typeof TUT!=='undefined'&&TUT.on;

// ---------------- barrels ----------------
function place(){
  SA.barrels.length=0;
  const n=Math.min(2+(lvl>>1),6),sr=roomOf(exit.x,exit.y);
  for(let i=0;i<n*8&&SA.barrels.length<n;i++){
    const r=RM[Math.floor(SA.h(i,lvl,cIdx+41)*RM.length)];if(!r||r===sr)continue;
    const x=r.x0+1+Math.floor(SA.h(i,lvl,77)*Math.max(1,r.x1-r.x0-1)),y=r.y0+1+Math.floor(SA.h(i,lvl,91)*Math.max(1,r.y1-r.y0-1));
    if(grid[y*W+x]!==0)continue;
    const px=(x+.5)*T,py=(y+.5)*T;
    if(Math.hypot(px-doc.x,py-doc.y)<110||Math.hypot(px-term.x,py-term.y)<60||Math.hypot(px-exit.x,py-exit.y)<150)continue;
    if(SA.barrels.some(b=>Math.hypot(b.x-px,b.y-py)<90))continue;
    SA.barrels.push({x:px,y:py,fuse:-1,dead:false,by:'p'});
  }
}
SA.on('level',place);

function explode(b){
  b.dead=true;
  const e=b.by==='e';
  SA.blast(b.x,b.y,85,e?60:140,e?24:20,e?'e':'p');
}
SA.on('tick',dt=>{
  const bs=SA.barrels;
  if(tut()){bs.length=0;return}
  for(const b of bs){
    if(b.dead)continue;
    if(b.fuse>=0){b.fuse-=dt;if(b.fuse<=0)explode(b);continue}
    for(let i=B.length-1;i>=0;i--)if(Math.hypot(B[i].x-b.x,B[i].y-b.y)<15){B.splice(i,1);b.fuse=.05;b.by='p';spark(b.x,b.y,'#ffb347',6);break}
    if(b.fuse<0)for(let i=EB.length-1;i>=0;i--)if(Math.hypot(EB[i].x-b.x,EB[i].y-b.y)<15){EB.splice(i,1);b.fuse=.05;b.by='e';spark(b.x,b.y,'#ffb347',6);break}
  }
  for(let i=bs.length-1;i>=0;i--)if(bs[i].dead)bs.splice(i,1);
});

// ---------------- barks ----------------
const BK={alert:['Intruder!','Over here!','Contact!','I see you!'],lost:['Where did he go?'],body:['Man down!']};
let bkT=0;
function bark(e,list,col){                               // true = done (spoken, or too far away to matter); false = try again next frame
  if(Math.hypot(e.x-P.x,e.y-P.y)>600)return true;
  if(bkT>0)return false;
  bkT=.7;DT.push({x:e.x,y:e.y-26,v:list[Math.floor(Math.random()*list.length)],l:1.8,c:col||'#ffd84d'});
  return true;
}
SA.on('level',()=>{bkT=0});
SA.on('tick',dt=>{
  bkT-=dt;
  if(tut())return;
  for(const e of E){
    if(e.tut)continue;
    if(e.st&&!e._bs){if(bark(e,BK.alert,'#ff8a8a'))e._bs=true}
    else if(!e.st&&e._bs){if(e.sr>0){if(bark(e,BK.lost))e._bs=false}else e._bs=false}
  }
  for(const b of SA.bodies){
    if(!b.found||b._bk)continue;
    let n=null,bd=400;
    for(const e of E){const d=Math.hypot(e.x-b.x,e.y-b.y);if(d<bd){bd=d;n=e}}
    if(!n||bark(n,BK.body))b._bk=1;
  }
});

// ---------------- 2D drawing ----------------
function draw2d(){
  for(const b of SA.barrels){
    const fl=b.fuse>=0&&Math.floor(t*20)%2===0;
    ctx.save();ctx.translate(b.x,b.y);
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(3,4,12,10,0,0,TAU);ctx.fill();
    ctx.fillStyle=fl?'#ffffff':'#b03a2e';ctx.beginPath();ctx.arc(0,0,11,0,TAU);ctx.fill();
    ctx.strokeStyle='#10131a';ctx.lineWidth=1.5;ctx.stroke();
    ctx.strokeStyle='#ffd84d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,6.5,0,TAU);ctx.stroke();
    ctx.fillStyle='#10131a';ctx.fillRect(-1.5,-4,3,5);ctx.fillRect(-1.5,2,3,2);       // "!" hazard mark
    ctx.restore();
  }
}

// ---------------- 3D drawing (through the 3D hook that gfx.js also uses) ----------------
function init3D(){
  const S=window.SA3D;if(!S||!S.root||typeof THREE==='undefined')return;
  const K=S.K,tm=S.tm,bas=S.bas;
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  const rg=g.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(0,0,64,64);
  const glowTex=new THREE.CanvasTexture(c);
  let grp=null;const M=new Map();
  function mk(){
    const m=new THREE.Group(),body=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.9,14),tm(0xb03a2e)),band=new THREE.Mesh(new THREE.CylinderGeometry(.355,.355,.12,14),bas(0xffd84d)),
    lid=new THREE.Mesh(new THREE.CylinderGeometry(.3,.34,.05,14),tm(0x4a1a14));
    body.position.y=.45;band.position.y=.5;lid.position.y=.92;body.castShadow=true;
    const led=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff3030,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
    led.scale.set(.5,.5,1);led.position.set(0,1.05,0);m.add(body,band,lid,led);m.userData={band,led};return m;
  }
  const prev=S.hook;
  S.hook=function(dt){
    if(prev)prev.apply(this,arguments);
    if(!grp||grp.parent!==S.root){grp=new THREE.Group();S.root.add(grp);M.clear()}
    const seen=new Set();
    for(const b of SA.barrels){
      seen.add(b);let m=M.get(b);if(!m){m=mk();M.set(b,m);grp.add(m)}
      m.position.set(b.x/K,0,b.y/K);
      const arm=b.fuse>=0,blink=Math.sin(t*(arm?40:3))>0;
      m.userData.led.material.opacity=arm||blink?1:.15;
      m.userData.band.material.color.set(arm&&Math.floor(t*20)%2===0?0xffffff:0xffd84d);
    }
    for(const [b,m] of M)if(!seen.has(b)){grp.remove(m);M.delete(b)}
  };
}

function install(){
  if(install.done)return;install.done=true;
  const _b=SA.blast;                                            // chain reaction: any explosion lights nearby barrels
  SA.blast=function(x,y,r,dE,dP,src){
    const res=_b.apply(this,arguments);
    for(const b of SA.barrels)if(!b.dead&&b.fuse<0){const d=Math.hypot(b.x-x,b.y-y);if(d<r+12){b.fuse=.15+d/700;b.by=src==='e'?'e':'p'}}
    return res;
  };
  const _do=drawObjects;
  drawObjects=function(){_do.apply(this,arguments);try{draw2d()}catch(err){console.error('barrels 2d',err)}};
  try{init3D()}catch(err){console.error('world2 3D setup failed - barrels stay 2D only',err)}
}
const go=()=>setTimeout(install,200);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
