// character.js - how soldiers (player and guards) look

function drawChar(x,y,a,body,helm,acc,isP){
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(3,5,14,11,0,0,6.283);ctx.fill();
  if(isP){ctx.strokeStyle=acc;ctx.globalAlpha=.5;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,18,0,6.283);ctx.stroke();ctx.globalAlpha=1}
  ctx.rotate(a);
  const b=Math.sin((x+y)*.3)*1.8;
  ctx.fillStyle='#111';
  ctx.beginPath();ctx.ellipse(b-2,-6,5,3.2,0,0,6.283);ctx.fill();
  ctx.beginPath();ctx.ellipse(-b-2,6,5,3.2,0,0,6.283);ctx.fill();
  ctx.fillStyle='#1c1c1c';ctx.fillRect(4,-2.5,22,5);ctx.fillStyle='#666';ctx.fillRect(21,-1.5,8,3);ctx.fillStyle='#111';ctx.fillRect(8,2,5,6);
  ctx.strokeStyle=body;ctx.lineWidth=5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(14,-2);ctx.moveTo(0,9);ctx.lineTo(9,3);ctx.stroke();
  ctx.fillStyle='#e0b48a';ctx.beginPath();ctx.arc(15,-2,2.6,0,6.283);ctx.fill();ctx.beginPath();ctx.arc(10,3,2.6,0,6.283);ctx.fill();
  ctx.fillStyle=helm;ctx.fillRect(-13,-6,7,12);
  ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(-1,0,8,13,0,0,6.283);ctx.fill();
  ctx.fillStyle=helm;ctx.beginPath();ctx.arc(1,0,8,0,6.283);ctx.fill();
  ctx.fillStyle=acc;ctx.fillRect(4,-6,3,12);
  ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.arc(-1,-3,3,0,6.283);ctx.fill();
  ctx.restore();
}


function drawCharacters(){
  // characters
  for(const e of E){
    drawChar(e.x,e.y,e.a,e.fl>0?'#ffffff':'#8a2430','#2a0d12','#ff3b4d',false);
    if(e.hp<e.mh||e.st){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(e.x-14,e.y-26,28,5);ctx.fillStyle='#ff4d5e';ctx.fillRect(e.x-13,e.y-25,26*e.hp/e.mh,3)}
  }
  drawChar(P.x,P.y,P.a,'#2f6bff','#16213f','#4dd2ff',true);

}
