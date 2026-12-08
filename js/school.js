// school.js - the school-spy theme. Nothing in the older files is edited.
//  * Everyone is a student: the heroine is a spy at Shirogane Academy, the guards are students of the rival Umbra Academy.
//    Uniform parts are added to the characters in 3D (collar or lapels, ribbon or tie, pleated skirt, school bag, earpiece,
//    red Umbra armband) and in the top-down view (sailor collar, bag, armband, pleats).
//  * Knockout mode (default on): defeated students are KNOCKED OUT, not killed - no blood, star sparks, little stars circling
//    the ones lying down, and the messages say "knocked out". Pause menu -> Knockout mode: On/Off.
//  * Pause menu -> Uniform: Sailor / Blazer changes the heroine's uniform.
// Needs core2.js. Works with or without the 3D view.
(function(){
if(!window.SA){console.warn('school.js needs core2.js');return}
const TAU=6.283;
const KO=()=>SET.ko!==false;
const styleOf=()=>SET.uni==='blazer'?'blazer':'sailor';
const shade=(h,f)=>{const n=parseInt(String(h).replace('#','').padStart(6,'0').slice(0,6),16),r=(n>>16&255)*f|0,g=(n>>8&255)*f|0,b=(n&255)*f|0;return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)};
const INTRO='Agent Kira is a student spy at Shirogane Academy. Sneak into the rival Umbra Academy campuses, steal the secret files, rescue your friends and reach extraction. Choose a location:';

// ================= knockout presentation =================
const KFMAP={'You eliminated a guard +100':'You knocked out a guard +100','Silent takedown +150':'Silent knockout +150','Explosion kill +100':'Explosion KO +100','Friendly fire +100':'Friendly fire KO +100'};
let starT=0;
SA.on('tick',dt=>{
  if(!KO())return;
  for(const k of KF){const m=KFMAP[k.s];if(m)k.s=m}
  starT-=dt;
  if(starT<=0){                                              // little stars circling the students who are lying down
    starT=.12;let n=0;
    for(const b of SA.bodies){
      if(n>=6)break;if(Math.hypot(b.x-P.x,b.y-P.y)>700)continue;n++;
      const a=t*4+b.x;SA.puff(b.x+Math.cos(a)*9,b.y+Math.sin(a)*9,.75,'#ffe27a',7,.3,{vz:.2});
    }
  }
});

// ================= 3D uniforms =================
function init3D(){
  const S=window.SA3D;if(!S||!S.root||typeof THREE==='undefined')return;
  const tm=S.tm,bas=S.bas,root=S.root;
  const mkTex=()=>{                                          // pleats: light / dark vertical bands + two plaid lines
    const c=document.createElement('canvas');c.width=128;c.height=32;const g=c.getContext('2d');
    for(let i=0;i<16;i++){g.fillStyle=i&1?'#d6d6d6':'#ffffff';g.fillRect(i*8,0,8,32)}
    g.fillStyle='rgba(0,0,0,.2)';for(let i=0;i<16;i++)g.fillRect(i*8,0,1,32);
    g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,20,128,2);g.fillRect(0,26,128,2);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  };
  let pleat=null;const skirtMats=new Map();
  function skirtMat(col,base){
    const k=col+(base&&base.gradientMap?'g':'');let m=skirtMats.get(k);
    if(!m){m=base.clone();m.color.set(col);if(!pleat)pleat=mkTex();m.map=pleat;m.needsUpdate=true;skirtMats.set(k,m)}
    return m;
  }
  function strip(m){
    for(const p of m.userData.uniParts||[])if(p.parent)p.parent.remove(p);
    m.userData.uniParts=[];m.userData.uni=0;
  }
  // o: {blazer,acc,collar,skirt,style,band,bag,spy}
  function decorate(m,o){
    const U=m.userData.L&&m.userData.L.U;if(!U||m.userData.uni)return;
    m.userData.uni=1;m.userData.uniStyle=o.style;
    const parts=m.userData.uniParts=[];
    const put=(mesh,parent)=>{(parent||U).add(mesh);mesh.castShadow=true;parts.push(mesh);return mesh};
    const box=(w,h,d,c,x,y,z,basic,rz,parent)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),basic?bas(c):tm(c));mesh.position.set(x,y,z);if(rz)mesh.rotation.z=rz;return put(mesh,parent)};
    const ball=(r,c,x,y,z)=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),tm(c));mesh.position.set(x,y,z);return put(mesh)};
    // blouse
    box(.2,.28,.03,0xf5f5fa,0,.33,-.12);
    if(o.style==='blazer'){
      box(.05,.2,.02,o.acc,0,.33,-.135);box(.06,.04,.025,o.acc,0,.44,-.135);                       // necktie + knot
      box(.05,.2,.02,0x20232b,-.08,.38,-.125,false,.3);box(.05,.2,.02,0x20232b,.08,.38,-.125,false,-.3);   // lapels
      box(.2,.03,.03,0xffffff,0,.5,-.1);                                                          // shirt collar
    }else{
      box(.38,.035,.3,o.collar,0,.5,-.01);box(.38,.037,.012,0xffffff,0,.5,.13);box(.012,.037,.26,0xffffff,-.18,.5,0);box(.012,.037,.26,0xffffff,.18,.5,0);   // sailor collar + white stripes
      box(.07,.05,.03,o.acc,-.05,.42,-.14,false,.5);box(.07,.05,.03,o.acc,.05,.42,-.14,false,-.5);ball(.03,o.acc,0,.42,-.14);                   // ribbon bow
    }
    // pleated skirt: recolour the skirt cone view3d already made and give it the pleat texture
    const sk=U.children.find(c=>c.geometry&&c.geometry.parameters&&c.geometry.parameters.radiusBottom===.28);
    if(sk&&sk.material&&sk.material.clone){
      if(!m.userData.skirt0)m.userData.skirt0=sk.material;
      sk.material=skirtMat(o.skirt,m.userData.skirt0);
    }
    // hair bow
    box(.06,.045,.03,o.acc,.16,.93,-.02,false,.5);box(.06,.045,.03,o.acc,.24,.93,-.02,false,-.5);
    if(o.bag){                                                                                    // school satchel
      box(.3,.34,.11,0x6b4a2f,0,.3,.17);box(.3,.1,.115,0x7d5a3a,0,.43,.17);box(.05,.05,.02,o.acc,0,.4,.23);
    }
    if(o.spy){                                                                                    // earpiece + mic
      box(.03,.05,.03,0x111111,.215,.72,.02);box(.02,.02,.1,0x111111,.2,.66,-.07);
    }
    if(o.band&&m.userData.L.la){                                                                  // Umbra Academy armband
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.065,.022,6,12),bas(0xff3b4d));ring.rotation.x=Math.PI/2;ring.position.set(0,-.2,0);put(ring,m.userData.L.la);
    }
  }
  const playerLook=m=>{
    const K=window.SKIN;
    return{blazer:K?K.jk:'#2f6bff',acc:K?K.ac:'#4dd2ff',collar:shade(K?K.jk:'#2f6bff',.5),skirt:K?K.sk||shade(K.jk,.45):'#16213f',style:styleOf(),band:false,bag:true,spy:true};
  };
  const hostageLook=()=>({blazer:'#ffd84d',acc:'#ffffff',collar:'#7a6a20',skirt:'#3a3550',style:'sailor',band:false,bag:false,spy:false});

  // guards: the Umbra Academy uniform, colour follows the guard type
  const pd=S.decor;
  S.decor=function(m,e){
    if(pd)pd(m,e);
    try{
      m.userData.uniEnemy=true;
      decorate(m,{blazer:e.col,acc:'#ff3b4d',collar:shade(e.col,.5),skirt:shade(e.col,.35),style:(e.boss||e.kind==='heavy')?'blazer':'sailor',band:true,bag:false,spy:false});
    }catch(err){console.error('school decor',err)}
  };
  // the heroine and the hostage are created by view3d itself: dress them from the 3D hook
  const prev=S.hook;
  S.hook=function(dt){
    if(prev)prev.apply(this,arguments);
    try{
      for(const m of root.children){
        const u=m.userData;if(!u||!u.L||u.uniEnemy)continue;
        if(u.uni&&(u.calm||u.uniStyle===styleOf()))continue;
        if(u.uni)strip(m);
        decorate(m,u.calm?hostageLook():playerLook(m));
      }
    }catch(err){console.error('school hook',err);S.hook=prev}
  };
}

