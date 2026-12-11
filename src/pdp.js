(function(){
  var Q=[
    ['Dasar','Ada dasar pemrosesan tertulis (persetujuan atau kewajiban hukum)?',['Ada dan terdokumentasi',3],['Ada tapi lisan',2],['Belum ada',0]],
    ['Dasar','Ada kebijakan privasi yang dipublikasikan?',['Ada dan lengkap',3],['Ada sebagian',2],['Belum ada',0]],
    ['Hak subjek','Ada saluran permintaan akses dan penghapusan data?',['Ada dan tercatat',3],['Ada informal',2],['Belum ada',0]],
    ['Hak subjek','Permintaan penghapusan diproses dalam batas waktu?',['Ya, terjadwal',3],['Kadang',1],['Tidak',0]],
    ['Keamanan','Data sensitif dienkripsi saat disimpan?',['Ya, semua',3],['Sebagian',2],['Tidak',0]],
    ['Keamanan','Akses dibatasi per peran?',['Ya, ketat',3],['Longgar',1],['Semua bisa akses',0]],
    ['Keamanan','Ada pencatatan log akses?',['Ya, tersimpan',3],['Sebagian',1],['Tidak',0]],
    ['Keamanan','Ada pencadangan data teruji?',['Ya, diuji rutin',3],['Ada, belum diuji',2],['Tidak',0]],
    ['Insiden','Ada prosedur penanganan kebocoran?',['Tertulis dan dilatih',3],['Tertulis saja',2],['Belum ada',0]],
    ['Insiden','Tahu kewajiban lapor 3x24 jam ke otoritas dan subjek?',['Ya',3],['Samar',1],['Tidak',0]],
    ['Operasional','Ada penanggung jawab perlindungan data?',['Ada, bernama',3],['Rangkap',1],['Tidak',0]],
    ['Operasional','Pihak ketiga terikat perjanjian pemrosesan?',['Ya, tertulis',3],['Lisan',1],['Tidak',0]]
  ];
  var ANS={};
  var g=document.getElementById('qs');
  g.innerHTML=Q.map(function(q,i){
    return '<div class="panel"><div class="ph">'+(i+1)+' · '+q[0]+'</div><div style="font-size:10.5px;margin-bottom:7px">'+q[1]+'</div>'
      +'<div class="chk">'+q.slice(2).map(function(o,j){
        return '<label><input type="radio" name="q'+i+'" value="'+o[1]+'" onchange="ans('+i+','+o[1]+')"> '+o[0]+'</label>'}).join('')
      +'</div></div>';
  }).join('');
  window.ans=function(i,v){ANS[i]=v;sfx.click();score()};
  function score(){
    var k=Object.keys(ANS);if(!k.length)return;
    var s=k.reduce(function(a,x){return a+ANS[x]},0),max=k.length*3;
    var pct=Math.round(s/max*100);
    document.getElementById('psc').textContent=pct+'/100';
    document.getElementById('pbar').style.width=pct+'%';
    document.getElementById('pbar').style.background=pct>=75?'#4ade80':pct>=45?'#fbbf24':'#ff6b6b';
    document.getElementById('plbl').textContent=pct>=75?'Siap':pct>=45?'Sebagian':'Belum siap';
    var gaps=[];k.forEach(function(x){if(ANS[x]<3)gaps.push('· '+Q[x][1])});
    document.getElementById('gap').innerHTML=gaps.length?gaps.join('<br>'):'Semua terpenuhi.';
    pct>=75?sfx.ok():sfx.warn();
  }
  window.mkDraft=function(){
    var o=document.getElementById('nOrg').value||'[organisasi]',
        j=document.getElementById('nJml').value||'[jumlah]',
        t=document.getElementById('nJns').value||'[jenis data]',
        k=document.getElementById('nKro').value||'[kronologi]',
        d=new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
    document.getElementById('draft').textContent=
'PEMBERITAHUAN KEBOCORAN DATA PRIBADI\n\n'+
'Kepada subjek data dan otoritas pengawas,\n\n'+
'Pada '+d+', '+o+' melaporkan dugaan kebocoran data pribadi.\n\n'+
'Data terdampak: '+t+'\nPerkiraan jumlah subjek: '+j+' orang\nKronologi: '+k+'\n\n'+
'Langkah yang diambil: pengamanan akses, pencabutan sesi, pencadangan sebelum pemulihan, dan penyelidikan internal.\n\n'+
'Hak subjek data: memperoleh informasi, meminta salinan, dan meminta penghapusan.\n\n'+
'Kontak: [email] · [telepon]\n\n'+
'Pemberitahuan ini disampaikan dalam 3x24 jam sejak diketahui, sesuai UU 27/2022 Pasal 46.';
    sfx.success();
  };
  window.dlDraft=function(){
    var t=document.getElementById('draft').textContent;
    if(t==='—'){toast('Susun draf dulu');return}
    var b=new Blob([t],{type:'text/plain'});
    var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='pemberitahuan-kebocoran.txt';a.click();
  };
})();
