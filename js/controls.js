// controls.js - Free Fire / PUBG style touch layout: big FIRE button + only the essential buttons
const TOUCH='ontouchstart' in window||navigator.maxTouchPoints>0;
const cbox=document.createElement('div');
cbox.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;display:none;z-index:3';
function cbtn(txt,pos,size,down,upf){
  const b=document.createElement('button');
  b.style.cssText='position:absolute;pointer-events:auto;touch-action:none;min-width:0;padding:0;border-radius:50%;opacity:.85;width:'+size+'px;height:'+size+'px;font-size:'+Math.round(size*.36)+'px;'+pos;
  b.textContent=txt;
  b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}down()};
  if(upf)b.onpointerup=b.onpointercancel=()=>upf();
  cbox.appendChild(b);return b;
}
const bFire=cbtn('🔥','right:24px;bottom:24px',84,()=>{fireHeld=true},()=>{fireHeld=false});
bFire.style.background='rgba(255,70,70,.45)';bFire.style.borderColor='#ff5a5a';
cbtn('🗡','right:118px;bottom:28px',50,()=>takedown());
const bSm=cbtn('💨','right:116px;bottom:90px',48,()=>useSmoke());
const bEm=cbtn('⚡','right:34px;bottom:118px',48,()=>useEmp());
cbtn('⏸','left:50%;top:8px;margin-left:-20px',40,()=>pause());
document.body.appendChild(cbox);
setInterval(()=>{
  cbox.style.display=state==='play'&&TOUCH?'block':'none';
  bSm.textContent='💨'+GD.smoke;bEm.textContent='⚡'+GD.emp;
  if(state!=='play'){fireHeld=false;if(document.pointerLockElement)document.exitPointerLock()}
},150);
