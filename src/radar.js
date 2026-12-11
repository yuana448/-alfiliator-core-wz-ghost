(function(){
  var SUB={},KEY='wz.watch';
  function $(i){return document.getElementById(i)}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  function score(){
    var k=Object.keys(SUB);if(!k.length){$('gsc').textContent='—';$('glbl').textContent='Belum ada uji';$('gbar').style.width='0';return}
    var s=Math.round(k.reduce(function(a,x){return a+SUB[x]},0)/k.length);
    $('gsc').textContent=s+'/100';$('gbar').style.width=s+'%';
    $('gbar').style.background=s>=75?'#4ade80':s>=50?'#fbbf24':'#ff6b6b';
    $('glbl').textContent=s>=75?'Aman':s>=50?'Perlu perbaikan':'Berisiko tinggi';
    s>=75?sfx.ok():sfx.err();
  }
  function setSub(k,v){SUB[k]=v;score()}
  function fix(list){$('fix').innerHTML=list.map(function(x){return '· '+x}).join('<br>')}

  function bits(p){var s=0;if(/[a-z]/.test(p))s+=26;if(/[A-Z]/.test(p))s+=26;if(/[0-9]/.test(p))s+=10;if(/[^a-zA-Z0-9]/.test(p))s+=32;
    if(!s)return 0;var b=p.length*Math.log2(s);if(/^(.)\1+$/.test(p))b*=.35;if(/1234|qwer|password|admin/i.test(p))b*=.7;return Math.round(b)}
  window.pwStrength=function(){
    var p=$('rPw').value,b=bits(p);
    if(!p){$('rPwOut').textContent='—';return}
    $('rPwOut').textContent='Entropi '+b+' bit — '+(b<40?'lemah':b<70?'sedang':b<100?'kuat':'sangat kuat');
    setSub('pw',b>=100?100:b>=70?70:b>=40?40:15);
    fix(b<70?['Perpanjang sandi minimal 16 karakter.','Campur simbol dan angka.','Pakai pengelola sandi.']:['Simpan di pengelola sandi.','Aktifkan 2FA.']);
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
      var t=await r.text(),f=0;
      t.split('\n').forEach(function(l){var q=l.split(':');if(q[0]&&q[0].trim()===h.slice(5))f=parseInt(q[1])});
      if(f){$('rPwOut').innerHTML='<b style="color:#ff6b6b">Bocor '+f.toLocaleString('id-ID')+' kali.</b>';setSub('pwb',10);sfx.err();
        fix(['Ganti sandi ini sekarang.','Ganti juga di akun lain yang memakai sandi sama.','Aktifkan 2FA.'])}
      else{$('rPwOut').innerHTML='<b style="color:#4ade80">Tidak ditemukan di basis kebocoran.</b>';setSub('pwb',100);sfx.ok()}
    }catch(e){$('rPwOut').textContent='Gagal: '+e.message}
  };
  window.emCheck=async function(){
    var e=$('rEm').value.trim();
    if(!e||e.indexOf('@')<0){$('rEmOut').textContent='Email tidak valid';return}
    if(!CFG.hibp){$('rEmOut').textContent='Isi kunci HIBP di pengaturan dulu.';return}
    $('rEmOut').textContent='Memeriksa…';
    try{
      var r=await fetch('https://haveibeenpwned.com/api/v3/breachedaccount/'+encodeURIComponent(e),{headers:{'hibp-api-key':CFG.hibp}});
      if(r.status===404){$('rEmOut').innerHTML='<b style="color:#4ade80">Tidak ada kebocoran.</b>';setSub('em',100);sfx.ok();return}
      var d=await r.json();
      $('rEmOut').innerHTML='<b style="color:#ff6b6b">'+d.length+' kebocoran</b><br>'+
        d.slice(0,10).map(function(x){return '· '+esc(x.Name)+' ('+x.BreachDate.slice(0,7)+')'}).join('<br>');
      setSub('em',d.length>5?10:d.length>1?35:60);sfx.err();
      fix(['Ganti sandi akun ini.','Aktifkan 2FA.','Waspadai email phishing menyebut nama situs yang bocor.']);
    }catch(x){$('rEmOut').textContent='Gagal: '+x.message}
  };
  function dns(n,t){return fetch('https://dns.google/resolve?name='+encodeURIComponent(n)+'&type='+t).then(function(r){return r.json()})}
  window.domCheck=async function(){
    var d=$('rDom').value.trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'');
    if(!d){$('rDomOut').textContent='Isi domain';return}
    $('rDomOut').textContent='Mengambil DNS…';
    var r=[],s=0;
    try{
      var mx=await dns(d,'MX'),hm=(mx.Answer||[]).length;
      r.push([hm?1:0,'MX',hm?hm+' server':'tidak ada']);if(hm)s+=30;
      var tx=await dns(d,'TXT'),spf=(tx.Answer||[]).some(function(x){return /v=spf1/i.test(x.data)});
      r.push([spf?1:2,'SPF',spf?'ada':'tidak ada']);if(spf)s+=35;
      var dm=await dns('_dmarc.'+d,'TXT'),dd=(dm.Answer||[]).map(function(x){return x.data});
      var hd=dd.some(function(x){return /v=DMARC1/i.test(x)}),st=dd.some(function(x){return /p=reject/i.test(x)});
      r.push([hd?(st?1:0):2,'DMARC',hd?(st?'p=reject':'monitoring'):'tidak ada']);if(hd)s+=st?35:15;
      $('rDomOut').innerHTML='Skor domain '+s+'/100<br>'+r.map(function(x){
        var c=x[0]===1?'#4ade80':x[0]===0?'#fbbf24':'#ff6b6b';
        return '<span style="color:'+c+'">['+(x[0]===1?'OK':x[0]===0?'WARN':'FAIL')+']</span> '+x[1]+' — '+x[2]}).join('<br>');
      setSub('dom',s);s>=70?sfx.ok():sfx.err();
      if(s<70)fix(['Tambahkan SPF.','Pasang DMARC sampai p=reject.','Aktifkan DKIM.']);
    }catch(e){$('rDomOut').textContent='Gagal: '+e.message}
  };
  var TLDS=['.biz','.xyz','.top','.click','.link','.live','.icu','.cfd','.sbs','.rest','.zip','.mov'];
  var BRANDS=['tokopedia','shopee','bca','bri','mandiri','bni','dana','ovo','gopay','gojek','instagram','facebook','whatsapp','telkomsel','jne','pln','djp'];
  var BAIT=['login','verifikasi','klaim','hadiah','gratis','blokir','rekening','konfirmasi','pemenang','undian'];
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
    if(/^\d{1,3}(\.\d{1,3}){3}$/.test(h))bad('Host','alamat IP, bukan nama domain',20);
    if(/^xn--/.test(h)||h.indexOf('.xn--')>=0)bad('Punycode','huruf samaran mungkin',25);
    var parts=h.split('.').filter(Boolean);
    if(parts.length>4)bad('Subdomain',parts.length-1+' lapis, tidak lazim',15);else good('Subdomain',parts.length-1+' lapis');
    if(h.length>32)bad('Panjang host',h.length+' karakter',10);
    if(TLDS.some(function(t){return h.endsWith(t)}))bad('TLD',parts[parts.length-1]+' sering dipakai penipuan',15);
    else good('TLD',parts[parts.length-1]);
    if(raw.indexOf('@')>raw.indexOf('//')+2&&raw.indexOf('@')<raw.lastIndexOf('/'))bad('Karakter @','ada @ di dalam URL',15);
    if(u.port&&['','80','443'].indexOf(u.port)<0)bad('Port',u.port+' tidak standar',10);
    var bait=BAIT.filter(function(b){return raw.toLowerCase().indexOf(b)>=0});
    if(bait.length)bad('Kata pancingan',bait.join(', '),bait.length*5);else good('Kata pancingan','tidak ada');
    var base=parts[parts.length-2]||'';
    var near=BRANDS.filter(function(b){return b!==base&&lev(base,b)<=2});
    if(near.length)bad('Mirip merek','menyerupai '+near.join(', '),25);else good('Merek','tidak menyerupai merek besar');
    if((h.match(/-/g)||[]).length>2)bad('Tanda hubung','berlebihan',10);
    if(/\.(exe|apk|zip|rar|scr)$/i.test(u.pathname))bad('Berkas','unduhan langsung',10);
    s=Math.max(0,Math.min(100,s));
    var lv=s>=80?'Rendah':s>=55?'Sedang':s>=30?'Tinggi':'Sangat tinggi';
    $('rUrlOut').innerHTML='<b>Risiko: '+lv+' ('+s+'/100)</b><br>'+f.map(function(x){
      var c=x[0]===1?'#4ade80':x[0]===0?'#fbbf24':'#ff6b6b';
      return '<span style="color:'+c+'">['+(x[0]===1?'OK':'WARN')+']</span> '+x[1]+' — '+x[2]}).join('<br>');
    setSub('url',s);s>=80?sfx.ok():sfx.err();
    if(s<80)fix(['Buka lewat aplikasi resmi, bukan tautan.','Periksa ejaan domain huruf per huruf.','Jangan isi sandi di halaman hasil ketikan sendiri.']);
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
      return '<div style="display:flex;justify-content:space-between;padding:2px 0">'
        +'<span>'+esc(x.v)+'</span><span style="color:'+c+'">'+(x.s===null?'—':x.s)+'</span>'
        +'<span style="cursor:pointer;color:#5e8f74" onclick="wDel('+i+')">x</span></div>';
    }).join('');
  };
  window.wRun=async function(){
    var a=load();if(!a.length){toast('Daftar kosong');return}
    toast('Memeriksa '+a.length+' item');
    for(var i=0;i<a.length;i++){
      var v=a[i].v,old=a[i].s;
      try{
        if(v.indexOf('@')>0&&v.indexOf('.')>0){$('rEm').value=v;await emCheck();a[i].s=SUB.em}
        else if(v.indexOf('://')>=0||v.indexOf('.')>=0&&v.indexOf('@')<0&&!/^[\w.-]+\.[a-z]{2,}$/i.test(v)){$('rUrl').value=v;urlCheck();a[i].s=SUB.url}
        else{$('rDom').value=v;await domCheck();a[i].s=SUB.dom}
        a[i].d=old===null||old===undefined?null:a[i].s-old;
      }catch(e){}
      save(a);wDraw();await new Promise(function(r){setTimeout(r,400)});
    }
    sfx.success();toast('Selesai');
  };
  window.dlReport=function(){
    var a=load(),L=['LAPORAN PAPARAN — '+new Date().toLocaleString('id-ID'),''];
    L.push('Skor keseluruhan: '+($('gsc').textContent||'—'));
    L.push('Rincian: '+JSON.stringify(SUB));
    L.push('');L.push('Daftar pantau:');
    a.forEach(function(x){L.push('- '+x.v+' → '+(x.s===null?'belum diperiksa':x.s))});
    L.push('');L.push('Tindakan:');
    L.push($('fix').textContent);
    L.push('');L.push('Dibuat oleh ALFILIATOR Radar. Hasil bersifat indikatif.');
    var b=new Blob([L.join('\n')],{type:'text/plain'});
    var x2=document.createElement('a');x2.href=URL.createObjectURL(b);x2.download='laporan-paparan.txt';x2.click();sfx.ok();
  };
  wDraw();
})();
