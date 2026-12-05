// enemy.js - guards: patrol, investigate noise, chase with BFS, search, shoot
function follow(e,tx,ty,sp,dt,turn){
  let wx=tx,wy=ty;
  if(!los(e.x,e.y,tx,ty)){
    e.pt-=dt;
    if(e.pt<=0||!e.path){e.pt=.3;e.path=bfsPath(e.x,e.y,tx,ty)||[]}
    while(e.path.length&&Math.hypot(e.path[0].x-e.x,e.path[0].y-e.y)<8)e.path.shift();
    if(e.path.length){wx=e.path[0].x;wy=e.path[0].y}
  }else e.path=null;
  const dx=wx-e.x,dy=wy-e.y,d=Math.hypot(dx,dy)||1;
  if(turn!==false)e.a+=angd(Math.atan2(dy,dx),e.a)*Math.min(1,dt*7);
  move(e,dx/d*sp*dt,dy/d*sp*dt,11);
}

function updateEnemies(dt){
  const C=COUNTRIES[cIdx];let anyAlert=false;
  for(const e of E){
    e.fl-=dt;e.cd-=dt;
    if(e.tut)continue;   // tutorial dummy: harmless
    const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
    const da=Math.abs(angd(ang,e.a));
    const see=d<SIGHT&&(e.st||da<.6)&&los(e.x,e.y,P.x,P.y)&&!smoked(e.x,e.y,P.x,P.y);
    if(see){if(!e.st){shake=Math.max(shake,4);sfx('spot')}e.st=1;e.lost=3;e.lx=P.x;e.ly=P.y;e.sr=0;spotted=true}
    else if(e.st){e.lost-=dt;if(e.lost<=0){e.st=0;e.sr=5;e.sx=10}}
    if(e.st&&e.lx==null){e.lx=P.x;e.ly=P.y}
    const sp=(60+lvl*6)*C.spd*(e.spd||1)*(e.boss&&e.hp<e.mh*.5?1.5:1);
    if(e.st){                       // ALERT: chase, shoot
      anyAlert=true;
      if(see){
        e.a+=angd(ang,e.a)*Math.min(1,dt*8);
        if(d>170)follow(e,P.x,P.y,sp*1.4,dt,false);
        if(e.cd<=0){
          e.cd=Math.max(.55,1.2-lvl*.05)/C.spd*1.2;
          const n=e.boss&&e.hp<e.mh*.5?3:1;sfx('eshot');   // boss phase 2: 3-round spread
          for(let k=0;k<n;k++){const s=ang+(Math.random()-.5)*.25+(n>1?(k-1)*.28:0);EB.push({x:e.x+Math.cos(s)*16,y:e.y+Math.sin(s)*16,vx:Math.cos(s)*270,vy:Math.sin(s)*270})}
        }
      }else if(Math.hypot(e.lx-e.x,e.ly-e.y)>24)follow(e,e.lx,e.ly,sp*1.4,dt);   // go to last seen spot
      else e.a+=dt*2.5;
    }else if(e.sr>0){               // SEARCH / INVESTIGATE: walk to the spot, look around
      e.sx-=dt;if(e.sx<=0)e.sr=0;
      if(Math.hypot(e.lx-e.x,e.ly-e.y)>24)follow(e,e.lx,e.ly,sp*1.1,dt);
      else{e.sr-=dt;e.a+=dt*2.2}
      if(e.sr<=0)e.lx=null;
    }else{                          // PATROL
      const tx=e.pts[e.tg*2],ty=e.pts[e.tg*2+1];
      if(Math.hypot(tx-e.x,ty-e.y)<5)e.tg=1-e.tg;else follow(e,tx,ty,sp,dt);
    }
  }
  return anyAlert;
}
