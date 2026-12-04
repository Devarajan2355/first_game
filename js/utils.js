// utils.js - collision, movement, line of sight, drawing helpers

// ---- Map helpers ----
function solid(tx,ty){return tx<0||ty<0||tx>=W||ty>=H||grid[ty*W+tx]===1}
function blocked(x,y,r){
  const a=Math.floor((x-r)/T),b=Math.floor((x+r)/T),c=Math.floor((y-r)/T),d=Math.floor((y+r)/T);
  return solid(a,c)||solid(b,c)||solid(a,d)||solid(b,d);
}
function move(o,dx,dy,r){
  if(!blocked(o.x+dx,o.y,r))o.x+=dx;
  if(!blocked(o.x,o.y+dy,r))o.y+=dy;
}
function los(x1,y1,x2,y2){
  const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/10);
  for(let i=1;i<n;i++){const k=i/n;if(solid(Math.floor((x1+(x2-x1)*k)/T),Math.floor((y1+(y2-y1)*k)/T)))return false}
  return true;
}

function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,Math.max(0,w),h,r);else ctx.rect(x,y,Math.max(0,w),h);ctx.fill()}
