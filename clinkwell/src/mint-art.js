import { catcher, preview } from './trials.js';
import { CENTRE, MEDALS, kickPath } from './tricks.js';

const gold = '#ffd276', aqua = '#69ffe2', ink = '#061523';
const palettes = [
  ['#101a3a','#12676e','#ffa568'], ['#19173e','#505395','#fb947d'],
  ['#0a243a','#327a8a','#b7fcff'], ['#231939','#833e72','#ffbd74'],
  ['#311831','#a3483a','#ffcf69'], ['#121437','#214e87','#87cdff'],
];

// Tiny engraved maps of the real seal positions for the practice tickets.
export function routeStamp(board) {
  const [night, sea, sun] = palettes[board.id];
  const seals = board.pegs.filter(p => p.number);
  const point = p => [p.x * .45 + 9, p.y * .15 + 2];
  const id = 'sky-' + board.trick;
  return `<svg viewBox="0 0 180 70" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="${id}" x2="0" y2="1">
      <stop stop-color="${night}"/><stop offset=".8" stop-color="${sea}"/><stop offset="1" stop-color="${sun}"/>
    </linearGradient></defs>
    <path fill="url(#${id})" d="M0 0H180V70H0z"/>
    <g fill="none" stroke="#ffecb6" stroke-opacity=".24">
      <circle cx="90" cy="76" r="39"/><circle cx="90" cy="76" r="43"/><circle cx="90" cy="76" r="66"/>
    </g>
    <circle fill="${sun}" cx="90" cy="74" r="23"/>
    <path fill="${night}" d="M0 29L22 52 32 45 68 66H112L151 42 158 46 180 23V70H0z"/>
    <path fill="${ink}" d="M0 44L39 61 55 56 74 68 131 64 157 49 164 52 180 42V70H0z"/>
    <polyline points="${seals.map(point).join(' ')}" fill="none" stroke-dasharray="2 3" stroke-width="2" stroke="#ffedb6"/>
    ${board.pegs.map(p => {
      const [x,y] = point(p);
      return p.number ? `<g transform="translate(${x} ${y})">
        <circle fill="#081933" stroke="${gold}" stroke-width="2" r="8"/>
        <path fill="#fff0b8" d="M0 -6L1.6 -1.6 5 0 1.6 1.6 0 6 -1.6 1.6 -5 0 -1.6 -1.6Z"/></g>`
        : `<circle cx="${x}" cy="${y}" r="2.2" fill="#81cddf" stroke="#142d43"/>`;
    }).join('')}
  </svg>`;
}

