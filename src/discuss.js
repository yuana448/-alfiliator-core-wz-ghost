(function(){
  var KEY='wz.disc';
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
  function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  window.postMsg=function(){
    var n=document.getElementById('dn').value.trim()||'Anonim';
    var t=document.getElementById('dt').value.trim();
    if(!t){toast('Pesan kosong');sfx.err();return}
    var a=load();
    a.unshift({id:Date.now(),n:n,t:t,w:new Date().toLocaleString('id-ID'),l:0});
    save(a);document.getElementById('dt').value='';sfx.ok();draw();
  };
  window.clearMsgs=function(){localStorage.removeItem(KEY);sfx.close();draw()};
  window.likeMsg=function(id){
    var a=load();a.forEach(function(x){if(x.id===id)x.l=(x.l||0)+1});save(a);sfx.success();draw();
  };
  window.delMsg=function(id){
    var a=load().filter(function(x){return x.id!==id});save(a);sfx.warn();draw();
  };
  function draw(){
    var a=load(),g=document.getElementById('disc');
    document.getElementById('dc').textContent=a.length+' pesan';
    if(!a.length){g.innerHTML='<div class="note">Belum ada pesan.</div>';return}
    g.innerHTML=a.map(function(x){
      return '<div class="dmsg"><span class="who">'+esc(x.n)+'</span><span class="when">'+x.w+'</span>'
        +'<div class="txt">'+esc(x.t)+'</div>'
        +'<div class="act"><span onclick="likeMsg('+x.id+')">suka '+(x.l||0)+'</span>'
        +'<span onclick="delMsg('+x.id+')">hapus</span></div></div>';
    }).join('');
  }
  var n=document.getElementById('dn');
  if(n)n.value=localStorage.getItem('wz.name')||'';
  if(n)n.oninput=function(){localStorage.setItem('wz.name',this.value)};
  draw();
})();
