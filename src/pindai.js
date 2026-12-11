(function(){
  var cv=document.getElementById('scan3d');if(!cv)return;
  var ctx=cv.getContext('2d'),W=0,H=0,DPR=Math.min(devicePixelRatio||1,2);
  var MODEL='hex',OS='unknown',FORM='desktop',T=0,SWEEP=0;
  function size(){var r=cv.parentElement.getBoundingClientRect();
    W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}
  size();addEventListener('resize',size);

  var V=[],F=[];
  function quad(a,b,c,d){F.push([a,b,c,d])}
  function box(cx,cy,cz,w,h,d){
    var i=V.length,x=w/2,y=h/2,z=d/2;
    [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].forEach(function(p){
      V.push([cx+p[0]*x,cy+p[1]*y,cz+p[2]*z])});
    quad(i+0,i+1,i+2,i+3);quad(i+5,i+4,i+7,i+6);
    quad(i+4,i+0,i+3,i+7);quad(i+1,i+5,i+6,i+2);
    quad(i+3,i+2,i+6,i+7);quad(i+4,i+5,i+1,i+0);
  }
  function poly(cx,cy,cz,r,seg,axis){
    var i=V.length;
    for(var a=0;a<seg;a++){var t=a/seg*Math.PI*2;
      if(axis==='z')V.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r,cz]);
      else V.push([cx,cy+Math.sin(t)*r,cz+Math.cos(t)*r])}
    var q=[];for(var a2=0;a2<seg;a2++)q.push(i+a2);F.push(q);
  }
  function build(m){
    V=[];F=[];
    if(m==='android'){
      box(0,.55,0,1.5,1.0,1.3);
      box(0,1.25,0,1.9,.55,1.4);
      poly(0,1.55,0,.95,14,'z');
      box(-.35,1.62,.5,.16,.16,.06);box(.35,1.62,.5,.16,.16,.06);
      box(-.72,1.92,0,.06,.42,.06);box(.72,1.92,0,.06,.42,.06);
      box(-.55,.05,0,.42,.5,1.0);box(.55,.05,0,.42,.5,1.0);
      box(-.55,.6,0,.12,.5,1.0);box(.55,.6,0,.12,.5,1.0);
    }else if(m==='iphone'){
      box(0,.9,0,1.5,2.9,.32);
      box(0,1.85,0,.9,.16,.34);
      box(0,.9,-.18,1.28,2.5,.02);
      box(-.62,1.9,-.17,.1,.1,.02);
    }else if(m==='pc'){
      box(0,1.55,0,3.0,1.9,.18);
      box(0,1.55,.12,2.7,1.6,.02);
      box(0,.5,0,.5,.9,.4);
      box(0,.06,0,1.8,.12,.9);
      box(2.4,.9,0,.8,1.8,1.0);
      box(2.4,1.5,.52,.5,.5,.02);
    }else if(m==='mac'){
      box(0,.25,0,2.9,.14,2.0);
      box(0,1.5,-.95,2.7,1.9,.12);
      box(0,1.5,-.88,2.4,1.6,.02);
      box(0,.25,1.02,.6,.02,.14);
    }else if(m==='server'){
      for(var i=0;i<4;i++)box(0,.28+i*.62,0,1.9,.5,1.5);
      box(-.8,.55,.78,.1,.1,.04);
      box(-.8,1.17,.78,.1,.1,.04);
    }else{
      poly(0,1,0,1.0,6,'z');poly(0,1,0,.72,6,'z');
      box(0,1,0,.06,1.9,.06);
    }
  }
  function proj(v,ry){
    var x=v[0]*Math.cos(ry)-v[2]*Math.sin(ry);
    var z=v[0]*Math.sin(ry)+v[2]*Math.cos(ry);
    var d=z+7.4,f=430/d;
    return [W/2+x*f,H*.62-(v[1]-1)*f,d];
  }
  var PART=[];
  for(var i=0;i<26;i++)PART.push({x:(Math.random()-.5)*2.4,y:Math.random()*2.2,z:(Math.random()-.5)*2.4,s:Math.random()*.012+.004});
  var ENT=0,RING=0;
  function bracket(x,y,dx,dy){
    var L=16;
    ctx.beginPath();
    ctx.moveTo(x+dx*L,y);ctx.lineTo(x,y);ctx.lineTo(x,y+dy*L);ctx.stroke();
  }
  function draw(){
    if(!W){size();requestAnimationFrame(draw);return}
    T+=.012;RING+=.02;
    if(ENT<1)ENT=Math.min(1,ENT+.03);
    var col=(getComputedStyle(document.body).getPropertyValue('--neon')||'#4ade80').trim()||'#4ade80';
    ctx.clearRect(0,0,W,H);

    ctx.globalAlpha=.12;ctx.strokeStyle=col;ctx.lineWidth=1;
    for(var g=-4;g<=4;g++){var x0=W/2+g*W*.1;ctx.beginPath();ctx.moveTo(x0,H*.62);ctx.lineTo(W/2+g*W*.42,H);ctx.stroke()}
    for(var l=0;l<7;l++){var y=H*.62+(H*.38)*Math.pow(l/7,1.9);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}

    ctx.globalAlpha=.3;ctx.strokeStyle=col;
    var cxp=W/2,cyp=H*.9;
    for(var r=0;r<2;r++){
      var rr=54+r*22,ry2=rr*.22;
      ctx.beginPath();
      ctx.ellipse(cxp,cyp,rr,ry2,RING*(r%2?-.4:.4),0,7);
      ctx.stroke();
    }
    ctx.globalAlpha=1;

    var ry=Math.sin(T)*.62;
    var bob=Math.sin(T*1.7)*.05;
    var sc=.72+.28*ENT;
    var P=V.map(function(v){
      var p=proj([v[0]*sc,v[1]*sc+bob+ (1-ENT)*-.4,v[2]*sc],ry);
      return p;
    });
    var list=F.map(function(f){var s=0;f.forEach(function(i){s+=P[i][2]});return {f:f,z:s/f.length}});
    list.sort(function(a,b){return b.z-a.z});

    list.forEach(function(o){
      var p=o.f.map(function(i){return P[i]});
      var depth=Math.min(1,Math.max(0,(o.z-6.2)/2.6));
      ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);
      for(var k=1;k<p.length;k++)ctx.lineTo(p[k][0],p[k][1]);
      ctx.closePath();
      ctx.fillStyle='#04100a';ctx.globalAlpha=.95;ctx.fill();
      ctx.globalAlpha=.35+.55*depth;
      ctx.strokeStyle=col;ctx.lineWidth=.85+.5*depth;
      ctx.shadowColor=col;ctx.shadowBlur=6*depth;
      ctx.stroke();ctx.shadowBlur=0;
    });
    ctx.globalAlpha=1;

    PART.forEach(function(p){
      p.y+=p.s;
      if(p.y>2.4){p.y=-.1;p.x=(Math.random()-.5)*2.4;p.z=(Math.random()-.5)*2.4}
      var q=proj([p.x,p.y,p.z],ry);
      ctx.globalAlpha=.35*(1-p.y/2.6);
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(q[0],q[1],1.2,0,7);ctx.fill();
    });
    ctx.globalAlpha=1;

    SWEEP+=1.9;
    if(SWEEP>H+30)SWEEP=-30;
    var gr=ctx.createLinearGradient(0,SWEEP-18,0,SWEEP+18);
    gr.addColorStop(0,'transparent');gr.addColorStop(.5,col);gr.addColorStop(1,'transparent');
    ctx.globalAlpha=.28;ctx.fillStyle=gr;ctx.fillRect(0,SWEEP-18,W,36);
    ctx.globalAlpha=.5;ctx.strokeStyle=col;ctx.beginPath();
    ctx.moveTo(0,SWEEP);ctx.lineTo(W,SWEEP);ctx.stroke();
    ctx.globalAlpha=1;

    var sh=proj([0,0,0],ry);
    ctx.globalAlpha=.32;ctx.fillStyle='#000';
    ctx.beginPath();ctx.ellipse(sh[0],H*.92,74*sc,9*sc,0,0,7);ctx.fill();ctx.globalAlpha=1;

    ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.globalAlpha=.55;
    bracket(14,14,1,1);bracket(W-14,14,-1,1);bracket(14,H-14,1,-1);bracket(W-14,H-14,-1,-1);
    ctx.globalAlpha=1;

    requestAnimationFrame(draw);
  }
  build('hex');draw();


  function classify(){
    var ua=navigator.userAgent||'';
    var plat=(navigator.platform||'')+' '+((navigator.userAgentData&&navigator.userAgentData.platform)||'');
    var touch=navigator.maxTouchPoints||0,w=screen.width;
    var os='unknown';
    if(/android/i.test(ua))os='android';
    else if(/iphone|ipod/i.test(ua))os='ios';
    else if(/ipad/i.test(ua)||(/mac/i.test(plat)&&touch>1))os='ios';
    else if(/cros/i.test(ua))os='chromeos';
    else if(/windows/i.test(plat+ua))os='windows';
    else if(/macintosh|mac os/i.test(plat+ua))os='mac';
    else if(/linux|x11/i.test(plat+ua))os='linux';
    var form='desktop';
    if(touch>0&&w<620)form='phone';
    else if(touch>0&&w<1024)form='tablet';
    return {os:os,form:form};
  }
  var LABEL={android:'Android',ios:'iOS / iPadOS',windows:'Windows',mac:'macOS',linux:'Linux',chromeos:'ChromeOS',unknown:'Tidak dikenal'};
  function modelFor(o,f){
    if(o==='android')return 'android';
    if(o==='ios')return 'iphone';
    if(o==='windows')return 'pc';
    if(o==='mac')return 'mac';
    if(o==='linux'||o==='chromeos')return 'server';
    return f==='phone'?'iphone':'hex';
  }
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
  var BUSY=false,STAGE=0;
  function stage(n,label){
    STAGE=n;
    var st=document.getElementById('stg');
    if(st)st.textContent=label;
    var pb=document.getElementById('pgr');
    if(pb)pb.style.width=(n*25)+'%';
  }
  window.detectDevice=async function(){
    if(BUSY)return;
    BUSY=true;
    var r=classify();
    OS=r.os;FORM=r.form;MODEL=modelFor(r.os,r.form);
    build(MODEL);ENT=0;
    var verdict=document.getElementById('verdict');
    var spec=document.getElementById('specOut');
    verdict.innerHTML='—';spec.innerHTML='';
    stage(1,'Menyiapkan pemindai');say('Memindai perangkat');
    sfx.success();
    await sleep(1000);

    stage(2,'Membaca parameter');
    var gl=document.createElement('canvas').getContext('webgl'),gpu='tidak terbaca';
    try{var d=gl.getExtension('WEBGL_debug_renderer_info');
      if(d)gpu=gl.getParameter(d.UNMASKED_RENDERER_WEBGL)}catch(e){}
    var bat='—',batLvl=100,batChg=true;
    try{if(navigator.getBattery){var b=await navigator.getBattery();
      batLvl=Math.round(b.level*100);batChg=b.charging;bat=batLvl+'%'+(batChg?' (mengisi)':'')}}catch(e){}
    var rows=[
      ['Sistem',LABEL[r.os]||'tidak dikenal'],
      ['Bentuk',r.form],
      ['Layar',screen.width+'×'+screen.height+' @'+devicePixelRatio+'x'],
      ['Sentuh',navigator.maxTouchPoints],
      ['Inti CPU',navigator.hardwareConcurrency||'—'],
      ['Memori',(navigator.deviceMemory||'—')+' GB'],
      ['GPU',gpu],
      ['Baterai',bat],
      ['Jaringan',(navigator.connection&&navigator.connection.effectiveType)||'—'],
      ['Zona waktu',Intl.DateTimeFormat().resolvedOptions().timeZone],
      ['Bahasa',navigator.language],
      ['Platform',navigator.platform||'—']
    ];
    for(var i=0;i<rows.length;i++){
      spec.insertAdjacentHTML('beforeend','<div style="display:flex;justify-content:space-between;gap:10px;padding:1px 0">'
        +'<span style="color:#5e8f74">'+rows[i][0]+'</span><b style="text-align:right;word-break:break-all">'+rows[i][1]+'</b></div>');
      sfx.tick();
      if(i<6)say(rows[i][0]+' '+rows[i][1]);
      await sleep(230);
    }

    stage(3,'Memeriksa indikator ancaman');say('Memeriksa indikator ancaman');
    await sleep(800);
    var th=[];
    if(/swiftshader|software/i.test(gpu))th.push([2,'Render GPU lunak, rawan tersendat']);
    if(!gl)th.push([2,'WebGL tidak tersedia']);
    if(location.protocol!=='https:'&&location.hostname!=='localhost')th.push([2,'Koneksi tidak terenkripsi']);
    if(!('serviceWorker' in navigator))th.push([1,'Service worker tidak ada']);
    if(!navigator.cookieEnabled)th.push([1,'Cookie dimatikan']);
    var lsOK=true;try{localStorage.setItem('t','1');localStorage.removeItem('t')}catch(e){lsOK=false}
    if(!lsOK)th.push([1,'Penyimpanan lokal terblokir']);
    if(/headless/i.test(navigator.userAgent))th.push([2,'Peramban headless, bukan perangkat nyata']);
    if((navigator.plugins||[]).length>5&&r.form!=='desktop')th.push([1,'Plugin menumpuk di perangkat seluler']);
    if(/2g/.test((navigator.connection&&navigator.connection.effectiveType)||''))th.push([1,'Jaringan lambat']);
    if(batLvl<15&&!batChg)th.push([1,'Baterai lemah']);
    if(navigator.maxTouchPoints>0&&r.form==='desktop')th.push([1,'Layar sentuh pada bentuk desktop']);
    if(devicePixelRatio<1.5)th.push([1,'Kepadatan layar rendah']);
    if((navigator.hardwareConcurrency||8)<=4)th.push([1,'Inti CPU terbatas']);

    var crit=th.filter(function(x){return x[0]===2}).length;
    var sc2=Math.max(0,100-crit*22-(th.length-crit)*9);

    stage(4,'Selesai');
    verdict.innerHTML='<div style="margin-bottom:6px">Kelayakan: <b style="color:'+
      (sc2>=75?'#4ade80':sc2>=50?'#fbbf24':'#ff6b6b')+'">'+sc2+'/100</b> · '+th.length+' indikator</div>'
      +(th.length?th.map(function(x){var c=x[0]===2?'#ff6b6b':'#fbbf24';
        return '<div style="color:'+c+'">· '+x[1]+'</div>'}).join(''):'<div style="color:#4ade80">· Tidak ada indikator ancaman</div>');

    if(th.length===0)say('Pemindaian selesai. Tidak ada indikator ancaman. Perangkat bersih.');
    else if(crit)say('Pemindaian selesai. Ditemukan '+th.length+' indikator, '+crit+' di antaranya serius. Kelayakan '+sc2+' dari seratus.');
    else say('Pemindaian selesai. Ditemukan '+th.length+' indikator ringan. Kelayakan '+sc2+' dari seratus.');
    th.length?sfx.err():sfx.success();
    if(crit>=2)sfx.warn();
    BUSY=false;
    setTimeout(function(){var pb=document.getElementById('pgr');if(pb)pb.style.width='0'},1400);
  };
  window.copySpec=function(){
    var t=document.getElementById('specOut').innerText;
    if(t.indexOf('—')<0&&!t){toast('Pindai dulu');return}
    copyText(t);
  };

  (function auto(){
    try{
      var r=classify();
      OS=r.os;FORM=r.form;MODEL=modelFor(r.os,r.form);
      build(MODEL);
      var n=document.getElementById('osName'),f=document.getElementById('osForm');
      if(n)n.textContent=LABEL[r.os]||'tidak dikenal';
      if(f)f.textContent=r.form;
      var st=document.getElementById('stg');
      if(st)st.textContent='perangkat dikenali · tekan pindai';
    }catch(e){}
  })();
})();
