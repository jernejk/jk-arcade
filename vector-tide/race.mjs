import {wrap, rand} from './tracks.mjs';
import {tourSpeed} from './tour-camera.mjs';
import {Relay} from './relay.mjs';
export const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const approach=(x,to,k,dt)=>x+(to-x)*(1-Math.exp(-k*dt));
// Signed shortest distance on the road. Standings and pace use total progress.
const roadGap=(delta,length)=>delta-Math.round(delta/length)*length;
export const difficulties=['Easy','Normal','Hard'];
// Keep time trial physics independent of the difficulty selector. Ghosts
// recorded before selectable handling must still follow the same lines.
const trial={inertia:.22,limit:30,assist:.21,edge:.45,rail:1};
const handling=[
 {...trial,rail:.67},
 {inertia:.28,limit:42,assist:.10,edge:.24,rail:1.2},
 {inertia:.32,limit:68,assist:0,edge:.08,rail:1.75,grip:68}
];
export const items={
 comet:{label:'Comet',detail:'Burst of speed',icon:'➤',color:'#ffd464'},
 veil:{label:'Veil',detail:'6s of protection',icon:'⬡',color:'#78fff2'},
 pulse:{label:'Ripple',detail:'Slow nearby rivals',icon:'◎',color:'#ff82bf'},
 tow:{label:'Tractor',detail:'Pull toward the next rival',icon:'↑',color:'#c7a7ff'},
 flux:{label:'Flux',detail:'Magnet + energy',icon:'✦',color:'#a4fe63'}
};
export const step=1/120;
export function layout(course){
 const result=[], r=rand(course.seed), n=Math.round(course.length/275);
 for(let i=0;i<n;i++){
   const base=(i+.52)*course.length/n;
   const side=Math.sign(course.curves[course.index(base+47)]) || 1;
   const x=(i%3===0?-side:side)*(3+r()*4);
   result.push({s:base,x,type:'pad',radius:3.05});
   if(i%3===1)result.push({s:base+38,x:x*.56,type:'pad',radius:3.05});
   if(i%2===0)for(const u of [-7,0,7])result.push({type:'box',x:u,s:base+104,radius:2.65});
   else for(let j=-1;j<=1;j++)result.push({type:'spark',x:-x*.93+j*1.5,s:base+112+j*15,radius:2.15});
 }
 return result;
}

// Approximate the speed envelope shared by the pilots. Carry braking constraints
// backwards through the lap seam before applying the acceleration limit forwards.
export function plan(course,grip=0){
 const {count:n,curves:c,step:d}=course;
 const v=Float32Array.from(c,k=>grip
   ?clamp(Math.sqrt(grip/Math.max(.0001,Math.abs(k))),46,120)
   :clamp(Math.sqrt(98/(.001+Math.abs(k))),54,94));
 const limits=grip?v.slice():null;
 for(let i=n*2-1;i>=0;i--){
   const j=i%n; v[j]=Math.min(v[j],Math.sqrt(v[(j+1)%n]**2+2*45*d));
 }
 const entry=grip?v.slice():null;
 for(let i=0;i<n*2;i++){
   const j=i%n; v[j]=Math.min(v[j],Math.sqrt(v[(j+n-1)%n]**2+2*23*d));
 }
 const line=Float32Array.from(c,(k,i)=>{
   const ahead=c[(i+32)%n],past=c[(i+n-26)%n];
   return 5.2*Math.tanh((k-.62*ahead-.36*past)*115);
 });
 return {v,line,entry,limits};
}

function driver(id,grid,skill,pilots,seed,level) {
 const m=pilots[id],r=rand(seed+id*71);
 return {
  id,grid,level,skill,top:84+(m.speed-3)*1.1,turn:1+(m.handling-3)*.042,thrust:1+(m.accel-3)*.038,
  s:-grid*5, slip:0, x:(grid%2===0?-1:1)*3.4, vx:0, speed:0, steer:0,boost:0,charge:50,
  drift:0,drifting:false,lap:0,lapStart:0,times:[],finish:null,rank:grid+1,
  cooldown:0,stun:0,guard:0,guardSource:null,tow:0,magnet:0,draft:0,impact:0,wall:0,pass:0,lost:0,
  item:null,held:0,side:r()>.5?1:-1,offset:r()*2-1,wait:r()*.2,person:r(),pulse:0,
  collected:new Map(),pickups:0,boosts:0,crashes:0
 };
}

