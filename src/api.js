(function(){
  function dns(h,t){return fetch('https://dns.google/resolve?name='+encodeURIComponent(h)+'&type='+t).then(function(r){return r.json()})}
  window.apRun=async function(){
    var h=document.getElementById('apH').value.trim(),t=document.getElementById('apT').value,o=document.getElementById('apOut');
    o.textContent='memuat…';
    try{var j=await dns(h,t);
      o.textContent=JSON.stringify(j.Answer||j,null,2).slice(0,1200);sfx.ok()}catch(e){o.textContent='gagal: '+e.message}
  };
  window.apDmarc=async function(){
    var o=document.getElementById('apOut2');o.textContent='memuat…';
    try{var j=await dns('_dmarc.'+document.getElementById('apH').value.trim(),'TXT');
      o.textContent=JSON.stringify(j.Answer||j,null,2).slice(0,900)}catch(e){o.textContent='gagal'}
  };
  window.apPw=async function(){
    var p=document.getElementById('apPw').value,o=document.getElementById('apOut3');
    if(!p){o.textContent='isi sandi';return}
    var h=[].map.call(new Uint8Array(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(p))),
      function(x){return x.toString(16).padStart(2,'0')}).join('').toUpperCase();
    o.textContent='prefix: '+h.slice(0,5)+' · sisa: '+h.slice(5);
    try{var r=await fetch('https://api.pwnedpasswords.com/range/'+h.slice(0,5));
      var t=await r.text(),f=0;
      t.split('\n').forEach(function(l){var q=l.split(':');if(q[0]&&q[0].trim()===h.slice(5))f=parseInt(q[1])});
      o.textContent+='\nhasil: '+(f?'bocor '+f+' kali':'tidak ditemukan');
    }catch(e){o.textContent+='\ngagal memeriksa'}
  };
})();
