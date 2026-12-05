// tutorial.js - guided 1-minute mission: no guards, a harmless grey dummy, on-screen steps + arrow to the target
let TUT={on:false,step:0,turn:0,dist:0,smoked:false,lastS:0,la:0,lx:0,ly:0},tutBtn=null,tutDone=false;
try{tutDone=localStorage.getItem('sa_tut')==='1'}catch(e){}
const IS_TOUCH=()=>typeof TOUCH!=='undefined'&&TOUCH;
function tutText(i){
  return [
   IS_TOUCH()?'Drag the right side of the screen to look around':'Move the mouse (click first) to look around',
   IS_TOUCH()?'Move with the left thumb':'Move with W A S D',
   IS_TOUCH()?'Hold the fire button to shoot the grey dummy':'Click to shoot the grey dummy',
   IS_TOUCH()?'Tap the smoke button to throw smoke':'Press Q to throw a smoke grenade',
   'Walk to the blue terminal and hack it (hint button helps)',
   'Vault open! Grab the golden document',
   'Return to the green extraction circle'
  ][i];
}
function tutTarget(){
  const s=TUT.step;
  if(s===2)return E.find(e=>e.tut);
  if(s===4)return term;if(s===5)return doc;if(s===6)return exit;
  return null;
}
function startTutorial(){
  if(typeof DAILY!=='undefined')DAILY=false;
  newGame(0);                                   // wrapper below clears TUT.on, so set it after
  E.length=0;
  if(typeof CAM!=='undefined')CAM.length=0;
  if(typeof LAS!=='undefined')LAS.length=0;
  if(typeof SN!=='undefined')SN.length=0;
  const p=(typeof spot==='function'&&spot([]))||{x:P.x+150,y:P.y};
  E.push({x:p.x,y:p.y,a:0,pts:[p.x,p.y,p.x,p.y],tg:1,hp:100,mh:100,st:0,lost:0,cd:99,fl:0,spd:1,col:'#7a7a7a',tut:true});
  TUT={on:true,step:0,turn:0,dist:0,smoked:false,lastS:GD.smoke,la:P.a,lx:P.x,ly:P.y};
  toast('TUTORIAL');
}
function tutTick(){
  const d=P.a-TUT.la;TUT.turn+=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));TUT.la=P.a;
  TUT.dist+=Math.hypot(P.x-TUT.lx,P.y-TUT.ly);TUT.lx=P.x;TUT.ly=P.y;
  if(GD.smoke<TUT.lastS)TUT.smoked=true;TUT.lastS=GD.smoke;
  const ok=[()=>TUT.turn>1.5,()=>TUT.dist>240,()=>!E.some(e=>e.tut),()=>TUT.smoked,()=>term.done,()=>hasDoc];
  while(TUT.step<6&&ok[TUT.step]())TUT.step++;
}
// finishing the tutorial gives no score or credits
function tutFinish(){
  if(TUT.step<6||!hasDoc||Math.hypot(exit.x-P.x,exit.y-P.y)>=34)return false;
  TUT.on=false;tutDone=true;try{localStorage.setItem('sa_tut','1')}catch(e){}
  if(tutBtn)tutBtn.innerHTML='Tutorial &#10003;<small>Replay the guided mission</small>';
  sfx('win');
  showMsg('TUTORIAL COMPLETE','You know the basics!\nTip: E silently takes down a guard from behind, F fires an EMP, and every 5th mission is a boss fight.','Start playing',()=>newGame(0));
  return true;
}
function drawTut(w,h){
  if(!TUT.on)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const msg=tutText(TUT.step);
  ctx.font='bold 14px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const tw=Math.min(w-20,ctx.measureText(msg).width+28);
  ctx.fillStyle='rgba(0,0,0,.65)';rr(w/2-tw/2,100,tw,30,8);
  ctx.fillStyle='#4dffb8';ctx.fillText(msg,w/2,115,w-30);
  ctx.fillStyle='#fff';ctx.font='12px system-ui,sans-serif';ctx.fillText('Tutorial '+(TUT.step+1)+'/7',w/2,142);
  const tg=tutTarget();
  if(tg&&typeof camR!=='undefined'){
    const dx=tg.x-P.x,dy=tg.y-P.y,co=Math.cos(camR),si=Math.sin(camR),a=Math.atan2(si*dx+co*dy,co*dx-si*dy);
    ctx.save();ctx.translate(camCx,camCy);ctx.rotate(a);ctx.fillStyle='rgba(77,255,184,.85)';
    ctx.beginPath();ctx.moveTo(80,0);ctx.lineTo(58,-11);ctx.lineTo(58,11);ctx.closePath();ctx.fill();ctx.restore();
  }
}
function installTutorial(){
  if(installTutorial.done)return;installTutorial.done=true;
  const _ng=newGame;newGame=function(){TUT.on=false;return _ng.apply(this,arguments)};
  const _u=update;
  update=function(dt){
    try{if(TUT.on&&tutFinish())return}catch(e){console.error('tutorial error',e)}
    _u.apply(this,arguments);
    if(TUT.on)try{tutTick()}catch(e){console.error('tutorial error',e)}
  };
  if(typeof drawMission==='function'){const _dm=drawMission;drawMission=function(w,h){_dm(w,h);try{drawTut(w,h)}catch(e){console.error(e)}}}
  tutBtn=document.createElement('button');
  tutBtn.innerHTML='Tutorial'+(tutDone?' &#10003;':' (start here)')+'<small>Learn the controls in a minute</small>';
  tutBtn.onclick=startTutorial;
  $('list').insertAdjacentElement('beforebegin',tutBtn);
}
if(document.readyState==='complete')installTutorial();else addEventListener('load',installTutorial);
