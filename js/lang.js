// lang.js - English / Tamil / Hindi for the whole game, without editing any other file.
// How it works: every piece of text the game draws on the canvas or puts on the page goes through tr(), which looks
// the English text up in the table below. Texts with numbers use patterns (keys starting with ~, $1 = first capture).
// Not translated yet: the story lines (briefings / debriefs), the trivia questions and place names - they stay English.
// To add a language: add a column to ROWS and an entry in NAMES. To fix a word: change it in ROWS.
(function(){
const NAMES={en:'English',ta:'\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD',hi:'\u0939\u093F\u0928\u094D\u0926\u0940'};
// [English, Tamil, Hindi]
const ROWS=[
// ---- main menu ----
['Steal the secret documents, then return to extraction. Choose a mission:','ரகசிய ஆவணங்களைத் திருடி, பின்னர் வெளியேறும் இடத்திற்குத் திரும்பவும். ஒரு பணியைத் தேர்ந்தெடுக்கவும்:','गुप्त दस्तावेज़ चुराएँ, फिर निकास स्थल पर लौटें। एक मिशन चुनें:'],
['Agent Kira is hunting the Umbra syndicate and her missing partner Ren. Steal the files, free the prisoners and reach extraction. Choose a location:','ஏஜெண்ட் கீரா உம்ப்ரா கும்பலையும் காணாமல் போன தன் கூட்டாளி ரென்னையும் தேடுகிறாள். கோப்புகளைத் திருடி, கைதிகளை விடுவித்து, வெளியேறும் இடத்தை அடையுங்கள். இடத்தைத் தேர்ந்தெடுக்கவும்:','एजेंट कीरा उम्ब्रा गिरोह और अपने लापता साथी रेन की तलाश में है। फ़ाइलें चुराएँ, कैदियों को छुड़ाएँ और निकास तक पहुँचें। स्थान चुनें:'],
['Computer: WASD move, mouse aim, click to shoot (Space fires forward).','கணினி: WASD நகர, மவுஸ் குறிவைக்க, சுட கிளிக் செய்யவும் (Space முன்னே சுடும்).','कंप्यूटर: WASD से चलें, माउस से निशाना लगाएँ, गोली चलाने के लिए क्लिक करें (Space सीधे गोली चलाता है)।'],
['Phone: left thumb moves, right thumb aims and shoots.','ஃபோன்: இடது கட்டைவிரல் நகர்த்தும், வலது கட்டைவிரல் குறிவைத்து சுடும்.','फ़ोन: बायाँ अंगूठा चलाता है, दायाँ अंगूठा निशाना लगाकर गोली चलाता है।'],
['~^Best score: (\\d+)$','சிறந்த மதிப்பெண்: $1','सर्वश्रेष्ठ स्कोर: $1'],
['Change country','நாட்டை மாற்று','देश बदलें'],
['Tutorial (start here)','பயிற்சி (இங்கே தொடங்கவும்)','ट्यूटोरियल (यहाँ से शुरू करें)'],
['Tutorial \u2713','பயிற்சி \u2713','ट्यूटोरियल \u2713'],
['Learn the controls in a minute','ஒரு நிமிடத்தில் கட்டுப்பாடுகளைக் கற்கவும்','एक मिनट में नियंत्रण सीखें'],
['Replay the guided mission','வழிகாட்டப்பட்ட பணியை மீண்டும் விளையாடு','गाइडेड मिशन फिर से खेलें'],
['Daily mission','தினசரி பணி','दैनिक मिशन'],
['Same map for everyone today','இன்று அனைவருக்கும் ஒரே வரைபடம்','आज सभी के लिए एक ही नक्शा'],
['~^Best (\\d+)$','சிறந்தது $1','सर्वश्रेष्ठ $1'],
['Armory & achievements','ஆயுதக் கிடங்கும் சாதனைகளும்','शस्त्रागार और उपलब्धियाँ'],
['~^Credits: (\\d+)$','கிரெடிட்ஸ்: $1','क्रेडिट: $1'],
// ---- difficulty ----
['Easy','எளிது','आसान'],['Medium','நடுத்தரம்','मध्यम'],['Hard','கடினம்','कठिन'],['Extreme','தீவிரம்','बेहद कठिन'],
['EASY','எளிது','आसान'],['MEDIUM','நடுத்தரம்','मध्यम'],['HARD','கடினம்','कठिन'],['EXTREME','தீவிரம்','बेहद कठिन'],
['Rookie','புதியவர்','नौसिखिया'],['Agent','ஏஜெண்ட்','एजेंट'],['Veteran','அனுபவசாலி','अनुभवी'],['Ghost','கோஸ்ட்','घोस्ट'],
['Slower, weaker guards. Extra health and ammo, more time to hack.','மெதுவான, பலவீனமான காவலர்கள். கூடுதல் ஆரோக்கியம் மற்றும் தோட்டாக்கள், ஹேக் செய்ய அதிக நேரம்.','धीमे, कमज़ोर गार्ड। ज़्यादा सेहत और गोलियाँ, हैक करने के लिए ज़्यादा समय।'],
['The classic game.','பாரம்பரிய ஆட்டம்.','क्लासिक खेल।'],
['Faster, tougher guards, less healing, tighter hacking, reinforcements.','வேகமான, வலிமையான காவலர்கள், குறைந்த சிகிச்சை, குறைந்த ஹேக் நேரம், கூடுதல் படைகள்.','तेज़, मज़बूत गार्ड, कम इलाज, कम हैकिंग समय, अतिरिक्त सैनिक।'],
['Deadly. Guards hit twice as hard, see farther and you never heal between missions.','ஆபத்தானது. காவலர்கள் இரு மடங்கு பலமாகத் தாக்குவார்கள், தொலைவில் பார்ப்பார்கள், பணிகளுக்கு இடையே குணமாக முடியாது.','जानलेवा। गार्ड दुगनी ताक़त से वार करते हैं, दूर तक देखते हैं और मिशनों के बीच आपका इलाज नहीं होता।'],
['~^(.+) \\((.+)\\): (.+)  Credits x(.+)$','$1 ($2): $3  கிரெடிட்ஸ் x$4','$1 ($2): $3  क्रेडिट x$4'],
['~^\\[(.+)\\]$','[$1]','[$1]'],
// ---- HUD ----
['~^HP (\\d+)/(\\d+)$','உயிர் $1/$2','सेहत $1/$2'],
['~^AMMO (\\d+)$','தோட்டா $1','गोलियाँ $1'],
['~^Score (\\d+)$','மதிப்பெண் $1','स्कोर $1'],
['~^Best (\\d+)$','சிறந்தது $1','सर्वश्रेष्ठ $1'],
['~^(.+), mission (\\d+)$','$1, பணி $2','$1, मिशन $2'],
['You eliminated a guard +100','நீங்கள் ஒரு காவலரை வீழ்த்தினீர்கள் +100','आपने एक गार्ड को खत्म किया +100'],
['Silent takedown +150','அமைதியான வீழ்த்தல் +150','चुपचाप वार +150'],
['ALERT! You were spotted','எச்சரிக்கை! நீங்கள் பார்க்கப்பட்டீர்கள்','ख़तरा! आप देख लिए गए'],
['Reach the green extraction zone','பச்சை வெளியேறும் பகுதியை அடையுங்கள்','हरे निकास क्षेत्र तक पहुँचें'],
['Vault open! Grab the documents','பெட்டகம் திறந்தது! ஆவணங்களை எடுங்கள்','तिजोरी खुल गई! दस्तावेज़ उठाएँ'],
['Find the terminal and hack the vault','டெர்மினலைக் கண்டுபிடித்து பெட்டகத்தை ஹேக் செய்யுங்கள்','टर्मिनल ढूँढें और तिजोरी हैक करें'],
['STEAL THE FILES','கோப்புகளைத் திருடு','फ़ाइलें चुराओ'],['TIMED ESCAPE','நேரத்துடன் தப்பித்தல்','समय के साथ भागो'],
['RESCUE THE HOSTAGE','பணயக்கைதியை மீட்கவும்','बंधक को बचाओ'],['SABOTAGE','நாசவேலை','तोड़फोड़'],['BOSS FIGHT','தலைவனுடன் சண்டை','बॉस की लड़ाई'],
['RESCUE REN','ரென்னை மீட்கவும்','रेन को बचाओ'],['RESCUE DR. IMO','டாக்டர் இமோவை மீட்கவும்','डॉ. इमो को बचाओ'],['RESCUE MIRA','மீராவை மீட்கவும்','मीरा को बचाओ'],['RESCUE THE PRISONER','கைதியை மீட்கவும்','कैदी को बचाओ'],
['bring him to extraction','அவனை வெளியேறும் இடத்திற்கு அழைத்து வாருங்கள்','उसे निकास तक लाएँ'],['walk up to him','அவனிடம் நடந்து செல்லுங்கள்','उसके पास जाएँ'],
['~^charges (\\d+)/(\\d+)$','வெடிகுண்டுகள் $1/$2','चार्ज $1/$2'],
['COMMANDER','தளபதி','कमांडर'],
// ---- toasts and popups ----
['~^\\+(\\d+) ammo$','+$1 தோட்டாக்கள்','+$1 गोलियाँ'],
['+35 health','+35 ஆரோக்கியம்','+35 सेहत'],
['Documents secured! Return to extraction.','ஆவணங்கள் கிடைத்தன! வெளியேறும் இடத்திற்குத் திரும்புங்கள்.','दस्तावेज़ मिल गए! निकास पर लौटें।'],
['~^ACCESS GRANTED \\+(\\d+)$','அணுகல் அனுமதிக்கப்பட்டது +$1','पहुँच मिली +$1'],
['~^ALARM! Answer: (.+)$','அலாரம்! பதில்: $1','अलार्म! उत्तर: $1'],
['ALARM! Hack failed','அலாரம்! ஹேக் தோல்வி','अलार्म! हैक विफल'],
['Sneak up behind a guard','காவலரின் பின்னால் பதுங்கிச் செல்லுங்கள்','गार्ड के पीछे चुपके से जाएँ'],
['Bring the hostage with you','பணயக்கைதியை உங்களுடன் அழைத்து வாருங்கள்','बंधक को अपने साथ लाएँ'],
['Plant all charges first','முதலில் எல்லா வெடிகுண்டுகளையும் வையுங்கள்','पहले सभी चार्ज लगाएँ'],
['Defeat the commander first','முதலில் தளபதியை வீழ்த்துங்கள்','पहले कमांडर को हराएँ'],
['CAMERA SPOTTED YOU!','கேமரா உங்களைப் பார்த்துவிட்டது!','कैमरे ने आपको देख लिया!'],
['LASER TRIPPED!','லேசர் தொட்டுவிட்டது!','लेज़र छू गया!'],
['SNIPER SHOT!','ஸ்னைப்பர் சுட்டுவிட்டான்!','स्नाइपर ने गोली चलाई!'],
['~^ESCAPE! (\\d+)s$','தப்பிக்கவும்! $1 வினாடி','भागो! $1 सेकंड'],
['TIME UP','நேரம் முடிந்தது','समय समाप्त'],
['HOSTAGE FREED','பணயக்கைதி விடுவிக்கப்பட்டார்','बंधक आज़ाद'],['HOSTAGE LOST','பணயக்கைதியை இழந்தோம்','बंधक को खो दिया'],
['~^CHARGE PLANTED \\+(\\d+)$','வெடிகுண்டு வைக்கப்பட்டது +$1','चार्ज लगा दिया +$1'],
['CAMERA ALERT','கேமரா எச்சரிக்கை','कैमरा अलर्ट'],
['~^CAMERA DOWN \\+(\\d+)$','கேமரா அழிந்தது +$1','कैमरा नष्ट +$1'],
['~^SNIPER DOWN \\+(\\d+)$','ஸ்னைப்பர் வீழ்ந்தான் +$1','स्नाइपर ढेर +$1'],
['EMP: CAMERAS, LASERS, SNIPERS OFF','EMP: கேமராக்கள், லேசர்கள், ஸ்னைப்பர்கள் நிறுத்தம்','EMP: कैमरे, लेज़र, स्नाइपर बंद'],
['~^TRIPLE KILL \\+(\\d+)$','மூன்று வீழ்த்தல் +$1','ट्रिपल किल +$1'],
['~^COMBO x(\\d+) \\+(\\d+)$','காம்போ x$1 +$2','कॉम्बो x$1 +$2'],
['ALL GUARDS DOWN','எல்லா காவலர்களும் வீழ்ந்தனர்','सभी गार्ड ढेर'],
['REINFORCEMENTS!','கூடுதல் படைகள்!','अतिरिक्त सैनिक!'],
['~^BONUS: (.+)$','போனஸ்: $1','बोनस: $1'],
['~^(.+) \\(failed\\)$','$1 (தோல்வி)','$1 (विफल)'],
['NO ALARMS','அலாரம் இல்லை','कोई अलार्म नहीं'],['NO DAMAGE TAKEN','சேதம் இல்லை','कोई नुकसान नहीं'],['UNDER 90 SECONDS','90 வினாடிகளுக்குள்','90 सेकंड के अंदर'],['NO SHOTS FIRED','ஒரு தோட்டாவும் சுடாமல்','बिना गोली चलाए'],
['SHIELD GUARDS: SHOOT FROM BEHIND','கவச காவலர்கள்: பின்னால் இருந்து சுடுங்கள்','ढाल वाले गार्ड: पीछे से गोली चलाएँ'],
['BLOCK','தடுப்பு','रोका'],['TUTORIAL','பயிற்சி','ट्यूटोरियल'],
// ---- result screens, armory ----
['MISSION COMPLETE','பணி வெற்றி','मिशन पूरा'],['MISSION FAILED','பணி தோல்வி','मिशन विफल'],
['~^Bonus \\+(\\d+)( \\(stealth!\\))?$','போனஸ் +$1$2','बोनस +$1$2'],
[' (stealth!)',' (மறைவாக!)',' (छिपकर!)'],
['~^Bonus goal: (.+) \\+(\\d+)$','போனஸ் இலக்கு: $1 +$2','बोनस लक्ष्य: $1 +$2'],
['~^Bonus goal: (.+) \\(missed\\)$','போனஸ் இலக்கு: $1 (தவறவிட்டது)','बोनस लक्ष्य: $1 (चूक गया)'],
['~^Intel: (.+)$','தகவல்: $1','जानकारी: $1'],
['Choose an upgrade:','ஒரு மேம்படுத்தலைத் தேர்ந்தெடுக்கவும்:','एक अपग्रेड चुनें:'],
['Next mission','அடுத்த பணி','अगला मिशन'],['Retry','மீண்டும் முயற்சி','फिर कोशिश करें'],['Begin','தொடங்கு','शुरू करें'],['Start playing','விளையாடத் தொடங்கு','खेलना शुरू करें'],
['~^Credits \\+(\\d+) \\(total (\\d+)\\)$','கிரெடிட்ஸ் +$1 (மொத்தம் $2)','क्रेडिट +$1 (कुल $2)'],
['~^Achievement: (.+) \\+100 credits$','சாதனை: $1 +100 கிரெடிட்ஸ்','उपलब्धि: $1 +100 क्रेडिट'],
['Pacifist','அமைதிவிரும்பி','शांतिदूत'],['Speed Run','வேகஓட்டம்','स्पीड रन'],['Commander Down','தளபதி வீழ்ந்தார்','कमांडर ढेर'],
['Finish a mission without being spotted','பார்க்கப்படாமல் ஒரு பணியை முடிக்கவும்','बिना देखे जाए एक मिशन पूरा करें'],
['Finish a mission with zero kills','ஒருவரையும் கொல்லாமல் ஒரு பணியை முடிக்கவும்','बिना किसी को मारे एक मिशन पूरा करें'],
['Finish a mission in under 75 seconds','75 வினாடிகளுக்குள் ஒரு பணியை முடிக்கவும்','75 सेकंड से कम में एक मिशन पूरा करें'],
['Beat a boss mission','ஒரு தலைவன் பணியை வெல்லுங்கள்','एक बॉस मिशन जीतें'],['Complete mission 10','பணி 10ஐ முடிக்கவும்','मिशन 10 पूरा करें'],
['Achievements (+100 credits each)','சாதனைகள் (ஒவ்வொன்றுக்கும் +100 கிரெடிட்ஸ்)','उपलब्धियाँ (हर एक पर +100 क्रेडिट)'],
['ARMORY','ஆயுதக் கிடங்கு','शस्त्रागार'],['Back','பின்','वापस'],
['Spy Pistol','உளவு பிஸ்டல்','जासूसी पिस्तौल'],['Balanced','சமநிலை','संतुलित'],
['Silenced Pistol','சத்தமில்லா பிஸ்டல்','साइलेंसर पिस्तौल'],['Silent shots, a bit slower','சத்தமில்லா துப்பாக்கிச் சூடு, சற்று மெதுவானது','बिना आवाज़ की गोलियाँ, थोड़ी धीमी'],
['Very fast fire, light damage','மிக வேகமான சுடுதல், குறைந்த சேதம்','बहुत तेज़ फ़ायर, कम नुकसान'],
['Shotgun','ஷாட்கன்','शॉटगन'],['5 pellets, deadly up close','5 குண்டுகள், அருகில் ஆபத்தானது','5 छर्रे, नज़दीक से जानलेवा'],
['~^(\\d+) credits$','$1 கிரெடிட்ஸ்','$1 क्रेडिट'],
// ---- upgrades ----
['Armor plating: +25 max HP','கவசம்: +25 அதிகபட்ச உயிர்','कवच: +25 अधिकतम सेहत'],
['Rapid fire: shoot 20% faster','வேகமான சுடுதல்: 20% வேகமாக சுடுங்கள்','तेज़ फ़ायर: 20% तेज़ गोली चलाएँ'],
['Heavy rounds: +25% damage','கனமான தோட்டாக்கள்: +25% சேதம்','भारी गोलियाँ: +25% नुकसान'],
['Ammo pack: +30 ammo','தோட்டா பொதி: +30 தோட்டாக்கள்','गोलियों का पैक: +30 गोलियाँ'],
['Ninja boots: move 12% faster','நிஞ்சா காலணிகள்: 12% வேகமாக நகருங்கள்','निंजा जूते: 12% तेज़ चलें'],
['Stealth suit: guards see 15% less','மறைவு உடை: காவலர்கள் 15% குறைவாகப் பார்ப்பார்கள்','स्टेल्थ सूट: गार्ड 15% कम देखते हैं'],
['Field medic: heal to full','மருத்துவர்: முழுமையாகக் குணமாகுங்கள்','फ़ील्ड मेडिक: पूरी सेहत वापस'],
['Gadget kit: +2 smoke, +1 EMP','கருவித் தொகுப்பு: +2 புகை, +1 EMP','गैजेट किट: +2 स्मोक, +1 EMP'],
['Quiz hints: +2 (removes 2 wrong answers)','குறிப்புகள்: +2 (2 தவறான பதில்களை நீக்கும்)','संकेत: +2 (2 गलत उत्तर हटाते हैं)'],
['Silencer: gunshots make no noise','சைலன்சர்: துப்பாக்கிச் சத்தம் இல்லை','साइलेंसर: गोली की आवाज़ नहीं'],
// ---- quiz terminal, pause menu, tutorial ----
['HACKING TERMINAL','ஹேக்கிங் டெர்மினல்','हैकिंग टर्मिनल'],
['A wrong answer triggers the alarm!','தவறான பதில் அலாரத்தை அடிக்கும்!','गलत उत्तर अलार्म बजा देगा!'],
['~^Streak x(\\d+) - keep it going!$','தொடர் x$1 - தொடருங்கள்!','स्ट्रीक x$1 - जारी रखें!'],
['~^Hint: remove 2 wrong answers \\((\\d+)\\)$','குறிப்பு: 2 தவறான பதில்களை நீக்கு ($1)','संकेत: 2 गलत उत्तर हटाएँ ($1)'],
['PAUSED','இடைநிறுத்தம்','रुका हुआ'],
['E takedown','E வீழ்த்து','E वार'],['Q smoke','Q புகை','Q स्मोक'],['Esc pause','Esc இடைநிறுத்து','Esc रोकें'],
['Resume','தொடர்','जारी रखें'],
['~^Volume: (\\d+)%$','ஒலி: $1%','आवाज़: $1%'],
['~^Vibration: (.+)$','அதிர்வு: $1','कंपन: $1'],['~^Performance mode: (.+)$','செயல்திறன் பயன்முறை: $1','परफ़ॉर्मेंस मोड: $1'],
['On','இயக்கம்','चालू'],['Off','நிறுத்தம்','बंद'],
['Quit to menu','மெனுவுக்குத் திரும்பு','मेन्यू पर लौटें'],
['~^Character style: (.+)$','கதாபாத்திர பாணி: $1','किरदार शैली: $1'],['Anime','அனிமே','एनीमे'],['Classic','பாரம்பரியம்','क्लासिक'],
['~^View: (.+)$','காட்சி: $1','दृश्य: $1'],['Top-down','மேலிருந்து','ऊपर से'],
['~^Hack type: (.+)$','ஹேக் வகை: $1','हैक प्रकार: $1'],['Puzzles','புதிர்கள்','पहेलियाँ'],['Mixed','கலப்பு','मिश्रित'],['Trivia','வினாடி வினா','क्विज़'],
['~^Story: (.+)$','கதை: $1','कहानी: $1'],['~^Language: (.+)$','மொழி: $1','भाषा: $1'],
['~^Chapter (\\d+): (.+)$','அத்தியாயம் $1: $2','अध्याय $1: $2'],['~^Mission (\\d+)$','பணி $1','मिशन $1'],['New Contracts','புதிய ஒப்பந்தங்கள்','नए कॉन्ट्रैक्ट'],
['Rotate your phone','உங்கள் ஃபோனைச் சுழற்றுங்கள்','अपना फ़ोन घुमाएँ'],
['Shadow Agent is played in landscape.','ஷேடோ ஏஜெண்ட் படுக்கை வடிவில் விளையாடப்படுகிறது.','शैडो एजेंट लैंडस्केप में खेला जाता है।'],
['Drag the right side of the screen to look around','சுற்றிப் பார்க்க திரையின் வலப்பக்கத்தை இழுக்கவும்','चारों ओर देखने के लिए स्क्रीन का दायाँ हिस्सा खींचें'],
['Move the mouse (click first) to look around','சுற்றிப் பார்க்க மவுஸை நகர்த்தவும் (முதலில் கிளிக் செய்யவும்)','चारों ओर देखने के लिए माउस हिलाएँ (पहले क्लिक करें)'],
['Move with the left thumb','இடது கட்டைவிரலால் நகருங்கள்','बाएँ अंगूठे से चलें'],['Move with W A S D','W A S D மூலம் நகருங்கள்','W A S D से चलें'],
['Hold the fire button to shoot the grey dummy','சாம்பல் பொம்மையைச் சுட சுடு பொத்தானை அழுத்திப் பிடியுங்கள்','ग्रे डमी को गोली मारने के लिए फ़ायर बटन दबाए रखें'],
['Click to shoot the grey dummy','சாம்பல் பொம்மையைச் சுட கிளிக் செய்யவும்','ग्रे डमी को गोली मारने के लिए क्लिक करें'],
['Tap the smoke button to throw smoke','புகை வீச புகை பொத்தானைத் தட்டவும்','स्मोक फेंकने के लिए स्मोक बटन दबाएँ'],
['Press Q to throw a smoke grenade','புகைக் குண்டு வீச Q அழுத்தவும்','स्मोक ग्रेनेड फेंकने के लिए Q दबाएँ'],
['Walk to the blue terminal and hack it (hint button helps)','நீல டெர்மினலுக்குச் சென்று ஹேக் செய்யுங்கள் (குறிப்பு பொத்தான் உதவும்)','नीले टर्मिनल तक जाएँ और उसे हैक करें (संकेत बटन मदद करता है)'],
['Vault open! Grab the golden document','பெட்டகம் திறந்தது! தங்க ஆவணத்தை எடுங்கள்','तिजोरी खुल गई! सुनहरा दस्तावेज़ उठाएँ'],
['Return to the green extraction circle','பச்சை வெளியேறும் வட்டத்திற்குத் திரும்புங்கள்','हरे निकास घेरे पर लौटें'],
['~^Tutorial (\\d+)/7$','பயிற்சி $1/7','ट्यूटोरियल $1/7'],
['TUTORIAL COMPLETE','பயிற்சி முடிந்தது','ट्यूटोरियल पूरा'],
['You know the basics!','அடிப்படைகள் உங்களுக்குத் தெரியும்!','आपको बुनियादी बातें आ गईं!'],
['Tip: E silently takes down a guard from behind, F fires an EMP, and every 5th mission is a boss fight.','குறிப்பு: E பின்னாலிருந்து காவலரை அமைதியாக வீழ்த்தும், F EMP சுடும், ஒவ்வொரு 5வது பணியும் தலைவன் சண்டை.','सुझाव: E पीछे से गार्ड को चुपचाप गिराता है, F EMP चलाता है, और हर 5वाँ मिशन बॉस की लड़ाई है।'],
// ---- character screen ----
['CHARACTERS','கதாபாத்திரங்கள்','किरदार'],['Characters','கதாபாத்திரங்கள்','किरदार'],
['Outfit','உடை','पोशाक'],['Hair','முடி','बाल'],['Eyes','கண்கள்','आँखें'],['Accent','அலங்கார நிறம்','एक्सेंट रंग'],
['Twin tails','இரட்டை குடுமி','दो चोटियाँ'],['Ponytail','குதிரைவால்','पोनीटेल'],['Short','குட்டை','छोटे'],
['Unlock','திறக்கவும்','अनलॉक करें'],['Not enough credits','போதுமான கிரெடிட்ஸ் இல்லை','पर्याप्त क्रेडिट नहीं'],['Done','முடிந்தது','हो गया'],
['Balanced. No special ability.','சமநிலை. சிறப்புத் திறன் இல்லை.','संतुलित। कोई विशेष क्षमता नहीं।'],
['Fast: +10% move speed','வேகம்: +10% நகர்வு வேகம்','तेज़: +10% चाल'],
['Hacker: +2 hacking hints','ஹேக்கர்: +2 ஹேக் குறிப்புகள்','हैकर: +2 हैकिंग संकेत'],
['Sneaky: guards see 12% less','பதுங்கல்: காவலர்கள் 12% குறைவாகப் பார்ப்பார்கள்','चुपके: गार्ड 12% कम देखते हैं'],
['Tough: +25 max health','வலிமை: +25 அதிகபட்ச ஆரோக்கியம்','मज़बूत: +25 अधिकतम सेहत'],
['3D preview needs three.js','3D முன்னோட்டத்திற்கு three.js தேவை','3D पूर्वावलोकन के लिए three.js चाहिए']
];
const D={ta:{},hi:{}};for(const r of ROWS){D.ta[r[0]]=r[1];D.hi[r[0]]=r[2]}

let L='en';try{L=localStorage.getItem('sa_lang')||'en'}catch(e){}
if(L!=='en'&&!D[L])L='en';
let PT=[],cache=new Map();
function build(){
  PT=[];cache=new Map();if(L==='en')return;
  const d=D[L];for(const k in d)if(k[0]==='~')PT.push([new RegExp(k.slice(1)),d[k]]);
}
function tr(s){
  if(L==='en'||typeof s!=='string'||!/[A-Za-z]/.test(s))return s;
  let r=cache.get(s);if(r!==undefined)return r;
  r=conv(s);if(cache.size>800)cache.clear();cache.set(s,r);return r;
}
function conv(s){
  const d=D[L];
  if(d[s]!==undefined&&s[0]!=='~')return d[s];
  if(s.includes('\n'))return s.split('\n').map(tr).join('\n');
  if(s.includes('  |  '))return s.split('  |  ').map(tr).join('  |  ');
  for(const [re,tp] of PT){const m=re.exec(s);if(m)return tp.replace(/\$(\d)/g,(_,i)=>m[i]===undefined?'':tr(m[i]))}
  const sy=/^([\u2714\u2716\u2713] )(.+)$/.exec(s);if(sy)return sy[1]+tr(sy[2]);
  for(const sep of[' - ',': '])if(s.includes(sep))return s.split(sep).map(tr).join(sep);
  return s;
}
build();

// ---- canvas text (HUD, popups, tutorial arrow text...) ----
const cp=CanvasRenderingContext2D.prototype,_ft=cp.fillText,_st=cp.strokeText;
cp.fillText=function(s,...a){return _ft.call(this,L==='en'?s:tr(String(s)),...a)};
cp.strokeText=function(s,...a){return _st.call(this,L==='en'?s:tr(String(s)),...a)};

// ---- page text (menus, result screens, pause menu...): translate text nodes as they appear ----
function handle(n){
  const v=n.nodeValue;
  if(n.__t!==undefined&&v===n.__t)return;                  // our own translation, nothing to do
  n.__o=v;const t=tr(v);n.__t=t;if(t!==v)n.nodeValue=t;
}
function walk(n){
  if(n.nodeType===3)handle(n);
  else if(n.nodeType===1&&n.tagName!=='SCRIPT'&&n.tagName!=='STYLE')n.childNodes.forEach(walk);
}
function refresh(){                                         // language changed: redo every text node from its English original
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){const o=(n.__t!==undefined&&n.__t===n.nodeValue)?n.__o:n.nodeValue;n.__o=o;const t=tr(o);n.__t=t;if(n.nodeValue!==t)n.nodeValue=t}
}
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')handle(m.target);else m.addedNodes.forEach(walk)}})
  .observe(document.body,{childList:true,subtree:true,characterData:true});
walk(document.body);

// ---- language picker: main menu + pause menu ----
const btns={};
function paint(){for(const k in btns){const on=k===L;btns[k].style.background=on?'#4dffb8':'#0e1a24';btns[k].style.color=on?'#05070a':'#e8f1ff'}}
function setLang(l){
  L=l;try{localStorage.setItem('sa_lang',l)}catch(e){}
  document.documentElement.lang=l;build();refresh();paint();
}
function install(){
  if(install.done)return;install.done=true;
  const row=document.createElement('div');row.style.cssText='display:flex;gap:6px';
  for(const k in NAMES){
    const b=document.createElement('button');b.textContent=NAMES[k];b.style.cssText='width:96px;min-width:0;padding:8px 2px;font-size:14px';
    b.onclick=()=>setLang(k);row.appendChild(b);btns[k]=b;
  }
  const m=document.getElementById('menu');m.insertBefore(row,m.children[1]||null);
  const _pu=pauseUI,order=['en','ta','hi'];
  pauseUI=function(){
    _pu();
    const b=document.createElement('button');b.textContent='Language: '+NAMES[L];
    b.onclick=()=>{setLang(order[(order.indexOf(L)+1)%order.length]);pauseUI()};
    pm.insertBefore(b,pm.lastChild);
  };
  document.documentElement.lang=L;paint();refresh();
}
window.L10N={tr,set:setLang,get:()=>L};
const go=()=>setTimeout(install,100);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
