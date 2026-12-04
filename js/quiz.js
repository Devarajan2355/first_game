// quiz.js - hacking terminal: answer a question to open the vault around the documents
let streak=0,QZ=null;
// [question, correct answer, wrong, wrong, wrong]
const QC=[
 [['Capital of India?','New Delhi','Mumbai','Kolkata','Chennai'],['India\'s national animal?','Bengal tiger','Lion','Elephant','Leopard'],['In which year did India gain independence?','1947','1950','1942','1935']],
 [['Capital of the USA?','Washington, D.C.','New York','Chicago','Los Angeles'],['How many stars are on the US flag?','50','48','52','13'],['The Statue of Liberty is in which city?','New York','Boston','Washington','Miami']],
 [['Capital of Ukraine?','Kyiv','Lviv','Odesa','Kharkiv'],['Which sea is south of Ukraine?','Black Sea','Baltic Sea','Red Sea','Caspian Sea'],['Ukraine\'s currency is the?','Hryvnia','Ruble','Zloty','Euro']]
];
const QG=[
 ['Which planet is the Red Planet?','Mars','Venus','Jupiter','Mercury'],['H2O is the formula for?','Water','Salt','Oxygen','Hydrogen'],
 ['How many continents are there?','7','5','6','8'],['Fastest land animal?','Cheetah','Lion','Horse','Leopard'],
 ['Largest planet in our solar system?','Jupiter','Saturn','Earth','Neptune'],['Which gas do plants absorb?','Carbon dioxide','Oxygen','Nitrogen','Helium']
];
function makeQ(){
  let q,ans,o;
  if(Math.random()<.45){
    let a=rnd(5,20+lvl*8),b=rnd(3,15+lvl*5);const k=rnd(0,lvl>2?2:1);
    if(k===2){a=rnd(3,9);b=rnd(3,8+lvl)}
    ans=k===0?a+b:(k===1?a-b:a*b);
    q=a+(k===0?' + ':(k===1?' - ':' x '))+b+' = ?';
    o=[ans];while(o.length<4){const x=ans+rnd(-9,9);if(!o.includes(x))o.push(x)}
    o=o.map(String);ans=String(ans);
  }else{
    const pool=QC[cIdx].concat(QG),p=pool[rnd(0,pool.length-1)];
    q=p[0];ans=p[1];o=p.slice(1);
  }
  return{q,ans,opts:shuffle(o)};
}
function drawTerminal(){
  if(term.done)return;
  ctx.fillStyle='#0d1b28';ctx.fillRect(term.x-13,term.y-11,26,20);
  ctx.fillStyle=term.cool>0?'#ff4d5e':'#4dd2ff';ctx.fillRect(term.x-10,term.y-8,20,12);
  ctx.fillStyle='#223';ctx.fillRect(term.x-7,term.y+9,14,3);
}
function updateTerminal(dt){
  if(term.done)return;
  term.cool=Math.max(0,term.cool-dt);
  if(term.cool<=0&&Math.hypot(term.x-P.x,term.y-P.y)<30)openQuiz();
}
function openQuiz(){
  QZ=makeQ();QZ.max=QZ.t=Math.max(6,14-lvl);state='quiz';
  $('qq').textContent=QZ.q;
  const box=$('qa');box.innerHTML='';
  for(const o of QZ.opts){const b=document.createElement('button');b.textContent=o;b.onclick=()=>answerQuiz(o);box.appendChild(b)}
  $('qs').textContent=streak?'Streak x'+streak+' - keep it going!':'A wrong answer triggers the alarm!';
  $('quiz').classList.remove('hide');
}
function answerQuiz(o){
  if(state!=='quiz')return;
  $('quiz').classList.add('hide');state='play';
  if(o===QZ.ans){
    streak++;const b=300*streak;score+=b;openVault();toast('ACCESS GRANTED +'+b);
  }else{
    streak=0;term.cool=4;sfx('bad');hurt(10);spotted=true;shake=12;
    for(const e of E){e.st=1;e.lost=6}
    toast('ALARM! Answer: '+QZ.ans);
  }
}
function updateQuiz(dt){
  QZ.t-=dt;$('qt').style.width=Math.max(0,QZ.t/QZ.max*100)+'%';
  if(QZ.t<=0)answerQuiz(null);
}
function openVault(){
  for(let i=0;i<grid.length;i++)if(grid[i]===2)grid[i]=0;
  term.done=true;sfx('vault');buildMap();spark(doc.x,doc.y,'#ffd84d',24);
}
