// player.js - player movement, aiming and damage

function hurt(n){hp-=n;sfx('hurt');vib(60);DT.push({x:P.x,y:P.y-16,v:'-'+n,l:.8,c:'#ff4d5e'});P.hurt=1;shake=10;spark(P.x,P.y,'#ff4d5e',8)}

function updatePlayer(dt){
  // player input
  let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
  let my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  let ax=0,ay=0,aon=false;
  for(const s of Object.values(sticks)){
    let dx=s.x-s.ox,dy=s.y-s.oy;const l=Math.hypot(dx,dy),k=Math.min(1,l/50);
    if(l>0){dx=dx/l*k;dy=dy/l*k}
    if(s.side==='L'){if(!mx&&!my){mx=dx;my=dy}}
    else if(k>.25){ax=dx;ay=dy;aon=true}
  }
  const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
  move(P,mx*SPD*dt,my*SPD*dt,11);stepSfx(dt,ml);
  if(aon)P.a=Math.atan2(ay,ax);
  else if(usedMouse)P.a=Math.atan2(mouse.y/z+camY-P.y,mouse.x/z+camX-P.x);
  else if(ml>.1)P.a=Math.atan2(my,mx);
  tryFire(aon);
}
