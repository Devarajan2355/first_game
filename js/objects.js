// objects.js - documents, extraction zone, pickups, mission result

function updatePickups(){
  // pickups
  for(let i=PK.length-1;i>=0;i--){
    const k=PK[i];
    if(Math.hypot(k.x-P.x,k.y-P.y)<20){
      if(k.t==='a'){ammo+=GUN.pickup;toast('+'+GUN.pickup+' ammo')}else{hp=Math.min(maxHp,hp+35);toast('+35 health')}
      sfx('pick');PK.splice(i,1);
    }
  }
}

function checkMission(){
  const C=COUNTRIES[cIdx];
  // objective
  if(!hasDoc&&Math.hypot(doc.x-P.x,doc.y-P.y)<26){hasDoc=true;score+=500;sfx('good');toast('Documents secured! Return to extraction.')}
  if(hasDoc&&missionReady()&&Math.hypot(exit.x-P.x,exit.y-P.y)<34){
    const bonus=1000+(spotted?0:500);score+=bonus;
    if(score>best){best=score;try{localStorage.setItem('sa_best',best)}catch(e){}}
    sfx('win');showMsg('MISSION COMPLETE','Bonus +'+bonus+(spotted?'':' (stealth!)')+'  |  Score '+score+'\nIntel: '+C.fact+'\n\nChoose an upgrade:','Next mission',()=>{lvl++;startLevel();state='play';$('msg').classList.add('hide')},pickUpgrades());
  }
  if(hp<=0){
    hp=0;if(score>best){best=score;try{localStorage.setItem('sa_best',best)}catch(e){}}
    sfx('lose');showMsg('MISSION FAILED','Score '+score+'  |  Best '+best,'Retry',()=>newGame(cIdx));
  }
}

function drawObjects(){
  drawTerminal();
  // extraction zone
  const pulse=.5+.5*Math.sin(t*4);
  ctx.strokeStyle=hasDoc?'#4dffb8':'#2a4a40';ctx.lineWidth=3;ctx.globalAlpha=hasDoc?.5+pulse*.5:.6;
  ctx.beginPath();ctx.arc(exit.x,exit.y,30+pulse*4,0,6.283);ctx.stroke();ctx.globalAlpha=1;

  // document
  if(!hasDoc){
    ctx.save();ctx.shadowColor='#ffd84d';ctx.shadowBlur=14+pulse*10;ctx.fillStyle='#ffd84d';
    const s=14+pulse*4;ctx.fillRect(doc.x-s/2,doc.y-s/2,s,s);ctx.restore();
    ctx.fillStyle='#5a4a10';ctx.fillRect(doc.x-4,doc.y-3,8,2);ctx.fillRect(doc.x-4,doc.y+1,8,2);
  }
  // pickups
  for(const k of PK){
    ctx.fillStyle=k.t==='a'?'#4da6ff':'#4dff7a';ctx.fillRect(k.x-8,k.y-8,16,16);
    ctx.fillStyle='#05070a';ctx.fillRect(k.x-5,k.y-1.5,10,3);if(k.t==='h')ctx.fillRect(k.x-1.5,k.y-5,3,10);
  }
}
