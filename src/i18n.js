(function(){
  var D={
    id:{'nav.home':'Home','nav.svc':'Layanan','nav.cat':'Katalog','nav.tools':'Alat','nav.radar':'Radar','nav.pdp':'UU PDP','nav.kom':'Komunitas','nav.dis':'Diskusi','nav.acad':'Akademi','nav.docs':'Dokumen','nav.pricing':'Harga','nav.pasang':'Pasang','nav.about':'Tentang','nav.contact':'Kontak',
      'hero.search':'BANGUN INFRASTRUKTUR','hero.t2':'BERTENAGA AI MASA DEPAN','hero.sub':'Terapkan, amankan, dan skalakan proyek AI serta Web3 dengan kecerdasan waktu nyata. Keamanan kelas cetak biru, wawasan instan, tanpa percaya bawaan.',
      'cta.app':'Buka aplikasi','cta.price':'Lihat harga','cta.install':'Pasang aplikasi',
      'foot.install':'Pasang','foot.radar':'Radar','foot.pdp':'UU PDP','foot.kom':'Komunitas','foot.about':'Tentang','foot.faq':'FAQ','foot.terms':'Syarat','foot.priv':'Privasi','foot.contact':'Kontak'},
    en:{'nav.home':'Home','nav.svc':'Services','nav.cat':'Catalog','nav.tools':'Tools','nav.radar':'Radar','nav.pdp':'PDP Law','nav.kom':'Community','nav.dis':'Discuss','nav.acad':'Academy','nav.docs':'Docs','nav.pricing':'Pricing','nav.pasang':'Install','nav.about':'About','nav.contact':'Contact',
      'hero.search':'BUILD THE NEXT-GEN','hero.t2':'AI-POWERED INFRASTRUCTURE','hero.sub':'Deploy, secure, and scale AI & Web3 projects with real-time intelligence. Blueprint-grade security, instant insights, zero-trust by design.',
      'cta.app':'Open app','cta.price':'See pricing','cta.install':'Install app',
      'foot.install':'Install','foot.radar':'Radar','foot.pdp':'PDP Law','foot.kom':'Community','foot.about':'About','foot.faq':'FAQ','foot.terms':'Terms','foot.priv':'Privacy','foot.contact':'Contact'},
    jv:{'nav.home':'Ngarep','nav.svc':'Layanan','nav.cat':'Katalog','nav.tools':'Piranti','nav.radar':'Radar','nav.pdp':'UU PDP','nav.kom':'Komunitas','nav.dis':'Rembug','nav.acad':'Sanggar','nav.docs':'Dokumen','nav.pricing':'Rega','nav.pasang':'Pasang','nav.about':'Babagan','nav.contact':'Hubungi',
      'hero.search':'MBANGUN INFRASTRUKTUR','hero.t2':'BERTENAGA AI JAMAN SAIKI','hero.sub':'Pasang, amanken, lan gedekna proyek AI lan Web3 kanthi kapinteran wektu nyata. Keamanan kelas cetak biru, wawasan enggal, tanpa percoyo gawan.',
      'cta.app':'Bukak aplikasi','cta.price':'Deleng rega','cta.install':'Pasang aplikasi',
      'foot.install':'Pasang','foot.radar':'Radar','foot.pdp':'UU PDP','foot.kom':'Komunitas','foot.about':'Babagan','foot.faq':'FAQ','foot.terms':'Syarat','foot.priv':'Privasi','foot.contact':'Hubungi'}
  };
  window.applyLang=function(l){
    var d=D[l]||D.id;
    document.documentElement.lang=l;
    document.querySelectorAll('[data-i18n]').forEach(function(e){
      var v=d[e.dataset.i18n];if(!v)return;
      var kids=e.children.length;
      if(kids){
        var tn=null;
        for(var i=0;i<e.childNodes.length;i++){if(e.childNodes[i].nodeType===3){tn=e.childNodes[i];break}}
        if(tn)tn.nodeValue=v;else e.insertBefore(document.createTextNode(v),e.firstChild);
      }else e.textContent=v;
    });
  };
  window.applyLang((window.CFG&&CFG.lang)||'id');
})();
