(function(){
  var cv=document.getElementById('car3d');if(!cv)return;
  if(window.CFG&&!CFG.car)return;
  var ctx=cv.getContext('2d'),W=0,H=0,DPR=Math.min(devicePixelRatio||1,2);
  function size(){W=cv.parentElement.clientWidth;H=cv.parentElement.clientHeight;
    cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}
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
  box(0,.70,0,4.5,.44,1.94);
  box(1.75,.66,0,1.3,.34,1.80);
  box(2.42,.62,0,.55,.26,1.58);
  box(-.12,1.16,0,1.95,.46,1.56);
  box(-.85,1.30,0,1.15,.20,1.46);
  box(-2.02,1.24,0,.46,.07,1.98);
  box(-2.02,1.06,.72,.1,.3,.1);box(-2.02,1.06,-.72,.1,.3,.1);
  box(0,.44,0,3.6,.11,2.02);
  box(1.95,.42,0,1.0,.14,1.94);
  box(-1.95,.42,0,.9,.14,1.94);
  box(.15,1.02,.93,.14,.1,.16);box(.15,1.02,-.93,.14,.1,.16);
  box(2.62,.72,0,.08,.09,1.62);
  box(-2.28,.74,0,.07,.08,1.90);
  var wheels=[];
  [[1.38,.92],[1.38,-.92],[-1.32,.92],[-1.32,-.92]].forEach(function(p){
    var inner=p[1]>0?p[1]-.17:p[1]+.17, outer=p[1]>0?p[1]+.19:p[1]-.19;
    poly(p[0],.46,inner,.45,12,'z');
    poly(p[0],.46,outer,.45,12,'z');
    poly(p[0],.46,outer,.20,10,'z');
    wheels.push([p[0],outer]);
  });
  var head=[[2.66,.62],[2.66,-.62]],tail=[[-2.32,.6],[-2.32,-.6]];
  var t=0;
  function proj(v,ry){
    var x=v[0]*Math.cos(ry)-v[2]*Math.sin(ry);
    var z=v[0]*Math.sin(ry)+v[2]*Math.cos(ry);
    var yy=v[1]-.72, d=z+9.6, f=560/d;
    return [W/2+x*f, H*.55-yy*f, d];
  }
  function draw(ry,col,alpha,mirror){
    var P=V.map(function(v){
      if(mirror)return proj([v[0],.72-(v[1]-.72)*.55,v[2]],ry);
      return proj(v,ry)});
    var list=F.map(function(f,i){
      var s=0;f.forEach(function(vi){s+=P[vi][2]});
      return {f:f,z:s/f.length,i:i}});
    list.sort(function(a,b){return b.z-a.z});
    list.forEach(function(o){
      var p=o.f.map(function(vi){return P[vi]});
      ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);
      for(var k=1;k<p.length;k++)ctx.lineTo(p[k][0],p[k][1]);
      ctx.closePath();
      if(!mirror){ctx.fillStyle='#06110c';ctx.globalAlpha=alpha;ctx.fill()}
      ctx.globalAlpha=mirror?alpha*.5:alpha;
      ctx.strokeStyle=col;ctx.lineWidth=mirror?.7:1.05;ctx.stroke();
    });
    ctx.globalAlpha=1;
  }
  function loop(){
    if(!W){size();requestAnimationFrame(loop);return}
    var m=.55+(window.MOTION||.7)*1.6;
    t+=.014*m;
    var col=(getComputedStyle(document.body).getPropertyValue('--neon')||'#4ade80').trim()||'#4ade80';
    ctx.clearRect(0,0,W,H);
    var hz=H*.55;
    ctx.strokeStyle=col;ctx.globalAlpha=.09;
    for(var i=0;i<16;i++){var p2=(i/16+t*.55)%1,y=hz+(H-hz)*Math.pow(p2,2.3);
      ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    for(var k=-7;k<=7;k++){ctx.globalAlpha=.07;ctx.beginPath();
      ctx.moveTo(W/2+k*W*.12,hz);ctx.lineTo(W/2+k*W*1.0,H);ctx.stroke()}
    for(var s=0;s<22;s++){
      var zz=((s*2.7-t*30)%56+56)%56;
      var sp=proj([(s%2?1:-1)*(2.3+(s%5)*.16),Math.random()*.15+1.1,zz-28],.15);
      if(sp[2]>.6){ctx.globalAlpha=.3;ctx.strokeStyle=col;ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(sp[0],sp[1]);ctx.lineTo(sp[0],sp[1]+10);ctx.stroke()}
    }
    var ry=Math.sin(t*.38)*.5+.42;
    var bob=Math.sin(t*2.6)*.028;
    V.forEach(function(v,i){});
    var sh=proj([0,0,0],ry);
    ctx.globalAlpha=.4;ctx.fillStyle='#000';ctx.beginPath();
    ctx.ellipse(sh[0],sh[1]+4,128,13,0,0,7);ctx.fill();ctx.globalAlpha=1;
    var save=V.map(function(v){return v[1]});
    V.forEach(function(v,i){v[1]+=bob});
    draw(ry,col,.2,true);
    draw(ry,col,1,false);
    V.forEach(function(v,i){v[1]=save[i]});
    head.forEach(function(h){
      var p=proj([h[0],h[1],0],ry);
      var g2=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],85);
      g2.addColorStop(0,col);g2.addColorStop(1,'transparent');
      ctx.globalAlpha=.22;ctx.fillStyle=g2;ctx.beginPath();ctx.arc(p[0],p[1],85,0,7);ctx.fill();
      ctx.globalAlpha=1;ctx.fillStyle='#e8fff0';ctx.beginPath();ctx.arc(p[0],p[1],2.6,0,7);ctx.fill();
    });
    tail.forEach(function(h){
      var p=proj([h[0],h[1],0],ry);
      ctx.fillStyle='#ff5555';ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(p[0],p[1],2.2,0,7);ctx.fill();ctx.globalAlpha=1;
    });
    wheels.forEach(function(w){
      var p=proj([w[0],.46,w[1]],ry);
      ctx.globalAlpha=.35;ctx.fillStyle=col;ctx.beginPath();ctx.arc(p[0],p[1],3,0,7);ctx.fill();ctx.globalAlpha=1;
    });
    var sp2=document.getElementById('hspd');
    if(sp2)sp2.textContent='SPD '+(242+Math.floor(Math.sin(t*.9)*11))+' km/h';
    requestAnimationFrame(loop);
  }
  loop();
})();
