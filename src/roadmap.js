(function(){
  var G=[['SEDANG DIKERJAKAN',[['Pemindai APK Android','Analisis izin & tanda tangan','s'],['Mode terminal penuh','Perintah nyata','s']]],
  ['BERIKUTNYA',[['Multi-bahasa','ID / EN / JV','n'],['Akun & riwayat brief','Simpan estimasi','n'],['Status page publik','Uptime klien','n'],['Export PDF laporan','Tanda tangan digital','n']]],
  ['NANTI',[['Aplikasi native Android','Pemindai perangkat','l'],['Marketplace template','Jual beli tema','l'],['Program afiliasi','Komisi berjenjang','l'],['API publik','REST berbayar','l'],['Panel admin multi-klien','White-label','l']]]];
  document.getElementById('rm').innerHTML=G.map(function(g){
    return '<div class="rmgrp"><b>'+g[0]+'</b>'+g[1].map(function(x){
      return '<div class="rmitem"><span class="st '+x[2]+'">'+(x[2]==='s'?'aktif':x[2]==='n'?'rencana':'nanti')+'</span><span><b>'+x[0]+'</b><br>'+x[1]+'</span></div>'}).join('')+'</div>'}).join('');
})();
