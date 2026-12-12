(function(){
  var SUB={},KEY='wz.watch';
  function $(i){return document.getElementById(i)}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
  function score(){
    var k=Object.keys(SUB);if(!k.length){$('gsc').textContent='—';$('glbl').textContent='Belum ada uji';$('gbar').style.width='0';return}
    var s=Math.round(k.reduce(function(a,x){return a+SUB[x]},0)/k.length);
    $('gsc').textContent=s+'/100';$('gbar').style.width=s+'%';
    $('gbar').style.background=s>=75?'#4ade80':s>=50?'#fbbf24':'#ff6b6b';
    $('glbl').textContent=s>=75?'Aman':s>=50?'Perlu perbaikan':'Berisiko tinggi';
    s>=75?sfx.ok():sfx.err();
  }
  function setSub(k,v){SUB[k]=v;score()}
  function log(type,target,sc,findings){
    try{
      var a=JSON.parse(localStorage.getItem('wz.radar')||'[]');
      a.unshift({t:Date.now(),type:type,target:target,s:sc,f:findings||[]});
      localStorage.setItem('wz.radar',JSON.stringify(a.slice(0,60)));
    }catch(e){}
  }
  function fix(l){$('fix').innerHTML=l.map(function(x){return '· '+x}).join('<br>')}

  function bits(p){var s=0;if(/[a-z]/.test(p))s+=26;if(/[A-Z]/.test(p))s+=26;if(/[0-9]/.test(p))s+=10;if(/[^a-zA-Z0-9]/.test(p))s+=32;
    if(!s)return 0;var b=p.length*Math.log2(s);if(/^(.)\1+$/.test(p))b*=.35;if(/1234|qwer|password|admin/i.test(p))b*=.7;return Math.round(b)}
  window.pwStrength=function(){
    var p=$('rPw').value,b=bits(p);
    if(!p){$('rPwOut').textContent='—';return}
    $('rPwOut').textContent='Entropi '+b+' bit — '+(b<40?'lemah':b<70?'sedang':b<100?'kuat':'sangat kuat');
    setSub('pw',b>=100?100:b>=70?70:b>=40?40:15);
  };
  window.genStrong=function(){
    var s='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+';
    var a=new Uint32Array(24);crypto.getRandomValues(a);var o='';
    for(var i=0;i<24;i++)o+=s[a[i]%s.length];
    $('rPw').value=o;$('rPw').type='text';pwStrength();sfx.success();
  };
  window.pwBreach=async function(){
    var p=$('rPw').value;if(!p){$('rPwOut').textContent='Isi sandi';return}
    $('rPwOut').textContent='Memeriksa…';
    try{
      var h=[].map.call(new Uint8Array(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(p))),
        function(x){return x.toString(16).padStart(2,'0')}).join('').toUpperCase();
      var r=await fetch('https://api.pwnedpasswords.com/range/'+h.slice(0,5));
      if(!r.ok)throw new Error('HTTP '+r.status);
      var t=await r.text(),f=0;
      t.split('\n').forEach(function(l){var q=l.split(':');if(q[0]&&q[0].trim()===h.slice(5))f=parseInt(q[1])});
      if(f){log('sandi','—',10,['bocor '+f+' kali']);$('rPwOut').innerHTML='<b style="color:#ff6b6b">Bocor '+f.toLocaleString('id-ID')+' kali.</b>';setSub('pwb',10);sfx.err();
        fix(['Ganti sandi ini sekarang.','Ganti juga di akun lain yang memakai sandi sama.','Aktifkan 2FA.'])}
      else{log('sandi','—',100,[]);$('rPwOut').innerHTML='<b style="color:#4ade80">Tidak ditemukan di basis kebocoran.</b>';setSub('pwb',100);sfx.ok()}
    }catch(e){$('rPwOut').textContent='Gagal: '+e.message+' — periksa koneksi'}
  };

  async function hibp(email){
    var r=await fetch('https://haveibeenpwned.com/api/v3/breachedaccount/'+encodeURIComponent(email),
      {headers:{'hibp-api-key':CFG.hibp}});
    if(r.status===404)return [];
    if(!r.ok)throw new Error('HTTP '+r.status);
    var d=await r.json();
    return d.map(function(x){return x.Name+' ('+x.BreachDate.slice(0,7)+')'});
  }
  async function xon(email){
    var r=await fetch('https://api.xposedornot.com/v1/check-email/'+encodeURIComponent(email));
    if(r.status===404)return [];
    if(!r.ok)throw new Error('HTTP '+r.status);
    var j=await r.json();
    var out=[];
    function walk(v){
      if(typeof v==='string'){if(v.indexOf('@')<0&&v.length<60)out.push(v)}
      else if(Array.isArray(v))v.forEach(walk);
      else if(v&&typeof v==='object')Object.keys(v).forEach(function(k){walk(v[k])});
    }
    walk(j.breaches);
    return out.filter(function(x,i){return out.indexOf(x)===i}).slice(0,15);
  }
  window.emClear=function(){$('rEm').value='';$('rEmOut').textContent='—'};
  window.emCheck=async function(){
    var raw=$('rEm').value.split(/[\s,;]+/).filter(function(x){return x.indexOf('@')>0});
    if(!raw.length){$('rEmOut').textContent='Masukkan minimal satu email';sfx.err();return}
    var uniq=raw.filter(function(x,i){return raw.indexOf(x)===i}).slice(0,15);
    var out=$('rEmOut');out.innerHTML='';
    var total=0,bad=0;
    for(var i=0;i<uniq.length;i++){
      var e=uniq[i].trim().toLowerCase();
      var row=document.createElement('div');
      row.style.padding='2px 0';
      row.innerHTML='<span style="color:#5e8f74">'+esc(e)+' — memeriksa…</span>';
      out.appendChild(row);
      var list=null,src='';
      try{
        if(CFG.hibp){list=await hibp(e);src='HIBP'}
        else{list=await xon(e);src='XposedOrNot'}
      }catch(err){
        if(!CFG.hibp){try{list=await xon(e);src='XposedOrNot'}catch(e2){row.innerHTML='<span style="color:#fbbf24">'+esc(e)+' — gagal ('+err.message+')</span>';await wait(700);continue}}
        else{row.innerHTML='<span style="color:#fbbf24">'+esc(e)+' — gagal ('+err.message+')</span>';await wait(700);continue}
      }
      total++;
      if(list&&list.length){
        bad++;
        log('email',e,20,list.slice(0,6));
        row.innerHTML='<span style="color:#ff6b6b">'+esc(e)+' — '+list.length+' kebocoran ('+src+')</span><br>'
          +'<span style="color:#5e8f74;font-size:9px">· '+list.slice(0,6).map(esc).join(' · ')+'</span>';
      }else{
        row.innerHTML='<span style="color:#4ade80">'+esc(e)+' — bersih ('+src+')</span>';
      }
      await wait(650);
    }
    if(total){setSub('em',bad===0?100:bad>=Math.ceil(total/2)?20:60);bad?sfx.err():sfx.ok();
      if(bad)fix(['Ganti sandi akun yang muncul.','Aktifkan 2FA di email utama.','Waspadai phishing yang menyebut nama situs bocor.'])}
    else{$('rEmOut').innerHTML+='<div style="color:#fbbf24;margin-top:5px">Semua permintaan gagal. Periksa koneksi.</div>';sfx.err()}
  };

  function dns(n,t){return fetch('https://dns.google/resolve?name='+encodeURIComponent(n)+'&type='+t).then(function(r){return r.json()})}
  window.domCheck=async function(){
    var d=$('rDom').value.trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'').toLowerCase();
    if(!d){$('rDomOut').textContent='Isi domain';return}
    $('rDomOut').textContent='Mengambil DNS…';
    var r=[],s=0;
    function add(k,t,m,w){if(k===1)s+=w;r.push([k,t,m])}
    try{
      var ns=await dns(d,'NS');add((ns.Answer||[]).length?1:0,'NS',(ns.Answer||[]).length?ns.Answer.length+' server':'tidak ada',15);
      var mx=await dns(d,'MX');add((mx.Answer||[]).length?1:0,'MX',(mx.Answer||[]).length?mx.Answer.length+' server':'tidak ada',20);
      var tx=await dns(d,'TXT');
      var spf=(tx.Answer||[]).some(function(x){return /v=spf1/i.test(x.data)});
      add(spf?1:2,'SPF',spf?'ada':'tidak ada',25);
      var dm=await dns('_dmarc.'+d,'TXT'),dd=(dm.Answer||[]).map(function(x){return x.data});
      var hd=dd.some(function(x){return /v=DMARC1/i.test(x)}),st=dd.some(function(x){return /p=reject/i.test(x)});
      add(hd?(st?1:0):2,'DMARC',hd?(st?'p=reject':'monitoring'):'tidak ada',25);
      var caa=await dns(d,'CAA');add((caa.Answer||[]).length?1:0,'CAA',(caa.Answer||[]).length?'dibatasi':'tidak ada',15);
      var dk=[];
      for(var sel of ['default','google','s1','k1']){
        try{var q=await dns(sel+'._domainkey.'+d,'TXT');
          if((q.Answer||[]).length)dk.push(sel)}catch(e){}
      }
      r.push([dk.length?1:0,'DKIM',dk.length?dk.join(', '):'tidak terdeteksi']);
      $('rDomOut').innerHTML='Skor domain '+s+'/100<br>'+r.map(function(x){
        var c=x[0]===1?'#4ade80':x[0]===0?'#fbbf24':'#ff6b6b';
        return '<span style="color:'+c+'">['+(x[0]===1?'OK':x[0]===0?'WARN':'FAIL')+']</span> '+x[1]+' — '+x[2]}).join('<br>');
      setSub('dom',s);log('domain',d,s,r.map(function(x){return x[1]+': '+x[2]}));s>=70?sfx.ok():sfx.err();
      if(s<70)fix(['Tambahkan SPF yang membatasi pengirim.','Naikkan DMARC ke p=reject.','Pasang DKIM di penyedia email.','Batasi penerbit sertifikat dengan CAA.']);
    }catch(e){$('rDomOut').textContent='Gagal: '+e.message}
  };

  var TLDS=['.biz','.xyz','.top','.click','.link','.live','.icu','.cfd','.sbs','.rest','.zip','.mov','.online','.site'];
  var SHORT=['bit.ly','tinyurl.com','t.co','goo.gl','s.id','linktr.ee','cutt.ly','rebrand.ly'];
  var BRANDS=['tokopedia','shopee','bca','bri','mandiri','bni','dana','ovo','gopay','gojek','instagram','facebook','whatsapp','telkomsel','jne','pln','djp','bibit','ajaib'];
  var BAIT=['login','verifikasi','klaim','hadiah','gratis','blokir','rekening','konfirmasi','pemenang','undian','segera','kadaluarsa'];
  function lev(a,b){var m=[];for(var i=0;i<=b.length;i++)m[i]=[i];
    for(var j=0;j<=a.length;j++)m[0][j]=j;
    for(var i2=1;i2<=b.length;i2++)for(var j2=1;j2<=a.length;j2++)
      m[i2][j2]=Math.min(m[i2-1][j2]+1,m[i2][j2-1]+1,m[i2-1][j2-1]+(a[j2-1]===b[i2-1]?0:1));
    return m[b.length][a.length]}
  window.urlCheck=function(){
    var raw=$('rUrl').value.trim();if(!raw){$('rUrlOut').textContent='Isi URL';return}
    var u;try{u=new URL(raw.indexOf('//')<0?'https://'+raw:raw)}catch(e){$('rUrlOut').textContent='URL tidak valid';return}
    var h=u.hostname.toLowerCase(),f=[],s=100;
    function bad(t,m,minus){f.push([2,t,m]);s-=minus}
    function good(t,m){f.push([1,t,m])}
    if(u.protocol==='http:')bad('Protokol','HTTP tanpa TLS',20);else good('Protokol','HTTPS');
    if(/^\d{1,3}(\.\d{1,3}){3}$/.test(h))bad('Host','alamat IP',20);
    if(/^xn--/.test(h)||h.indexOf('.xn--')>=0)bad('Punycode','huruf samaran',25);
    if(SHORT.indexOf(h)>=0)bad('Pemendek','tujuan tersembunyi',20);
    var parts=h.split('.').filter(Boolean);
    if(parts.length>4)bad('Subdomain',(parts.length-1)+' lapis',15);else good('Subdomain',(parts.length-1)+' lapis');
    if(h.length>32)bad('Panjang host',h.length+' karakter',10);
    if(TLDS.some(function(t){return h.endsWith(t)}))bad('TLD',parts[parts.length-1],15);else good('TLD',parts[parts.length-1]);
    if(raw.indexOf('@')>raw.indexOf('//')+2&&raw.indexOf('@')<raw.lastIndexOf('/'))bad('Karakter @','@ di dalam URL',15);
    if(u.port&&['','80','443'].indexOf(u.port)<0)bad('Port',u.port,10);
    if(/%2f|%2e|%3d/i.test(u.pathname))bad('Karakter terkode','%2f / %3d',10);
    var bait=BAIT.filter(function(b){return raw.toLowerCase().indexOf(b)>=0});
    if(bait.length)bad('Kata pancingan',bait.join(', '),Math.min(25,bait.length*5));else good('Kata pancingan','tidak ada');
    var base=parts[parts.length-2]||'';
    var near=BRANDS.filter(function(b){return b!==base&&lev(base,b)<=2});
    if(near.length)bad('Mirip merek','menyerupai '+near.join(', '),25);else good('Merek','tidak menyerupai');
    if((h.match(/-/g)||[]).length>2)bad('Tanda hubung','berlebihan',10);
    if(u.pathname.split('/').filter(Boolean).length>4)bad('Kedalaman',u.pathname.split('/').filter(Boolean).length+' segmen',8);
    if(/\.(exe|apk|zip|rar|scr|msi)$/i.test(u.pathname))bad('Berkas','unduhan langsung',10);
    s=Math.max(0,Math.min(100,s));
    var lv=s>=80?'Rendah':s>=55?'Sedang':s>=30?'Tinggi':'Sangat tinggi';
    $('rUrlOut').innerHTML='<b>Risiko: '+lv+' ('+s+'/100)</b><br>'+f.map(function(x){
      var c=x[0]===1?'#4ade80':x[0]===0?'#fbbf24':'#ff6b6b';
      return '<span style="color:'+c+'">['+(x[0]===1?'OK':'WARN')+']</span> '+x[1]+' — '+x[2]}).join('<br>');
    setSub('url',s);log('url',raw,s,f.map(function(x){return x[1]+': '+x[2]}));s>=80?sfx.ok():sfx.err();
    if(s<80)fix(['Buka lewat aplikasi resmi.','Periksa ejaan domain huruf per huruf.','Jangan isi sandi di halaman hasil tautan.']);
  };
  window.ipLeak=function(){
    var o=$('rIpOut');o.textContent='Mengumpulkan…';var ip={};
    try{
      var pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
      pc.createDataChannel('x');
      pc.onicecandidate=function(e){if(!e.candidate)return;
        var m=e.candidate.candidate.match(/(\d{1,3}(?:\.\d{1,3}){3}|[a-f0-9]{1,4}(?::[a-f0-9]{0,4}){3,7})/i);if(m)ip[m[1]]=1};
      pc.createOffer().then(function(x){pc.setLocalDescription(x)});
      setTimeout(function(){
        var k=Object.keys(ip);
        o.innerHTML=k.length?'<b style="color:#fbbf24">'+k.length+' alamat tampak:</b><br>'+k.join('<br>'):'Tidak terdeteksi.';
        setSub('ip',k.length>2?40:100);pc.close();
      },2600);
    }catch(e){o.textContent='WebRTC tidak didukung'}
  };
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
  function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
  window.wAdd=function(){
    var v=$('wVal').value.trim();if(!v){toast('Isi dulu');return}
    var a=load();
    if(a.some(function(x){return x.v===v})){toast('Sudah ada');return}
    a.push({v:v,s:null,t:Date.now()});save(a);$('wVal').value='';wDraw();sfx.ok();
  };
  window.wDel=function(i){var a=load();a.splice(i,1);save(a);wDraw();sfx.warn()};
  window.wDraw=function(){
    var a=load(),g=$('wList');
    if(!a.length){g.textContent='Kosong.';return}
    g.innerHTML=a.map(function(x,i){
      var c=x.s===null?'#5e8f74':x.s>=75?'#4ade80':x.s>=50?'#fbbf24':'#ff6b6b';
      return '<div style="display:flex;gap:8px;padding:2px 0"><span style="flex:1;word-break:break-all">'+esc(x.v)+'</span>'
        +'<span style="color:'+c+'">'+(x.s===null?'—':x.s)+'</span>'
        +'<span style="cursor:pointer;color:#5e8f74" onclick="wDel('+i+')">x</span></div>';
    }).join('');
  };
  function kind(v){
    if(/^https?:\/\//i.test(v)||(v.indexOf('/')>=0&&v.indexOf('@')<0))return 'url';
    if(v.indexOf('@')>0)return 'email';
    return 'domain';
  }
  window.wRun=async function(){
    var a=load();if(!a.length){toast('Daftar kosong');return}
    toast('Memeriksa '+a.length+' item');
    for(var i=0;i<a.length;i++){
      var v=a[i].v,old=a[i].s,k=kind(v);
      try{
        if(k==='email'){$('rEm').value=v;await emCheck();a[i].s=SUB.em}
        else if(k==='url'){$('rUrl').value=v;urlCheck();a[i].s=SUB.url}
        else{$('rDom').value=v;await domCheck();a[i].s=SUB.dom}
        a[i].d=(old===null||old===undefined)?null:a[i].s-old;
      }catch(e){}
      save(a);wDraw();await wait(500);
    }
    sfx.success();toast('Selesai');
  };
  window.dlReport=function(){
    var a=load(),L=['LAPORAN PAPARAN — '+new Date().toLocaleString('id-ID'),''];
    L.push('Skor: '+($('gsc').textContent||'—'));
    L.push('Rincian: '+JSON.stringify(SUB));
    L.push('');L.push('Daftar pantau:');
    a.forEach(function(x){L.push('- '+x.v+' → '+(x.s===null?'belum diperiksa':x.s))});
    L.push('');L.push('Tindakan:');L.push($('fix').textContent);
    L.push('');L.push('Indikatif, dibuat oleh ALFILIATOR Radar.');
    var b=new Blob([L.join('\n')],{type:'text/plain'});
    var x2=document.createElement('a');x2.href=URL.createObjectURL(b);x2.download='laporan-paparan.txt';x2.click();sfx.ok();
  };
  wDraw();
})();
