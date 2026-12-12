(function(){
  var A=[
    ['Tema Landing Neon','Satu halaman, animasi latar',850000,'Landing'],
    ['Tema Korporat Bersih','Profil perusahaan 4 halaman',1250000,'Korporat'],
    ['Tema Toko Minimal','Katalog dan keranjang',1750000,'Toko'],
    ['Tema Undangan Digital','RSVP dan peta',650000,'Undangan'],
    ['Tema Portofolio','Galeri dan kontak',750000,'Portofolio'],
    ['Tema Blog','Artikel dan kategori',700000,'Blog'],
    ['Panel Dasbor Admin','Tabel, filter, ekspor',2100000,'Dasbor'],
    ['Template Invoice','Faktur dan PPN',550000,'Dokumen'],
    ['Tema Acara','Registrasi dan rundown',950000,'Acara'],
    ['Paket Ikon 300','SVG garis dan padat',350000,'Aset'],
    ['Komponen Form','Validasi dan keadaan',450000,'Aset'],
    ['Tema Kursus','Video dan progres',1950000,'Kursus']
  ];
  var g=document.getElementById('mg'),f=document.getElementById('mf');
  if(!g)return;
  var cats=['Semua'].concat(A.map(function(x){return x[3]}).filter(function(v,i,s){return s.indexOf(v)===i}));
  var cur='Semua';
  f.innerHTML=cats.map(function(c){return '<button data-k="'+c+'"'+(c===cur?' class="on"':'')+'>'+c+'</button>'}).join('');
  f.querySelectorAll('button').forEach(function(b){b.onclick=function(){
    cur=b.dataset.k;f.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});
    b.classList.add('on');draw()}});
  function draw(){
    g.innerHTML='';
    A.filter(function(x){return cur==='Semua'||x[3]===cur}).forEach(function(x){
      var d=document.createElement('div');d.className='acard';
      d.innerHTML='<div class="tpl"><div class="thumb">▤</div><div class="body">'
        +'<span class="cat">'+x[3].toUpperCase()+'</span><div class="nm">'+x[0]+'</div>'
        +'<div class="ds">'+x[1]+'</div><div class="pz">'+money(x[2])+'</div>'
        +'<label><input type="checkbox"> Tambah ke brief</label></div></div>';
      d.querySelector('input').onchange=function(){toggleBrief(x[0],x[2],this)};
      g.appendChild(d)});
  }
  draw();
})();
