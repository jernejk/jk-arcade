import {WIDTH as W, HEIGHT as H, GRIND, R, BIG, UNFOLD, halfHeight, layout} from './mill.mjs';
import {compact} from './economy.mjs';
import {TAU, METALS, Faces, ink, disc, oval, line, ramp, sparkle, blade, sprite, drawIcon, vgrad} from './art.mjs';
import {
  autoMotor, bumper, crusherRail, device, doorRadius, doorSprite, doorY, drawShelf, gearSprite, pipeSprite, pitSprite, shelfSprite,
  tierOf, vaultDoor, wallSprite, wheelSprite,
} from './room.mjs';

const rand = (a,b) => a + Math.random() * (b-a);
const clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x));
const smooth = x => { const t = clamp(x); return t*t*(3-2*t); };
const party = ['#fe4e6e','#ffee64','#6deaff','#a8ff7a','#ff9635','#ffffff'];
// Radius, teeth, position and speed of the gears turning inside the wall.
const cogs = [[77,15,-8,.44,.05],[38,10,80,.56,-.1],[98,17,W-4,.77,-.04],[69,14,W-48,.06,.06],[35,10,W-128,.178,-.12]];
const halo = () => sprite(64,64,2,c=>{
  const g = c.createRadialGradient(32,32,4,32,32,32);
  g.addColorStop(0,'#fff6a8'); g.addColorStop(.45,'#ffd23e99'); g.addColorStop(1,'#ff9a1a00');
  disc(c,32,32,32,g);
});

