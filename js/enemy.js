// enemy.js - guard behaviour: patrol, vision, chase, shoot

function updateEnemies(dt){
  const C=COUNTRIES[cIdx];
  // enemies
  let anyAlert=false;
  for(const e of E){
    e.fl-=dt;e.cd-=dt;
    const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
    const da=Math.abs(Math.atan2(Math.sin(ang-e.a),Math.cos(ang-e.a)));
    const see=d<SIGHT&&(e.st||da<.6)&&los(e.x,e.y,P.x,P.y);
    if(see){if(!e.st){shake=Math.max(shake,4);sfx('spot')}e.st=1;e.lost=3;spotted=true}
    else if(e.st){e.lost-=dt;if(e.lost<=0)e.st=0}
    const sp=(60+lvl*6)*C.spd*(e.spd||1);
    if(e.st){
      anyAlert=true;
      const diff=Math.atan2(Math.sin(ang-e.a),Math.cos(ang-e.a));
      e.a+=diff*Math.min(1,dt*8);
      if(d>170)move(e,dx/d*sp*1.4*dt,dy/d*sp*1.4*dt,11);
      if(see&&e.cd<=0){
        e.cd=Math.max(.55,1.2-lvl*.05)/C.spd*1.2;
        const s=ang+(Math.random()-.5)*.25;
        sfx('eshot');EB.push({x:e.x+Math.cos(s)*16,y:e.y+Math.sin(s)*16,vx:Math.cos(s)*270,vy:Math.sin(s)*270});
      }
    }else{
      const tx=e.pts[e.tg*2],ty=e.pts[e.tg*2+1],ddx=tx-e.x,ddy=ty-e.y,dd=Math.hypot(ddx,ddy);
      if(dd<5)e.tg=1-e.tg;
      else{
        const a=Math.atan2(ddy,ddx);
        e.a+=Math.atan2(Math.sin(a-e.a),Math.cos(a-e.a))*Math.min(1,dt*6);
        move(e,ddx/dd*sp*dt,ddy/dd*sp*dt,11);
      }
    }
  }
  return anyAlert;
}
