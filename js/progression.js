// progression.js - credits + weapon unlocks, achievements, daily seeded mission, per-country best, difficulty
// Works in any script order: all hooks are installed on window 'load', after every other script has run.
let SV={cr:0,weapon:'pistol',own:['pistol'],ach:{},cb:{},diff:1,daily:{}};
try{Object.assign(SV,JSON.parse(localStorage.getItem('sa_save')||'{}'))}catch(e){}
function saveGame(){try{localStorage.setItem('sa_save',JSON.stringify(SV))}catch(e){}}
const DIFFS=[{n:'Recruit',dmg:.6,sight:.85,cr:.8},{n:'Agent',dmg:1,sight:1,cr:1},{n:'Ghost',dmg:1.5,sight:1.15,cr:1.6}];
let DIFF=DIFFS[SV.diff]||DIFFS[1],DAILY=false,RUN={paid:0,k:0,t0:0},mDaily,mArm,mDiff,sh;

// ---- weapons (bought with credits) ----
const WEAP=[
 {id:'pistol',name:'Spy Pistol',cost:0,desc:'Balanced',d:{}},
 {id:'silenced',name:'Silenced Pistol',cost:300,desc:'Silent shots, a bit slower',d:{damage:40,rate:.2,sil:true}},
 {id:'smg',name:'SMG',cost:600,desc:'Very fast fire, light damage',d:{damage:30,rate:.09,pickup:25}},
 {id:'shotgun',name:'Shotgun',cost:900,desc:'5 pellets, deadly up close',d:{damage:35,rate:.6,pellets:5,speed:560}}
];
function applyLoadout(){
  const w=WEAP.find(w=>w.id===SV.weapon)||WEAP[0];
  Object.assign(GUN,{pellets:1,sil:false},w.d);GUN.name=w.name;RUN.paid=0;
}
function tryFireNew(aon){   // replaces gun.js tryFire (adds shotgun pellets)
  if((mouse.down||aon||keys[' '])&&P.cd<=0&&ammo>0){
    ammo--;sfx('shot');if(!GUN.sil)makeNoise(P.x,P.y,380);P.cd=GUN.rate;P.fl=.06;shake=Math.max(shake,1.5);
    const n=GUN.pellets||1;
    for(let i=0;i<n;i++){const a=P.a+(n>1?(i-(n-1)/2)*.12:0);B.push({x:P.x+Math.cos(P.a)*16,y:P.y+Math.sin(P.a)*16,vx:Math.cos(a)*GUN.speed,vy:Math.sin(a)*GUN.speed})}
  }
}

