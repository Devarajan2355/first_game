// ai2.js - smarter guards. Works on top of enemy.js (nothing there is edited).
//  * squad radio: when one guard spots you, nearby guards come running; guards that lost you are told where you are
//  * flanking: every second alerted guard walks round to your side instead of straight at you
//  * strafing + cover: guards sidestep while shooting and wounded guards duck behind cover
//  * predictive aim: bullets lead a moving target (more at higher levels / difficulty)
//  * search patterns: after losing you a guard checks a few spots in the room, not just one
//  * dead bodies: a guard that sees a body starts a search and warns the others
//  * footsteps: running is loud, walking is quiet, sneaking (Shift / half stick) is silent
//  * new guard types: grenadier (throws grenades), medic (heals nearby guards), plus boss charge + backup call
(function(){
if(!window.SA){console.warn('ai2.js needs core2.js');return}
const TAU=6.283,PV={x:0,y:0};
let lpx=0,lpy=0,fcd=0,rcd=0,rtT=0,radT=0;
const diff=()=>typeof DIFF!=='undefined'&&DIFF?DIFF.n:'Medium';
const base=e=>(60+lvl*6)*COUNTRIES[cIdx].spd*(e.spd||1);
const seeP=e=>Math.hypot(P.x-e.x,P.y-e.y)<SIGHT*1.15&&los(e.x,e.y,P.x,P.y)&&!smoked(e.x,e.y,P.x,P.y);
const floorAt=(x,y)=>!solid(Math.floor(x/T),Math.floor(y/T));

// ---- guard types (stable per level, so the daily mission is the same for everyone) ----
function assign(){
  let i=0;
  for(const e of E){
    i++;
    if(e.tut){e.kind='tut';continue}
    if(e.boss){e.kind='boss';continue}
    if(e.sh){e.kind='shield';continue}
    if(e.col==='#4aa84a'){e.kind='rusher';continue}
    if(e.col==='#5a2a7a'){e.kind='heavy';continue}
    if(e.col!=='#8a2430'){e.kind='guard';continue}
    const h=SA.h(i,lvl,cIdx);
    if(lvl>=2&&h<.16){e.kind='gren';e.col='#9a6b2e';e.hp=e.mh=Math.round(e.hp*1.1);e.gcd=2+h*20}
    else if(lvl>=3&&h>.84){e.kind='medic';e.col='#d9dde6';e.hp=e.mh=Math.round(e.hp*.8)}
    else e.kind='guard';
  }
}
SA.on('level',()=>{PV.x=PV.y=0;lpx=P.x;lpy=P.y;assign()});

// ---- helpers ----
function flankPoint(e){
  const b=Math.atan2(e.y-P.y,e.x-P.x),side=e.fs||(e.fs=Math.random()<.5?1:-1);
  for(const off of[1,1.5,2,2.6])for(const R of[130,180]){
    const x=P.x+Math.cos(b+side*off)*R,y=P.y+Math.sin(b+side*off)*R;
    if(floorAt(x,y)&&los(P.x,P.y,x,y))return{x,y};
  }
  return null;
}
function coverPoint(e){
  const ex=Math.floor(e.x/T),ey=Math.floor(e.y/T);let best=null,bs=1e9;
  for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){
    const tx=ex+dx,ty=ey+dy;if(solid(tx,ty))continue;
    const cx=(tx+.5)*T,cy=(ty+.5)*T,d=Math.hypot(cx-e.x,cy-e.y);
    if(d<50||los(cx,cy,P.x,P.y)||!los(e.x,e.y,cx,cy))continue;
    const s=d+Math.max(0,300-Math.hypot(cx-P.x,cy-P.y))*.5;
    if(s<bs){bs=s;best={x:cx,y:cy}}
  }
  return best;
}
function alarmNear(x,y,r,exceptE){
  for(const o of E){
    if(o===exceptE||o.st||o.tut)continue;
    if(Math.hypot(o.x-x,o.y-y)<r){o.lx=x;o.ly=y;o.sr=5;o.sx=10;o.sw=0}
  }
}
function summon(n){
  let made=0;
  for(let k=0;k<30&&made<n;k++){
    const p=spot([]);if(!p||Math.hypot(p.x-P.x,p.y-P.y)<220)continue;
    const hp=Math.round(100*(DIFF.ghp||1));
    E.push({x:p.x,y:p.y,a:0,pts:[p.x,p.y,p.x,p.y],tg:1,hp,mh:hp,st:1,lost:6,cd:1,fl:0,spd:1.1*(DIFF.gspd||1),col:'#8a2430',kind:'guard'});made++;
  }
  if(made){pop('COMMANDER CALLS BACKUP!','#ff4d5e');sfx('spot');shake=Math.max(shake,6)}
}

// ---- follow() wrapper: flank / take cover without touching enemy.js ----
function install(){
  if(install.done)return;install.done=true;
  const _f=follow;
  follow=function(e,tx,ty,sp,dt,turn){
    try{
      if(e&&e.st&&e!==P&&!e.tut){
        if(e.cv&&e.cv.t>0){
          if(Math.hypot(e.cv.x-e.x,e.cv.y-e.y)<14){e.a+=angd(Math.atan2(P.y-e.y,P.x-e.x),e.a)*Math.min(1,dt*6);return}
          tx=e.cv.x;ty=e.cv.y;
        }else if(e.role==='flank'&&e.fp&&tx===P.x&&ty===P.y){tx=e.fp.x;ty=e.fp.y}
      }
    }catch(_){}
    return _f.call(this,e,tx,ty,sp,dt,turn);
  };
}
const go=()=>setTimeout(install,160);
if(document.readyState==='complete')go();else addEventListener('load',go);

// ---- per frame ----
SA.on('tick',dt=>{
  if(!E.length&&!SA.bodies.length)return;
  const rdt=dt/((window.SK&&SK.focus>0)?.35:1);
  const dx=P.x-lpx,dy=P.y-lpy;lpx=P.x;lpy=P.y;
  PV.x+=(dx/Math.max(dt,.001)-PV.x)*.25;PV.y+=(dy/Math.max(dt,.001)-PV.y)*.25;
  const pl=Math.hypot(PV.x,PV.y);if(pl>420){PV.x*=420/pl;PV.y*=420/pl}
  const D=diff(),easy=D==='Easy';

  // footsteps: running is loud, walking is quiet, sneaking is silent
  fcd-=rdt;
  if(fcd<=0&&!(window.SK&&SK.dash>0)&&hp>0){
    fcd=.45;
    const ratio=Math.hypot(dx,dy)/Math.max(rdt,.001)/Math.max(60,SPD);
    let r=ratio>.75?120:ratio>.5?55:0;
    if(r>0){r*=(window.SK?SK.feetMult():1)*(easy?.6:D==='Extreme'?1.3:1);makeNoise(P.x,P.y,r);if(ratio>.75)SA.stat.loud++}
  }

  // which guards can see you right now
  for(const e of E){e._s=e.st&&!e.tut?seeP(e):false}

  // newly alerted guards wake up their neighbours
  for(const e of E){
    if(e.tut)continue;
    if(e.st&&!e._ps){
      for(const o of E){
        if(o===e||o.st||o.tut)continue;
        const d=Math.hypot(o.x-e.x,o.y-e.y),hear=los(o.x,o.y,e.x,e.y)?d<460:d<260;
        if(!hear)continue;
        if(d<200&&!easy){o.st=1;o.lost=4;o.lx=P.x;o.ly=P.y;spotted=true}
        else{o.lx=e.lx!=null?e.lx:P.x;o.ly=e.lx!=null?e.ly:P.y;o.sr=5;o.sx=10;o.sw=0}
      }
    }
    e._ps=!!e.st;
    if(e.st)e.sw=0;
  }

  // radio: guards that lost you are told where you are while a mate still sees you (a decoy jams the radio)
  radT-=rdt;
  if(radT<=0){
    radT=.9;
    if(!easy&&!(window.SK&&SK.decoy)){
      const range=D==='Extreme'?900:D==='Hard'?700:500;
      for(const e of E){
        if(!e._s)continue;
        for(const o of E)if(o.st&&!o._s&&!o.tut&&Math.hypot(o.x-e.x,o.y-e.y)<range){o.lx=P.x;o.ly=P.y;o.lost=Math.max(o.lost,2.5)}
      }
    }
  }

  // roles: every second alerted guard flanks
  rtT-=rdt;
  if(rtT<=0){
    rtT=.6;
    const al=E.filter(e=>e.st&&!e.boss&&!e.tut&&e.kind!=='shield'&&e.kind!=='rusher'&&e.kind!=='gren');
    al.sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));
    al.forEach((e,i)=>{e.role=(i%2===1&&lvl>=2&&!easy)?'flank':'hold'});
    for(const e of E)if(!e.st)e.role=null;
  }

  for(const e of E){
    if(e.tut)continue;
    const d=Math.hypot(P.x-e.x,P.y-e.y);
    if(e.role==='flank'){e.fpT=(e.fpT||0)-rdt;if(e.fpT<=0||!e.fp){e.fpT=.5;e.fp=flankPoint(e)}}

    // strafe while shooting
    if(e.st&&e._s&&d<200&&e.kind!=='rusher'&&e.kind!=='shield'&&!(e.bs&&(e.bs.pre>0||e.bs.chg>0))){
      e.sdT=(e.sdT||0)-rdt;if(e.sdT<=0||!e.sd){e.sd=Math.random()<.5?1:-1;e.sdT=1+Math.random()*1.4}
      const sp=base(e)*.6,nx=-(P.y-e.y)/(d||1)*e.sd,ny=(P.x-e.x)/(d||1)*e.sd,ox=e.x,oy=e.y;
      move(e,nx*sp*dt,ny*sp*dt,11);
      if(Math.hypot(e.x-ox,e.y-oy)<sp*dt*.3)e.sd=-e.sd;
    }

    // wounded guards duck behind cover for a few seconds
    if(e.cv){e.cv.t-=rdt;if(e.cv.t<=0)e.cv=null}
    e.cvCd=(e.cvCd||0)-rdt;
    if(e.st&&!e.cv&&e.cvCd<=0&&lvl>=2&&e.hp<e.mh*.4&&!e.boss&&e.kind!=='shield'&&e.kind!=='rusher'&&e.kind!=='heavy'&&e._s){
      const c=coverPoint(e);e.cvCd=10;if(c)e.cv={x:c.x,y:c.y,t:3.5+Math.random()*1.5};
    }

    // search more than one spot after losing you
    if(!e.st&&e.sr>0&&e.sr<3.2&&(e.sw||0)<3&&e.lx!=null&&Math.hypot(e.lx-e.x,e.ly-e.y)<=26){
      const r=roomOf(e.x,e.y);
      for(let k=0;r&&k<8;k++){
        const x=(rnd(r.x0,r.x1)+.5)*T,y=(rnd(r.y0,r.y1)+.5)*T;
        if(floorAt(x,y)&&Math.hypot(x-e.x,y-e.y)>90){e.lx=x;e.ly=y;e.sr=4.2;e.sw=(e.sw||0)+1;break}
      }
    }

    // medic: heals wounded mates (and itself, slowly) nearby
    if(e.kind==='medic'){
      e.mc=(e.mc||0)-rdt;
      for(const o of E)if(o!==e&&o.hp<o.mh&&!o.tut&&Math.hypot(o.x-e.x,o.y-e.y)<110){
        o.hp=Math.min(o.mh,o.hp+12*rdt);
        if(e.mc<=0)SA.puff(o.x,o.y,1.8,'#4dff9a',12,.8,{vz:1.2});
      }
      if(e.hp<e.mh)e.hp=Math.min(e.mh,e.hp+3*rdt);
      if(e.mc<=0)e.mc=.45;
    }

    // grenadier: lobs a grenade at where you are going
    if(e.kind==='gren'){
      e.gcd=(e.gcd||3)-rdt;
      if(e.st&&e._s&&d>110&&d<340&&e.gcd<=0){
        SA.throw(e.x,e.y,P.x+PV.x*.9,P.y+PV.y*.9,'e',{pd:26});e.gcd=Math.max(3.2,5.5-lvl*.15);
        pop('GRENADE!','#ff9a4d');sfx('spot');
      }
    }

    // boss: backup at 66% and 33% health, charge attack
    if(e.boss){
      const b=e.bs||(e.bs={cd:5,pre:0,chg:0,hit:0,v:{x:0,y:0}});b.cd-=rdt;
      if(!e.sum1&&e.hp<e.mh*.66){e.sum1=1;summon(2)}
      if(!e.sum2&&e.hp<e.mh*.33){e.sum2=1;summon(3)}
      if(b.pre>0){
        b.pre-=rdt;e.fl=Math.max(e.fl,.05);e.a+=angd(Math.atan2(P.y-e.y,P.x-e.x),e.a)*Math.min(1,dt*10);
        if(b.pre<=0){b.chg=.5;b.hit=0;const a=Math.atan2(P.y-e.y,P.x-e.x);b.v={x:Math.cos(a)*460,y:Math.sin(a)*460}}
      }else if(b.chg>0){
        b.chg-=rdt;move(e,b.v.x*dt,b.v.y*dt,13);
        SA.puff(e.x,e.y,.8,'#ff4d5e',34,.3,{grow:-50});
        if(!b.hit&&Math.hypot(P.x-e.x,P.y-e.y)<28){b.hit=1;hurt(22);shake=Math.max(shake,12)}
      }else if(b.cd<=0&&e.st&&e._s&&d>150&&d<420){b.pre=.7;b.cd=7;pop('CHARGE!','#ff4d5e')}
    }
  }

  // predictive aim: nudge freshly fired guard bullets towards where you will be
  let acc=.12+lvl*.05+(D==='Hard'?.15:D==='Extreme'?.3:easy?-.1:0);acc=Math.max(0,Math.min(.75,acc));
  for(const b of EB){
    if(b._p)continue;b._p=1;
    let own=null,bd=24;for(const e of E){const q=Math.hypot(e.x-b.x,e.y-b.y);if(q<bd){bd=q;own=e}}
    if(!own||own.kind==='gren')continue;
    const sp=Math.hypot(b.vx,b.vy)||270,tt=Math.hypot(P.x-b.x,P.y-b.y)/sp;
    const a0=Math.atan2(b.vy,b.vx),a1=Math.atan2(P.y+PV.y*tt-b.y,P.x+PV.x*tt-b.x),a=a0+angd(a1,a0)*acc;
    b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;
  }

  // dead bodies
  for(const b of SA.bodies){
    if(b.found)continue;
    for(const e of E){
      if(e.st||e.tut)continue;
      const bx=b.x-e.x,by=b.y-e.y,d=Math.hypot(bx,by);
      if(d>230||Math.abs(angd(Math.atan2(by,bx),e.a))>.75||!los(e.x,e.y,b.x,b.y))continue;
      b.found=true;e.lx=b.x;e.ly=b.y;e.sr=6;e.sx=12;e.sw=0;
      alarmNear(b.x,b.y,420,e);
      if(Math.hypot(P.x-b.x,P.y-b.y)<650){pop('BODY FOUND!','#ffd84d');sfx('spot')}
      break;
    }
  }
});
})();
