(function(){
var W=window;
try{ if(!W.__realLS) W.__realLS=W.localStorage }catch(e){ W.__realLS=null }
var LIM={scan:5,leak:3,pdf:2}, OWNER=false;
var proxy={
  getItem:function(k){return sessionStorage.getItem(k)},
  setItem:function(k,v){sessionStorage.setItem(k,v)},
  removeItem:function(k){sessionStorage.removeItem(k)},
  clear:function(){sessionStorage.clear()},
  key:function(i){return sessionStorage.key(i)},
  get length(){return sessionStorage.length}
};
function swap(useReal){
  try{ Object.defineProperty(W,'localStorage',{value:useReal?W.__realLS:proxy,configurable:true,writable:true}) }catch(e){}
}
function isOwner(){ return !!(W.WZK&&W.WZK.state&&W.WZK.state()==='owner') }
function qget(){ try{return JSON.parse(sessionStorage.getItem('wz.q')||'{}')}catch(e){return {}} }
function qset(o){ try{sessionStorage.setItem('wz.q',JSON.stringify(o))}catch(e){} }
function use(kind){
  if(isOwner()) return true;
  var l=LIM[kind]; if(!l) return true;
  var o=qget(), n=o[kind]||0;
  if(n>=l) return false;
  o[kind]=n+1; qset(o); paint(); return true;
}
function toast(msg){
  var t=document.getElementById('wztoast');
  if(!t){
    t=document.createElement('div'); t.id='wztoast';
    t.style.cssText='position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:120;max-width:86vw;padding:10px 16px;border-radius:10px;background:#101a14;border:1px solid #2b6b46;color:#d6ffe6;font-size:13px;display:none';
    document.body.appendChild(t);
  }
  t.textContent=msg; t.style.display='block';
  clearTimeout(t._h); t._h=setTimeout(function(){t.style.display='none'},4200);
}
function paint(){
  var b=document.body; if(!b) return;
  b.classList.toggle('isowner',isOwner());
  b.classList.toggle('isguest',!isOwner());
  var chip=document.getElementById('qchip');
  if(isOwner()){
    if(chip) chip.remove();
    document.querySelectorAll('a.ownonly,a[href$="admin.html"],a[href$="kunci.html"]').forEach(function(a){a.style.opacity='';a.style.pointerEvents=''});
  }else{
    var o=qget();
    var txt='Tamu · pindai '+(LIM.scan-(o.scan||0))+' · bocor '+(LIM.leak-(o.leak||0))+' · PDF '+(LIM.pdf-(o.pdf||0));
    if(!chip){ chip=document.createElement('div'); chip.id='qchip'; document.body.appendChild(chip) }
    chip.textContent=txt;
  }
}
function hook(){
  return;
  document.querySelectorAll('[onclick]').forEach(function(el){
    if(el.dataset.qh) return; el.dataset.qh='1';
    var src=el.getAttribute('onclick')||'';
    var kind=/pindai|scan|deteksi/i.test(src)?'scan':/export|pdf|cetak|print/i.test(src)?'pdf':/cek|check|bocor|leak|audit/i.test(src)?'leak':null;
    if(!kind) return;
    var orig=el.onclick;
    el.onclick=function(e){
      if(!use(kind)){
        toast('Batas tamu habis ('+kind+' '+LIM[kind]+'/sesi). Buka dengan kunci pemilik untuk tanpa batas.');
        return false;
      }
      return orig.call(el,e);
    };
  });
}
function classify(el){
  var t=((el.id||'')+' '+(el.className||'')+' '+(el.getAttribute('onclick')||'')+' '+(el.textContent||'')).toLowerCase();
  if(/simpan|save|terapkan|atur|setel|konfigurasi|impor|import|ekspor data|reset|hapus|rotasi|cabut|kunci api|api key|ghost|pintu admin|broadcast|siarkan/.test(t)) return 'kontrol';
  if(/pindai|scan|deteksi|export|pdf|cetak|print|unduh|cek|check|bocor|leak|audit|periksa|uji|hitung|estimasi/.test(t)) return 'alat';
  if(/pesan|order|beli|paket|konsultasi|hubungi|whatsapp|wa\.me|mailto|tema|theme|warna|bahasa/.test(t)) return 'pesan';
  return null;
}
function quotaCapture(){
  document.addEventListener('click',function(e){
    if(isOwner()) return;
    var el=e.target.closest&&e.target.closest('button,.btn,a.btn');
    if(!el) return;
    var k=classify(el);
    if(!k||k==='pesan') return;
    if(k==='kontrol'){
      e.preventDefault(); e.stopPropagation();
      toast('Kontrol khusus pemilik. Alat tetap bisa dipakai tamu.');
      return;
    }
    if(!use(k)){
      e.preventDefault(); e.stopPropagation();
      toast('Kuota tamu habis ('+k+' '+LIM[k]+'/sesi). Buka kunci untuk tanpa batas.');
    }
  },true);
}
function tandai(){
  document.querySelectorAll('button,.btn').forEach(function(el){
    if(el.dataset.td) return;
    el.dataset.td='1';
    if(classify(el)==='kontrol'){ el.classList.add('terkunci'); if(!el.title) el.title='Kontrol khusus pemilik' }
  });
}
function trail(){
  var p=(location.pathname.split('/').pop()||'index.html');
  try{
    var a=JSON.parse(localStorage.getItem('wz.trail')||'[]');
    if(a.length&&a[0].p===p&&Date.now()-a[0].t<60000) return;
    a.unshift({t:Date.now(),p:p});
    localStorage.setItem('wz.trail',JSON.stringify(a.slice(0,200)));
  }catch(e){}
}
function panel(){
  if(!/admin\.html$/.test(location.pathname)) return;
  var wrap=document.querySelector('.wrap')||document.body;
  var d=document.createElement('div');
  d.className='panel ownonly'; d.id='ownpanel';
  d.innerHTML='<div class="ph">Panel Pemilik</div>'
   +'<div class="note">Hanya tampil untuk pemilik. Tamu tidak melihat ini.</div>'
   +'<div class="row"><button class="btn ghost" id="pTrail">Muat jejak tamu</button>'
   +'<button class="btn ghost" id="pExp">Ekspor data</button>'
   +'<button class="btn ghost" id="pRot">Rotasi kunci induk</button>'
   +'<button class="btn ghost" id="pPurge">Hapus data tamu</button></div>'
   +'<div class="row"><input id="pApi" placeholder="https://worker.workers.dev" style="flex:1">'
   +'<button class="btn ghost" id="pApiSave">Simpan URL worker</button>'
   +'<button class="btn ghost" id="pApiTest">Uji</button></div>'
   +'<div class="out" id="pOut">—</div>';
  wrap.appendChild(d);
  d.querySelector('#pTrail').onclick=function(){
    var a=JSON.parse((W.__realLS||localStorage).getItem('wz.trail')||'[]');
    d.querySelector('#pOut').innerHTML = a.length ? a.slice(0,40).map(function(x){
      return new Date(x.t).toLocaleString('id-ID')+' — '+x.p;
    }).join('<br>') : 'belum ada jejak';
  };
  d.querySelector('#pExp').onclick=function(){
    var L=W.__realLS||localStorage, o={};
    for(var i=0;i<L.length;i++){ var k=L.key(i); if(k.indexOf('wz.')===0) o[k]=L.getItem(k) }
    var b=new Blob([JSON.stringify(o,null,2)],{type:'application/json'});
    var a=document.createElement('a'); a.href=URL.createObjectURL(b);
    a.download='alfiliator-data-'+Date.now()+'.json'; a.click();
  };
  d.querySelector('#pRot').onclick=async function(){
    if(!confirm('Rotasi mematikan semua kunci lama. Lanjut?')) return;
    var m=await W.WZK.rotate();
    d.querySelector('#pOut').innerHTML='Kunci induk baru:<br><code>'+m+'</code>';
    toast('Kunci induk dirotasi. Kunci lama tidak berlaku.');
  };
  var ai=d.querySelector('#pApi');
  try{ ai.value=localStorage.getItem('wz.api')||'' }catch(e){}
  d.querySelector('#pApiSave').onclick=function(){
    var u=ai.value.trim().replace(/\/+$/,'');
    if(u&&!/^https:\/\//.test(u)){ toast('Harus https://'); return }
    if(u) (W.__realLS||localStorage).setItem('wz.api',u); else (W.__realLS||localStorage).removeItem('wz.api');
    toast(u?'URL worker disimpan':'URL worker dihapus');
  };
  d.querySelector('#pApiTest').onclick=async function(){
    if(!window.WZR||!WZR.on()){ d.querySelector('#pOut').textContent='URL belum diisi'; return }
    try{ var r=await WZR.status(); d.querySelector('#pOut').textContent=r.ok?'worker hidup, '+r.sehat+'/'+r.total+' target sehat':'worker menjawab tapi gagal' }
    catch(e){ d.querySelector('#pOut').textContent='worker tak terjangkau' }
  };
  d.querySelector('#pPurge').onclick=function(){
    var L=W.__realLS||localStorage;
    ['wz.trail','wz.visits','wz.att','wz.q'].forEach(function(k){ L.removeItem(k) });
    d.querySelector('#pOut').textContent='Jejak dan hitungan dihapus.';
  };
}
function boot(){
  document.head.insertAdjacentHTML('beforeend','<meta name="referrer" content="no-referrer-when-downgrade">');
  if(isOwner()) swap(true); else swap(false);
  paint(); hook(); quotaCapture(); trail(); panel();
  addEventListener('wzchange',function(){ swap(isOwner()); paint(); });
  var mo=new MutationObserver(function(){ hook(); });
  mo.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
