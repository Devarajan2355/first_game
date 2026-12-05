// mapgen.js - random base generator: rooms, corridors, crates, vault, guards, pickups
let FLR,LAMPS,term,RM,genFails=0;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
function carve(x,y,st){if(x>0&&y>0&&x<W-1&&y<H-1&&grid[y*W+x]!==0){grid[y*W+x]=0;FLR[y*W+x]=st}}
function link(A,B){
  const dx=B.cx>A.cx?1:-1,dy=B.cy>A.cy?1:-1;
  for(let x=A.cx;x!==B.cx+dx;x+=dx){carve(x,A.cy,3);carve(x,A.cy+1,3)}
  for(let y=A.cy;y!==B.cy+dy;y+=dy){carve(B.cx,y,3);carve(B.cx+1,y,3)}
}
// tile values: 0 floor, 1 wall, 2 vault door, 3 crate
function genBase(){
  let S,D,M,dx0,dy0,ok=false;
  for(let tries=0;tries<80&&!ok;tries++){
    grid=new Uint8Array(W*H).fill(1);FLR=new Uint8Array(W*H);RM=[];
    const xs=[[1,9],[12,20],[23,30]],ys=[[1,9],[12,20]];
    for(let r=0;r<2;r++)for(let c=0;c<3;c++){
      const cw=xs[c][1]-xs[c][0]+1,ch=ys[r][1]-ys[r][0]+1,w=rnd(7,cw),h=rnd(7,ch);
      const x0=xs[c][0]+rnd(0,cw-w),y0=ys[r][0]+rnd(0,ch-h),st=rnd(0,2);
      RM.push({x0,y0,x1:x0+w-1,y1:y0+h-1,cx:x0+(w>>1),cy:y0+(h>>1)});
      for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){grid[y*W+x]=0;FLR[y*W+x]=st}
    }
    const ed=[];for(let i=0;i<6;i++){if(i%3<2)ed.push([i,i+1]);if(i<3)ed.push([i,i+3])}
    shuffle(ed);const par=[0,1,2,3,4,5],f=a=>par[a]===a?a:(par[a]=f(par[a]));let extra=2;
    for(const[a,b]of ed){const ra=f(a),rb=f(b);if(ra!==rb){par[ra]=rb;link(RM[a],RM[b])}else if(extra>0&&Math.random()<.5){extra--;link(RM[a],RM[b])}}
   const ix=shuffle([0,1,2,3,4,5]),dist=i=>Math.abs(i%3-ix[0]%3)+Math.abs((i/3|0)-(ix[0]/3|0)),di=ix.find(i=>i!==ix[0]&&dist(i)>=2);S=RM[ix[0]];D=RM[di];M=RM[ix.find(i=>i!==ix[0]&&i!==di)];
    dx0=D.x0+1;dy0=D.y0+1;
    doc={x:(dx0+.5)*T,y:(dy0+.5)*T};
    for(let y=dy0-1;y<=dy0+1;y++)for(let x=dx0-1;x<=dx0+1;x++)if(!(x===dx0&&y===dy0)&&grid[y*W+x]===0)grid[y*W+x]=2;
    term={x:(M.x0+1.5)*T,y:(M.y0+1.5)*T,tx:M.x0+1,ty:M.y0+1,done:false,cool:0};
    for(const r of RM){
      if(r===S||r===D)continue;
      for(let k=rnd(0,3);k>0;k--){
        const w=rnd(1,2),h=rnd(1,2),x=rnd(r.x0+1,r.x1-w),y=rnd(r.y0+1,r.y1-h);
        if(!((x+w-1<r.cx-1||x>r.cx+1)&&(y+h-1<r.cy-1||y>r.cy+1)))continue;
        let good=true;
        for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(grid[j*W+i]!==0||FLR[j*W+i]===3||(i===term.tx&&j===term.ty))good=false;
        if(good)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j*W+i]=3;
      }
    }
    // every floor tile must be reachable (the sealed document tile is the only exception)
    const seen=new Uint8Array(W*H),q=[S.cy*W+S.cx];seen[q[0]]=1;let n=0,tot=0;
    while(q.length){const i=q.pop();n++;for(const j of[i+1,i-1,i+W,i-W])if(!seen[j]&&grid[j]===0){seen[j]=1;q.push(j)}}
    for(let i=0;i<W*H;i++)if(grid[i]===0)tot++;
    ok=n===tot-1;
  }
  if(!ok)genFails++;
  LAMPS=RM.map(r=>[(r.cx+.5)*T,(r.cy+.5)*T]);
  const others=RM.filter(r=>r!==S),es=[],pk=[];
  const free=r=>{for(let k=0;k<40;k++){const x=rnd(r.x0,r.x1),y=rnd(r.y0,r.y1);if(grid[y*W+x]===0&&!(x===dx0&&y===dy0))return{x:(x+.5)*T,y:(y+.5)*T}}return null};
  const n=Math.min(12,3+lvl+rnd(0,1));
  for(let i=0;i<n;i++){
    const r=others[i%others.length];
    for(let k=0;k<12;k++){
      const a=free(r),b=free(r);
      if(a&&b&&Math.hypot(a.x-b.x,a.y-b.y)>120&&los(a.x,a.y,b.x,b.y)){
        const ty=lvl>=3&&Math.random()<.2?2:(lvl>=2&&Math.random()<.25?1:0);
        es.push({x1:a.x,y1:a.y,x2:b.x,y2:b.y,hp:ty===1?50:ty===2?250:(lvl>=4?150:100),spd:ty===1?1.5:ty===2?.7:1,col:ty===1?'#c47a1e':ty===2?'#5a2a7a':'#8a2430'});
        break;
      }
    }
  }
  for(let i=0;i<5;i++){const p=free(others[rnd(0,others.length-1)]);if(p)pk.push({x:p.x,y:p.y,t:i<3?'a':'h'})}
  return{sx:(S.cx+.5)*T,sy:(S.cy+.5)*T,es,pk};
}
