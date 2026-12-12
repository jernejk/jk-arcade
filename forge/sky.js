/* Painted with paths. The landscape is cached, the air and inhabitants move. */
'use strict';
function makeSky(canvas,board) {
  const themes={
    dusk:   ['#111f52','#324e91','#b36e98','#ffab80','#ffd185','#7a6090','#394379','#202c57','#0d1837','#ffca82','#89f6d5'],
    lagoon: ['#092046','#14486b','#288b9d','#6bd4c5','#ffe6a8','#328593','#186082','#163561','#081832','#ffdc96','#8effe4'],
    aurora: ['#160f43','#443681','#9069c7','#de8fbb','#ffcca7','#745aab','#472f7c','#292358','#11112d','#ffc8eb','#8afbea'],
    ember:  ['#261032','#69264d','#c45352','#fc8f53','#ffda78','#9e435d','#682b59','#391a41','#1f1130','#ffdf85','#a0f5da']
  };
  const bg=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{alpha:false});
  const pi=Math.PI, tau=pi*2;
  const {cos,sin}=Math;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  let c=ctx,w,h,dpr,theme,field,focus,map,s,hint=0,t=0,last=0,flight,win=0,active=0;
  let jump=0,raf=0,dirty=true;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const freeze=()=>motion.matches || document.hidden || performance.now()-active>90000;
  function random(seed) {
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  }
  function path(points,fill,stroke,width=1,closed=true) {
    c.beginPath(); c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(closed)c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  const line=(pts,color,width)=>path(pts,null,color,width,false);
  function oval(x,y,rx,ry,fill,angle=0,stroke,width=1) {
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function rect(x,y,width,height,color) {
    c.fillStyle=color;c.fillRect(x,y,width,height);
  }
  function stops(g,colors) {
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  const vertical=(top,bottom,...colors)=>stops(c.createLinearGradient(0,top,0,bottom),colors);
  function glow(x,y,r,color) {
    const g=stops(c.createRadialGradient(x,y,0,x,y,r),[color+'aa',color+'36',color+'00']);
    rect(x-r,y-r,2*r,2*r,g);
  }
  function star(x,y,size,color) {
    path([x,y-size,x+size*.2,y-size*.2,x+size*.77,y,x+size*.2,y+size*.2,
      x,y+size,x-size*.2,y+size*.2,x-size*.77,y,x-size*.2,y-size*.2],color);
  }
  function tree(x,y,r,color) {
    rect(x-r*.04,y-r*.58,r*.08,r*.67,color);
    for(let k=0;k<3;k++){
      const b=r*(.16+.07*k);
      path([x-b,y-r*(.46-.18*k),x,y-r*(1-.23*k),x+b,y-r*(.46-.18*k)],color);
    }
  }
  function cloud(x,y,r,colour,lit,seed) {
    const rand=random(seed);
    c.save(); c.translate(x,y); c.scale(r,r*.82);
    for(let layer=0;layer<2;layer++){
      c.save(); c.translate(0,layer*.026);c.beginPath();c.moveTo(-1,0);
      const height=.89+rand()*.09;
      c.bezierCurveTo(-.88,0,-.89,-.083,-.73,-.055);
      c.bezierCurveTo(-.69,-.142,-.58,-.166,-.52,-.13);
      c.bezierCurveTo(-.46,-.27,-.37,-.27,-.3,-.23);
      c.bezierCurveTo(-.24,-.53*height,.025,-.5*height,.07,-.203);
      c.bezierCurveTo(.13,-.26,.28,-.21,.28,-.13);
      c.bezierCurveTo(.365,-.162,.45,-.112,.47,-.065);
      c.bezierCurveTo(.64,-.046,.69,0,.89,.016);
      c.quadraticCurveTo(.38,.057,-1,0); c.closePath();
      c.fillStyle=layer ? colour : lit;c.fill(); c.restore();
    }
    oval(.35,.12,.30,.008,lit);oval(-.28,.08,.21,.011,colour);c.restore();
  }
  function horizon(){
    const rand=random(19), a=theme;
    rect(0,0,w,h,stops(c.createLinearGradient(0,0,0,h),
      [a[0],a[1],a[2],a[3],a[4],a[6],a[8]]));
    const cx=field.x+field.w*.69, cy=field.y+field.h*.28;
    const r=Math.min(h*.20,field.w*.155), v=Math.min(h,w);
    glow(cx,cy,r*2.6,a[3]);
    for(let i=0;i<350;i++){
      const x=rand()*w,y=rand()*h*.58;
      oval(x,y,.5+rand()*.9,.5+rand()*.9,i%3 ? '#ffeec399' : '#fffcecbd');
      if (i%15===0) star(x,y,v*(.004+rand()*.004),'#fffce2');
    }
    c.save();c.translate(cx,cy);
    oval(0,0,r*1.65,r*.29,null,-.26,'#ffdfac8a',v*.0018);
    oval(0,0,r*1.82,r*.34,null,-.26,'#fff6ce55',v*.00095);
    oval(0,0,r,r,vertical(-r,r,'#fff5cd',a[4],a[3]));
    c.save();c.clip();
    for(let i=0;i<18;i++){
      const py=rand()*r*2-r;
      oval((rand()*2-1)*r,py,r*(.14+rand()*.7),r*rand()*.021,'#fff9c738',-.07);
    }
    c.restore();
    c.rotate(-.26);c.beginPath();c.ellipse(0,0,r*1.65,r*.29,0,0,pi);
    c.lineWidth=v*.008;c.strokeStyle='#ffebbfad';c.stroke();
    c.beginPath();c.ellipse(0,0,r*1.82,r*.34,0,0,pi);
    c.lineWidth=v*.001;c.strokeStyle='#fff9ded0';c.stroke();
    oval(-1.4*r,.155*r,r*.065,r*.065,'#fff8da');c.restore();
    for(let i=0;i<8;i++) {
      const x=rand()*w, y=h*(.28+rand()*.39);
      cloud(x,y,v*(.065+rand()*.22),'#ffe7cc35','#ffe8c665',76+i);
    }
    // Nearer ridges frame the playfield. The tiny homes and observatory lights
    // are part of the drawing, never clickable targets.
    for(let z=0;z<4;z++) {
      const colour=a[5+z],base=h*(.60+.105*z),step=v*(.068+.014*z);
      const pts=[-20,h+10,-20,base];
      for(let x=-step;x<w+2*step;x+=step){
        const offset=Math.min(1,Math.abs((x-focus)/w)*2.1);
        const y=base-v*(rand()*.10+offset**2*.19)+sin(x/v*11+z)*v*.048;
        pts.push(x,y);
        if(z>0)for(let j=0;j<6;j++){
          const size=v*(.018+rand()*.039)*z*.85;
          tree(x+(rand()-.5)*step*.66,y+size*.27,size,colour);
        }
        if (z===1 && rand()>.4) {
          const ht=v*(.036+.09*rand());
          rect(x-ht*.13,y-ht,ht*.26,ht*1.1,colour);
          path([x-ht*.2,y-ht,x,y-ht*1.39,x+ht*.2,y-ht],colour);
          rect(x-ht*.044,y-ht*.89,ht*.087,ht*.09,a[9]);
          glow(x,y-ht*.84,ht*.24,a[9]);
        }
      }
      pts.push(w+step,h+10);path(pts,vertical(base-.2*v,base+.26*v,colour,a[Math.min(8,6+z)]));
      if(z<2) {
        for(let i=0;i<6;i++){
          const x=rand()*w,y=base+rand()*h*.045;
          cloud(x,y,v*(.08+rand()*.17),a[4]+'5a',a[4]+'9a',i+20*z);
        }
      }
    }
    const dusk=vertical(0,h,'#07132c9c','#0b183400','#0b163400','#050e264d','#06102dd9');
    rect(0,0,w,h,dusk);
    // Distant wind paths.
    c.save();c.translate(cx,cy);c.rotate(-.23);c.lineWidth=1;c.strokeStyle='#fff5df40';
    for (let k=0;k<3;k++) {
      c.beginPath();c.ellipse(0,0,r*(3.2+k*.15),r*(1.07+k*.06),0,.21,2.87);c.stroke();
    }
    c.restore();
  }
  function air(){
    const rand=random(555),v=Math.min(w,h);
    for(let i=0;i<71;i++) {
      const x=(rand()*w+t*(i%4+1)*1.7)%w, y=rand()*h*.92+sin(t+i*3)*5;
      const size=(.1+.9*Math.abs(sin(t*.76+i*41)))*v*.007;
      if(i%6)oval(x,y,size*.35,size*.35,'#ffeed2b5');
      else star(x,y,size*1.1,'#fff8dbd0');
    }
    for(let i=0;i<7;i++){
      const x=(w*(.4+i*.28)+t*v*.021)%(w+v*.08)-v*.04;
      const y=h*(.23+.026*(i%4))+.05*v*sin(i+t*.2);
      c.save();c.translate(x,y);
      const s=v*(.006+rand()*.009);
      c.scale(s,s);const wing=sin(t*3+i)*.25-.35;
      path([-1,wing,0,-.12,1,wing,0,.21],'#273259cd');c.restore();
    }
    const phase=(t*.155+.16)%1;
    if(phase<.3) {
      const x=field.x+field.w*(.98-phase*1.6), y=field.y+field.h*(phase*.75-.018);
      c.save();c.globalAlpha=sin(pi*phase/.3)*.9;
      path([x,y,x+v*.15,y-v*.059,x+2,y+2],'#fff3c395');
      star(x,y,v*.008,'#fffdeb');c.restore();
    }
  }
  function island(p,id,unit) {
    c.save(); c.translate(p.x,p.y);
    const a=theme,rand=random(id+9), size=unit*(id===map.n?1.11:1);
    c.scale(size,size);
    const night='#0a1734';
    const end=id===map.n;
    const ready=s.lit===map.target;
    const lit=Forge.has(s.lit,id);
    const next=Forge.options(map,s).includes(id);
    const top=end ? ready ? a[10] : '#faead4' : lit ? a[10] : next ? '#ffdc93' : '#f1b788';
    // A ribbon of water below the basalt.
    if (id%3!==1){
      const x=.19*(id%2 ? 1 : -1), length=.69+rand()*.37;
      path([x-.09,.17,x+.09,.17,x+.035,length,x-.06,length],
        vertical(.16,length,'#92fcf9bc','#61c9f780','#5fdbfa00'));
      for (let i=0;i<4;i++){
        const y=.27+((i*1.16+t*.59)%.65);
        line([x+i*.026-.045,y,x+i*.026-.045,y+.082],'#a1f8ff93',.014);
      }
    }
    for(let k=0;k<3;k++) {
      const x=(rand()-.5)*1.24,y=.39+rand()*.18+.037*sin(t*1.3+k+id);
      path([x-.052,y,x+.041,y-.03,x+.015,y+.081],a[7]);
    }
    path([-.69,.07,-.43,.38,-.22,.44,-.08,.68,.13,.47,.34,.41,.56,.29,.69,.04],night);
    path([-.66,.08,-.43,.38,-.33,.38,-.4,.17],a[6]);
    path([-.4,.15,-.21,.45,-.09,.67,-.05,.24],a[7]);
    path([.06,.23,.12,.49,.33,.41,.3,.17],'#235265');
    path([.35,.16,.34,.41,.56,.29,.68,.08],'#122e49');
    path([-.66,.04,-.46,.20,-.24,.16,-.08,.24,.29,.19,.52,.21,.68,.08,.67,-.03],a[7]);
    oval(0,.04,.69,.192,night);
    oval(0,0,.68,.181,top);
    oval(0,-.026,.64,.141,lit||end&&ready ? '#248f88' : '#2f5261');
    oval(-.04,-.025,.53,.107,lit||end&&ready ? '#5bd4b5' : '#76bab1');
    for(const sign of [-1,1]) {
      c.save();c.scale(sign,1);
      tree(.48,-.01,.19+rand()*.31,'#102948');
      tree(.36,-.048,.14+rand()*.21,'#155269');
      for(let j=0;j<4;j++){
        const x=.31+rand()*.26,y=-rand()*.13;
        oval(x,y,.033,.072,j%2 ? '#65d0b0' : '#1b807f',rand());
        oval(x,y-.064,.024,.024,j%2 ? '#ffcb89' : '#ff8873');
      }
      c.restore();
    }
    if (next||hint===id) {
      oval(0,0,.71,.195,null,0,hint===id ? '#ffffff' : '#fff8cd',.034);
      oval(0,0,.85+.046*sin(t*3),.28+.03*sin(t*3),null,0,hint===id?'#abffef':'#fff8c59e',.022);
    }
    oval(0,.005,.26,.065,'#0a244a99');
    if (end) {
      c.save();c.translate(0,-.01);
      const ink=ready ? '#95ffe5' : '#fce6ad';
      if(ready)glow(0,-.41,.93,a[10]);
      c.beginPath();c.moveTo(-.34,0);c.lineTo(-.34,-.5);c.arc(0,-.5,.34,pi,tau);c.lineTo(.34,0);
      c.fillStyle=vertical(-.8,0,ready ? '#fffcdf' : '#445275',ready ? '#82ffec':'#162c55');
      c.fill();c.strokeStyle=night;c.lineWidth=.155;c.stroke();
      c.lineWidth=.069;c.strokeStyle=ink;c.stroke();
      for(const x of [-.34,.34]) {
        rect(x-.084,-.14,.168,.16,ink);rect(x-.093,-.51,.186,.09,ink);
      }
      star(0,-.87,.175,ink);star(0,-.43,.19,ready?'#14796c':ink);c.restore();
    }
    else if(Forge.has(map.target,id) && id!==s.at) {
      c.save();c.translate(0,-.35+.032*sin(2.35*t+id));c.rotate(.08*sin(2*t+id));
      const bright=lit?'#8affd8':'#ffcf55';
      glow(0,-.03,.58,bright);
      oval(0,-.24,.068,.078,bright,0,night,.04);
      oval(0,.2,.087,.095,bright,0,night,.038);
      c.beginPath();c.moveTo(-.262,.156);c.lineTo(-.18,.04);
      c.bezierCurveTo(-.196,-.335,.196,-.335,.18,.04);c.lineTo(.262,.156);c.closePath();
      c.fillStyle=lit?'#6df9cf':'#ffbd39';c.fill();c.lineWidth=.051;c.strokeStyle=night;c.stroke();
      oval(-.091,-.072,.037,.08,'#fff5ba',.2);line([-.22,.092,.22,.092],lit?'#2cae9d':'#ec7723',.038);
      if(lit)line([-.09,-.012,-.005,.059,.12,-.113],night,.055);
      star(.19,-.24,.086,'#fff7d3');c.restore();
    }
    if(Forge.has(map.hold,id)){
      oval(-.47,.19,.158,.158,'#182648',0,'#ffd4b6',.023);
      rect(-.531,.12,.04,.14,'#ffe0bd');rect(-.451,.12,.04,.14,'#ffe0bd');
    }
    c.restore();
  }
  function animal(p,unit,facing=1,lean=0) {
    const kind=map.game.hero, dark='#111b39',cream='#fff2d2',blue='#77f1d5';
    c.save();c.translate(p.x,p.y-unit*(.485+sin(t*3)*.036));c.rotate(lean);
    c.scale(unit*facing,unit);
    const flap=sin(t*7.6)*.17;
    c.lineWidth=.046;
    glow(0,-.09,.86,'#ffe998');
    // Split silk scarf with a travelling wave.
    for(let j=0;j<2;j++){
      const ribbon=[];
      for(let k=0;k<11;k++)ribbon.push(-.73+.061*k,.19+j*.11+.063*sin(-t*5+k*.51+j)-k*.008);
      line(ribbon,j?'#be3651':'#ff593d',j?.088:.105);
    }
    if(kind==='moth'){
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        oval(.364,.089,.268,.156,'#dd6357',.73+flap,dark,.038);
        oval(.416,-.122,.345,.19,'#ffab47',-.79-flap,dark,.045);
        oval(.45,-.18,.19,.087,'#ffebaa',-.79-flap);
        oval(.54,-.26,.07,.065,'#d96346');
        line([.098,-.255,.177,-.478,.246,-.541],dark,.038);
        oval(.247,-.541,.058,.058,'#fff1b3',0,dark,.025);c.restore();
      }
    }
    if(kind==='ray'){
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        path([.15,-.28,.46,-.09,.78,-.17+flap,.63,.137,.24,.22],blue,dark,.041);
        oval(.41,.026,.087,.041,'#ddfff5',.27);c.restore();
      }
    }
    if(kind==='fox'){
      oval(-.46,.11,.37,.17,'#ff9648',.75+flap,dark,.04);
      oval(-.688,-.09,.123,.107,cream,.75+flap);
      for (const d of [-1,1]){
        c.save();c.scale(d,1);
        path([.05,-.22,.309,-.593,.369,-.105],'#fa8a39',dark,.044);
        path([.167,-.245,.284,-.449,.307,-.181],'#7b3440');c.restore();
      }
    }
    if(kind==='frog')for(const d of [-1,1])oval(.188*d,-.303,.157,.164,'#a4f580',0,dark,.044);
    const skin={fox:'#fd944b',moth:cream,ray:'#76e8db',frog:'#a4f580'}[kind];
    oval(0,.156,.21,.24,skin,0,dark,.041);oval(.052,.178,.13,.158,cream);
    for(const d of [-1,1])oval(d*.17,.32,.097,.069,skin,.2*d,dark,.03);
    oval(-.02,.094,.302,.095,'#f4464f',0,dark,.038);
    oval(0,-.12,.364,.293,skin,0,dark,.045);
    if(kind!=='moth')oval(.032,-.022,.284,.152,cream);
    for (const d of [-1,1]){
      const x=d*.143+.036;
      const blink=(t%4.25)>4.13;
      oval(x,-.127,.051,blink?.012:.082,dark);
      if(!blink)oval(x+.011,-.159,.017,.023,'white');
      oval(x+d*.054,-.031,.055,.026,'#ff9686');
    }
    line([-.002,-.052,.041,-.019,.087,-.055],dark,.024);
    if(kind==='moth'){
      // A tiny brass pilot cap.
      oval(-.07,-.394,.185,.078,'#f48947',-.12,dark,.031);
      oval(-.066,-.453,.096,.069,'#ffce5e',-.16,dark,.03);
    }
    c.restore();
  }
  function link(e,p,q,u) {
    const open=Forge.open(e,s), dead=!!(s.burnt&e.burn);
    const now=open && (s.at===e.a||s.at===e.b);
    const guiding=now&&hint===Forge.other(e,s.at);
    c.save();
    const dx=q.x-p.x,dy=q.y-p.y;
    c.translate(p.x,p.y);c.rotate(Math.atan2(dy,dx));
    const len=Math.hypot(dx,dy), mid=len*.5;
    if(!open)c.setLineDash([u*.13,u*.095]);
    line([0,0,len,0],dead?'#12214575':'#0b193cc7',Math.max(4,u*.092));
    if(!dead)line([0,0,len,0],guiding?'#93ffdf':now?'#fff9cb':open?'#ffebbabe':'#b9cede99',
      Math.max(1.5,u*(now?.053:.032)));
    c.setLineDash([]);
    if(now) {
      const k=(t*.57)%1;
      const x=(s.at===e.a?k:1-k)*len;
      star(x,0,u*.096,'#ffffff');
    }
    if(e.gate){
      c.translate(mid,0);
      const r=Math.max(10,u*.201);
      c.scale(r,r);
      if(e.gate!=='>')c.rotate(-Math.atan2(dy,dx));
      const colour=dead?'#aeadbf':e.gate==='-'?'#dbe0ff':e.gate==='!'?'#ffb59e':'#ffe59a';
      oval(0,0,1,1,'#101c3a',0,open?colour:'#536688',.11);
      if(e.gate==='>')path([-.39,-.574,.64,0,-.39,.574],colour);
      else if(e.gate==='+'){
        for(let j=0;j<8;j++){line([.53,0,.713,0],colour,.117);c.rotate(pi*.25);}
        oval(0,0,.367,.367,colour);
      } else if(e.gate==='-') {
        oval(0,0,.63,.63,colour);oval(.285,-.235,.545,.545,'#101c3a');
      } else if(dead) {
        line([-.39,-.39,.39,.39],colour,.18);line([-.39,.39,.39,-.39],colour,.18);
      } else path([.085,-.75,-.486,.16,-.052,.16,-.195,.75,.49,-.17,.069,-.17],colour);
    }
    c.restore();
  }
  function drawWorld(now) {
    c.globalAlpha=1;c.drawImage(bg,0,0,w,h);air();
    const u=field.unit;
    const points=field.xy;
    const elapsed=win ? freeze()?3:(now-win)/1000 : 0;
    const reveal=smooth((elapsed-.26)/.72);
    c.save();c.globalAlpha=1-reveal;
    if(reveal<1){
      for(const e of map.edges)link(e,points[e.a],points[e.b],u);
      for(let i=1;i<=map.n;i++)island(points[i],i,u);
      let current=points[s.at],facing=1,lean=0;
      if(flight && !freeze()) {
        const from=points[flight.from], ratio=clamp((now-flight.time)/355),k=smooth(ratio);
        facing=current.x>=from.x?1:-1;
        const dx=current.x-from.x,dy=current.y-from.y;
        current={x:from.x+dx*k,y:from.y+dy*k-u*.74*sin(pi*k)};
        lean=.29*sin(tau*k)*facing;
        for(let i=1;i<=9;i++) {
          const a=Math.max(0,k-i*.027);
          star(from.x+dx*a,from.y+dy*a-u*(.44+.74*sin(pi*a)),u*(.14-i*.011)*(1-ratio),'#fff4bc');
        }
        if(ratio===1)flight=null;
      }
      if (jump && !freeze()){
        const age=(now-jump)/650;
        if(age>=0 && age<1) {
          const centre=points[s.at];
          for(let i=0;i<14;i++) {
            const a=tau*i/14;
            star(centre.x+cos(a)*age*u,centre.y-u*(.35+sin(a)*age),(.11-.11*age)*u,'#fff8c9');
          }
        }
      }
      animal(current,u*1.12,facing,lean);
    }
    c.restore();
    if(elapsed>.26)finale(reveal,elapsed,u);
  }
  function finale(a,elapsed,u) {
    c.save();c.globalAlpha=a;
    const centre=field.y+field.h*.5;
    rect(0,0,w,h,'#07142f96');
    const r=u*.91;
    const lift=sin(t*1.9)*u*.034;
    glow(focus,centre,r*5.6,theme[1]);
    const rand=random(105);
    for(let i=0;i<82;i++){
      const angle=i*tau/82+sin(i)*.14, dist=(3.3+rand()*2.3)*u*a;
      star(focus+cos(angle)*dist,centre+.81*sin(angle)*dist,u*(.026+.094*rand()*Math.abs(sin(t*2+i))),
        ['#ffb78e','#8effda','#fffed3'][i%3]);
    }
    map.game.sigil.forEach((row,y)=>Array.from(row).forEach((dot,x)=>{
      if(dot!== '#')return;
      const source=field.xy[1+((x*11+y)%map.n)];
      const k=smooth((elapsed-.32-.48*rand())/.99);
      const px=source.x*(1-k)+(focus+(x-4)*r)*k+u*sin(k*pi)*sin(6*x+y)*2;
      const py=source.y*(1-k)+(centre+(y-3)*r+lift)*k-u*sin(k*pi)*(1+rand());
      const size=r*(.39+.031*sin(t*3-y*.47-x*.44));
      const colour=y<2?'#ffbd78':y<4?'#ffe095':y<5?'#fff4d9':'#79f5d0';
      glow(px,py,r*1.22,colour);
      path([px,py-size,px+size,py,px,py+size,px-size,py],colour);
      star(px,py,size*.85,'#fff9e9');
    }));
    const angle=t*.78;
    animal({x:focus+cos(angle)*u*4.18,y:centre+sin(angle)*u*3.26+u*.25},u*.77,-Math.sign(sin(angle))||1);
    c.restore();
  }
  function measure() {
    if(!map)return;
    const r=canvas.getBoundingClientRect(), box=board.getBoundingClientRect();
    if(!box.width || !box.height)return;
    const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(3900000/(r.width*r.height)));
    dirty=false;
    w=r.width;h=r.height;dpr=ratio;
    canvas.width=bg.width=Math.round(w*dpr);
    canvas.height=bg.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.lineJoin=ctx.lineCap='round';
    const x=box.left-r.left,y=box.top-r.top;
    const ux=Math.min(box.width/10.18,box.height/8.61*1.62);
    const uy=Math.min(box.height/8.61,box.width/10.18*1.18);
    const unit=Math.min(ux,uy), xy=[null];
    focus=x+box.width*.5;
    for(const p of map.points.slice(1)) {
      const px=focus+ux*(p.x-4),py=y+box.height*.5+uy*(p.y-3)+unit*.15;
      xy.push({x:px,y:py});
      const button=board.children[p.id-1];
      if(button) {
        button.style.left=(px-x)+'px';button.style.top=(py-y)+'px';
        button.style.setProperty('--u',unit+'px');
      }
    }
    field={x,y,w:box.width,h:box.height,unit,xy};
    theme=themes[map.game.world];
    c=bg.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin=c.lineCap='round';
    horizon();c=ctx;
  }
  function frame(now) {
    raf=0;
    if(document.hidden || !map)return;
    if(!freeze())raf=requestAnimationFrame(frame);
    if(!dirty && now-last<30&&!freeze())return;
    last=now;
    if(!freeze())t=now*.001;
    if(dirty)measure();
    if(field)drawWorld(now);
  }
  function wake() {
    active=performance.now();
    if(!raf)raf=requestAnimationFrame(frame);
  }
  function resize() {dirty=true;wake();}
  const observer=new ResizeObserver(resize);
  observer.observe(board);observer.observe(canvas);
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',wake);
  document.addEventListener('pointerdown',wake);
  document.addEventListener('keydown',wake);
  motion.addEventListener('change',()=>{flight=null;wake();});
  function render(nextMap,nextState,highlight=0,from=0) {
    const now=performance.now();
    if(map!==nextMap)dirty=true;
    map=nextMap;s=nextState;hint=highlight;
    const won=Forge.won(map,s);
    if(!won)win=0;
    else if(!win)win=now;
    if(from && !motion.matches) {
      flight={from,time:now};jump=now+225;
    } else {flight=null;jump=0;}
    wake();
  }
  return {render,resize};
}
