// lighting.js - darkness, flashlight, vision cones, vignette

function light(x,y,r,a0,a1,al){
  dc.beginPath();
  if(a0===undefined){dc.arc(x,y,r,0,6.283)}else{dc.moveTo(x,y);dc.arc(x,y,r,a0,a1);dc.closePath()}
  const g=dc.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(0,0,0,'+(al===undefined?1:al)+')');g.addColorStop(1,'rgba(0,0,0,0)');
  dc.fillStyle=g;dc.fill();
}

function drawLighting(sx,sy){
  // darkness with flashlight
  dc.setTransform(1,0,0,1,0,0);dc.globalCompositeOperation='source-over';
  dc.fillStyle='rgba(2,4,8,.92)';dc.fillRect(0,0,dk.width,dk.height);
  tf(dc,sx,sy);dc.globalCompositeOperation='destination-out';
  light(P.x,P.y,340,P.a-.5,P.a+.5);
  light(P.x,P.y,100);
  for(const e of E)light(e.x,e.y,70);
  for(const k of PK)light(k.x,k.y,40);
  if(!hasDoc)light(doc.x,doc.y,55);
  if(!term.done)light(term.x,term.y,55);
  light(exit.x,exit.y,60);
  for(const l of SET.perf?[]:LAMPS)light(l[0],l[1],150,undefined,undefined,.5);
  if(P.fl>0)light(P.x,P.y,220);
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(dk,0,0);

  // enemy vision cones
  tf(ctx,sx,sy);
  for(const e of E){
    ctx.fillStyle=e.st?'rgba(255,60,60,.28)':'rgba(255,60,60,.12)';
    ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,SIGHT,e.a-.6,e.a+.6);ctx.closePath();ctx.fill();
  }

  ctx.globalCompositeOperation='lighter';
  for(const l of SET.perf?[]:LAMPS){const g=ctx.createRadialGradient(l[0],l[1],0,l[0],l[1],150);g.addColorStop(0,'rgba(255,190,110,.09)');g.addColorStop(1,'rgba(255,190,110,0)');ctx.fillStyle=g;ctx.fillRect(l[0]-150,l[1]-150,300,300)}
  const fg=ctx.createRadialGradient(P.x,P.y,0,P.x,P.y,330);fg.addColorStop(0,'rgba(255,240,200,.12)');fg.addColorStop(1,'rgba(255,240,200,0)');
  ctx.fillStyle=fg;ctx.beginPath();ctx.moveTo(P.x,P.y);ctx.arc(P.x,P.y,330,P.a-.5,P.a+.5);ctx.closePath();ctx.fill();
  ctx.globalCompositeOperation='source-over';
}

function drawVignette(w,h){
  // vignette + hurt flash
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.7);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  if(P.hurt>0){ctx.fillStyle='rgba(255,0,0,'+P.hurt*.3+')';ctx.fillRect(0,0,w,h)}

}
