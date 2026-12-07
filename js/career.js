// career.js - permanent career: XP and ranks, lifetime stats, a Career screen in the main menu,
// and a touch-button size setting in the pause menu (phones).
// XP: +10 per guard down, +100 +10/mission-number per mission won (+100 more if never spotted), +20 for a failed mission.
// Harder difficulties give more XP (same multiplier as credits). Every rank-up pays 200 credits.
// Saved in localStorage 'sa_career'. Needs core2.js.
(function(){
if(!window.SA){console.warn('career.js needs core2.js');return}
const RANKS=[['Recruit',0],['Operative',500],['Agent',1500],['Specialist',3000],['Elite',6000],['Ghost',10000],['Legend',20000]];
let C={kills:0,won:0,lost:0,stealth:0,secs:0,xp:0};
try{Object.assign(C,JSON.parse(localStorage.getItem('sa_career')||'{}'))}catch(e){}
let dirty=false;
const save=()=>{if(!dirty)return;dirty=false;try{localStorage.setItem('sa_career',JSON.stringify(C))}catch(e){}};
const rankOf=xp=>{let r=0;RANKS.forEach((x,i)=>{if(xp>=x[1])r=i});return r};
const tut=()=>typeof TUT!=='undefined'&&TUT.on;
const cr=()=>(typeof DIFF!=='undefined'&&DIFF&&DIFF.cr)||1;
window.CAREER={data:()=>C,rank:()=>RANKS[rankOf(C.xp)][0]};

function gain(base){
  if(base<=0)return '';
  const before=rankOf(C.xp);C.xp+=Math.round(base*cr());dirty=true;
  const after=rankOf(C.xp);
  if(after>before){
    SV.cr+=200*(after-before);try{saveGame()}catch(e){}
    pop('RANK UP: '+RANKS[after][0],'#ffd84d');
    return '\nRank up: '+RANKS[after][0]+' +200 credits';
  }
  return '';
}
SA.on('kill',()=>{if(tut())return;C.kills++;gain(10)});
SA.on('tick',dt=>{C.secs+=dt;dirty=true});

function fmtTime(s){const m=Math.floor(s/60);return m>=60?Math.floor(m/60)+'h '+(m%60)+'m':m+'m'}

function install(){
  if(install.done)return;install.done=true;
  const _sm=showMsg;
  showMsg=function(title,text,btn,fn,opts){
    if(!tut()){
      try{
        if(title==='MISSION COMPLETE'){C.won++;let b=100+lvl*10;if(!spotted){C.stealth++;b+=100}text+=gain(b)}
        else if(title==='MISSION FAILED'){C.lost++;text+=gain(20)}
        save();paintBtn();
      }catch(err){console.error('career',err)}
    }
    return _sm.call(this,title,text,btn,fn,opts);
  };
  setInterval(save,15000);addEventListener('pagehide',save);

  // ---- main menu: Career button + screen ----
  const el=(tag,css,txt,p)=>{const x=document.createElement(tag);if(css)x.style.cssText=css;if(txt!==undefined)x.textContent=txt;if(p)p.appendChild(x);return x};
  const ov=el('div',undefined,undefined,document.body);ov.id='career';ov.className='ov hide';ov.style.zIndex=9;
  function ui(){
    ov.innerHTML='';
    const r=rankOf(C.xp),cur=RANKS[r],nxt=RANKS[r+1];
    el('h1','font-size:26px','CAREER',ov);
    el('h2',undefined,'Rank: '+cur[0],ov);
    const bar=el('div','width:290px;max-width:90vw;height:8px;background:#1b2a36;border-radius:4px;overflow:hidden',undefined,ov);
    el('div','height:100%;background:#ffd84d;width:'+(nxt?Math.min(100,(C.xp-cur[1])/(nxt[1]-cur[1])*100):100)+'%',undefined,bar);
    el('p',undefined,nxt?'XP: '+C.xp+' / '+nxt[1]:'XP: '+C.xp,ov);
    if(!nxt)el('p',undefined,'Max rank',ov);
    el('p',undefined,['Kills: '+C.kills,'Missions won: '+C.won,'Missions failed: '+C.lost,'Stealth missions: '+C.stealth,'Time played: '+fmtTime(C.secs)].join('\n'),ov);
    el('button',undefined,'Back',ov).onclick=()=>ov.classList.add('hide');
    if(typeof scrollable==='function')scrollable(ov);
  }
  const btn=document.createElement('button');
  btn.onclick=()=>{ui();ov.classList.remove('hide')};
  function paintBtn(){btn.innerHTML='Career<small>Rank: '+RANKS[rankOf(C.xp)][0]+'</small>'}
  paintBtn();
  const box=(typeof mArm!=='undefined'&&mArm&&mArm.parentElement)||null;
  if(box)box.insertAdjacentElement('afterend',btn);else $('list').insertAdjacentElement('afterend',btn);

  // ---- pause menu: touch button size ----
  const TS=[['Small',.85],['Medium',1],['Large',1.2]];
  const ti=()=>{const i=TS.findIndex(x=>x[1]===SET.tsz);return i<0?1:i};
  function applySize(){
    if(typeof cbox==='undefined')return;
    for(const b of cbox.children){if(b.style.left)continue;b.style.transformOrigin='right bottom';b.style.transform='scale('+TS[ti()][1]+')'}
  }
  applySize();
  const _pu=pauseUI;
  pauseUI=function(){
    _pu();
    if(typeof TOUCH==='undefined'||!TOUCH)return;
    const b=document.createElement('button');
    b.textContent='Touch buttons: '+TS[ti()][0];
    b.onclick=()=>{SET.tsz=TS[(ti()+1)%TS.length][1];saveSet();applySize();pauseUI()};
    pm.insertBefore(b,pm.lastChild);
  };
}
const go=()=>setTimeout(install,210);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
