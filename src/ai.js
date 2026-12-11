(function(){
  var chat=document.getElementById('chat');
  var D={landing:'Landing / profil: Rp 3.500.000 – 5.000.000.',app:'Aplikasi web: Rp 10.000.000 – 20.000.000.',
   ecom:'E-commerce: Rp 15.000.000 – 30.000.000.',mobile:'Aplikasi seluler: Rp 25.000.000 – 75.000.000+.',
   scan:'SecureScan: Rp 3.000.000 – 7.000.000.',pentest:'Pentest: Rp 15.000.000 – 50.000.000+.',
   monitor:'10 paket monitoring Rp 99.000 – Rp 9.500.000/bln.',termin:'Termin: DP 50%, progres 40%, serah 10%.',
   kontak:'WhatsApp 6281292442362 · Telegram t.me/wof1NBI7ObBlNzE9.',
   hp:'Amankan HP: update OS, hanya Play Store, cek izin, pakai Device Guard, aktifkan 2FA.',
   ent:'Enterprise: squad Rp 180–320jt/bln, retainer keamanan Rp 95jt/bln, on-prem Rp 450jt+.'};
  function el(c,t){var d=document.createElement('div');d.className='msg '+c;d.textContent=t;chat.appendChild(d);chat.scrollTop=chat.scrollHeight;return d}
  window.ask=function(t){document.getElementById('chatIn').value=t;send()};
  window.send=async function(){var i=document.getElementById('chatIn'),t=i.value.trim();if(!t)return;
    i.value='';el('u',t);sfx.click();var w=el('a','…');w.textContent=await rep(t);chat.scrollTop=chat.scrollHeight;sfx.ok()};
  async function rep(q){var s=q.toLowerCase();
    if(s.indexOf('/gen')===0){var n=Math.max(8,Math.min(64,parseInt(s.split(' ')[1])||20));
      var set='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+';
      var a=new Uint32Array(n);crypto.getRandomValues(a);var p='';
      for(var i=0;i<n;i++)p+=set[a[i]%set.length];
      return 'Sandi '+n+' karakter:\n\n'+p+'\n\nEntropi '+Math.round(n*Math.log2(set.length))+' bit.'}
    if(s.indexOf('/scan')===0){var d=(s.split(' ')[1]||'').replace(/^https?:\/\//,'');
      if(!d)return 'Format: /scan domain.com';
      try{var r=await fetch('https://dns.google/resolve?name=_dmarc.'+d+'&type=TXT');
        var j=await r.json(),h=(j.Answer||[]).some(function(x){return /v=DMARC1/.test(x.data)});
        return 'DMARC '+d+': '+(h?'ada':'TIDAK ADA')+'. Buka Security Lab untuk skor lengkap.'}catch(e){return 'Gagal: '+e.message}}
    if(/enterprise|korporat/.test(s))return D.ent;
    if(/hp|android|ponsel/.test(s))return D.hp;
    if(/pentest/.test(s))return D.pentest;
    if(/scan|audit/.test(s))return D.scan;
    if(/monitor/.test(s))return D.monitor;
    if(/termin/.test(s))return D.termin;
    if(/kontak|wa|hubungi/.test(s))return D.kontak;
    if(/e-?commerce|toko|jualan/.test(s))return D.ecom;
    if(/mobile|ios/.test(s))return D.mobile;
    if(/landing/.test(s))return D.landing;
    if(/kasir|inventaris|aplikasi web/.test(s))return D.app;
    if(/harga|biaya/.test(s))return 'Landing 3,5–5jt · app 10–20jt · ecom 15–30jt · mobile 25–75jt · scan 3–7jt · pentest 15–50jt. 50 produk lain di halaman Aplikasi.';
    if(/halo|hai/.test(s))return 'Halo. Saya GHOST AI. Tanya harga, /gen 24, atau /scan domain.com.';
    if(CFG.venice){try{var r2=await fetch('https://api.venice.ai/api/v1/chat/completions',{method:'POST',
      headers:{'Authorization':'Bearer '+CFG.venice,'Content-Type':'application/json'},
      body:JSON.stringify({model:'venice-uncensored',messages:[{role:'system',content:'Kamu GHOST AI, asisten studio ALFILIATOR. Jawab singkat bahasa Indonesia.'},{role:'user',content:q}]})});
      var j2=await r2.json();return j2.choices?j2.choices[0].message.content:'—'}catch(e){}}
    return 'Belum ada di basis lokal. Coba: harga, enterprise, /gen 24.'}
  el('a','GHOST AI aktif.');
})();
