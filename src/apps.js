(function(){
  var A=window.APPS||[],g=document.getElementById('agrid'),f=document.getElementById('filters');
  if(!g)return;
  var cats=['Semua'].concat(A.map(function(x){return x[3]}).filter(function(v,i,s){return s.indexOf(v)===i}));
  var cur='Semua',q='';
  f.innerHTML=cats.map(function(c){return '<button data-k="'+c+'"'+(c===cur?' class="on"':'')+'>'+c+'</button>'}).join('');
  f.querySelectorAll('button').forEach(function(b){b.onclick=function(){cur=b.dataset.k;
    f.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');render()}});
  var si=document.getElementById('q');
  if(si)si.oninput=function(){q=this.value.toLowerCase();render()};
  function render(){
    g.innerHTML='';
    var list=A.filter(function(x){return (cur==='Semua'||x[3]===cur)&&(!q||x[0].toLowerCase().indexOf(q)>=0||x[1].toLowerCase().indexOf(q)>=0||x[5].indexOf(q)>=0)});
    if(!list.length){g.innerHTML='<div class="note">Tidak ada hasil.</div>';return}
    list.forEach(function(x){
      var d=document.createElement('div');d.className='acard';
      d.innerHTML='<span class="cat">'+x[3].toUpperCase()+'</span><div class="nm">'+x[0]+'</div><div class="ds">'+x[1]+'</div>'+
        '<div class="pz">'+money(x[2])+'</div><div class="meta">'+x[4]+' hari · '+x[5]+'</div><label><input type="checkbox"> Tambah ke brief</label>';
      d.querySelector('input').onchange=function(){toggleBrief(x[0],x[2],this)};
      g.appendChild(d)});
  }
  render();
})();