// ================= top-down view =================
function overlay2D(){
  if(SET.anime===false)return;
  ctx.save();
  const one=(x,y,a,blazer,acc,isP,band)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round';
    // sailor collar back flap
    ctx.fillStyle=shade(blazer,.5);ctx.strokeStyle='#10131a';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(-3,-9);ctx.lineTo(-9.5,-7);ctx.lineTo(-9.5,7);ctx.lineTo(-3,9);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-8.2,-6.2);ctx.lineTo(-8.2,6.2);ctx.stroke();
    if(isP){ctx.fillStyle='#6b4a2f';ctx.strokeStyle='#10131a';ctx.lineWidth=1.2;ctx.beginPath();ctx.rect(-15,-5.5,6,11);ctx.fill();ctx.stroke();ctx.fillStyle=acc;ctx.fillRect(-13,-1,2,2)}   // satchel
    if(band){ctx.fillStyle='#ff3b4d';ctx.fillRect(-3,-12.6,5,3)}                                  // Umbra armband
    ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=1;                                            // skirt pleats
    for(let k=-2;k<=2;k++){const f=k*.5;ctx.beginPath();ctx.moveTo(-6+Math.cos(f)*3,Math.sin(f)*5);ctx.lineTo(-6+Math.cos(f)*7,Math.sin(f)*12);ctx.stroke()}
    ctx.restore();
  };
  for(const e of E)one(e.x,e.y,e.a,e.col,'#ff3b4d',false,true);
  const K=window.SKIN;one(P.x,P.y,P.a,K?K.jk:'#2f6bff',K?K.ac:'#4dd2ff',true,false);
  ctx.restore();
}

