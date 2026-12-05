// hacks.js - language-free hacking mini-games for the terminal: memory pattern, wire connect, timing lock.
// Uses only colours + shapes (no reading), so players of any language or age can play. Winning / losing goes
// through the existing answerQuiz(), so scoring, streaks, the vault and the alarm work exactly as before.
// The trivia quiz stays: pause menu -> "Hack type" (Puzzles / Mixed / Trivia), or tap the brain button in a puzzle.
(function(){
const SYM=['\u25CF','\u25B2','\u25A0','\u25C6','\u2605','\u271A'];                       // circle, triangle, square, diamond, star, plus
const COL=['#ff4d5e','#4dd2ff','#ffd84d','#4dffb8','#c46bff','#ff9a4d'];
const HK={on:false,type:'',t:0,max:1,freeze:false,last:''};
let ov,_oq;

const el=(tag,css,txt,p)=>{const e=document.createElement(tag);if(css)e.style.cssText=css;if(txt!==undefined)e.textContent=txt;if(p)p.appendChild(e);return e};
// colour AND shape, so it also works for colour-blind players
function sym(i,size,p,fn){
  const b=el('button','width:'+size+'px;height:'+size+'px;min-width:0;padding:0;font-size:'+Math.round(size*.5)+'px;border-radius:14px;background:'+COL[i]+';color:#05070a;border:3px solid transparent;transition:opacity .1s',SYM[i],p);
  b.onpointerdown=e=>{e.preventDefault();fn()};return b;
}
function good(){try{sfx('pick')}catch(e){}}
function bad(){try{sfx('hit')}catch(e){}}

function finish(ok){
  if(!HK.on)return;
  HK.on=false;ov.classList.add('hide');
  answerQuiz(ok?'ok':null);                // quiz.js: awards score + opens the vault, or raises the alarm
  if(!ok)toast('ALARM! Hack failed');       // replaces the trivia text "Answer: ..."
}

// ---- 1. MEMORY: watch the lights, repeat the order ----
const MEM={
  init(){
    const n=Math.min(7,3+(lvl>>1));HK.max=HK.t=8+n*1.5;HK.n=n;HK.seq=[];for(let i=0;i<n;i++)HK.seq.push(rnd(0,3));
    HK.ph='show';HK.c=-.5;HK.pos=0;HK.freeze=true;HK.lit=-1;HK.lc=0;
    const g=el('div','display:grid;grid-template-columns:repeat(2,100px);gap:12px',undefined,HK.area);
    HK.btn=[0,1,2,3].map(i=>sym(i,100,g,()=>MEM.tap(i)));MEM.paint();
  },
  paint(){HK.btn.forEach((b,i)=>{const on=HK.lit===i;b.style.opacity=on?1:.4;b.style.transform=on?'scale(1.08)':'scale(1)';b.style.boxShadow=on?'0 0 24px '+COL[i]:'none'})},
  tap(i){
    if(HK.ph!=='input')return;
    HK.lit=i;HK.lc=.15;MEM.paint();
    if(i!==HK.seq[HK.pos]){bad();finish(false);return}
    good();if(++HK.pos>=HK.n)finish(true);
  },
  update(dt){
    if(HK.ph==='show'){
      HK.c+=dt;const i=Math.floor(HK.c/.7);
      if(i>=HK.n){HK.ph='input';HK.freeze=false;HK.lit=-1;HK.t=HK.max}
      else HK.lit=HK.c>=0&&(HK.c%.7)<.5?HK.seq[i]:-1;
    }else if(HK.lc>0&&(HK.lc-=dt)<=0)HK.lit=-1;
    MEM.paint();
  },
  hint(){if(HK.ph!=='input')return false;HK.ph='show';HK.c=-.3;HK.pos=0;HK.freeze=true;return true}   // replays the pattern
};

// ---- 2. WIRES: tap a left plug, then the right plug with the same colour + shape ----
const WIRE={
  init(){
    const n=lvl<3?4:lvl<6?5:6;HK.max=HK.t=10+n*3;HK.n=n;HK.done=0;HK.sel=-1;
    const L=shuffle([...Array(n).keys()]),R=shuffle([...Array(n).keys()]),css='display:flex;flex-direction:column;gap:8px';
    const row=el('div','display:flex;gap:70px',undefined,HK.area),lc=el('div',css,undefined,row),rc=el('div',css,undefined,row);
    HK.L={};HK.R={};
    L.forEach(i=>{HK.L[i]=sym(i,52,lc,()=>{if(!HK.L[i].dis){HK.sel=i;WIRE.paint()}})});
    R.forEach(i=>{HK.R[i]=sym(i,52,rc,()=>WIRE.tap(i))});
    WIRE.paint();
  },
  paint(){for(const i in HK.L){const b=HK.L[i];b.style.borderColor=HK.sel==i?'#fff':'transparent'}},
  tap(j){
    if(HK.sel<0)return;
    if(HK.sel===j){
      for(const b of[HK.L[j],HK.R[j]]){b.dis=true;b.style.opacity=.25;b.textContent='\u2713'}
      HK.sel=-1;good();if(++HK.done>=HK.n){finish(true);return}
    }else{
      HK.t-=3;HK.sel=-1;bad();const b=HK.R[j];b.style.borderColor='#ff4d5e';setTimeout(()=>{b.style.borderColor='transparent'},250);   // wrong plug costs 3 seconds
    }
    WIRE.paint();
  },
  hint(){for(const i in HK.L)if(!HK.L[i].dis){HK.sel=+i;WIRE.tap(+i);return true}return false}              // connects one wire for you
};

// ---- 3. LOCK: stop the moving bar inside the green zone, 3 times (2 misses allowed) ----
const LOCK={
  init(){
    HK.max=HK.t=25;HK.stage=0;HK.miss=0;HK.m=0;HK.dir=1;
    const bar=el('div','position:relative;width:290px;max-width:90vw;height:38px;background:#1b2a36;border-radius:8px;overflow:hidden;border:1px solid #4dffb8',undefined,HK.area);
    HK.zone=el('div','position:absolute;top:0;height:100%;background:rgba(77,255,184,.55)',undefined,bar);
    HK.mk=el('div','position:absolute;top:0;width:5px;height:100%;background:#fff;box-shadow:0 0 8px #fff',undefined,bar);
    HK.dots=el('div','font-size:26px;letter-spacing:8px',undefined,HK.area);
    const b=el('button','width:150px;height:72px;font-size:34px','\uD83D\uDD13',HK.area);b.onpointerdown=e=>{e.preventDefault();LOCK.press()};
    LOCK.next();LOCK.dots();
  },
  next(){
    const s=HK.stage,w=Math.max(.1,.26-.05*s-lvl*.004);
    HK.w=w;HK.z=.08+Math.random()*(.84-w);HK.v=.9+.3*s+lvl*.04;
    HK.zone.style.left=HK.z*100+'%';HK.zone.style.width=w*100+'%';
  },
  dots(){HK.dots.textContent='\u25CF'.repeat(HK.stage)+'\u25CB'.repeat(3-HK.stage)+'  '+'\u2716'.repeat(HK.miss)},
  press(){
    if(!HK.on||HK.type!=='lock')return;
    if(HK.m>=HK.z&&HK.m<=HK.z+HK.w){good();if(++HK.stage>=3){finish(true);return}LOCK.next()}
    else{bad();if(++HK.miss>=3){finish(false);return}}
    LOCK.dots();
  },
  update(dt){
    HK.m+=HK.dir*HK.v*dt;if(HK.m>1){HK.m=1;HK.dir=-1}else if(HK.m<0){HK.m=0;HK.dir=1}
    HK.mk.style.left='calc('+HK.m*100+'% - 2px)';
  },
  hint(){HK.v*=.6;return true}                                                                              // slows the bar
};
const GAMES={mem:MEM,wire:WIRE,lock:LOCK};

// ---- overlay + glue ----
function startHack(type){
  QZ={ans:'ok',q:'',opts:[],max:1,t:1};      // so answerQuiz() can judge it like a trivia answer
  state='quiz';HK.on=true;HK.type=type;HK.freeze=false;
  ov.innerHTML='';
  el('h1','font-size:40px;margin:0','\uD83D\uDD13',ov);
  const bw=el('div','width:290px;max-width:90vw;height:8px;background:#1b2a36;border-radius:4px;overflow:hidden',undefined,ov);
  HK.bar=el('div','height:100%;width:100%;background:#4dffb8',undefined,bw);
  HK.area=el('div','display:flex;flex-direction:column;align-items:center;gap:12px;margin:6px 0',undefined,ov);
  const row=el('div','display:flex;gap:10px',undefined,ov);
  GAMES[type].init();
  const hb=el('button','width:auto;min-width:0;padding:10px 16px','',row),upd=()=>{hb.textContent='\uD83D\uDCA1 '+HINT;hb.style.opacity=HINT>0?1:.4};
  hb.onclick=()=>{if(HINT>0&&HK.on&&GAMES[type].hint()){HINT--;upd()}};upd();
  const tb=el('button','width:auto;min-width:0;padding:10px 16px','\uD83E\uDDE0',row);          // switch to the trivia quiz instead
  tb.onclick=()=>{HK.on=false;ov.classList.add('hide');_oq()};
  ov.classList.remove('hide');
}
function tick(dt){
  const g=GAMES[HK.type];if(g.update)g.update(dt);
  if(!HK.on)return;
  if(!HK.freeze)HK.t-=dt;
  HK.bar.style.width=Math.max(0,HK.t/HK.max*100)+'%';
  if(HK.t<=0)finish(false);
}
function install(){
  if(install.done)return;install.done=true;
  ov=el('div',undefined,undefined,document.body);ov.id='hack';ov.className='ov hide';ov.style.zIndex=8;
  _oq=openQuiz;
  openQuiz=function(){
    const m=SET.hack||'puzzle';
    if(m==='trivia'||(m==='mix'&&Math.random()<.3))return _oq.apply(this,arguments);
    const names=Object.keys(GAMES).filter(k=>k!==HK.last);HK.last=names[rnd(0,names.length-1)];
    startHack(HK.last);
  };
  const _uq=updateQuiz;
  updateQuiz=function(dt){if(HK.on)tick(dt);else _uq(dt)};
  addEventListener('keydown',e=>{if(HK.on&&HK.type==='lock'&&!e.repeat&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();LOCK.press()}});
  const _pu=pauseUI,names={puzzle:'Puzzles',mix:'Mixed',trivia:'Trivia'},next={puzzle:'mix',mix:'trivia',trivia:'puzzle'};
  pauseUI=function(){
    _pu();
    const b=document.createElement('button');
    b.textContent='Hack type: '+names[SET.hack||'puzzle'];
    b.onclick=()=>{SET.hack=next[SET.hack||'puzzle'];saveSet();pauseUI()};
    pm.insertBefore(b,pm.lastChild);
  };
}
// install after every other script's own load hook has run (quizbank.js also wraps openQuiz)
const go=()=>setTimeout(install,0);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
