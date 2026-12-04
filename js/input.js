// input.js - keyboard, mouse and touch joysticks

// ---- Input ----
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'){mouse.down=true;mouse.x=e.clientX;mouse.y=e.clientY;usedMouse=true;return}
  sticks[e.pointerId]={side:e.clientX<innerWidth/2?'L':'R',ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
});
cv.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){mouse.x=e.clientX;mouse.y=e.clientY;usedMouse=true;return}
  const s=sticks[e.pointerId];if(s){s.x=e.clientX;s.y=e.clientY}
});
const up=e=>{if(e.pointerType==='mouse')mouse.down=false;else delete sticks[e.pointerId]};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
