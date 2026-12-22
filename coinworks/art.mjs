// Static sprites and metalwork. All paths use the same coordinate system as the mill.
export const TAU = Math.PI * 2;
export const ink = '#14233f';
export function grad(ctx, x, y, x2, y2, ...stops) {
  const g = ctx.createLinearGradient(x, y, x2, y2);
  stops.forEach((s,i) => typeof s === 'string' ? g.addColorStop(i/(stops.length-1),s) : g.addColorStop(s[0],s[1]));
  return g;
}
export const vgrad = (c,y,h,...colors) => grad(c,0,y,0,y+h,...colors);
export const hgrad = (c,x,w,...colors) => grad(c,x,0,x+w,0,...colors);

function paint(c, fill, stroke, line) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = line; c.stroke(); }
}
export function box(c,x,y,w,h,r,fill,stroke,line=1.5) {
  c.beginPath(); c.roundRect(x,y,w,h,r); paint(c,fill,stroke,line);
}
export function oval(c,x,y,rx,ry,fill,stroke,line=1.5) {
  c.beginPath(); c.ellipse(x,y,rx,ry,0,0,TAU); paint(c,fill,stroke,line);
}
export function disc(c,x,y,r,fill,stroke,line=1.5) {
  c.beginPath(); c.arc(x,y,r,0,TAU); paint(c,fill,stroke,line);
}
export function line(c,points,color,width=1.5,fill) {
  c.beginPath();
  for (let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  if (fill) c.closePath();
  paint(c,fill,color,width);
}
export function sprite(w,h,scale,fn) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * scale); canvas.height = Math.ceil(h * scale);
  // Keep static copies CPU-backed. Some GPU backends discard the resources
  // of detached canvases when the document's main canvas is resized.
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  ctx.scale(canvas.width/w,canvas.height/h);
  ctx.lineCap = ctx.lineJoin = 'round';
  fn(ctx);
  return canvas;
}

export function sparkle(c,x,y,r,color='#ffffed') {
  c.save();
  c.translate(x,y);
  c.beginPath();
  for (let i=0;i<4;i++) {
    c.moveTo(0,-r);
    c.quadraticCurveTo(0,0,r,0);
    c.lineTo(0,0);
    c.rotate(TAU/4);
  }
  c.fillStyle = color; c.fill();
  disc(c,0,0,r*0.21,color);
  c.restore();
}

export function gear(c,x,y,r,n,angle,fill,stroke,teeth=0.18) {
  c.beginPath();
  for (let i=0;i<n;i++) {
    for (const [a,rr] of [[-0.33,1-teeth],[-0.22,1],[0.22,1],[0.33,1-teeth]]) {
      const theta = angle+(i+a)*TAU/n;
      c.lineTo(x + Math.cos(theta)*r*rr, y + Math.sin(theta)*r*rr);
    }
  }
  c.closePath(); paint(c,fill,stroke,1.6);
}

export function bolt(c,x,y,size=3.5,turn=-0.65) {
  c.save(); c.translate(x,y);
  disc(c,0,1.1,size+0.7,'#230f3080');
  disc(c,0,0,size,vgrad(c,-size,size*2,'#fffef4','#bbdaea','#6085a0','#365379'), '#25334b',0.95);
  c.rotate(turn);
  line(c,[-size*0.62,0.6,size*0.62,0.6],'#fcffffaf',1);
  line(c,[-size*0.62,0,size*0.62,0],'#233652',1.1);
  c.restore();
}
export const brass = ['#a64211','#ef8715','#ffda33','#fff9ac','#ffc228','#e68513','#ffb01d','#9c390b'];
export const silver = ['#42506d','#d3f7ff','#ffffff','#94b0c9','#51627d','#c5e1ed','#61768f'];
export const copper = ['#712911','#e77021','#ffaf32','#ffe095','#fb8b1b','#be4a0f','#ff9524','#862c11'];

