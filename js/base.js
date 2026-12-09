// base.js - makes every map feel like a military base. Nothing in the older files is edited.
//  * Every room gets a role (barracks, armory, command, motor pool, mess hall, comms, and the vault room) from a stable hash,
//    so the daily mission looks the same for everyone.
//  * Props along the walls (bunk beds, lockers, weapon racks, crates, sandbags, jeeps, drums, tables, screens, server racks,
//    radar dishes). They are decoration only - the collision map, guards and pathfinding are untouched.
//  * A sign on each room's north wall, painted stencils on the floor (parking bays, radar rings, labels).
//  * Drawn in the 3D view (through the 3D hook) and in the 2D view. Low graphics quality skips the 3D props.
// Needs core2.js (+ world2.js first, so props keep away from barrels).
(function(){
if(!window.SA){console.warn('base.js needs core2.js');return}
const TAU=6.283,PI=Math.PI,K=20;
const NAMES={barracks:'BARRACKS',armory:'ARMORY',command:'COMMAND',motor:'MOTOR POOL',mess:'MESS HALL',comms:'COMMS',vault:'VAULT'};
const POOL=['barracks','armory','command','motor','mess','comms'];
const WANT={barracks:['bunk','bunk','locker','locker','crate'],armory:['rack','rack','rack','crate','crate','sandbag'],vault:['crate','crate','crate','sandbag'],
            command:['table','screen','screen','locker'],motor:['jeep','drum','drum','sandbag','sandbag'],mess:['mtable','mtable','crate','drum'],comms:['server','server','server','radar']};
const SIZE={bunk:[14,28],locker:[8,22],crate:[16,16],rack:[8,26],sandbag:[10,24],table:[14,28],screen:[6,18],jeep:[20,34],drum:[14,14],mtable:[14,30],server:[10,14],radar:[18,18]};
const BASE=window.BASE={rooms:[],props:[]};
const tut=()=>typeof TUT!=='undefined'&&TUT.on;

// ---------------- layout ----------------
function build(){
  BASE.rooms=[];BASE.props=[];
  if(!RM||!RM.length||tut())return;
  const rd=roomOf(doc.x,doc.y),rt=roomOf(term.x,term.y),rs=roomOf(exit.x,exit.y);
  const order=POOL.slice();for(let i=order.length-1;i>0;i--){const j=Math.floor(SA.h(i,lvl,cIdx+201)*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  RM.forEach((r,i)=>BASE.rooms.push({r,idx:i,type:r===rd?'vault':r===rt?'comms':r===rs?'barracks':order[i%order.length]}));
  for(const R of BASE.rooms)place(R);
}
function place(R){
  const r=R.r,tiles=[],bars=typeof SA.barrels!=='undefined'?SA.barrels:[];
  for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++){
    if(!(x===r.x0||x===r.x1||y===r.y0||y===r.y1)||grid[y*W+x]!==0)continue;
    let door=false;
    for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy;if((nx<r.x0||nx>r.x1||ny<r.y0||ny>r.y1)&&!solid(nx,ny))door=true}
    if(door)continue;                                                          // keep doorways clear
    const px=(x+.5)*T,py=(y+.5)*T;
    if(Math.hypot(px-doc.x,py-doc.y)<120||Math.hypot(px-term.x,py-term.y)<70||Math.hypot(px-exit.x,py-exit.y)<110)continue;
    if(bars.some(b=>Math.hypot(b.x-px,b.y-py)<60))continue;
    tiles.push({px,py,nx:x===r.x0?1:x===r.x1?-1:0,ny:y===r.y0?1:y===r.y1?-1:0});
  }
  let k=0;
  for(const kind of WANT[R.type]){
    for(let tries=0;tries<10&&tiles.length;tries++){
      const t=tiles[Math.floor(SA.h(k++,lvl,R.idx*17+cIdx)*tiles.length)];
      const x=t.px-t.nx*9,y=t.py-t.ny*9;                                       // pushed against the wall
      if(BASE.props.some(p=>Math.hypot(p.x-x,p.y-y)<(SIZE[p.kind][1]+SIZE[kind][1])*.5+8))continue;
      BASE.props.push({kind,x,y,a:Math.atan2(t.ny,t.nx),room:R});break;
    }
  }
}
SA.on('level',build);

// ---------------- 2D drawing ----------------
function draw2d(){
  for(const p of BASE.props){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);
    ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=1.2;
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h)};
    switch(p.kind){
      case'crate':rect(-8,-8,16,16,'#5a6a3a');ctx.beginPath();ctx.moveTo(-8,-8);ctx.lineTo(8,8);ctx.moveTo(8,-8);ctx.lineTo(-8,8);ctx.stroke();break;
      case'bunk':rect(-7,-14,14,28,'#6b7280');rect(-5,-12,10,24,'#3b5a8a');rect(-5,-12,10,5,'#e8e8ee');break;
      case'locker':rect(-4,-11,8,22,'#7b8794');ctx.beginPath();ctx.moveTo(-4,-3);ctx.lineTo(4,-3);ctx.moveTo(-4,4);ctx.lineTo(4,4);ctx.stroke();break;
      case'rack':rect(-4,-13,8,26,'#3a3f4a');ctx.fillStyle='#10131a';for(let i=-3;i<=3;i++)ctx.fillRect(-3,i*3.4-.8,6,1.6);break;
      case'sandbag':ctx.fillStyle='#b59b6a';for(let i=-1;i<=1;i++){ctx.beginPath();ctx.ellipse(0,i*8,5,4.2,0,0,TAU);ctx.fill();ctx.stroke()}break;
      case'table':rect(-7,-14,14,28,'#7a5a3a');ctx.fillStyle='rgba(77,210,255,.55)';ctx.fillRect(-5,-12,10,24);break;
      case'screen':rect(-3,-9,6,18,'#20232b');ctx.fillStyle='#4dd2ff';ctx.fillRect(-1,-7,2,14);break;
      case'jeep':rect(-10,-17,20,34,'#4a5a3a');rect(-7,-4,14,12,'#3a4a2a');ctx.fillStyle='#9fdcff';ctx.fillRect(-6,-12,12,5);ctx.fillStyle='#111';for(const sy of[-13,11])for(const sx of[-12,9])ctx.fillRect(sx,sy,3,6);break;
      case'drum':ctx.fillStyle='#3a5a7a';ctx.beginPath();ctx.arc(0,0,7,0,TAU);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,0,3.5,0,TAU);ctx.stroke();break;
      case'mtable':rect(-3,-15,6,30,'#8a8f99');rect(-9,-14,4,28,'#6b7280');rect(5,-14,4,28,'#6b7280');break;
      case'server':rect(-5,-7,10,14,'#15161a');ctx.fillStyle='#4dff7a';for(let i=-2;i<=2;i++)ctx.fillRect(2,i*2.6-.5,2,1.2);break;
      case'radar':ctx.fillStyle='#6b7280';ctx.beginPath();ctx.arc(0,0,9,0,TAU);ctx.fill();ctx.stroke();ctx.strokeStyle='#cfd6df';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,6,-1.2,1.2);ctx.stroke();break;
    }
    ctx.restore();
  }
}

