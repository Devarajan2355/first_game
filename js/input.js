// input.js - PC: WASD move, mouse look (click to lock the mouse), left click / Space fire, arrows rotate
//            Phone: left thumb moves, drag on the right half to look 360, FIRE button (controls.js)
let fireHeld=false;const looks={};
function lookBy(r){if(P&&state==='play')P.a+=r}
function releaseAll(){for(const k in keys)keys[k]=false;mouse.down=false;fireHeld=false;for(const id in sticks)delete sticks[id];for(const id in looks)delete looks[id]}
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'){mouse.down=true;usedMouse=true;if(state==='play'&&!document.pointerLockElement){try{cv.requestPointerLock()}catch(_){}}return}
  if(e.clientX<innerWidth/2)sticks[e.pointerId]={side:'L',ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};
  else looks[e.pointerId]={x:e.clientX};
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
});
cv.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')return;
  const s=sticks[e.pointerId];if(s){s.x=e.clientX;s.y=e.clientY;return}
  const l=looks[e.pointerId];if(l){lookBy((e.clientX-l.x)*.008);l.x=e.clientX}
});
addEventListener('mousemove',e=>{if(document.pointerLockElement===cv)lookBy(e.movementX*.0028)});
const up=e=>{if(e.pointerType==='mouse')mouse.down=false;else{delete sticks[e.pointerId];delete looks[e.pointerId]}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state==='play')pause()});
