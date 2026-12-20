import { WIDTH as W, HEIGHT as H, GRIND, halfHeight, compact } from './mill.mjs';
import {TAU, ink, disc, oval, sparkle, coinSprite, blade} from './art.mjs';
import {room, device, pipeSprite, crusherRail, bumper, autoMotor} from './room.mjs';

const rand = (a,b) => a + Math.random() * (b-a);
const TAU3 = TAU/3;
export class View {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', {alpha:false});
    this.fx = [];
    this.glove = new Image();
    this.glove.src = './art/glove.webp';
    this.pipe = pipeSprite();
    this.teeth = blade();
    this.bar = crusherRail();
    this.pin = bumper();
    this.struck = [-1,-1,-1];
    this.flashes = Array(7).fill(-2);
    this.recoil = -1;
    this.now = 0;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)');
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const factor = Math.min(devicePixelRatio || 1, 3, 1440 / rect.width);
    this.canvas.width = Math.round(rect.width * factor);
    this.canvas.height = Math.round(rect.height * factor);
    this.scale = this.canvas.width/W;
    this.h = this.canvas.height/this.scale;
    this.sy = this.h/H;
    this.board = null;
    this.ctx.lineJoin = this.ctx.lineCap = 'round';
    this.ctx.setTransform(this.scale,0,0,this.scale,0,0);
  }

  changeStamp(stamp) {
    this.stamp = stamp;
    this.faces = {};
    for (const kind of [1,3,8]) {
      this.faces[kind] = Array.from({length:10},(_,i)=>coinSprite(kind,stamp,0.15+0.85*i/9));
    }
  }

  emit(e) {
    const t = this.now;
    if(e.type==='drop') this.recoil=t;
    if(e.type==='grind') {
      const blade = Math.min(6,Math.floor(e.x*7/W));
      this.flashes[blade] = t;
      // Neighbouring payouts share a label when a pile reaches the same blade.
      const prior = this.fx.findLast(p=>p.type==='number' && t-p.t<.37 && Math.abs(p.x-e.x)<74);
      if (prior) {
        prior.amount += e.amount;
        prior.kind = Math.max(prior.kind,e.kind);
      } else {
        this.fx.push({type:'number', x:Math.max(38, Math.min(W-38,e.x)), y:GRIND, t, duration:.78, amount:e.amount, kind:e.kind});
      }
      if (!this.calm.matches) {
        for(let i=0;i<6;i++) this.fx.push({type:'spark',t,x:e.x,y:GRIND,duration:rand(.2,.43),vx:rand(-128,128),vy:rand(-265,-120),r:rand(1.4,4.7)});
      }
    }
    if(e.type==='stage' || e.type==='shower' || e.type==='upgrade') {
      if(this.calm.matches) return;
      const stage = e.type==='stage';
      const colors = ['#fe4e6e','#ffee64','#6deaff','#a8ff7a','#ff9635','#ffffff'];
      for(let i=0;i<(stage?70:16);i++){
        this.fx.push({type:'confetti',x:i%2?0:W,y:stage?180:95,t,duration:rand(.8,1.6),color:colors[i%6],
          vx:(i%2?1:-1)*rand(60,360),vy:rand(-410,30),r:rand(2,5)});
      }
    }
    if(e.type==='bump') this.struck[e.i]=t;
    if((e.type==='stamp' || e.type==='bump') && !this.calm.matches) this.fx.push({type:'mark',t,x:e.x,y:e.y,duration:.38});
    if (this.fx.length > 220) this.fx.splice(0,this.fx.length - 220);
  }

  draw(mill) {
    const c = this.ctx, h = this.h, sy = this.sy;
    const state = mill.state;
    if(!h) return;
    if(this.board !== mill.board) {
      this.board = mill.board;
      this.back = room(this.board,h,this.scale);
    }
    if(this.stamp !== state.stamp) this.changeStamp(state.stamp);
    const time = this.now = mill.clock;
    const t = this.calm.matches ? 0 : time;
    const idle = !state.started;
    const grind = GRIND*sy;
    c.drawImage(this.back,0,0,W,h);
    for(let i=0;i<3;i++){
      const row = this.board.rows[i];
      c.save();
      c.translate(row.dir>0?0:W,row.y*sy); c.scale(row.dir,1);
      device(c,row,mill.phase[i],this.glove,state.levels[i+3]);
      c.restore();
    }

    for(const pin of mill.pins){
      const since=time-this.struck[pin.i];
      const hit = this.calm.matches ? 0 : Math.max(0,1-since*4);
      const r=25 + hit*4;
      if(hit) disc(c,pin.x,pin.y*sy,22+14*(1-hit),null,'#ddffff',3*hit);
      c.drawImage(this.pin,pin.x-r,pin.y*sy-r,r*2,r*2);
    }
    const px = this.board.pipe;
    for (let i=0;i<mill.coins.length;i++) {
      const coin = mill.coins[i];
      const hh = halfHeight(coin);
      const cY = (coin.y + hh) * sy - hh;
      const x = coin.x;
      const y = cY + (idle && coin.floor < 0 ? 2*Math.sin(t*3+i) : 0);
      if(y < 0 && coin.hits === 0 && Math.abs(x-px)<35) continue;
      if (coin.floor !== -1) oval(c,x+2,y+hh-1,13,2.6,'#0719386b');
      oval(c,x+3,y+3,13,hh*.93,'#0a23492d');
      const bright = Math.cos(coin.flip);
      const face = coin.floor >= 0 ? 5 + 4*Math.abs(bright) : 9*Math.abs(bright);
      const frame = Math.round(face*(1-coin.flat) + coin.flat);
      c.save();
      c.translate(x,y);
      const toSide = Math.atan2(Math.cos(coin.angle), Math.sin(coin.angle));
      c.rotate(coin.angle + (toSide + .095 * Math.cos(coin.x*.08))*coin.flat);
      const img = this.faces[coin.kind][frame];
      for(let stack=0; stack<Math.min(3,coin.count);stack++) c.drawImage(img,-18 - stack*2,-18-stack*3,36,36);
      c.restore();
      if(t && (i%4===0 || coin.kind!==1 || idle)) {
        const phase = Math.max(0,Math.sin(t*2.7+i*1.7))**9;
        if(phase>.07) sparkle(c,x-8,y-hh*.6,phase*9);
      }
    }
    const jump = this.calm.matches ? 0 : Math.max(0,1-(time-this.recoil)*5);
    const mouth = 54*sy-Math.sin(jump*Math.PI)*6;
    c.drawImage(this.pipe,px-46,mouth-89,92,105);
    if (idle) sparkle(c,px-25,mouth-14,6+Math.cos(3*t)*3);
    if (mill.rate) autoMotor(c,px,Math.max(54,mouth),state.autoTime,t*Math.min(3,mill.rate));

    for (let i=0; i<7; i++) {
      const x = (i+.5)*W/7;
      const flash = Math.max(0,1-(time-this.flashes[i])*4);
      const y = grind + 30 - 3*flash;
      if(flash>0) {
        const glow = c.createRadialGradient(x,grind,1,x,grind,44);
        glow.addColorStop(0,'#fff277'); glow.addColorStop(1,'#ff942600');
        c.globalAlpha = flash; disc(c,x,grind,44,glow); c.globalAlpha=1;
      }
      c.save(); c.translate(x,y); c.rotate((i%2 ? -1 : 1)*t*(idle?0.65:4.5)+i*0.3);
      c.drawImage(this.teeth,-41,-41,82,82);
      c.restore();
    }
    c.drawImage(this.bar,0,h-15,W,22);
    if (this.fx.length) {
      this.fx = this.fx.filter(p => time-p.t < p.duration);
      for (const p of this.fx) this.paintEffect(p,time-p.t);
    }
  }

  paintEffect(p,dt) {
    const c=this.ctx, u=dt/p.duration, y=p.y*this.sy;
    c.save();
    c.globalAlpha = Math.min(1,(1-u)*3);
    if(p.type==='number') {
      c.translate(p.x,y-12-u*58);
      const size = this.calm.matches ? 1 : 1+0.23*Math.sin(Math.min(1,u*4)*Math.PI);
      c.scale(size,size);
      c.font="22px Lilita, sans-serif";
      c.textAlign='center';
      const label='+'+compact(p.amount);
      c.strokeStyle=ink; c.lineWidth=4; c.strokeText(label,0,0);
      c.fillStyle = p.kind === 1 ? '#fff57d' : p.kind===8 ? '#ffadbc' : '#93ffff';
      c.fillText(label,0,0);
    } else if(p.type==='confetti') {
      c.translate(p.x+p.vx*dt,y+p.vy*dt+500*dt*dt); c.rotate(dt*7+p.vy);
      c.fillStyle=p.color; c.fillRect(-p.r,-p.r/2,p.r*2,p.r*Math.cos(12*dt));
    } else if(p.type==='mark') {
      for (let i=0;i<3;i++){
        const a = i*TAU3;
        sparkle(c,p.x+(14+u*8)*Math.cos(a),y+(14+u*8)*Math.sin(a)-u*20,5*(1-u),'#fff389');
      }
    } else {
      sparkle(c,p.x+p.vx*dt,y+p.vy*dt+330*dt*dt,p.r*(1-u)+1,'#fff272');
    }
    c.restore();
  }
}
