// anime.js - anime-style characters + smoother body animation. DRAWING ONLY:
// movement, shooting, AI, missions, scoring and saves are not touched. Pause menu gets a Classic / Anime switch.
// Works in any script order after the other files have loaded (installs on window 'load', like progression.js).
(function(){
const OL='#10131a',TAU=6.283,ST=new Map(),GH=[];
const STY=['twin','pony','short'],HAIR=['#3b2530','#2a2f3b','#4a3a2a','#30303a','#5a2f2f'];   // guards get different hair so they don't all look the same
let lastG=null,lastT=0;

// ---- per-character animation state (walk phase, speed, recoil, turn lag) ----
function stOf(e){
  let s=ST.get(e);
  if(!s){s={ph:Math.random()*6,px:e.x,py:e.y,k:0,rc:0,pcd:e.cd||0,pa:e.a,tw:0,sty:STY[Math.floor(Math.random()*3)],hr:HAIR[Math.floor(Math.random()*HAIR.length)]};ST.set(e,s)}
  return s;
}
function step(e,s,dt){
  const d=Math.hypot(e.x-s.px,e.y-s.py);
  if(dt<.2&&d<60){s.ph+=d*.17;s.k+=(Math.min(1,d/dt/140)-s.k)*.25}else s.k*=.8;   // stride follows real distance walked
  s.px=e.x;s.py=e.y;
  const da=Math.atan2(Math.sin(e.a-s.pa),Math.cos(e.a-s.pa));s.pa=e.a;
  s.tw+=(Math.max(-.9,Math.min(.9,-da*6))-s.tw)*.25;                                 // hair lags behind turns
  if(e.cd>s.pcd+.001)s.rc=1;s.pcd=e.cd;s.rc=Math.max(0,s.rc-dt*7);                  // cooldown jumped up = a shot was fired
}

// ---- drawing helpers ----
function ol(w){ctx.strokeStyle=OL;ctx.lineWidth=w||1.6;ctx.stroke()}
function fe(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();ol()}

// one character, seen from above, facing +x
function draw(s,x,y,a,body,hair,acc,isP,al,sc,sty,skirt){
  const k=s.k,ph=s.ph,sw=Math.sin(ph),T=t;
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=al;if(sc!==1)ctx.scale(sc,sc);
  ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(3,5,14,11,0,0,TAU);ctx.fill();
  if(isP){ctx.strokeStyle=acc;ctx.globalAlpha=.5*al;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,18,0,TAU);ctx.stroke();ctx.globalAlpha=al}
  ctx.rotate(a);ctx.lineCap='round';ctx.lineJoin='round';
  // boots step forward and back
  const st=sw*6*k;fe(-1+st,-6,5,3.2,'#f4f0e8');fe(-1-st,6,5,3.2,'#f4f0e8');
  // scarf tail streams behind
  const f=Math.sin(T*6+ph)*3*(.4+k);
  ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(-12-6*k,f*.5,-17-9*k,f+s.tw*6);
  ctx.strokeStyle=OL;ctx.lineWidth=6.5;ctx.stroke();ctx.strokeStyle=acc;ctx.lineWidth=4;ctx.stroke();
  // rifle and arms (recoil kicks both back)
  const rx=-s.rc*3,ab=Math.sin(ph*2)*.8*k;
  ctx.fillStyle='#1c1c1c';ctx.fillRect(4+rx,-2.5,22,5);ctx.fillStyle='#666';ctx.fillRect(21+rx,-1.5,8,3);ctx.fillStyle='#111';ctx.fillRect(8+rx,2,5,6);
  ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(14+rx,-2+ab);ctx.moveTo(0,9);ctx.lineTo(9+rx,3-ab);
  ctx.strokeStyle=OL;ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle=body;ctx.lineWidth=4.4;ctx.stroke();
  ctx.fillStyle='#ffd9bf';ctx.beginPath();ctx.arc(15+rx,-2+ab,2.6,0,TAU);ctx.fill();ctx.beginPath();ctx.arc(10+rx,3-ab,2.6,0,TAU);ctx.fill();
  // upper body twists with each step
  ctx.save();ctx.rotate(sw*.1*k);
  fe(-6,0,7,12,skirt||'#2a2e3b');                                  // skirt hem
  fe(-1,0,7.5,12.5,body);                                   // jacket
  ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(-1,0,7.5,12.5,0,Math.PI/2,Math.PI*1.5);ctx.fill();   // cel shadow
  ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.ellipse(1,-5,2.5,4,0,0,TAU);ctx.fill();
  ctx.strokeStyle=acc;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,6.5,Math.PI*.55,Math.PI*1.45);ctx.stroke();      // scarf ring
  ctx.restore();
  // twin tails swing with speed and turning
  for(const sd of sty==='short'?[]:sty==='pony'?[0]:[-1,1]){                    // twin tails, one ponytail, or short hair
    const ang=.5+.3*k+Math.sin(T*3+sd+ph*.5)*.07*(1+k),L=(sd?13:18)+5*k,bx=-6,by=sd*6;
    const ex=bx-L*Math.cos(ang),ey=by+sd*L*Math.sin(ang)+s.tw*L*.6;
    ctx.beginPath();ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx-L*.5,by+sd*L*.35+s.tw*L*.2+sd*f*.3,ex,ey);
    ctx.strokeStyle=OL;ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle=hair;ctx.lineWidth=5.4;ctx.stroke();
    ctx.fillStyle=acc;ctx.beginPath();ctx.arc(bx,by,2.4,0,TAU);ctx.fill();
  }
  // head: bangs, hair, shine, headband, bouncing ahoge
  ctx.fillStyle=hair;
  for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(6,i*4-2.6);ctx.lineTo(i?10.5:11.5,i*3.6);ctx.lineTo(6,i*4+2.6);ctx.closePath();ctx.fill();ol(1.4)}
  ctx.beginPath();ctx.arc(1,0,8.5,0,TAU);ctx.fillStyle=hair;ctx.fill();ol();
  ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-6.5,0);ctx.lineTo(5,0);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(1,0,5.6,-2.5,-.8);ctx.stroke();
  ctx.strokeStyle=acc;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(1,0,7.2,-1,1);ctx.stroke();
  const ah=Math.sin(T*4+ph)*(1.5+2*k);
  ctx.beginPath();ctx.moveTo(3,-2);ctx.quadraticCurveTo(8,-9+ah,13,-6+ah*1.5);
  ctx.strokeStyle=OL;ctx.lineWidth=3.4;ctx.stroke();ctx.strokeStyle=hair;ctx.lineWidth=1.8;ctx.stroke();
  ctx.restore();
}

