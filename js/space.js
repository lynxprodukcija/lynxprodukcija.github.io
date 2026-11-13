/* Svemirska pozadina: zvezde i čestice (canvas). Broj čestica i brzina su u funkcijama cnt(), make() i tick(). */
(function(){
  var cv=document.getElementById("sky");if(!cv)return;
  var x=cv.getContext("2d"),mq=matchMedia("(prefers-reduced-motion: reduce)"),W=0,H=0,P=[],raf=0,last=0,t=0,sp={};
  function spr(c){var k=document.createElement("canvas");k.width=k.height=64;var g=k.getContext("2d"),r=g.createRadialGradient(32,32,0,32,32,32);
    r.addColorStop(0,"rgba("+c+",1)");r.addColorStop(.22,"rgba("+c+",.35)");r.addColorStop(1,"rgba("+c+",0)");g.fillStyle=r;g.fillRect(0,0,64,64);return k}
  sp.w=spr("200,215,255");sp.o=spr("255,160,70");
  var cols=["255,255,255","255,255,255","205,220,255","255,225,190"];
  function make(){
    var n=cnt();P=[];
    for(var i=0;i<n;i++){var z=Math.pow(Math.random(),1.6)*.85+.15,a=Math.random()*6.283,v=(2+9*z)*(.5+Math.random());
      P.push({x:Math.random()*W,y:Math.random()*H,z:z,r:.35+z*1.15,vx:Math.cos(a)*v,vy:Math.sin(a)*v,ph:Math.random()*6.283,ts:.4+Math.random()*1.1,
        c:cols[i%4],g:Math.random()<.07?(Math.random()<.5?"w":"o"):0})}
  }
  function cnt(){return Math.max(60,Math.min(W<700?70:150,Math.round(W*H/9000)))}
  function size(){
    var w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1.5);
    if(!w||!h||(w===W&&h===H&&P.length))return;
    var ow=W,oh=H;W=w;H=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d);x.setTransform(d,0,0,d,0,0);
    var n=cnt();
    if(!P.length||Math.abs(n-P.length)>P.length*.25)make();
    else{var sx=W/ow,sy=H/oh;for(var i=0;i<P.length;i++){P[i].x*=sx;P[i].y*=sy}}
    if(mq.matches)draw();
  }
  function draw(){
    x.clearRect(0,0,W,H);
    for(var i=0;i<P.length;i++){var p=P[i],tw=.72+.28*Math.sin(t*p.ts+p.ph),al=(.3+.55*p.z)*tw;
      if(p.g){x.globalAlpha=Math.min(1,al*1.1);var s=p.r*13;x.drawImage(sp[p.g],p.x-s/2,p.y-s/2,s,s)}
      x.globalAlpha=al;x.fillStyle="rgb("+p.c+")";x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill()}
    x.globalAlpha=1;
  }
  function tick(ts){
    raf=requestAnimationFrame(tick);
    if(ts-last<33)return;var dt=Math.min((ts-last)/1000,.1);last=ts;t+=dt;
    for(var i=0;i<P.length;i++){var p=P[i];p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.x<-5)p.x=W+5;else if(p.x>W+5)p.x=-5;if(p.y<-5)p.y=H+5;else if(p.y>H+5)p.y=-5}
    draw();
  }
  function go(){if(!raf&&!mq.matches&&!document.hidden){last=performance.now();raf=requestAnimationFrame(tick)}}
  function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}
  var rt;function sched(){clearTimeout(rt);rt=setTimeout(size,120)}
  addEventListener("resize",sched);addEventListener("orientationchange",sched);
  if(window.ResizeObserver)new ResizeObserver(sched).observe(document.documentElement);
  document.addEventListener("visibilitychange",function(){document.hidden?stop():go()});
  size();go();
})();