const stamps = [
  'M0 -8 L2.45 -2.8 L8 -2 L4 2 L4.9 7.5 L0 4.9 L-4.9 7.5 L-4 2 L-8 -2 L-2.45 -2.8Z',
  'M0 -9 L2 -5 L6.5 -6.5 L5 -2 L9 0 L5 2 L6.5 6.5 L2 5 L0 9 L-2 5 L-6.5 6.5 L-5 2 L-9 0 L-5 -2 L-6.5 -6.5 L-2 -5Z',
  'M-1.4 -3.4 A2.9 2.9 0 1 1 1.4 -3.4 L1.4 -2 L5 -2 L5 0.3 L1.4 0.3 L1.4 4 Q5 3 5 1 L8 1 L7 5 L6 4 Q4 7 0 8 Q-4 7 -6 4 L-7 5 L-8 1 L-5 1 Q-5 3 -1.4 4 L-1.4 0.3 L-5 0.3 L-5 -2 L-1.4 -2Z',
  'M-7 4 Q-5 1 -5 -2 Q-5 -6 -1.7 -6 A1.7 1.7 0 0 1 1.7 -6 Q5 -6 5 -2 Q5 1 7 4Z M-2 5 A2 2 0 0 0 2 5Z',
  'M-7 7 L-5 3 C-9 -4 -2 -6 7 -7 Q7 7 -3 5 L-5 8 L-7 7 M-3 2 L4 -4 L-1 2Z',
  'M-2 -4 C-3 -10 4 -9 3 -4 C8 -7 11 0 5 0 C11 4 5 8 2 4 C3 10 -4 10 -3 4 C-8 8 -10 1 -5 0 C-11 -3 -6 -8 -2 -4Z',
  'M-1 -8 L6 -8 L1 -1 L6 -1 L-4 9 L-1 2 L-7 2Z',
  'M-8 -2 L-4 -6 L4 -6 L8 -2 L0 8 Z',
  'M-8 -6 Q-2 -4 7 -6 Q8 0 4 2 L0 6 L-5 5 L0 1 Q-6 1 -7 -2 L-3 -2 Q-7 -3 -8 -6Z',
  'M0 7 C-16 -4 -4 -10 0 -5 C4 -10 16 -4 0 7Z',
  'M3 -7 C-4 -3 -1 5 7 3 A7.6 7.6 0 1 1 3 -7Z',
  'M-2 -8 L2 -8 L2 -6 L5 -4 L7 -5 L8 -1 L6 0 L6 2 L8 3 L5 6 L4 5 L2 6 L2 8 L-2 8 L-2 6 L-4 5 L-5 6 L-8 3 L-6 2 L-6 0 L-8 -1 L-7 -5 L-5 -4 L-2 -6Z M-3 0 A3 3 0 1 0 3 0 A3 3 0 1 0 -3 0Z',
  'M-8 -5 L-4 -1 L0 -7 L4 -1 L8 -5 L6 4 L-6 4Z M-6 5 L6 5 L6 7 L-6 7Z',
].map(d => new Path2D(d));

