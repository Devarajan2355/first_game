// ui2.js - landscape interface pass. Nothing in the older files is edited.
//  * Main menu: three columns (Missions / Profile / Options) instead of one tall column.
//  * Pause menu, Skills, Armory: grids. Quiz answers: 2x2. Mission result: text on the left, buttons on the right.
//  * Phone: the action buttons sit on two tidy arcs around the FIRE button (no overlaps, thumb friendly).
//  * Everything shrinks a little on short landscape screens and respects phone notches.
// Pure layout: it moves existing elements (so every other file keeps working) and adds CSS.
(function(){
const CSS=`
.ov{padding-left:max(14px,env(safe-area-inset-left));padding-right:max(14px,env(safe-area-inset-right))}
@media (orientation:landscape) and (max-height:560px){
 .ov{gap:6px;padding-top:8px;padding-bottom:8px}
 h1{font-size:24px!important;letter-spacing:2px}
 h2{font-size:17px!important;max-width:520px!important}
 p{font-size:12px;max-width:600px;line-height:1.3}
 button{padding:7px 12px;font-size:14px}
 button small{font-size:11px}
}
#menu .mhead{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;width:min(940px,96vw);text-align:left}
#menu .mhead h1{margin:0}
#menu .mhead p{text-align:left;max-width:640px}
#menu .mcols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;width:min(940px,96vw);align-items:start}
#menu .mcol{display:flex;flex-direction:column;gap:6px;min-width:0}
#menu .mcol h3{margin:0 0 2px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#4dffb8;opacity:.85;text-align:left}
#menu .mcol button{width:100%;max-width:none}
#menu .mcol>div{width:100%}
@media (max-width:700px){#menu .mcols{grid-template-columns:1fr 1fr}}
#pause:not(.hide){display:grid;grid-template-columns:repeat(3,minmax(0,210px));justify-content:center;align-content:center;gap:8px}
#pause h1,#pause p{grid-column:1/-1}
#pause button{width:100%;max-width:none;padding:8px 6px;font-size:13px}
@media (max-width:640px){#pause:not(.hide){grid-template-columns:repeat(2,minmax(0,200px))}}
#skills:not(.hide),#shop:not(.hide){display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,270px));justify-content:center;align-content:center;gap:8px}
#skills>h1,#skills>p,#shop>h1,#shop>p{grid-column:1/-1}
#skills button,#shop button{width:100%;max-width:none;text-align:left}
#skills>button:last-child,#shop>button:last-child{grid-column:1/-1;justify-self:center;width:220px;text-align:center}
#quiz #qa{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;width:min(640px,92vw)}
#quiz #qa button{width:100%;max-width:none}
#msg:not(.hide){display:grid;grid-template-columns:minmax(0,430px) minmax(0,300px);justify-content:center;align-content:center;column-gap:22px;row-gap:8px}
#msg #mt{grid-column:1/-1;text-align:center}
#msg #mx{grid-column:1;grid-row:2/6;max-width:none;text-align:left}
#msg #opts{grid-column:2;grid-row:2;display:flex;flex-direction:column;gap:6px}
#msg #mb{grid-column:2;grid-row:3}
#msg #mb2{grid-column:2;grid-row:4}
#msg button{width:100%;max-width:none}
@media (max-width:700px){#msg:not(.hide){grid-template-columns:minmax(0,1fr)}#msg #mx,#msg #opts,#msg #mb,#msg #mb2{grid-column:1;grid-row:auto}}
@media (orientation:landscape) and (max-height:520px){#chars,#wardrobe{zoom:.82}}
`;
function injectCSS(){const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)}

// ---------------- main menu ----------------
function menuLayout(){
  const m=$('menu');if(!m||(m.dataset&&m.dataset.v2))return;
  if(m.dataset)m.dataset.v2='1';
  const mk=(cls,tag)=>{const e=document.createElement(tag||'div');e.className=cls;return e};
  const kids=[...m.children];
  const h1=kids.find(e=>e.tagName==='H1'),ps=kids.filter(e=>e.tagName==='P'),list=$('list'),best=$('best');
  const intro=ps.find(p=>p!==best),help=ps.filter(p=>p!==best&&p!==intro)[0];
  const box=(typeof mArm!=='undefined'&&mArm&&mArm.parentElement)||null;
  const tut=typeof tutBtn!=='undefined'?tutBtn:null;
  const career=box&&box.nextElementSibling&&box.nextElementSibling.tagName==='BUTTON'?box.nextElementSibling:null;
  const lang=kids.find(e=>e.tagName==='DIV'&&e!==list&&e!==box&&e.querySelector('button'));
  const bk=box?[...box.children]:[];
  const gD=typeof mDaily!=='undefined'?mDaily:null,gA=typeof mArm!=='undefined'?mArm:null,gF=typeof mDiff!=='undefined'?mDiff:null;
  const diffBox=bk.find(e=>e.tagName==='DIV'),extra=bk.filter(e=>e.tagName==='BUTTON'&&e!==gD&&e!==gA&&e!==gF);
  const head=mk('mhead'),cols=mk('mcols'),c1=mk('mcol'),c2=mk('mcol'),c3=mk('mcol');
  const title=document.createElement('div');if(h1)title.appendChild(h1);if(intro)title.appendChild(intro);head.appendChild(title);if(best)head.appendChild(best);
  const h3=(c,txt)=>{const h=document.createElement('h3');h.textContent=txt;c.appendChild(h)};
  h3(c1,'Missions');if(tut)c1.appendChild(tut);if(list)c1.appendChild(list);if(gD)c1.appendChild(gD);
  h3(c2,'Profile');if(gA)c2.appendChild(gA);for(const b of extra)c2.appendChild(b);if(career)c2.appendChild(career);
  h3(c3,'Options');if(diffBox)c3.appendChild(diffBox);if(lang)c3.appendChild(lang);
  cols.appendChild(c1);cols.appendChild(c2);cols.appendChild(c3);
  m.insertBefore(head,m.firstChild);m.insertBefore(cols,head.nextElementSibling);
  if(box)box.style.display='none';                      // only the hidden old difficulty button is left in it
  if(help)m.appendChild(help);
  if(h1)h1.style.marginTop='';if(best)best.style.marginBottom='';
  if(typeof scrollable==='function')scrollable(m);       // keeps the menu centred when it fits, scrollable when it doesn't
}

// ---------------- phone buttons on two arcs around FIRE ----------------
const ICON={fire:'\uD83D\uDD25',take:'\uD83D\uDDE1',smoke:'\uD83D\uDCA8',emp:'\u26A1',dash:'\uD83C\uDFC3',decoy:'\uD83D\uDC64',focus:'\u231B',frag:'\uD83D\uDCA3'};
// [icon, arc radius, angle (0 = left of FIRE, 90 = above it), size]
const ARC=[[ICON.take,96,12,50],[ICON.smoke,96,52,48],[ICON.emp,96,88,48],[ICON.dash,150,8,46],[ICON.decoy,150,32,46],[ICON.focus,150,56,46],[ICON.frag,150,80,46]];
const FIRE_C=66;                                         // FIRE is 84px at right:24 bottom:24 -> centre 66,66
function touchLayout(){
  if(typeof cbox==='undefined')return;
  for(const b of cbox.children){
    const txt=b.textContent||'';
    for(const a of ARC){
      if(!txt.startsWith(a[0]))continue;
      const rad=a[2]*Math.PI/180,cx=FIRE_C+a[1]*Math.cos(rad),cy=FIRE_C+a[1]*Math.sin(rad);
      b.style.right=Math.round(cx-a[3]/2)+'px';b.style.bottom=Math.round(cy-a[3]/2)+'px';
    }
  }
}
window.UI2={arc:ARC,fireCentre:FIRE_C,menuLayout,touchLayout};

function install(){
  if(install.done)return;install.done=true;
  try{injectCSS()}catch(err){console.error('ui2 css',err)}
  try{menuLayout()}catch(err){console.error('ui2 menu layout failed - old menu stays',err)}
  try{touchLayout()}catch(err){console.error('ui2 touch layout',err)}
}
const go=()=>setTimeout(install,320);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
