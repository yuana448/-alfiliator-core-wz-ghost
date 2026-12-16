(function(){
  var body=document.body, W=window;
  if(!W.WZK){
    var e=document.createElement('div');
    e.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99;padding:10px;background:#5c1d1d;color:#ffdede;font-size:13px';
    e.textContent='MESIN KUNCI TIDAK DIMUAT — bangun ulang: bash build.sh';
    document.body.appendChild(e); return;
  }
  var st=document.createElement('style');
  st.textContent='#lockwrap{position:fixed;inset:0;z-index:99;display:none;place-items:center;background:rgba(4,8,6,.9);backdrop-filter:blur(6px)}'
   +'#lockwrap.on{display:grid}.lockbox{max-width:360px;padding:26px;border:1px solid var(--line);border-radius:14px;background:var(--bg2,#0b120e);text-align:center}'
   +'.lockbox h2{margin:6px 0 8px}.lockbox input{width:100%;margin:12px 0;text-align:center;letter-spacing:.1em;font-family:monospace}'
   +'.lockbox button{width:100%}.lockfoot{margin-top:12px;font-size:12px;opacity:.7}'
   +'#lockmsg{font-size:13px;min-height:34px;opacity:.85}#lockmsg.bad{color:#ff7b7b}'
   +'#ownbar{position:fixed;bottom:12px;right:12px;z-index:80;display:none;gap:8px;align-items:center;padding:8px 12px;'
   +'border:1px solid var(--line);border-radius:99px;background:rgba(6,12,9,.9);font-size:12px}#ownbar.on{display:flex}';
  document.head.appendChild(st);
  var d=document.createElement('div'); d.id='lockwrap';
  d.innerHTML='<div class="lockbox"><div style="font-size:30px">&#128274;</div><h2>Akses Pemilik</h2>'
   +'<p id="lockmsg">Panel ini terkunci. Masukkan kunci pemilik.</p>'
   +'<input id="lockkey" placeholder="WZ-XXXX.XXXX-XXXXXXXXXXXXXX" autocomplete="off" spellcheck="false">'
   +'<button id="lockbtn" class="btn">Buka Panel</button>'
   +'<div class="lockfoot"><a href="kunci.html">Buat / kelola kunci</a></div></div>';
  body.appendChild(d);
  var bar=document.createElement('div'); bar.id='ownbar';
  bar.innerHTML='<span id="ownleft"></span><button class="btn ghost" id="ownlock">Kunci</button>';
  body.appendChild(bar);

  function open(){ d.classList.add('on'); setTimeout(function(){var i=document.getElementById('lockkey'); if(i) i.focus()},60) }
  function shut(){ d.classList.remove('on') }
  function owner(){ body.classList.remove('guest'); bar.classList.add('on'); shut() }
  function guest(){ body.classList.add('guest'); bar.classList.remove('on'); open() }

  document.getElementById('lockbtn').onclick=async function(){
    var msg=document.getElementById('lockmsg'), k=document.getElementById('lockkey').value;
    msg.className=''; msg.textContent='Memeriksa…';
    var r=await WZK.unlock(k);
    if(r.ok){ msg.textContent='Diterima.'; document.getElementById('lockkey').value=''; owner();
      setTimeout(function(){ location.reload() }, 500) }
    else { msg.className='bad'; msg.textContent=r.why }
  };
  document.getElementById('lockkey').addEventListener('keydown',function(e){ if(e.key==='Enter') document.getElementById('lockbtn').click() });
  document.getElementById('ownlock').onclick=function(){ WZK.lock(); guest() };

  document.addEventListener('click',function(e){
    if(!body.classList.contains('guest')) return;
    var t=e.target.closest && e.target.closest('button,input,select,textarea,a.ownlink');
    if(!t||t.closest('#lockwrap')||t.closest('#ownbar')) return;
    e.preventDefault(); e.stopPropagation();
    document.getElementById('lockmsg').className='bad';
    document.getElementById('lockmsg').textContent='Panel terkunci. Buka dulu dengan kunci pemilik.';
  },true);

  function tick(){
    var ms=WZK.left();
    document.getElementById('ownleft').textContent='Pemilik · '+Math.ceil(ms/60000)+' mnt';
    if(ms<=0){ WZK.lock(); guest() }
  }
  setInterval(tick,20000);

  body.classList.add('guest');
  if(WZK.state()==='owner'){ WZK.check().then(function(ok){ ok?(owner(),tick()):guest() }) }
  else guest();
})();
(function(){
  var list=document.getElementById('adList');if(!list)return;
  function chk(b){var h=0;for(var i=0;i<b.length;i++)h=(h*31+b.charCodeAt(i))>>>0;
    return h.toString(36).toUpperCase().slice(-3).padStart(3,'X')}
  function role(){
    var k=localStorage.getItem('wz.key');
    if(!k)return false;
    var p=k.split('-');if(p.length!==4)return false;
    return chk(p.slice(0,3).join('-'))===p[3];
  }
  window.adUnlock=function(){
    var v=document.getElementById('adKey').value.trim().toUpperCase();
    localStorage.setItem('wz.key',v);
    if(role()){document.getElementById('adRole').textContent='Mode admin — bisa mengubah data';sfx.success();paint()}
    else{document.getElementById('adRole').textContent='Kunci tidak valid';sfx.err()}
  };
  window.adLock2=function(){localStorage.removeItem('wz.key');
    document.getElementById('adRole').textContent='Mode tamu — hanya lihat.';sfx.close();paint()};
  function paint(){
    var a=role();
    ['adCn','adPk','adName','adCol'].forEach(function(id){
      var e=document.getElementById(id);if(e)e.disabled=!a});
  }
  function load(){try{return JSON.parse(localStorage.getItem('wz.clients')||'[]')}catch(e){return[]}}
  function save(a){localStorage.setItem('wz.clients',JSON.stringify(a))}
  window.adAdd=function(){
    if(!role()){toast('Buka admin dulu');sfx.err();return}
    var n=document.getElementById('adCn').value.trim(),p=document.getElementById('adPk').value;
    if(!n){toast('Nama kosong');return}
    var a=load();a.push({n:n,p:p,s:'baru'});save(a);
    document.getElementById('adCn').value='';draw();sfx.ok();
  };
  window.adDel=function(i){if(!role())return;var a=load();a.splice(i,1);save(a);draw()};
  window.adNext=function(i){
    var a=load(),o=['baru','dikerjakan','selesai'];
    a[i].s=o[(o.indexOf(a[i].s)+1)%3];save(a);draw();sfx.click();
  };
  window.adBrand=function(){
    var n=document.getElementById('adName').value.trim(),c=document.getElementById('adCol').value;
    localStorage.setItem('wz.brand',JSON.stringify({n:n,c:c}));
    if(n)document.querySelector('.pageh').innerHTML=n.replace(/\s/g,' ')+' <em>Admin</em>';
    document.body.style.setProperty('--neon',c);
    toast('Merek diterapkan');sfx.ok();
  };
  window.adExport=function(){
    var a=load();
    var bl=new Blob([JSON.stringify(a,null,2)],{type:'application/json'});
    var x=document.createElement('a');x.href=URL.createObjectURL(bl);x.download='klien.json';x.click();
  };
  function draw(){
    var a=load();
    if(!a.length){list.textContent='Kosong.';return}
    list.innerHTML=a.map(function(x,i){
      var c=x.s==='selesai'?'#4ade80':x.s==='dikerjakan'?'#fbbf24':'#5e8f74';
      return '<div class="uline"><span>'+x.n+'</span><span style="color:#5e8f74">'+x.p+'</span>'
        +'<b style="color:'+c+';cursor:pointer" onclick="adNext('+i+')">'+x.s+'</b>'
        +'<span style="cursor:pointer;color:#5e8f74" onclick="adDel('+i+')">x</span></div>';}).join('');
  }
  var b=localStorage.getItem('wz.brand');
  if(b){try{b=JSON.parse(b);document.getElementById('adName').value=b.n||'';
    document.getElementById('adCol').value=b.c||'#4ade80';
    if(b.c)document.body.style.setProperty('--neon',b.c)}catch(e){}}
  draw();
  document.getElementById('adRole').textContent=role()?'Mode admin — bisa mengubah data':'Mode tamu — hanya lihat.';
  paint();
})();