// Every ten levels of Coin value mints the next metal. Each ramp runs from the
// outline to the highlight: edge, shade, dark, mid, light, shine, white.
export const METALS = [
  ['Gold', '#832a07','#cb5005','#ff9200','#ffbf0b','#ffe741','#fff586','#fffef8'],
  ['Sapphire', '#182181','#2633c9','#2b63ff','#13baff','#49e4ff','#bcffff','#fff'],
  ['Ruby', '#871447','#be1057','#f02765','#ff4766','#ff8e95','#ffcfca','#fff'],
  ['Emerald', '#05492c','#077a3c','#0fae4e','#2fd75f','#8ff57c','#dbffb8','#fcfff2'],
  ['Amethyst', '#3b1180','#5b20b4','#7f38e6','#a566ff','#cd9cff','#efd9ff','#fff'],
  ['Copper', '#5b1a10','#93301a','#cd5427','#f58145','#ffb07a','#ffdcbd','#fffaf4'],
  ['Turquoise', '#054a55','#04757b','#06a7a2','#25d8c6','#80f7e0','#d6fff6','#fff'],
  ['Rose', '#83144f','#bb1f75','#ec43a2','#ff7ac2','#ffb2dd','#ffe3f2','#fff'],
  ['Silver', '#35456a','#5b7499','#86a1c2','#b5cee4','#def0fb','#f7fdff','#fff'],
  ['Obsidian', '#070c20','#131a36','#232c50','#39466f','#5d6fa6','#ffd24a','#fff6bf'],
  ['Opal', '#55539c','#8b86d8','#a9b7f5','#b5ece9','#ffd9f1','#fff3cf','#fff'],
  ['Ember', '#3a0713','#86121b','#d23414','#ff7a17','#ffd04a','#fff6a8','#fff'],
];
const slate = ['Slate', '#233553','#334663','#44617c','#6588a0','#90b4ce','#b1ccd8','#d7eef8'];
export const ramp = metal => metal < 0 ? slate : METALS[metal % METALS.length];

export function token(c, metal, stamp=0, tilt=1) {
  const [, edge,shade,dark,mid,light,shine,white] = ramp(metal);
  const lap = metal < 0 ? 0 : Math.min(3, Math.floor(metal / METALS.length));
  const w = Math.max(0.12,tilt), depth = 2 + 4*(1-w);
  c.save();
  c.translate(-depth*0.42,-0.65);
  const side = vgrad(c,-14,30,shade,light,mid,dark,shade,edge);
  for (let t=depth;t>=0;t-=0.9) {
    oval(c,t,t/depth*1.6,w*13.6,13.6,side,ink,2.65);
  }
  for (let t=depth;t>=0;t-=0.7) oval(c,t,t/depth*1.6,w*13.6,13.6,side);
  for (let a=0.25; a<Math.PI*0.86; a+=0.23) {
    const x = Math.sin(a)*w*13.5, y = Math.cos(a)*13.5;
    line(c,[x,y,x+depth*.92,y+1.35],shade,0.85);
  }
  c.scale(w,1);
  const rim = grad(c,-10,-11,9,12,white,shine,mid,white,light,dark,light);
  disc(c,0,0,13.6,rim,edge,0.8);
  disc(c,0,0,12.65,null,shine,0.9);
  // Metals come round again after Ember, with a beaded rim.
  for (let i=0;i<lap*8;i++) disc(c,Math.cos(TAU*i/lap/8)*11.95,Math.sin(TAU*i/lap/8)*11.95,1.15,white,shade,.6);
  disc(c,0,0,10.3,vgrad(c,-10,20,shade,dark,mid,light),shade,0.95);
  c.beginPath(); c.arc(0,0.5,10,0.27,2.8);
  c.strokeStyle=shine; c.lineWidth=1.1; c.stroke();
  const shape = stamps[stamp] ?? stamps[0];
  c.translate(0,1.15);
  c.strokeStyle = edge; c.lineWidth = 1.6; c.stroke(shape);
  c.fillStyle = shade; c.fill(shape);
  c.translate(0,-1.55);
  c.strokeStyle = shade; c.lineWidth = 1.7; c.stroke(shape);
  c.fillStyle = grad(c,-3,-7,2,7,white,shine,light,mid); c.fill(shape);
  c.strokeStyle=shine; c.lineWidth=0.88; c.stroke(shape);
  if (stamp===0) {
    line(c,[0,-7,0,0,-2,-2.8],null,0,white);
    line(c,[0,0,7,-2,3.5,1.7,4.5,6.9],null,0,mid);
    line(c,[0,0,-4.5,6.9,0,4.5],null,0,dark);
  }
  c.beginPath(); c.arc(0,0,12,-2.65,-2.02);
  c.strokeStyle=white; c.lineWidth=2; c.stroke();
  c.restore();
}

