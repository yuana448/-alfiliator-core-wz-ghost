(function(){
  var SIG={'275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f':'EICAR test file',
    '44d88612fea8a8f36de82e1278abb02f':'EICAR (MD5)'};
  var lastText=null,lastName='';
  function ln(k,t,m){var c=k===1?'#4ade80':k===0?'#fbbf24':'#ff6b6b';
    return '<div style="padding:2px 0"><span style="color:'+c+'">['+(k===1?'OK':k===0?'WARN':'FAIL')+']</span> '+t+' — '+m+'</div>'}
  window.auditDevice=function(){var o=document.getElementById('auditOut'),r=[],s=0,tot=0;
    function add(k,t,m,w){tot+=w;if(k===1)s+=w;r.push(ln(k,t,m))}
    add(location.protocol==='https:'||location.hostname==='localhost'?1:2,'HTTPS',location.protocol.replace(':',''),15);
    add(navigator.cookieEnabled?1:2,'Cookie','',10);
    add(window.isSecureContext?1:2,'Secure context','',15);
    add(navigator.onLine?1:0,'Jaringan','',5);
    add(crypto&&crypto.subtle?1:2,'Crypto API','',10);
    var ls=false;try{localStorage.setItem('t','1');localStorage.removeItem('t');ls=true}catch(e){}
    add(ls?1:0,'Penyimpanan','',5);
    add(navigator.serviceWorker?1:0,'Service worker','',5);
    add(screen.width>=360?1:0,'Resolusi',screen.width+'x'+screen.height,5);
    add(!/Headless/i.test(navigator.userAgent)?1:0,'User agent',navigator.userAgent.slice(0,38)+'…',5);
    add((navigator.plugins||[]).length>0?1:0,'Plugin',(navigator.plugins||[]).length+'',5);
    add(navigator.doNotTrack==='1'?1:0,'Do Not Track',navigator.doNotTrack||'tidak aktif',5);
    add(1,'Zona waktu',Intl.DateTimeFormat().resolvedOptions().timeZone,5);
    var pct=Math.round(s/tot*100);o.innerHTML=r.join('');
    document.getElementById('auditScore').innerHTML='Skor: <b style="color:'+(pct>=80?'#4ade80':pct>=55?'#fbbf24':'#ff6b6b')+'">'+pct+'/100</b>';
    pct>=80?sfx.ok():sfx.err()};
  window.webrtcLeak=function(){var o=document.getElementById('leakOut');o.textContent='Mengumpulkan…';var ip={};
    try{var pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});pc.createDataChannel('x');
      pc.onicecandidate=function(e){if(!e.candidate)return;
        var m=e.candidate.candidate.match(/(\d{1,3}(?:\.\d{1,3}){3}|[a-f0-9]{1,4}(?::[a-f0-9]{0,4}){3,7})/i);if(m)ip[m[1]]=1};
      pc.createOffer().then(function(x){pc.setLocalDescription(x)});
      setTimeout(function(){var k=Object.keys(ip);
        o.innerHTML=k.length?'<b style="color:#fbbf24">'+k.length+' alamat:</b><br>'+k.join('<br>'):'Tidak terdeteksi.';pc.close()},2600)
    }catch(e){o.textContent='WebRTC tidak didukung'}};
  window.scanFile=async function(){var f=document.getElementById('fileIn').files[0],o=document.getElementById('fileOut');
    if(!f){o.textContent='Pilih berkas';return}
    o.textContent='Menghitung hash…';
    var buf=await f.arrayBuffer();
    var h=await crypto.subtle.digest('SHA-256',buf);
    var hh=[].map.call(new Uint8Array(h),function(x){return x.toString(16).padStart(2,'0')}).join('');
    var ext=(f.name.split('.').pop()||'').toLowerCase(),parts=f.name.split('.');
    var dbl=parts.length>2&&['exe','scr','bat','js','vbs'].indexOf(ext)>=0;
    var r=[];
    r.push(SIG[hh]?ln(2,'Tanda tangan',SIG[hh]):ln(1,'Tanda tangan','tidak cocok basis'));
    var mg=new Uint8Array(buf.slice(0,4));
    if(mg[0]===0x4d&&mg[1]===0x5a)r.push(ln(0,'Format','PE/EXE Windows'));
    else if(mg[0]===0x7f&&mg[1]===0x45)r.push(ln(0,'Format','ELF Linux'));
    else r.push(ln(1,'Format','data biasa'));
    if(dbl)r.push(ln(0,'Nama berkas','ekstensi ganda'));
    if(['js','txt','vbs','ps1','html','bat'].indexOf(ext)>=0){
      lastText=await f.text();lastName=f.name;
      var sus=[];
      if(/eval\s*\(\s*(atob|unescape|decodeURIComponent)/i.test(lastText))sus.push('eval+decode');
      if(/fromCharCode\s*\(/i.test(lastText))sus.push('fromCharCode');
      if(/ActiveXObject|WScript\.Shell/i.test(lastText))sus.push('ActiveX');
      if(/powershell.*-enc/i.test(lastText))sus.push('PowerShell -enc');
      if(/document\.write\s*\(\s*['"]<iframe/i.test(lastText))sus.push('iframe injection');
      r.push(sus.length?ln(0,'Heuristik',sus.join(', ')):ln(1,'Heuristik','bersih'));
    }
    r.push(ln(1,'Ukuran',(f.size/1024).toFixed(1)+' KB'));
    r.push('<div style="color:#5e8f74;font-size:9px;word-break:break-all">SHA-256: '+hh+'</div>');
    var bad=r.join('').indexOf('[FAIL]')>=0;
    o.innerHTML=(bad?'<b style="color:#ff6b6b">PERLU DIPERIKSA</b><br>':'<b style="color:#4ade80">TAMPAK AMAN</b><br>')+r.join('');
    bad?sfx.err():sfx.ok()};
  window.makeEicar=function(){var s='X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*';
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/plain'}));a.download='eicar.txt';a.click();
    toast('Berkas uji diunduh, lalu pindai');sfx.ok()};
  window.cleanFile=function(){var o=document.getElementById('fileOut');
    if(!lastText){o.textContent='Pindai berkas skrip dulu';return}
    var l=lastText.split('\n').filter(function(x){
      return !/eval\s*\(\s*(atob|unescape|decodeURIComponent)/i.test(x)&&!/document\.write\s*\(\s*['"]<iframe/i.test(x)});
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([l.join('\n')],{type:'text/plain'}));
    a.download='bersih-'+lastName;a.click();
    o.innerHTML='<b style="color:#4ade80">Dibersihkan</b> — '+(lastText.split('\n').length-l.length)+' baris dibuang.';sfx.ok()};
  window.fingerprint=function(){var c=document.createElement('canvas');c.width=200;c.height=40;
    var x=c.getContext('2d');x.font='14px Arial';x.fillStyle='#f60';x.fillRect(0,0,100,20);x.fillStyle='#069';x.fillText('WZ',2,15);
    var gl=document.createElement('canvas').getContext('webgl'),gpu='-';
    try{var d=gl.getExtension('WEBGL_debug_renderer_info');gpu=d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):'terbatas'}catch(e){}
    var r=[['Canvas',c.toDataURL().slice(-28)],['GPU',gpu],['Layar',screen.width+'x'+screen.height],
      ['Zona',Intl.DateTimeFormat().resolvedOptions().timeZone],['Core',navigator.hardwareConcurrency||'?'],
      ['Sentuh',navigator.maxTouchPoints],['Platform',navigator.platform]];
    document.getElementById('fpOut').innerHTML=r.map(function(x){return '<div>'+x[0]+': <b>'+x[1]+'</b></div>'}).join('')};
  if(window.QRCode)new QRCode(document.getElementById('qrGuest'),{text:location.href,width:150,height:150,colorDark:'#04180c',colorLight:'#fff'});
})();
