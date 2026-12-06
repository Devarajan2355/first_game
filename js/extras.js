// extras.js - second batch of the v2 upgrade (loaded after skills.js / ai2.js / gfx.js)
//  * 3 new weapons in the Armory (Heavy Revolver, Marksman Rifle, Silent Sniper)
//  * 3 new achievements (Demolition, Whisper, Toolkit), +100 credits each like the old ones
//  * minimap: dead bodies, decoy, grenades, medics and grenadiers
//  * aim assist for touch screens (gently turns you toward a guard in front of you while FIRE is held; pause menu toggle)
(function(){
if(!window.SA||!window.SK){console.warn('extras.js needs core2.js and skills.js');return}
const TAU=6.283;
const aimOn=()=>SET.assist===undefined?(typeof TOUCH!=='undefined'&&TOUCH):!!SET.assist;
let lastAmmo=0;

// loud gunshots count against the "Whisper" achievement (silenced weapons don't)
SA.on('level',()=>{lastAmmo=ammo});
SA.on('tick',()=>{if(ammo<lastAmmo&&!GUN.sil)SA.stat.loud++;lastAmmo=ammo});

function install(){
  if(install.done)return;install.done=true;

  // ---- weapons: plain data, the Armory builds its list from WEAP when it is opened ----
  if(typeof WEAP!=='undefined'&&!WEAP.some(w=>w.id==='marksman')){
    WEAP.push(
     {id:'revolver',name:'Heavy Revolver',cost:700,desc:'Powerful pistol, slow fire',d:{damage:90,rate:.38,speed:700,pickup:18}},
     {id:'marksman',name:'Marksman Rifle',cost:1200,desc:'Slow, accurate, hits hard',d:{damage:110,rate:.5,speed:900,pickup:15}},
     {id:'sniper',name:'Silent Sniper',cost:2000,desc:'One shot, almost silent, very slow',d:{damage:230,rate:1.05,speed:1400,pickup:10,sil:true}}
    );
  }

  // ---- achievements ----
  if(typeof ACH!=='undefined'){
    ACH.blast=['Demolition','Kill 3 guards with explosions in one mission'];
    ACH.whisper=['Whisper','Finish a mission without making loud noise'];
    ACH.toolkit=['Toolkit','Use dash, decoy, focus and frag in one mission'];
  }
  const _sm=showMsg;
  showMsg=function(title,text,btn,fn,opts){
    if(title==='MISSION COMPLETE'&&typeof grant==='function'){
      try{
        const l=[],st=SA.stat;
        grant('blast',st.blasts>=3,l);grant('whisper',st.loud===0,l);grant('toolkit',Object.keys(st.used).length>=4,l);
        if(l.length)text+=l.join('');
      }catch(err){console.error('extras achievements',err)}
    }
    return _sm.call(this,title,text,btn,fn,opts);
  };

  // ---- aim assist ----
  const _up=updatePlayer;
  updatePlayer=function(dt){
    if(state==='play'&&aimOn()&&(fireHeld||(SET.assist&&mouse.down))){
      let best=null,ba=.3;
      for(const e of E){
        const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);
        if(d>440||!los(P.x,P.y,e.x,e.y))continue;
        const a=Math.abs(angd(Math.atan2(dy,dx),P.a));
        if(a<ba){ba=a;best=e}
      }
      if(best)P.a+=angd(Math.atan2(best.y-P.y,best.x-P.x),P.a)*Math.min(1,dt*7)*.7;
    }
    return _up.apply(this,arguments);
  };
  const _pu=pauseUI;
  pauseUI=function(){
    _pu();
    const b=document.createElement('button');
    b.textContent='Aim assist: '+(aimOn()?'On':'Off');
    b.onclick=()=>{SET.assist=!aimOn();saveSet();pauseUI()};
    pm.insertBefore(b,pm.lastChild);
  };

  // ---- minimap extras (the map sits at x=10,y=52, 128x88 pixels; see hud.js) ----
  const _dm=drawMission;
  drawMission=function(w,h){
    _dm.apply(this,arguments);
    try{
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const mk=(x,y,c,r)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(10+x/(W*T)*128,52+y/(H*T)*88,r,0,TAU);ctx.fill()};
      for(const b of SA.bodies)mk(b.x,b.y,b.found?'#777':'#bbb',1.8);
      for(const e of E){
        if(e.tut||!(e.st||Math.hypot(e.x-P.x,e.y-P.y)<260))continue;       // same visibility rule as the red guard dots
        if(e.kind==='medic')mk(e.x,e.y,'#4dff9a',2.8);else if(e.kind==='gren')mk(e.x,e.y,'#ff9a4d',2.8);
      }
      for(const b of SA.bombs)mk(b.x,b.y,'#ffb347',2.4);
      if(SK.decoy)mk(SK.decoy.x,SK.decoy.y,'#4dd2ff',3);
    }catch(err){}
  };
}
const go=()=>setTimeout(install,180);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
