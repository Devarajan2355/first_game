// lang3.js - Tamil + Hindi for heat.js, world2.js and career.js. Needs the L10N.add patch in lang.js (apply_upgrade.py does it).
(function(){
const ROWS=[
// [English, Tamil, Hindi]
// ---- heat ----
['HEAT','எச்சரிக்கை நிலை','ख़तरा स्तर'],
['HEAT: SEARCH','எச்சரிக்கை: தேடுதல்','ख़तरा: तलाश'],['HEAT: REINFORCEMENTS','எச்சரிக்கை: கூடுதல் படை','ख़तरा: अतिरिक्त सैनिक'],['HEAT: LOCKDOWN','எச்சரிக்கை: முழு முடக்கம்','ख़तरा: लॉकडाउन'],
['LOCKDOWN!','முழு முடக்கம்!','लॉकडाउन!'],
['~^Heat control \\+(\\d+)$','எச்சரிக்கைக் கட்டுப்பாடு +$1','ख़तरा नियंत्रण +$1'],
['Ice Cold','பனிக்கட்டி அமைதி','बर्फ़ जैसा ठंडा'],['Finish a mission with heat never above 25','எச்சரிக்கை நிலை 25ஐ தாண்டாமல் ஒரு பணியை முடிக்கவும்','ख़तरा स्तर 25 से ऊपर गए बिना मिशन पूरा करें'],
// ---- barks ----
['Intruder!','ஊடுருவல்காரன்!','घुसपैठिया!'],['Over here!','இங்கே!','इधर आओ!'],['Contact!','எதிரி!','दुश्मन!'],['I see you!','நான் உன்னைப் பார்த்துவிட்டேன்!','मैंने तुम्हें देख लिया!'],
['Where did he go?','அவன் எங்கே போனான்?','वो कहाँ गया?'],['Man down!','ஆள் வீழ்ந்தான்!','साथी गिरा!'],
// ---- career ----
['Career','தொழில் வாழ்க்கை','करियर'],['CAREER','தொழில் வாழ்க்கை','करियर'],
['Recruit','புதியவர்','रंगरूट'],['Operative','செயல்வீரர்','ऑपरेटिव'],['Specialist','நிபுணர்','विशेषज्ञ'],['Elite','உயர்தரம்','एलीट'],['Legend','புராணம்','लीजेंड'],
['Rank','தரம்','रैंक'],['XP','அனுபவம்','XP'],['Kills','வீழ்த்தல்கள்','मार गिराए'],['Missions won','வென்ற பணிகள்','जीते मिशन'],['Missions failed','தோற்ற பணிகள்','हारे मिशन'],
['Stealth missions','மறைவு பணிகள்','छिपकर किए मिशन'],['Time played','விளையாடிய நேரம்','खेलने का समय'],['Max rank','உயர்ந்த தரம்','सर्वोच्च रैंक'],
['~^RANK UP: (.+)$','தரம் உயர்வு: $1','रैंक बढ़ी: $1'],['~^Rank up: (.+) \\+200 credits$','தரம் உயர்வு: $1 +200 கிரெடிட்ஸ்','रैंक बढ़ी: $1 +200 क्रेडिट'],
// ---- touch size ----
['~^Post effects: (.+)$','பிந்தைய விளைவுகள்: $1','पोस्ट इफ़ेक्ट: $1'],
['~^Touch buttons: (.+)$','தொடு பொத்தான்கள்: $1','टच बटन: $1'],['Small','சிறியது','छोटा'],['Large','பெரியது','बड़ा']
];
function add(){
  if(window.L10N&&L10N.add){L10N.add(ROWS);return true}
  return false;
}
const go=()=>setTimeout(()=>{if(!add())console.warn('lang3.js: L10N.add missing - run apply_upgrade.py to patch lang.js')},230);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
