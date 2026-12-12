(function(){
  function g(k){return localStorage.getItem(k)||''}
  function s(k,v){localStorage.setItem(k,v)}
  function load(){try{return JSON.parse(localStorage.getItem('wz.brief')||'[]')}catch(e){return[]}}
  var n=document.getElementById('aN'),e=document.getElementById('aE'),w=document.getElementById('aW');
  n.value=g('wz.pn');e.value=g('wz.pe');w.value=g('wz.pw');
  window.saveProfile=function(){
    s('wz.pn',n.value.trim());s('wz.pe',e.value.trim());s('wz.pw',w.value.trim());
    toast('Identitas disimpan');sfx.ok();
  };
  function draw(){
    var a=load(),b=document.getElementById('bList');
    if(!a.length){b.textContent='Kosong.';return}
    var t=a.reduce(function(x,y){return x+(+y.p||0)},0);
    b.innerHTML=a.map(function(x,i){
      return '<div class="uline"><span>'+x.n+'</span><b>'+money(x.p)+'</b>'
        +'<span style="cursor:pointer;color:#5e8f74" onclick="delB('+i+')">x</span></div>';}).join('')
      +'<div class="uline"><span>Total</span><b>'+money(t)+'</b></div>';
  }
  window.delB=function(i){var a=load();a.splice(i,1);localStorage.setItem('wz.brief',JSON.stringify(a));draw();sfx.warn()};
  window.clrB=function(){localStorage.removeItem('wz.brief');draw();sfx.close()};
  window.expB=function(){
    var a=load();if(!a.length){toast('Kosong');return}
    var L=['BRIEF — '+(g('wz.pn')||'Anonim'),g('wz.pe'),g('wz.pw'),''];
    a.forEach(function(x){L.push('- '+x.n+' — '+money(x.p))});
    var bl=new Blob([L.join('\n')],{type:'text/plain'});
    var x2=document.createElement('a');x2.href=URL.createObjectURL(bl);x2.download='brief.txt';x2.click();
  };
  window.mkRef=function(){
    var r='WZ'+Math.random().toString(36).slice(2,7).toUpperCase();
    localStorage.setItem('wz.ref',r);
    document.getElementById('refOut').textContent=r;sfx.ok();
  };
  draw();
})();
