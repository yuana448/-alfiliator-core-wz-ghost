(function(){
  function load(){try{return JSON.parse(localStorage.getItem('wz.hosts')||'[]')}catch(e){return[]}}
  function save(a){localStorage.setItem('wz.hosts',JSON.stringify(a))}
  window.addHost=function(){
    var v=document.getElementById('sHost').value.trim();
    if(!v){toast('Isi alamat');return}
    if(!/^https?:\/\//.test(v))v='https://'+v;
    var a=load();a.push({u:v,r:null,t:0});save(a);
    document.getElementById('sHost').value='';draw();sfx.ok();
  };
  window.delHost=function(i){var a=load();a.splice(i,1);save(a);draw()};
  function draw(){
    var a=load(),g=document.getElementById('sList');
    if(!a.length){g.innerHTML='<div class="note">Belum ada host.</div>';return}
    g.innerHTML=a.map(function(x,i){
      var c=x.r===null?'#5e8f74':x.r===1?'#4ade80':'#ff6b6b';
      return '<div class="uline"><span style="word-break:break-all">'+x.u+'</span>'
        +'<b style="color:'+c+'">'+(x.r===null?'—':x.r===1?x.t+' ms':'gagal')+'</b>'
        +'<span style="cursor:pointer;color:#5e8f74" onclick="delHost('+i+')">x</span></div>';}).join('');
  }
  function probe(u){
    return new Promise(function(res){
      var t0=Date.now(),done=false;
      var to=setTimeout(function(){if(!done){done=true;res({ok:0,ms:0})}},9000);
      fetch(u,{mode:'no-cors',cache:'no-store'}).then(function(){
        if(done)return;done=true;clearTimeout(to);res({ok:1,ms:Date.now()-t0});
      }).catch(function(){
        if(done)return;done=true;clearTimeout(to);res({ok:0,ms:0});
      });
    });
  }
  window.checkAll=async function(){
    var a=load();if(!a.length){toast('Tambahkan host');return}
    var up=0;
    for(var i=0;i<a.length;i++){
      var r=await probe(a[i].u);
      a[i].r=r.ok;a[i].t=r.ms;if(r.ok)up++;
      save(a);draw();await new Promise(function(x){setTimeout(x,300)});
    }
    var pct=Math.round(up/a.length*100);
    document.getElementById('sSum').innerHTML='Tersedia <b class="up">'+up+'</b> dari '+a.length+' · '
      +'<b class="'+(pct===100?'up':pct>=50?'':'down')+'">'+pct+'%</b> pada '+new Date().toLocaleTimeString('id-ID');
    pct===100?sfx.ok():sfx.err();
  };
  draw();
})();
