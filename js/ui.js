// ui.js - country menu and mission complete / failed screens

// ---- Menu / overlays ----
COUNTRIES.forEach((c,i)=>{
  const b=document.createElement('button');
  b.innerHTML=c.name+'<small>'+c.op+'</small>';
  b.onclick=()=>newGame(i);
  $('list').appendChild(b);
});
function showMenu(){state='menu';$('msg').classList.add('hide');$('menu').classList.remove('hide');$('best').textContent=best?'Best score: '+best:''}
function showMsg(title,text,btn,fn){
  state='msg';$('mt').textContent=title;$('mx').textContent=text;
  $('mb').textContent=btn;$('mb').onclick=fn;$('msg').classList.remove('hide');
}
$('mb2').onclick=showMenu;
showMenu();