export class View {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', {alpha:false});
    this.glove = new Image();
    this.glove.src = './art/glove.webp';
    this.pipe = pipeSprite();
    this.steel = blade();
    this.gold = blade(true);
    this.bar = crusherRail();
    this.pin = bumper();
    this.halo = halo();
    this.cogs = cogs.map(([r,n]) => gearSprite(r,n));
    this.now = 0;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)');
    this.reset();
    this.resize();
  }
  reset() {
    this.fx = [];
    this.struck = [-9,-9,-9];
    this.lit = [-9,-9,-9];
    this.flashes = Array(7).fill(-9);
    this.said = {};
    this.recoil = -9;
    this.shake = this.wheel = 0;
    this.lift = null;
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
    // Heavy coins shrink a little in a short cabinet, where the floors sit closer together.
    this.fat = Math.min(1,.42+.6*this.sy);
    this.walls = new Map();
    this.shelves = new Map();
    this.pit = pitSprite(this.h-GRIND*this.sy,this.scale);
    this.ctx.lineJoin = this.ctx.lineCap = 'round';
  }
  cached(map,key,limit,make) {
    let item = map.get(key);
    if (!item) {
      if (map.size>=limit) map.delete(map.keys().next().value);
      map.set(key,item = make());
    }
    return item;
  }
  wall(board) {
    const key = [board.wall,board.pipe,...board.rows.map(r=>r.width*r.dir+(r.star?'*':''))].join();
    return this.cached(this.walls,key,3,()=>wallSprite(board,this.h,this.scale));
  }
  shelf(row,level) {
    const tier = tierOf(level);
    return this.cached(this.shelves,[row.type,row.width,tier].join(),12,()=>shelfSprite(row,tier,Math.min(3,this.scale)));
  }

  // ---- Effects ------------------------------------------------------------
  add(type,duration,values) {
    if (this.fx.length>240) this.fx.splice(0,40);
    this.fx.push({type,t:this.now,duration,...values});
  }
  // The same word doesn't pile up when a busy floor repeats itself.
  say(text,x,y,color,size=24,gap=.45) {
    if (this.now-(this.said[text]??-9)<gap) return;
    this.said[text] = this.now;
    this.add('word',.95,{text,x:clamp(x,56,W-56),y,color,size});
  }
  jolt(size) { if (!this.calm.matches) this.shake = Math.min(9,Math.max(this.shake,size)); }
  confetti(n,y) {
    if (this.calm.matches) return;
    for(let i=0;i<n;i++) {
      this.add('confetti',rand(.8,1.6),{x:i%2?0:W,y,color:party[i%6],vx:(i%2?1:-1)*rand(60,360),vy:rand(-410,30),r:rand(2,5)});
    }
  }
  sparks(x,y,n,color='#fff272',power=1) {
    if (this.calm.matches) return;
    for(let i=0;i<n;i++) this.add('spark',rand(.2,.46),{x,y,color,vx:rand(-140,140)*power,vy:rand(-270,-100)*power,r:rand(1.6,4.8)});
  }

  emit(e,mill) {
    const calm = this.calm.matches, mouth = mill.board.pipe;
    switch(e.type) {
      case 'drop': this.recoil = this.now; break;
      case 'load': this.recoil = this.now-.06; break;
      case 'strike':
        this.recoil = this.now;
        if (e.n>2) this.jolt(1+e.size*2.4);
        if (e.perfect) {
          this.say(e.streak>1?'PERFECT ×'+e.streak:'PERFECT!',mouth,118,'#a9ff7a',30,0);
          this.sparks(mouth,60,16,'#d4ff8a',1.4);
          this.add('ring',.45,{x:mouth,y:58,color:'#c8ff7a',r:86});
        }
        break;
      case 'grind': {
        this.flashes[e.blade] = this.now;
        const color = e.golden ? '#ffe34d' : ramp(e.metal)[5];
        // Neighbouring payouts share a label when a pile reaches the same blade.
        const prior = this.fx.findLast(p=>p.type==='number' && this.now-p.t<.37 && Math.abs(p.x-e.x)<74);
        if (prior) {
          prior.amount += e.amount;
          prior.size = Math.max(prior.size,e.r);
          if (e.golden) prior.color = color;
        } else this.add('number',.85,{x:clamp(e.x,38,W-38),y:GRIND,amount:e.amount,color,size:e.r});
        if (calm) break;
        this.add('shred',.24,{x:e.x,metal:e.metal,r:e.r,angle:e.angle});
        this.sparks(e.x,GRIND,e.golden?9:4,e.golden?'#ffe34d':'#fff272',e.golden?1.4:1);
        for(let i=0;i<Math.min(7,2+e.r/6);i++) {
          this.add('flake',rand(.35,.7),{x:e.x+rand(-8,8),y:GRIND,color:ramp(e.metal)[3+i%4],vx:rand(-150,150),vy:rand(-330,-130),
            r:rand(2,3.4+e.r/12),spin:rand(-14,14)});
        }
        if (e.r>22) this.jolt(e.r/14);
        if (e.again) this.add('fly',.7,{x:e.x,metal:e.metal,r:Math.min(BIG,e.r*1.2),to:mouth});
        break;
      }
      case 'bounce':
        if (e.r<=21) break;
        this.jolt(e.r/13);
        if (!calm) for(const s of [-1,1]) this.add('dust',.4,{x:e.x+s*e.r*.6,y:e.y,vx:s*70,r:e.r*.26});
        break;
      case 'bump':
        this.struck[e.i] = this.now;
        if (!calm) this.add('mark',.38,{x:e.x,y:e.y});
        break;
      case 'stamp': if (!calm && this.fx.length<150) this.add('mark',.3,{x:e.x,y:e.y}); break;
      case 'knockout':
        if (!calm && this.now-(this.said.pow??-9)>.5) {
          this.said.pow = this.now;
          this.add('pow',.5,{x:e.x,y:e.y-14,turn:rand(-.25,.25)});
          this.jolt(1.6);
        } else this.sparks(e.x,e.y,5,'#ffd36b');
        break;
      case 'double': this.say('×2',e.x,e.y-12,'#bff6ff',20,.3); break;
      case 'beat': {
        const row = mill.board.rows[e.i];
        if (!calm) this.add('ring',.4,{x:row.dir>0?27:W-27,y:row.y-22,color:'#ffb8f0',r:60+e.size*7});
        break;
      }
      case 'shower': {
        const storm = e.cause==='storm';
        this.add('beam',1.1,{});
        this.say(storm?'ZAP!':'COIN SHOWER!',W/2,150,storm?'#9fe8ff':'#ffe34d',storm?26:36,2);
        break;
      }
      case 'upgrade': {
        const floor = e.spec.index-3, row = mill.board.rows[floor];
        if (row) {
          this.lit[floor] = this.now;
          if (!e.automatic && !calm) for(let i=0;i<7;i++) {
            this.add('spark',rand(.3,.6),{x:row.dir>0?rand(20,row.width):W-rand(20,row.width),y:row.y,color:'#fff5a8',vx:0,vy:-130,r:rand(3,6)});
          }
        }
        if (e.metal !== null) {
          this.say(METALS[e.metal%METALS.length][0].toUpperCase()+' COINS!',mouth,112,ramp(e.metal)[5],27,0);
          this.sparks(mouth,56,18,ramp(e.metal)[6],1.5);
        } else if (e.spec.big && row) this.say('BONUS ×2!',row.dir>0?130:W-130,row.y-26,'#fff08a',25,0);
        break;
      }
      case 'smash':
        this.jolt(3);
        this.say('OINK!',e.x,e.y-20,'#ffd84a',32,0);
        this.sparks(e.x,e.y,22,'#ffe887',1.8);
        for(let i=0;i<9 && !calm;i++) {
          this.add('flake',rand(.5,.9),{x:e.x,y:e.y,color:['#ffcf38','#ff9d1c','#fff0a0'][i%3],vx:rand(-240,240),vy:rand(-380,-60),r:rand(5,9),spin:rand(-12,12)});
        }
        break;
      case 'clear':
        this.lift = null;
        if (e.vault) this.jolt(4);
        this.confetti(e.vault?90:46,e.vault?230:180);
        break;
    }
  }
  // The door bursts open partway through a vault's longer stage change.
  burst(metal) {
    this.jolt(8);
    this.add('flash',.5,{});
    if (this.calm.matches) return;
    for(let i=0;i<42;i++) {
      const a = rand(0,TAU), v = rand(120,560);
      this.add('coin',rand(.8,1.5),{x:W/2,y:doorY(this.h)/this.sy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,metal,r:rand(9,17),spin:rand(4,13)});
    }
  }

  // ---- Frame --------------------------------------------------------------
  draw(mill,dt=0) {
    const c = this.ctx, h = this.h, sy = this.sy, {run,ever,board} = mill;
    if(!h) return;
    const now = this.now += dt, calm = this.calm.matches, t = calm ? 0 : now, idle = !ever.started;
    if(this.faces?.stamp !== run.stamp) this.faces = new Faces(run.stamp);
    this.shake *= Math.exp(-dt*11);
    if (this.shake<.15) this.shake = 0;
    c.setTransform(this.scale,0,0,this.scale,this.shake*Math.sin(now*83)*this.scale,this.shake*Math.sin(now*67+1)*this.scale);

    // Between stages the old wall rides up and the next one follows from below.
    const s = mill.shift;
    let px = board.pipe;
    if (!s) this.lift = null;
    else if (!this.lift) this.lift = {old:s.swapped ? null : board,next:s.swapped ? board : layout(run.stage,run.fitted,mill.bonus.stars),burst:s.swapped};
    if (this.lift?.old && !calm) {
      const {old,next} = this.lift, ride = smooth((s.t-s.out+.34)/.66);
      if (ride<1) this.scene(mill,old,-ride*h,1,t,dt,s);
      if (ride>0) this.scene(mill,next,(1-ride)*h,0,t,dt,null);
      px = old.pipe+(next.pipe-old.pipe)*ride;
    } else {
      const closing = s && !s.swapped;
      this.scene(mill,board,0,closing ? 1 : run.progress/mill.goal,t,dt,closing ? s : null);
    }
    if (s?.vault && !this.lift.burst && s.t>.62) { this.lift.burst = true; this.burst(mill.metal); }

    for(let i=0;i<3;i++) this.floor(mill,i,s,now);
    for(const pin of mill.pins) {
      const hit = calm ? 0 : Math.max(0,1-(now-this.struck[pin.i])*4), r = (25+hit*4)*(1-this.folded(s,pin.i));
      if (r<1) continue;
      if(hit) disc(c,pin.x,pin.y*sy,22+14*(1-hit),null,'#ddffff',3*hit);
      c.drawImage(this.pin,pin.x-r,pin.y*sy-r,r*2,r*2);
    }
    if (mill.piggy) this.crane(mill.piggy);
    this.coins(mill,px,idle,t);
    this.press(mill,px,idle,now,t);

    const grind = GRIND*sy, golden = mill.golden;
    c.drawImage(this.pit,0,grind,W,h-grind);
    this.fx = this.fx.filter(p => now-p.t < p.duration);
    for (const p of this.fx) if (p.type==='shred') this.effect(p,now-p.t);
    for (let i=0;i<7;i++) {
      const x = (i+.5)*W/7, flash = Math.max(0,1-(now-this.flashes[i])*4), y = grind+30-3*flash;
      if(flash>0 || i===golden) {
        c.globalAlpha = Math.max(flash,i===golden?.45+.2*Math.sin(t*5):0);
        c.drawImage(this.halo,x-46,grind-46,92,92);
        c.globalAlpha = 1;
      }
      c.save(); c.translate(x,y); c.rotate((i%2 ? -1 : 1)*t*(idle?0.65:4.5)+i*0.3);
      c.drawImage(i===golden?this.gold:this.steel,-41,-41,82,82);
      c.restore();
    }
    c.drawImage(this.bar,0,h-15,W,22);
    for (const p of this.fx) if (p.type!=='shred') this.effect(p,now-p.t);
    if (this.molten) this.melt(this.molten,dt);
  }

  // The wall, its gears and any vault door, drawn at an offset while the lift moves.
  scene(mill,board,y,progress,t,dt,s) {
    const c = this.ctx, h = this.h;
    c.save(); c.translate(0,y);
    c.drawImage(this.wall(board),0,0,W,h);
    if (!board.vault) {
      cogs.forEach(([r,,x,at,speed],i) => {
        c.save(); c.translate(x,at*h); c.rotate(i*.35+t*speed*(mill.ever.started?1:.4));
        c.drawImage(this.cogs[i],-r-4,-r-4,r*2+8,r*2+8);
        c.restore();
      });
    } else {
      this.door ??= {door:doorSprite(),wheel:wheelSprite()};
      const open = s ? smooth((s.t-.5)/.55) : 0;
      this.wheel += (progress*TAU*1.6-this.wheel)*Math.min(1,dt*7);
      vaultDoor(c,h,this.door,progress,this.wheel+(s ? s.t*s.t*9 : 0),open,s ? .5*clamp(1-Math.abs(s.t-.35)*3) : 0);
      // Keep the coins in front easy to read.
      if (!s) disc(c,W/2,doorY(h),doorRadius(h)*1.05,'#1a254b59');
    }
    c.restore();
  }
  // How far a floor has slid into the cabinet wall.
  folded(s,i) {
    if (!s) return 0;
    const f = s.swapped ? 1-smooth((s.t-s.out-i*.05)/(UNFOLD-.12)) : smooth((s.t-i*.05-(s.vault?.08:0))/.36);
    return this.calm.matches ? Math.round(f) : f;
  }
  floor(mill,i,s,now) {
    const c = this.ctx, row = mill.board.rows[i], fold = this.folded(s,i), level = mill.run.levels[i+3];
    if (fold>=1) return;
    c.save();
    c.translate(row.dir>0?0:W,row.y*this.sy); c.scale(row.dir,1);
    c.translate(-fold*(row.width+34),0);
    drawShelf(c,this.shelf(row,level),row);
    device(c,row,mill.phase[i],this.glove,level);
    const glow = 1-(now-this.lit[i])*3;
    if (glow>0) {
      c.globalAlpha = glow*.6;
      c.beginPath(); c.roundRect(-10,1,row.width+8,43,[0,8,10,0]); c.fillStyle = '#fffbd0'; c.fill();
      c.globalAlpha = 1;
    }
    c.restore();
  }

  // A coin's drawn size. Ordinary change always keeps its full radius.
  size(r) { return r/R*(1+(this.fat-1)*clamp((r-R)/8)); }
  coins(mill,px,idle,t) {
    const c = this.ctx, sy = this.sy;
    for (let i=0;i<mill.coins.length;i++) {
      const coin = mill.coins[i], k = this.size(coin.r), hh = halfHeight(coin), half = hh*k*R/coin.r, x = coin.x;
      const y = (coin.y+hh)*sy-half+(idle && coin.floor<0 ? 2*Math.sin(t*3+i) : 0);
      if(y<0 && coin.hits===0 && Math.abs(x-px)<35) continue;
      if (coin.floor!==-1) oval(c,x+2,y+half-1,13*k,2.6*k,'#0719386b');
      oval(c,x+3,y+3,13*k,half*.93,'#0a23492d');
      if (coin.glow) {
        c.globalAlpha = .3+.16*coin.glow;
        c.drawImage(this.halo,x-30*k,y-30*k,60*k,60*k);
        c.globalAlpha = 1;
      }
      const bright = Math.abs(Math.cos(coin.flip)), face = coin.floor>=0 ? 5+4*bright : 9*bright;
      const img = this.faces.get(coin.metal,Math.round(face*(1-coin.flat)+coin.flat),k>1.4);
      c.save();
      c.translate(x,y);
      if (coin.encore && coin.floor<0) this.wings(k,t*15+i);
      const toSide = Math.atan2(Math.cos(coin.angle), Math.sin(coin.angle));
      c.rotate(coin.angle+(toSide+.095*Math.cos(x*.08))*coin.flat);
      for(let n=Math.min(3,coin.stack)-1;n>=0;n--) c.drawImage(img,(-18-n*2)*k,(-18-n*3)*k,36*k,36*k);
      c.restore();
      if(t && (i%4===0 || idle || coin.r>R)) {
        const phase = Math.max(0,Math.sin(t*2.7+i*1.7))**9;
        if(phase>.07) sparkle(c,x-8*k,y-half*.6,phase*9*k);
      }
    }
  }
  wings(k,beat) {
    const c = this.ctx;
    for (const s of [-1,1]) {
      c.save(); c.scale(s*k,k); c.translate(10,-5); c.rotate(-.35+.45*Math.sin(beat));
      for (const [length,turn] of [[21,-.35],[17,.05],[12,.42]]) {
        c.save(); c.rotate(turn); oval(c,length*.55,0,length*.6,4.4,'#ffffff','#5d84b8',1.1); c.restore();
      }
      c.restore();
    }
  }

  // ---- The press ----------------------------------------------------------
  // Loaded coins fuse into one heavier coin at the mouth of the pipe.
  press(mill,px,idle,now,t) {
    const c = this.ctx, l = mill.loading, b = mill.bonus, calm = this.calm.matches;
    const jump = calm ? 0 : Math.max(0,1-(now-this.recoil)*5), mouth = 54*this.sy-Math.sin(jump*Math.PI)*6;
    let wide = 1;
    if (l?.n) {
      const size = l.n===1 ? 0 : .25+.75*(l.n-1)/(b.capacity-1), ready = l.n>=b.capacity && l.full<=b.window;
      const k = this.size(R+(BIG-R)*size), r = R*k, rattle = calm ? 0 : size*1.7;
      wide = 1+.07*size+(calm ? 0 : .02*Math.sin(now*46)*size);
      const x = px+rattle*Math.sin(now*71), y = mouth+4+r*.62+rattle*Math.cos(now*59);
      if (ready || size>.5) {
        c.globalAlpha = ready ? .95 : .4*size;
        c.drawImage(this.halo,x-r*2.1,y-r*2.1,r*4.2,r*4.2);
        c.globalAlpha = 1;
      }
      c.drawImage(this.faces.get(mill.metal,9,k>1.4),x-18*k,y-18*k,36*k,36*k);
      if (ready) {
        // The ring closes as the perfect moment runs out.
        disc(c,x,y,r+27-20*l.full/b.window,null,'#c9ff7d',5);
        disc(c,x,y,r+6,null,'#ffffffcc',2.5);
      }
    }
    c.save();
    c.translate(px,0); c.scale(wide,1);
    c.drawImage(this.pipe,-46,mouth-89,92,105);
    c.restore();
    if (idle) sparkle(c,px-25,mouth-14,6+Math.cos(3*t)*3);
    if (b.rate) autoMotor(c,px,Math.max(54,mouth),mill.run.autoTime,t*Math.min(3,b.rate));
  }
  // A trolley carries the piggy bank. The bank itself is a button over the canvas.
  crane(p) {
    const c = this.ctx, y = p.y*this.sy-30;
    line(c,[p.x,-5,p.x,y],ink,4.4); line(c,[p.x,-5,p.x,y],'#a9bcd8',2);
    c.beginPath(); c.arc(p.x,y+6,6,-TAU/4,TAU*.42);
    c.strokeStyle = ink; c.lineWidth = 6; c.stroke();
    c.strokeStyle = '#ffce3b'; c.lineWidth = 3; c.stroke();
  }

  letter(text,size,fill) {
    const c = this.ctx;
    c.font = size+'px Lilita, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.strokeStyle = ink; c.lineWidth = size*.2; c.strokeText(text,0,0);
    c.fillStyle = fill; c.fillText(text,0,0);
  }
  effect(p,dt) {
    const c = this.ctx, u = dt/p.duration, y = (p.y??0)*this.sy, calm = this.calm.matches;
    const pop = calm ? 1 : 1+.28*Math.sin(Math.min(1,u*4)*Math.PI);
    c.save();
    c.globalAlpha = Math.min(1,(1-u)*3);
    switch(p.type) {
      case 'number':
        c.translate(p.x,y-14-u*(calm?20:58)); c.scale(pop,pop);
        this.letter('+'+compact(p.amount),p.size>22?30:p.size>16?25:21,p.color); break;
      case 'word':
        c.translate(p.x,y-u*(calm?0:26)); c.scale(pop,pop); if (!calm) c.rotate(-.05);
        this.letter(p.text,p.size,vgrad(c,-p.size/2,p.size,'#ffffff',p.color,p.color)); break;
      case 'pow': {
        const grow = .6+.55*Math.min(1,u*5);
        c.translate(p.x,y); c.rotate(p.turn); c.scale(grow,grow);
        for (const [r,fill] of [[36,ink],[31,'#ff4a4f'],[22,'#ffe34d']]) {
          c.beginPath();
          for(let i=0;i<20;i++) { const a = TAU*i/20, d = i%2?r*.68:r; c.lineTo(Math.cos(a)*d*1.2,Math.sin(a)*d); }
          c.closePath(); c.fillStyle = fill; c.fill();
        }
        this.letter('POW!',17,'#fff'); break;
      }
      case 'shred': {
        const k = this.size(p.r);
        c.globalAlpha = 1;
        c.translate(p.x+2.6*Math.sin(dt*140),GRIND*this.sy+u*p.r*1.5); c.rotate(p.angle+u*2.4);
        c.drawImage(this.faces.get(p.metal,8,k>1.4),-18*k,-18*k,36*k,36*k); break;
      }
      case 'flake':
        c.translate(p.x+p.vx*dt,y+p.vy*dt+560*dt*dt); c.rotate(p.spin*dt);
        line(c,[-p.r,-p.r*.6,p.r,-p.r*.2,-p.r*.2,p.r*.9],ink,1,p.color); break;
      case 'coin': {
        const k = p.r/R;
        c.translate(p.x+p.vx*dt,y+p.vy*dt+430*dt*dt); c.rotate(dt*p.spin*.4);
        c.drawImage(this.faces.get(p.metal,Math.round(9*Math.abs(Math.cos(dt*p.spin))),false),-18*k,-18*k,36*k,36*k); break;
      }
      case 'fly': {
        const k = this.size(p.r), e = smooth(u), top = 44*this.sy, from = GRIND*this.sy;
        c.globalAlpha = 1;
        c.translate(p.x+(p.to-p.x)*e+Math.sin(u*Math.PI)*46*(p.x<W/2?-1:1),from+(top-from)*e);
        this.wings(k,dt*34);
        c.drawImage(this.faces.get(p.metal,9,k>1.4),-18*k,-18*k,36*k,36*k); break;
      }
      case 'confetti':
        c.translate(p.x+p.vx*dt,y+p.vy*dt+500*dt*dt); c.rotate(dt*7+p.vy);
        c.fillStyle = p.color; c.fillRect(-p.r,-p.r/2,p.r*2,p.r*Math.cos(12*dt)); break;
      case 'mark':
        for (let i=0;i<3;i++) {
          const a = i*TAU/3;
          sparkle(c,p.x+(14+u*8)*Math.cos(a),y+(14+u*8)*Math.sin(a)-u*20,5*(1-u),'#fff389');
        }
        break;
      case 'ring': disc(c,p.x,y,18+(p.r-18)*(1-(1-u)**2),null,p.color,6*(1-u)+.5); break;
      case 'dust': c.globalAlpha *= .5; disc(c,p.x+p.vx*dt,y-6*u,p.r*(1+u),'#fff4d2'); break;
      case 'beam':
        c.globalAlpha = .3*Math.sin(Math.PI*u);
        for(let i=0;i<5;i++) {
          line(c,[28+i*78,0,66+i*78,0,90+i*78,this.h,-20+i*78,this.h],null,0,vgrad(c,0,this.h,'#fff6b8','#ffe04a22'));
        }
        break;
      case 'flash': c.globalAlpha = .8*(1-u); c.fillStyle = '#fff8d0'; c.fillRect(-10,-10,W+20,this.h+20); break;
      default: sparkle(c,p.x+p.vx*dt,y+p.vy*dt+330*dt*dt,p.r*(1-u)+1,p.color);
    }
    c.restore();
  }

  // ---- Melting down -------------------------------------------------------
  // Molten gold fills the cabinet, then sets into ingots. It drains once the next run is ready.
  startMelt(ingots) { this.molten = {t:0,ingots,drain:0,done:false}; }
  melt(m,dt) {
    const c = this.ctx, h = this.h, calm = this.calm.matches;
    m.t += dt;
    if (m.done) m.drain += dt;
    const level = calm ? 1-clamp(m.drain*3) : smooth(m.t/1.35)*(1-smooth(m.drain/.7)), top = h*1.06*(1-level)-14;
    if (m.done && level<=0) { this.molten = null; return; }
    if (!m.done) {
      c.globalAlpha = .55*smooth(m.t/.8); c.fillStyle = '#ff4a0a'; c.fillRect(-10,-10,W+20,h+20); c.globalAlpha = 1;
      if (m.t<1.3) this.jolt(1.8);
    }
    const wave = (x,speed) => calm ? 0 : 6*Math.sin(x*.032+m.t*speed)+3*Math.sin(x*.07-m.t*speed*1.4);
    for (const [lift,speed,colors] of [[-12,2.1,['#ffdf62','#ff9420','#ff6a12']],[0,-2.8,['#fff8c4','#ffcb35','#ff9a1c','#e25a10']]]) {
      c.beginPath(); c.moveTo(-10,h+20);
      for(let x=-10;x<=W+10;x+=14) c.lineTo(x,top+lift+wave(x,speed));
      c.lineTo(W+10,h+20); c.closePath();
      c.fillStyle = vgrad(c,top,h-top+30,...colors); c.fill();
    }
    if (!calm) for(let i=0;i<14;i++) {
      const u = (m.t*.7+i*.37)%1;
      disc(c,(i*83)%W,h-(h-top)*u,(3+i%4*2)*u,null,'#fff2a6aa',1.6);
    }
    if (m.t<1.2 || m.done) return;
    // Bars drop onto a heap while the total appears.
    const count = Math.min(6,Math.max(1,Math.ceil(Math.log2(m.ingots+1))));
    [[-31,0],[31,0],[-62,-2],[62,-2],[0,-37],[0,-74]].slice(0,count).forEach(([x,y],i) => {
      const u = clamp((m.t-1.2-i*.12)/.26);
      if (u) drawIcon(c,'ingot',W/2+x,h*.52+y-(1-u*u)*h*.7,84);
    });
    const u = clamp((m.t-1.6)/.25);
    if (u) {
      c.save(); c.translate(W/2,h*.52+78); c.scale(u,u);
      this.letter('+'+compact(m.ingots),50,'#fff');
      c.restore();
    }
  }
}
