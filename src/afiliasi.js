(function(){
  var c=document.getElementById('afCode');if(!c)return;
  function show(){
    var r=localStorage.getItem('wz.ref');
    if(!r){c.textContent='—';document.getElementById('afLink').textContent='—';return}
    c.textContent=r;
    document.getElementById('afLink').textContent=
      location.origin+location.pathname.replace('afiliasi.html','')+'?ref='+r;
    document.getElementById('afStat').textContent=(+(localStorage.getItem('wz.refHit')||0))+' kunjungan';
  }
  window.mkCode=function(){
    var r='WZ'+Math.random().toString(36).slice(2,7).toUpperCase();
    localStorage.setItem('wz.ref',r);localStorage.setItem('wz.refHit','0');show();sfx.success();
  };
  window.afReset=function(){localStorage.removeItem('wz.ref');localStorage.setItem('wz.refHit','0');show();sfx.warn()};
  show();
})();
