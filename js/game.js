// game.js - level setup, main update, game loop (loaded last)

// ---- Level setup ----
function startLevel(){
  const g=genBase();
  P={x:g.sx,y:g.sy,a:0,cd:0,hurt:0,fl:0};
  exit={x:g.sx,y:g.sy};
  hasDoc=false;spotted=false;
  if(lvl>1)hp=Math.min(maxHp,hp+25);
  ammo=Math.max(ammo,30);
  B=[];EB=[];PS=[];DT=[];KF=[];buildMap();resetFeel();genHazards(g);initGadgets(g);
  PK=g.pk;
  E=g.es.map(p=>({x:p.x1,y:p.y1,a:0,pts:[p.x1,p.y1,p.x2,p.y2],tg:1,hp:p.hp,mh:p.hp,st:0,lost:0,cd:1,fl:0,spd:p.spd,col:p.col}));
  initMission(g);
}
function newGame(i){
  cIdx=i;score=0;lvl=1;maxHp=100;hp=100;ammo=0;streak=0;resetGun();resetUpgrades();resetGadgets();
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
  updateTerminal(dt);
  updateHazards(dt);
  updateGadgets(dt);updateMission(dt);
  updateFeel(dt);
  checkMission();
  audioTick(dt);
}

// ---- Loop ----
function loop(n){
  const raw=Math.min(.033,(n-last)/1000);last=n;if(slowT>0)slowT-=raw;const dt=raw*(slowT>0?.35:1);
  if(state==='play')update(dt);else if(state==='quiz')updateQuiz(dt);
  if(state!=='menu'&&P)draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
