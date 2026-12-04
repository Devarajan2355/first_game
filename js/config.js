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
