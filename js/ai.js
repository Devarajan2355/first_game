// ai.js - angle helper, BFS pathfinding on the tile grid, noise guards can hear
const angd=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
// returns tile-centre waypoints from (x1,y1) to (x2,y2), or null if unreachable
function bfsPath(x1,y1,x2,y2){
  const s=Math.floor(y1/T)*W+Math.floor(x1/T),g=Math.floor(y2/T)*W+Math.floor(x2/T);
  if(s===g||s<0||s>=W*H||g<0||g>=W*H||solid(g%W,(g/W)|0))return null;
  const prev=new Int16Array(W*H).fill(-1);prev[s]=s;const q=[s];
  for(let qi=0;qi<q.length&&prev[g]<0;qi++){
    const i=q[qi],x=i%W,y=(i/W)|0;
    for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy;if(solid(nx,ny))continue;const j=ny*W+nx;if(prev[j]<0){prev[j]=i;q.push(j)}}
  }
  if(prev[g]<0)return null;
  const p=[];for(let i=g;i!==s;i=prev[i])p.push({x:(i%W+.5)*T,y:(((i/W)|0)+.5)*T});
  return p.reverse();
}
// a sound at (x,y): alert guards go to investigate it (walls muffle it)
function makeNoise(x,y,r){
  for(const e of E){
    if(Math.hypot(e.x-x,e.y-y)>r*(los(e.x,e.y,x,y)?1:.6))continue;
    e.lx=x;e.ly=y;
    if(!e.st){e.sr=4;e.sx=10}
  }
}
