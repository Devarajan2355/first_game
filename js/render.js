// render.js - third-person chase camera (free look 360 degrees) and the main draw order
// The view rotates around the player: whatever you aim at is always "up" on screen.
let camR=0,camCx=0,camCy=0;
function tf(c,sx,sy){
  const k=dpr*z,co=Math.cos(camR),si=Math.sin(camR);
  c.setTransform(k*co,k*si,-k*si,k*co,dpr*(camCx+sx)-k*(co*P.x-si*P.y),dpr*(camCy+sy)-k*(si*P.x+co*P.y));
}
function drawCross(w,h){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const x=camCx,y=camCy-150*z;
  ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,9,0,6.283);
  ctx.moveTo(x-17,y);ctx.lineTo(x-5,y);ctx.moveTo(x+5,y);ctx.lineTo(x+17,y);
  ctx.moveTo(x,y-17);ctx.lineTo(x,y-5);ctx.moveTo(x,y+5);ctx.lineTo(x,y+17);ctx.stroke();
}
// text in the world must be counter-rotated so it stays upright (overrides effects.js)
function drawDamageText(){
  ctx.font='bold 15px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';
  for(const d of DT){
    ctx.globalAlpha=Math.min(1,d.l*2);ctx.fillStyle=d.c;
    ctx.save();ctx.translate(d.x,d.y-(.8-d.l)*30);ctx.rotate(-camR);ctx.fillText(d.v,0,0);ctx.restore();
  }
  ctx.globalAlpha=1;
}

function draw(){
  const w=innerWidth,h=innerHeight,C=COUNTRIES[cIdx];
  camR=-Math.PI/2-P.a;camCx=w/2;camCy=h*.62;
  const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#05070a';ctx.fillRect(0,0,cv.width,cv.height);
  tf(ctx,sx,sy);
  ctx.drawImage(mapC,0,0);
  drawObjects();
  drawCharacters();
  ctx.globalCompositeOperation='lighter';
  drawBullets();drawParticles();drawMuzzleFlash();
  ctx.globalCompositeOperation='source-over';
  drawLighting(sx,sy);
  drawHazards();drawGadgets();drawMissionWorld();
  drawDamageText();
  drawVignette(w,h);
  drawHUD(w,h,C);drawMission(w,h);drawCross(w,h);
}
