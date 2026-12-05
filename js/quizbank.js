// quizbank.js - big question bank (difficulty 1-3), no repeats in a run, math fixes, 50/50 hint button
// Entry: [question, correct, wrong, wrong, wrong, difficulty]. BANK.c[] follows the COUNTRIES order. Add your own!
const BANK={
 c:[
  [ // India
   ['Capital of India?','New Delhi','Mumbai','Kolkata','Chennai',1],
   ["India's national animal?",'Bengal tiger','Lion','Elephant','Leopard',1],
   ['In which year did India gain independence?','1947','1950','1942','1935',1],
   ['Which city has the Taj Mahal?','Agra','Jaipur','Delhi','Lucknow',1],
   ["India's national flower?",'Lotus','Rose','Marigold','Jasmine',1],
   ["India's currency?",'Rupee','Dollar','Taka','Yen',1],
   ['Republic Day is celebrated on?','26 January','15 August','2 October','14 November',1],
   ["Who was independent India's first Prime Minister?",'Jawaharlal Nehru','Mahatma Gandhi','Sardar Patel','B. R. Ambedkar',2],
   ['Highest mountain peak in India?','Kangchenjunga','Mount Everest','Annapurna','Makalu',2],
   ['Which state is the largest by area?','Rajasthan','Maharashtra','Madhya Pradesh','Uttar Pradesh',2],
   ['Who wrote the national anthem?','Rabindranath Tagore','Bankim Chandra Chatterjee','Sarojini Naidu','Subramania Bharati',2],
   ['Which city is called the Manchester of South India?','Coimbatore','Chennai','Madurai','Kochi',2],
   ["Which ISRO mission landed near the Moon's south pole?",'Chandrayaan-3','Mangalyaan','Aditya-L1','Chandrayaan-1',2],
   ['Which Indian city is called the Pink City?','Jaipur','Jodhpur','Udaipur','Agra',2],
   ['Where was Mahatma Gandhi born?','Porbandar','Ahmedabad','Wardha','Delhi',3],
   ['The Constitution of India came into force in?','1950','1947','1949','1952',3]
  ],
  [ // USA
   ['Capital of the USA?','Washington, D.C.','New York','Chicago','Los Angeles',1],
   ['How many stars are on the US flag?','50','48','52','13',1],
   ['The Statue of Liberty is in which city?','New York','Boston','Washington','Miami',1],
   ['Who was the first US president?','George Washington','Abraham Lincoln','Thomas Jefferson','John Adams',1],
   ['Independence Day is celebrated on?','4 July','1 January','25 December','31 October',1],
   ['Which ocean lies off the US west coast?','Pacific','Atlantic','Indian','Arctic',1],
   ['Which country borders the USA to the north?','Canada','Mexico','Cuba','Brazil',1],
   ['Largest US state by area?','Alaska','Texas','California','Montana',2],
   ['Who was president during the US Civil War?','Abraham Lincoln','George Washington','Ulysses Grant','Theodore Roosevelt',2],
   ['In which year did the USA declare independence?','1776','1789','1492','1812',2],
   ['The Golden Gate Bridge is in which city?','San Francisco','Los Angeles','Seattle','San Diego',2],
   ['In which year did humans first land on the Moon?','1969','1961','1972','1957',2],
   ['Mount Rushmore is in which state?','South Dakota','Wyoming','Colorado','Montana',3],
   ['Tallest mountain in the USA?','Denali','Mount Whitney','Mount Rainier','Mount Elbert',3],
   ['The White House is at which address?','1600 Pennsylvania Avenue','1 Liberty Street','10 Downing Street','350 Fifth Avenue',3]
  ],
  [ // Ukraine
   ['Capital of Ukraine?','Kyiv','Lviv','Odesa','Kharkiv',1],
   ['Which sea lies south of Ukraine?','Black Sea','Baltic Sea','Red Sea','Caspian Sea',1],
   ["Ukraine's currency is the?",'Hryvnia','Ruble','Zloty','Euro',1],
   ["Colours of Ukraine's flag?",'Blue and yellow','Red and white','Green and white','Blue and red',1],
   ['Official language of Ukraine?','Ukrainian','Polish','Czech','Romanian',1],
   ['Which river flows through Kyiv?','Dnieper','Danube','Volga','Vistula',2],
   ['In which year did Ukraine become independent from the USSR?','1991','1945','1986','2004',2],
   ['Which mountains are in western Ukraine?','Carpathians','Alps','Pyrenees','Urals',2],
   ['In which year was the Chernobyl disaster?','1986','1979','1991','1999',2],
   ['Which country borders Ukraine to the west?','Poland','Finland','Norway','Spain',2],
   ['Which city is called the "Pearl of the Black Sea"?','Odesa','Lviv','Kharkiv','Dnipro',3],
   ['Ukraine is the largest country entirely within which continent?','Europe','Asia','Africa','Australia',3]
  ]
 ],
 g:[
  ['Which planet is the Red Planet?','Mars','Venus','Jupiter','Mercury',1],
  ['H2O is the formula for?','Water','Salt','Oxygen','Hydrogen',1],
  ['How many continents are there?','7','5','6','8',1],
  ['Fastest land animal?','Cheetah','Lion','Horse','Leopard',1],
  ['Largest planet in our solar system?','Jupiter','Saturn','Earth','Neptune',1],
  ['Which gas do plants absorb?','Carbon dioxide','Oxygen','Nitrogen','Helium',1],
  ['How many days are in a leap year?','366','365','364','367',1],
  ['Largest ocean?','Pacific','Atlantic','Indian','Arctic',1],
  ['Who painted the Mona Lisa?','Leonardo da Vinci','Michelangelo','Picasso','Van Gogh',1],
  ['Which organ pumps blood?','Heart','Liver','Lungs','Kidney',1],
  ['Which planet has the most famous rings?','Saturn','Mars','Venus','Mercury',1],
  ['Who developed the theory of relativity?','Albert Einstein','Isaac Newton','Galileo','Nikola Tesla',1],
  ['Tallest mountain above sea level?','Mount Everest','K2','Kilimanjaro','Mont Blanc',1],
  ['How many sides does a hexagon have?','6','5','8','7',1],
  ['Square root of 144?','12','14','11','16',1],
  ['Capital of Japan?','Tokyo','Osaka','Kyoto','Seoul',1],
  ['Capital of France?','Paris','Lyon','Marseille','Brussels',1],
  ['Water boils at what temperature (Celsius)?','100','90','120','80',1],
  ['Which planet is closest to the Sun?','Mercury','Venus','Earth','Mars',1],
  ['Chemical symbol for gold?','Au','Ag','Go','Gd',2],
  ['Hardest natural substance?','Diamond','Quartz','Steel','Granite',2],
  ['Approximate speed of light?','300,000 km/s','30,000 km/s','3,000 km/s','3 million km/s',2],
  ['Smallest prime number?','2','1','3','0',2],
  ['Largest hot desert?','Sahara','Gobi','Kalahari','Thar',2],
  ['Most common gas in Earth\'s air?','Nitrogen','Oxygen','Carbon dioxide','Hydrogen',2],
  ['Who is credited with inventing the telephone?','Alexander Graham Bell','Thomas Edison','Marconi','Tesla',2],
  ['Smallest continent?','Australia','Europe','Antarctica','South America',2],
  ["The cell's powerhouse is the?",'Mitochondria','Nucleus','Ribosome','Membrane',2],
  ['Which vitamin do we get from sunlight?','Vitamin D','Vitamin C','Vitamin A','Vitamin B12',2],
  ['Currency of Japan?','Yen','Won','Yuan','Rupee',2],
  ['Largest mammal?','Blue whale','Elephant','Giraffe','Hippo',2],
  ['Which language runs in web browsers?','JavaScript','Python','C++','Kotlin',2],
  ['CPU stands for?','Central Processing Unit','Central Program Utility','Computer Power Unit','Core Process Unit',2],
  ['Who wrote Romeo and Juliet?','William Shakespeare','Charles Dickens','Mark Twain','Jane Austen',2],
  ['Bones in an adult human body?','206','186','226','300',3],
  ['Chemical symbol for sodium?','Na','So','Sd','Nm',3],
  ['Binary 101 equals what in decimal?','5','3','6','7',3],
  ['Capital of Australia?','Canberra','Sydney','Melbourne','Perth',3],
  ['Universal blood donor group?','O negative','AB positive','A positive','B negative',3]
 ]
};
let HINT=1,hb=null;const QSEEN=new Set();

