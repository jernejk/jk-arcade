import {WIDTH as W, HEIGHT, GRIND, punchX} from './mill.mjs';
import {TAU, grad, hgrad, vgrad, ink, line, oval, box, disc, bolt, brass, copper, silver, gear, sprite} from './art.mjs';

const walls = {
  mint: ['#094950','#19a397','#44c5ae','#148c88','#096772'],
  coral: ['#782d61','#d36483','#f7979c','#da6f8b','#ac467a'],
  blue: ['#153f7e','#2976bf','#52c3e5','#398fd2','#234b91'],
  honey: ['#803f24','#d97b28','#ffbb4a','#e6912d','#a74a1e'],
  violet: ['#332772','#7254b3','#a880e6','#7452c5','#472483'],
};
const frame = '#48231d';
const shadow = '#0d193d45';

function insetGear(c,x,y,r,count,angle) {
  c.save();
  c.translate(x,y); c.rotate(angle);
  for(const [offset,color] of [[2,'#b5ffff19'],[0,'#04365420']]) {
    c.save(); c.translate(0,offset);
    gear(c,0,0,r,count,0,null,color,0.14);
    disc(c,0,0,r*0.71,null,color,2.5);
    disc(c,0,0,r*0.27,null,color,2);
    for (let j=0;j<6;j++) {
      c.rotate(TAU/6);
      box(c,-r*.17,r*.36,r*.34,r*.22,r*.08,color);
    }
    c.restore();
  }
  c.restore();
}

function wall(c,h,board) {
  const colors = walls[board.wall];
  box(c,0,0,W,h,0,vgrad(c,0,h,...colors));
  const light = c.createRadialGradient(195,h*0.35,0,195,h*0.35,h*.68);
  light.addColorStop(0,'#d2ffdb33'); light.addColorStop(1,'#00122b20');
  box(c,0,0,W,h,0,light);
  // Rolled sheet metal, lap joints and rivets.
  c.save();
  for(let x=-h;x<W;x+=24) line(c,[x+0,h,x+h,0],'#fffede07',8);
  for (const [x1,y1,x2,y2] of [[0,h*.338,W,h*.338],[0,h*.67,W,h*.67],
    [W*.56,0,W*.56,h*.338],[W*.34,h*.338,W*.34,h*.67],[W*.65,h*.67,W*.65,h]]) {
    line(c,[x1+1.4,y1+1.6,x2+1.4,y2+1.6],'#ebffff22',1.6);
    line(c,[x1,y1,x2,y2],'#07234235',1.5);
    for(let i=0;i<6;i++){
      const t=(i+.42)/6, x=x1+(x2-x1)*t+(x1===x2?8:0), y=y1+(y2-y1)*t+(y1===y2?8:0);
      disc(c,x,y+1.3,2.6,'#d9ffff42');
      disc(c,x,y,2.6,'#06264635');
    }
  }
  c.restore();
  insetGear(c,-8,h*.44,77,15,.35);
  insetGear(c,80,h*.56,38,10,0);
  insetGear(c,W-4,h*.77,98,17,0);
  insetGear(c,W-48,h*.06,69,14,0.45);
  insetGear(c,W-128,h*.178,35,10,0.35);
  // Fall markers are part of the casting.
  board.rows.forEach((row,i)=>{
    if (row.bumper) return;
    const x = row.dir === 1 ? (W+row.width)/2 : (W-row.width)/2;
    const y = h*row.y/HEIGHT;
    for(let j=0;j<(i===2?1:2);j++) {
      const a=y+1+j*14;
      line(c,[x-12,a,x,a+7,x+12,a],'#052c493d',6.5);
      line(c,[x-12,a-1.6,x,a+5.4,x+12,a-1.6],'#e1ffec6a',5);
    }
  });
  box(c,0,0,W,h,0,hgrad(c,0,W,[0,'#0d1f497f'],[.056,'#0d1f4900'],[.944,'#0d1f4900'],[1,'#0d1f497f']));
  box(c,0,0,W,h,0,vgrad(c,0,h,[0,'#05133370'],[.08,'#06153300'],[.87,'#08203900'],[1,'#051332af']));
}

