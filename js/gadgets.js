// gadgets.js - silent takedown, smoke grenade, EMP, snipers, on-screen buttons
let GD={smoke:1,emp:1},SM=[],GR=[],EMP=0,SN=[];
function resetGadgets(){GD={smoke:1,emp:1}}
function initGadgets(g){SM=[];GR=[];EMP=0;GD.smoke=Math.max(GD.smoke,1);GD.emp=Math.max(GD.emp,1);genSnipers(g)}
function smoked(x1,y1,x2,y2){return SM.some(s=>segDist(s.x,s.y,{x1,y1,x2,y2})<s.r)}

function takedown(){
  if(state!=='play')return;
  for(let i=E.length-1;i>=0;i--){
    const e=E[i];
    if(Math.hypot(e.x-P.x,e.y-P.y)<40&&Math.abs(angd(Math.atan2(P.y-e.y,P.x-e.x),e.a))>2.2){   // player is behind the guard
      score+=150;tone(300,60,.15,'triangle',.06);vib(30);onKill();
      KF.push({s:'Silent takedown +150',l:4});spark(e.x,e.y,'#ff4d5e',14);E.splice(i,1);return;
    }
  }
  toast('Sneak up behind a guard');
}
function useSmoke(){
  if(state!=='play'||GD.smoke<=0)return;
  GD.smoke--;GR.push({x:P.x,y:P.y,vx:Math.cos(P.a)*380,vy:Math.sin(P.a)*380,l:.55});sfx('pick');
}
function useEmp(){
  if(state!=='play'||GD.emp<=0)return;
  GD.emp--;EMP=8;sfx('vault');pop('EMP: CAMERAS, LASERS, SNIPERS OFF','#4dd2ff');spark(P.x,P.y,'#4dd2ff',24);
}

// ---- Snipers: long range, show a red tracking line, fire after 1.2s of aiming ----
function genSnipers(g){
  SN=[];if(lvl<3)return;
  const n=Math.min(1+((lvl-3)>>1),3);
  for(const r of shuffle(RM.slice())){
    if(SN.length>=n)break;
    if(g.sx>=r.x0*T&&g.sx<(r.x1+1)*T&&g.sy>=r.y0*T&&g.sy<(r.y1+1)*T)continue;
    const c=shuffle([[r.x0,r.y0],[r.x1,r.y0],[r.x0,r.y1],[r.x1,r.y1]]).find(p=>grid[p[1]*W+p[0]]===0&&!(p[0]===term.tx&&p[1]===term.ty)&&!CAM.some(k=>Math.hypot(k.x-(p[0]+.5)*T,k.y-(p[1]+.5)*T)<10));
    if(!c)continue;
    const x=(c[0]+.5)*T,y=(c[1]+.5)*T;
    SN.push({x,y,base:Math.atan2((r.cy+.5)*T-y,(r.cx+.5)*T-x),a:0,ph:Math.random()*6,hp:100,aim:0,cd:0,see:false,dead:false});
  }
}
function updateSnipers(dt){
  for(const s of SN){
    if(s.dead)continue;
    s.cd-=dt;
    const dx=P.x-s.x,dy=P.y-s.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
    s.see=EMP<=0&&d<430&&los(s.x,s.y,P.x,P.y)&&!smoked(s.x,s.y,P.x,P.y)&&(s.aim>0||Math.abs(angd(ang,s.a))<.5);
    if(s.see){
      s.a+=angd(ang,s.a)*Math.min(1,dt*10);
      if(s.cd<=0)s.aim+=dt;
      if(s.aim>=1.2){s.aim=0;s.cd=3;hurt(25);sfx('laser');alertAll('SNIPER SHOT!')}
    }else{
      s.aim=Math.max(0,s.aim-dt*2);
      if(s.aim<=0)s.a=s.base+.8*Math.sin(t*.6+s.ph);
    }
    for(let i=B.length-1;i>=0;i--)if(Math.hypot(B[i].x-s.x,B[i].y-s.y)<14){
      B.splice(i,1);s.hp-=GUN.damage;sfx('hit');spark(s.x,s.y,'#ffd84d',8);
      if(s.hp<=0){s.dead=true;score+=75;pop('SNIPER DOWN +75','#4dd2ff');spark(s.x,s.y,'#c4f',20)}
      break;
    }
  }
}

