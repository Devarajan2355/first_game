// school.js - the school-spy theme + the wardrobe model. Nothing in the older files is edited.
//  * Everyone is a student: the heroine is a spy at Shirogane Academy, the guards are students of the rival Umbra Academy.
//    Uniform parts are added to the characters in 3D (collar or lapels, ribbon or tie, pleated skirt, bag, earpiece,
//    red Umbra armband) and in the top-down view (sailor collar, bag, armband, pleats).
//  * Wardrobe (custom.js is the screen): the heroine's uniform, skirt colour, socks, shoes, glasses, headwear, bag, weapon
//    skin and half mask. Free items are always available, the others are bought with credits. Saved in 'sa_wardrobe'.
//  * Knockout mode (default on): defeated students are KNOCKED OUT, not killed - no blood, star sparks, little stars circling
//    the ones lying down, and the messages say "knocked out". Pause menu -> Knockout mode: On/Off.
// Needs core2.js. Works with or without the 3D view.
(function(){
if(!window.SA){console.warn('school.js needs core2.js');return}
const TAU=6.283,PI=Math.PI;
const KO=()=>SET.ko!==false;
const shade=(h,f)=>{const n=parseInt(String(h).replace('#','').padStart(6,'0').slice(0,6),16),r=(n>>16&255)*f|0,g=(n>>8&255)*f|0,b=(n&255)*f|0;return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)};
const INTRO='Agent Kira is a student spy at Shirogane Academy. Infiltrate the secret military bases of the rival Umbra Academy, steal the files, rescue your friends and reach extraction. Choose a location:';

// ================= wardrobe model =================
// category: [[id, name, credits], ...]   (credits 0 = free)
const CAT={
 style:[['sailor','Sailor',0],['blazer','Blazer',0],['suit','Spy suit',400],['tactical','Tactical vest',600]],
 skirt:[['#16213f','Navy',0],['#4a4f5c','Grey',0],['#7a2a35','Crimson',0],['#1f4a3a','Forest',0],['#15161a','Black',100],['#3b2a5c','Violet',100],['#6b6240','Khaki',100],['#d8dce6','White',150]],
 socks:[['dark','Dark',0],['white','White',0],['pink','Pink',0],['striped','Striped',100]],
 shoes:[['white','White',0],['black','Black',0],['brown','Brown',0],['red','Red',100]],
 glasses:[['none','None',0],['round','Round',100],['shades','Shades',150],['visor','Visor',200]],
 head:[['none','None',0],['band','Headband',0],['beret','Beret',100],['cap','Cap',150],['headset','Headset',100]],
 bag:[['satchel','Satchel',0],['none','None',0],['pack','Backpack',150],['case','Briefcase',200]],
 gun:[['steel','Steel',0],['pink','Pink',150],['gold','Gold',300],['white','White',150]],
 mask:[['none','None',0],['half','Spy mask',100]]
};
const DEF={style:'sailor',skirt:'#16213f',socks:'dark',shoes:'white',glasses:'none',head:'none',bag:'satchel',gun:'steel',mask:'none'};
const WD={sel:Object.assign({},DEF),own:{}};
const cost=(cat,id)=>{const r=CAT[cat]&&CAT[cat].find(x=>x[0]===id);return r?r[2]:-1};
const owned=(cat,id)=>{const c=cost(cat,id);return c===0||(c>0&&!!WD.own[cat+':'+id])};
try{const s=JSON.parse(localStorage.getItem('sa_wardrobe')||'{}');if(s.own)WD.own=s.own;if(s.sel)Object.assign(WD.sel,s.sel)}catch(e){}
for(const k in CAT)if(!owned(k,WD.sel[k]))WD.sel[k]=DEF[k];                  // a corrupt or unpaid selection falls back to the default
const saveW=()=>{try{localStorage.setItem('sa_wardrobe',JSON.stringify(WD))}catch(e){}};
const SCHOOL=window.SCHOOL={
  CAT,DEF,look:()=>WD.sel,owned,cost,
  equip(cat,id){if(!owned(cat,id))return false;WD.sel[cat]=id;saveW();return true},
  buy(cat,id){
    const c=cost(cat,id);if(c<0)return'bad';if(owned(cat,id)){WD.sel[cat]=id;saveW();return'owned'}
    if(SV.cr<c)return'poor';
    SV.cr-=c;WD.own[cat+':'+id]=1;WD.sel[cat]=id;saveW();try{saveGame();refreshMenu()}catch(e){}return'ok';
  },
  reset(){Object.assign(WD.sel,DEF);saveW()},
  version:0                                                                  // bumped when the look changes, so 3D models re-dress themselves
};
for(const f of['equip','buy','reset']){const o=SCHOOL[f];SCHOOL[f]=function(){const r=o.apply(this,arguments);SCHOOL.version++;return r}}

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
const SOCK={dark:0x2a2f3d,white:0xf0f0f5,pink:0xff9fc0},SHOE={white:0xf4f0e8,black:0x1a1a1f,brown:0x6b4a2f,red:0xc0392b},GUNC={pink:0xff7eb6,gold:0xd4a017,white:0xeeeeee};
function init3D(){
  const S=window.SA3D;if(!S||!S.root||typeof THREE==='undefined')return;
  const tm=S.tm,bas=S.bas,root=S.root;
  const canvasTex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
  let pleat=null,stripe=null;const skirtMats=new Map();
  const pleatTex=()=>pleat||(pleat=canvasTex(128,32,g=>{                      // light / dark vertical bands + two plaid lines
    for(let i=0;i<16;i++){g.fillStyle=i&1?'#d6d6d6':'#ffffff';g.fillRect(i*8,0,8,32)}
    g.fillStyle='rgba(0,0,0,.2)';for(let i=0;i<16;i++)g.fillRect(i*8,0,1,32);
    g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,20,128,2);g.fillRect(0,26,128,2);
  }));
  const stripeTex=()=>stripe||(stripe=canvasTex(4,32,g=>{for(let i=0;i<8;i++){g.fillStyle=i&1?'#2a2f3d':'#ffffff';g.fillRect(0,i*4,4,4)}}));
  function skirtMat(col,base){
    let m=skirtMats.get(col);
    if(!m){m=base.clone();m.color.set(col);m.map=pleatTex();m.needsUpdate=true;skirtMats.set(col,m)}
    return m;
  }
  function strip(m){
    const u=m.userData;
    for(const p of u.uniParts||[])if(p.parent)p.parent.remove(p);
    for(const [mesh,mat] of u.uniRestore||[])mesh.material=mat;
    u.uniParts=[];u.uniRestore=[];u.uni=0;
  }
  // o: {blazer,acc,collar,skirt,style,band,bag,spy,socks,shoes,glasses,head,gun,mask}
  function decorate(m,o){
    const u=m.userData,U=u.L&&u.L.U;if(!U||u.uni)return;
    u.uni=1;u.uniVer=SCHOOL.version;u.uniStyle=o.style;
    const parts=u.uniParts=[],rest=u.uniRestore=[];
    const put=(mesh,parent)=>{(parent||U).add(mesh);mesh.castShadow=true;parts.push(mesh);return mesh};
    const box=(w,h,d,c,x,y,z,basic,rz,parent)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),basic?bas(c):tm(c));mesh.position.set(x,y,z);if(rz)mesh.rotation.z=rz;return put(mesh,parent)};
    const ball=(r,c,x,y,z,sx,sy,sz)=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),tm(c));mesh.position.set(x,y,z);if(sx)mesh.scale.set(sx,sy,sz);return put(mesh)};
    const swap=(mesh,mat)=>{if(!mesh||!mesh.material)return;rest.push([mesh,mesh.material]);mesh.material=mat};
    const acc=o.acc,st=o.style;
    // ---- upper body ----
    if(st==='suit'){
      box(.02,.3,.02,0xcccccc,0,.33,-.125,true);                                                  // zip
      box(.34,.05,.24,0x15161a,0,.12,0);box(.05,.04,.03,0xd4a017,0,.12,-.125);                    // belt + buckle
      box(.2,.06,.2,o.collar,0,.55,-.04);box(.1,.04,.06,o.collar,-.17,.52,0);box(.1,.04,.06,o.collar,.17,.52,0);   // high collar + epaulettes
    }else{
      box(.2,.28,.03,0xf5f5fa,0,.33,-.12);                                                        // blouse
      if(st==='blazer'||st==='tactical'){
        box(.05,.2,.02,acc,0,.33,-.135);box(.06,.04,.025,acc,0,.44,-.135);                        // necktie + knot
        box(.05,.2,.02,0x20232b,-.08,.38,-.125,false,.3);box(.05,.2,.02,0x20232b,.08,.38,-.125,false,-.3);   // lapels
        box(.2,.03,.03,0xffffff,0,.5,-.1);
      }else{
        box(.38,.035,.3,o.collar,0,.5,-.01);box(.38,.037,.012,0xffffff,0,.5,.13);box(.012,.037,.26,0xffffff,-.18,.5,0);box(.012,.037,.26,0xffffff,.18,.5,0);   // sailor collar + stripes
        box(.07,.05,.03,acc,-.05,.42,-.14,false,.5);box(.07,.05,.03,acc,.05,.42,-.14,false,-.5);ball(.03,acc,0,.42,-.14);                               // bow
      }
      if(st==='tactical'){                                                                        // plate carrier
        box(.36,.3,.1,0x3a4a3a,0,.32,-.1);box(.22,.22,.03,0x2b3128,0,.34,-.17);box(.08,.1,.05,0x2b3128,-.11,.14,-.15);box(.08,.1,.05,0x2b3128,.11,.14,-.15);box(.26,.22,.03,0x2b3128,0,.33,.12);
      }
    }
    // ---- pleated skirt (recolour the cone view3d made) ----
    const sk=U.children.find(c=>c.geometry&&c.geometry.parameters&&c.geometry.parameters.radiusBottom===.28);
    if(sk&&sk.material&&sk.material.clone){
      if(!u.skirt0)u.skirt0=sk.material;
      swap(sk,skirtMat(o.skirt,u.skirt0));
    }
    // ---- legs: socks + shoes ----
    for(const K of[u.L.lk,u.L.rk]){
      const calf=K&&K.children&&K.children[0],shoe=K&&K.children&&K.children[1];
      if(calf&&o.socks){
        if(o.socks==='striped'){const mm=calf.material.clone();mm.map=stripeTex();mm.color.set(0xffffff);mm.needsUpdate=true;swap(calf,mm)}
        else if(SOCK[o.socks]!==undefined)swap(calf,tm(SOCK[o.socks]));
      }
      if(shoe&&o.shoes&&SHOE[o.shoes]!==undefined)swap(shoe,tm(SHOE[o.shoes]));
    }
    // ---- hair bow ----
    box(.06,.045,.03,acc,.16,.93,-.02,false,.5);box(.06,.045,.03,acc,.24,.93,-.02,false,-.5);
    // ---- headwear ----
    if(o.head==='band'){const r=new THREE.Mesh(new THREE.TorusGeometry(.225,.014,6,24),tm(acc));r.rotation.x=PI/2;r.position.set(0,.88,.02);put(r)}
    else if(o.head==='beret'){ball(.2,shade(acc,.6),.05,.95,.02,1,.42,1)}
    else if(o.head==='cap'){ball(.225,shade(acc,.6),0,.88,.02,1,.7,1);box(.22,.015,.15,shade(acc,.5),0,.86,-.21)}
    else if(o.head==='headset'){
      const arc=new THREE.Mesh(new THREE.TorusGeometry(.23,.012,6,16,PI),tm(0x20232b));arc.position.set(0,.74,0);put(arc);
      box(.05,.09,.07,0x20232b,.235,.74,0);box(.05,.09,.07,0x20232b,-.235,.74,0);box(.012,.012,.13,0x20232b,.2,.65,-.09);
    }
    // ---- glasses + mask ----
    if(o.glasses==='round'){for(const sx of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.045,.008,6,14),tm(0x20232b));r.position.set(sx*.078,.7,-.218);put(r)}box(.04,.008,.008,0x20232b,0,.7,-.218)}
    else if(o.glasses==='shades'){box(.09,.055,.012,0x0b0c10,-.078,.7,-.218);box(.09,.055,.012,0x0b0c10,.078,.7,-.218);box(.04,.01,.012,0x0b0c10,0,.705,-.218);box(.01,.01,.2,0x0b0c10,.2,.7,-.12);box(.01,.01,.2,0x0b0c10,-.2,.7,-.12)}
    else if(o.glasses==='visor'){const v=new THREE.Mesh(new THREE.BoxGeometry(.3,.07,.02),new THREE.MeshBasicMaterial({color:0x4dd2ff,transparent:true,opacity:.5}));v.position.set(0,.7,-.215);put(v);box(.31,.012,.022,0x20232b,0,.74,-.215);box(.31,.012,.022,0x20232b,0,.665,-.215)}
    if(o.mask==='half')box(.17,.075,.02,0xf5f5fa,0,.655,-.205);
    // ---- bag ----
    if(o.bag==='satchel'){box(.3,.34,.11,0x6b4a2f,0,.3,.17);box(.3,.1,.115,0x7d5a3a,0,.43,.17);box(.05,.05,.02,acc,0,.4,.23)}
    else if(o.bag==='pack'){box(.34,.4,.16,0x3a4a3a,0,.3,.19);box(.1,.14,.06,0x2b3128,-.09,.2,.29);box(.1,.14,.06,0x2b3128,.09,.2,.29);const roll=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.32,10),tm(0x4a5a3a));roll.rotation.z=PI/2;roll.position.set(0,.52,.19);put(roll)}
    else if(o.bag==='case'){box(.05,.17,.24,0x20232b,.27,.0,0);box(.052,.03,.06,0xd4a017,.27,.07,0)}
    // ---- gadgets ----
    if(o.spy)box(.03,.05,.03,0x111111,-.215,.72,.02);                                          // earpiece
    if(o.gun&&GUNC[o.gun]!==undefined&&u.L.gp&&u.L.gp.children[0])swap(u.L.gp.children[0],tm(GUNC[o.gun]));
    if(o.band&&u.L.la){const ring=new THREE.Mesh(new THREE.TorusGeometry(.065,.022,6,12),bas(0xff3b4d));ring.rotation.x=PI/2;ring.position.set(0,-.2,0);put(ring,u.L.la)}   // Umbra armband
  }
  const playerLook=()=>{
    const K=window.SKIN,w=WD.sel,jk=K?K.jk:'#2f6bff';
    return{blazer:jk,acc:K?K.ac:'#4dd2ff',collar:shade(jk,.5),skirt:w.skirt,style:w.style,band:false,bag:w.bag,spy:true,socks:w.socks,shoes:w.shoes,glasses:w.glasses,head:w.head,gun:w.gun,mask:w.mask};
  };
  const hostageLook=()=>({blazer:'#ffd84d',acc:'#ffffff',collar:'#7a6a20',skirt:'#3a3550',style:'sailor',band:false,bag:'none',spy:false});
  SCHOOL.dress=function(m){strip(m);decorate(m,playerLook())};                  // used by the wardrobe preview

  // guards: the Umbra Academy uniform, colour follows the guard type
  const pd=S.decor;
  S.decor=function(m,e){
    if(pd)pd(m,e);
    try{
      m.userData.uniEnemy=true;
      decorate(m,{blazer:e.col,acc:'#ff3b4d',collar:shade(e.col,.5),skirt:shade(e.col,.35),style:(e.boss||e.kind==='heavy')?'blazer':'sailor',band:true,bag:'none',spy:false});
    }catch(err){console.error('school decor',err)}
  };
  // the heroine and the hostage are created by view3d itself: dress them from the 3D hook
  const prev=S.hook;
  S.hook=function(dt){
    if(prev)prev.apply(this,arguments);
    try{
      for(const m of root.children){
        const u=m.userData;if(!u||!u.L||u.uniEnemy)continue;
        if(u.uni&&(u.calm||u.uniVer===SCHOOL.version))continue;
        if(u.uni)strip(m);
        decorate(m,u.calm?hostageLook():playerLook());
      }
    }catch(err){console.error('school hook',err);S.hook=prev}
  };
}