function shelf(c,w,belt) {
  // Enamel supports with an illuminated brass lip and rubber feet.
  const t = belt ? 20 : 3, bottom = 44;
  box(c,-20,t+5,w+25,bottom-t+6,[0,12,13,0],shadow);
  box(c,-20,t-2,w+20,bottom-t+2,[0,8,10,0],vgrad(c,t,bottom-t,
    '#fff1a9','#ffba3c','#f89725','#ed7d18','#d45d10','#993713'),frame,2.6);
  box(c,-12,t+2,w+8,Math.max(4,bottom-t-6),[0,5,8,0],null,'#ffce5899',1.7);
  line(c,[0,t+3,w-7,t+3],'#ffef9a',1.6);
  if (!belt) {
    box(c,-8,-1,w+8,9,[0,5,4,0],vgrad(c,0,9,'#ffed9d','#ffb432','#d96b0b'),frame,1.6);
    line(c,[0,.7,w-6,.7],'#fff5c0',1.6);
    for (let i=6; i<w-25; i+=20) {
      line(c,[i,1,i+6,6],'#f27f1266',3);
    }
    for (const x of [26,w-30]) {
      for (let i=-1;i<=1;i++) box(c,x-8,26+i*6,16,3,1.4,'#8b3919bf');
    }
  } else {
    box(c,3,-.7,w-5,24,12,vgrad(c,0,24,'#738795','#344666','#18273b','#536381'),ink,2.5);
    box(c,6,3,w-11,17.5,9,'#162641','#8d9d9d',1);
    const n = Math.round(w/32);
    for(let i=0;i<n;i++){
      const x=16+(w-32)*i/(n-1);
      disc(c,x,12.3,9.3,vgrad(c,3,19,'#bcfdff','#47d5ed','#1276a9','#14537b'),ink,1.3);
      disc(c,x,12.3,6.3,'#174977','#a0ffff',.8);
      disc(c,x,12.3,3.4,vgrad(c,9,7,'#ffffff','#87a8cd','#54728a'),ink,.9);
    }
    line(c,[7,24,w-9,24],'#ffffb5',1.5);
    for (let i=0;i<3;i++){
      const x=w-54+i*10;
      line(c,[x,29,x+5,34,x,39],'#b64a0e',3);
      line(c,[x,28,x+5,33,x,38],'#ffda58',2.25);
    }
  }
  bolt(c,13,33,3.8); bolt(c,w-12,33,3.8);
}

function railShadow(c,x) {
  box(c,x-24,-35,61,98,5,shadow);
  oval(c,x+5,63,35,9,shadow);
}

export function room(board,h,scale) {
  return sprite(W,h,scale,c=>{
    wall(c,h,board);
    railShadow(c,board.pipe);
    for (const row of board.rows) {
      c.save();
      c.translate(row.dir === 1 ? 0 : W,row.y*h/HEIGHT);
      c.scale(row.dir,1);
      shelf(c,row.width,row.type==='belt');
      if(row.type !== 'belt') {
        box(c,-5,-46,24,45,5,shadow);
        box(c,-10,-46,24,43,5,hgrad(c,-10,24,...silver),ink,2.1);
        box(c,8,-49,8,49,2,vgrad(c,-49,49,...silver),ink,1.4);
      }
      c.restore();
    }
    const grate = GRIND*h/HEIGHT;
    box(c,0,grate+2,W,h-grate+2,1,vgrad(c,grate,h-grate,'#152738','#030b22'));
    line(c,[0,grate+1,W,grate+1],'#0d172e',3);
    for(let x=0; x<W; x+=10) line(c,[x,grate+4,x,grate+33],'#dc7425',1);
  });
}

export function pipeSprite() {
  return sprite(92,105,3,c=>{
    c.translate(46,0);
    box(c,-24,-8,48,90,0,hgrad(c,-24,48,...brass),frame,2.6);
    line(c,[-13,0,-13,76],'#ffffdbb5',1.5);
    line(c,[17,0,17,76],'#dd6711cc',2);
    for (const y of [12,28]) {
      box(c,-28,y,56,9,3,hgrad(c,-28,56,...copper),frame,1.7);
      line(c,[-25,y+1,24,y+1],'#ffed938f',1.7);
    }
    box(c,-26,67,52,7,2,hgrad(c,-26,52,...copper),frame,1.6);
    oval(c,0,90,34,11,'#9f3a07',frame,2.2);
    box(c,-34,70,68,20,5,hgrad(c,-34,68,...brass),frame,2);
    line(c,[-29,72,28,72],'#fffbd8a8',1.5);
    oval(c,0,89,34,9.3,hgrad(c,-34,68,'#b85408','#fff689','#ffc621','#db6712','#ffaf28'),frame,1.6);
    oval(c,0,89,27,6.5,vgrad(c,82,13,'#381220','#7f3406','#d58007'),'#ffed7d',1.4);
    oval(c,0,89,21,4.2,'#33142c');
    for (const x of [-29,29]) bolt(c,x,79,2.1);
  });
}

