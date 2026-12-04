// render.js - camera and the main draw order

function tf(c,sx,sy){c.setTransform(dpr*z,0,0,dpr*z,(-camX+sx)*dpr*z,(-camY+sy)*dpr*z)}

function draw(){
  const w=innerWidth,h=innerHeight,C=COUNTRIES[cIdx],vw=w/z,vh=h/z;
  camX=vw>=W*T?(W*T-vw)/2:Math.max(0,Math.min(W*T-vw,P.x-vw/2));
  camY=vh>=H*T?(H*T-vh)/2:Math.max(0,Math.min(H*T-vh,P.y-vh/2));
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
  drawHazards();
  drawGadgets();
  drawDamageText();
  drawVignette(w,h);
  drawHUD(w,h,C);
}
