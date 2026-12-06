// lang2.js - Tamil + Hindi for everything added by the v2 upgrade. Needs the one-line L10N.add patch in lang.js
// (apply_upgrade.py does it). If that patch is missing the game still works, new texts just stay English.
(function(){
const ROWS=[
// [English, Tamil, Hindi]
['R dash','R பாய்ச்சல்','R डैश'],['C decoy','C மாயை','C डिकॉय'],['V focus','V கவனம்','V फ़ोकस'],['G frag','G வெடிகுண்டு','G ग्रेनेड'],['Shift sneak','Shift பதுங்கு','Shift चुपके'],
['Skills','திறன்கள்','कौशल'],['SKILLS','திறன்கள்','कौशल'],['Upgrade your abilities','உங்கள் திறன்களை மேம்படுத்துங்கள்','अपनी क्षमताएँ बढ़ाएँ'],
['~^Lv (\\d+)/(\\d+)$','நிலை $1/$2','स्तर $1/$2'],['MAX','அதிகபட்சம்','अधिकतम'],
['Shadow Dash','நிழல் பாய்ச்சல்','शैडो डैश'],['Hologram Decoy','ஹோலோகிராம் மாயை','होलोग्राम डिकॉय'],['Focus Time','கவன நேரம்','फ़ोकस टाइम'],['Frag Grenades','வெடிகுண்டுகள்','फ्रैग ग्रेनेड'],
['Nano Repair','நானோ சிகிச்சை','नैनो मरम्मत'],['Scavenger','சேகரிப்பாளர்','संग्राहक'],['Light Feet','இலகு பாதம்','हल्के कदम'],['Second Wind','இரண்டாம் மூச்சு','दूसरी साँस'],
['Burst forward and take no damage for a moment. Upgrades: farther, faster recharge, longer safety.','முன்னே பாய்ந்து சிறிது நேரம் சேதமின்றி இருங்கள். மேம்பாடு: தூரம், வேகமான மீளுருவாக்கம், நீண்ட பாதுகாப்பு.','आगे झपटें और कुछ पल कोई नुकसान न लें। अपग्रेड: ज़्यादा दूरी, तेज़ रिचार्ज, लंबी सुरक्षा।'],
['Leave a hologram that makes noise and pulls guards away from you.','சத்தம் எழுப்பி காவலர்களை உங்களிடமிருந்து இழுக்கும் ஹோலோகிராமை விட்டுச் செல்லுங்கள்.','एक होलोग्राम छोड़ें जो आवाज़ करके गार्डों को आपसे दूर खींचता है।'],
['Slow time for everyone but you. Upgrades: longer and recharges faster.','உங்களைத் தவிர அனைவருக்கும் நேரத்தை மெதுவாக்குங்கள். மேம்பாடு: நீண்டது, வேகமாக மீளும்.','आपके अलावा सबके लिए समय धीमा करें। अपग्रेड: ज़्यादा देर, तेज़ रिचार्ज।'],
['Throw an explosive. Upgrades: more grenades, bigger blast.','வெடிகுண்டு வீசுங்கள். மேம்பாடு: அதிக குண்டுகள், பெரிய வெடிப்பு.','विस्फोटक फेंकें। अपग्रेड: ज़्यादा ग्रेनेड, बड़ा धमाका।'],
['Slowly heal when nobody is hurting you.','யாரும் தாக்காதபோது மெதுவாகக் குணமாகுங்கள்.','जब कोई नुकसान न पहुँचा रहा हो तब धीरे-धीरे ठीक हों।'],
['Pickups give more ammo and health.','பொருட்கள் அதிக தோட்டாக்களையும் ஆரோக்கியத்தையும் தரும்.','पिकअप ज़्यादा गोलियाँ और सेहत देते हैं।'],
['Your footsteps are quieter, so guards hear you less.','உங்கள் காலடிச் சத்தம் குறைவு, காவலர்கள் குறைவாகக் கேட்பார்கள்.','आपके कदमों की आवाज़ कम होती है, गार्ड कम सुनते हैं।'],
['Once per mission, survive a deadly hit with some health back.','ஒரு பணிக்கு ஒரு முறை, உயிர்ப்போகும் தாக்குதலில் சிறிது ஆரோக்கியத்துடன் தப்பிக்கலாம்.','हर मिशन में एक बार जानलेवा वार से कुछ सेहत के साथ बच जाएँ।'],
['Overcharge: skill cooldowns -20%','அதிக மின்னூட்டம்: திறன் மீளும் நேரம் -20%','ओवरचार्ज: स्किल कूलडाउन -20%'],
['Frag pack: +2 frag grenades','வெடிகுண்டு தொகுப்பு: +2 குண்டுகள்','ग्रेनेड पैक: +2 ग्रेनेड'],
['Kinetic armor: dash keeps you safe longer','இயக்கக் கவசம்: பாய்ச்சலில் நீண்ட பாதுகாப்பு','काइनेटिक कवच: डैश में ज़्यादा देर सुरक्षा'],
['Nano swarm: heal faster out of combat','நானோ கூட்டம்: சண்டையில்லாதபோது வேகமாகக் குணமாகுங்கள்','नैनो झुंड: लड़ाई के बाहर तेज़ी से ठीक हों'],
['Phantom: dash recharges 30% faster','பாண்டம்: பாய்ச்சல் 30% வேகமாக மீளும்','फैंटम: डैश 30% तेज़ रिचार्ज'],
['Gunner: +15% damage, +10 ammo','துப்பாக்கி வீரர்: +15% சேதம், +10 தோட்டா','गनर: +15% नुकसान, +10 गोलियाँ'],
['Illusionist: decoys last 3s longer, +1 smoke','மாயாவி: மாயை 3வி நீளும், +1 புகை','जादूगर: डिकॉय 3 सेकंड ज़्यादा, +1 स्मोक'],
['Guardian: +15 max health, dash keeps you safe longer','காவலன்: +15 உயிர், பாய்ச்சலில் நீண்ட பாதுகாப்பு','रक्षक: +15 सेहत, डैश में ज़्यादा सुरक्षा'],
['Bun','கொண்டை','जूड़ा'],['Long','நீளம்','लंबे'],
['DECOY DEPLOYED','மாயை வைக்கப்பட்டது','डिकॉय लगाया'],['FOCUS','கவனம்','फ़ोकस'],['SECOND WIND','இரண்டாம் மூச்சு','दूसरी साँस'],
['BODY FOUND!','உடல் கண்டுபிடிக்கப்பட்டது!','शव मिल गया!'],['GRENADE!','குண்டு!','ग्रेनेड!'],['CHARGE!','தாக்குதல்!','हमला!'],
['COMMANDER CALLS BACKUP!','தளபதி உதவிக்கு அழைக்கிறார்!','कमांडर ने मदद बुलाई!'],
['Explosion kill +100','வெடிப்பில் வீழ்த்தல் +100','धमाके से खत्म +100'],['Friendly fire +100','சொந்தப் படை தாக்குதல் +100','अपनों की गोली +100'],
['Graphics lowered for speed','வேகத்திற்காக கிராபிக்ஸ் குறைக்கப்பட்டது','गति के लिए ग्राफ़िक्स घटाए गए'],
['~^Graphics: (.+)$','கிராபிக்ஸ்: $1','ग्राफ़िक्स: $1'],['High','உயர்','उच्च'],['Low','குறைவு','निम्न']
];
function add(){
  if(window.L10N&&L10N.add){L10N.add(ROWS);return true}
  return false;
}
const go=()=>setTimeout(()=>{if(!add())console.warn('lang2.js: L10N.add missing - run apply_upgrade.py to patch lang.js')},200);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
