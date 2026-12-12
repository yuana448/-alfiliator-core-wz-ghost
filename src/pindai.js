(function(){
  var cv=document.getElementById('scan3d');if(!cv)return;
  var ctx=cv.getContext('2d'),W=0,H=0,DPR=Math.min(devicePixelRatio||1,3);
  var MODEL='hex',OS='unknown',FORM='desktop',T=0,SWEEP=0,ENT=0,RING=0,BUSY=false,PHASE=0;

  var LABEL={android:'Android',ios:'iOS / iPadOS',windows:'Windows',mac:'macOS',linux:'Linux',chromeos:'ChromeOS',unknown:'Tidak dikenal'};
  function classify(){
    var ua=navigator.userAgent||'';
    var plat=(navigator.platform||'')+' '+((navigator.userAgentData&&navigator.userAgentData.platform)||'');
    var touch=navigator.maxTouchPoints||0;
    var w=Math.max(screen.width,screen.height),short=Math.min(screen.width,screen.height);
    var os='unknown',form='desktop';
    var ipad=/ipad/i.test(ua)||(/mac/i.test(plat)&&touch>1);
    if(/android/i.test(ua))os='android';
    else if(/iphone|ipod/i.test(ua))os='ios';
    else if(ipad)os='ios';
    else if(/cros/i.test(ua))os='chromeos';
    else if(/windows/i.test(plat+ua))os='windows';
    else if(/macintosh|mac os/i.test(plat+ua))os='mac';
    else if(/linux|x11/i.test(plat+ua))os='linux';
    if(ipad)form='tablet';
    else if(/android/i.test(ua)&&touch>0)form=short<620?'phone':'tablet';
    else if(/iphone|ipod/i.test(ua))form='phone';
    else if(touch>0&&short<620)form='phone';
    else if(touch>0&&short<900)form='tablet';
    else if(short<=820)form='laptop';
    else form='desktop';
    if(/windows|mac/i.test(plat+ua)&&touch>1&&short<900)form='tablet';
    return {os:os,form:form};
  }
  var FORMLBL={phone:'ponsel',tablet:'tablet',desktop:'desktop'};
  function modelFor(o,f,w){
    if(f==='phone')return 'phone';
    if(f==='tablet')return 'tablet';
    if(o==='linux'||o==='chromeos')return 'desktop';
    if(w<=1720)return 'laptop';
    return 'desktop';
  }
  var V=[],F=[];
  function size(){var r=cv.parentElement.getBoundingClientRect();
    W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}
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
  size();addEventListener('resize',size);
  function boxT(cx,cy,cz,w,h,d,tilt){
    var i=V.length,x=w/2,y=h/2,z=d/2;
    [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].forEach(function(p){
      V.push([cx+p[0]*x,cy+p[1]*y+(p[2]*z)*tilt,cz+p[2]*z])});
    quad(i+0,i+1,i+2,i+3);quad(i+5,i+4,i+7,i+6);
    quad(i+4,i+0,i+3,i+7);quad(i+1,i+5,i+6,i+2);
    quad(i+3,i+2,i+6,i+7);quad(i+4,i+5,i+1,i+0);
  }
  function slab(cx,cy,cz,w,h,d){
    box(cx,cy,cz,w,h,d);
    box(cx,cy,cz-d/2-.01,w*.86,h*.86,.02);
  }
  function build(m){
    V=[];F=[];
    if(m==='phone'){
      box(0,1.35,0,1.42,2.9,.30);
      box(0,1.35,-.17,1.22,2.62,.02);
      box(0,2.86,-.18,.42,.18,.02);
      box(-.72,1.9,0,.05,.34,.14);box(-.72,1.42,0,.05,.24,.14);
      box(0,.16,-.17,.5,.04,.02);
      box(0,2.7,.16,.2,.1,.03);
    }else if(m==='tablet'){
      box(0,1.5,0,2.3,3.2,.26);
      box(0,1.5,-.15,2.05,2.95,.02);
      box(0,2.98,-.16,.28,.14,.02);
      box(0,.18,-.15,.9,.05,.02);
    }else if(m==='laptop'){
      box(0,.12,0,3.2,.14,2.15);
      box(0,.19,-.72,3.2,.02,1.2);
      for(var r=0;r<4;r++)for(var c2=0;c2<11;c2++)
        box(-1.35+c2*.27,.2,.05+r*.2,.22,.03,.15);
      box(0,.2,.62,.95,.03,.5);
      boxT(0,1.05,-1.12,3.2,2.0,.1,-.42);
      boxT(0,1.05,-1.06,2.95,1.8,.02,-.42);
      box(0,.2,-1.05,1.1,.04,.12);
    }else if(m==='desktop'){
      box(0,1.75,0,3.0,1.85,.16);
      box(0,1.75,-.1,2.72,1.6,.02);
      box(0,.85,0,.34,.85,.28);
      box(0,.4,0,1.7,.1,.9);
      box(2.35,.95,0,.85,1.85,1.05);
      box(2.35,1.5,.53,.5,.5,.02);
      for(var v2=0;v2<7;v2++)box(2.35,.35+v2*.16,.53,.55,.03,.02);
      box(-2.05,.18,.3,1.1,.05,.42);
    }else if(m==='tv'){
      box(0,1.8,0,3.9,2.2,.14);
      box(0,1.8,-.09,3.6,1.95,.02);
      box(0,.62,0,.4,.8,.3);
      box(0,.2,0,1.9,.1,.8);
    }else{
      poly(0,1.2,0,1.15,6,'z');
      poly(0,1.2,0,.85,6,'z');
      box(0,1.2,0,.05,2.1,.05);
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
  function bracket(x,y,dx,dy){
    var L=16;ctx.beginPath();
    ctx.moveTo(x+dx*L,y);ctx.lineTo(x,y);ctx.lineTo(x,y+dy*L);ctx.stroke();
  }
  function draw(){
    if(!W){size();requestAnimationFrame(draw);return}
    T+=.007;RING+=.011;
    if(ENT<1)ENT=Math.min(1,ENT+.022);
    var col=(getComputedStyle(document.body).getPropertyValue('--neon')||'#4ade80').trim()||'#4ade80';
    if(PHASE===3)col='#ff6b6b';
    ctx.clearRect(0,0,W,H);

    var hz=H*.63;
    var sky=ctx.createLinearGradient(0,0,0,hz);
    sky.addColorStop(0,'rgba(0,0,0,0)');sky.addColorStop(1,col+'18');
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,hz);

    ctx.strokeStyle=col;ctx.lineWidth=1;
    for(var g=-6;g<=6;g++){
      ctx.globalAlpha=.05+.05*(1-Math.abs(g)/6);
      ctx.beginPath();ctx.moveTo(W/2+g*W*.08,hz);ctx.lineTo(W/2+g*W*.5,H);ctx.stroke();
    }
    for(var l=0;l<10;l++){
      var p2=l/10,y=hz+(H-hz)*Math.pow(p2,2.1);
      ctx.globalAlpha=.16*(1-p2*.7);
      ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();
    }

    var cx0=W/2,cy0=H*.92;
    ctx.globalAlpha=.22;
    for(var r=0;r<3;r++){
      var rr=44+r*26;
      ctx.beginPath();ctx.ellipse(cx0,cy0,rr,rr*.19,RING*(r%2?-.3:.3),0,7);ctx.stroke();
    }
    for(var d2=0;d2<8;d2++){
      var an=RING*1.6+d2/8*Math.PI*2;
      ctx.globalAlpha=.5;
      ctx.fillStyle=col;
      ctx.beginPath();ctx.arc(cx0+Math.cos(an)*66,cy0+Math.sin(an)*12,1.5,0,7);ctx.fill();
    }
    ctx.globalAlpha=1;

    var ry=Math.sin(T*.85)*.55,bob=Math.sin(T*1.2)*.03,sc=.7+.3*ENT;
    var P=V.map(function(v){return proj([v[0]*sc,v[1]*sc+bob+(1-ENT)*-.35,v[2]*sc],ry)});
    var list=F.map(function(f){var s2=0;f.forEach(function(i){s2+=P[i][2]});return {f:f,z:s2/f.length}});
    list.sort(function(a,b){return b.z-a.z});

    list.forEach(function(o){
      var p=o.f.map(function(i){return P[i]});
      var dep=Math.min(1,Math.max(0,(o.z-6.2)/2.6));
      ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);
      for(var k=1;k<p.length;k++)ctx.lineTo(p[k][0],p[k][1]);
      ctx.closePath();
      ctx.fillStyle='#05150d';ctx.globalAlpha=.97;ctx.fill();
      ctx.globalAlpha=.10+.12*dep;ctx.strokeStyle=col;ctx.lineWidth=5;ctx.stroke();
      ctx.globalAlpha=.45+.55*dep;ctx.lineWidth=.8;ctx.stroke();
    });
    ctx.globalAlpha=1;

    PART.forEach(function(p3){
      p3.y+=p3.s*(PHASE===1?2.6:1);
      if(p3.y>2.4){p3.y=-.1;p3.x=(Math.random()-.5)*2.4;p3.z=(Math.random()-.5)*2.4}
      var q=proj([p3.x,p3.y,p3.z],ry);
      ctx.globalAlpha=.45*(1-p3.y/2.6);ctx.fillStyle=col;
      ctx.beginPath();ctx.arc(q[0],q[1],1,0,7);ctx.fill();
    });
    ctx.globalAlpha=1;

    SWEEP+=(PHASE===1?4.4:1.6);
    if(SWEEP>H+40)SWEEP=-40;
    var sy=SWEEP,syRatio=Math.max(0,Math.min(1,(sy-hz)/(H-hz)));
    var gr=ctx.createLinearGradient(0,sy-24,0,sy+24);
    gr.addColorStop(0,'transparent');gr.addColorStop(.5,col);gr.addColorStop(1,'transparent');
    ctx.globalAlpha=.22;ctx.fillStyle=gr;ctx.fillRect(0,sy-24,W,48);
    ctx.globalAlpha=.55;ctx.strokeStyle=col;ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(0,sy);ctx.lineTo(W,sy);ctx.stroke();
    ctx.globalAlpha=.28;
    ctx.beginPath();ctx.ellipse(W/2,sy,120*syRatio+30,14*syRatio+4,0,0,7);ctx.stroke();
    ctx.globalAlpha=1;

    var sh=proj([0,0,0],ry);
    var rf=ctx.createRadialGradient(sh[0],H*.93,2,sh[0],H*.93,86*sc);
    rf.addColorStop(0,col+'66');rf.addColorStop(1,'transparent');
    ctx.fillStyle=rf;ctx.beginPath();ctx.ellipse(sh[0],H*.93,86*sc,12*sc,0,0,7);ctx.fill();

    ctx.strokeStyle=col;ctx.globalAlpha=.5;ctx.lineWidth=1.2;
    bracket(12,12,1,1);bracket(W-12,12,-1,1);bracket(12,H-12,1,-1);bracket(W-12,H-12,-1,-1);
    ctx.globalAlpha=1;
    ctx.font='8px ui-monospace,monospace';ctx.fillStyle=col;
    for(var t2=0;t2<5;t2++){
      var v=(Math.floor(T*30)+t2*41)%256;
      ctx.globalAlpha=.4;
      ctx.fillText('SYS '+(v<16?'0':'')+v.toString(16).toUpperCase(),10,34+t2*11);
      ctx.fillText('IDX '+(v<16?'0':'')+v.toString(16).toUpperCase(),W-44,34+t2*11);
    }
    ctx.globalAlpha=1;
    requestAnimationFrame(draw);
  }
  build('hex');draw();

  function Q_RESET(){}
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
  function stage(n,label){
    PHASE=n;
    var st=document.getElementById('stg');if(st)st.textContent=label;
    var pb=document.getElementById('pgr');if(pb)pb.style.width=(n*25)+'%';
  }
  window.detectDevice=async function(){
    if(BUSY)return;
    BUSY=true;
    var r=classify();
    OS=r.os;FORM=r.form;MODEL=modelFor(r.os,r.form,screen.width);
    build(MODEL);ENT=0;
    var verdict=document.getElementById('verdict'),spec=document.getElementById('specOut');
    verdict.innerHTML='—';spec.innerHTML='';
    stage(1,'Menyiapkan pemindai');say('Memindai perangkat');Q_RESET();
    sfx.success();await sleep(1000);

    stage(2,'Membaca parameter');
    var gl=document.createElement('canvas').getContext('webgl'),gpu='tidak terbaca';
    try{var d=gl.getExtension('WEBGL_debug_renderer_info');
      if(d)gpu=gl.getParameter(d.UNMASKED_RENDERER_WEBGL)}catch(e){}
    var bat='—',batLvl=100,batChg=true;
    try{if(navigator.getBattery){var b=await navigator.getBattery();
      batLvl=Math.round(b.level*100);batChg=b.charging;bat=batLvl+'%'+(batChg?' (mengisi)':'')}}catch(e){}
    var rows=[
      ['Sistem',LABEL[r.os]||'tidak dikenal'],['Bentuk',r.form],
      ['Layar',screen.width+'×'+screen.height+' @'+devicePixelRatio+'x'],
      ['Sentuh',navigator.maxTouchPoints],['Inti CPU',navigator.hardwareConcurrency||'—'],
      ['Memori',(navigator.deviceMemory||'—')+' GB'],['GPU',gpu],['Baterai',bat],
      ['Jaringan',(navigator.connection&&navigator.connection.effectiveType)||'—'],
      ['Zona waktu',Intl.DateTimeFormat().resolvedOptions().timeZone],
      ['Bahasa',navigator.language],['Platform',navigator.platform||'—']
    ];
    for(var i2=0;i2<rows.length;i2++){
      spec.insertAdjacentHTML('beforeend','<div style="display:flex;justify-content:space-between;gap:10px;padding:1px 0">'
        +'<span style="color:#5e8f74">'+rows[i2][0]+'</span><b style="text-align:right;word-break:break-all">'+rows[i2][1]+'</b></div>');
      sfx.tick();if([0,2,4,6].indexOf(i2)>=0)sayLine(rows[i2][0]+' '+rows[i2][1]);
      await sleep(230);
    }

    stage(3,'Memeriksa indikator ancaman');sayLine('Memeriksa indikator ancaman');
    await sleep(900);
    var th=[];
    if(/swiftshader|software/i.test(gpu))th.push([2,'Render GPU lunak, rawan tersendat']);
    if(!gl)th.push([2,'WebGL tidak tersedia']);
    if(location.protocol!=='https:'&&location.hostname!=='localhost')th.push([2,'Koneksi tidak terenkripsi']);
    if(!('serviceWorker' in navigator))th.push([1,'Service worker tidak ada']);
    if(!navigator.cookieEnabled)th.push([1,'Cookie dimatikan']);
    var lsOK=true;try{localStorage.setItem('t','1');localStorage.removeItem('t')}catch(e){lsOK=false}
    if(!lsOK)th.push([1,'Penyimpanan lokal terblokir']);
    if(/headless/i.test(navigator.userAgent))th.push([2,'Peramban headless']);
    if((navigator.plugins||[]).length>5&&r.form!=='desktop')th.push([1,'Plugin menumpuk']);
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
    BUSY=false;PHASE=0;
    setTimeout(function(){var pb=document.getElementById('pgr');if(pb)pb.style.width='0'},1400);
  };
  window.copySpec=function(){
    var t=document.getElementById('specOut').innerText;
    if(!t){toast('Pindai dulu');return}
    copyText(t);
  };
  (function auto(){
    try{
      var r=classify();
      OS=r.os;FORM=r.form;MODEL=modelFor(r.os,r.form,screen.width);
      build(MODEL);
      var n=document.getElementById('osName'),f=document.getElementById('osForm');
      if(n)n.textContent=LABEL[r.os]||'tidak dikenal';
      if(f)f.textContent=FORMLBL[r.form]||r.form;
      var st=document.getElementById('stg');if(st)st.textContent='perangkat dikenali · tekan pindai';
    }catch(e){}
  })();
})();
