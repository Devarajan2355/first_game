// variety.js - more variety: shield guards (blue), rusher guards (green), reinforcements when you grab the document,
// and one optional bonus goal per mission. Works on top of the existing guards, so it shows in the top-down and 3D views.
(function(){
let V={rf:false,hit:false,shot:false,am:0,goal:null};
const BASE='#8a2430';                                     // normal guard colour; only these get turned into new types

// ---- bonus goals: shown on the HUD, checked when the mission is complete ----
const GOALS=[
 {t:'NO ALARMS',      ok:()=>!spotted},
 {t:'NO DAMAGE TAKEN',ok:()=>!V.hit},
 {t:'UNDER 90 SECONDS',ok:()=>t-RUN.t0<90},
 {t:'NO SHOTS FIRED', ok:()=>!V.shot}
];
const bonusOf=()=>300+lvl*20;

function reinforce(){
  const n=Math.min(DIFF.rf===undefined?(lvl>=4?1:0):(DIFF.rf===1&&lvl<4?0:DIFF.rf),4);
  if(n<=0)return;
  let made=0;
  for(let k=0;k<30&&made<n;k++){
    const p=spot([]);if(!p||Math.hypot(p.x-P.x,p.y-P.y)<260)continue;     // appear away from you
    const hp=Math.round((lvl>=4?150:100)*(DIFF.ghp||1));
    E.push({x:p.x,y:p.y,a:0,pts:[p.x,p.y,p.x,p.y],tg:1,hp,mh:hp,st:1,lost:6,cd:1,fl:0,spd:1.15*(DIFF.gspd||1),col:BASE});
    made++;
  }
  if(made){pop('REINFORCEMENTS!','#ff4d5e');sfx('spot');shake=Math.max(shake,6)}
}

function install(){
  if(install.done)return;install.done=true;

  // new mission: turn some guards into shield / rusher types, choose the bonus goal
  const _sl=startLevel;
  startLevel=function(){
    const r=_sl.apply(this,arguments);
    V={rf:false,hit:false,shot:false,am:ammo,goal:GOALS[(lvl+cIdx*2)%GOALS.length]};
    let i=0,sh=0;
    for(const e of E){
      i++;if(e.boss||e.col!==BASE)continue;
      const h=(i*37+lvl*11+cIdx*5)%100;                   // not random, so the daily mission stays the same for everyone
      if(lvl>=3&&h<20){e.sh=1;e.col='#4a8fb5';e.hp=e.mh=Math.max(e.hp,160);e.spd=.85;sh++}
      else if(lvl>=2&&h>=85){e.col='#4aa84a';e.hp=e.mh=40;e.spd=1.9}
    }
    const L=lvl;
    setTimeout(()=>{                                      // after the caller finished; skipped in the tutorial
      if(L!==lvl||(typeof TUT!=='undefined'&&TUT.on)){if(typeof TUT!=='undefined'&&TUT.on)V.goal=null;return}
      pop('BONUS: '+V.goal.t,'#ffd84d');if(sh)pop('SHIELD GUARDS: SHOOT FROM BEHIND','#9fdcff');
    },0);
    return r;
  };

  // shield guards block most damage from the front
  const _ub=updateBullets;
  updateBullets=function(dt){
    for(const e of E)if(e.sh)e._h=e.hp;
    const r=_ub.apply(this,arguments);
    for(const e of E)if(e.sh&&e._h!==undefined&&e.hp<e._h&&Math.abs(angd(Math.atan2(P.y-e.y,P.x-e.x),e.a))<1.1){
      e.hp+=(e._h-e.hp)*.75;e.fl=0;spark(e.x+Math.cos(e.a)*14,e.y+Math.sin(e.a)*14,'#9fdcff',6);
      DT.push({x:e.x,y:e.y-16,v:'BLOCK',l:.6,c:'#9fdcff'});
    }
    return r;
  };

  // events + tracking, once per frame
  const _um=updateMission;
  updateMission=function(dt){
    _um.apply(this,arguments);
    if(ammo<V.am)V.shot=true;V.am=ammo;
    if(hasDoc&&!V.rf){V.rf=true;reinforce()}              // grabbing the document wakes the base
  };
  const _h=hurt;hurt=function(){V.hit=true;return _h.apply(this,arguments)};

  // bonus goal paid on the result screen (before progression.js turns the score into credits)
  const _sm=showMsg;
  showMsg=function(title,text,btn,fn,opts){
    if(title==='MISSION COMPLETE'&&V.goal){
      const g=V.goal,ok=g.ok(),b=ok?bonusOf():0;
      if(ok){score+=b;text=text.replace(/Score (\d+)/,(m,s)=>'Score '+(+s+b))}
      text=text.replace('\n\nChoose an upgrade:','\nBonus goal: '+g.t+(ok?' +'+b:' (missed)')+'\n\nChoose an upgrade:');
      V.goal=null;
    }
    return _sm.call(this,title,text,btn,fn,opts);
  };

  // HUD line
  const _dm=drawMission;
  drawMission=function(w,h){
    _dm.apply(this,arguments);
    if(!V.goal||(typeof TUT!=='undefined'&&TUT.on))return;
    const ok=V.goal.ok();
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.textAlign='left';ctx.textBaseline='top';ctx.font='bold 12px system-ui,sans-serif';
    ctx.fillStyle=ok?'#ffd84d':'#7a7a7a';ctx.fillText('BONUS: '+V.goal.t+(ok?'':' (failed)'),10,184);
  };
}
const go=()=>setTimeout(install,20);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