export function coinSprite(metal=0,stamp=0,tilt=1,scale=3) {
  return sprite(36,36,scale,c=>{ c.translate(18,18); token(c,metal,stamp,tilt); });
}
// A handful of pre-drawn edge views keep the stamped faces cheap at high rates.
// Heavy coins get their own, sharper set.
const FRAMES = 10;
export class Faces {
  constructor(stamp) { this.stamp = stamp; this.sets = new Map(); }
  get(metal, frame, big) {
    const key = metal * 2 + big;
    let set = this.sets.get(key);
    if (!set) {
      if (this.sets.size > 9) this.sets.delete(this.sets.keys().next().value);
      this.sets.set(key, set = []);
    }
    return set[frame] ??= coinSprite(metal, this.stamp, .15 + .85 * frame / (FRAMES - 1), big ? 6 : 3);
  }
}

// ---- Icon atlas ----------------------------------------------------------
const icons = [
  'boxing', 'belts', 'wind', 'bass', 'stars', 'blade',
  'encore', 'lucky', 'hammer', 'kick', 'oil', 'storm',
  'haggle', 'pick', 'polish', 'capsule', 'ingot', 'vault',
  'twin', 'hopper', 'feed', 'steady', 'alloy', 'luck',
  'dividend', 'furnace', 'spring', 'floors', 'head', 'bracket',
  'choice', 'shelf', 'night', 'press', 'piggy', 'mechanic',
];
export const atlas = new Image();
atlas.src = './art/icons.webp';
export function icon(id) {
  const el = document.createElement('i'), n = icons.indexOf(id);
  el.className = 'icon';
  el.style.setProperty('--x', n % 6);
  el.style.setProperty('--y', Math.floor(n / 6));
  return el;
}
export function drawIcon(c, id, x, y, size) {
  const n = icons.indexOf(id), cell = atlas.naturalWidth / 6;
  if (cell) c.drawImage(atlas, n % 6 * cell, Math.floor(n / 6) * cell, cell, cell, x - size / 2, y - size / 2, size, size);
}

export function blade(gold=false) {
  return sprite(82,82,3,c=>{
    c.translate(41,41);
    for (let pass=0;pass<2;pass++) {
      c.beginPath();
      for(let i=0;i<10;i++) {
        c.rotate(TAU/10);
        c.lineTo(29,-5); c.lineTo(37,-12);
        c.quadraticCurveTo(36,1,29,8);
      }
      c.closePath();
      const surface = gold ? grad(c,-22,-29,25,27,'#a64a0a','#ffc62e','#fffbe0','#ffb01c','#c96a0c','#fff3a0','#e98b16')
        : grad(c,-22,-29,25,27,'#385074','#adc5de','#fff','#90a7c3','#516588','#eff9ff','#7096b3');
      paint(c,pass?surface:gold?'#5b2509':'#213049',pass?gold?'#fff7c2':'#f7fcff':ink,pass?0.9:3);
      c.translate(0,-1.7);
    }
    const brushed = c.createConicGradient?.(0,0,0);
    if (brushed) {
      (gold ? ['#ffc534','#fffbd9','#d9820f','#ffe887','#eb9a18','#b05c08','#fff0a3','#ffc534']
        : ['#9bb8d5','#f9feff','#7a8dab','#e5edf6','#7993b8','#526581','#d8e7f3','#9bb8d5']).forEach((k,i)=>brushed.addColorStop(i/7,k));
    }
    disc(c,0,0,28,brushed || (gold ? '#ffc534' : '#a5bbd3'),gold ? '#b86d10' : '#7183a9',1);
    disc(c,0,0,23,null,'#ffffff8f',0.85);
    disc(c,0,0,16,'#314869','#eefbff',1.4);
    disc(c,0,0,12,vgrad(c,-12,24,'#45597b','#172540','#465773'),ink,1.4);
    bolt(c,0,0,7);
  });
}
