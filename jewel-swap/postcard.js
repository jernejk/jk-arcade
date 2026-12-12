// Keep a compact record of this sitting. Only the finished art is exported.
function setupPostcards(game) {
  'use strict';
  const el = id => document.getElementById(id);
  const page = el('print'), canvas = el('print-art'), c = canvas.getContext('2d');
  const palette=el('palette'), report=el('flow-progress');
  const slider=el('timeline'), watch=el('watch');
  let first, previous, colours, lastFlow, startHome;
  const steps=[];
  function start(state) {
    first = state;
    steps.length = 0;
    palette.replaceChildren();
    colours = state.level.palette.map(colour=>{
      const socket = document.createElement('i');
      socket.style.setProperty('--colour',colour);
      return {socket,total:0,home:0};
    });
    for (const i of state.level.target) if (i!=null) colours[i].total++;
    for (const item of colours) if (item.total) palette.append(item.socket);
  }
  // The game reports progress after each batch, including automatic Flow.
  // Store only the cells that changed. Undo trims the abandoned branch and
  // a resumed picture starts at the actual saved position.
  function track() {
    const {state,cascade} = game;
    if (state!==previous) {
      if (state.level!==previous?.level || state.moves<=first.moves) start(state);
      const {jewels,level:{target}} = state;
      const changes = [];
      let home = 0, complete = 0;
      for (const item of colours) item.home = 0;
      for (let i=0;i<target.length;i++) {
        if (target[i]==null) continue;
        if (jewels[i]===target[i]) { colours[target[i]].home++; home++; }
        if (state!==first && jewels[i]!==previous.jewels[i]) changes.push([i,jewels[i]]);
      }
      if (cascade && lastFlow!==cascade) startHome = steps.at(-1)?.home ?? 0;
      if (!steps.length) steps.push({moves:state.moves,changes:[],home});
      else if (state.moves<previous.moves) {
        while (steps.length>1 && steps.at(-1).moves>state.moves) steps.pop();
      } else steps.push({moves:state.moves,changes,home});
      previous=state;
      for (const {socket,total,home} of colours) {
        if (!total) continue;
        socket.style.setProperty('--fill',home/total+'turn');
        socket.classList.toggle('finished',home===total);
        if (home===total) complete++;
      }
      const description = complete+' of '+palette.childElementCount+' colours complete';
      palette.setAttribute('aria-label',description);
      palette.title=description;
      if (cascade) report.textContent = 'Flow   ·   '+(home-startHome)+' home';
    }
    lastFlow=cascade;
    report.hidden=!cascade;
    el('progress').classList.toggle('restoring',!!cascade);
  }
  const themes = [
    ['Twilight', '#11152f','#423474','#ffdc94','#fffae4'],
    ['Orchid', '#501d42','#a73e60','#ffd3b2','#fff1d4'],
    ['Tidal', '#062838','#0a646d','#91efd3','#fff3c9'],
  ];
  let frame = 0, animation, position, picture;
  function paint(exporting) {
    const [name,ink,light,gold,text] = themes[frame];
    const {width,height,target} = game.state.level;
    const title = game.board.title;
    const sky = c.createRadialGradient(540,545,35,540,575,785);
    sky.addColorStop(0,light);sky.addColorStop(1,ink);
    c.fillStyle=sky;c.fillRect(0,0,1080,1350);
    c.strokeStyle=gold;
    for (const inset of [36,48]) {
      c.lineWidth=inset===36?4:1.6;
      c.beginPath();c.roundRect(inset,inset,1080-2*inset,1350-2*inset,52);c.stroke();
    }
    for (const [x,y] of [[85,85],[995,85],[85,1265],[995,1265]]) Jewels.sparkle(c,x,y,24,gold);
    for(let i=1;i<=76;i++){
      const x=85+(i*167)%910, y=170+(i*211)%850;
      c.globalAlpha=.15+(i%5)*.09;
      Jewels.sparkle(c,x,y,3+i%8,text);
    }
    c.globalAlpha=1;
    c.fillStyle=gold;c.textAlign='center';c.font='750 29px Bricolage, sans-serif';
    c.fillText('J E W E L   S W A P',540,133);
    const size=Math.min(868/width,850/height);
    const x0=(1080-size*width)/2, y0=609-size*height/2;
    for(let i=0;i<target.length;i++){
      const colour=target[i];
      if(colour==null)continue;
      const x=x0+(i%width)*size, y=y0+Math.floor(i/width)*size;
      c.fillStyle=ink;c.beginPath();c.roundRect(x,y+size*.06,size,size,size*.29);c.fill();
      const actual=exporting ? colour : picture[i];
      if (actual!==colour) {
        c.globalAlpha=.56;
        c.fillStyle=game.state.level.palette[colour];
        c.beginPath();c.roundRect(x,y,size,size,size*.24);c.fill();
        if (actual!=null) c.drawImage(game.renderer.jewelSprite(actual),x+size*.13,y+size*.13,size*.74,size*.74);
        c.globalAlpha=1;
      } else {
        c.drawImage(game.renderer.jewelSprite(colour),x,y,size,size);
        if((i*37)%41<2)Jewels.sparkle(c,x+size*.24,y+size*.2,size*.41,'#fffceb');
      }
    }
    c.strokeStyle=gold;c.lineWidth=2;
    for(const x of [263,590]){c.beginPath();c.moveTo(x,1093);c.lineTo(x+227,1093);c.stroke();}
    Jewels.sparkle(c,540,1093,28,gold);
    c.fillStyle=text;c.font='italic bold 82px Georgia, serif';c.fillText(title,540,1200,876);
    c.fillStyle=gold;c.font='660 26px Bricolage, sans-serif';
    c.fillText('PICTURE COLLECTION    ·    '+name.toUpperCase(),540,1262);
    if (!exporting) return;
    canvas.setAttribute('aria-label',title+' in the '+name+' frame');
    const link=el('save-print');
    link.download='jewel-swap-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+name.toLowerCase()+'.png';
    link.href=canvas.toDataURL('image/png');
  }
  function controls() {
    watch.textContent=game.renderer.reducedMotion ? (position ? 'Start' : 'Finish') :
      animation ? 'Pause' : 'Watch';
    slider.value=position;
    const caption=steps[position].home+' / '+game.cells;
    el('replay-progress').textContent=caption;
    slider.setAttribute('aria-valuetext',steps[position].home+' of '+game.cells+' jewels home');
  }
  function seek(to) {
    if (to < position) {
      picture=first.jewels.slice();
      position=0;
    }
    while (position<to) {
      for (const [cell,value] of steps[++position].changes) picture[cell]=value;
    }
    paint(false);
    controls();
  }
  function pause() {
    cancelAnimationFrame(animation);
    animation=0;
  }
  function framePicture() {
    // Generate the full PNG once per frame choice, never while scrubbing.
    paint(true);
    if (position!==steps.length-1) paint(false);
  }
  el('make-print').onclick = () => {
    if(!game.recorded || !el('overlay').classList.contains('show'))return;
    position=steps.length-1;
    picture=game.state.jewels.slice();
    slider.max=position;
    el('replay').hidden=!position;
    controls();framePicture();page.showModal();
  };
  slider.oninput = () => {pause();seek(slider.valueAsNumber);};
  watch.onclick = () => {
    if (animation) { pause(); controls(); return; }
    const end=steps.length-1;
    if (game.renderer.reducedMotion) { seek(position?0:end); return; }
    if (position===end) seek(0);
    const interval=Math.min(440,Math.max(70,4000/end));
    const start=performance.now()-position*interval;
    function tick(now) {
      if (!page.open || game.renderer.reducedMotion || document.hidden) {
        pause();controls();return;
      }
      const step=Math.min(end,Math.max(0,Math.floor((now-start)/interval)));
      if (step===end) pause();
      else animation=requestAnimationFrame(tick);
      if (step!==position) seek(step);
    }
    animation=requestAnimationFrame(tick);
    controls();
  };
  el('paper').onclick = () => {frame=(frame+1)%themes.length;framePicture();};
  el('print-close').onclick = () => page.close();
  page.addEventListener('keydown',e=>e.stopPropagation());
  page.addEventListener('close',()=>{pause();picture=null;el('save-print').removeAttribute('href');});
  return track;
}
