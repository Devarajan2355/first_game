// core2.js - shared systems for the "v2" upgrade (loaded after view3d.js).
// Event bus, glow/smoke particles, blood + scorch decals, corpses, thrown grenades and explosions.
// It only WRAPS existing functions (update, startLevel, newGame): no game rule is changed here.
// Events: 'newgame', 'level' (a mission was built), 'tick'(dt) (every playing frame), 'kill'(info), 'hit'(enemy,damage)
(function(){
if(window.SA)return;
const TAU=6.283;
const SA=window.SA={ev:{},fx:[],dec:[],bodies:[],bombs:[],booms:[],snap:new Map(),hit:0,hitK:false,tt:0,lastBlast:null,warned:0,stat:{loud:0,blasts:0,used:{}}};
SA.on=(n,f)=>{(SA.ev[n]=SA.ev[n]||[]).push(f)};
SA.emit=(n,a,b)=>{for(const f of SA.ev[n]||[]){try{f(a,b)}catch(err){console.error('SA '+n,err)}}};
SA.rr=(a,b)=>a+Math.random()*(b-a);                       // random float (never used while a level is generated)
SA.h=(a,b,c)=>((Math.imul(a+7,73856093)^Math.imul(b+13,19349663)^Math.imul(c+5,83492791))>>>0)%1000/1000;   // stable "random" so the daily mission stays identical for everyone

// ---- glow / smoke / shell particles (drawn by gfx.js in both 2D and 3D) ----
// x,y in game pixels, z = height in 3D units (1 unit = 20px), s = size in px
SA.puff=function(x,y,z,c,s,l,o){
  if(SA.fx.length>240)SA.fx.shift();
  const p=Object.assign({x,y,z,vx:0,vy:0,vz:0,g:0,d:0,grow:0,l,m:l,s,c,add:true,k:'glow'},o||{});
  SA.fx.push(p);return p;
};
function updFx(dt){
  for(let i=SA.fx.length-1;i>=0;i--){
    const p=SA.fx[i];p.l-=dt;if(p.l<=0){SA.fx.splice(i,1);continue}
    const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
    if(solid(Math.floor(nx/T),Math.floor(ny/T))){p.vx=p.vy=0}else{p.x=nx;p.y=ny}
    p.z+=p.vz*dt;p.vz-=p.g*dt;
    if(p.g&&p.z<.05){p.z=.05;p.vz*=-.35;p.vx*=.5;p.vy*=.5}
    if(p.d){const k=Math.max(0,1-p.d*dt);p.vx*=k;p.vy*=k}
    p.s=Math.max(1,p.s+p.grow*dt);
  }
}

// ---- floor decals: 'blood' and 'scorch' ----
SA.decal=function(x,y,k,r,c,rot){
  if(SA.dec.length>70)SA.dec.shift();
  SA.dec.push({x,y,k,r,c,rot:rot===undefined?Math.random()*TAU:rot});
};

// ---- helpers other modules use to hurt / kill guards ----
SA.hurtE=function(e,d,alert,col){
  e.hp-=d;e.fl=.1;DT.push({x:e.x,y:e.y-16,v:'-'+Math.round(d),l:.8,c:col||'#ffd84d'});
  if(alert){e.st=1;e.lost=4;if(e.lx==null){e.lx=P.x;e.ly=P.y}spotted=true}
};
SA.killE=function(e,pts,label){
  const i=E.indexOf(e);if(i<0)return;
  score+=pts;sfx('kill');onKill();KF.push({s:label,l:4});spark(e.x,e.y,'#ff4d5e',18);E.splice(i,1);
};

// ---- thrown grenades ----
// src 'p' = the player's frag, 'e' = a grenadier guard (shows a red danger circle, hurts the player)
SA.throw=function(x,y,tx,ty,src,o){
  const d=Math.hypot(tx-x,ty-y)||1,ux=(tx-x)/d,uy=(ty-y)/d;let L=d;
  for(let s=10;s<=d;s+=10){if(solid(Math.floor((x+ux*s)/T),Math.floor((y+uy*s)/T))){L=Math.max(0,s-14);break}}
  const b=Object.assign({x,y,sx:x,sy:y,tx:x+ux*L,ty:y+uy*L,t:0,fl:Math.max(.35,L/420),fuse:src==='p'?.75:1.4,landed:false,src,r:src==='p'?90:80,z:1.2,dmg:150,pd:28},o||{});
  SA.bombs.push(b);return b;
};
function updBombs(dt){
  for(let i=SA.bombs.length-1;i>=0;i--){
    const b=SA.bombs[i];
    if(!b.landed){
      b.t+=dt;const k=Math.min(1,b.t/b.fl);
      b.x=b.sx+(b.tx-b.sx)*k;b.y=b.sy+(b.ty-b.sy)*k;b.z=1.2*(1-k)+Math.sin(k*Math.PI)*1.6+.15*k;
      if(k>=1){b.landed=true;b.z=.15;try{sfx('hit')}catch(e){}}
    }else{
      b.fuse-=dt;
      if(b.fuse<=0){SA.bombs.splice(i,1);SA.blast(b.x,b.y,b.r,b.src==='p'?b.dmg:40,b.src==='p'?10:b.pd,b.src)}
    }
  }
}

// ---- explosion: visuals + damage (guards, player, cameras, snipers) ----
SA.blast=function(x,y,r,dE,dP,src){
  SA.lastBlast={x,y,t:SA.tt};if(src==='p')SA.stat.loud++;
  try{noise(.6,.45,700);tone(120,28,.55,'sawtooth',.22)}catch(e){}
  shake=Math.max(shake,16);
  SA.booms.push({x,y,r,l:.55,m:.55});
  SA.decal(x,y,'scorch',r*.6,'#000');
  spark(x,y,'#ffb347',28);spark(x,y,'#ffd84d',14);
  for(let i=0;i<10;i++){const a=Math.random()*TAU,s=SA.rr(40,170);SA.puff(x,y,.4,i%2?'#ff9a3d':'#ffd27a',SA.rr(34,70),SA.rr(.3,.55),{vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:SA.rr(.6,2.6),grow:70,d:2})}
  for(let i=0;i<9;i++){const a=Math.random()*TAU,s=SA.rr(10,70);SA.puff(x,y,.5,'#4a4a50',SA.rr(30,50),SA.rr(1,1.8),{vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:SA.rr(.8,1.6),grow:36,add:false,d:1.5})}
  makeNoise(x,y,520);
  for(let j=E.length-1;j>=0;j--){
    const e=E[j],d=Math.hypot(e.x-x,e.y-y);
    if(d>r+10)continue;if(d>r*.35&&!los(x,y,e.x,e.y))continue;
    const k=1-Math.min(1,d/(r+10))*.65,dm=Math.round(dE*k*(e.sh&&src==='p'?.7:1));
    SA.hurtE(e,dm,src==='p',src==='p'?'#ffb347':'#ff9a4d');
    if(e.hp<=0){SA.killE(e,100,src==='p'?'Explosion kill +100':'Friendly fire +100');if(src==='p')SA.stat.blasts++}
  }
  const dp=Math.hypot(P.x-x,P.y-y);
  if(dp<r&&(dp<r*.35||los(x,y,P.x,P.y)))hurt(Math.max(1,Math.round(dP*(1-dp/r*.6))));
  if(typeof CAM!=='undefined')for(const c of CAM)if(!c.dead&&Math.hypot(c.x-x,c.y-y)<r){c.dead=true;score+=50;pop('CAMERA DOWN +50','#4dd2ff')}
  if(typeof SN!=='undefined')for(const s of SN)if(!s.dead&&Math.hypot(s.x-x,s.y-y)<r){s.hp-=dE;if(s.hp<=0){s.dead=true;score+=75;pop('SNIPER DOWN +75','#4dd2ff')}}
};

// ---- corpses: every guard that disappears from E leaves a body (guards can find bodies, see ai2.js) ----
SA.snapAll=function(){
  SA.snap.clear();
  for(const e of E)SA.snap.set(e,{x:e.x,y:e.y,a:e.a,col:e.col,kind:e.kind,boss:e.boss,hp:e.hp});
};
function diffKills(){
  if(typeof TUT!=='undefined'&&TUT.on){SA.snapAll();return}
  const cur=new Set(E);
  for(const [e,s] of SA.snap)if(!cur.has(e)){SA.snap.delete(e);SA.emit('kill',s)}
  for(const e of E){
    let s=SA.snap.get(e);if(!s){s={};SA.snap.set(e,s)}
    if(s.hp!==undefined&&e.hp<s.hp-.01){SA.hit=.28;SA.hitK=false;SA.emit('hit',e,s.hp-e.hp)}
    s.x=e.x;s.y=e.y;s.a=e.a;s.col=e.col;s.kind=e.kind;s.boss=e.boss;s.hp=e.hp;
  }
}
SA.on('kill',s=>{
  SA.hit=.45;SA.hitK=true;
  SA.bodies.push({x:s.x,y:s.y,a:s.a||0,col:s.col||'#8a2430',kind:s.kind,boss:s.boss,found:false,roll:Math.random()*.7-.35});
  if(SA.bodies.length>16)SA.bodies.shift();
  SA.decal(s.x,s.y,'blood',16+Math.random()*10,'#7a1020');
});

SA.tick=function(dt){
  SA.tt+=dt;updFx(dt);updBombs(dt);
  for(let i=SA.booms.length-1;i>=0;i--){SA.booms[i].l-=dt;if(SA.booms[i].l<=0)SA.booms.splice(i,1)}
  SA.hit=Math.max(0,SA.hit-dt);
  diffKills();
  SA.emit('tick',dt);
};
SA.reset=function(){
  SA.fx.length=0;SA.dec.length=0;SA.bodies.length=0;SA.bombs.length=0;SA.booms.length=0;SA.lastBlast=null;SA.stat={loud:0,blasts:0,used:{}};
  SA.snapAll();SA.emit('level');
};

function install(){
  if(install.done)return;install.done=true;
  const _u=update;
  update=function(dt){
    const r=_u.apply(this,arguments);
    if(state==='play'){try{SA.tick(dt)}catch(err){if(!SA.warned++)console.error('SA tick error',err)}}
    return r;
  };
  const _sl=startLevel;
  startLevel=function(){const r=_sl.apply(this,arguments);try{SA.reset()}catch(err){console.error('SA reset',err)}return r};
  const _ng=newGame;
  newGame=function(){try{SA.emit('newgame')}catch(err){}return _ng.apply(this,arguments)};
}
// install after the other scripts' own load hooks, so these wrappers are the outermost ones
const go=()=>setTimeout(install,150);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
