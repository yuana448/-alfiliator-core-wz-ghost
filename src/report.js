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
    var a=[];try{a=JSON.parse(localStorage.getItem('wz.watch')||'[]')}catch(e){}
    var sub=[];try{sub=JSON.parse(localStorage.getItem('wz.watchSub')||'{}')}catch(e){}
    var L=['LAPORAN PAPARAN DATA','Waktu: '+new Date().toLocaleString('id-ID'),
      'Organisasi: '+o,'Diperiksa oleh: '+b,'','Ringkasan temuan:'];
    if(a.length)a.forEach(function(x){L.push('· '+x.v+' — skor '+(x.s===null?'belum diperiksa':x.s))});
    else L.push('· Belum ada data dari radar');
    L.push('','Catatan:',n,'','Tanda tangan:');
    document.getElementById('rOut').textContent=L.join('\n');
    var img=document.createElement('img');
    img.src=localStorage.getItem('wz.sig')||'';
    img.style.maxWidth='220px';
    if(localStorage.getItem('wz.sig'))document.getElementById('rOut').appendChild(img);
    sfx.ok();
  };
  window.dlTxt=function(){
    var t=document.getElementById('rOut').textContent;
    if(!t){toast('Susun dulu');return}
    var bl=new Blob([t],{type:'text/plain'});
    var x=document.createElement('a');x.href=URL.createObjectURL(bl);x.download='laporan.txt';x.click();
  };
})();
