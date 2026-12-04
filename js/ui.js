// ui.js - country menu and mission complete / failed screens

// ---- Menu / overlays ----
COUNTRIES.forEach((c,i)=>{
  const b=document.createElement('button');
  b.innerHTML=c.name+'<small>'+c.op+'</small>';
  b.onclick=()=>newGame(i);
  $('list').appendChild(b);
});
function showMenu(){state='menu';$('msg').classList.add('hide');$('menu').classList.remove('hide');$('best').textContent=best?'Best score: '+best:''}
function showMsg(title,text,btn,fn,opts){
  state='msg';$('mt').textContent=title;$('mx').textContent=text;
  const box=$('opts');box.innerHTML='';
  $('mb').textContent=btn;$('mb').onclick=fn;$('mb').classList.toggle('hide',!!opts);
  if(opts)for(const u of opts){const b=document.createElement('button');b.textContent=u[0];b.onclick=()=>{u[1]();fn()};box.appendChild(b)}
  $('msg').classList.remove('hide');
}
$('mb2').onclick=showMenu;
showMenu();
