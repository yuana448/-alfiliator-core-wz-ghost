(function(){
  var A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',a='abcdefghijklmnopqrstuvwxyz',D='0123456789',S='!@#$%^&*()-_=+[]{};:,.?/';
  window.genPw=function(){var n=+document.getElementById('pwlen').value,s='';
    if(pwU.checked)s+=A;if(pwL.checked)s+=a;if(pwD.checked)s+=D;if(pwS.checked)s+=S;
    if(!s){toast('Pilih jenis');sfx.err();return}
    var r=new Uint32Array(n);crypto.getRandomValues(r);var o='';
    for(var i=0;i<n;i++)o+=s[r[i]%s.length];
    document.getElementById('pwOut').textContent=o;
    var b=Math.round(n*Math.log2(s.length));
    document.getElementById('pwEnt').textContent=b;
    document.getElementById('pwQ').textContent=b<50?'Lemah':b<80?'Cukup':b<110?'Kuat':'Sangat kuat';sfx.ok()};
  window.mkQr=function(){var v=document.getElementById('qrTxt').value.trim(),b=document.getElementById('qrOut');
    b.innerHTML='';if(v&&window.QRCode)new QRCode(b,{text:v,width:170,height:170,colorDark:'#04180c',colorLight:'#fff'})};
  window.dlQr=function(){var c=document.querySelector('#qrOut canvas');if(!c)return toast('Isi teks');
    var x=document.createElement('a');x.href=c.toDataURL();x.download='qr.png';x.click()};
  window.mkHash=function(){var v=document.getElementById('hIn').value,o=document.getElementById('hOut');
    if(!v){o.textContent='—';return}
    crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)).then(function(b){
      o.textContent=[].map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,'0')}).join('')})};
  window.b64enc=function(){try{document.getElementById('b64Out').textContent=btoa(unescape(encodeURIComponent(document.getElementById('b64').value)))}catch(e){}};
  window.b64dec=function(){try{document.getElementById('b64Out').textContent=decodeURIComponent(escape(atob(document.getElementById('b64').value.trim())))}catch(e){document.getElementById('b64Out').textContent='Bukan Base64'}};
  window.mkB64=window.b64enc;
  window.mkJson=function(){var v=document.getElementById('js').value.trim(),o=document.getElementById('jsOut');
    if(!v){o.textContent='—';return}
    try{o.textContent=JSON.stringify(JSON.parse(v),null,2)}catch(e){o.textContent='Invalid: '+e.message}};
  var U={len:{m:1,km:1000,cm:.01,in:.0254,ft:.3048},mass:{kg:1,g:.001,lb:.4536},data:{B:1,KB:1024,MB:1048576}};
  function fill(){var t=cvType.value,f=cvFrom,t2=cvTo;
    if(t==='temp'){f.innerHTML=t2.innerHTML='<option>C</option><option>F</option><option>K</option>'}
    else{var u=Object.keys(U[t]);f.innerHTML=t2.innerHTML=u.map(function(x){return '<option>'+x+'</option>'}).join('');t2.selectedIndex=1}}
  window.doCv=function(){var t=cvType.value,v=+cvVal.value,f=cvFrom.value,t2=cvTo.value,o=cvOut;
    if(t==='temp'){var c=f==='C'?v:f==='F'?(v-32)*5/9:v-273.15;
      o.textContent=(t2==='C'?c:t2==='F'?c*9/5+32:c+273.15).toFixed(2)+' '+t2;return}
    o.textContent=(v*U[t][f]/U[t][t2]).toFixed(6)+' '+t2};
  if(document.getElementById('cvType')){cvType.onchange=function(){fill();doCv()};fill()}
  function h2r(h,s,l){s/=100;l/=100;var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r=0,g=0,b=0;
    if(h<60){r=c;g=x}else if(h<120){r=x;g=c}else if(h<180){g=c;b=x}else if(h<240){g=x;b=c}else if(h<300){r=x;b=c}else{r=c;b=x}
    return '#'+[r,g,b].map(function(v){return Math.round((v+m)*255).toString(16).padStart(2,'0')}).join('')}
  window.mkPal=function(){var hx=colBase.value,o=palOut;
    var r=parseInt(hx.substr(1,2),16)/255,g=parseInt(hx.substr(3,2),16)/255,b=parseInt(hx.substr(5,2),16)/255;
    var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,H=0,S=0;
    if(mx!==mn){var d=mx-mn;S=l>.5?d/(2-mx-mn):d/(mx+mn);
      H=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);H*=60}
    S*=100;l*=100;
    var cols=[-40,-20,0,20,40].map(function(d){return h2r((H+d+360)%360,S,l)});
    o.innerHTML=cols.map(function(c){return '<div style="background:'+c+'" data-x="'+c+'">'+c.slice(1)+'</div>'}).join('');
    o.querySelectorAll('div').forEach(function(d){d.onclick=function(){copyText(d.dataset.x)}});
    colNote.textContent='Klik untuk menyalin'};
  window.mkTs=function(){var v=+tsIn.value,o=tsOut;if(!v){o.textContent='—';return}
    var d=new Date(v<1e11?v*1000:v);o.textContent=d.toString()+'\nUnix: '+Math.floor(d.getTime()/1000)};
  window.mkRe=function(){var p=rePat.value,s=reStr.value,o=reOut;if(!p){o.textContent='—';return}
    try{var m=s.match(new RegExp(p,'g'));o.textContent=m?m.length+' cocok':'tidak ada'}catch(e){o.textContent='Error'}};
  window.mkSt=function(){var v=stIn.value;stOut.textContent=v.length+' karakter · '+v.trim().split(/\s+/).filter(Boolean).length+' kata'};
  window.mkUuid=function(){uuidOut.textContent=crypto.randomUUID();sfx.ok()};
  window.mkImg=function(){var f=imgIn.files[0],o=imgOut;if(!f){o.textContent='—';return}
    var rd=new FileReader();rd.onload=function(){var im=new Image();
      im.onload=function(){var c=document.createElement('canvas');c.width=im.width;c.height=im.height;
        c.getContext('2d').drawImage(im,0,0);
        c.toBlob(function(b){o.innerHTML='<img src="'+URL.createObjectURL(b)+'" style="max-width:100%"> '+(f.size/1024).toFixed(0)+'KB → '+(b.size/1024).toFixed(0)+'KB';
          var x=document.createElement('a');x.href=URL.createObjectURL(b);x.download='kompres-'+f.name;x.className='btn wide';x.textContent='Unduh';o.appendChild(x)},'image/jpeg',+imgq.value)};
      im.src=rd.result};rd.readAsDataURL(f)};
  window.mkMd=function(){mdOut.innerHTML=mdIn.value.replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/^#{1,3} (.*)$/gm,'<h3>$1</h3>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')};
  genPw();mkUuid();mkPal();
})();
