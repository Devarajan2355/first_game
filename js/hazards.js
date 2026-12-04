// hazards.js - security cameras (they sweep, you can shoot them) and timed laser beams
let CAM=[],LAS=[];
function alertAll(msg){
  for(const e of E){e.st=1;e.lost=6}
  spotted=true;shake=10;sfx('spot');toast(msg);
}
function segDist(px,py,a){
  const dx=a.x2-a.x1,dy=a.y2-a.y1,k=Math.max(0,Math.min(1,((px-a.x1)*dx+(py-a.y1)*dy)/(dx*dx+dy*dy)));
  return Math.hypot(px-(a.x1+dx*k),py-(a.y1+dy*k));
}
function laserOn(l){return EMP<=0&&(t+l.ph)%3.2<1.4}
function genHazards(g){
  CAM=[];LAS=[];
  const inRoom=r=>g.sx>=r.x0*T&&g.sx<(r.x1+1)*T&&g.sy>=r.y0*T&&g.sy<(r.y1+1)*T;
  const nc=Math.min(1+(lvl>>1),5);
  for(const r of shuffle(RM.slice())){
    if(CAM.length>=nc)break;
    if(inRoom(r))continue;
    const c=shuffle([[r.x0,r.y0],[r.x1,r.y0],[r.x0,r.y1],[r.x1,r.y1]]).find(p=>grid[p[1]*W+p[0]]===0&&!(p[0]===term.tx&&p[1]===term.ty));
    if(!c)continue;
    const x=(c[0]+.5)*T,y=(c[1]+.5)*T;
    CAM.push({x,y,base:Math.atan2((r.cy+.5)*T-y,(r.cx+.5)*T-x),a:0,sp:.8+Math.random()*.5,ph:Math.random()*6,hp:2,cd:0,see:false,dead:false});
  }
  // lasers go across corridors (each corridor is 2 tiles wide)
  const cand=[];
  for(let y=1;y<H-2;y++)for(let x=1;x<W-2;x++){
    const i=y*W+x;
    if(grid[i]!==0||FLR[i]!==3)continue;
    if(solid(x,y-1)&&grid[i+W]===0&&FLR[i+W]===3&&solid(x,y+2))cand.push({x1:(x+.5)*T,y1:y*T,x2:(x+.5)*T,y2:(y+2)*T});
    else if(solid(x-1,y)&&grid[i+1]===0&&FLR[i+1]===3&&solid(x+2,y))cand.push({x1:x*T,y1:(y+.5)*T,x2:(x+2)*T,y2:(y+.5)*T});
  }
  for(const c of shuffle(cand)){
    if(LAS.length>=Math.min(lvl,4))break;
    const mx=(c.x1+c.x2)/2,my=(c.y1+c.y2)/2;
    if(Math.hypot(mx-g.sx,my-g.sy)<220||LAS.some(l=>Math.hypot((l.x1+l.x2)/2-mx,(l.y1+l.y2)/2-my)<240))continue;
    c.ph=Math.random()*3.2;c.cd=0;LAS.push(c);
  }
}
function updateHazards(dt){
  for(const c of CAM){
    if(c.dead)continue;
    c.cd-=dt;c.a=c.base+.9*Math.sin(t*c.sp+c.ph);
    const dx=P.x-c.x,dy=P.y-c.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
    const da=Math.abs(Math.atan2(Math.sin(ang-c.a),Math.cos(ang-c.a)));
    c.see=EMP<=0&&d<230&&da<.45&&los(c.x,c.y,P.x,P.y)&&!smoked(c.x,c.y,P.x,P.y);
    if(c.see&&c.cd<=0){c.cd=10;alertAll('CAMERA SPOTTED YOU!');pop('CAMERA ALERT','#ff4d5e')}
    for(let i=B.length-1;i>=0;i--)if(Math.hypot(B[i].x-c.x,B[i].y-c.y)<14){
      B.splice(i,1);c.hp--;sfx('hit');spark(c.x,c.y,'#ffd84d',8);
      if(c.hp<=0){c.dead=true;score+=50;pop('CAMERA DOWN +50','#4dd2ff');spark(c.x,c.y,'#ff8a4d',20)}
      break;
    }
  }
  for(const l of LAS){
    l.cd-=dt;
    if(laserOn(l)&&l.cd<=0&&segDist(P.x,P.y,l)<13){l.cd=1;hurt(15);sfx('laser');vib(100);alertAll('LASER TRIPPED!')}
  }
}
function drawHazards(){
  ctx.lineCap='round';
  for(const l of LAS){
    const on=laserOn(l),warn=!on&&EMP<=0&&(t+l.ph)%3.2>2.7&&Math.floor(t*12)%2===0;
    ctx.fillStyle='#667';ctx.fillRect(l.x1-4,l.y1-4,8,8);ctx.fillRect(l.x2-4,l.y2-4,8,8);
    ctx.beginPath();ctx.moveTo(l.x1,l.y1);ctx.lineTo(l.x2,l.y2);
    ctx.globalCompositeOperation='lighter';
    ctx.strokeStyle=on?'rgba(255,40,40,.5)':(warn?'rgba(255,200,80,.5)':'rgba(255,60,60,.12)');
    ctx.lineWidth=on?9:3;ctx.stroke();
    if(on){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
    ctx.globalCompositeOperation='source-over';
  }
  for(const c of CAM){
    if(c.dead){ctx.fillStyle='#333';ctx.fillRect(c.x-5,c.y-5,10,10);continue}
    ctx.fillStyle=EMP>0?'rgba(77,210,255,.05)':c.see?'rgba(255,50,50,.32)':'rgba(255,210,60,.13)';
    ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.arc(c.x,c.y,230,c.a-.45,c.a+.45);ctx.closePath();ctx.fill();
    ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);
    ctx.fillStyle='#889';ctx.fillRect(-7,-6,14,12);ctx.fillStyle=c.see?'#f33':'#4f4';ctx.fillRect(4,-2,5,4);
    ctx.restore();
  }
}
