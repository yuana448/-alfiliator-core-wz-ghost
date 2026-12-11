(function(){
  var g=document.getElementById('feat');if(!g)return;
  (window.APPS||[]).slice(0,8).forEach(function(x){
    var d=document.createElement('div');d.className='acard';
    d.innerHTML='<span class="cat">'+x[3].toUpperCase()+'</span><div class="nm">'+x[0]+'</div><div class="ds">'+x[1]+'</div><div class="pz">'+money(x[2])+'</div>';
    g.appendChild(d)});
})();
