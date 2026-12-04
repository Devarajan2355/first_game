// audio.js - every sound is synthesised in the browser (no audio files needed)
let ac=null,master=null,muted=false,stepT=0,sirenT=0,musT=0,mi=0;
function initAudio(){
  if(ac)return;
  try{const AC=window.AudioContext||window.webkitAudioContext;ac=new AC();master=ac.createGain();master.gain.value=SET.vol;master.connect(ac.destination);if(ac.resume)ac.resume()}catch(e){ac=null}
}
addEventListener('pointerdown',initAudio);addEventListener('keydown',initAudio);
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'🔇':'🔊'};
addEventListener('keydown',e=>{if(e.key==='m')$('mute').onclick()});
function tone(f0,f1,d,type,v){
  if(!ac||muted)return;
  const t0=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+d);
  g.gain.setValueAtTime(v||.1,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+d);
  o.connect(g);g.connect(master);o.start(t0);o.stop(t0+d+.02);
}
function noise(d,v,f){
  if(!ac||muted)return;
  const n=Math.floor(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
  const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=b;fl.type='lowpass';fl.frequency.value=f||2000;g.gain.value=v||.2;
  s.connect(fl);fl.connect(g);g.connect(master);s.start();
}
function arp(list,type){list.forEach((f,i)=>setTimeout(()=>tone(f,f,.16,type||'triangle',.12),i*90))}
function sfx(n){
  switch(n){
    case 'shot':noise(.09,.22,3000);tone(200,50,.09,'sawtooth',.08);break;
    case 'eshot':noise(.07,.1,1500);tone(130,50,.08,'square',.04);break;
    case 'hit':tone(420,160,.07,'square',.06);break;
    case 'kill':noise(.2,.15,900);tone(300,60,.25,'sawtooth',.1);break;
    case 'hurt':tone(160,50,.2,'sawtooth',.14);noise(.12,.12,600);break;
    case 'pick':tone(600,1200,.12,'sine',.12);break;
    case 'good':arp([523,659,784]);break;
    case 'bad':tone(180,90,.4,'sawtooth',.14);break;
    case 'vault':arp([392,523,659,784]);break;
    case 'spot':tone(900,500,.2,'square',.08);break;
    case 'laser':tone(900,120,.3,'sawtooth',.12);noise(.15,.12,4000);break;
    case 'win':arp([523,659,784,1047]);break;
    case 'lose':arp([392,330,262,196],'sawtooth');break;
  }
}
function stepSfx(dt,ml){if(ml>.1){stepT-=dt;if(stepT<=0){stepT=.3;noise(.04,.05,500)}}}
// siren while guards are alerted + a slow bass line that speeds up in danger
function audioTick(dt){
  const al=update.alert;
  if(al){sirenT-=dt;if(sirenT<=0){sirenT=.6;tone(520,820,.5,'square',.04)}}
  musT-=dt;
  if(musT<=0){const n=[110,110,131,98,110,147,131,98][mi++%8];tone(n,n,.4,'triangle',.07);if(al)tone(n*4,n*4,.08,'square',.02);musT=al?.24:.5}
}
