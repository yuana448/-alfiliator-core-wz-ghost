(function(){
  var cv=document.getElementById('sig');if(!cv)return;
  var ctx=cv.getContext('2d'),drawing=false,has=false;
  function fit(){var r=cv.getBoundingClientRect();cv.width=r.width*2;cv.height=300;
    ctx.scale(1,1);ctx.lineWidth=2.6;ctx.lineCap='round';ctx.strokeStyle='#0b1f14'}
  fit();addEventListener('resize',fit);
  function pos(e){var r=cv.getBoundingClientRect();
    var t=e.touches?e.touches[0]:e;return [t.clientX-r.left,t.clientY-r.top*.5]}
  cv.addEventListener('pointerdown',function(e){drawing=true;has=true;
    var p=pos(e);ctx.beginPath();ctx.moveTo(p[0],p[1]);cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',function(e){if(!drawing)return;
    var p=pos(e);ctx.lineTo(p[0],p[1]);ctx.stroke()});
  cv.addEventListener('pointerup',function(){drawing=false});
  window.clearSig=function(){ctx.clearRect(0,0,cv.width,cv.height);has=false;
    document.getElementById('sigNote').textContent='—'};
  window.saveSig=function(){
    if(!has){toast('Tanda tangan kosong');return}
    localStorage.setItem('wz.sig',cv.toDataURL());
    document.getElementById('sigNote').textContent='Tersimpan';
    sfx.ok();
  };
  window.buildReport=function(){
    var o=document.getElementById('lOrg').value||'—',
        b=document.getElementById('lBy').value||'—',
        n=document.getElementById('lNote').value||'—';
    var h=[];try{h=JSON.parse(localStorage.getItem('wz.radar')||'[]')}catch(e){}
    var L=['LAPORAN PAPARAN DATA','Waktu: '+new Date().toLocaleString('id-ID'),
      'Organisasi: '+o,'Diperiksa oleh: '+b,'',
      'Jumlah pemeriksaan: '+h.length,''];
    if(h.length){
      var by={};h.forEach(function(x){by[x.type]=(by[x.type]||0)+1});
      L.push('Rincian per jenis:');
      Object.keys(by).forEach(function(k){L.push('· '+k+': '+by[k]+' pemeriksaan')});
      L.push('','Temuan:');
      h.forEach(function(x){
        L.push('['+new Date(x.t).toLocaleString('id-ID')+'] '+x.type+' — '+(x.target==='—'?'sandi':x.target)+' · skor '+x.s);
        (x.f||[]).forEach(function(f){L.push('    - '+(typeof f==='string'?f:JSON.stringify(f)))});
      });
    }else L.push('Belum ada pemeriksaan. Jalankan Radar lebih dulu.');
    L.push('','Catatan:',n,'','Tanda tangan:');
    document.getElementById('rOut').textContent=L.join('\n');
    var img=document.createElement('img');
    img.src=localStorage.getItem('wz.sig')||'';
    img.style.maxWidth='220px';
    if(localStorage.getItem('wz.sig'))document.getElementById('rOut').appendChild(img);
    sfx.ok();
  };
  window.sendMail=function(){
    var t=document.getElementById('rOut').textContent;
    if(!t){toast('Susun dulu');return}
    location.href='mailto:?subject='+encodeURIComponent('Laporan paparan')+'&body='+encodeURIComponent(t.slice(0,1800));
  };
  window.sendWa=function(){
    var t=document.getElementById('rOut').textContent;
    if(!t){toast('Susun dulu');return}
    window.open('https://wa.me/6281292442362?text='+encodeURIComponent(t.slice(0,1400)),'_blank');
  };
  window.dlTxt=function(){
    var t=document.getElementById('rOut').textContent;
    if(!t){toast('Susun dulu');return}
    var bl=new Blob([t],{type:'text/plain'});
    var x=document.createElement('a');x.href=URL.createObjectURL(bl);x.download='laporan.txt';x.click();
  };
})();

/* tanda air laporan */
(function(){
  function mark(){
    var g=window.WZK&&WZK.state&&WZK.state()!=='owner';
    if(!g) return;
    var t=document.querySelector('.wrap')||document.body;
    if(document.getElementById('wmmark')) return;
    var d=document.createElement('div'); d.id='wmmark';
    d.textContent='LAPORAN TAMU · ALFILIATOR · '+new Date().toLocaleDateString('id-ID');
    d.style.cssText='margin-top:18px;padding:8px 10px;border:1px dashed #2b6b46;border-radius:8px;font-size:11px;opacity:.8';
    t.appendChild(d);
    var s=document.createElement('style');
    s.textContent='@media print{#wmmark{display:block!important}body.isguest::after{color:rgba(0,0,0,.08)}}';
    document.head.appendChild(s);
  }
  document.addEventListener('DOMContentLoaded',mark);
  addEventListener('wzchange',function(){ var e=document.getElementById('wmmark'); if(e) e.remove(); mark(); });
})();

/* tanda tangan laporan */
async function hashTeks(x){
  var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x));
  return [...new Uint8Array(b)].map(function(n){return ('0'+n.toString(16)).slice(-2)}).join('').slice(0,16).toUpperCase();
}
async function sigLaporan(){
  var teks = rptText();
  var h = await hashTeks(teks);
  var r = await WZK.make(1, 'P');
  var out = document.getElementById('sigOut');
  if(out) out.textContent = 'Tanda tangan: ' + h + '-' + r.split('-').pop();
  WZK.log('Tandatangani laporan ' + h);
  return h;
}
async function verifLaporan(){
  var teks = rptText();
  var h = await hashTeks(teks);
  var out = document.getElementById('sigOut');
  if(!out) return;
  var t = (out.textContent || '').replace('Tanda tangan: ', '');
  out.textContent = t.indexOf(h) === 0 ? 'Sah — isi tidak berubah (' + h + ')' : 'Tidak cocok — isi berubah';
}
