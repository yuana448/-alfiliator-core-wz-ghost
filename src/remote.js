(function(){
var W=window;
function api(){ try{ return (localStorage.getItem('wz.api')||'').replace(/\/+$/,'') }catch(e){ return '' } }
function on(){ return !!api() }
async function pos(jalur,data){
  var b=api(); if(!b) throw new Error('worker belum diatur');
  var r=await fetch(b+jalur,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data||{})});
  return r.json();
}
function buka(kunci,dev){ return pos('/buka',{kunci:kunci,dev:dev}) }
function cek(token,dev){ return pos('/cek',{token:token,dev:dev}) }
function cabut(token,id){ return pos('/cabut',{token:token,id:id}) }
function affBuat(token){ return pos('/aff',{aksi:'buat',token:token}) }
function affCek(kode){ return pos('/aff',{aksi:'cek',kode:kode}) }
function status(){ return pos('/status',{}) }
function dns(nama,tipe){ return pos('/dns',{nama:nama,tipe:tipe}) }
function terjemah(teks,dari,ke){ return pos('/terjemah',{teks:teks,dari:dari,ke:ke}) }
function token(){ try{ var s=JSON.parse(localStorage.getItem('wz.sess')||'null'); return s&&s.tok?s.tok:'' }catch(e){ return '' } }
function dev(){ try{ return (localStorage.getItem('wz.dev')||'') }catch(e){ return '' } }

function terjemahPasang(){
  var box=document.querySelector('[id*="trj"],[id*="trans"],[id*="terjemah"]');
  if(!box||box.dataset.wr||!on()) return;
  box.dataset.wr='1';
  var btn=document.createElement('button');
  btn.className='btn'; btn.textContent='Terjemahan mesin (worker)';
  var out=document.createElement('div'); out.className='out';
  btn.onclick=async function(){
    var teks=box.value||box.textContent||'';
    if(!teks.trim()){ out.textContent='Isi teks dulu'; return }
    out.textContent='menerjemahkan…';
    try{
      var r=await terjemah(teks,'id','en');
      out.textContent=r.ok?r.hasil:('gagal: '+r.why);
    }catch(e){ out.textContent='worker tak terjangkau' }
  };
  box.parentElement.appendChild(btn); box.parentElement.appendChild(out);
}
document.addEventListener('DOMContentLoaded',terjemahPasang);

W.WZR={on:on,api:api,buka:buka,cek:cek,cabut:cabut,affBuat:affBuat,affCek:affCek,
  status:status,dns:dns,terjemah:terjemah,token:token,dev:dev};
})();