function install(){
  if(install.done)return;install.done=true;
  // knockout: no blood, star sparks instead of red ones
  const _dec=SA.decal;
  SA.decal=function(x,y,k){if(k==='blood'&&KO())return;return _dec.apply(this,arguments)};
  const _sp=spark;
  spark=function(x,y,c,n){if(KO()){if(c==='#ff4d5e')c='#ffe27a';else if(c==='#ff8a8a')c='#fff0b0'}return _sp.call(this,x,y,c,n)};
  try{init3D()}catch(err){console.error('school 3D setup failed - uniforms stay 2D only',err)}
  const _dc=drawCharacters;
  drawCharacters=function(){_dc.apply(this,arguments);try{overlay2D()}catch(err){}};
  // story text on the main menu
  try{if(SET.story!==false){const p=$('menu').querySelector('p');if(p&&/Kira|Choose|mission/i.test(p.textContent))p.textContent=INTRO}}catch(err){}
  const _pu=pauseUI;
  pauseUI=function(){
    _pu();
    const a=document.createElement('button');a.textContent='Uniform: '+(styleOf()==='blazer'?'Blazer':'Sailor');
    a.onclick=()=>{SET.uni=styleOf()==='blazer'?'sailor':'blazer';saveSet();pauseUI()};pm.insertBefore(a,pm.lastChild);
    const b=document.createElement('button');b.textContent='Knockout mode: '+(KO()?'On':'Off');
    b.onclick=()=>{SET.ko=!KO();saveSet();pauseUI()};pm.insertBefore(b,pm.lastChild);
  };
}
const go=()=>setTimeout(install,340);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
