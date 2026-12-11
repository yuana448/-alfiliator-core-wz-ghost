(function(){
  var cv=document.getElementById('net');if(!cv)return;
  var ctx=cv.getContext('2d'),P=[],W=0,H=0,DPR=Math.min(devicePixelRatio||1,2);
  function size(){
    var r=cv.parentElement.getBoundingClientRect();
    W=r.width;H=r.height;
    cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);
    P=[];
    var n=Math.min(150,Math.floor(W*H/5000));
    for(var i=0;i<n;i++)P.push({
      x:Math.random()*W,y:Math.random()*H,
      vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,
      r:Math.random()*1.5+.6,z:Math.random()*.6+.4});
  }
  function loop(){
    ctx.clearRect(0,0,W,H);
    if(!CFG.anim||!CFG.net){requestAnimationFrame(loop);return}
    var col=(getComputedStyle(document.body).getPropertyValue('--neon')||'#4ade80').trim()||'#4ade80';
    var m=.35+MOTION*1.1;
    for(var i=0;i<P.length;i++){
      var p=P[i];p.x+=p.vx*m;p.y+=p.vy*m;
      if(p.x<-10)p.x=W+10;if(p.x>W+10)p.x=-10;
      if(p.y<-10)p.y=H+10;if(p.y>H+10)p.y=-10;
    }
    for(var i2=0;i2<P.length;i2++){
      var a=P[i2];
      for(var j=i2+1;j<P.length;j++){
        var b=P[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
        if(d2<6724){
          var d=Math.sqrt(d2),al=.38*(1-d/82)*(a.z*.5+.5);
          ctx.strokeStyle=col;ctx.globalAlpha=al;ctx.lineWidth=.55;
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        }
      }
    }
    for(var k=0;k<P.length;k++){
      var q=P[k];
      ctx.globalAlpha=.45*q.z;ctx.fillStyle=col;
      ctx.beginPath();ctx.arc(q.x,q.y,q.r*.55,0,7);ctx.fill();
      ctx.globalAlpha=.14*q.z;
      ctx.beginPath();ctx.arc(q.x,q.y,q.r*2.4,0,7);ctx.fill();
    }
    ctx.globalAlpha=1;
    requestAnimationFrame(loop);
  }
  size();loop();
  addEventListener('resize',size);
})();
