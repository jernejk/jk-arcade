import { catcher, preview } from './trials.js';

const gold = '#ffd276', aqua = '#69ffe2', ink = '#061523';
const palettes = [
  ['#101a3a','#12676e','#ffa568'], ['#19173e','#505395','#fb947d'],
  ['#0a243a','#327a8a','#b7fcff'], ['#231939','#833e72','#ffbd74'],
  ['#311831','#a3483a','#ffcf69'], ['#121437','#214e87','#87cdff'],
];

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
function scenery(board) {
  const layer = document.createElement('canvas');
  layer.width = 1080; layer.height = 1500;
  const c = layer.getContext('2d');
  c.scale(3,3);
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

function peg(c,p,lit,hit) {
  const { x,y,r,seal }=p;
  const accent = lit ? aqua : seal ? gold : '#8edcee';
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
    else flare(c,x,y,12,gold);
  } else {
    circle(c,x,y,5,hit ? aqua : '#327c93','#aeefff');
    circle(c,x-1,y-2,1.7,'#f4ffff');
  }
}

export function painter(canvas,board) {
  const back = scenery(board);
  const c = canvas.getContext('2d');
  let aim, dots, trail = [];
  return (run, effects, reduced) => {
    c.setTransform(3,0,0,3,0,0);
    c.drawImage(back,0,0,360,500);
    run.board.pegs.forEach((p,i) => peg(c,p,run.lit.includes(i),run.hits.includes(i)));
    const cup = catcher(run);
    const left = cup.x-cup.width/2, right = left+cup.width;
    glow(c,cup.x,462,54,'#4effe894');
    path(c,[[left,451],[left+8,478],[right-8,478],[right,451]],'#07585c',aqua,3);
    box(c,left,455,cup.width,5,brass(c,457,3));
    c.textAlign = 'center';
    c.font = 'bold 12px system-ui';
    c.fillStyle = '#ddfff9';
    c.fillText('+300',cup.x,473);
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
    const b = run.ball || { x, y:41 };
    const color = [gold,'#c4e8ff','#ff9970','#ecadff'][run.die];
    if (run.ball && !reduced) {
      trail.push([b.x,b.y]);
      if(trail.length>15) trail.shift();
      trail.forEach(([tx,ty],i)=>circle(c,tx,ty,1+i*.6,color+'55'));
    }
    glow(c,b.x,b.y,26,color+'bc');
    circle(c,b.x,b.y,11,brass(c,b.y,11),'#fffcd2',1.5);
    circle(c,b.x,b.y,8,'#a95220',color);
    flare(c,b.x,b.y,7,color);
    for (const e of effects) {
      const t = e.time;
      const tint = e.type==='hit' ? '#ffffff' : aqua;
      c.globalAlpha = Math.min(1,(.85-t)*4);
      if (!reduced && t<.42) {
        for(let j=0;j<10;j++) {
          const a = j*Math.PI/5, r = 17+t*88;
          flare(c,e.x+r*Math.cos(a),e.y+r*Math.sin(a),5-t*10,tint);
        }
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
