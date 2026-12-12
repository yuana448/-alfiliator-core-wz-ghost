(function(){
  var cv=document.createElement('canvas');cv.id='bgfx3';document.body.appendChild(cv);
  var ctx=cv.getContext('2d'),W=0,H=0,DPR=Math.min(devicePixelRatio||1,1.5);
  var N=[],T=0,MODE=1,RAF=0;
  function col(){return (getComputedStyle(document.body).getPropertyValue('--neon')||'#4ade80').trim()||'#4ade80'}
  function size(){
    W=innerWidth;H=innerHeight;
    cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);
    N=[];var n=Math.min(110,Math.floor(W*H/12000));
    for(var i=0;i<n;i++)N.push({
      x:Math.random()*W,y:Math.random()*H,
      vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,
      r:Math.random()*1.6+.5,a:Math.random()*6.28,
      s:Math.random()*.6+.4,l:Math.random()});
  }
  function links(max,c,al){
    for(var i=0;i<N.length;i++){
      var p=N[i];
      for(var j=i+1;j<N.length;j++){
        var q=N[j],dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);
        if(d<max){ctx.globalAlpha=al*(1-d/max);ctx.strokeStyle=c;ctx.lineWidth=.6;
          ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}
      }
    }
  }
  var GLY='01ABCDEF#$%&*+=<>/\\|';
  function frame(){
    var c=col(),m=.4+(window.MOTION||.7)*1.4;
    ctx.clearRect(0,0,W,H);
    T+=.01*m;
    if(MODE===1){
      N.forEach(function(p){p.x+=p.vx*m;p.y+=p.vy*m;
        if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1});
      links(110,c,.22);
      N.forEach(function(p){ctx.globalAlpha=.55;ctx.fillStyle=c;
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()});
    }else if(MODE===2){
      ctx.font='12px ui-monospace,monospace';ctx.fillStyle=c;
      N.forEach(function(p){
        p.y+=p.s*m*4;if(p.y>H){p.y=-14;p.x=Math.random()*W}
        ctx.globalAlpha=.35;
        ctx.fillText(GLY[Math.floor(p.l*GLY.length)],p.x,p.y);
        ctx.globalAlpha=.12;ctx.fillText(GLY[Math.floor(p.l*GLY.length)],p.x,p.y-13);
      });
    }else if(MODE===3){
      var cx=W/2,cy=H/2;
      N.forEach(function(p,i){
        p.a+=.004*m;
        var R=60+(i%9)*Math.min(W,H)*.045;
        p.x=cx+Math.cos(p.a+i)*R;p.y=cy+Math.sin(p.a+i)*R*.72;
      });
      ctx.globalAlpha=.10;ctx.strokeStyle=c;
      for(var k=0;k<9;k++){ctx.beginPath();ctx.arc(cx,cy,60+k*Math.min(W,H)*.045,0,7);ctx.stroke()}
      links(90,c,.2);
      N.forEach(function(p){ctx.globalAlpha=.5;ctx.fillStyle=c;
        ctx.beginPath();ctx.arc(p.x,p.y,1.4,0,7);ctx.fill()});
    }else if(MODE===4){
      var s2=42;
      for(var x=0;x<W+s2;x+=s2)for(var y=0;y<H+s2;y+=s2){
        var o=Math.sin((x+y)*.01+T*2)*7;
        ctx.globalAlpha=.18;ctx.strokeStyle=c;
        ctx.beginPath();ctx.arc(x+o,y+o,3.2,0,7);ctx.stroke();
      }
    }else if(MODE===5){
      var step=54,amp=26;
      ctx.globalAlpha=.2;ctx.strokeStyle=c;
      for(var gy=0;gy<H+step;gy+=step){
        ctx.beginPath();
        for(var gx=0;gx<=W;gx+=14){
          var yy=gy+Math.sin(gx*.012+T*2)*amp;
          gx===0?ctx.moveTo(gx,yy):ctx.lineTo(gx,yy);
        }
        ctx.stroke();
      }
      for(var gx2=0;gx2<=W;gx2+=step){
        ctx.beginPath();
        for(var gy2=0;gy2<=H;gy2+=14){
          var xx=gx2+Math.cos(gy2*.012+T*2)*amp*.6;
          gy2===0?ctx.moveTo(xx,gy2):ctx.lineTo(xx,gy2);
        }
        ctx.stroke();
      }
    }else if(MODE===6){
      N.forEach(function(p,i){
        var q=N[(i+7)%N.length];
        ctx.globalAlpha=.12;ctx.strokeStyle=c;ctx.lineWidth=.6;
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
        var t=(T*.4+i*.1)%1;
        var px=p.x+(q.x-p.x)*t,py=p.y+(q.y-p.y)*t;
        ctx.globalAlpha=.75;ctx.fillStyle=c;
        ctx.beginPath();ctx.arc(px,py,2,0,7);ctx.fill();
      });
    }else if(MODE===7){
      var rx=W/2,ry=H/2,an=T*.9;
      var g2=ctx.createConicGradient?ctx.createConicGradient(an,rx,ry):null;
      if(g2){g2.addColorStop(0,c+'55');g2.addColorStop(.12,'transparent');g2.addColorStop(1,'transparent');
        ctx.fillStyle=g2;ctx.fillRect(0,0,W,H)}
      N.forEach(function(p){
        var d=Math.hypot(p.x-rx,p.y-ry);
        var da=Math.atan2(p.y-ry,p.x-rx);
        var diff=Math.abs(((da-an+6.28)%6.28));
        ctx.globalAlpha=diff<.6?.85:.18;ctx.fillStyle=c;
        ctx.beginPath();ctx.arc(p.x,p.y,1.6,0,7);ctx.fill();
      });
    }else if(MODE===8){
      ctx.globalAlpha=.28;ctx.strokeStyle=c;ctx.lineWidth=1;
      N.slice(0,26).forEach(function(p,i){
        var len=40+((i*13)%70);
        var a=Math.sin(T*.6+i)*1.2+(i%4)*1.57;
        ctx.beginPath();ctx.moveTo(p.x,p.y);
        ctx.lineTo(p.x+Math.cos(a)*len,p.y+Math.sin(a)*len);
        ctx.lineTo(p.x+Math.cos(a+.6)*len*.6,p.y+Math.sin(a+.6)*len*.6);
        ctx.stroke();
      });
    }else if(MODE===9){
      N.forEach(function(p,i){
        var ph=(T*.5+i*.13)%1;
        ctx.globalAlpha=.3*(1-ph);ctx.strokeStyle=c;ctx.lineWidth=1;
        ctx.beginPath();ctx.arc(p.x,p.y,ph*90,0,7);ctx.stroke();
      });
      N.forEach(function(p){ctx.globalAlpha=.5;ctx.fillStyle=c;
        ctx.beginPath();ctx.arc(p.x,p.y,1.3,0,7);ctx.fill()});
    }else{
      N.forEach(function(p){p.a+=.006*m;p.x+=Math.cos(p.a)*.3;p.y+=Math.sin(p.a)*.3;
        if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0});
      links(150,c,.14);
      N.forEach(function(p){ctx.globalAlpha=.35;ctx.fillStyle=c;
        ctx.beginPath();ctx.arc(p.x,p.y,2.4,0,7);ctx.fill()});
    }
    ctx.globalAlpha=1;
    if(window.CFG&&CFG.anim)RAF=requestAnimationFrame(frame);
    else RAF=0;
  }
  window.setFx=function(n){
    MODE=+n||1;
    if(!RAF&&(!window.CFG||CFG.anim))frame();
  };
  size();addEventListener('resize',size);
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){cancelAnimationFrame(RAF);RAF=0}
    else if(!RAF&&(!window.CFG||CFG.anim))frame();
  });
  setFx((window.CFG&&CFG.fx)||1);
})();
