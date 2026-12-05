// hud.js - health bar, ammo, minimap, kill feed, touch controls

function drawHUD(w,h,C){
  // touch sticks
  for(const s of Object.values(sticks)){
    const dx=s.x-s.ox,dy=s.y-s.oy,l=Math.hypot(dx,dy),k=l>50?50/l:1;
    ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.ox,s.oy,50,0,6.283);ctx.stroke();
    ctx.fillStyle=s.side==='L'?'rgba(77,255,184,.5)':'rgba(255,100,100,.5)';
    ctx.beginPath();ctx.arc(s.ox+dx*k,s.oy+dy*k,20,0,6.283);ctx.fill();
  }

  // HUD
  ctx.textBaseline='top';
  ctx.fillStyle='rgba(0,0,0,.55)';rr(10,10,170,34,10);
  ctx.fillStyle='#1b2a36';rr(16,28,158,10,5);
  const g2=ctx.createLinearGradient(16,0,174,0);g2.addColorStop(0,hp>35?'#4dffb8':'#ff4d5e');g2.addColorStop(1,hp>35?'#2fd16a':'#ff9a4d');
  ctx.fillStyle=g2;rr(16,28,158*hp/maxHp,10,5);
  ctx.font='bold 13px system-ui,sans-serif';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText('HP '+hp+'/'+maxHp,18,13);
  ctx.textAlign='right';ctx.fillStyle='#ffd84d';ctx.fillText('AMMO '+ammo,172,13);
  // minimap
  ctx.fillStyle='rgba(0,0,0,.6)';rr(8,50,132,92,8);
  ctx.globalAlpha=.9;ctx.drawImage(mapC,10,52,128,88);ctx.globalAlpha=1;
  const mk=(x,y,c,r)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(10+x/(W*T)*128,52+y/(H*T)*88,r,0,6.283);ctx.fill()};
  if(!hasDoc)mk(doc.x,doc.y,'#ffd84d',3);
  if(!term.done)mk(term.x,term.y,'#4dd2ff',3);
  mk(exit.x,exit.y,'#4dffb8',3);
  for(const e of E)if(e.st||Math.hypot(e.x-P.x,e.y-P.y)<260)mk(e.x,e.y,'#ff3b4d',2.5);
  mk(P.x,P.y,'#4dd2ff',3.5);
  // score + kill feed
  ctx.textAlign='right';ctx.fillStyle='#fff';ctx.font='bold 14px system-ui,sans-serif';
  ctx.fillText('Score '+score,w-12,12);ctx.fillText(C.name+', mission '+lvl,w-12,28);
  ctx.font='13px system-ui,sans-serif';
  KF.forEach((k,i)=>{ctx.globalAlpha=Math.min(1,k.l);ctx.fillStyle='#ffd84d';ctx.fillText(k.s,w-12,52+i*18)});
  ctx.globalAlpha=1;
  // objective
  const al=update.alert;
  ctx.textAlign='left';ctx.font='bold 13px system-ui,sans-serif';ctx.fillStyle=al?'#ff4d5e':'#ffd84d';
  ctx.fillText(al?'ALERT! You were spotted':(hasDoc?'Reach the green extraction zone':(term.done?'Vault open! Grab the documents':'Find the terminal and hack the vault')),10,148);
  if(msgT>0){ctx.globalAlpha=Math.min(1,msgT);ctx.fillStyle='#fff';ctx.font='bold 18px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText(msgTxt,w/2,h*.3);ctx.globalAlpha=1}
  ctx.textAlign='center';
  for(const p of POP){const k=1-p.l/p.m;ctx.globalAlpha=Math.min(1,p.l*2.5);ctx.fillStyle=p.c;ctx.font='bold '+(20+Math.max(0,.25-k)*60)+'px system-ui,sans-serif';ctx.fillText(p.s,w/2,h*.38-k*30)}
  ctx.globalAlpha=1;
  // touch control hints
  if('ontouchstart' in window){
    const hasL=Object.values(sticks).some(s=>s.side==='L'),hasR=Object.values(sticks).some(s=>s.side==='R');
    ctx.globalAlpha=.4;ctx.strokeStyle='#fff';ctx.lineWidth=3;
    if(!hasL){ctx.beginPath();ctx.arc(90,h-90,44,0,6.283);ctx.stroke()}
    if(false){ctx.fillStyle='rgba(255,80,80,.6)';ctx.beginPath();ctx.arc(w-90,h-90,38,0,6.283);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(w-90,h-110);ctx.lineTo(w-90,h-70);ctx.moveTo(w-110,h-90);ctx.lineTo(w-70,h-90);ctx.stroke()}
    ctx.globalAlpha=1;
  }
}
