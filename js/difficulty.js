// difficulty.js - four modes: Easy, Medium, Hard, Extreme (replaces the old Recruit / Agent / Ghost switch).
// Medium is the classic game. Each mode changes how hard the guards hit, how many of them there are to deal with,
// how fast they are, how tough, how far they see, how much you heal, your health/ammo, hacking time and the credits you earn.
// Your saved difficulty carries over: old Recruit -> Easy, Agent -> Medium, Ghost -> Hard. Pick the mode on the main menu.
(function(){
const MODES=[
 {n:'Easy',   tag:'Rookie',  c:'#4dffb8',d:'Slower, weaker guards. Extra health and ammo, more time to hack.',      dmg:.5, sight:.8, cr:.7, hp:1.5,gspd:.85,ghp:.8, qt:.6, heal:50,ammo:45,rf:0},
 {n:'Medium', tag:'Agent',   c:'#4dd2ff',d:'The classic game.',                                                     dmg:1,  sight:1,  cr:1,  hp:1,  gspd:1,  ghp:1,  qt:1,  heal:25,ammo:30,rf:1},
 {n:'Hard',   tag:'Veteran', c:'#ff9a4d',d:'Faster, tougher guards, less healing, tighter hacking, reinforcements.', dmg:1.4,sight:1.15,cr:1.5,hp:1,  gspd:1.15,ghp:1.3,qt:1.25,heal:15,ammo:30,rf:2},
 {n:'Extreme',tag:'Ghost',   c:'#ff4d5e',d:'Deadly. Guards hit twice as hard, see farther and you never heal between missions.',dmg:2,sight:1.3,cr:2.5,hp:.8,gspd:1.3,ghp:1.6,qt:1.5,heal:0,ammo:20,rf:3}
];

function install(){
  if(install.done)return;install.done=true;
  DIFFS.length=0;MODES.forEach(m=>DIFFS.push(m));          // progression.js reads DIFFS[SV.diff]
  SV.diff=Math.min(Math.max(+SV.diff||0,0),MODES.length-1);DIFF=DIFFS[SV.diff];

  // ---- main menu: one button per mode, selected one is filled ----
  const box=document.createElement('div');box.style.cssText='display:flex;flex-direction:column;align-items:center;gap:6px';
  const row=document.createElement('div');row.style.cssText='display:flex;gap:6px';
  const lab=document.createElement('p');box.appendChild(row);box.appendChild(lab);
  const btns=MODES.map((m,i)=>{
    const b=document.createElement('button');b.textContent=m.n;b.style.cssText='width:68px;min-width:0;padding:9px 2px;font-size:13px;border-color:'+m.c;
    b.onclick=()=>{SV.diff=i;DIFF=DIFFS[i];saveGame();paint()};row.appendChild(b);return b;
  });
  function paint(){
    btns.forEach((b,i)=>{const on=i===SV.diff;b.style.background=on?MODES[i].c:'#0e1a24';b.style.color=on?'#05070a':'#e8f1ff'});
    const m=MODES[SV.diff];lab.textContent=m.n+' ('+m.tag+'): '+m.d+'  Credits x'+m.cr;
  }
  mDiff.style.display='none';mDiff.insertAdjacentElement('afterend',box);paint();

  // ---- what the mode changes while you play ----
  const _sl=startLevel;
  startLevel=function(){
    const h0=hp,r=_sl.apply(this,arguments),D=DIFF;
    if(lvl===1){maxHp=Math.round(100*D.hp);hp=maxHp;if(D.ammo!==30)ammo=D.ammo}   // new game: your starting health and ammo
    else{hp=Math.min(maxHp,h0+D.heal);if(D.ammo>30)ammo=Math.max(ammo,D.ammo)}      // later missions: healing between missions
    for(const e of E){e.hp=Math.round(e.hp*D.ghp);e.mh=e.hp;e.spd=(e.spd||1)*D.gspd}  // guards and bosses
    return r;
  };
  const _uq=updateQuiz;                                      // hacking / quiz timers run slower on Easy, faster on Extreme
  updateQuiz=function(dt){return _uq.call(this,dt*DIFF.qt)};
  const _dm=drawMission;                                     // small mode tag under the mission text
  drawMission=function(w,h){
    _dm.apply(this,arguments);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.textAlign='left';ctx.textBaseline='top';ctx.font='bold 11px system-ui,sans-serif';
    ctx.fillStyle=DIFF.c;ctx.fillText('['+DIFF.n.toUpperCase()+']',10,202);
  };
}
// install last so that its wrappers are the outermost ones
const go=()=>setTimeout(install,50);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
