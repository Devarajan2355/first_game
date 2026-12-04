// settings.js - pause menu (Esc / P / button), volume, vibration, performance mode, auto-pause
function saveSet(){try{localStorage.setItem('sa_set',JSON.stringify(SET))}catch(e){}}
const pm=document.createElement('div');pm.id='pause';pm.className='ov hide';pm.style.zIndex=10;
document.body.appendChild(pm);
function pauseUI(){
  pm.innerHTML='<h1>PAUSED</h1><p>E takedown  |  Q smoke  |  F EMP  |  Esc pause</p>';
  const add=(txt,fn)=>{const b=document.createElement('button');b.textContent=txt;b.onclick=fn;pm.appendChild(b)};
  add('Resume',resume);
  add('Volume: '+Math.round(SET.vol*100)+'%',()=>{SET.vol=SET.vol>.7?.6:SET.vol>.4?.3:SET.vol>.1?0:1;if(master)master.gain.value=SET.vol;saveSet();pauseUI()});
  add('Vibration: '+(SET.vib?'On':'Off'),()=>{SET.vib=!SET.vib;saveSet();pauseUI()});
  add('Performance mode: '+(SET.perf?'On':'Off'),()=>{SET.perf=!SET.perf;saveSet();rs();pauseUI()});
  add('Quit to menu',()=>{pm.classList.add('hide');showMenu()});
}
function pause(){if(state!=='play')return;releaseAll();state='pause';pauseUI();pm.classList.remove('hide')}
function resume(){if(state!=='pause')return;pm.classList.add('hide');state='play';last=performance.now()}
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p'||e.key==='P'){state==='pause'?resume():pause()}});
addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
