(function(){
  function hx(b){return [].map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,'0')}).join('')}
  function bits(p){var s=0;if(/[a-z]/.test(p))s+=26;if(/[A-Z]/.test(p))s+=26;if(/[0-9]/.test(p))s+=10;if(/[^a-zA-Z0-9]/.test(p))s+=32;
    if(!s)return 0;var b=p.length*Math.log2(s);if(/^(.)\1+$/.test(p))b*=.35;if(/1234|qwer|password|admin/i.test(p))b*=.7;return Math.round(b)}
  window.pwMeter=function(){var v=pwIn.value,b=bits(v);pwEnt.textContent=b+' bit';
    pwBar.style.width=Math.min(100,b/128*100)+'%';
    var c=b<40?'#ff6b6b':b<70?'#fbbf24':'#4ade80';
    pwBar.style.background=c;pwLbl.textContent=b<40?'Lemah':b<70?'Sedang':b<100?'Kuat':'Sangat kuat';pwLbl.style.color=c};
  window.togglePw=function(){pwIn.type=pwIn.type==='password'?'text':'password'};
  async function rng(pre,suf,out){out.textContent='Memeriksa…';
    try{var r=await fetch('https://api.pwnedpasswords.com/range/'+pre);if(!r.ok)throw new Error('HTTP '+r.status);
      var t=await r.text(),f=0;t.split('\n').forEach(function(l){var p=l.split(':');if(p[0]&&p[0].trim()===suf)f=parseInt(p[1])});
      if(f){out.innerHTML='<b style="color:#ff6b6b">BOCOR '+f.toLocaleString('id-ID')+' kali.</b>';sfx.err();adv('bocor')}
      else{out.innerHTML='<b style="color:#4ade80">Tidak ditemukan.</b>';sfx.ok();adv('aman')}
    }catch(e){out.textContent='Gagal: '+e.message}}
  window.checkPwn=async function(){var p=pwIn.value;if(!p){pwRes.textContent='Isi sandi';return}
    var h=hx(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(p))).toUpperCase();
    rng(h.slice(0,5),h.slice(5),pwRes)};
  window.checkHash=async function(){var h=hashIn.value.trim().toUpperCase();
    if(h.length!==40){hashRes.textContent='SHA-1 harus 40 karakter';return}
    rng(h.slice(0,5),h.slice(5),hashRes)};
  async function xon(email){
    var r=await fetch('https://api.xposedornot.com/v1/check-email/'+encodeURIComponent(email));
    if(r.status===404)return [];
    if(!r.ok)throw new Error('HTTP '+r.status);
    var j=await r.json(),o=[];
    (function walk(v){
      if(typeof v==='string'){if(v.indexOf('@')<0&&v.length<60)o.push(v)}
      else if(Array.isArray(v))v.forEach(walk);
      else if(v&&typeof v==='object')Object.keys(v).forEach(function(k){walk(v[k])});
    })(j.breaches);
    return o.filter(function(x,i){return o.indexOf(x)===i}).slice(0,12);
  }
  window.checkEmail=async function(){
    var e=emIn.value.trim();
    if(!e||e.indexOf('@')<0){emRes.textContent='Email tidak valid';return}
    emRes.textContent='Memeriksa…';
    try{
      var list,src='XposedOrNot';
      if(CFG.hibp){
        src='HIBP';
        var r=await fetch('https://haveibeenpwned.com/api/v3/breachedaccount/'+encodeURIComponent(e),{headers:{'hibp-api-key':CFG.hibp}});
        if(r.status===404){emRes.innerHTML='<b style="color:#4ade80">Tidak ada kebocoran.</b>';sfx.ok();return}
        if(!r.ok)throw new Error('HTTP '+r.status);
        list=(await r.json()).map(function(x){return x.Name});
      }else{
        list=await xon(e);
      }
      if(!list.length){emRes.innerHTML='<b style="color:#4ade80">Tidak ada kebocoran ('+src+').</b>';sfx.ok();adv('aman');return}
      emRes.innerHTML='<b style="color:#ff6b6b">'+list.length+' kebocoran ('+src+')</b><br>'+
        list.slice(0,8).map(function(x){return '· '+x}).join('<br>');
      sfx.err();adv('bocor');
    }catch(e2){emRes.textContent='Gagal: '+e2.message+' — periksa koneksi'}
  };
  async function dns(n,t){var r=await fetch('https://dns.google/resolve?name='+encodeURIComponent(n)+'&type='+t);return r.json()}
  window.auditDomain=async function(){var d=domIn.value.trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'');
    if(!d){domRes.textContent='Isi domain';return}
    domRes.textContent='Mengambil DNS…';var rows=[],sc=0;
    try{var mx=await dns(d,'MX'),hm=(mx.Answer||[]).length;
      rows.push([hm?'OK':'WARN','MX',hm?hm+' server':'tidak ada']);if(hm)sc+=30;
      var sp=await dns(d,'TXT'),tx=(sp.Answer||[]).map(function(x){return x.data});
      var spf=tx.some(function(t){return /v=spf1/.test(t)});
      rows.push([spf?'OK':'CRIT','SPF',spf?'ada':'tidak ada']);if(spf)sc+=35;
      var dm=await dns('_dmarc.'+d,'TXT'),dt=(dm.Answer||[]).map(function(x){return x.data});
      var hd=dt.some(function(t){return /v=DMARC1/.test(t)}),st=dt.some(function(t){return /p=reject/.test(t)});
      rows.push([hd?(st?'OK':'WARN'):'CRIT','DMARC',hd?(st?'p=reject':'monitoring'):'tidak ada']);if(hd)sc+=st?35:18;
      var a=await dns(d,'A');rows.push([(a.Answer||[]).length?'OK':'WARN','A',(a.Answer||[]).length?'aktif':'tidak menunjuk host']);
      domRes.innerHTML='Skor: <b style="color:'+(sc>=70?'#4ade80':sc>=40?'#fbbf24':'#ff6b6b')+'">'+sc+'/100</b><br>'+
        rows.map(function(r){var c=r[0]==='OK'?'#4ade80':r[0]==='WARN'?'#fbbf24':'#ff6b6b';
          return '<span style="color:'+c+'">['+r[0]+']</span> '+r[1]+' — '+r[2]}).join('<br>');
      sc>=70?sfx.ok():sfx.err();adv(sc>=70?'dok':'dl')
    }catch(e){domRes.textContent='Gagal: '+e.message}};
  window.dork=function(){var d=domIn.value.trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'');
    if(!d){domRes.textContent='Isi domain';return}
    var l=['site:'+d+' ext:pdf','site:'+d+' intitle:index.of','site:'+d+' ext:sql|bak|env','site:'+d+' inurl:admin'];
    var o=document.getElementById('dorkRes');o.style.display='block';
    o.innerHTML=l.map(function(q){return '<a target="_blank" rel="noopener" style="color:var(--neon2)" href="https://www.google.com/search?q='+encodeURIComponent(q)+'">'+q+'</a>'}).join('<br>')};
  window.webrtcLeak=function(){var o=document.getElementById('leakOut');o.textContent='Mengumpulkan…';var ip={};
    try{var pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});pc.createDataChannel('x');
      pc.onicecandidate=function(e){if(!e.candidate)return;
        var m=e.candidate.candidate.match(/(\d{1,3}(?:\.\d{1,3}){3}|[a-f0-9]{1,4}(?::[a-f0-9]{0,4}){3,7})/i);if(m)ip[m[1]]=1};
      pc.createOffer().then(function(x){pc.setLocalDescription(x)});
      setTimeout(function(){var k=Object.keys(ip);
        o.innerHTML=k.length?'<b style="color:#fbbf24">'+k.length+' alamat:</b><br>'+k.join('<br>'):'Tidak terdeteksi.';pc.close()},2600)
    }catch(e){o.textContent='WebRTC tidak didukung'}};
  var A2={bocor:['Ganti sandi serupa di akun lain.','Aktifkan 2FA aplikasi.','Pakai password manager.'],
    aman:['Simpan di password manager.','Aktifkan 2FA di email utama.'],
    dl:['Tambahkan SPF.','Naikkan DMARC ke p=reject.','Aktifkan DKIM.'],dok:['Pantau laporan DMARC.','Audit per kuartal.']};
  function adv(k){var l=A2[k];if(l)document.getElementById('advice').innerHTML=l.map(function(x){return '· '+x}).join('<br>')}
  adv('aman');
})();
