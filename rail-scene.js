// Paint the coast once, then animate the engine, sea and signal lights at 24 fps.
(() => {
  'use strict';
  const canvas = document.querySelector('#night'), button = document.querySelector('#motion');
  const coast = document.createElement('canvas'), out = canvas.getContext('2d'), backdrop = coast.getContext('2d');
  if (!out || !backdrop) { button.hidden = true; return; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2*Math.PI;
  let paused = reduce.matches, active = true, frame, last = 0, elapsed = 0, stamps = -1, day = 0;
  let w, h, scale, rail, unit, moonX, moonY, ctx, seed;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296);
  function rect(x,y,width,height,fill) {
    ctx.fillStyle = fill; ctx.fillRect(x,y,width,height);
  }
  function circle(x,y,r,color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x,y,r,0,tau); ctx.fill();
  }
  function path(data, color) {
    ctx.fillStyle = color; ctx.fill(new Path2D(data));
  }
  function light(x,y,r,color) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,'transparent');
    rect(x-r,y-r,2*r,2*r,g);
  }
  function pine(x,y,size,color) {
    ctx.save();ctx.translate(x,y);ctx.scale(size/30,size/30);
    path('M0 -30L-6 -15L-3 -16L-9 -8L-5 -10L-12 -1L-2 -2V3H2V-2L12 -1L5 -10L9 -8L3 -16L6 -15Z',color);
    ctx.restore();
  }
  function landscape() {
    ctx = backdrop;
    seed = 2910 + day;
    const sky = ctx.createLinearGradient(0,0,0,h*.85);
    ['#0d102c','#201b53','#524881','#c57692','#ffa669'].forEach((c,i)=>sky.addColorStop([0,.32,.56,.80,1][i],c));
    rect(0,0,w,h,sky);
    for(let i=0;i<185;i++){
      const x=rand()*w,y=rand()*h*.64,r=rand();
      circle(x,y,.3+r*.8,'rgba(255,242,202,'+(.17+.65*rand())+')');
      if(r>.93) {rect(x-3,y-.35,6,.7,'#fde1c897');rect(x-.35,y-3,.7,6,'#fde1c897');}
    }
    const moonSize = Math.min(w*.069,h*.092);
    moonX=w*.79; moonY=h*.49;
    light(moonX,moonY,moonSize*3.4,'#ffb5a09e');
    circle(moonX,moonY,moonSize,'#fff1bd');
    for(let i=0;i<22;i++){
      const x=rand()*w,y=h*(.46+rand()*.21);
      ctx.beginPath();ctx.ellipse(x,y,w*(.02+rand()*.22),rand()*h*.01,0,0,tau);
      ctx.fillStyle='#ffbc9d36';ctx.fill();
    }
    const water=h*.72;
    for (let layer=0;layer<3;layer++) {
      const tint=['#755286','#513c78','#292a5d'][layer];
      let y;
      ctx.fillStyle=tint;ctx.beginPath();ctx.moveTo(0,water+4);
      for(let i=0;i<=90;i++){
        const x=i/90, dip=Math.cos(8*x+layer*.35);
        y=h*(.55+layer*.062+dip*.052+.033*Math.sin(21*x+layer)+.025*rand());
        ctx.lineTo(x*w,y);
      }
      ctx.lineTo(w,water+4);ctx.closePath();ctx.fill();
    }
    const sea = ctx.createLinearGradient(0,water,0,h);
    sea.addColorStop(0,'#93598c');sea.addColorStop(.45,'#3b3872');sea.addColorStop(1,'#151432');
    rect(0,water,w,h-water,sea);
    for (let i=0;i<120;i++) {
      const x=rand()*w,y=water+rand()*(h-water);
      rect(x,y,1+rand()*22,.9,Math.abs(x-moonX)<w*.10?'#ffb99382':'#ba93d042');
    }
    for (let i=0;i<44;i++) {
      const x=rand()*w, y=water-(.02+.02*rand())*h, a=4+rand()*10;
      if(x>w*.55 && x<w*.89) continue;
      rect(x,y,a,water-y+1,'#25204c');
      ctx.beginPath();ctx.moveTo(x-2,y);ctx.lineTo(x+a/2,y-a*.58);ctx.lineTo(x+a+2,y);ctx.fill();
      rect(x+2,y+2,1.9,2.6,'#ffb875');
      if(rand()>.6)rect(x+2,water+2,2,rand()*9,'#ffbc7a88');
    }
    // Cast-iron viaduct.
    rail=h*.845;
    const span=Math.min(99,w*.19), bridge='#191834';
    rect(0,rail,w,6,bridge);
    for(let x=-span;x<w+span;x+=span) {
      ctx.fillStyle=bridge;ctx.beginPath();ctx.moveTo(x,rail);ctx.lineTo(x+span,rail);
      ctx.lineTo(x+span, h);ctx.lineTo(x+span*.91,h);
      ctx.bezierCurveTo(x+span*.91,rail-1,x+span*.09,rail-1,x+span*.09,h);
      ctx.lineTo(x,h);ctx.closePath();ctx.fill();
      rect(x,rail-3,span-2,2,'#ffd094');rect(x-3,rail+8,span*.18,3,'#463756');
    }
    for(let i=0;i<22;i++){
      const x=(i%2?1-rand()*.16:rand()*.1)*w;
      pine(x,h+4,rand()*h*.22+h*.1,'#13132e');
    }
    unit=Math.min(w/380,h/285,1.9);
  }
  function loco(t) {
    ctx.save();
    const advance = paused ? 0 : Math.sin(t*.3)*w*.025;
    ctx.translate(w*(.58+.042*stamps)+advance,rail-2);ctx.scale(unit,unit);
    const coal='#171933', brass='#ffd67b', petrol='#226269', mint='#66e9ca', rust='#df674a';
    const trainGold=stamps===4?'#fdb94f':petrol;
    // Headlight and steam.
    const beam=ctx.createLinearGradient(0,0,105,0);
    beam.addColorStop(0,'#ffe78e7d'); beam.addColorStop(1,'#ffe78e00');
    path('M-1 -29L113 -45L113 0L-1 -20Z',beam);
    for (let i=0;i<12;i++) {
      const p=(t*.36+i/12)%1;
      ctx.globalAlpha=(1-p)*.49;
      circle(-17-138*p,-53-29*Math.sin(p*1.9)-12*p,3+12*p,'#ffdccb');
    }
    ctx.globalAlpha=1;
    // Four warm windows on the observation carriage are the ticket punches.
    rect(-196,-45,107,37,coal);
    rect(-193,-42,101,28,'#a13951');rect(-192,-38,99,20,'#e06952');
    for(let i=0;i<4;i++) {
      const x=-189+i*25;
      rect(x,-36,18,16,coal);rect(x+1,-35,16,14,i<stamps?'#ffe38c':'#5c6184');
      rect(x+8,-35,2,14,'#502440');rect(x,-31,18,1,'#502440');
      if(i<stamps)light(x+9,-28,21,'#ffbb685a');
    }
    rect(-200,-46,115,4,brass);rect(-197,-48,109,3,coal);
    rect(-195,-15,110,2,brass);rect(-91,-12,28,4,coal);
    // Driver's cab, boiler, dome and funnel.
    rect(-79,-49,34,40,coal);rect(-76,-46,28,32,trainGold);
    rect(-72,-43,19,17,coal);rect(-70,-41,15,13,brass);rect(-64,-41,2,13,'#935558');
    rect(-83,-53,42,6,coal);rect(-81,-53,38,2,brass);
    circle(-35,-38,7,brass);rect(-42,-38,14,10,coal);
    path('M-22 -33V-46H-25V-52H-8V-46H-11V-33Z',coal);
    rect(-24,-51,15,3,brass);
    rect(-49,-36,46,25,coal);rect(-49,-33,41,17,trainGold);
    rect(-47,-32,39,3,mint);
    for(const x of [-46,-26,-11]) rect(x,-36,3,22,brass);
    rect(-80,-16,80,5,rust);rect(-77,-18,73,2,brass);
    circle(-3,-26,6,coal);circle(-3,-26,4,'#fff49a');light(0,-26,19,'#ffd96e');
    path('M-7 -12H1L9 -2H-5Z',rust);
    for(const x of [-181,-164,-119,-102,-68,-48,-28,-12]) {
      const r=x>=-68&&x<-12?10:7;
      circle(x,-r,r,coal);circle(x,-r,r-2,brass);circle(x,-r,r-3,coal);
      circle(x+Math.cos(t*4)*r*.46,-r+Math.sin(t*4)*r*.46,1.9,mint);
    }
    rect(-68+Math.cos(t*4)*4,-11+Math.sin(t*4)*4,40,2.3,'#ffc17e');
    ctx.restore();
  }
  function paint() {
    if(!w || stamps < 0) return;
    const t = elapsed/1000;
    ctx=out;ctx.drawImage(coast,0,0,w,h);
    for(let i=0;i<16;i++) {
      const x=moonX+Math.sin(i*2.32+t*.55)*w*.065;
      rect(x,h*(.73+i*.009),5+Math.sin(t*2+i)*4,1.3,'#ffe195b0');
    }
    if(stamps>=3) for(let j=0;j<(stamps===4?3:1);j++){
      const a=paused?.52:((t/3+j*.34)%1);
      ctx.globalAlpha=Math.sin(a*Math.PI);
      for(let i=0;i<18;i++){
        const angle=i*tau/18, r=Math.min(w,h)*.14*Math.sqrt(a)*(i%2?.64:1);
        const x=w*[.21,.66,.47][j]+Math.cos(angle)*r, y=h*[.47,.41,.55][j]+Math.sin(angle)*r+18*a*a;
        circle(x,y,1.7,['#ffdd83','#a3fff8','#ffb1cf'][j]);
      }
      ctx.globalAlpha=1;
    }
    loco(t);
  }
  function animate(now) {
    if (!last || now-last>=1000/24) {
      if(last) elapsed+=Math.min(now-last,100);
      last=now;
      paint();
    }
    frame=requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    const label=paused?'Play the scenery':'Pause the scenery';
    button.title=label;button.setAttribute('aria-label',label);
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 16 16"><path d="'+(paused?'M3 1L15 8L3 15Z':'M2 1H6V15H2ZM10 1H14V15H10Z')+'"/></svg>';
    paint();
    if(!paused && active && !document.hidden) frame=requestAnimationFrame(animate);
  }
  function fit() {
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w || !h) return;
    scale=Math.min(2,devicePixelRatio || 1);
    canvas.width=coast.width=Math.round(w*scale);canvas.height=coast.height=Math.round(h*scale);
    for(const c of [out,backdrop]) c.setTransform(scale,0,0,scale,0,0);
    landscape();paint();
  }
  button.onclick=()=>{paused=!paused;sync();};
  reduce.addEventListener('change',e=>{paused=e.matches;sync();});
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;sync();}).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  window.nightRail={journey(n,d){
    if(n===stamps && d===day) return;
    stamps=n;day=d;fit();
  }};
  fit();sync();
})();
