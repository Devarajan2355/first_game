// custom.js - the Wardrobe screen (main menu -> Wardrobe): customise your spy with a turning 3D preview.
// Uniform, skirt, socks, shoes, glasses, headwear, bag, weapon skin and mask. Free items are always there, the rest are bought
// with credits (the same credits as weapons / skills). The look is stored by school.js ('sa_wardrobe') and used in 3D and 2D.
// Needs school.js. The preview needs the 3D view (three.js); without it the screen still works, just without the preview.
(function(){
if(!window.SA){console.warn('custom.js needs core2.js');return}
const TABS=[['style','Uniform'],['skirt','Skirt'],['socks','Socks'],['shoes','Shoes'],['glasses','Glasses'],['head','Headwear'],['bag','Bag'],['gun','Weapon'],['mask','Mask']];
const el=(tag,css,txt,p)=>{const x=document.createElement(tag);if(css)x.style.cssText=css;if(txt!==undefined)x.textContent=txt;if(p)p.appendChild(x);return x};
let ov,pvBox,PR,PS,PC,PM,raf=0,tm0=0,cat='style',msg='';

function setupPreview(){
  pvBox=el('div','width:200px;height:290px;display:flex;align-items:center;justify-content:center;border:1px solid #4dffb8;border-radius:12px;background:rgba(14,26,36,.8)');
  if(!window.SA3D||typeof THREE==='undefined'||!SCHOOL.dress){el('p','font-size:12px;padding:8px','3D preview needs three.js',pvBox);return}
  PR=new THREE.WebGLRenderer({antialias:true,alpha:true});PR.setSize(200,290);pvBox.appendChild(PR.domElement);
  PS=new THREE.Scene();PS.add(new THREE.HemisphereLight(0xffffff,0x667799,1.15));
  const dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(2,4,3);PS.add(dl);
  PC=new THREE.PerspectiveCamera(35,200/290,.1,20);PC.position.set(0,1.1,4.4);PC.lookAt(0,.95,0);
}
function rebuildPreview(){
  if(!PR)return;if(PM)PS.remove(PM);
  const K=window.SKIN||{};
  PM=SA3D.human({jk:K.jk||'#2f6bff',sk:K.sk||0x4a3470,hr:K.hr||0xff8fb3,eye:K.eye||0x35d4ff,ac:K.ac||0x4dd2ff,sock:K.sock||0x2a2f3d,shoe:K.shoe||0xf4f0e8,style:K.style||'twin'});
  SCHOOL.dress(PM);PS.add(PM);
}
function spin(){
  if(ov.classList.contains('hide')){raf=0;return}
  raf=requestAnimationFrame(spin);
  if(PM){tm0+=.016;PM.rotation.y=Math.PI+Math.sin(tm0*.8)*.7;SA3D.anim(PM,0,.016,0,0,false)}
  PR.render(PS,PC);
}
function ui(){
  ov.innerHTML='';
  el('h1','font-size:26px','WARDROBE',ov);
  el('p',undefined,'Credits: '+SV.cr,ov);
  const row=el('div','display:flex;gap:14px;justify-content:center;align-items:flex-start;flex-wrap:wrap',undefined,ov);
  row.appendChild(pvBox);
  const col=el('div','display:flex;flex-direction:column;gap:8px;align-items:center;max-width:430px',undefined,row);
  const tabs=el('div','display:flex;flex-wrap:wrap;gap:4px;justify-content:center',undefined,col);
  for(const c of TABS){
    const b=el('button','width:auto;min-width:0;padding:6px 9px;font-size:12px;border-color:'+(cat===c[0]?'#fff':'#4dffb8'),c[1],tabs);
    b.onclick=()=>{cat=c[0];msg='';ui()};
  }
  const grid=el('div','display:flex;flex-wrap:wrap;gap:6px;justify-content:center',undefined,col),sel=SCHOOL.look()[cat];
  for(const o of SCHOOL.CAT[cat]){
    const own=SCHOOL.owned(cat,o[0]),b=el('button','width:132px;min-width:0;padding:8px 4px;font-size:13px;border-color:'+(sel===o[0]?'#fff':'#4dffb8')+(cat==='skirt'?';border-left:12px solid '+o[0]:''),undefined,grid);
    b.innerHTML=(sel===o[0]?'\u2713 ':'')+o[1]+(own?'':'<small>'+o[2]+' credits</small>');
    b.style.opacity=own||SV.cr>=o[2]?1:.5;
    b.onclick=()=>{
      const r=SCHOOL.buy(cat,o[0]);
      msg=r==='poor'?'Not enough credits':'';
      if(PM)SCHOOL.dress(PM);ui();
    };
  }
  if(msg)el('p','font-size:13px;color:#ff4d5e',msg,col);
  const bar=el('div','display:flex;gap:8px',undefined,ov);
  const rs=el('button','width:140px',undefined,bar);rs.textContent='Reset';rs.onclick=()=>{SCHOOL.reset();msg='';if(PM)SCHOOL.dress(PM);ui()};
  const dn=el('button','width:140px',undefined,bar);dn.textContent='Done';dn.onclick=()=>ov.classList.add('hide');
  if(typeof scrollable==='function')scrollable(ov);
}
function open(){msg='';ov.classList.remove('hide');rebuildPreview();ui();if(PR&&!raf)spin()}

function install(){
  if(install.done)return;install.done=true;
  if(!window.SCHOOL){console.warn('custom.js needs school.js');return}
  ov=el('div',undefined,undefined,document.body);ov.id='wardrobe';ov.className='ov hide';ov.style.zIndex=9;
  try{setupPreview()}catch(err){console.error('wardrobe preview failed - screen works without it',err);PR=null;if(!pvBox)pvBox=el('div')}
  const btn=document.createElement('button');btn.innerHTML='Wardrobe<small>Customize your spy</small>';btn.onclick=open;
  const anchor=(typeof mArm!=='undefined'&&mArm)?(mArm.nextElementSibling||mArm):null;     // after the Characters button
  if(anchor)anchor.insertAdjacentElement('afterend',btn);else $('list').insertAdjacentElement('afterend',btn);
}
const go=()=>setTimeout(install,280);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
