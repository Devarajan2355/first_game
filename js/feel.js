// feel.js - combos, popup text, slow motion on the last kill, phone vibration
let comboN=0,comboT=0,slowT=0,POP=[];
function pop(s,c){POP.push({s,c:c||'#fff',l:1.3,m:1.3});if(POP.length>3)POP.shift()}
function vib(ms){try{if(SET.vib&&typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
function resetFeel(){comboN=0;comboT=0;slowT=0;POP=[]}
function onKill(){
  vib(25);comboN=comboT>0?comboN+1:1;comboT=3;
  if(comboN>=2){const b=50*comboN;score+=b;pop((comboN===3?'TRIPLE KILL':'COMBO x'+comboN)+' +'+b,'#ffd84d')}
  if(E.length===1){slowT=.7;pop('ALL GUARDS DOWN','#4dffb8')}
}
function updateFeel(dt){comboT-=dt;for(const p of POP)p.l-=dt;POP=POP.filter(p=>p.l>0)}