function mathQ(){
  const k=rnd(0,lvl>2?2:1);let a,b,ans,sym;
  if(k===2){a=rnd(3,9+lvl);b=rnd(3,8+lvl);ans=a*b;sym=' x '}
  else{a=rnd(8,20+lvl*8);b=rnd(3,15+lvl*5);if(k===1&&b>a){const x=a;a=b;b=x}ans=k?a-b:a+b;sym=k?' - ':' + '}
  const o=[ans];while(o.length<4){const x=ans+rnd(-9,9);if(x>=0&&!o.includes(x))o.push(x)}
  return{q:a+sym+b+' = ?',ans:String(ans),opts:shuffle(o.map(String))};
}
function newMakeQ(){
  if(Math.random()<.35)return mathQ();
  const tier=lvl<=2?1:lvl<=5?2:3,pool=(BANK.c[cIdx]||[]).concat(BANK.g);
  const pick=f=>{const c=pool.filter(p=>!QSEEN.has(p[0])&&f(p));return c.length?c[rnd(0,c.length-1)]:null};
  let p=pick(p=>p[5]<=tier&&p[5]>=tier-1)||pick(p=>p[5]<=tier)||pick(()=>true);
  if(!p){QSEEN.clear();p=pick(p=>p[5]<=tier)||pick(()=>true)}
  QSEEN.add(p[0]);
  return{q:p[0],ans:p[1],opts:shuffle(p.slice(1,5))};
}
function hintUI(){
  if(!hb)return;
  const on=HINT>0&&QZ&&!QZ.hinted;
  hb.textContent='Hint: remove 2 wrong answers ('+HINT+')';hb.style.opacity=on?1:.4;
}
function installQuizBank(){
  if(installQuizBank.done)return;installQuizBank.done=true;
  makeQ=newMakeQ;
  const _ng=newGame;newGame=function(){QSEEN.clear();HINT=1;return _ng.apply(this,arguments)};
  const _sl=startLevel;startLevel=function(){HINT=Math.max(HINT,1);return _sl.apply(this,arguments)};
  const _oq=openQuiz;openQuiz=function(){_oq.apply(this,arguments);hintUI()};
  hb=document.createElement('button');
  hb.onclick=()=>{
    if(state!=='quiz'||!QZ||QZ.hinted||HINT<=0)return;
    HINT--;QZ.hinted=true;
    shuffle([...$('qa').children].filter(b=>b.textContent!==QZ.ans)).slice(0,2).forEach(b=>b.style.display='none');
    hintUI();
  };
  $('qa').insertAdjacentElement('afterend',hb);
}
if(document.readyState==='complete')installQuizBank();else addEventListener('load',installQuizBank);