// ---- achievements ----
const ACH={ghost:['Ghost','Finish a mission without being spotted'],pacifist:['Pacifist','Finish a mission with zero kills'],speed:['Speed Run','Finish a mission in under 75 seconds'],boss:['Commander Down','Beat a boss mission'],vet:['Veteran','Complete mission 10']};
function grant(id,ok,lines){if(!ok||SV.ach[id])return;SV.ach[id]=1;SV.cr+=100;lines.push('\nAchievement: '+ACH[id][0]+' +100 credits')}
function payout(lines){
  const g=Math.max(0,Math.floor((score-RUN.paid)*DIFF.cr/10));RUN.paid=score;SV.cr+=g;
  const c=COUNTRIES[cIdx].name;if(score>(SV.cb[c]||0))SV.cb[c]=score;
  if(DAILY){const d=today();if(score>(SV.daily[d]||0))SV.daily[d]=score}
  saveGame();refreshMenu();
  return '\nCredits +'+g+' (total '+SV.cr+')'+lines.join('');
}
// ---- daily mission: same seed for everyone on the same (UTC) date ----
function today(){return new Date().toISOString().slice(0,10)}
function seedOf(s){let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
function refreshMenu(){
  if(!mDaily)return;
  [...$('list').children].forEach((b,i)=>{const s=b.querySelector('small'),c=COUNTRIES[i];if(s)s.textContent=c.op+(SV.cb[c.name]?'  |  Best '+SV.cb[c.name]:'')});
  const d=SV.daily[today()];
  mDaily.innerHTML='Daily mission<small>Same map for everyone today'+(d?'  |  Best '+d:'')+'</small>';
  mArm.innerHTML='Armory &amp; achievements<small>Credits: '+SV.cr+'</small>';
  mDiff.innerHTML='Difficulty: '+DIFF.n+'<small>Tap to change (Ghost pays most credits)</small>';
}
// scrollable overlays that stay centred when they fit
function scrollable(el){el.style.justifyContent='flex-start';el.style.overflowY='auto';el.firstElementChild.style.marginTop='auto';el.lastElementChild.style.marginBottom='auto'}
function shopUI(){
  sh.innerHTML='<h1 style="font-size:26px">ARMORY</h1><p>Credits: '+SV.cr+'</p>';
  for(const w of WEAP){
    const own=SV.own.includes(w.id),eq=SV.weapon===w.id,b=document.createElement('button');
    b.innerHTML=(eq?'&#10003; ':'')+w.name+'<small>'+w.desc+(own?'':'  |  '+w.cost+' credits')+'</small>';
    b.style.opacity=own||SV.cr>=w.cost?1:.45;
    b.onclick=()=>{if(own)SV.weapon=w.id;else if(SV.cr>=w.cost){SV.cr-=w.cost;SV.own.push(w.id);SV.weapon=w.id}saveGame();refreshMenu();shopUI()};
    sh.appendChild(b);
  }
  const p=document.createElement('p');p.textContent='Achievements (+100 credits each)\n'+Object.keys(ACH).map(k=>(SV.ach[k]?'\u2714 ':'\u2716 ')+ACH[k][0]+' - '+ACH[k][1]).join('\n');sh.appendChild(p);
  const back=document.createElement('button');back.textContent='Back';back.onclick=()=>sh.classList.add('hide');sh.appendChild(back);
  scrollable(sh);
}

function installProgression(){
  if(installProgression.done)return;installProgression.done=true;
  tryFire=tryFireNew;
  // hooks: count kills, reset per-mission stats, add credits/achievements to the result screen
  const _ok=onKill;onKill=function(){RUN.k++;_ok()};
  const _rf=resetFeel;resetFeel=function(){_rf();RUN.k=0;RUN.t0=t};
  const _sm=showMsg;
  showMsg=function(title,text,btn,fn,opts){
    let extra='';
    try{
      if(title==='MISSION COMPLETE'){
        const l=[];grant('ghost',!spotted,l);grant('pacifist',RUN.k===0,l);grant('speed',t-RUN.t0<75,l);grant('boss',MS.type==='boss',l);grant('vet',lvl>=10,l);
        extra=payout(l);
      }else if(title==='MISSION FAILED')extra=payout([]);
    }catch(e){console.error('progression error',e)}
    _sm(title,text+extra,btn,fn,opts);   // the result screen always appears
  };
  const _sl=startLevel;
  startLevel=function(){
    if(!DAILY)return _sl();
    const o=Math.random;Math.random=mulberry(seedOf(today())+lvl*7919);
    try{_sl()}finally{Math.random=o}
  };
  // crash guard: an error in one frame is logged instead of killing the game loop
  const guard=(name,f)=>function(){try{return f.apply(this,arguments)}catch(e){console.error(name+' error',e);if(!installProgression.warned){installProgression.warned=1;toast('Script error - open console (F12)')}}};
  const _u=update;update=guard('update',_u);
  const _d=draw;draw=guard('draw',_d);
  // menu: daily, armory, difficulty
  const box=document.createElement('div');box.style.cssText='display:flex;flex-direction:column;gap:10px';
  const mbtn=fn=>{const b=document.createElement('button');b.onclick=fn;box.appendChild(b);return b};
  mDaily=mbtn(()=>{DAILY=true;newGame(seedOf(today())%3)});
  mArm=mbtn(()=>{shopUI();sh.classList.remove('hide')});
  mDiff=mbtn(()=>{SV.diff=(SV.diff+1)%3;DIFF=DIFFS[SV.diff];saveGame();refreshMenu()});
  $('list').insertAdjacentElement('afterend',box);
  $('list').addEventListener('click',()=>{DAILY=false},true);   // picking a country = normal run
  sh=document.createElement('div');sh.id='shop';sh.className='ov hide';document.body.appendChild(sh);
  scrollable($('menu'));scrollable($('msg'));refreshMenu();
}
if(document.readyState==='complete')installProgression();else addEventListener('load',installProgression);