// ================= top-down view =================
function overlay2D(){
  if(SET.anime===false)return;
  const w=WD.sel;
  ctx.save();
  const one=(x,y,a,blazer,acc,isP,band)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round';
    ctx.fillStyle=shade(blazer,.5);ctx.strokeStyle='#10131a';ctx.lineWidth=1.2;                   // collar flap at the back of the neck
    ctx.beginPath();ctx.moveTo(-3,-9);ctx.lineTo(-9.5,-7);ctx.lineTo(-9.5,7);ctx.lineTo(-3,9);ctx.closePath();ctx.fill();ctx.stroke();
    if(!isP||w.style==='sailor'){ctx.strokeStyle='#ffffff';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-8.2,-6.2);ctx.lineTo(-8.2,6.2);ctx.stroke()}
    if(isP&&w.style==='tactical'){ctx.fillStyle='#3a4a3a';ctx.strokeStyle='#10131a';ctx.lineWidth=1.2;ctx.beginPath();ctx.rect(-8,-8,5,16);ctx.fill();ctx.stroke()}
    if(isP){
      ctx.fillStyle=w.bag==='pack'?'#3a4a3a':'#6b4a2f';ctx.strokeStyle='#10131a';ctx.lineWidth=1.2;
      if(w.bag==='satchel'){ctx.beginPath();ctx.rect(-15,-5.5,6,11);ctx.fill();ctx.stroke();ctx.fillStyle=acc;ctx.fillRect(-13,-1,2,2)}
      else if(w.bag==='pack'){ctx.beginPath();ctx.rect(-16,-7,8,14);ctx.fill();ctx.stroke()}
      else if(w.bag==='case'){ctx.fillStyle='#20232b';ctx.beginPath();ctx.rect(-4,11,12,4);ctx.fill();ctx.stroke()}
    }
    if(band){ctx.fillStyle='#ff3b4d';ctx.fillRect(-3,-12.6,5,3)}
    ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=1;                                            // skirt pleats
    for(let k=-2;k<=2;k++){const f=k*.5;ctx.beginPath();ctx.moveTo(-6+Math.cos(f)*3,Math.sin(f)*5);ctx.lineTo(-6+Math.cos(f)*7,Math.sin(f)*12);ctx.stroke()}
    if(isP){                                                                                      // headwear, seen from above
      ctx.strokeStyle='#10131a';ctx.lineWidth=1.2;
      if(w.head==='beret'){ctx.fillStyle=shade(acc,.6);ctx.beginPath();ctx.ellipse(2,0,7.5,6.5,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillRect(1,-1,2,2)}
      else if(w.head==='cap'){ctx.fillStyle=shade(acc,.6);ctx.beginPath();ctx.arc(1,0,7.5,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle=shade(acc,.45);ctx.fillRect(7,-4.5,6,9)}
      else if(w.head==='band'){ctx.strokeStyle=acc;ctx.lineWidth=2;ctx.beginPath();ctx.arc(1,0,7.2,-1.6,1.6);ctx.stroke()}
      else if(w.head==='headset'){ctx.strokeStyle='#20232b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(1,0,8.2,-1.5,1.5);ctx.stroke();ctx.fillStyle='#20232b';ctx.fillRect(-1,-10.5,4,3);ctx.fillRect(-1,7.5,4,3)}
    }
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
    const b=document.createElement('button');b.textContent='Knockout mode: '+(KO()?'On':'Off');
    b.onclick=()=>{SET.ko=!KO();saveSet();pauseUI()};pm.insertBefore(b,pm.lastChild);
  };
}
const go=()=>setTimeout(install,260);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
