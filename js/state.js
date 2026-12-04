// state.js - game state variables and canvas sizing

// ---- State ----
let grid,P,E,B,EB,PK,PS,doc,exit;
let maxHp=100,hp=100,ammo=0,score=0,lvl=1,best=0,cIdx=0,hasDoc=false,spotted=false;
let state='menu',t=0,shake=0,msgT=0,msgTxt='',last=performance.now();
let dpr=1,z=1,camX=0,camY=0,usedMouse=false;
const keys={},mouse={x:0,y:0,down:false},sticks={};
let DT=[],KF=[];
try{best=+localStorage.getItem('sa_best')||0}catch(e){}
const SET={vib:true,perf:false,vol:1};try{Object.assign(SET,JSON.parse(localStorage.getItem('sa_set')||'{}'))}catch(e){}

function rs(){
  dpr=Math.min(SET.perf?1:2,devicePixelRatio||1);
  cv.width=dk.width=innerWidth*dpr;cv.height=dk.height=innerHeight*dpr;
  cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';
  z=Math.max(.8,Math.min(1.5,Math.min(innerWidth,innerHeight)/450));
}
addEventListener('resize',rs);rs();