function circle(c, x, y, r, fill, stroke, width = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
function path(c, pts, fill, stroke, width = 1) {
  c.beginPath();
  for (const [x,y] of pts) c.lineTo(x,y);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
function box(c,x,y,w,h,color) {
  c.fillStyle = color;
  c.fillRect(x,y,w,h);
}
function flare(c,x,y,n,color) {
  path(c, [[x,y-n],[x+n*.22,y-n*.2],[x+n*.75,y],[x+n*.22,y+n*.2],
    [x,y+n],[x-n*.22,y+n*.2],[x-n*.75,y],[x-n*.22,y-n*.2]], color);
}
function glow(c,x,y,r,color) {
  const g = c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
  circle(c,x,y,r,g);
}
function brass(c,y,r) {
  const g = c.createLinearGradient(0,y-r,0,y+r);
  ['#fff5bc','#f6b64b','#b96127','#ffe099'].forEach((a,i) => g.addColorStop(i/3,a));
  return g;
}

// Cache the etched sky, rails, waves and mountains once per table.
export function scenery(board, scale) {
  const layer = document.createElement('canvas');
  layer.width = 360 * scale; layer.height = 500 * scale;
  const c = layer.getContext('2d');
  c.scale(scale,scale);
  const [night, sea, sun] = palettes[board.id];
  const sky = c.createLinearGradient(0,0,0,360);
  sky.addColorStop(0,night); sky.addColorStop(.72,sea); sky.addColorStop(1,sun);
  box(c,0,0,360,500,sky);
  for (let i=0;i<100;i++) {
    const x=(i*79)%351, y=(i*i*71)%290;
    flare(c,x,y,i%8===0 ? 4 : 1.5,'#fff6cd8a');
  }
  glow(c,180,303,160,sun+'86');
  for (let i=0;i<=36;i++) {
    const a = i*Math.PI/36;
    path(c,[[180+70*Math.cos(a),303-70*Math.sin(a)],[180+290*Math.cos(a),303-290*Math.sin(a)]],null,'#ffdd931e');
  }
  for (const r of [66,71,108,111,153]) circle(c,180,303,r,null,'#fff3bf42');
  circle(c,180,303,54,sun);
  for (let i=0;i<10;i++) box(c,124,302+i*5,112,1+i*.3,sea+'90');
  for (let layer=0;layer<3;layer++) {
    for (const side of [-1,1]) {
      c.save();
      c.translate(180,0); c.scale(side,1);
      const y = 246+layer*26;
      const ridge=[[0,355],[60,y+64],[88,y+72],[135,y],[155,y+20],[180,y-23],[180,370],[0,370]];
      path(c,ridge,[sea,'#175064','#0b2a42'][layer],'#ffdc9060');
      path(c,[[135,y],[100,y+75],[120,y+50],[119,y+63],[148,y+49]],'#fff4cc23');
      c.restore();
    }
  }
  const water = c.createLinearGradient(0,345,0,485);
  water.addColorStop(0,sea); water.addColorStop(1,ink);
  box(c,0,345,360,155,water);
  for(let i=0;i<90;i++) {
    const y=347+i*1.5;
    box(c,i*73%360,y,12+i%25,1,'#96fff634');
    if (i%2===0) box(c,145+i*41%49,y,5+i%36,1.5,sun+'70');
  }
  box(c,0,0,360,500,'#02102a42');
  for (const x of [0,347]) {
    box(c,x,0,13,500,ink);
    box(c,x+2,0,9,500,'#966138');
    box(c,x+4,0,5,500,'#382738');
    for(let y=8;y<500;y+=24) circle(c,x+6.5,y,2.6,brass(c,y,3));
  }
  box(c,13,0,334,14,ink);
  box(c,13,11,334,2,gold);
  for(let x=20;x<345;x+=8) box(c,x,56,1,x%40===20?6:3,'#ffde9490');
  box(c,12,467,336,33,ink);
  for(let x=20;x<345;x+=14) path(c,[[x,477],[x+6,483],[x+12,477]],null,'#426077',2);
  return layer;
}

function peg(c,p,lit,hit,next) {
  const { x,y,r,seal }=p;
  const accent = lit ? aqua : seal ? gold : '#8edcee';
  if (next) {
    circle(c,x,y,r+7,null,'#ffec9f99',1.5);
    for (const side of [-1,1]) flare(c,x+side*26,y,5,'#ffefab');
  }
  if (seal || hit) glow(c,x,y,r*2,accent+'80');
  circle(c,x,y+4,r+2,ink);
  circle(c,x,y,r+1,seal ? brass(c,y,r) : '#467f94',ink,1.5);
  circle(c,x,y,r-2,hit ? '#124951' : '#102439',accent,1.3);
  if (seal) {
    for (let i=0;i<12;i++) {
      const a = i*Math.PI/6;
      circle(c,x+14*Math.cos(a),y+14*Math.sin(a),.9,accent);
    }
    if(lit) path(c,[[x-7,y],[x-2,y+5],[x+8,y-6]],null,aqua,3);
    else if (p.number) {
      c.fillStyle = gold;
      c.font = '900 21px system-ui'; c.textAlign = 'center';
      c.fillText(p.number,x,y+7);
    } else flare(c,x,y,12,gold);
  } else {
    circle(c,x,y,5,hit ? aqua : '#327c93','#aeefff');
    circle(c,x-1,y-2,1.7,'#f4ffff');
  }
}

function chevron(c, x, y, dir, color) {
  const arrow = [[x-dir*4,y-6],[x+dir*3,y],[x-dir*4,y+6]];
  path(c,arrow,null,ink,6);
  path(c,arrow,null,color,3);
}

function ghost(c, record, tick, color) {
  c.save();
  c.globalAlpha = .94;
  c.setLineDash([6,5]);
  path(c,record.path,null,ink,3.8);
  path(c,record.path,null,color,2.1);
  c.setLineDash([]);
  const [x, at, dir] = record.input;
  circle(c,x,41,11,null,color,1.6);
  if (dir) {
    const [kx,ky] = record.path[at];
    circle(c,kx,ky,10,ink,color,1.5);
    chevron(c,kx,ky,dir,color);
  }
  if (record.path[tick]) {
    const [tx,ty] = record.path[tick];
    circle(c,tx,ty,10,'#84dfff4a',color,2);
    flare(c,tx,ty,5,color);
  }
  c.restore();
}

function focusPaths(c, run) {
  for (const dir of [-1,1]) {
    const points = kickPath(run,dir);
    const color = dir < 0 ? '#ffbf80' : '#86edff';
    path(c,points,null,ink,4);
    path(c,points,null,color,1.5);
    for (let i=3;i<points.length;i+=3) circle(c,...points[i],2.6,color,ink,.8);
    if (points.length > 6) chevron(c,...points[6],dir,color);
  }
}

function stamp(c, run, effect, reduced) {
  const { medal, lit } = run.result;
  const color = ['#c8eafa','#f6ad73','#c7e5ff',gold][medal];
  const t = reduced || !effect ? 1 : Math.min(1,effect.time * 4.5);
  c.save();
  c.translate(180,42);
  const scale = 1 + .24 * (1-t) * Math.cos(4*t);
  c.scale(scale,scale);
  path(c,[[-92,0],[-77,-19],[77,-19],[92,0],[77,19],[-77,19],[-92,0]],ink,color,2);
  for (const side of [-1,1]) flare(c,side*68,0,9,color);
  c.font = '900 19px system-ui'; c.fillStyle = color;
  c.fillText(medal ? MEDALS[medal].toUpperCase() : 'SEAL ' + (lit+1) + ' NEXT',0,7);
  c.restore();
}

export function painter(canvas,board) {
  // Two samples per unit already cover the largest single-density view.
  // Keep the full 3x engraving for high-density screens and original trials.
  const scale = board.trick && window.devicePixelRatio <= 1.5 ? 2 : 3;
  canvas.width = 360 * scale;
  canvas.height = 500 * scale;
  const back = scenery(board, scale);
  const c = canvas.getContext('2d');
  let aim, dots, trail = [];
  return (run, effects, reduced, best) => {
    const practice = !!board.trick, focused = run.phase === 'focus';
    c.setTransform(scale,0,0,scale,0,0);
    c.drawImage(back,0,0,360,500);
    if (practice) {
      const seals = board.pegs.slice(0,board.seals).map(p=>[p.x,p.y]);
      path(c,seals,null,'#ffda763d',3);
      if (run.result) ghost(c,run.result,-1,gold);
      else if (best && !focused) {
        const tick = reduced || !run.ball || run.replay ? -1 : run.ball.age;
        ghost(c,best,tick,'#80deff');
      }
    }
    run.board.pegs.forEach((p,i) => peg(c,p,run.lit.includes(i),run.hits.includes(i),p.number === run.lit.length+1));
    const cup = catcher(run);
    const left = cup.x-cup.width/2, right = left+cup.width;
    glow(c,cup.x,462,54,'#4effe894');
    path(c,[[left,451],[left+8,478],[right-8,478],[right,451]],'#07585c',aqua,3);
    box(c,left,455,cup.width,5,brass(c,457,3));
    c.textAlign = 'center';
    c.font = 'bold 12px system-ui';
    c.fillStyle = '#ddfff9';
    if (practice) {
      box(c,cup.x-CENTRE,452,CENTRE*2,21,'#573928');
      box(c,cup.x-CENTRE,451,CENTRE*2,6,gold);
      flare(c,cup.x,467,8,gold);
      for (const side of [-1,1]) chevron(c,cup.x+side*21,467,-side,aqua);
    } else c.fillText('+300',cup.x,473);
    const x = run.aim;
    box(c,x-19,0,38,24,ink);
    box(c,x-17,0,34,21,brass(c,10,11));
    box(c,x-12,0,24,18,'#613327');
    box(c,x-21,18,42,6,brass(c,21,3));
    if (run.phase === 'aim') {
      if (aim !== x) { dots = preview(run); aim = x; }
      for (const [dx,dy] of dots) circle(c,dx,dy,2.4,'#fff8cf',ink,.6);
      trail = [];
    }
    if (focused) focusPaths(c, run);
    if (run.result) stamp(c,run,effects.find(e => e.type === 'medal'),reduced);
    const end = run.result?.path.at(-1);
    const b = run.ball || (end ? { x:end[0], y:end[1] } : { x, y:41 });
    const color = [gold,'#c4e8ff','#ff9970','#ecadff'][run.die];
    if (run.ball && !reduced && !focused) {
      if (practice) {
        // Use simulation time so fast and slow displays see the same tail.
        trail = run.path.slice(-29).filter((_,i) => i%2===0);
      } else {
        trail.push([b.x,b.y]);
        if(trail.length>15) trail.shift();
      }
      trail.forEach(([tx,ty],i)=>circle(c,tx,ty,1+i*.6,color+'55'));
    }
    glow(c,b.x,b.y,26,color+'bc');
    circle(c,b.x,b.y,11,brass(c,b.y,11),'#fffcd2',1.5);
    circle(c,b.x,b.y,8,'#a95220',color);
    if (practice && run.ball && !reduced) {
      c.save();
      c.translate(b.x,b.y);
      c.rotate((b.x-run.aim)/14 + b.age/50);
      flare(c,0,0,8,'#fff4b8');
      c.restore();
    } else flare(c,b.x,b.y,7,color);
    for (const e of effects) {
      if (e.type === 'medal') continue;
      const t = e.time;
      const tint = e.type==='hit' ? '#ffffff' : e.type==='kick' ? gold : aqua;
      c.globalAlpha = Math.min(1,(.85-t)*4);
      if (!reduced && t<.42) {
        if (practice) circle(c,e.x,e.y,14+t*75,null,tint,3-t*7);
        for(let j=0;j<10;j++) {
          const a = j*Math.PI/5, r = 17+t*88;
          flare(c,e.x+r*Math.cos(a),e.y+r*Math.sin(a),5-t*10,tint);
        }
      }
      if (practice) {
        if (e.type === 'kick' && t < .48) chevron(c,e.x,e.y,e.dir,gold);
        c.globalAlpha = 1;
        continue;
      }
      c.font = 'bold 17px system-ui';
      c.lineWidth = 4; c.strokeStyle = ink; c.fillStyle = tint;
      const label = (e.type==='catch'?'CATCH ':'')+'+'+e.amount;
      const y=e.y-24-(reduced ? 0 : t*32);
      c.strokeText(label,e.x,y); c.fillText(label,e.x,y);
      c.globalAlpha = 1;
    }
  };
}
