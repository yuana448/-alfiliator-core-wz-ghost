(function(){
  var R=[
    ['#umum','Obrolan bebas, perkenalan, kabar harian','1.240','gratis'],
    ['#keamanan','Celah, hardening, bedah insiden','860','gratis'],
    ['#web-dev','Frontend, backend, basis data','1.120','gratis'],
    ['#mobile','Android, iOS, rilis store','540','gratis'],
    ['#ai-otomasi','Model, prompt, pipeline','930','gratis'],
    ['#web3','Kontrak, wallet, rantai','610','gratis'],
    ['#bisnis','Harga, klien, kontrak kerja','470','gratis'],
    ['#showcase','Pamer karya dan minta masukan','720','gratis'],
    ['#bantuan','Tanya jawab pemula','1.510','gratis'],
    ['#lowongan','Kerja sama dan proyek','390','gratis']
  ];
  var g=document.getElementById('rooms');if(!g)return;
  g.innerHTML=R.map(function(r){
    return '<div class="room"><div class="rn">'+r[0]+'</div><div class="rd">'+r[1]+'</div>'
      +'<div class="rm">'+r[2]+' anggota · '+r[3]+'</div>'
      +'<a class="btn" href="https://t.me/wof1NBI7ObBlNzE9" target="_blank" rel="noopener">Masuk ruang</a></div>';
  }).join('');
})();