function updateGadgets(dt){
  EMP=Math.max(0,EMP-dt);
  for(let i=GR.length-1;i>=0;i--){
    const g=GR[i];g.l-=dt;const nx=g.x+g.vx*dt,ny=g.y+g.vy*dt;
    if(g.l<=0||solid(Math.floor(nx/T),Math.floor(ny/T))){SM.push({x:g.x,y:g.y,r:75,l:8});sfx('hit');GR.splice(i,1)}
    else{g.x=nx;g.y=ny}
  }
  for(let i=SM.length-1;i>=0;i--){SM[i].l-=dt;if(SM[i].l<=0)SM.splice(i,1)}
  updateSnipers(dt);
}

// drawn after the darkness layer, in world coordinates
function drawGadgets(){
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  for(const e of E)if(e.st||e.sr>0){ctx.font='bold 20px system-ui,sans-serif';ctx.fillStyle=e.st?'#ff4d5e':'#ffd84d';ctx.fillText(e.st?'!':'?',e.x,e.y-32)}
  for(const s of SN){
    if(s.dead){ctx.fillStyle='#333';ctx.fillRect(s.x-5,s.y-5,10,10);continue}
    if(EMP<=0){
      ctx.fillStyle='rgba(190,90,255,.10)';ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.arc(s.x,s.y,430,s.a-.5,s.a+.5);ctx.closePath();ctx.fill();
      if(s.see){ctx.strokeStyle=(s.aim>.9&&Math.floor(t*14)%2)?'#fff':'rgba(255,40,40,'+(.4+s.aim*.5)+')';ctx.lineWidth=1+s.aim*3;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(P.x,P.y);ctx.stroke()}
    }
    ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);ctx.fillStyle=EMP>0?'#446':'#657';ctx.fillRect(-7,-6,16,12);ctx.fillStyle='#c4f';ctx.fillRect(9,-2,12,4);ctx.restore();
  }
  ctx.fillStyle='#ccc';for(const g of GR){ctx.beginPath();ctx.arc(g.x,g.y,4,0,6.283);ctx.fill()}
  for(const s of SM){
    ctx.fillStyle='rgba(185,195,205,'+.24*Math.min(1,s.l/2)+')';
    for(let k=0;k<5;k++){ctx.beginPath();ctx.arc(s.x+Math.cos(k*1.26+t*.4)*s.r*.4,s.y+Math.sin(k*1.26+t*.4)*s.r*.4,s.r*.6,0,6.283);ctx.fill()}
  }
}

// ---- keys + on-screen buttons (bottom centre, works on phone) ----
addEventListener('keydown',e=>{
  if(e.repeat)return;const k=e.key.toLowerCase();
  if(k==='e')takedown();else if(k==='q')useSmoke();else if(k==='f')useEmp();
});
const gbar=document.createElement('div');
gbar.style.cssText='position:fixed;left:50%;bottom:52px;transform:translateX(-50%);display:none;gap:8px;z-index:3';
function mkBtn(f){const b=document.createElement('button');b.style.cssText='width:56px;min-width:0;height:44px;padding:0;font-size:15px;opacity:.85';b.onpointerdown=e=>{e.preventDefault();f()};gbar.appendChild(b);return b}
const bT=mkBtn(()=>takedown()),bS=mkBtn(()=>useSmoke()),bE=mkBtn(()=>useEmp()),bP=mkBtn(()=>pause());
bT.textContent='🗡';bP.textContent='⏸';
document.body.appendChild(gbar);
setInterval(()=>{gbar.style.display=state==='play'?'flex':'none';bS.textContent='💨 '+GD.smoke;bE.textContent='⚡ '+GD.emp},150);
