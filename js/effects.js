// effects.js - sparks, toast text, damage numbers, kill feed

function spark(x,y,c,n){
  for(let i=0;i<n;i++){const a=Math.random()*6.283,s=60+Math.random()*170;
    PS.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.3+Math.random()*.3,c});}
}
function toast(s){msgTxt=s;msgT=2.5}


function updateEffects(dt){
  for(const d of DT)d.l-=dt;DT=DT.filter(d=>d.l>0);for(const k of KF)k.l-=dt;KF=KF.filter(k=>k.l>0);
  // particles
  for(let i=PS.length-1;i>=0;i--){const p=PS[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.l<=0)PS.splice(i,1)}
}

function drawParticles(){
  for(const p of PS){ctx.globalAlpha=Math.min(1,p.l*3);ctx.fillStyle=p.c;ctx.fillRect(p.x-1.5,p.y-1.5,3,3)}
  ctx.globalAlpha=1;
}

function drawDamageText(){
  ctx.font='bold 15px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';
  for(const d of DT){ctx.globalAlpha=Math.min(1,d.l*2);ctx.fillStyle=d.c;ctx.fillText(d.v,d.x,d.y-(.8-d.l)*30)}
  ctx.globalAlpha=1;
}
