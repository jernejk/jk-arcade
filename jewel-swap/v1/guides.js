// A dry run for a single gesture. The game owns selection, moves and undo.
function setupPictureGuides(game, lift) {
  'use strict';
  const {canvas, renderer} = game;
  const guides = document.getElementById('guides'), ink = guides.getContext('2d');
  const lens = document.getElementById('lens'), glass = lens.getContext('2d');
  const label = document.getElementById('carrying');
  const mint = '#a2ffdf', gold = '#ffe898', dark = '#180d32';
  const circle = (ctx,x,y,r) => {
    ctx.beginPath();
    ctx.arc(x,y,r,0,2*Math.PI);
  };

  // Give the recess a bevel. The game caches this little mask and paints its
  // colour and optional shape separately, including under jewels in flight.
  const recess = renderer.socketRecess.bind(renderer);
  let shaded;
  renderer.socketRecess = function() {
    const tile = recess();
    if (tile === shaded) return tile;
    shaded = tile;
    const c = tile.getContext('2d'), radius = tile.width / 2;
    const rim = c.createLinearGradient(0,0,0,tile.height);
    rim.addColorStop(0,'#130b32da');
    rim.addColorStop(.48,'#150d3844');
    rim.addColorStop(1,'#fff8d4a3');
    circle(c,radius,radius,radius*.69);
    c.fillStyle = '#150c322b'; c.fill();
    c.lineWidth = radius*.16; c.strokeStyle = rim; c.stroke();
    return tile;
  };

  // A partial batch starts at the touched cell, then spreads one row-ordered
  // ring at a time. The eight neighbours include diagonals.
  function connected(origin,accept,limit=Infinity) {
    const {width,height} = game.state.level, seen = new Set([origin]);
    for (const cell of seen) {
      const col = cell%width, row = Math.floor(cell/width);
      for(let y=Math.max(0,row-1); y<=Math.min(height-1,row+1); y++) {
        for(let x=Math.max(0,col-1); x<=Math.min(width-1,col+1); x++) {
          if (seen.size >= limit) return [...seen];
          const i = y*width+x;
          if (accept(i)) seen.add(i);
        }
      }
    }
    return [...seen];
  }
  function trayGroup(colour) {
    const cells = [];
    game.state.shelf.forEach((stone,i)=>{ if (stone===colour) cells.push(i); });
    return cells.length ? {colour,cells,onShelf:true} : null;
  }
  function picked() {
    const s = game.selection;
    return !s ? null : s.onShelf ? trayGroup(s.colour) : {colour:s.colour,cells:[...s.cells]};
  }
  function groupAt({cell,slot}) {
    const {jewels,shelf,level,allowLiftCorrect} = game.state;
    if (slot!=null) return shelf[slot]!=null ? trayGroup(shelf[slot]) : null;
    if (cell==null) return null;
    const colour = jewels[cell];
    if (colour==null) return trayGroup(level.target[cell]);
    const movable = i => jewels[i]===colour && (allowLiftCorrect || level.target[i]!==colour);
    return movable(cell) ? {colour,cells:connected(cell,movable)} : null;
  }
  function landing(group,{cell,slot}) {
    if (!group) return [];
    const {jewels,level,capacity,shelf} = game.state, count = group.cells.length;
    if (slot!=null && !group.onShelf) {
      return Array.from({length:Math.min(count,capacity-shelf.length)},(_,i)=>shelf.length+i);
    }
    const fits = i => jewels[i]==null && level.target[i]===group.colour;
    return cell!=null && fits(cell) ? connected(cell,fits,count) : [];
  }
  function hit(x,y) {
    const rect = canvas.getBoundingClientRect(), a = x-rect.left, b = y-rect.top;
    return {a,b,rect,cell:renderer.hitTestCell(a,b),slot:renderer.hitTestShelf(a,b)};
  }

  function rim(point,size,colour) {
    circle(ink,point.x,point.y,size*.43);
    ink.strokeStyle = dark; ink.lineWidth = Math.max(3,size*.17); ink.stroke();
    ink.strokeStyle = colour; ink.lineWidth = Math.max(1.5,size*.085); ink.stroke();
  }
  // Trace the lead jewel's flight. All the others are shown by their paired
  // source and destination marks so a large lift won't obscure the picture.
  function thread(start,end,tray) {
    const dx = end.x-start.x, dy = end.y-start.y, arc = tray ? .22 : .18;
    if (Math.hypot(dx,dy)<renderer.layout.board.cell*1.7) return;
    ink.beginPath(); ink.moveTo(start.x,start.y);
    ink.quadraticCurveTo(start.x+dx*.5-dy*arc,start.y+dy*.5+dx*arc,end.x,end.y);
    ink.lineWidth=4; ink.strokeStyle='#100827ae'; ink.stroke();
    const dye = ink.createLinearGradient(start.x,start.y,end.x,end.y);
    dye.addColorStop(0,mint); dye.addColorStop(1,gold);
    ink.lineWidth=2; ink.strokeStyle=dye; ink.stroke();
    Jewels.sparkle(ink,start.x+dx*.5-dy*arc*.5,start.y+dy*.5+dx*arc*.5,7);
  }
  function paint(group, dest=[], toTray=false) {
    guides.hidden = !group;
    if (!group) return;
    const {board:{cell},shelf:{slot}} = renderer.layout;
    const {level,jewels} = game.state;
    const d = Math.min(devicePixelRatio,2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (guides.width!==Math.round(w*d) || guides.height!==Math.round(h*d)) {
      guides.width = Math.round(w*d); guides.height = Math.round(h*d);
    }
    ink.setTransform(d,0,0,d,0,0);
    ink.clearRect(0,0,w,h);
    const {colour,cells,onShelf} = group, n = dest.length || cells.length;
    const from = onShelf ? new Set() : new Set(cells.slice(0,n));
    const targets = new Set(toTray ? [] : dest);
    const spot = i => renderer.cellCentre(i), place = i => renderer.slotCentre(i);
    const source = onShelf ? place : spot, end = toTray ? place : spot;

    ink.beginPath();
    for (let i=0; i<level.target.length; i++) {
      if (level.target[i]==null || from.has(i) || targets.has(i)) continue;
      const {x,y} = spot(i);
      if (level.target[i]===colour && jewels[i]==null && !dest.length) continue;
      ink.roundRect(x-cell*.48,y-cell*.48,cell*.96,cell*.96,cell*.2);
    }
    ink.fillStyle = '#10082e88'; ink.fill();
    if (dest.length) thread(source(cells[0]),end(dest[0]),toTray);
    else for(let i=0; i<level.target.length; i++) {
      if (level.target[i]===colour && jewels[i]==null) {
        const p = spot(i);
        rim(p,cell,gold);
        if (renderer.symbols!=='on') Jewels.sparkle(ink,p.x,p.y,cell*.25);
      }
    }
    for (let j=0; j<n; j++) rim(source(cells[j]),onShelf?slot:cell,mint);
    const size = toTray ? slot : cell;
    for (const i of dest) {
      const p = end(i), r = size*.33;
      ink.globalAlpha=.83;
      ink.drawImage(renderer.jewelSprite(colour),p.x-r,p.y-r,r*2,r*2);
      ink.globalAlpha=1;
      rim(p,size,gold);
      if (renderer.symbols==='on') renderer.drawGlyph(ink,p.x,p.y,size*.38,colour,1);
    }
  }

  let press, timer, active, hover, lastSelection, lastState;
  function refresh(force=false) {
    if (!force && game.selection===lastSelection && game.state===lastState) return;
    if (press) cancel();
    lastSelection = game.selection; lastState = game.state;
    active = picked(); hover=null;
    label.hidden = lens.hidden = true;
    if (renderer.layout) paint(active);
  }
  function cancel() {
    clearTimeout(timer);
    press = hover = null;
    lens.hidden = label.hidden = true;
    paint(active);
  }
  function magnify(hit,colour) {
    // Centre on the cell that will receive the tap, even along a canvas edge.
    const {x,y} = renderer.cellCentre(hit.cell), side = renderer.layout.board.cell*2.66;
    const dx = canvas.width/hit.rect.width, dy = canvas.height/hit.rect.height;
    glass.clearRect(0,0,192,192);
    glass.drawImage(canvas,(x-side/2)*dx,(y-side/2)*dy,side*dx,side*dy,0,0,192,192);
    // Repaint the centre at the loupe's own resolution, especially useful
    // when the source cell is only a dozen pixels wide on a folded screen.
    const stone=game.state.jewels[hit.cell];
    if (stone!=null) {
      glass.drawImage(renderer.jewelSprite(stone),67,67,58,58);
      if (renderer.symbols==='on') renderer.drawGlyph(glass,96,96,27,stone,1);
    }
    circle(glass,96,96,34);
    glass.lineWidth=7; glass.strokeStyle=dark; glass.stroke();
    glass.lineWidth=3.5; glass.strokeStyle=colour; glass.stroke();
    lens.hidden = false;
  }
  function caption(x,y,plan) {
    const {text,colour,dest} = plan;
    label.hidden = false;
    if (!plan.width) {
      label.textContent=text;
      label.style.setProperty('--stone',game.state.level.palette[colour] || dark);
      label.classList.toggle('valid',!!dest.length);
      plan.width=label.offsetWidth;
    }
    // Keep the hand, the source batch and its flight clear. When landing
    // near the top edge, tuck the loupe to one side of the finger.
    const height=lens.hidden?36:136;
    let cx=x, top=y-height-36;
    if (top<6 || (plan.from && plan.from.y<y && y-plan.from.y<height+64 && Math.abs(x-plan.from.x)<96)) {
      const right=x<innerWidth/2;
      cx=x+(right?1:-1)*(plan.width/2+38);
      top=Math.min(innerHeight-height-6,Math.max(6,y-height*.5));
    }
    const left = w => Math.max(5,Math.min(innerWidth-5-w,cx-w/2))+'px';
    label.style.left=left(plan.width);
    label.style.top=(top+(lens.hidden?0:97))+'px';
    if (!lens.hidden) {
      lens.style.left=left(96);
      lens.style.top=top+'px';
    }
  }
  function aim(p,hit) {
    const {cell,slot} = hit, {level,jewels} = game.state;
    const dest = landing(p.from,hit), tray = slot!=null;
    const inspect = p.held && p.onPicture && !dest.length && cell!=null;
    const group = inspect ? groupAt(hit) : p.from;
    const total = group?.cells.length || 0, n = dest.length;
    const colour = group?.colour ?? level.target[cell];
    let text = total && (tray || cell!=null) ? total+' held' : 'Release to cancel';
    if (n) text = (tray?'Lift ':'Place ')+n+(n<total?' of '+total:'');
    else if (inspect) text = jewels[cell]==null ? 'Open socket' : group ? total+' together' : 'Home';
    else if (tray && group && !group.onShelf) text='Tray full';
    else if (cell!=null && jewels[cell]==null) text='Different colour';
    return {group,dest,tray,inspect,text,colour};
  }
  function show(p,x,y) {
    const at = hit(x,y);
    if (p.cell!==at.cell || p.slot!==at.slot || !p.plan) {
      p.cell=at.cell; p.slot=at.slot;
      const plan = p.plan = aim(p,at);
      if (plan.dest.length) {
        const {onShelf,cells}=plan.group;
        const point=onShelf ? renderer.slotCentre(cells[0]) : renderer.cellCentre(cells[0]);
        plan.from={x:point.x+at.rect.left,y:point.y+at.rect.top};
      }
      paint(plan.group,plan.dest,plan.tray);
      if (at.cell!=null && (p.held || p.touch)) magnify(at,plan.dest.length?gold:mint);
      else lens.hidden=true;
    }
    caption(x,y,p.plan);
  }

  canvas.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || !renderer.layout || game.flowing() || game.recorded) return;
    const x=e.clientX,y=e.clientY, at=hit(x,y);
    const from = at.slot!=null && game.state.shelf[at.slot]!=null ? groupAt(at) :
      landing(active,at).length ? active : groupAt(at);
    press = {x,y,id:e.pointerId,from,onPicture:at.cell!=null,touch:e.pointerType==='touch'};
    canvas.setPointerCapture(e.pointerId);
    timer=setTimeout(()=>{
      press.held = true;
      show(press,x,y);
    },300);
  });
  canvas.addEventListener('pointermove',e=>{
    const x=e.clientX,y=e.clientY;
    if (!press) {
      if (active && e.pointerType==='mouse' && !e.buttons) {
        if (landing(active,hit(x,y)).length) show(hover??={from:active},x,y);
        else if (!label.hidden) cancel();
      }
      return;
    }
    if (press.id!==e.pointerId) return;
    if (!press.held && !press.dragging && Math.hypot(x-press.x,y-press.y)<=12) return;
    clearTimeout(timer);
    press.dragging=true;
    show(press,x,y);
  });
  canvas.addEventListener('pointerleave',()=>{ if (!press && !label.hidden) cancel(); });
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',()=>{ if (press) cancel(); });
  // Support the same preview for a tapped group. Holding the Lift button
  // shows the exact subset before the normal button click commits it.
  const button = document.getElementById('lift');
  function previewLift() {
    if (active && !active.onShelf) paint(active,landing(active,{slot:-1}),true);
  }
  button.addEventListener('pointerenter',previewLift);
  button.addEventListener('pointerdown',previewLift);
  button.addEventListener('focus',previewLift);
  for (const event of ['pointerleave','pointercancel','blur']) {
    button.addEventListener(event,()=>paint(active));
  }
  canvas.addEventListener('pointerup',e=>{
    if (!press || press.id!==e.pointerId) return;
    const p=press, at=hit(e.clientX,e.clientY);
    cancel();
    // Leave ordinary taps (and the game's shortcuts) entirely with Classic.
    if (Math.hypot(e.clientX-p.x,e.clientY-p.y)<=12) return;
    const {group,dest,tray,inspect} = aim(p,at);
    if (dest.length) {
      if (group.onShelf) game.selectShelf(group.colour,false);
      else { game.settle(); game.selectBoard(group.cells[0],false); }
      if (tray) lift();
      else game.tap(at.a,at.b);
    } else if (inspect && group && !group.onShelf) game.tap(at.a,at.b);
  },true);
  window.addEventListener('blur',cancel);
  window.addEventListener('resize',()=>{
    cancel();
    requestAnimationFrame(()=>refresh(true));
  });
  return {refresh,cancel};
}