export class Race {
 constructor(course,pilots,{pilot=0,laps=3,level=1,solo=false,format='race',autoUse=false,seed=371,assist=true,callback=()=>{}}={}){
  Object.assign(this,{course,pilots,laps,level,solo,seed,assist,callback});
  this.format=format;
  this.boxes=!solo&&format==='race';
  this.autoUse=autoUse;
  this.relay=format==='relay'?new Relay(course,level):null;
  this.rules=solo&&!this.relay?trial:handling[level];
  this.time=0;this.rng=rand(seed);this.plan=plan(course,this.rules.grip);
  this.layout=format==='tour'||this.relay?[]:layout(course).filter(g=>this.boxes||g.type!=='box');
  this.racers=[];this.done=false;this.ladder=[];
  // When you came to the last 75 m, on the clock of the race.
  this.homeward=null;
  const ids=pilots.map((_,i)=>i).filter(i=>i!==pilot);
  for(let i=ids.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  if(format==='duel'){
   // Same opponent each retry. Rotate to the next pilot if you picked the ace.
   const ace=Math.abs(course.seed)%pilots.length;
   ids.length=0;ids.push(ace===pilot?(ace+1)%pilots.length:ace);
  }
  ids.splice(solo?0:5,0,pilot);
  if(solo)ids.length=1;
  ids.forEach((id,grid)=>{
   const a=driver(id,grid,clamp(.95-grid*.08+this.rng()*.14),pilots,seed,level);
   if(format==='duel'){a.s=0;a.wait=0;a.skill=1}
   if(id===pilot){this.me=a;a.wait=0;if(solo)a.x=0}
   this.racers.push(a);
  });
  this.ladder=this.racers.slice();
 }
 // Preview the tightest entry ahead. Use the backwards braking envelope
 // for the actual call, never the lower acceleration limit on the way out.
 corner(){
  const {entry,limits}=this.plan, {s,speed}=this.me;
  if(!entry||speed<32||this.done)return null;
  const c=this.course;
  const reach=Math.min(148,speed*1.35);
  const start=c.index(s);
  let apex=start;
  for(let d=1;d*c.step<reach;d++){
   const i=(start+d)%c.count;
   if(limits[i]<limits[apex])apex=i;
  }
  const target=limits[apex];
  if(target>speed+2||target>=120)return null;
  const brake=speed>entry[c.index(s+speed*.14)]+1;
  return {brake,right:c.curves[apex]>0,speed:Math.round(target*3.6/5)*5};
 }
 era(s=this.me.s){
  return this.course.positions[this.course.index(s)].x>=300?2164:1964;
 }
 event(a,key,value){if(a===this.me)this.callback(key,value)}
 boost(a){
  if(a.charge<49.999||a.cooldown>0||a.finish!=null||this.done)return false;
  a.charge=Math.max(0,a.charge-50); a.cooldown=1.08; a.boost=Math.max(a.boost,1.18);a.speed=Math.min(114,a.speed+10);
  a.boosts++;this.event(a,'boost');return true;
 }
 use(a=this.me){
  if(!this.boxes||!a.item||a.finish!=null||this.done)return false;
  const key=a.item;a.item=null;a.held=0;
  a.lastUse={key,time:this.time};
  if(key==='comet'){a.boost=2.05;a.speed=Math.min(114,a.speed+14);this.event(a,'comet')}
  if(key==='veil'){a.guard=6;a.guardSource='veil';a.stun=0;this.event(a,'shield')}
  if(key==='pulse'){
   a.pulse=.56;a.lastUse.hits=0;
   for(const b of this.racers)if(b!==a&&b.finish==null&&Math.abs(roadGap(b.s-a.s,this.course.length))<54){
    if(b.guard>0){this.event(b,'blocked');continue}
    if(b.stun<=0){a.lastUse.hits++;b.speed*=.81;b.stun=.74;b.guard=1.7;b.guardSource='hit';this.event(b,'hit')}
   }
   this.event(a,'pulse');
  }
  if(key==='tow'){a.tow=3.3;this.event(a,'slip')}
  if(key==='flux'){a.magnet=6;a.charge=Math.min(100,a.charge+40);this.event(a,'refill')}
  this.event(a,'use',items[key].label);return true;
 }
 getItem(a){
  const i=this.rng(), back=a.rank>4;
  const pool=back?['tow','comet','pulse','flux','comet','tow','veil']:['veil','flux','pulse','pulse','veil','comet'];
  return pool[Math.floor(i*pool.length)];
 }
 think(a,dt){
  const c=this.course,v=a.speed,p=a.s+v*.24;
  const idx=c.index(p), k=c.curves[idx], level=a.level;
  const precision=.54+level*.18+a.skill*.1;
  const pace=[.852,.984,1.02][level]-(1-a.skill)*.118;
  const diff=a.s-this.me.s;
  // Soft pace adjustment only. Never relocate an opponent or exceed its engine limits.
  const give=level===2?0:clamp(diff/160,-1,1)*.046;
  const vmax=this.rules.grip?this.plan.entry[c.index(a.s+6)]:this.plan.v[c.index(a.s+6)]*(.90+.07*level);
  const bonus=a.boost>0?[4,17,26][level]:a.tow>0?[3,7,15][level]:0;
  let target=this.rules.grip?Math.min(a.top*pace+bonus,vmax):Math.min(a.top*(pace-give),vmax)+bonus;
  let aim=this.plan.line[c.index(p+5)]*.88 + 1.4*a.offset;
  aim+=Math.sin(a.s*.022+a.id*6.9+a.grid*3)*4.9*(1-precision);
  let best=1e3;
  for(const g of this.layout){
   const d=wrap(g.s-a.s,c.length);
   if(d<4||d>82||g.type==='spark'||(g.type==='box'&&a.item))continue;
   const cost=d+(g.type==='pad'?6:0)+Math.abs(g.x-a.x)*1.6;
   if(cost<best){best=cost;aim+=(g.x-aim)*(.75+.25*precision)*Math.min(1,(90-d)/36)}
  }
  let nearest=1e3, nearby=false, sideRisk=false;
  for(const b of this.racers)if(b!==a&&b.finish==null) {
   const ds=roadGap(b.s-a.s,c.length),dx=b.x-a.x;
   if(ds>0&&ds<50)nearby=true;
   if(Math.abs(ds)<7&&Math.abs(dx)<5){aim=b.x-Math.sign(dx||a.side)*4.8;sideRisk=true}
   if(ds>0&&ds<28&&ds<nearest&&Math.abs(dx)<4.5&&a.speed>b.speed-2){
    nearest=ds;
    const dir=(Math.abs(b.x)>4.7?-Math.sign(b.x):(Math.abs(dx)>.9?-Math.sign(dx):a.side));
    aim=b.x+dir*(4.3+a.person*1.6);
    if(ds<8&&sideRisk)target=Math.min(target,Math.max(b.speed,40));
   }
  }
  aim=clamp(aim,-8.7,8.7);
  const drift=v>45&&Math.abs(k)>.010&&level>0&&a.person<.86;
  const shove=curvePush(c.curves[c.index(a.s+v*.11)],v,this.rules,drift);
  const steer=clamp((shove+(aim-a.x)*3.65-a.vx*.5)/(Math.max(12,turnRate(a,v))*(drift?1.22:1)),-1,1);
  const clearRun=!this.rules.grip||this.plan.v[c.index(a.s+38)]>91;
  if(a.item&&a.held>.64+a.person*1.1&&(a.item!=='pulse'||nearby||a.held>5)&&
    (a.item!=='comet'||clearRun))this.use(a);
  if(a.charge>=50&&a.cooldown<=0&&this.time>1.2+a.person*2&&a.boost<=0&&clearRun&&Math.abs(k)<.0055&&level+a.skill>.86)this.boost(a);
  if(this.rules.grip)return {steer,gas:clamp(.73+.23*(target-v)),brake:clamp((v-target-3)*.14),drift};
  return {steer,gas:clamp(.54+.17*(target-v)),brake:clamp((v-target-7)*.055),drift};
 }
 update(a,u,dt){
  const c=this.course, v=a.speed;
  const previousX=a.x;
  for(const key of ['cooldown','boost','impact','guard','stun','magnet','tow','wall','pulse','pass','lost'])a[key]=Math.max(0,a[key]-dt);
  if(this.time<a.wait)return;
  const k=c.curves[c.index(a.s)], half=c.widths[c.index(a.s)]*.5-1.48;
  let drafting=false, tug=false;
  for (const b of this.racers) {
   if(a===b||b.finish!=null)continue;
   const ds=roadGap(b.s-a.s,c.length);
   if(ds>4.5&&ds<32&&Math.abs(b.x-a.x)<2.7&&v>28)drafting=true;
   if(ds>1&&ds<135)tug=true;
  }
  a.draft=approach(a.draft,drafting?1:0,drafting?2.5:4,dt);
  const bonus=a.boost>0?27:a.tow>0?(tug?22:10):0;
  const gas=clamp(u.gas)*(a.stun>0?.66:1), brake=clamp(u.brake);
  const drift=!!u.drift&&v>32&&Math.abs(u.steer)>.16;
  const rules=this.rules;
  if(rules.grip){
   // Asking for more lateral force than the fins can deliver scrubs
   // speed and briefly spoils thrust on exit. Both grids use this model.
   const load=Math.abs(k)*v*v/(rules.grip*(drift?1.12:1));
   const slide=clamp((load-1.08)*2.5);
   a.slip=approach(a.slip,slide,slide>a.slip?12:1.9,dt);
  }
  let max=a.top+bonus+a.draft*5.7;
  if(drift)max-=5;
  const force=gas*(1-a.slip)*(v<max?((bonus>0?58:36)*a.thrust*(1-.45*v/max)):0) - (3.6+.00081*v*v) -brake*64-a.slip*54;
  a.speed=clamp(v+dt*(force-(v>max?Math.min(23,(v-max)*3):0)),0,120);
  a.steer=approach(a.steer,clamp(u.steer,-1,1),drift?13:16,dt);
  const push=curvePush(k,v,rules,drift);
  let desired=a.steer*turnRate(a,v)*(drift?1.22:1)-push;
  if(a===this.me&&this.assist){
   const edge=clamp((Math.abs(a.x)-half*.62)/(half*.38));
   desired+=push*rules.assist;
   if(a.x*desired>0)desired*=1-edge*rules.edge;
  }
  a.vx=approach(a.vx,desired,drift?4.3:7.8,dt);
  a.x+=a.vx*dt;
  if(Math.abs(a.x)>=half){
   const sign=Math.sign(a.x);a.x=sign*(half-.01);
   if(a.wall<=0&&Math.abs(a.vx)>2&&v>12){
    const loss=clamp(.05+Math.abs(a.vx)*.007,.06,.26);
    a.speed*=a.guard>0?.98:1-loss*rules.rail;
    if(rules.grip&&a.guard<=0)a.boost=0;
    a.wall=.42;a.crashes++;a.impact=.24;this.event(a,'scrape',sign);
   }else if(v>46&&a.guard<=0)a.speed-=32*rules.rail*dt;
   a.vx=-sign*Math.max(Math.abs(a.vx)*.3,Math.min(2,v*.15));
  }
  // A glancing hit costs little. Holding the wall through a corner costs speed.
  const rail=clamp(1-(half-Math.abs(a.x)));
  a.rub=clamp((a.rub||0)+dt*(rail>0?1:-3),0,.55);
  const drag=rail*clamp((a.rub-.06)/.35);
  if(a.guard<=0)a.speed-=Math.max(0,a.speed-40)*1.1*drag*dt*rules.rail;
  if(a.x*a.vx>0)a.vx*=Math.exp(-12*drag*dt);
  if(drift&&a.wall===0&&a.slip<.25){
   a.drift+=dt*(.55+Math.min(1,Math.abs(k)*85));
  }else if(a.drift){
   if(a.drift>.48&&a.wall<=0&&a.slip<.25){
    this.energy(a,Math.min(38,12*a.drift));a.boost=Math.max(a.boost,Math.min(.8,a.drift*.22));this.event(a,'drift');
   }
   a.drift=0;
  }
  a.drifting=drift;
  this.energy(a,dt*(a.draft*10+(a.magnet>0?3:0)));
  const before=a.s;
  a.s+=a.speed*dt*clamp(1/(1-k*a.x),.89,1.105)*(1-.026*a.steer*a.steer);
  if(this.relay&&a===this.me){
   const mark=this.relay.record(a,this.time,dt,before,previousX);
   if(mark!==null){
    if(mark)this.energy(a,mark===2?25:15);
    this.event(a,'gate',mark);
   }
  }
  // Both clock tunnels straddle the same meridian. The direction of
  // travel through the gate determines the year, including on reverse laps.
  if(c.id==='clock'&&a===this.me){
   const year=this.era();
   if(year!==this.era(before))this.event(a,year===2164?'future':'past');
  }
  if(a.item){
   a.held+=dt;
   if(a===this.me&&this.autoUse&&a.held>=.85)this.use(a);
  }
  for(let i=0;i<this.layout.length;i++){
   const g=this.layout[i];
   const cycle=Math.round((a.s-g.s)/c.length),diff=g.s+cycle*c.length-a.s;
   if(Math.abs(diff)>(g.type==='pad'?6:1.1)||a.collected.get(i)===cycle||Math.abs(g.x-a.x)>g.radius+(a.magnet>0?5:0))continue;
   a.collected.set(i,cycle);
   if(g.type==='pad'){a.boost=Math.max(a.boost,.73);this.energy(a,9);this.event(a,'pad')}
   if(g.type==='spark'){this.energy(a,10);this.event(a,'spark')}
   if(g.type==='box'){
    // A magnet can touch two boxes from the same row in one step.
    if(a.row===g.s&&a.cycle===cycle)continue;
    a.row=g.s;a.cycle=cycle;
    if(a.item){this.event(a,'held',a.item);continue}
    a.item=this.getItem(a);a.pickups++;this.event(a,'pickup',a.item);
   }
   if(a===this.me)a.lastPickup={time:this.time,g,key:g.type==='box'?a.item:g.type};
  }
  if(a.s>=(a.lap+1)*c.length){
   a.lap++;
   const t=this.time-dt*(a.s-a.lap*c.length)/Math.max(.001,a.s-before);
   a.times.push(t-a.lapStart);a.lapStart=t;
   if(a.lap===this.laps)a.finish=t;
   else this.event(a,'lap',a.lap+1);
  }
 }
 energy(a,amount){
  const last=a.charge;a.charge=Math.min(100,last+amount);
  if(last<50&&a.charge>=50)this.event(a,'ready');
 }
 // After the timing line, keep pilots gliding on separate lanes. This
 // controller only updates poses. It cannot award energy, laps or places.
 flyby(a,dt,touring=false){
  const c=this.course;
  const i=c.index(a.s+9);
  const ride=touring?c.tourDrive?.(a,dt,c.length):null;
  a.speed=ride?.speed??approach(a.speed,touring?tourSpeed:Math.min(50,this.plan.v[i]*.78)+a.skill*3,1.15,dt);
  const lane=touring ? clamp(this.plan.line[i]*.28,-1.45,1.45)+(ride?.lane||0) : this.racers.length===8
    ? (a.grid-3.5)*2.94+this.plan.line[i]*.09
    : (a.grid-(this.racers.length-1)/2)*6+this.plan.line[i]*.38;
  a.vx=approach(a.vx,clamp((lane-a.x)*1.8,-9,9),5,dt);
  a.x=clamp(a.x+a.vx*dt,-10.9,10.9);
  a.s+=a.speed*dt;
  a.steer=approach(a.steer,clamp(c.curves[i]*25+a.vx*.045,-1,1),6,dt);
  a.drifting=false;
  for(const key of ['boost','guard','wall','pulse','tow','magnet','impact','stun'])a[key]=Math.max(0,a[key]-dt);
 }
 cruise(dt,touring=false){
  if(!this.done)return;
  this.victoryTime+=dt;
  for(const a of this.racers)this.flyby(a,dt,touring&&a===this.me);
 }
 tick(input,dt=step){
  if(this.done)return;
  this.time+=dt;
  const from=this.me.s;
  for(const a of this.racers){
   if(a.finish!=null){this.flyby(a,dt);continue}
   const u=a===this.me&&input?input:this.think(a,dt);
   this.update(a,u,dt);
  }
  const past=this.me.s-this.laps*this.course.length+75;
  if(past>=0)this.homeward??=this.time-dt*Math.min(1,past/Math.max(.001,this.me.s-from));
  for(let i=0;i<this.racers.length;i++)for(let j=0;j<i;j++) {
   const a=this.racers[i],b=this.racers[j];
   if(a.finish!=null||b.finish!=null)continue;
   const gap=roadGap(a.s-b.s,this.course.length),dx=a.x-b.x;
   if(Math.abs(gap)>3.92||Math.abs(dx)>2.65)continue;
   const side=Math.sign(dx||1), contact=1-Math.abs(gap)/4,depth=(2.65-Math.abs(dx))*contact;
   const offset=side*depth*.32;
   a.x+=offset;b.x-=offset;
   if(a.impact<=0&&b.impact<=0){
    a.vx+=side*4;b.vx-=side*4;
    if(Math.abs(gap)>2){
     const back=gap>0?b:a,front=gap>0?a:b;
     const dv=Math.max(0,back.speed-front.speed);
     back.speed-=dv*.22;front.speed+=dv*.09;
    }
    a.impact=b.impact=.68;this.event(a,'bump');this.event(b,'bump');
   }
  }
  this.ladder.sort((a,b)=>a.finish==null?(b.finish==null?b.s-a.s:1):(b.finish==null?-1:a.finish-b.finish));
  this.ladder.forEach((a,i)=>{
   if(i+1<a.rank&&a.pass<=0&&this.time>3){a.pass=.8;this.event(a,'overtake',i+1)}
   if(i+1>a.rank&&a.lost<=0&&this.time>3){a.lost=1.5;this.event(a,'passed',i+1)}
   a.rank=i+1;
  });
  if(this.me.finish!=null){
   this.done=true;this.victoryTime=0;
   // How the ship came home, for whoever looks at the celebration later.
   this.arrival={s:this.me.s,speed:this.me.speed};
   for(const a of this.racers)a.gap=Math.ceil(this.laps*this.course.length-a.s);
   this.event(this.me,'finish',this.me.rank);
  }
 }
}

function turnRate(a,v){return Math.min(1,v/18)*(15.8+.114*v)*a.turn}
function curvePush(k,v,rules,drift){
 const load=k*v*v;
 // Beyond the fins' lateral grip a ship slides wide, even on full lock.
 // Drifting trades engine speed for a little more grip on entry.
 const slip=rules.grip?Math.max(0,Math.abs(load)-rules.grip*(drift?1.12:1)):0;
 return clamp(rules.inertia*v*v*k+Math.sign(load)*slip*.85,-rules.limit,rules.limit);
}
