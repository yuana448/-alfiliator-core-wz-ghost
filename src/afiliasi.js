(function(){
  var c=document.getElementById('afCode');if(!c)return;
  function show(){
    var r=localStorage.getItem('wz.ref');
    if(!r){c.textContent='—';document.getElementById('afLink').textContent='—';return}
    c.textContent=r;
    document.getElementById('afLink').textContent=
      location.origin+location.pathname.replace('afiliasi.html','')+'?ref='+r;
    document.getElementById('afStat').textContent=(+(localStorage.getItem('wz.refHit')||0))+' kunjungan · perujuk: '+(localStorage.getItem('wz.refName')||'—');
  }
  function chk(b){var h=0;for(var i=0;i<b.length;i++)h=(h*31+b.charCodeAt(i))>>>0;
    return h.toString(36).toUpperCase().slice(-2).padStart(2,'X')}
  window.mkCode=function(){
    var nm=document.getElementById('afName').value.trim();
    if(!nm){toast('Isi nama perujuk');sfx.err();return}
    var base='WZ'+Math.random().toString(36).slice(2,7).toUpperCase();
    var r=base+'-'+chk(base);
    localStorage.setItem('wz.ref',r);
    localStorage.setItem('wz.refName',nm);
    localStorage.setItem('wz.refHit','0');
    try{var a=JSON.parse(localStorage.getItem('wz.aff')||'[]');
      a.unshift({r:r,n:nm,t:Date.now()});localStorage.setItem('wz.aff',JSON.stringify(a.slice(0,20)))}catch(e){}
    show();sfx.success();
  };
  window.afReset=function(){localStorage.removeItem('wz.ref');localStorage.setItem('wz.refHit','0');show();sfx.warn()};
  show();
})();

document.addEventListener('DOMContentLoaded',function(){
  var f=document.querySelector('#affForm input,#affIn');
  var out=document.getElementById('affOut');
  if(f&&out) f.addEventListener('input',function(){
    var k=f.value.trim();
    if(!k) return;
    out.textContent = WZK.affOk(k) ? 'Kode sah.' : 'Kode tidak sah atau salah ketik.';
    out.className = 'out ' + (WZK.affOk(k)?'ok':'bad');
  });
});

/* verifikasi afiliasi lewat worker */
document.addEventListener('DOMContentLoaded',function(){
  var f=document.querySelector('#affForm input,#affIn'), out=document.getElementById('affOut');
  if(!f||!out) return;
  var h;
  f.addEventListener('input',function(){
    clearTimeout(h); var kode=f.value.trim();
    if(!kode){ out.textContent=''; return }
    h=setTimeout(async function(){
      if(!window.WZR||!WZR.on()){ out.textContent=WZK.affOk(kode)?'Format sah (luring).':'Format salah.'; return }
      try{
        var r=await WZR.affCek(kode);
        out.textContent=r.terdaftar?'Kode terdaftar di server.':'Tidak terdaftar.';
        out.className='out '+(r.terdaftar?'ok':'bad');
      }catch(e){ out.textContent='worker tak terjangkau' }
    },500);
  });
});
