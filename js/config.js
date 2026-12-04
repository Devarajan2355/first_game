// config.js - constants, countries, base layout, enemy patrol routes

const T=40,W=32,H=22;
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const dk=document.createElement('canvas'),dc=dk.getContext('2d');
const $=id=>document.getElementById(id);

// ---- Countries (fictional operations) ----
const COUNTRIES=[
 {name:'India',op:'Operation Saffron Dust',fa:'#2e2415',fb:'#2a2013',wall:'#5d4424',edge:'#d9a45b',spd:1,fact:'India\'s constitution recognises 22 scheduled languages.'},
 {name:'USA',op:'Operation Iron Eagle',fa:'#1b2330',fb:'#18202c',wall:'#3a4658',edge:'#7fa6d9',spd:1.25,fact:'The USA has 50 states. Washington, D.C. is the capital but is not a state.'},
 {name:'Ukraine',op:'Operation Frozen Outpost',fa:'#27323d',fb:'#232d37',wall:'#55697d',edge:'#d7ecff',spd:1.5,fact:'Ukraine is the largest country located entirely within Europe.'}
];

// ---- Base layout (tile rects: x,y,w,h) ----
const R=[[8,1,1,8],[8,13,1,8],[16,1,1,5],[16,8,1,7],[16,17,1,4],[24,1,1,8],[24,12,1,9],
 [3,5,3,2],[3,15,3,2],[11,4,3,2],[11,16,3,2],[19,5,3,2],[19,15,3,2],[27,5,2,3],[27,14,2,3]];
// enemy patrol: x1,y1,x2,y2 (tiles)
const EN=[[7.5,2.5,7.5,10.5],[10.5,2.5,14.5,2.5],[17.5,2.5,22.5,2.5],[10.5,8.5,14.5,13.5],[26.5,2.5,26.5,10.5],
 [17.5,9.5,22.5,11.5],[30.5,2.5,30.5,18.5],[11,18.5,14.5,18.5],[19,18.5,23.5,18.5]];
const PK0=[[4.5,3.5,'a'],[20.5,10.5,'a'],[12.5,19.5,'a'],[27.5,19.5,'h'],[12.5,12.5,'h']];