function punch(c,w,phase,img) {
  const front = punchX(w,phase);
  const top = -23, distance = Math.max(0.4,front - 63);
  box(c,12,top-5,distance+3,10,2,vgrad(c,top-5,10,...silver),ink,1.1);
  const stretch = distance / 6;
  if (stretch > 0.6) {
    for (let i=0;i<6;i++) {
      for (const s of [-1,1]) {
        const x = 12 + i*stretch;
        const link = [x,top + s*8, x+stretch, top - s*8];
        line(c,link,ink,5.5); line(c,link,'#8d98ae',3.9);
        line(c,[x,top+s*8-.7,x+stretch,top-s*8-.7],'#e6f1ff',1.35);
      }
      bolt(c,12+(i+.5)*stretch,top,2.4);
    }
  }
  const squash = phase > 0.16 && phase < 0.29 ? 0.94 : 1;
  oval(c,front-24,0,28,3,shadow);
  c.save(); c.translate(front,-45);
  c.scale(-squash,1);
  if (img.complete && img.naturalWidth) c.drawImage(img,-1,-1,57,47);
  else {
    box(c,0,0,47,43,19,'#e43137',ink,2);
    box(c,40,5,15,32,5,'#f35725',ink,2);
  }
  c.restore();
  if (phase < 0.17) {
    for(let i=0;i<3;i++) {
      const x = front-66, y = -50-i*5;
      if(x > 24) line(c,[x-13,y,x+14+i*4,y],'#fffdd5aa',1.8);
    }
  }
}

function fan(c,phase) {
  box(c,4,-55,36,52,7,hgrad(c,4,36,...silver),ink,2);
  box(c,11,-56,16,54,3,hgrad(c,11,16,...copper),frame,1.4);
  box(c,31,-61,15,63,5,hgrad(c,31,15,...silver),ink,2);
  oval(c,43,-30,9,29,'#152b47','#9ec6d5',2);
  c.save();
  c.translate(43,-30); c.scale(.31,1);
  c.rotate(TAU*phase*4);
  for(let i=0;i<4;i++) {
    oval(c,0,-15,6,11,'#63eeff','#2187bb',2);
    c.rotate(TAU/4);
  }
  disc(c,0,0,6,'#ffcc36'); c.restore();
  for(let i=0;i<5;i++){
    const t = (phase*3 + i*0.433) % 1;
    c.globalAlpha = (phase<.43?.8:.22)*(1-t);
    const x = 46 + 145*t, y = -57 + i*10 + 5*Math.sin(t*TAU);
    c.beginPath(); c.moveTo(x,y);
    c.bezierCurveTo(x+15,y+6,x+50,y-10,x+63,y);
    c.strokeStyle='#ebffff'; c.lineWidth=2.5; c.stroke();
  }
  c.globalAlpha=1;
}

function speaker(c,phase) {
  const beat = Math.max(0,1-phase*4);
  box(c,0,-69,45,69,6,hgrad(c,0,45,'#1b2244','#5e728c','#222d50','#111b39'),ink,2.5);
  box(c,8,-68,37,66,5,vgrad(c,-68,66,'#ffe068','#ed9021','#b35017'),frame,1.6);
  for(const [y,r] of [[-51,11],[-22,16]]){
    const b = r+beat*2;
    disc(c,27,y,b,'#131630','#fff19c',1);
    disc(c,27,y,b-3,vgrad(c,y-b,2*b,'#0b1235','#445891','#1b2a55'),ink);
    disc(c,27,y,b*.4,vgrad(c,y-b/2,b,'#ff8bdf','#aa2c7f'),ink);
  }
  for(let i=0;i<4;i++){
    const t = (phase + i*.21)%1, x = 55+t*145, y = -38-t*19+Math.sin(t*12)*10;
    c.globalAlpha = 1-t;
    oval(c,x,y,5,3.5,'#ffe581','#9c4b27',1);
    line(c,[x+4,y,x+4,y-14,x+10,y-11],'#ffe581',2.8);
  }
  c.globalAlpha=1;
}

