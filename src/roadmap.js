(function(){
  var G=[['SUDAH JADI',[
    ['Multi-bahasa ID / EN / JV','Pemilih bahasa di pengaturan','s'],
    ['Akun & riwayat brief','Tersimpan lokal, bisa diekspor','s'],
    ['Status page publik','Periksa uptime dari perangkat','s'],
    ['Laporan bertanda tangan','Cetak ke PDF','s'],
    ['Marketplace template','12 templat berharga','s'],
    ['Program afiliasi','Komisi berjenjang 8–15%','s'],
    ['API baca-saja','DNS, DMARC, kebocoran sandi','s'],
    ['Panel admin klien','Status pekerjaan & merek','s'],
    ['Panduan Android','PWA dan jalur APK','s']]],
  ['BERIKUTNYA',[
    ['Backend pemindai header & port','Perlu server kecil','n'],
    ['Kirim laporan lewat email','Butuh SMTP','n'],
    ['Pembayaran langganan otomatis','Midtrans recurren','n']]],
  ['NANTI',[
    ['APK native Play Store','Butuh akun developer','l'],
    ['Webhook API berbayar','Kuota per kunci','l'],
    ['Pemantauan kebocoran otomatis','Cek berkala latar','l']]]];
  var el=document.getElementById('rm');if(!el)return;
  el.innerHTML=G.map(function(g){
    return '<div class="rmgrp"><b>'+g[0]+'</b>'+g[1].map(function(x){
      return '<div class="rmitem"><span class="st '+x[2]+'">'+(x[2]==='s'?'aktif':x[2]==='n'?'rencana':'nanti')+'</span>'
        +'<span><b>'+x[0]+'</b><br>'+x[1]+'</span></div>'}).join('')+'</div>'}).join('');
})();
