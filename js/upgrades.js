// upgrades.js - choose 1 of 3 upgrades after every mission. 3rd item = still available? (caps)
let SPD=190,SIGHT=260;
const UPG=[
 ['Armor plating: +25 max HP',()=>{maxHp+=25;hp+=25},()=>maxHp<250],
 ['Rapid fire: shoot 20% faster',()=>{GUN.rate=Math.max(.07,GUN.rate*.8)},()=>GUN.rate>.075],
 ['Heavy rounds: +25% damage',()=>{GUN.damage=Math.min(150,Math.round(GUN.damage*1.25))},()=>GUN.damage<150],
 ['Ammo pack: +30 ammo',()=>{ammo+=30}],
 ['Ninja boots: move 12% faster',()=>{SPD=Math.min(270,SPD*1.12)},()=>SPD<268],
 ['Stealth suit: guards see 15% less',()=>{SIGHT=Math.max(160,SIGHT*.85)},()=>SIGHT>165],
 ['Field medic: heal to full',()=>{hp=maxHp}],
 ['Gadget kit: +2 smoke, +1 EMP',()=>{GD.smoke+=2;GD.emp+=1}],
 ['Quiz hints: +2 (removes 2 wrong answers)',()=>{HINT+=2}],
 ['Silencer: gunshots make no noise',()=>{GUN.sil=true},()=>!GUN.sil]
];
function resetUpgrades(){SPD=190;SIGHT=260*DIFF.sight;GUN.sil=false;applyLoadout()}
function pickUpgrades(){return shuffle(UPG.filter(u=>!u[2]||u[2]())).slice(0,3)}
