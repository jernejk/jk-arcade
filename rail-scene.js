// The visible screen owns one animation loop. Static layers survive until a
// resize or change of route, and motion can be stopped independently of play.
(() => {
  'use strict';
  const {pen,ink,gold,lamp,white} = RailArt;
  const get = id=>document.getElementById(id);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const timeStep=1000/24;
  const surface=(canvas,ratio=Math.min(2,devicePixelRatio || 1))=>{
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h) return null;
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    const c=canvas.getContext('2d');
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    return {c,w,h,...pen(c)};
  };
  function portrait(canvas,i) {
    const c=canvas.getContext('2d'),p=pen(c),u=canvas.width/2;
    c.clearRect(0,0,u*2,u*2);
    p.dot(u,u,u-1,ink);p.dot(u,u,u*.94,Rail.islands[i].tint);p.dot(u,u,u*.85,'#2e4162');
    p.portrait(i,u,u*1.08,u*.03);
  }
  function stock(canvas,i) {
    const c=canvas.getContext('2d'),p=pen(c);
    c.clearRect(0,0,canvas.width,canvas.height);
    p.carriage(100,124,1.42,i,-1,4,0);
  }
  function atlas(p,info) {
    const {w,h,c,rect,oval,star,glow,line,dot,island} = p;
    const rnd=Rail.random(8148);
    rect(0,0,w,h,p.fade(0,h,'#33285d','#145079','#16788b','#12365b'));
    glow(w*.6,h*.36,h*.6,'#156b9154');
    for(let j=0;j<285;j++) {
      const X=rnd(w),Y=rnd(h);
      if (j%15===0) star(X,Y,rnd(6)+2,'#ffe1a080');
      else rect(X,Y,rnd(19)+3,1.4,j%4?'#8ce9f125':'#f2ffe964');
    }
    for(let j=0;j<20;j++) {
      const x=rnd(w), y=rnd(h);
      oval(x,y,10,3,'#fff5de21');oval(x-4,y-3,6,5,'#f0edff24');
    }
    const wide=w/h>1.42 && w>=590;
    const points=wide ? [[.14,.345],[.38,.345],[.62,.345],[.86,.345],[.749,.83],[.5,.83],[.249,.83]]
      : [[.25,.178],[.75,.178],[.5,.409],[.235,.634],[.765,.634],[.75,.864],[.25,.864]];
    const nodes=points.map(([x,y])=>[x*w,y*h]);
    const s=wide?Math.min(w/915,h/461):Math.min(w/462,h/908);
    const box=wide?.236:.42;
    const buttons=get('places').children;
    for(let j=1;j<nodes.length;j++) {
      const [x,y]=nodes[j-1],[a,b]=nodes[j];
      const open=info.visits[j-1] && info.visits[j];
      line(x,y,a,b,'#11204283',open?8:3);
      c.setLineDash(open?[3,3]:[5,6]);line(x,y,a,b,open?gold:'#92dbde',open?5:2);
      c.setLineDash([]);
      if (open) line(x,y,a,b,ink,2);
    }
    nodes.forEach(([x,y],i)=>{
      const button=buttons[i];
      const height=Math.max(48,s*150+23);
      button.style.cssText='width:'+box*100+'%;height:'+height+'px;left:'+x+'px;top:'+(y+25-height)+'px';
      glow(x,y,s*123,info.visits[i]?'#60ffd85a':'#9ee0fe28');
      island(i,x,y,s,info.season,info.visits[i],true);
      if(info.visits[i]===6) star(x+61*s,y-104*s,s*15,gold);
    });
    return nodes;
  }
  function traffic(p,nodes,t) {
    for(let j=1;j<nodes.length;j++) {
      const f=(t*.135+j*.77)%1;
      const [x,y]=nodes[j-1],[a,b]=nodes[j];
      const X=x+(a-x)*f,Y=y+(b-y)*f;
      p.glow(X,Y,14,'#ffbb5f99');p.dot(X,Y,2.2,lamp);
      if(j%2 && f>.26 && f<.74) {
        p.at(X,Y,Math.min(p.w/1650,.34),()=>p.engine(43,2,1,t,false),Math.atan2(b-y,a-x));
      }
    }
    for(let i=0;i<17;i++) {
      const X=((i*.384+t*.011)%1)*p.w,Y=(i*.2251%1)*p.h;
      p.star(X,Y,2.6+1.4*Math.sin(i+t*1.7),'#fff4bdad');
    }
  }

  const center=i=>[(i%6+.5)*100,(Math.floor(i/6)+.5)*100];
  // Track joins at tile edges. A quadratic bend shares a tangent with both
  // neighbours, so the sleepers turn and the little train follows the rails.
  function curve(i,prev,next) {
    const [x,y]=center(i);
    const edge=j=>center(j??i).map((n,k)=>(n+[x,y][k])/2);
    const [a,b]=edge(prev), [d,e]=edge(next);
    const sample=t=>{
      const u=1-t;
      return [u*u*a+2*u*t*x+t*t*d,u*u*b+2*u*t*y+t*t*e,
        Math.atan2(u*(y-b)+t*(e-y),u*(x-a)+t*(d-x))];
    };
    return {d:'M'+a+' '+b+'Q'+x+' '+y+' '+d+' '+e,sample};
  }
  function segment(p,track,fixed=false) {
    const {path,at,rect} = p;
    path(track.d,null,fixed?'#141936':'#351f36',34);
    for(let j=0;j<6;j++) {
      const [x,y,rot]=track.sample((j+.5)/6);
      at(x,y,1,()=>rect(-4,-20,8,40,fixed?'#8f98b0':'#b16043',2),rot);
    }
    path(track.d,null,fixed?'#dcfaff':'#ffe397',24);
    path(track.d,null,fixed?'#495572':'#594052',14);
  }
  function board(p,info) {
    const {c,w,h,rect,oval,line,path,dot,star,glow,at,parcel,engine,pine,house} = p;
    const {b,run,hint}=info,rail=run.path,head=rail.at(-1);
    const rnd=Rail.random(b.id+831);
    const island=Rail.islandOf(b.id),accent=Rail.islands[island].tint;
    const terrain=['#314b61','#275451','#2e536c','#4c506a','#474465','#563f58','#313b63'][island];
    c.save();c.scale(w/600,h/500);
    rect(0,0,600,500,p.fade(0,500,'#1b3558','#102341'));
    for(let i=0;i<30;i++) {
      const [x,y]=center(i),lit=!Rail.blocked(b,rail,i,run.car);
      const water=b.water.includes(i),built=rail.includes(i);
      const colour=water?'#19497c':built?'#226461':b.rocks.includes(i)?'#273c55':terrain;
      at(x,y,1,()=>{
        rect(-47,-46,94,94,'#0b1936',14);
        rect(-47,-48,94,91,hint===i?lamp:lit?'#81ffdf':head===i?gold:'#577389',14);
        rect(-47+(lit?4:2),-48+(lit?4:2),lit?86:90,lit?83:87,
          hint===i?'#8e5e39':lit?(water?'#237997':'#277573'):colour,12);
        if (lit) {
          for (const k of [-1,1]) for(const m of [-1,1]) dot(33*k,32*m,2.5,lamp);
          if (!built) {glow(0,0,37,'#60ffde55');dot(0,0,9,'#70d7c4');dot(0,-1,6,'#c6fff4');}
        }
        if (!water && !built && !lit) {
          for(let n=0;n<5;n++) {
            const X=rnd(67)-33,Y=rnd(57)-30;
            line(X-3,Y,X+3,Y,'#5a7985',2);dot(X+6,Y-2,1.2,accent);
          }
        }
        if (water && !built) {
          for(const Y of [-23,-13,19]) path('M-30 '+Y+'q7 6 15 0t15 0t15 0t15 0',null,'#77e5ff',3);
          rect(-20,-10,40,26,ink,8);p.type(String(Rail.cost(b,i,run.car)),0,4,23,white);
        }
        if(b.rocks.includes(i)) {
          oval(0,20,33,10,ink);
          path('M-32 19L-21 -9L-14 -6L0 -34L18 -8L26 -6L34 21Z','#72748b',ink,3);
          path('M0 -34L-5 -11L1 -14L12 21H34L26 -6L18 -8Z','#44506b');
          path('M-11 -13L0 -34L14 -13L3 -18L-3 -11L-6 -16Z','#d4e1e1');
          if(island===0) pine(-24,25,32,'#1a3446','#678e82');
          if(island===1) {
            rect(-23,8,4,17,ink);dot(-21,5,13,'#398662');dot(-24,0,9,'#87c868');
            dot(-26,3,3,gold);dot(-18,8,3,gold);
          }
          if(island===2) {
            path('M-32 12Q-13 23 -4 9Q-10 37 -32 12','#ffb3c2');
            dot(-17,11,7,'#c0f5f6');dot(-20,9,2,white);
          }
          if(island===3) {
            oval(-17,6,12,6,'#91afcb');dot(-22,4,7,'#e5e7ff');dot(-14,3,10,'#ccd2ed');oval(-16,10,18,5,white);
          }
          if(island===4) for(let n=0;n<5;n++) {
            const a=n*Math.PI*.4;
            dot(-17+9*Math.cos(a),12+9*Math.sin(a),5.8,accent);dot(-17,12,5,gold);
          }
          if(island===5) {
            line(-24,-4,-24,24,ink,4);rect(-33,-3,18,20,'#ed6556',5);
            rect(-29,0,10,14,gold,4);rect(-34,-5,20,4,ink,2);
          }
          if(island===6) {
            path('M-22 26L-35 6L-31 1L-23 7L-20 -10L-14 -14L-9 -9L-9 10L1 4L0 14L-12 26Z','#728ede',ink,2);
            path('M-22 12L-14 -12L-10 10L-17 23Z','#acfff1');star(-10,-8,7);
          }
        }
      });
      if (!built && b.fixed[i]) segment(p,curve(i,...b.fixed[i]),true);
      if (built && rail.length>1) {
        const j=rail.indexOf(i);
        segment(p,curve(i,rail[j-1],rail[j+1]));
      }
      if (i===b.start) {
        glow(x,y,47,'#ffcc6a44');
        if (departure) house(x,y+18,1.6,'#443152','#f39b62');
        else engine(x+33,y+21,.706,0,false);
      } else if (i===b.end) {
        at(x,y,1,()=>{
          glow(0,0,42,'#ffb25b59');
          line(0,22,0,-32,ink,7);line(0,22,0,-32,gold,3);
          path('M1 -31Q14 -41 33 -29L24 -19L34 -9Q16 -15 1 -8Z','#ff7956',white,2);
          house(-10,26,1.45,'#4d2751','#ff9a51');dot(0,-34,4,lamp);
        });
      } else if (b.stars.includes(i)) {
        at(x+(built?-23:0),y+(built?-24:0),built?.51:1,()=>{
          glow(0,0,44,'#ffb24487');
          path('M0 -29L9 -10L30 -8L15 7L19 28L0 17L-19 28L-15 7L-30 -8L-9 -10Z','#ffbd43','#ffeb9f',3);
          path('M0 -22L0 1L-22 -6L-7 -7Z',lamp);star(13,-20,6,white);
        });
      } else if(i===b.gift) {
        glow(x,y,42,'#ff8c5266');parcel(x+(built?-24:0),y+(built?-24:0),built?.88:1.63);
      } else if(i===b.key || i===b.lock) {
        at(x+(built?-22:0),y+(built?-24:0),built?.52:1,()=>{
          const open=rail.includes(b.key) || run.car===4;
          const violet=open?'#8df8cc':'#e0b2ff';
          if(i===b.key) {
            dot(-11,-12,16,violet);dot(-11,-12,7,'#452965');
            path('M0 -1L23 22L17 28M12 10L6 16',null,violet,8);
          } else {
            path(open?'M-12 -1V-14a12 12 0 0 1 24 -6':'M-12 -1V-14a12 12 0 0 1 24 0V-1',null,violet,7);
            rect(-21,-5,42,30,violet,5);dot(0,7,6,ink);rect(-3,7,6,12,ink);
          }
        });
      }
      if(i===head && i!==b.start && i!==b.end) {
        glow(x,y,32,'#fcd179a4');dot(x,y,17,ink);dot(x,y,13,lamp);dot(x,y,8,'#f67e53');
      }
      if (i===hint) {
        c.strokeStyle='#fff3b0';c.lineWidth=6;c.beginPath();c.roundRect(x-43,y-43,86,86,12);c.stroke();
        star(x+30,y-29,12);
      }
    }
    c.restore();
  }
  function crossing(p,run,fraction) {
    const n=run.path.length;
    p.c.save(); p.c.scale(p.w/600,p.h/500);
    for(let j=1;j>=0;j--) {
      const d=fraction*(n+.72)-j*.72;
      if(d<0) continue;
      const i=Math.min(Math.floor(d),n-1),r=run.path;
      const [x,y,a]=curve(r[i],r[i-1],r[i+1]).sample(Math.max(.04,Math.min(.965,d-i)));
      p.at(x,y,.59,()=>{
        if (j) p.carriage(0,23,.93,run.car,Rail.islandOf(run.id),4,d);
        else p.engine(41,21,1,d);
      },a);
    }
    p.c.restore();
  }
  const canvasFor={home:'night',world:'ocean',builder:'tiles',ride:'journey-art'};
  let screen,info,nodes,display,still,layer,frame=0,elapsed=0,last=0,paused=reduce.matches;
  let departure,whaleStart=null,flash,cardPainter;
  const observer=new ResizeObserver(fit);
  const coast=document.createElement('canvas');
  function fit() {
    if (!screen) return;
    display=surface(get(canvasFor[screen]));
    if (!display) return;
    const {w,h}=display;
    coast.width=display.c.canvas.width;coast.height=display.c.canvas.height;
    const c=coast.getContext('2d');
    c.setTransform(coast.width/w,0,0,coast.height/h,0,0);
    still={c,w,h,...pen(c)};
    if(screen==='world') nodes=atlas(still,info);
    else if(screen==='builder') board(still,info);
    else still.sky(w,h,info);
    paint();
  }
  function paint() {
    if (!display) return;
    const {w,h,c}=display,t=elapsed/1000;
    c.drawImage(coast,0,0,w,h);
    if(screen==='world') traffic(display,nodes,t);
    else if(screen==='builder') {
      if (departure) crossing(display,info.run,Math.min(1,(elapsed-departure.at)/departure.duration));
    } else {
      const riding=screen==='ride',phase=riding ? Math.min(1,(elapsed-info.began)/3200) : 0;
      display.life(w,h,info,t,phase);
      if (riding) display.whale(w*(.37+.17*phase),h*.392,Math.min(w/1020,h/676),t);
    }
    if (whaleStart!==null && flash) {
      const u=paused?.51:Math.min(1,(elapsed-whaleStart)/4600);
      flash.c.clearRect(0,0,flash.w,flash.h);
      const x=flash.w*(u*1.58-.29),y=flash.h*(.59-.36*Math.sin(Math.PI*u));
      flash.whale(x,y,Math.min(flash.w/565,flash.h/440),t);
      if (u>=1) hideWhale();
    }
    if (cardPainter) cardPainter(t);
  }
  function loop(now) {
    if (now-last>=timeStep || !last) {
      if (last) elapsed+=Math.min(now-last,120);
      last=now;
      if (departure && elapsed>=departure.at+departure.duration) {complete();return;}
      paint();
    }
    frame=requestAnimationFrame(loop);
  }
  function sync() {
    cancelAnimationFrame(frame);last=0;
    document.body.classList.toggle('still',paused);
    const motion=get('motion');
    motion.setAttribute('aria-label',motion.title=paused?'Play the scenery':'Pause the scenery');
    motion.innerHTML='<svg aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" stroke="none" d="'+
      (paused?'M3 1L15 8L3 15Z':'M2 1H6V15H2ZM10 1H14V15H10Z')+'"/></svg>';
    if (paused && departure) {complete();return;}
    paint();
    if(!paused && !document.hidden && (screen!=='builder' || departure || whaleStart!==null || cardPainter))
      frame=requestAnimationFrame(loop);
  }
  function show(id,data) {
    observer.disconnect();
    if (screen!==id) departure=null;
    screen=id;info=data;
    if (id==='ride') info.began=elapsed;
    observer.observe(get(canvasFor[id]));
    fit();sync();
  }
  function complete() {
    const fn=departure?.done;
    departure=null;fn?.();
  }
  function travel(done) {
    if (paused) {done();return;}
    departure={at:elapsed,duration:Math.min(2800,info.run.path.length*145),done};
    fit();sync();
  }
  function hideWhale() {
    whaleStart=null;get('comet').hidden=true;flash=null;
    if (screen==='builder' && !departure && !cardPainter) cancelAnimationFrame(frame);
  }
  function call() {
    clearTimeout(layer);
    get('comet').hidden=false;
    flash=surface(get('comet')); whaleStart=elapsed;
    layer=setTimeout(()=>{hideWhale();sync();},paused?1550:4950);
    sync();
  }
  let folded=innerWidth<580;
  addEventListener('resize',()=>{
    if (whaleStart!==null) flash=surface(get('comet'));
    if (!paused && folded && innerWidth>=620 && !document.querySelector('dialog[open]')) call();
    if (innerWidth<580) folded=true;
    else if (innerWidth>=620) folded=false;
  });
  get('motion').onclick=()=>{paused=!paused;sync();};
  reduce.addEventListener('change',e=>{paused=e.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  window.RailScene={show,portrait,stock,travel,complete,call,
    postcard(fn){cardPainter=fn;sync();},paused:()=>paused};
})();
