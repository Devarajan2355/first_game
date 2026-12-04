// game.js - level setup, main update, game loop (loaded last)

// ---- Level setup ----
function startLevel(){
  grid=new Uint8Array(W*H);
  for(let i=0;i<W;i++)grid[i]=grid[(H-1)*W+i]=1;
  for(let j=0;j<H;j++)grid[j*W]=grid[j*W+W-1]=1;
  for(const[a,b,c,d]of R)for(let y=b;y<b+d;y++)for(let x=a;x<a+c;x++)grid[y*W+x]=1;
  P={x:2.5*T,y:11*T,a:0,cd:0,hurt:0,fl:0};
  exit={x:2.5*T,y:11*T};
  doc={x:29.5*T,y:10.5*T};
  hasDoc=false;spotted=false;
  if(lvl>1)hp=Math.min(100,hp+25);
  ammo=Math.max(ammo,30);
  B=[];EB=[];PS=[];DT=[];KF=[];buildMap();
  PK=PK0.map(p=>({x:p[0]*T,y:p[1]*T,t:p[2]}));
  const n=Math.min(EN.length,5+lvl);
  E=EN.slice(0,n).map(p=>({x:p[0]*T,y:p[1]*T,a:0,pts:[p[0]*T,p[1]*T,p[2]*T,p[3]*T],tg:1,hp:lvl>=4?150:100,mh:lvl>=4?150:100,st:0,lost:0,cd:1,fl:0}));
}
function newGame(i){
  cIdx=i;score=0;lvl=1;hp=100;ammo=0;
  startLevel();state='play';
  $('menu').classList.add('hide');$('msg').classList.add('hide');
  toast(COUNTRIES[i].op);
}


function update(dt){
  t+=dt;P.cd-=dt;P.fl-=dt;P.hurt=Math.max(0,P.hurt-dt*2);shake=Math.max(0,shake-dt*30);msgT-=dt;
  updatePlayer(dt);
  update.alert=updateEnemies(dt);
  updateBullets(dt);
  updateEffects(dt);
  updatePickups();
  checkMission();
}

// ---- Loop ----
function loop(n){
  const dt=Math.min(.033,(n-last)/1000);last=n;
  if(state==='play')update(dt);
  if(state!=='menu'&&P)draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