// ---------------- floor stencils (called by gfx2.js when it paints the 3D floor texture) ----------------
BASE.paint=function(g){
  for(const R of BASE.rooms){
    const r=R.r,cx=(r.cx+.5)*T,cy=(r.cy+.5)*T;
    g.save();g.lineWidth=2;
    if(R.type==='motor'){g.strokeStyle='rgba(255,216,77,.22)';for(let i=0;i<4;i++)g.strokeRect((r.x0+1.4+i*1.9)*T,(r.y1-.2)*T-34,T*1.5,34)}
    else if(R.type==='command'){g.strokeStyle='rgba(77,210,255,.22)';for(const rad of[28,46])ctx0(g,cx,cy,rad)}
    else if(R.type==='comms'){g.strokeStyle='rgba(77,255,184,.2)';ctx0(g,cx,cy,38);g.beginPath();g.moveTo(cx-48,cy);g.lineTo(cx+48,cy);g.moveTo(cx,cy-48);g.lineTo(cx,cy+48);g.stroke()}
    else if(R.type==='armory'||R.type==='vault'){g.fillStyle='rgba(255,216,77,.12)';for(let i=0;i<10;i++){g.beginPath();g.moveTo(cx-60+i*12,cy+34);g.lineTo(cx-52+i*12,cy+34);g.lineTo(cx-40+i*12,cy+46);g.lineTo(cx-48+i*12,cy+46);g.fill()}}
    g.fillStyle='rgba(255,216,77,.13)';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText(NAMES[R.type],cx,cy+(R.type==='motor'?-6:68));
    g.restore();
  }
};
function ctx0(g,x,y,r){g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}

