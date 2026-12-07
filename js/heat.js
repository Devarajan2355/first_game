// heat.js - "Heat": a mission-wide alert meter that rises while you are hunted and falls when you stay hidden.
//   33  SEARCH         every calm guard walks to the area where you were
//   66  REINFORCEMENTS two more guards arrive
//   100 LOCKDOWN       everyone is alerted and two fast Hunters are sent after you
// Rises: being hunted (5/s), unsilenced shots, explosions, bodies found, camera / laser / sniper alarms.
// Falls: 4/s after 3 seconds with nobody alerted. Difficulty scales how fast it rises.
// Finish a mission with heat never above 25 for a score bonus + the "Ice Cold" achievement.
// Needs core2.js + skills.js. Nothing in the original files is edited.
(function(){
if(!window.SA||!window.SK){console.warn('heat.js needs core2.js and skills.js');return}
const H=window.HEAT={v:0,lvl:0,peak:0,max:0,calm:0};
const tut=()=>typeof TUT!=='undefined'&&TUT.on;
const mult=()=>({Easy:.6,Medium:1,Hard:1.2,Extreme:1.4}[typeof DIFF!=='undefined'&&DIFF?DIFF.n:'Medium']||1);
let lastAmmo=0,lastBlast=null;
const add=n=>{H.v=Math.max(0,Math.min(100,H.v+n*mult()))};

SA.on('level',()=>{H.v=0;H.lvl=0;H.peak=0;H.max=0;H.calm=0;lastAmmo=ammo;lastBlast=SA.lastBlast});

function spawn(n,kind){
  let made=0;
  for(let k=0;k<40&&made<n;k++){
    const p=spot([]);if(!p||Math.hypot(p.x-P.x,p.y-P.y)<260)continue;
    const hunter=kind==='hunter',hp=Math.round((hunter?150:100)*(DIFF.ghp||1));
    E.push({x:p.x,y:p.y,a:0,pts:[p.x,p.y,p.x,p.y],tg:1,hp,mh:hp,st:1,lost:6,cd:1,fl:0,spd:(hunter?1.35:1.1)*(DIFF.gspd||1),col:hunter?'#c0392b':'#8a2430',kind:hunter?'hunter':'guard'});
    made++;
  }
  return made;
}
function reach(n){
  if(n===1){
    pop('HEAT: SEARCH','#ffd84d');
    for(const e of E){
      if(e.st||e.tut)continue;
      let x=P.x+SA.rr(-120,120),y=P.y+SA.rr(-120,120);if(blocked(x,y,8)){x=P.x;y=P.y}
      e.lx=x;e.ly=y;e.sr=6;e.sx=12;e.sw=0;
    }
  }else if(n===2){
    pop('HEAT: REINFORCEMENTS','#ff9a4d');
    if(spawn(2,'guard')){sfx('spot');shake=Math.max(shake,6)}
  }else if(n===3){
    pop('HEAT: LOCKDOWN','#ff4d5e');
    spawn(2,'hunter');alertAll('LOCKDOWN!');sfx('spot');shake=Math.max(shake,10);
  }
}

SA.on('tick',dt=>{
  if(tut())return;
  const rdt=dt/((SK.focus>0)?.35:1);
  if(update.alert){add(5*rdt);H.calm=0}
  else{H.calm+=rdt;if(H.calm>3)H.v=Math.max(0,H.v-4*rdt)}
  if(ammo<lastAmmo&&!GUN.sil)add(2.5);
  lastAmmo=ammo;
  if(SA.lastBlast&&SA.lastBlast!==lastBlast){lastBlast=SA.lastBlast;add(8)}
  for(const b of SA.bodies)if(b.found&&!b._hf){b._hf=1;add(6)}
  H.peak=Math.max(H.peak,H.v);
  const n=H.v>=100?3:H.v>=66?2:H.v>=33?1:0;H.lvl=n;
  while(H.max<n){H.max++;reach(H.max)}
});

function drawHeat(w,h){
  if(tut()||state!=='play')return;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const v=H.v,bw=120,x=w/2-bw/2,y=8,col=H.lvl>=3?'#ff4d5e':H.lvl>=2?'#ff9a4d':H.lvl>=1?'#ffd84d':'#4dffb8';
  ctx.globalAlpha=v>0?1:.35;
  ctx.fillStyle='rgba(0,0,0,.55)';rr(x-2,y-2,bw+4,12,6);
  ctx.fillStyle=col;if(v>0)rr(x,y,Math.max(4,bw*v/100),8,4);
  ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(x+bw*.33,y,1,8);ctx.fillRect(x+bw*.66,y,1,8);
  ctx.font='bold 9px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle=col;ctx.fillText('HEAT',w/2,y+12);
  ctx.globalAlpha=1;
  if(H.lvl>=2){                                              // red frame while the base is on high alert
    const a=.25+.2*Math.sin(t*(H.lvl>=3?9:5));
    ctx.strokeStyle='rgba(255,50,60,'+a+')';ctx.lineWidth=H.lvl>=3?8:5;ctx.strokeRect(3,3,w-6,h-6);
  }
}

function install(){
  if(install.done)return;install.done=true;
  if(typeof ACH!=='undefined')ACH.cold=['Ice Cold','Finish a mission with heat never above 25'];
  const _aa=alertAll;                                        // cameras, lasers and snipers all call this
  alertAll=function(){add(15);return _aa.apply(this,arguments)};
  const _sm=showMsg;
  showMsg=function(title,text,btn,fn,opts){
    if(title==='MISSION COMPLETE'&&!tut()&&H.peak<25){
      try{
        const b=300;score+=b;text=text.replace(/Score (\d+)/,(m,s)=>'Score '+(+s+b)).replace('\n\nChoose an upgrade:','\nHeat control +'+b+'\n\nChoose an upgrade:');
        if(typeof grant==='function'){const l=[];grant('cold',true,l);if(l.length)text+=l.join('')}
      }catch(err){console.error('heat bonus',err)}
    }
    return _sm.call(this,title,text,btn,fn,opts);
  };
  const _dm=drawMission;
  drawMission=function(w,h){_dm.apply(this,arguments);try{drawHeat(w,h)}catch(err){console.error('heat hud',err)}};
}
const go=()=>setTimeout(install,190);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
