// skills.js - active skills (R dash, C decoy, V focus, G frag), passives, sneak (hold Shift), skill-tree menu.
// Skills are bought with the same credits as weapons/characters (Main menu -> Skills) and saved in localStorage 'sa_skills'.
// Phone: extra round buttons appear above the fire button. Hold the stick only half-way to walk quietly.
(function(){
if(!window.SA){console.warn('skills.js needs core2.js');return}
const TAU=6.283,FOC=.35;                                   // FOC = how slow the world runs during Focus Time

// id, name, key, icon, base cost, description
const SD=[
 ['dash', 'Shadow Dash',   'R','\uD83C\uDFC3',150,'Burst forward and take no damage for a moment. Upgrades: farther, faster recharge, longer safety.'],
 ['decoy','Hologram Decoy','C','\uD83D\uDC64',250,'Leave a hologram that makes noise and pulls guards away from you.'],
 ['focus','Focus Time',    'V','\u231B',350,'Slow time for everyone but you. Upgrades: longer and recharges faster.'],
 ['frag', 'Frag Grenades', 'G','\uD83D\uDCA3',200,'Throw an explosive. Upgrades: more grenades, bigger blast.'],
 ['regen','Nano Repair',   '','\u2795',300,'Slowly heal when nobody is hurting you.'],
 ['scav', 'Scavenger',     '','\uD83C\uDF92',200,'Pickups give more ammo and health.'],
 ['feet', 'Light Feet',    '','\uD83D\uDC63',250,'Your footsteps are quieter, so guards hear you less.'],
 ['wind', 'Second Wind',   '','\u2764',500,'Once per mission, survive a deadly hit with some health back.']
];
// values by skill level 0..3
const TB={
 dashCd:[9,7,5.5,4.2],dashDist:[0,125,155,185],dashInv:[0,.28,.4,.5],
 decoyDur:[0,5,7,9],decoyCd:[0,22,19,16],
 focusDur:[0,3,4.5,6],focusCd:[0,26,21,16],
 fragN:[0,2,3,4],fragR:[0,80,92,105],fragD:[0,120,160,200],
 regen:[0,1.2,2.2,3.5],regenCap:[0,.35,.55,.8],
 scav:[0,.4,.8,1.2],heal:[0,.15,.3,.45],
 feet:[1,.7,.45,.2],wind:[0,.3,.5,.7]
};
const DEF={dash:1,decoy:0,focus:0,frag:0,regen:0,scav:0,feet:0,wind:0};
let SV2={lv:Object.assign({},DEF)};
try{const s=JSON.parse(localStorage.getItem('sa_skills')||'{}');if(s.lv)Object.assign(SV2.lv,s.lv)}catch(e){}
const save2=()=>{try{localStorage.setItem('sa_skills',JSON.stringify(SV2))}catch(e){}};
const LV=id=>Math.max(0,Math.min(3,SV2.lv[id]|0));

// ---- run-time state (reset on every new game) ----
const SK=window.SK={
  cd:{dash:0,decoy:0,focus:0,frag:0},fragN:0,dash:0,dv:{x:0,y:0},inv:0,focus:0,decoy:null,wind:true,
  regenT:0,rg:0,lastHp:100,cdm:1,invB:0,regB:0,decoyB:0,mx:0,my:0,px:0,py:0
};
SK.reset=function(){
  Object.assign(SK,{cd:{dash:0,decoy:0,focus:0,frag:0},fragN:0,dash:0,inv:0,focus:0,decoy:null,wind:true,regenT:0,rg:0,cdm:1,invB:0,regB:0,decoyB:0});
};
SK.lv=LV;
SK.feetMult=()=>TB.feet[LV('feet')];
SK.max=id=>({dash:TB.dashCd[LV('dash')],decoy:TB.decoyCd[LV('decoy')],focus:TB.focusCd[LV('focus')],frag:.8}[id]||1)*(id==='frag'?1:SK.cdm);
SA.on('newgame',()=>SK.reset());
SA.on('level',()=>{
  SK.fragN=Math.max(SK.fragN,TB.fragN[LV('frag')]);
  SK.cd={dash:0,decoy:0,focus:0,frag:0};SK.dash=0;SK.focus=0;SK.decoy=null;SK.inv=0;SK.wind=true;SK.regenT=0;SK.rg=0;SK.lastHp=hp;
  SK.px=P.x;SK.py=P.y;
});
// extra perks for the new characters (called from skins.js when a new game starts)
SA.perk=function(id){
  if(id==='sora')SK.cdm*=.7;
  else if(id==='jett'){GUN.damage=Math.min(150,Math.round(GUN.damage*1.15));ammo+=10}
  else if(id==='echo'){SK.decoyB=3;GD.smoke+=1}
  else if(id==='aegis'){SK.invB+=.2;maxHp+=15;hp+=15}
};

// ---- using skills ----
const ready=id=>state==='play'&&LV(id)>0&&SK.cd[id]<=0;
function useDash(){
  if(!ready('dash')||SK.dash>0)return;
  const lv=LV('dash');let dx=SK.mx,dy=SK.my;const l=Math.hypot(dx,dy);
  if(l<.5){dx=Math.cos(P.a);dy=Math.sin(P.a)}else{dx/=l;dy/=l}
  const dur=.16;SK.dash=dur;SK.dv={x:dx*TB.dashDist[lv]/dur,y:dy*TB.dashDist[lv]/dur};
  SK.inv=TB.dashInv[lv]+SK.invB;SK.cd.dash=SK.max('dash');
  try{noise(.25,.14,1400);tone(300,900,.2,'sine',.08)}catch(e){}
  vib(20);spark(P.x,P.y,'#4dd2ff',10);SA.stat.used.dash=1;
}
function useDecoy(){
  if(!ready('decoy')||SK.decoy)return;
  const lv=LV('decoy');let x=P.x+Math.cos(P.a)*34,y=P.y+Math.sin(P.a)*34;
  if(blocked(x,y,8)){x=P.x;y=P.y}
  SK.decoy={x,y,a:P.a,l:TB.decoyDur[lv]+SK.decoyB,n:0};SK.cd.decoy=SK.max('decoy');
  SA.stat.used.decoy=1;sfx('pick');pop('DECOY DEPLOYED','#4dd2ff');spark(x,y,'#4dd2ff',16);
}
function useFocus(){
  if(!ready('focus')||SK.focus>0)return;
  const lv=LV('focus');SK.focus=TB.focusDur[lv];SK.cd.focus=SK.max('focus');
  SA.stat.used.focus=1;try{tone(700,120,.5,'sine',.1)}catch(e){}pop('FOCUS','#4dd2ff');
}
function useFrag(){
  if(state!=='play'||SK.fragN<=0||SK.cd.frag>0)return;
  const lv=Math.max(1,LV('frag'));SK.fragN--;SK.cd.frag=SK.max('frag');
  SA.stat.used.frag=1;SA.throw(P.x,P.y,P.x+Math.cos(P.a)*280,P.y+Math.sin(P.a)*280,'p',{r:TB.fragR[lv],dmg:TB.fragD[lv]});
  try{tone(260,520,.1,'triangle',.08)}catch(e){}
}
window.SKUSE={dash:useDash,decoy:useDecoy,focus:useFocus,frag:useFrag};

// ---- per-frame logic ----
SA.on('tick',dt=>{
  const real=SK.focus>0?dt/FOC:dt;                       // cooldowns run in real time, even during Focus
  for(const k in SK.cd)if(SK.cd[k]>0)SK.cd[k]=Math.max(0,SK.cd[k]-real);
  SK.inv=Math.max(0,SK.inv-real);
  const mvx=P.x-SK.px,mvy=P.y-SK.py;SK.px=P.x;SK.py=P.y;
  if(Math.hypot(mvx,mvy)>.5&&!(SK.dash>0)){SK.mx=mvx;SK.my=mvy}
  if(SK.focus>0){SK.focus-=real;slowT=Math.max(slowT,.06);if(SK.focus<=0)SK.focus=0}
  const D=SK.decoy;
  if(D){
    D.l-=real;D.n-=real;
    if(D.n<=0){D.n=.65;makeNoise(D.x,D.y,380);SA.puff(D.x,D.y,.1,'#4dd2ff',46,.7,{grow:70})}
    for(const e of E)if(!e.st&&!e.tut&&Math.hypot(e.x-D.x,e.y-D.y)<30)D.l=Math.min(D.l,.25);   // a guard walked into it
    if(D.l<=0){spark(D.x,D.y,'#4dd2ff',18);SK.decoy=null}
  }
  // regeneration (skill + upgrade), only whole hit points so the HUD stays clean
  if(hp<SK.lastHp)SK.regenT=0;
  SK.regenT+=real;
  const rate=TB.regen[LV('regen')]+SK.regB;
  if(rate>0&&SK.regenT>5&&hp>0){
    const cap=Math.floor(maxHp*TB.regenCap[Math.max(1,LV('regen'))]);
    if(hp<cap){SK.rg+=rate*real;const n=Math.floor(SK.rg);if(n>0){hp=Math.min(cap,hp+n);SK.rg-=n}}
  }
  SK.lastHp=hp;
});

// ---- wrappers: movement (sneak, dash, focus), damage, second wind, pickups ----
function install(){
  if(install.done)return;install.done=true;
  const _up=updatePlayer;
  updatePlayer=function(dt){
    const fo=SK.focus>0,dtp=fo?dt/FOC:dt,sp=SPD;
    if(fo)P.cd-=dtp-dt;                                   // you keep your normal fire rate while time is slowed
    if(SK.dash>0)SPD=0;else if(keys.shift)SPD=sp*.45;     // Shift = sneak
    try{_up.call(this,dtp)}finally{SPD=sp}
    if(SK.dash>0){
      const s=Math.min(dtp,SK.dash);move(P,SK.dv.x*s,SK.dv.y*s,11);SK.dash-=dtp;
      SA.puff(P.x,P.y,.9,'#4dd2ff',38,.35,{grow:-60});
      if(SK.dash<=0){SK.dash=0;spark(P.x,P.y,'#4dd2ff',8)}
    }
  };
  const _h=hurt;
  hurt=function(n){if(SK.inv>0)return;SK.regenT=0;return _h.apply(this,arguments)};
  const _cm=checkMission;
  checkMission=function(){
    if(hp<=0&&SK.wind&&LV('wind')>0&&state==='play'&&!(MS.type==='timed'&&MS.gotDoc&&MS.timer<=0)&&!(MS.H&&MS.H.hp<=0)){
      SK.wind=false;hp=Math.max(1,Math.round(maxHp*TB.wind[LV('wind')]));SK.inv=2.2;
      pop('SECOND WIND','#ff8fb3');sfx('good');spark(P.x,P.y,'#ff8fb3',30);
    }
    return _cm.apply(this,arguments);
  };
  const _pk=updatePickups;
  updatePickups=function(){
    const before=PK.slice();_pk.apply(this,arguments);
    if(PK.length<before.length)for(const k of before)if(!PK.includes(k)){
      if(k.t==='a'){const b=Math.round(GUN.pickup*TB.scav[LV('scav')]);if(b>0)ammo+=b}
      else{const b=Math.round(maxHp*TB.heal[LV('scav')]);if(b>0)hp=Math.min(maxHp,hp+b)}
    }
  };

  // new upgrade cards after each mission
  UPG.push(
   ['Overcharge: skill cooldowns -20%',()=>{SK.cdm=Math.max(.4,SK.cdm*.8)},()=>SK.cdm>.45],
   ['Frag pack: +2 frag grenades',()=>{SK.fragN+=2}],
   ['Kinetic armor: dash keeps you safe longer',()=>{SK.invB+=.15},()=>SK.invB<.45],
   ['Nano swarm: heal faster out of combat',()=>{SK.regB+=1},()=>SK.regB<3]
  );

  addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(k==='r')useDash();else if(k==='c')useDecoy();else if(k==='v')useFocus();else if(k==='g')useFrag();
  });

  // phone buttons (controls.js owns the container and shows/hides it)
  const tb=[];
  if(typeof cbtn==='function'&&typeof cbox!=='undefined'){
    tb.push(['dash',cbtn('\uD83C\uDFC3','right:22px;bottom:176px',46,()=>useDash())]);
    tb.push(['decoy',cbtn('\uD83D\uDC64','right:88px;bottom:148px',46,()=>useDecoy())]);
    tb.push(['focus',cbtn('\u231B','right:150px;bottom:132px',46,()=>useFocus())]);
    tb.push(['frag',cbtn('\uD83D\uDCA3','right:172px;bottom:76px',46,()=>useFrag())]);
    setInterval(()=>{
      for(const [id,b] of tb){
        const own=id==='frag'?(SK.fragN>0):LV(id)>0,m=SK.max(id),c=SK.cd[id];
        b.style.display=own||id==='frag'&&LV('frag')>0?'':'none';
        b.style.background=c>0?'conic-gradient(rgba(0,0,0,.72) '+Math.round(360*c/m)+'deg,rgba(20,60,80,.75) 0)':'rgba(20,60,80,.75)';
        if(id==='frag')b.textContent='\uD83D\uDCA3'+SK.fragN;
      }
    },100);
  }

  // main-menu button + skill-tree overlay
  const el=(tag,css,txt,p)=>{const x=document.createElement(tag);if(css)x.style.cssText=css;if(txt!==undefined)x.textContent=txt;if(p)p.appendChild(x);return x};
  const ov=el('div',undefined,undefined,document.body);ov.id='skills';ov.className='ov hide';ov.style.zIndex=9;
  function ui(msg){
    ov.innerHTML='';
    el('h1','font-size:26px','SKILLS',ov);
    el('p',undefined,'Credits: '+SV.cr,ov);
    for(const d of SD){
      const id=d[0],lv=LV(id),cost=d[4]*(lv+1),b=el('button',undefined,undefined,ov);
      b.innerHTML=d[3]+' <span>'+d[1]+'</span>  <span>Lv '+lv+'/3</span><small>'+d[5]+'  |  '+(lv>=3?'MAX':cost+' credits')+'</small>';
      b.style.opacity=lv>=3||SV.cr>=cost?1:.45;
      b.onclick=()=>{
        if(lv>=3)return;
        if(SV.cr<cost){ui('Not enough credits');return}
        SV.cr-=cost;SV2.lv[id]=lv+1;save2();saveGame();refreshMenu();ui();
      };
    }
    if(msg)el('p','color:#ff4d5e',msg,ov);
    el('p','font-size:12px','R dash  |  C decoy  |  V focus  |  G frag  |  Shift sneak',ov);
    el('button',undefined,'Back',ov).onclick=()=>ov.classList.add('hide');
    if(typeof scrollable==='function')scrollable(ov);
  }
  const mb=document.createElement('button');
  mb.innerHTML='Skills<small>Upgrade your abilities</small>';
  mb.onclick=()=>{ui();ov.classList.remove('hide')};
  const anchor=(typeof mArm!=='undefined'&&mArm)?(mArm.nextElementSibling||mArm):null;
  if(anchor)anchor.insertAdjacentElement('afterend',mb);else $('list').insertAdjacentElement('afterend',mb);

  // pause menu help line
  const _pu=pauseUI;
  pauseUI=function(){
    _pu();
    const p=pm.querySelector('p');
    if(p)p.textContent='E takedown  |  Q smoke  |  F EMP  |  R dash  |  C decoy  |  V focus  |  G frag  |  Shift sneak  |  Esc pause';
  };

  // HUD: skill bar (PC) + focus tint
  const _dm=drawMission;
  drawMission=function(w,h){_dm.apply(this,arguments);try{drawBar(w,h)}catch(err){}};
}
function drawBar(w,h){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(SK.focus>0){
    ctx.fillStyle='rgba(60,120,255,.10)';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#4dd2ff';ctx.fillRect(w/2-60,h-14,120*Math.min(1,SK.focus/TB.focusDur[Math.max(1,LV('focus'))]),4);
  }
  if(typeof TOUCH!=='undefined'&&TOUCH)return;           // phones use the round buttons instead
  const items=[['dash','R','\uD83C\uDFC3'],['decoy','C','\uD83D\uDC64'],['focus','V','\u231B'],['frag','G','\uD83D\uDCA3']];
  const s=42,gap=8,x0=w/2-(items.length*(s+gap)-gap)/2,y=h-98;
  items.forEach((it,i)=>{
    const id=it[0],x=x0+i*(s+gap),own=id==='frag'?(SK.fragN>0||LV('frag')>0):LV(id)>0,c=SK.cd[id],m=SK.max(id);
    ctx.globalAlpha=own?1:.3;
    ctx.fillStyle='rgba(8,16,24,.75)';rr(x,y,s,s,9);
    ctx.strokeStyle=own&&c<=0?'#4dffb8':'rgba(255,255,255,.3)';ctx.lineWidth=2;ctx.beginPath();ctx.rect(x+1,y+1,s-2,s-2);ctx.stroke();
    ctx.font='20px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(it[2],x+s/2,y+s/2-2);
    if(own&&c>0){
      ctx.fillStyle='rgba(0,0,0,.6)';ctx.beginPath();ctx.moveTo(x+s/2,y+s/2);ctx.arc(x+s/2,y+s/2,s*.72,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,c/m),false);ctx.closePath();
      ctx.save();ctx.beginPath();ctx.rect(x,y,s,s);ctx.clip();ctx.fill();ctx.restore();
    }
    ctx.font='bold 11px system-ui,sans-serif';ctx.textBaseline='top';ctx.fillStyle='#ffd84d';ctx.textAlign='left';ctx.fillText(it[1],x+4,y+3);
    if(id==='frag'){ctx.textAlign='right';ctx.fillStyle='#fff';ctx.fillText(String(SK.fragN),x+s-4,y+s-14)}
    ctx.globalAlpha=1;
  });
}
const go=()=>setTimeout(install,155);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