// ---------------- 3D ----------------
function init3D(){
  const S=window.SA3D;if(!S||!S.root||typeof THREE==='undefined')return;
  const tm=S.tm,bas=S.bas,root=S.root;
  const geos=new Map(),bx=(w,h,d)=>{const k=w+','+h+','+d;let g=geos.get(k);if(!g){g=new THREE.BoxGeometry(w,h,d);geos.set(k,g)}return g};
  const signTex={};
  function sign(type){
    if(signTex[type])return signTex[type];
    const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');
    g.fillStyle='#e6c200';g.fillRect(0,0,256,64);g.fillStyle='#15161a';g.fillRect(6,6,244,52);
    g.fillStyle='#e6c200';g.font='bold 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(NAMES[type],128,34);
    return signTex[type]=new THREE.CanvasTexture(c);
  }
  // each builder works in a local frame: +x faces into the room, z runs along the wall. Sizes in 3D units (1 unit = 20 px).
  function mk(kind,detail){
    const g=new THREE.Group();
    const add=(w,h,d,c,x,y,z,basic)=>{const m=new THREE.Mesh(bx(w,h,d),basic?bas(c):tm(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
    const cyl=(r,h,c,x,y,z,rz)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),tm(c));m.position.set(x,y,z);if(rz)m.rotation.z=rz;m.castShadow=true;g.add(m);return m};
    switch(kind){
      case'crate':add(.8,.8,.8,0x5a6a3a,0,.4,0);add(.82,.1,.82,0x6f8046,0,.62,0);if(detail)add(.3,.3,.02,0xd8d8c0,.41,.4,0,true);break;
      case'bunk':add(.7,.06,1.4,0x6b7280,0,.3,0);add(.7,.06,1.4,0x6b7280,0,.95,0);add(.64,.1,1.34,0x3b5a8a,0,.38,0);add(.64,.1,1.34,0x3b5a8a,0,1.03,0);add(.4,.07,.3,0xe8e8ee,0,.46,-.5);add(.4,.07,.3,0xe8e8ee,0,1.11,-.5);
        if(detail)for(const sx of[-.32,.32])for(const sz of[-.68,.68])add(.05,1.1,.05,0x4a4f5c,sx,.55,sz);break;
      case'locker':add(.4,1.5,1.1,0x7b8794,0,.75,0);if(detail)for(const z of[-.35,0,.35])add(.01,1.35,.02,0x20232b,.205,.75,z,true);break;
      case'rack':add(.35,1.4,1.3,0x3a3f4a,0,.7,0);for(let i=-2;i<=2;i++)add(.07,.9,.05,0x15161a,.2,.8,i*.24);break;
      case'sandbag':for(let i=-1;i<=1;i++)add(.5,.25,.5,0xb59b6a,0,.13,i*.5);add(.5,.25,.5,0xb59b6a,0,.38,-.25);add(.5,.25,.5,0xb59b6a,0,.38,.25);break;
      case'table':add(.7,.08,1.5,0x7a5a3a,0,.8,0);for(const sx of[-.3,.3])for(const sz of[-.65,.65])add(.06,.8,.06,0x4a3a2a,sx,.4,sz);
        {const m=new THREE.Mesh(new THREE.PlaneGeometry(.6,1.3),new THREE.MeshBasicMaterial({color:0x4dd2ff,transparent:true,opacity:.5}));m.rotation.x=-PI/2;m.position.y=.86;g.add(m)}break;
      case'screen':add(.1,.7,.9,0x20232b,0,.9,0);add(.02,.55,.75,0x4dd2ff,.06,.9,0,true);add(.2,.55,.3,0x20232b,-.05,.28,0);break;
      case'jeep':add(1.0,.45,1.7,0x4a5a3a,0,.55,0);add(.7,.4,.8,0x3a4a2a,0,.97,.3);add(.02,.3,.6,0x9fdcff,.36,.97,.3,true);
        for(const sx of[-.52,.52])for(const sz of[-.6,.6])cyl(.22,.16,0x111111,sx,.22,sz,PI/2);break;
      case'drum':cyl(.3,.8,0x3a5a7a,0,.4,0);if(detail){cyl(.31,.06,0x20232b,0,.25,0);cyl(.31,.06,0x20232b,0,.6,0)}break;
      case'mtable':add(.6,.08,1.6,0x8a8f99,0,.75,0);add(.3,.06,1.6,0x6b7280,-.55,.45,0);add(.3,.06,1.6,0x6b7280,.55,.45,0);for(const sz of[-.7,.7])add(.06,.75,.06,0x4a4f5c,0,.37,sz);break;
      case'server':add(.5,1.6,.6,0x15161a,0,.8,0);for(let i=0;i<6;i++)add(.02,.05,.08,i%3?0x4dff7a:0xff4d4d,.26,.3+i*.2,-.18+(i%2)*.3,true);break;
      case'radar':cyl(.15,.8,0x6b7280,0,.4,0);{const d=new THREE.Mesh(new THREE.ConeGeometry(.45,.25,16,1,true),new THREE.MeshBasicMaterial({color:0xcfd6df,side:THREE.DoubleSide}));d.position.set(.1,.95,0);d.rotation.z=-.7;g.add(d)}add(.04,.04,.5,0xcfd6df,.3,1.1,0,true);break;
    }
    return g;
  }
  let grp=null,sigs=[];
  function rebuild(){
    if(grp&&grp.parent)grp.parent.remove(grp);
    grp=new THREE.Group();root.add(grp);
    const Q=window.GF?GF.q():2;
    for(const R of BASE.rooms){                                                // signs on the north wall
      const r=R.r,x=r.cx,y=r.y0;
      if(solid(x,y-1)&&!solid(x,y)){
        const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.43),new THREE.MeshBasicMaterial({map:sign(R.type)}));
        m.position.set(x*2+1,2.15,y*2+.03);grp.add(m);
      }
    }
    if(Q<1)return;
    for(const p of BASE.props){
      const m=mk(p.kind,Q>=2);m.position.set(p.x/K,0,p.y/K);m.rotation.y=-p.a;grp.add(m);
    }
  }
  const prev=S.hook;
  S.hook=function(dt){
    if(prev)prev.apply(this,arguments);
    try{if(!grp||grp.parent!==root||grp.userData.lv!==BASE.props)rebuild();grp.userData.lv=BASE.props}catch(err){console.error('base 3D',err);S.hook=prev}
  };
}

function install(){
  if(install.done)return;install.done=true;
  const _do=drawObjects;
  drawObjects=function(){_do.apply(this,arguments);try{draw2d()}catch(err){console.error('base 2d',err)}};
  try{init3D()}catch(err){console.error('base 3D setup failed - the base stays 2D only',err)}
}
const go=()=>setTimeout(install,205);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
