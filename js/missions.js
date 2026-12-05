// missions.js - mission types. Every mission still needs the document; types add a 2nd required objective.
// 1 steal | 2 timed escape | 3 rescue | 4 sabotage | every 5th = boss
let MS={type:'steal',timer:0,gotDoc:false,H:null,CH:[],ht:0};
const MT_TITLE={steal:'STEAL THE FILES',timed:'TIMED ESCAPE',rescue:'RESCUE THE HOSTAGE',sabotage:'SABOTAGE',boss:'BOSS FIGHT'};
function roomOf(x,y){return RM.find(r=>x>=r.x0*T&&x<(r.x1+1)*T&&y>=r.y0*T&&y<(r.y1+1)*T)}
function spot(skip){
  for(let k=0;k<80;k++){
    const r=RM[rnd(0,RM.length-1)];if(skip.includes(r))continue;
    const x=rnd(r.x0,r.x1),y=rnd(r.y0,r.y1),px=(x+.5)*T,py=(y+.5)*T;
    if(grid[y*W+x]===0&&!(x===term.tx&&y===term.ty)&&Math.hypot(px-doc.x,py-doc.y)>100)return{x:px,y:py};
  }
  return null;
}
function initMission(g){
  const type=lvl%5===0?'boss':['steal','timed','rescue','sabotage'][(lvl-1)%4];
  MS={type,timer:0,gotDoc:false,H:null,CH:[],ht:0};
  const sr=roomOf(g.sx,g.sy),skip=sr?[sr]:[];
  if(type==='rescue'){const p=spot(skip)||spot([]);if(p)MS.H={x:p.x,y:p.y,a:0,hp:3,free:false}}
  if(type==='sabotage'){
    const n=2+(lvl>8?1:0);
    for(let k=0;k<14&&MS.CH.length<n;k++){const p=spot(skip);if(p&&MS.CH.every(c=>Math.hypot(c.x-p.x,c.y-p.y)>200))MS.CH.push({x:p.x,y:p.y,prog:0,done:false})}
  }
  if(type==='boss'){
    const r=roomOf(doc.x,doc.y);
    for(let k=0;r&&k<60;k++){
      const x=rnd(r.x0,r.x1),y=rnd(r.y0,r.y1),px=(x+.5)*T,py=(y+.5)*T;
      if(grid[y*W+x]===0&&Math.hypot(px-doc.x,py-doc.y)>90){
        const hp=500+lvl*30;E.push({x:px,y:py,a:0,pts:[px,py,px,py],tg:1,hp,mh:hp,st:0,lost:0,cd:1,fl:0,spd:.8,col:'#d4a017',boss:true});break;
      }
    }
  }
  pop(MT_TITLE[type],'#4dd2ff');
}
function missionReady(){
  const M=MS;
  if(M.type==='rescue')return !M.H||(M.H.free&&Math.hypot(M.H.x-exit.x,M.H.y-exit.y)<110);
  if(M.type==='sabotage')return M.CH.every(c=>c.done);
  if(M.type==='boss')return !E.some(e=>e.boss);
  return true;
}
function updateMission(dt){
  const M=MS;
  if(hasDoc&&!M.gotDoc){
    M.gotDoc=true;
    if(M.type==='timed'){const p=bfsPath(P.x,P.y,exit.x,exit.y);M.timer=Math.round((p?p.length:0)*T/SPD*1.5+10);pop('ESCAPE! '+M.timer+'s','#ff4d5e')}
  }
  if(M.timer>0){M.timer-=dt;if(M.timer<=0){M.timer=0;hp=0;pop('TIME UP','#ff4d5e')}}
  const H=M.H;
  if(H){
    if(!H.free&&Math.hypot(H.x-P.x,H.y-P.y)<28){H.free=true;sfx('good');pop('HOSTAGE FREED','#4dffb8')}
    if(H.free&&Math.hypot(H.x-P.x,H.y-P.y)>55)follow(H,P.x,P.y,SPD*.9,dt);
    for(let i=EB.length-1;i>=0;i--)if(Math.hypot(EB[i].x-H.x,EB[i].y-H.y)<12){EB.splice(i,1);sfx('hit');if(--H.hp<=0){hp=0;pop('HOSTAGE LOST','#ff4d5e')}}
  }
  for(const c of M.CH){
    if(c.done)continue;
    if(Math.hypot(c.x-P.x,c.y-P.y)<30){c.prog+=dt;if(c.prog>=1.5){c.done=true;score+=200;sfx('vault');pop('CHARGE PLANTED +200','#ffd84d')}}
    else c.prog=Math.max(0,c.prog-dt);
  }
  M.ht-=dt;
  if(hasDoc&&M.ht<=0&&Math.hypot(exit.x-P.x,exit.y-P.y)<34&&!missionReady()){
    M.ht=3;toast(M.type==='rescue'?'Bring the hostage with you':M.type==='sabotage'?'Plant all charges first':'Defeat the commander first');
  }
}
function drawMissionWorld(){
  const M=MS,pulse=.5+.5*Math.sin(t*5);
  if(M.H){
    const H=M.H;ctx.fillStyle=H.free?'#4dffb8':'#ffd84d';ctx.beginPath();ctx.arc(H.x,H.y,10,0,6.283);ctx.fill();
    ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
    if(!H.free){ctx.strokeStyle='rgba(255,216,77,'+(.3+pulse*.5)+')';ctx.beginPath();ctx.arc(H.x,H.y,22+pulse*4,0,6.283);ctx.stroke()}
  }
  for(const c of M.CH){
    ctx.fillStyle=c.done?'#2fd16a':'#ff8a3d';ctx.fillRect(c.x-10,c.y-10,20,20);ctx.fillStyle='#111';ctx.fillRect(c.x-6,c.y-2,12,4);
    ctx.lineWidth=3;
    if(!c.done&&c.prog>0){ctx.strokeStyle='#fff';ctx.beginPath();ctx.arc(c.x,c.y,18,-Math.PI/2,-Math.PI/2+6.283*c.prog/1.5);ctx.stroke()}
    else if(!c.done){ctx.strokeStyle='rgba(255,138,61,'+(.3+pulse*.5)+')';ctx.beginPath();ctx.arc(c.x,c.y,20+pulse*3,0,6.283);ctx.stroke()}
  }
}
function drawMission(w,h){
  const M=MS;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.textBaseline='top';ctx.textAlign='left';ctx.font='bold 13px system-ui,sans-serif';ctx.fillStyle='#4dd2ff';
  let s=MT_TITLE[M.type];
  if(M.type==='rescue'&&M.H)s+=M.H.free?': bring him to extraction':': walk up to him';
  if(M.type==='sabotage')s+=': charges '+M.CH.filter(c=>c.done).length+'/'+M.CH.length;
  ctx.fillText(s,10,166);
  const mk=(x,y,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(10+x/(W*T)*128,52+y/(H*T)*88,3,0,6.283);ctx.fill()};
  if(M.H)mk(M.H.x,M.H.y,'#ffd84d');
  for(const c of M.CH)if(!c.done)mk(c.x,c.y,'#ff8a3d');
  ctx.textAlign='center';
  if(M.type==='timed'&&M.gotDoc){ctx.fillStyle=M.timer<10?'#ff4d5e':'#fff';ctx.font='bold 28px system-ui,sans-serif';ctx.fillText(Math.ceil(M.timer)+'s',w/2,56)}
  const b=E.find(e=>e.boss);
  if(b){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(w/2-102,92,204,14);ctx.fillStyle='#d4a017';ctx.fillRect(w/2-100,94,200*Math.max(0,b.hp)/b.mh,10);ctx.fillStyle='#fff';ctx.font='bold 11px system-ui,sans-serif';ctx.fillText('COMMANDER',w/2,78)}
}