// replaces drawCharacters(): same objects, same health bars, new look + death animation
function animeChars(){
  const dt=t-lastT;lastT=t;
  if(grid!==lastG){lastG=grid;ST.clear();GH.length=0}                       // new level / new game: start clean
  for(const [e,s] of ST){
    if(e!==P&&!E.includes(e)){GH.push({x:s.px,y:s.py,a:e.a,col:e.col,boss:e.boss,age:0,s});ST.delete(e)}   // guard vanished = play a fall-away
  }
  const run=dt>0&&dt<.2;
  for(let i=GH.length-1;i>=0;i--){
    const g=GH[i];if(run)g.age+=dt;
    const p=g.age/.7;if(p>=1){GH.splice(i,1);continue}
    g.s.k*=.9;
    draw(g.s,g.x,g.y,g.a+p*2.2,p<.4?'#ffffff':g.col,g.boss?'#8a6a14':g.s.hr,'#ff3b4d',false,1-p,1-.25*p,g.s.sty);
  }
  for(const e of E){
    const s=stOf(e);if(run)step(e,s,dt);
    draw(s,e.x,e.y,e.a,e.fl>0?'#ffffff':e.col,e.boss?'#8a6a14':s.hr,'#ff3b4d',false,1,1,s.sty);
    if(e.hp<e.mh||e.st){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(e.x-14,e.y-26,28,5);ctx.fillStyle='#ff4d5e';ctx.fillRect(e.x-13,e.y-25,26*e.hp/e.mh,3)}
  }
  const sp=stOf(P);if(run)step(P,sp,dt);
  const K=window.SKIN;                                                       // chosen character look (skins.js), or the default pink agent
  draw(sp,P.x,P.y,P.a,P.hurt>.5?'#ff7a7a':(K?K.jk:'#2f6bff'),K?K.hr:'#ff8fb3',K?K.ac:'#4dd2ff',true,1,1,K?K.style:'twin',K?K.sk:undefined);
}

function install(){
  if(install.done)return;install.done=true;
  const classic=drawCharacters;                                             // the original look stays available
  drawCharacters=function(){
    if(SET.anime===false){ST.clear();GH.length=0;return classic()}
    animeChars();
  };
  const _pu=pauseUI;                                                        // pause menu: switch between the two looks
  pauseUI=function(){
    _pu();
    const b=document.createElement('button');
    b.textContent='Character style: '+(SET.anime===false?'Classic':'Anime');
    b.onclick=()=>{SET.anime=SET.anime===false;saveSet();pauseUI()};
    pm.insertBefore(b,pm.lastChild);
  };
}
if(document.readyState==='complete')install();else addEventListener('load',install);
})();