export function device(c,row,phase,img,level) {
  if(level) {
    // A row of recessed lamps records the motor upgrades on the casting.
    const count=Math.min(level,5);
    const light = ['#8affc4','#8dfdff','#f2aaff','#fff881'][Math.min(3,Math.floor((level-1)/5))];
    for(let i=0;i<count;i++) {
      const x=24+i*6.6;
      box(c,x,29,5.8,8.8,1.5,'#44271d');
      box(c,x+1,30,3.8,5.8,1,light);
    }
  }
  if (row.type==='punch') punch(c,row.width,phase,img);
  if (row.type==='fan') fan(c,phase);
  if (row.type==='speaker') speaker(c,phase);
  if (row.type==='belt') {
    const w = row.width;
    c.save();
    c.beginPath(); c.roundRect(3,-1,w-5,24,12); c.clip();
    c.fillStyle='#9cc1cf';
    for (let x=phase*57-60; x<w; x+=19) {
      c.fillRect(x,-1,10,3);
      c.fillRect(w-x-10,21,10,2);
    }
    const n = Math.round(row.width/32);
    for(let i=0; i<n; i++){
      const x=16+(w-32)*i/(n-1);
      const angle = phase*TAU*4;
      const a = Math.cos(angle)*4.8, b = Math.sin(angle)*4.8;
      line(c,[x+a,12.3+b,x-a,12.3-b],level?'#fbff9d':'#7de5ff',1.35);
    }
    c.restore();
  }
}

export function crusherRail() {
  return sprite(W,22,2.5,c=>{
    box(c,-4,1,W+8,24,1,vgrad(c,0,22,'#f8fff3','#7187a4','#273a57','#1d2a42'),ink,2);
    box(c,0,5,W,11,1,'#15233e',ink,1.4);
    for(let x=-6; x<W; x+=22) line(c,[x,15,x+8,5,x+20,5,x+12,15],null,0,'#ffc22d');
    for(const x of [0,W-34]) {
      box(c,x,2,34,19,3,vgrad(c,1,20,'#cdecfd','#678aa7','#405374'),ink,2);
      bolt(c,x+17,11,5);
    }
  });
}

export function bumper() {
  return sprite(50,50,3,c=>{
    oval(c,25,29,19,19,shadow);
    disc(c,25,25,19,vgrad(c,5,41,...brass),ink,2);
    disc(c,25,25,15,vgrad(c,10,30,'#2d4472','#072340'),frame,1);
    disc(c,25,25,12,vgrad(c,11,28,'#a9faff','#4eaeff','#3a53de','#09affd'),'#afffff',1.5);
    const points=[];
    for(let i=0;i<10;i++){
      const a=TAU*i/10-TAU/4, r=i%2?4.8:9.5;
      points.push(25+Math.cos(a)*r,24+Math.sin(a)*r);
    }
    line(c,points,'#94490e',1.7,vgrad(c,15,16,'#ffffef','#fff377','#ffae1c'));
    for(let i=0;i<4;i++) {
      const a=TAU/4*i;
      disc(c,25+Math.cos(a)*17,25+Math.sin(a)*17,1.6,'#ffffe9');
    }
  });
}

export function autoMotor(c,px,y,phase,t) {
  c.save();
  c.translate(px,y-35);
  box(c,-27,-5,54,10,3,vgrad(c,-5,10,...silver),ink,1.4);
  gear(c,0,0,16,10,t,'#f5b12c',frame);
  disc(c,0,0,11.9,'#162b4a','#fff899',1.4);
  c.beginPath(); c.arc(0,0,8,-Math.PI/2,-Math.PI/2+TAU*phase);
  c.lineWidth=3.4; c.strokeStyle='#8affb0'; c.stroke();
  disc(c,0,0,3.8,'#7dff9f');
  c.restore();
}
