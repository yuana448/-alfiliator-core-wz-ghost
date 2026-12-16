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
        +'<b style="color:'+c+'">'+(x.r===null?'—':(x.c?x.c+' · ':'')+(x.r===1?x.t+' ms':'gagal'))+'</b>'
        +'<span style="cursor:pointer;color:#5e8f74" onclick="delHost('+i+')">x</span></div>';}).join('');
  }
  function probe(u){
    var host=u.replace(/^https?:\/\//,'').replace(/\/.*$/,'');
    var t0=Date.now();
    return fetch('https://api.hackertarget.com/httpheaders/?q='+encodeURIComponent(host))
      .then(function(r){return r.text()})
      .then(function(t){
        var m=t.match(/HTTP\/[\d.]+\s+(\d{3})/);
        if(m){var c=+m[1];return {ok:c<400?1:0,ms:Date.now()-t0,code:c}}
        return {ok:0,ms:0,code:0};
      })
      .catch(function(){
        return fetch('https://api.allorigins.win/raw?url='+encodeURIComponent(u))
          .then(function(r){return {ok:r.ok?1:0,ms:Date.now()-t0,code:r.status}})
          .catch(function(){
            return fetch(u,{mode:'no-cors',cache:'no-store'})
              .then(function(){return {ok:1,ms:Date.now()-t0,code:0}})
              .catch(function(){return {ok:0,ms:0,code:0}});
          });
      });
  }
  window.checkAll=async function(){
    var a=load();if(!a.length){toast('Tambahkan host');return}
    var up=0;
    for(var i=0;i<a.length;i++){
      var r=await probe(a[i].u);
      a[i].r=r.ok;a[i].t=r.ms;a[i].c=r.code;if(r.ok)up++;
      save(a);draw();await new Promise(function(x){setTimeout(x,300)});
    }
    var pct=Math.round(up/a.length*100);
    document.getElementById('sSum').innerHTML='Tersedia <b class="up">'+up+'</b> dari '+a.length+' · '
      +'<b class="'+(pct===100?'up':pct>=50?'':'down')+'">'+pct+'%</b> pada '+new Date().toLocaleTimeString('id-ID');
    pct===100?sfx.ok():sfx.err();
  };
  draw();
})();

/* probe lewat worker */
document.addEventListener('DOMContentLoaded',function(){
  var out=document.getElementById('statusOut')||document.querySelector('.status-out');
  if(!out||!window.WZR||!WZR.on()) return;
  async function jalan(){
    try{
      var r=await WZR.status();
      out.innerHTML=r.hasil.map(function(h){
        return '<div>'+h.target.replace(/^https?:\/\//,'')+' — '+(h.status?h.status+' · '+h.ms+'ms':'gagal')+'</div>';
      }).join('')+'<div class="note">Sumber: worker, '+r.sehat+'/'+r.total+' sehat</div>';
    }catch(e){ out.textContent='worker tak terjangkau' }
  }
  jalan(); setInterval(jalan,60000);
});
