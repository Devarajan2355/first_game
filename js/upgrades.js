// upgrades.js - choose 1 of 3 upgrades after every mission (add your own here)
let SPD=190,SIGHT=260;
const UPG=[
 ['Armor plating: +25 max HP',()=>{maxHp+=25;hp+=25}],
 ['Rapid fire: shoot 20% faster',()=>{GUN.rate*=.8}],
 ['Heavy rounds: +25% damage',()=>{GUN.damage=Math.round(GUN.damage*1.25)}],
 ['Ammo pack: +30 ammo',()=>{ammo+=30}],
 ['Ninja boots: move 12% faster',()=>{SPD*=1.12}],
 ['Stealth suit: guards see 15% less',()=>{SIGHT*=.85}],
 ['Field medic: heal to full',()=>{hp=maxHp}]
];
function resetUpgrades(){SPD=190;SIGHT=260}
function pickUpgrades(){return shuffle(UPG.slice()).slice(0,3)}
