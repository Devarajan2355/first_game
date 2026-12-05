// player.js - third-person movement (relative to the camera), damage
function hurt(n){n=Math.max(1,Math.round(n*DIFF.dmg));hp-=n;sfx('hurt');vib(60);DT.push({x:P.x,y:P.y-16,v:'-'+n,l:.8,c:'#ff4d5e'});P.hurt=1;shake=10;spark(P.x,P.y,'#ff4d5e',8)}

function updatePlayer(dt){
  let mx=(keys.d?1:0)-(keys.a?1:0),my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  for(const s of Object.values(sticks)){
    let dx=s.x-s.ox,dy=s.y-s.oy;const l=Math.hypot(dx,dy),k=Math.min(1,l/50);
    if(l>0){dx=dx/l*k;dy=dy/l*k}
    if(!mx&&!my){mx=dx;my=dy}
  }
  if(keys.arrowleft)P.a-=2.6*dt;
  if(keys.arrowright)P.a+=2.6*dt;
  const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
  // stick up = forward = the way the camera looks
  const r=-Math.PI/2-P.a,co=Math.cos(r),si=Math.sin(r);
  move(P,(mx*co+my*si)*SPD*dt,(-mx*si+my*co)*SPD*dt,11);stepSfx(dt,ml);
  tryFire(fireHeld);
}
