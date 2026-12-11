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
  function draw(){
    if(!W){size();requestAnimationFrame(draw);return}
    T+=.012;
    var col=(getComputedStyle(document.body).getPropertyValue('--neon')||'#4ade80').trim()||'#4ade80';
    ctx.clearRect(0,0,W,H);
    ctx.strokeStyle=col;ctx.globalAlpha=.12;
    for(var g=-4;g<=4;g++){var x0=W/2+g*W*.1;ctx.beginPath();ctx.moveTo(x0,H*.62);ctx.lineTo(W/2+g*W*.4,H);ctx.stroke()}
    for(var l=0;l<7;l++){var y=H*.62+(H*.38)*Math.pow(l/7,1.9);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    var ry=Math.sin(T)*.55;
    var bob=Math.sin(T*1.6)*.05;
    var P=V.map(function(v){return proj([v[0],v[1]+bob,v[2]],ry)});
    var list=F.map(function(f){var s=0;f.forEach(function(i){s+=P[i][2]});return {f:f,z:s/f.length}});
    list.sort(function(a,b){return b.z-a.z});
    ctx.globalAlpha=1;
    list.forEach(function(o){
      var p=o.f.map(function(i){return P[i]});
      ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);
      for(var k=1;k<p.length;k++)ctx.lineTo(p[k][0],p[k][1]);
      ctx.closePath();
      ctx.fillStyle='#06110c';ctx.globalAlpha=.92;ctx.fill();
      ctx.globalAlpha=.9;ctx.strokeStyle=col;ctx.lineWidth=1;ctx.stroke();
    });
    ctx.globalAlpha=1;
    SWEEP+=1.6;
    if(SWEEP>H)SWEEP=-20;
    var gy=SWEEP;
    var gr=ctx.createLinearGradient(0,gy-14,0,gy+14);
    gr.addColorStop(0,'transparent');gr.addColorStop(.5,col);gr.addColorStop(1,'transparent');
    ctx.globalAlpha=.35;ctx.fillStyle=gr;ctx.fillRect(0,gy-14,W,28);
    ctx.globalAlpha=1;
    var sh=proj([0,0,0],ry);
    ctx.globalAlpha=.3;ctx.fillStyle='#000';
    ctx.beginPath();ctx.ellipse(sh[0],H*.92,70,9,0,0,7);ctx.fill();ctx.globalAlpha=1;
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
  window.detectDevice=async function(){
    var r=classify();
    OS=r.os;FORM=r.form;MODEL=modelFor(r.os,r.form);
    build(MODEL);sfx.success();
    document.getElementById('osName').textContent=LABEL[r.os]||'tidak dikenal';
    document.getElementById('osForm').textContent=r.form;
    var gl=document.createElement('canvas').getContext('webgl'),gpu='tidak terbaca';
    try{var d=gl.getExtension('WEBGL_debug_renderer_info');
      if(d)gpu=gl.getParameter(d.UNMASKED_RENDERER_WEBGL)}catch(e){}
    var bat='—';
    try{if(navigator.getBattery){var b=await navigator.getBattery();
      bat=Math.round(b.level*100)+'%'+(b.charging?' (mengisi)':'')}}catch(e){}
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
    document.getElementById('specOut').innerHTML=rows.map(function(x){
      return '<div style="display:flex;justify-content:space-between;gap:10px;padding:1px 0">'
        +'<span style="color:#5e8f74">'+x[0]+'</span><b style="text-align:right;word-break:break-all">'+x[1]+'</b></div>';
    }).join('');
  };
  window.copySpec=function(){
    var t=document.getElementById('specOut').innerText;
    if(t.indexOf('—')<0&&!t){toast('Pindai dulu');return}
    copyText(t);
  };
})();
