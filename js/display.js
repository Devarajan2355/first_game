// display.js - full screen button, landscape lock, and a "rotate your phone" screen. Works in any script order.
(function(){
  const de=document.documentElement;
  const canFS=!!(de.requestFullscreen||de.webkitRequestFullscreen);
  const isFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  const touchy=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||'ontouchstart' in window;
  let userExit=false;

  function lockLandscape(){try{const o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(()=>{})}catch(e){}}
  function unlock(){try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}}
  async function enterFS(){
    try{if(canFS&&!isFS()){const f=de.requestFullscreen||de.webkitRequestFullscreen;await f.call(de,{navigationUI:'hide'})}}catch(e){}
    lockLandscape();                       // browsers only allow the lock while in full screen
  }
  function exitFS(){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}
  function toggle(){if(isFS()){userExit=true;exitFS()}else{userExit=false;enterFS()}}

  function onFSChange(){
    if(!isFS()){userExit=true;unlock()}    // leaving full screen (button or Back) - don't force it again
    setTimeout(()=>dispatchEvent(new Event('resize')),200);   // let the canvas resize
  }
  document.addEventListener('fullscreenchange',onFSChange);
  document.addEventListener('webkitfullscreenchange',onFSChange);

  // button next to the mute button (above the pause menu so it stays clickable)
  if(canFS){
    const b=document.createElement('button');
    b.textContent='\u26F6';b.title='Full screen';
    b.style.cssText='position:fixed;bottom:10px;left:calc(50% + 30px);width:44px;min-width:0;height:36px;padding:0;font-size:18px;z-index:11;opacity:.7';
    b.onclick=toggle;document.body.appendChild(b);
  }
  // phones: the first tap anywhere goes full screen + landscape (a tap is required by the browser)
  if(touchy&&canFS)addEventListener('pointerup',()=>{if(!userExit&&!isFS())enterFS()},true);
  lockLandscape();                          // works without full screen on some browsers / installed apps

  // portrait on a touch device: show a rotate screen and pause the game
  const st=document.createElement('style');
  st.textContent='@keyframes rotphone{0%,20%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}';
  document.head.appendChild(st);
  const ro=document.createElement('div');
  ro.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#05070a;color:#e8f1ff;font-family:system-ui,sans-serif;text-align:center;z-index:20;padding:20px;box-sizing:border-box';
  ro.innerHTML='<div style="font-size:64px;animation:rotphone 2.2s ease-in-out infinite">\uD83D\uDCF1</div><h2>Rotate your phone</h2><p>Shadow Agent is played in landscape.</p>';
  document.body.appendChild(ro);
  function check(){
    try{
      const portrait=touchy&&innerHeight>innerWidth*1.05;
      ro.style.display=portrait?'flex':'none';
      if(portrait&&typeof pause==='function'&&typeof state!=='undefined'&&state==='play')pause();
    }catch(e){}
  }
  addEventListener('resize',check);
  addEventListener('orientationchange',()=>setTimeout(check,150));
  check();
})();
