(function(){
  var S='wz.keys';
  function load(){try{return JSON.parse(localStorage.getItem(S)||'[]')}catch(e){return[]}}
  function save(a){localStorage.setItem(S,JSON.stringify(a))}
  function chk(b){
    var h=0;for(var i=0;i<b.length;i++)h=(h*31+b.charCodeAt(i))>>>0;
    return h.toString(36).toUpperCase().slice(-3).padStart(3,'X');
  }
  function gen(){
    var b='WZ-'+Math.random().toString(36).slice(2,6).toUpperCase()+'-'+
      Math.random().toString(36).slice(2,6).toUpperCase();
    return b+'-'+chk(b);
  }
  window.mkKey=function(){
    var n=document.getElementById('kName').value.trim()||'tanpa nama';
    var a=load();
    a.unshift({k:gen(),n:n,t:Date.now(),e:Date.now()+2592000000});
    save(a);document.getElementById('kName').value='';draw();sfx.success();
  };
  window.kDel=function(i){var a=load();a.splice(i,1);save(a);draw();sfx.warn()};
  window.kExport=function(){
    var a=load();
    var bl=new Blob([JSON.stringify(a,null,2)],{type:'application/json'});
    var x=document.createElement('a');x.href=URL.createObjectURL(bl);x.download='kunci.json';x.click();
  };
  window.kCheck=function(){
    var v=document.getElementById('kTest').value.trim().toUpperCase();
    var o=document.getElementById('kOut');
    var p=v.split('-');
    if(p.length!==4){o.textContent='Format salah';sfx.err();return}
    var base=p.slice(0,3).join('-');
    if(chk(base)!==p[3]){o.textContent='Checksum tidak cocok';sfx.err();return}
    var hit=load().filter(function(x){return x.k===v})[0];
    if(!hit){o.textContent='Checksum benar, tapi kunci tidak terdaftar di perangkat ini';sfx.err();return}
    if(hit.e<Date.now()){o.textContent='Kunci kedaluwarsa';sfx.err();return}
    o.textContent='Valid · '+hit.n;
    localStorage.setItem('wz.key',v);sfx.success();
  };
  function draw(){
    var a=load(),g=document.getElementById('kList');
    if(!a.length){g.textContent='Kosong.';return}
    g.innerHTML=a.map(function(x,i){
      var exp=x.e<Date.now();
      return '<div class="uline"><span>'+x.k+'</span><span style="color:#5e8f74">'+x.n+'</span>'
        +'<b style="color:'+(exp?'#ff6b6b':'#4ade80')+'">'+(exp?'kedaluwarsa':'aktif')+'</b>'
        +'<span style="cursor:pointer;color:#5e8f74" onclick="copyText(\''+x.k+'\')">salin</span>'
        +'<span style="cursor:pointer;color:#5e8f74" onclick="kDel('+i+')">x</span></div>';
    }).join('');
  }
  draw();
})();
