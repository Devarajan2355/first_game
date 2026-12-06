// skins.js - Free Fire style character screen: pick a character, change outfit / hair / eyes / accent / hair style,
// see a turning 3D preview, unlock new characters with credits. Each character has one small perk.
// Kira is the classic hero with no perk, so the default game is unchanged. The look is read by anime.js (top-down)
// and view3d.js (Free Fire 3D view) from window.SKIN.
(function(){
const ROSTER=[
 {id:'kira',name:'Kira',  cost:0,   perk:'Balanced. No special ability.',   look:{jk:'#2f6bff',hr:'#ff8fb3',eye:'#35d4ff',ac:'#4dd2ff',style:'twin'}},
 {id:'ren', name:'Ren',   cost:400, perk:'Fast: +10% move speed',           look:{jk:'#e0475b',hr:'#1b2a5c',eye:'#ffd84d',ac:'#ffd84d',style:'short'}},
 {id:'imo', name:'Dr. Imo',cost:600, perk:'Hacker: +2 hacking hints',        look:{jk:'#a855f7',hr:'#f5f5f5',eye:'#7dff7d',ac:'#4dffb8',style:'pony'}},
 {id:'mira',name:'Mira',  cost:800, perk:'Sneaky: guards see 12% less',     look:{jk:'#2fbf71',hr:'#ffd23c',eye:'#ff6b8b',ac:'#ff8fb3',style:'twin'}},
 {id:'nova',name:'Nova',  cost:1000,perk:'Tough: +25 max health',           look:{jk:'#20c4c4',hr:'#55e0c0',eye:'#c46bff',ac:'#ffffff',style:'pony'}}
];
const PAL={
 jk:['#2f6bff','#e0475b','#2fbf71','#a855f7','#f59e0b','#20c4c4'],
 hr:['#ff8fb3','#1b2a5c','#f5f5f5','#ffd23c','#55e0c0','#a0522d'],
 eye:['#35d4ff','#ff6b8b','#7dff7d','#ffd84d','#c46bff','#ffffff'],
 ac:['#4dd2ff','#ff5a4d','#ffd84d','#4dffb8','#ff8fb3','#ffffff']
};
const STYLES=[['twin','Twin tails'],['pony','Ponytail'],['short','Short']];

// ---- save (own key, credits are spent from the progression.js wallet) ----
let SAVE={char:'kira',own:['kira'],look:{}};
try{Object.assign(SAVE,JSON.parse(localStorage.getItem('sa_skin')||'{}'))}catch(e){}
if(!SAVE.own.includes('kira'))SAVE.own.push('kira');
if(!SAVE.own.includes(SAVE.char))SAVE.char='kira';
const save=()=>{try{localStorage.setItem('sa_skin',JSON.stringify(SAVE))}catch(e){}};
const shade=(h,f)=>{const n=parseInt(h.slice(1),16),r=(n>>16&255)*f|0,g=(n>>8&255)*f|0,b=(n&255)*f|0;return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)};
const cur=()=>ROSTER.find(c=>c.id===SAVE.char)||ROSTER[0];
function lookOf(c){const l=Object.assign({},c.look,SAVE.look[c.id]||{});return Object.assign(l,{sk:shade(l.jk,.45),sock:'#2a2f3d',shoe:'#f4f0e8'})}
function apply(){window.SKIN=lookOf(cur())}
apply();                                                                  // ready before the first frame

// ---- screen ----
const el=(tag,css,txt,p)=>{const e=document.createElement(tag);if(css)e.style.cssText=css;if(txt!==undefined)e.textContent=txt;if(p)p.appendChild(e);return e};
let ov,pvBox,PR,PS,PC,PM,raf=0,tm=0,sel='kira',msg='',menuBtn;
function setupPreview(){
  pvBox=el('div','width:200px;height:290px;display:flex;align-items:center;justify-content:center;border:1px solid #4dffb8;border-radius:12px;background:rgba(14,26,36,.8)');
  if(!window.SA3D||typeof THREE==='undefined'){el('p','font-size:12px;padding:8px','3D preview needs three.js',pvBox);return}
  PR=new THREE.WebGLRenderer({antialias:true,alpha:true});PR.setSize(200,290);pvBox.appendChild(PR.domElement);
  PS=new THREE.Scene();PS.add(new THREE.HemisphereLight(0xffffff,0x667799,1.15));
  const dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(2,4,3);PS.add(dl);
  PC=new THREE.PerspectiveCamera(35,200/290,.1,20);PC.position.set(0,1.1,4.4);PC.lookAt(0,.95,0);
}
function rebuildPreview(){
  if(!PR)return;if(PM)PS.remove(PM);
  const l=lookOf(ROSTER.find(c=>c.id===sel));
  PM=SA3D.human({jk:l.jk,sk:l.sk,hr:l.hr,eye:l.eye,ac:l.ac,sock:l.sock,shoe:l.shoe,style:l.style});PS.add(PM);
}
function spin(){
  if(ov.classList.contains('hide')){raf=0;return}
  raf=requestAnimationFrame(spin);
  if(PM){tm+=.016;PM.rotation.y=Math.PI+Math.sin(tm*.8)*.7;SA3D.anim(PM,0,.016,0,0,false)}
  PR.render(PS,PC);
}
function setLook(key,val){
  SAVE.look[sel]=Object.assign(SAVE.look[sel]||{},{[key]:val});
  if(SAVE.char===sel)apply();save();rebuildPreview();ui();
}
function ui(){
  ov.innerHTML='';
  el('h1','font-size:26px','CHARACTERS',ov);
  el('p',undefined,'Credits: '+SV.cr,ov);
  const row=el('div','display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:flex-start',undefined,ov);
  row.appendChild(pvBox);
  const col=el('div','display:flex;flex-direction:column;gap:8px;align-items:center',undefined,row);
  const cr=el('div','display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:330px',undefined,col);
  for(const c of ROSTER){
    const own=SAVE.own.includes(c.id),b=el('button','width:100px;min-width:0;padding:8px 2px;font-size:14px;border-color:'+(sel===c.id?'#fff':'#4dffb8'),undefined,cr);
    b.innerHTML=(SAVE.char===c.id?'\u2713 ':'')+c.name+'<small>'+(own?'':c.cost+' credits')+'</small>';
    b.onclick=()=>{sel=c.id;msg='';if(own){SAVE.char=c.id;apply();save();label()}rebuildPreview();ui()};
  }
  const c=ROSTER.find(c=>c.id===sel),own=SAVE.own.includes(sel),look=lookOf(c);
  el('p','font-size:13px;max-width:300px',c.perk,col);
  if(!own){
    const b=el('button','width:200px',undefined,col);b.innerHTML='Unlock<small>'+c.cost+' credits</small>';b.style.opacity=SV.cr>=c.cost?1:.5;
    b.onclick=()=>{
      if(SV.cr<c.cost){msg='Not enough credits';ui();return}
      SV.cr-=c.cost;SAVE.own.push(c.id);SAVE.char=c.id;apply();save();saveGame();refreshMenu();label();msg='';ui();
    };
    if(msg)el('p','font-size:13px;color:#ff4d5e',msg,col);
  }else{
    const sw=(txt,key)=>{
      el('p','margin:4px 0 0;font-size:13px',txt,col);
      const r=el('div','display:flex;gap:6px;flex-wrap:wrap;justify-content:center',undefined,col);
      for(const v of PAL[key]){const b=el('button','width:34px;height:34px;min-width:0;padding:0;border-radius:50%;background:'+v+';border:3px solid '+(look[key]===v?'#fff':'transparent'),undefined,r);b.onclick=()=>setLook(key,v)}
    };
    sw('Outfit','jk');sw('Hair','hr');sw('Eyes','eye');sw('Accent','ac');
    const r=el('div','display:flex;gap:6px;margin-top:6px',undefined,col);
    for(const s of STYLES){const b=el('button','width:96px;min-width:0;padding:8px 2px;font-size:13px;border-color:'+(look.style===s[0]?'#fff':'#4dffb8'),s[1],r);b.onclick=()=>setLook('style',s[0])}
  }
  el('button',undefined,'Done',ov).onclick=()=>ov.classList.add('hide');
  if(typeof scrollable==='function')scrollable(ov);
}
function open(){sel=SAVE.char;msg='';ov.classList.remove('hide');rebuildPreview();ui();if(PR&&!raf)spin()}
const label=()=>{if(menuBtn)menuBtn.innerHTML='Characters<small>'+cur().name+'</small>'};

// ---- perks (Kira has none): applied once at the start of a new game, after the difficulty settings ----
function perk(){
  const id=SAVE.char;
  if(id==='ren')SPD=Math.min(270,SPD*1.1);
  else if(id==='imo'&&typeof HINT!=='undefined')HINT+=2;
  else if(id==='mira')SIGHT=Math.max(160,SIGHT*.88);
  else if(id==='nova'){maxHp+=25;hp+=25}
}
function install(){
  if(install.done)return;install.done=true;
  ov=el('div',undefined,undefined,document.body);ov.id='chars';ov.className='ov hide';ov.style.zIndex=9;
  setupPreview();
  menuBtn=document.createElement('button');menuBtn.onclick=open;label();
  mArm.insertAdjacentElement('afterend',menuBtn);
  const _sl=startLevel;
  startLevel=function(){const r=_sl.apply(this,arguments);if(lvl===1)perk();return r};
}
const go=()=>setTimeout(install,80);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
