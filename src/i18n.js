(function(){
  var P={
    'Home':['Home','Ngarep'],'Layanan':['Services','Layanan'],'Katalog':['Catalog','Katalog'],
    'Alat':['Tools','Piranti'],'Radar':['Radar','Radar'],'UU PDP':['PDP Law','UU PDP'],
    'Komunitas':['Community','Komunitas'],'Diskusi':['Discuss','Rembug'],'Akademi':['Academy','Sanggar'],
    'Dokumen':['Docs','Dokumen'],'Harga':['Pricing','Rega'],'Pasang':['Install','Pasang'],
    'Tentang':['About','Babagan'],'Kontak':['Contact','Hubungi'],
    'Launch App':['Launch App','Bukak Aplikasi'],'Connect Wallet':['Connect Wallet','Sambung Dompet'],
    'Lihat harga':['See pricing','Deleng rega'],'Katalog aplikasi':['App catalog','Katalog aplikasi'],
    'Cek perangkat':['Check device','Priksa piranti'],'Security Lab':['Security Lab','Lab Keamanan'],
    'Buka radar':['Open radar','Bukak radar'],'Hitung':['Calculate','Itung'],
    'Hitung sekarang':['Calculate now','Itung saiki'],'Estimasi:':['Estimate:','Kira-kira:'],
    'Jenis pekerjaan':['Job type','Jenis gawéan'],'Skala':['Scale','Skala'],'Tenggat':['Deadline','Tenggat'],
    'Run Scan':['Run Scan','Pindai'],'Lab':['Lab','Lab'],'Lolos':['Passed','Lolos'],
    'Critical':['Critical','Kritis'],'Medium':['Medium','Sedang'],
    'Belum termasuk domain & hosting':['Excludes domain & hosting','Ora kalebu domain & hosting'],
    'K A T A L O G &nbsp; A P L I K A S I':['A P P &nbsp; C A T A L O G','K A T A L O G &nbsp; A P L I K A S I'],
    'Lihat semua 50 aplikasi':['See all 50 apps','Deleng kabeh 50 aplikasi'],
    'Wallet belum terhubung':['Wallet not connected','Dompet durung nyambung'],
    'Daftar Harga':['Price List','Daftar Rega'],
    'Daftar':['Register','Daftar'],'Pesan':['Order','Pesan'],'Ambil':['Take','Njupuk'],
    'Jadwalkan':['Schedule','Jadwalna'],'Langganan':['Subscribe','Langganan'],
    'Mulai':['Start','Wiwit'],'Kirim':['Send','Kirim'],'Simpan':['Save','Simpen'],
    'Hapus':['Delete','Busak'],'Copy':['Copy','Salin'],'Unduh':['Download','Unduh'],
    'Periksa':['Check','Priksa'],'Cek':['Check','Priksa'],'Audit':['Audit','Audit'],
    'Nama':['Name','Jeneng'],'Email':['Email','Email'],'Pesan':['Message','Pesan'],
    'Sandi':['Password','Sandi'],'Domain':['Domain','Domain'],'Cari':['Search','Goleki'],
    'Ringkasan':['Summary','Ringkesan'],'Hasil':['Result','Asil'],'Tindakan':['Action','Tumindak'],
    'Pratinjau':['Preview','Pratinjau'],'Kelayakan':['Feasibility','Kepantesan'],
    'Pindai perangkat':['Scan device','Pindai piranti'],'Salin spesifikasi':['Copy specs','Salin spesifikasi'],
    'Periksa sekarang':['Check now','Priksa saiki'],'Uji':['Test','Uji'],
    'Buat kode':['Create code','Gawé kode'],'Salin tautan':['Copy link','Salin tautan'],
    'Susun laporan':['Build report','Susun laporan'],'Cetak / Simpan PDF':['Print / Save PDF','Cetak / Simpen PDF'],
    'Kirim brief':['Send brief','Kirim brief'],'Tambah ke brief':['Add to brief','Tambah menyang brief'],
    'Pindai perangkat':['Scan device','Pindai piranti'],'Salin spesifikasi':['Copy specs','Salin spesifikasi'],
    'Periksa sekarang':['Check now','Priksa saiki'],'Uji':['Test','Uji'],'Buat kode':['Create code','Gawé kode'],
    'Susun laporan':['Build report','Susun laporan'],'Kirim brief':['Send brief','Kirim brief'],
    'Tambah ke brief':['Add to brief','Tambah menyang brief'],'Panduan':['Guide','Panduan'],
    'Lanjut':['Next','Lanjut'],'Lewati':['Skip','Liwati'],'Selesai':['Done','Rampung'],
    'Kekuatan & kebocoran sandi':['Strength & password leak','Kekiyatan & bocor sandi'],
    'Cek kebocoran':['Check leaks','Priksa bocor'],'Audit domain':['Audit domain','Audit domain'],
    'Kebocoran jaringan':['Network leak','Bocor jaringan'],'Saran':['Advice','Saranan'],
    'Riwayat brief':['Brief history','Riwayat brief'],'Identitas':['Identity','Identitas'],
    'Simpan identitas':['Save identity','Simpen identitas'],'Kode rujukan':['Referral code','Kode rujukan'],
    'Status Layanan':['Service Status','Status Layanan'],'Host dipantau':['Monitored hosts','Host dipantau'],
    'Periksa semua':['Check all','Priksa kabeh'],'Kunci API':['API key','Kunci API'],
    'Buat kunci baru':['Create new key','Gawé kunci anyar'],'Kunci aktif':['Active keys','Kunci aktif'],
    'Uji kunci':['Test key','Uji kunci'],'Mode admin':['Admin mode','Mode admin'],
    'Mode tamu':['Guest mode','Mode tamu'],'Buka admin':['Unlock admin','Bukak admin'],'Lanjut':['Next','Lanjut'],'Lewati':['Skip','Liwati'],'Selesai':['Done','Rampung']
  };
  var K={'nav.home':'Home','nav.svc':'Layanan','nav.cat':'Katalog','nav.tools':'Alat','nav.radar':'Radar',
   'nav.pdp':'UU PDP','nav.kom':'Komunitas','nav.dis':'Diskusi','nav.acad':'Akademi','nav.docs':'Dokumen',
   'nav.pricing':'Harga','nav.pasang':'Pasang','nav.about':'Tentang','nav.contact':'Kontak',
   'hero.t1':'BUILD THE NEXT-GEN','hero.t2':'AI-POWERED INFRASTRUCTURE',
   'hero.sub':'Deploy, secure, and scale AI & Web3 projects with real-time intelligence. Blueprint-grade security, instant insights, zero-trust by design.',
   'hero.search':'Search · Ask AI, generate contract, scan security…',
   'cta.app':'Launch App','cta.price':'Lihat harga','cta.install':'Pasang aplikasi'};
  var MAP={};
  window.applyLang=function(l){
    document.documentElement.lang=l;
    MAP={};
    if(l!=='id'){
      var idx=l==='en'?0:1;
      Object.keys(P).forEach(function(k){MAP[k]=P[k][idx]});
    }
    document.querySelectorAll('[data-i18n]').forEach(function(e){
      var base=K[e.dataset.i18n]||e.dataset.i18n;
      e.textContent=MAP[base]||base;
    });
    document.querySelectorAll('[placeholder]').forEach(function(e){
      var k=e.getAttribute('placeholder');if(MAP[k])e.setAttribute('placeholder',MAP[k]);
    });
    if(l!=='id')walk(document.body);
  };
  function walk(n){
    if(n.nodeType===3){
      var t=n.nodeValue,k=t.trim();
      if(k&&MAP[k])n.nodeValue=t.replace(k,MAP[k]);
      return;
    }
    if(n.nodeType!==1)return;
    if(/^(SCRIPT|STYLE|CANVAS|CODE|OPTION)$/.test(n.tagName))return;
    if(n.id==='chat'||n.classList&&n.classList.contains('out'))return;
    for(var i=0;i<n.childNodes.length;i++)walk(n.childNodes[i]);
  }
  window.applyLang((window.CFG&&CFG.lang)||'id');
})();
