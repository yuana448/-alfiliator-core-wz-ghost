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
