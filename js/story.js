// story.js - a story for the game: Agent Kira, handler Nova, partner Ren, villain Director Vex of the Umbra syndicate.
// Fictional places (no real countries), a short briefing before each mission, a debrief on the result screen,
// chapters of 5 missions (every 5th is a boss) and Vex taunts when you fail. Missions, AI and scoring are untouched.
// Pause menu -> "Story: On/Off" switches back to the original country names and trivia.
(function(){
const AGENT='Kira',HAND='Nova',VIL='Vex',PARTNER='Ren';
const LOC=[{name:'Dunmark Basin',op:'Operation Amber Dust'},{name:'Port Halcyon',op:'Operation Steel Tide'},{name:'Frostgate',op:'Operation White Static'}];
const CHAP=['Static','Silent Tide','The Black Sun'];

// ---- briefings (before the mission) and debriefs (result screen). {loc} = the place you picked ----
const BRIEF={
 1:"Agent Kira, this is Nova. Ren's last signal came from {loc}. Find the blue terminal, hack the vault and take the files. Keep it quiet.",
 2:"The files show Umbra moving cargo through {loc}. Grab the documents, but the base locks down once you do. You'll have to run.",
 3:"Umbra holds Dr. Imo here. She built their security system and knows where Ren is. Free her and bring her to extraction.",
 4:"Umbra hides its signal in these relay towers. Plant a charge on every one and Ren's location will show up.",
 5:"Commander Rook guards the data core, and he's Director Vex's right hand. Take him down, then take the files.",
 6:"Dr. Imo cracked the files. Director Vex is building vaults across the region, and the next one is in {loc}. Get in and get out fast.",
 7:"It's him. Ren is alive and held in this base. Don't leave without him.",
 8:"Ren says Umbra's lights run through these towers. Plant the charges and their power grid goes dark.",
 9:"Vex keeps a private ledger in this vault. It proves who is behind Umbra. Move quickly, they know we're close.",
 10:"Gale is Vex's pilot and enforcer, and he's guarding the other half of the ledger. Beat him and we can finish this.",
 11:"Umbra took Dr. Imo's little sister Mira to keep her working for them. Bring Mira out safely.",
 12:"Vex's last machine, the Black Sun, runs through these towers. Plant the charges and switch it off.",
 13:"The Black Sun's launch codes are in this vault. Grab them before Vex changes them.",
 14:"Vex knows we're coming and she's moving everything. Take the last files, then run before the base seals.",
 15:"This is it, Kira. Director Vex is in the core room. Beat her and Umbra is finished."
};
const DEB={
 1:"The vault held Ren's tag. He was here, and alive. Nova is tracing where they took him.",
 2:"The files name one person: Director Vex. Her name is on every Umbra order.",
 3:"Dr. Imo is safe. She says Ren is alive, and she'll decode Umbra's files for us.",
 4:"The towers are down, and Ren's location just lit up. We're close.",
 5:"Chapter 1 complete! Rook is down. Vex sends a message: \"You're brave, little agent. It won't help.\"",
 6:"Imo found a new name in the files: Gale, Vex's enforcer. Ren is in the next base.",
 7:"Ren is free! He says Vex's plan is the Black Sun, a machine that blacks out whole cities.",
 8:"Their power grid is dark. Ren and Nova are mapping Vex's last hideout.",
 9:"The ledger proves that Vex runs Umbra. One more fight to go in this chapter.",
 10:"Chapter 2 complete! Gale is down. Vex whispers: \"Come and find me, Kira.\"",
 11:"Mira is safe, and Dr. Imo is crying with relief. She'll help us take the Black Sun apart.",
 12:"The Black Sun has no power. It can't launch, but Vex is still out there.",
 13:"We have the launch codes. Nova locked the Black Sun for good.",
 14:"The last files point to one place: Vex's core room. Rest up, Kira. You'll need it.",
 15:"Story complete! Vex is beaten, Umbra is finished and Ren is home. The missions never stop though, and Nova already has new contracts."
};
// after the story ends: new contracts
const GB={
 steal:["New contract from Nova: a leftover Umbra cell hides files in {loc}. Hack the vault and bring them out.","An old Umbra vault in {loc} is still locked. Open it and grab the documents."],
 timed:["Nova here. Grab the documents in {loc}, but the alarm is set to trigger. Be fast.","The base in {loc} seals itself once the files are gone. Take them and run."],
 rescue:["Someone is trapped in {loc}. Find them and bring them to extraction.","A civilian is being held in {loc}. Free them and get out together."],
 sabotage:["Umbra left transmitters in {loc}. Plant a charge on each one.","Nova needs {loc} silenced. Plant the charges on every tower."],
 boss:["A tough Umbra commander holds {loc}. Beat him to get the files.","This one won't go down easily. Defeat the commander, then take the files."]
};
const GD=["Another Umbra hideout is closed. Nova is already picking the next contract.","Nice work, Kira. Umbra loses another base.","Ren sends his thanks, and a very bad joke.","The files point to a new target. Stay sharp."];
const TAUNT=["Better luck next time, little agent.","Umbra never sleeps, Kira.","Is that all you have?","Try again. I'll be waiting.","You were so close."];

const typeOf=()=>MS.type;
const pick=a=>a[(lvl+cIdx)%a.length];
const sub=s=>s.replace(/\{loc\}/g,COUNTRIES[cIdx].name);
const chapter=l=>{const n=Math.ceil(l/5);return'Chapter '+n+': '+(CHAP[n-1]||'New Contracts')};
const brief=()=>sub(BRIEF[lvl]||pick(GB[typeOf()]||GB.steal));
const debrief=()=>sub(DEB[lvl]||pick(GD));

// ---- seen briefings are skipped when you replay a mission ----
let SEEN={};try{SEEN=JSON.parse(localStorage.getItem('sa_story')||'{}')}catch(e){}
const saveSeen=()=>{try{localStorage.setItem('sa_story',JSON.stringify(SEEN))}catch(e){}};

function queueBrief(){
  if(SET.story===false||(typeof DAILY!=='undefined'&&DAILY))return;
  const L=lvl,C=cIdx;
  setTimeout(()=>{                       // runs after the caller has set state='play'
    if(state!=='play'||L!==lvl||C!==cIdx||(typeof TUT!=='undefined'&&TUT.on))return;
    const k=C+':'+L;if(SEEN[k])return;SEEN[k]=1;saveSeen();
    showMsg(MT_TITLE[typeOf()],chapter(L)+'  |  Mission '+L+'\n\n'+HAND+': '+brief(),'Begin',()=>{state='play';$('msg').classList.add('hide');last=performance.now()});
  },0);
}

// ---- switch between story names and the original country names ----
function applyNames(){
  const on=SET.story!==false;
  COUNTRIES.forEach((c,i)=>{c.name=on?LOC[i].name:ORIG[i].name;c.op=on?LOC[i].op:ORIG[i].op});
  if(typeof BANK!=='undefined')BANK.c=on?[[],[],[]]:ORIGC;          // real-country trivia only makes sense with real countries
  [...$('list').children].forEach((b,i)=>{b.innerHTML=COUNTRIES[i].name+'<small>'+COUNTRIES[i].op+'</small>'});
  const p=$('menu').querySelector('p');
  if(p)p.textContent=on?'Agent Kira is hunting the Umbra syndicate and her missing partner Ren. Steal the files, free the prisoners and reach extraction. Choose a location:':ORIGP;
  if(typeof refreshMenu==='function')refreshMenu();
}
let ORIG,ORIGC,ORIGP;

function install(){
  if(install.done)return;install.done=true;
  ORIG=COUNTRIES.map(c=>({name:c.name,op:c.op,fact:c.fact}));ORIGC=typeof BANK!=='undefined'?BANK.c:null;
  const p0=$('menu').querySelector('p');ORIGP=p0?p0.textContent:'';
  COUNTRIES.forEach((c,i)=>Object.defineProperty(c,'fact',{configurable:true,enumerable:true,get(){return SET.story===false?ORIG[i].fact:debrief()}}));
  if(typeof MT_TITLE!=='undefined'){
    const d=MT_TITLE.rescue;
    Object.defineProperty(MT_TITLE,'rescue',{configurable:true,enumerable:true,get(){return SET.story===false?d:(lvl===7?'RESCUE REN':lvl===3?'RESCUE DR. IMO':lvl===11?'RESCUE MIRA':'RESCUE THE PRISONER')}});
  }
  applyNames();
  const _sl=startLevel;startLevel=function(){const r=_sl.apply(this,arguments);queueBrief();return r};
  const _sm=showMsg;
  showMsg=function(title,text,btn,fn,opts){
    if(SET.story!==false&&title==='MISSION FAILED')text+='\n\n'+VIL+': "'+TAUNT[Math.floor(Math.random()*TAUNT.length)]+'"';
    return _sm.call(this,title,text,btn,fn,opts);
  };
  const _pu=pauseUI;
  pauseUI=function(){
    _pu();
    const b=document.createElement('button');
    b.textContent='Story: '+(SET.story===false?'Off':'On');
    b.onclick=()=>{SET.story=SET.story===false;saveSet();applyNames();pauseUI()};
    pm.insertBefore(b,pm.lastChild);
  };
}
// install after the other scripts' load hooks (progression.js builds the menu on load)
const go=()=>setTimeout(install,0);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
