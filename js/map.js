// map.js - builds the base: floor texture, raised walls, shadows

const mapC=document.createElement('canvas');mapC.width=W*T;mapC.height=H*T;
function buildMap(){
  const m=mapC.getContext('2d'),C=COUNTRIES[cIdx];
  m.clearRect(0,0,mapC.width,mapC.height);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const h=(Math.imul(x+3,73856093)^Math.imul(y+5,19349663))>>>0,px=x*T,py=y*T;
    m.fillStyle=(x+y)&1?C.fa:C.fb;m.fillRect(px,py,T,T);
    const fs=FLR[y*W+x];
    if(fs===1){m.fillStyle='rgba(255,255,255,.05)';m.fillRect(px+4,py+4,T-8,T-8)}
    else if(fs===2){m.fillStyle='rgba(120,160,255,.07)';m.fillRect(px,py,T,T);m.fillStyle='rgba(0,0,0,.18)';m.fillRect(px,py+(T>>1),T,2)}
    else if(fs===3){m.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<T;k+=8)m.fillRect(px,py+k,T,2)}
    for(let i=0;i<5;i++){m.fillStyle=(h>>i)&1?'rgba(255,255,255,.05)':'rgba(0,0,0,.14)';m.fillRect(px+((h>>(i*3))&31),py+((h>>(i*2+1))&31),2+(i&1)*2,2)}
    m.strokeStyle='rgba(0,0,0,.2)';m.strokeRect(px+.5,py+.5,T-1,T-1);
  }
  for(let i=0;i<70;i++){
    const h=Math.imul(i+7,2654435761)>>>0,x=1+h%30,y=1+(h>>>8)%20;
    if(solid(x,y))continue;
    m.globalAlpha=.08;m.fillStyle=C.edge;m.beginPath();m.ellipse(x*T+((h>>>4)&31),y*T+((h>>>12)&31),10+h%14,5+h%7,0,0,6.283);m.fill();
  }
  m.globalAlpha=1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(!solid(x,y))continue;const v=grid[y*W+x];
    const px=x*T,py=y*T;
    if(!solid(x+1,y)){m.fillStyle='rgba(0,0,0,.35)';m.fillRect(px+T,py,7,T)}
    if(!solid(x,y+1)){m.fillStyle='rgba(0,0,0,.4)';m.fillRect(px,py+T,T,8)}
    m.fillStyle=v===2?'#7a2e2e':(v===3?'#8a6a3a':C.wall);m.fillRect(px,py-6,T,T);
    m.fillStyle='rgba(255,255,255,.06)';m.fillRect(px+3,py-3,T-6,T-8);
    if(v===3){m.strokeStyle='rgba(0,0,0,.4)';m.lineWidth=2;m.strokeRect(px+4,py-2,T-8,T-8);m.beginPath();m.moveTo(px+4,py-2);m.lineTo(px+T-4,py+T-10);m.moveTo(px+T-4,py-2);m.lineTo(px+4,py+T-10);m.stroke()}
    if(v===2){m.fillStyle='#ffd84d';m.fillRect(px+T/2-4,py+T/2-10,8,8)}
    if(!solid(x,y+1)){m.fillStyle='rgba(0,0,0,.4)';m.fillRect(px,py+T-6,T,6)}
    m.fillStyle=C.edge;m.globalAlpha=.35;m.fillRect(px,py-6,T,2);m.globalAlpha=1;
  }
}
