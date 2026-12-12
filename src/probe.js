(function(){
  function $(i){return document.getElementById(i)}
  window.probeHeaders=async function(){
    var d=$('pbHost').value.trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'');
    if(!d){$('pbOut').textContent='Isi domain';return}
    $('pbOut').textContent='Mengambil header…';
    try{
      var r=await fetch('https://api.hackertarget.com/httpheaders/?q='+encodeURIComponent(d));
      var t=await r.text();
      if(/error|API count/i.test(t)&&t.length<80){$('pbOut').textContent=t;return}
      var rows=t.split('\n').filter(Boolean).map(function(l){
        var m=l.match(/^([A-Za-z0-9-]+):\s*(.*)$/);
        if(!m)return null;
        var k=m[1].toLowerCase(),v=m[2],st=1,note='';
        if(k==='strict-transport-security'){st=0;note=' · HSTS ada'}
        if(k==='content-security-policy')note=' · CSP ada';
        if(k==='x-frame-options')note=' · anti clickjacking';
        if(k==='server'&&/\d/.test(v)){st=0;note=' · versi terbuka'}
        if(k==='x-powered-by'){st=0;note=' · teknologi terbuka'}
        var c=st===1?'#4ade80':'#fbbf24';
        return '<div style="padding:1px 0"><span style="color:'+c+'">'+k+'</span>: '+v+note+'</div>';
      }).filter(Boolean);
      $('pbOut').innerHTML=rows.join('')||t.slice(0,800);
      sfx.ok();
    }catch(e){$('pbOut').textContent='Gagal: '+e.message}
  };
  window.probePorts=async function(){
    var d=$('pbHost').value.trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'');
    if(!d){$('pbOut').textContent='Isi domain';return}
    $('pbOut').textContent='Mencari IP…';
    try{
      var j=await fetch('https://dns.google/resolve?name='+encodeURIComponent(d)+'&type=A').then(function(r){return r.json()});
      var ip=(j.Answer||[]).filter(function(x){return x.type===1})[0];
      if(!ip){$('pbOut').textContent='Domain tidak menunjuk IP';return}
      $('pbOut').textContent='Memindai '+ip.data+' …';
      var r2=await fetch('https://api.hackertarget.com/nmap/?q='+ip.data);
      var t=await r2.text();
      var open=(t.match(/(\d+)\/(tcp|udp)\s+open\s+(\S+)/g)||[]);
      $('pbOut').innerHTML=(open.length?'<b style="color:#fbbf24">'+open.length+' port terbuka</b><br>'
        +open.map(function(x){return '<div>'+x+'</div>'}).join(''):'<span style="color:#4ade80">Tidak ada port umum terbuka</span>')
        +'<div style="color:#5e8f74;font-size:9px;margin-top:4px">Sumber: hackertarget · batas 50/hari</div>';
      open.length?sfx.err():sfx.ok();
    }catch(e){$('pbOut').textContent='Gagal: '+e.message}
  };
})();
