// gun.js - weapon settings, shooting, bullets

// Change these numbers to tune the gun
const GUN0={damage:50,rate:.16,speed:620,pickup:20},GUN=Object.assign({name:'Spy Pistol'},GUN0);
function resetGun(){Object.assign(GUN,GUN0)}

function tryFire(aon){
  if((mouse.down||aon||keys[' '])&&P.cd<=0&&ammo>0){
    ammo--;sfx('shot');if(!GUN.sil)makeNoise(P.x,P.y,380);P.cd=GUN.rate;P.fl=.06;shake=Math.max(shake,1.5);
    B.push({x:P.x+Math.cos(P.a)*16,y:P.y+Math.sin(P.a)*16,vx:Math.cos(P.a)*GUN.speed,vy:Math.sin(P.a)*GUN.speed});
  }
}

function updateBullets(dt){
  // player bullets
  for(let i=B.length-1;i>=0;i--){
    const b=B[i];b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(solid(Math.floor(b.x/T),Math.floor(b.y/T))){spark(b.x,b.y,'#ffd84d',4);B.splice(i,1);continue}
    for(let j=E.length-1;j>=0;j--){
      const e=E[j];
      if(Math.hypot(b.x-e.x,b.y-e.y)<14){
        e.hp-=GUN.damage;sfx('hit');DT.push({x:e.x,y:e.y-16,v:'-'+GUN.damage,l:.8,c:'#ffd84d'});e.fl=.1;e.st=1;e.lost=3;spotted=true;spark(b.x,b.y,'#ff8a8a',6);B.splice(i,1);
        if(e.hp<=0){score+=100;sfx('kill');onKill();KF.push({s:'You eliminated a guard +100',l:4});spark(e.x,e.y,'#ff4d5e',18);E.splice(j,1)}
        break;
      }
    }
  }
  // enemy bullets
  for(let i=EB.length-1;i>=0;i--){
    const b=EB[i];b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(solid(Math.floor(b.x/T),Math.floor(b.y/T))){spark(b.x,b.y,'#ff8a8a',3);EB.splice(i,1);continue}
    if(Math.hypot(b.x-P.x,b.y-P.y)<12){EB.splice(i,1);hurt(10)}
  }
}

function drawBullets(){
  ctx.lineCap='round';for(const b of B){ctx.strokeStyle='rgba(255,210,90,.35)';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(b.x-b.vx*.03,b.y-b.vy*.03);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.strokeStyle='#fff6c0';ctx.lineWidth=2.5;ctx.stroke()}
  for(const b of EB){ctx.fillStyle='rgba(255,70,70,.3)';ctx.beginPath();ctx.arc(b.x,b.y,7,0,6.283);ctx.fill();ctx.fillStyle='#ff9a9a';ctx.beginPath();ctx.arc(b.x,b.y,2.5,0,6.283);ctx.fill()}
}

function drawMuzzleFlash(){
  if(P.fl>0){ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(P.x+Math.cos(P.a)*30,P.y+Math.sin(P.a)*30,11,0,6.283);ctx.fill()}
}
