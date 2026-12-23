// Who is where on the field, and doing what.
//
// A fighter is a part in a play: a short list of entries such as “run there from
// this second”, “strike at that second”. Each entry is exact in place and time.
// The clock is the ride itself: the seconds of the scenic ride at its own pace,
// worked out from the distance. So a jump, a pause or a rewind always finds
// everybody where they belong, and nobody remembers the frame before. Only idle
// life (breathing, looking about, cheering) runs on the wall clock.
//
// Places are (q, x): laps along the road and metres from its centre line.
// Headings are turns about Y. Fighters face +Z at zero.
import * as T from './three.mjs';
import {crowd} from './crowd.mjs';
import {armies,carried,kit,score,wardrobe} from './war-cast.mjs';
import {beasts} from './war-beasts.mjs';
import {ramp} from './route-doom.mjs';
import {tune} from './tune.mjs';

const {max,min,abs,floor,sin,cos,atan2,hypot,sqrt,exp,PI}=Math;
export const TAU=PI*2;
export const clamp=x=>x<0?0:x>1?1:x;
export const soft=x=>{const w=clamp(x);return w*w*(3-2*w)};
// Everybody moves a little heavier than a person would.
export const tempo=.82;

// --- the clock -----------------------------------------------------------------

// The pace of the scenic ride through the battle, as doom-drive.mjs sets it.
const pace=p=>17+21*ramp(p,1.329,1.407)+16*ramp(p,1.669,1.704)*(1-ramp(p,1.749,1.788))-17*ramp(p,1.775,1.834)+24*ramp(p,1.885,1.952);
// A fight on another stretch hands over the pace of the ride there (`tourPace`),
// the laps its clock has to cover and the one at which it shows zero.
export function clockwork(length,{pace:speed=pace,from=1.29,to=1.95,start=1.329}={}){
 // Steps of a ten-thousandth of a lap, or a little less, so that the last one ends at `to`.
 const span=to-from,count=max(1,Math.ceil(span/1e-4-1e-6)),step=span/count,table=new Float64Array(count+1);
 for(let i=0;i<count;i++)table[i+1]=table[i]+step*length/speed(from+(i+.5)*step);
 const read=p=>{if(p>=to)return table[count];const f=max(0,min(count-1e-6,(p-from)/step)),i=floor(f);return table[i]+(table[i+1]-table[i])*(f-i)};
 const zero=read(start);
 return {
  at:p=>read(p)-zero,
  // Where the rider is at that second.
  when(s){
   if(s+zero>=table[count])return to;
   let a=0,b=count;
   while(b-a>1){const m=a+b>>1;if(table[m]-zero<=s)a=m;else b=m}
   return from+step*(a+clamp((s+zero-table[a])/(table[b]-table[a])));
  }
 };
}

// --- one part ------------------------------------------------------------------

const IDLE=0,ACT=1,GAIT=2,STEP=3;
// Falling, lying, getting up: the body follows the slope it is on.
const lies={fall:1,flung:1,drop:1,hurled:1,rise:-1};
const rests={ferry:'ready',choir:'loom',clapper:'paw',cantor:'loiter',wagon:'parked',rasp:'glide',kite:'soar'};
// What a single action goes over into. The ones that aren't here hold their end.
const after={rise:'ready',raise:'held',hush:'still',fold:'rest',settle:'mute',lock:'locked',shade:'stand',tend:'tending'};
const wrapped=a=>{a=(a+PI)%TAU;return a<0?a+PI:a-PI};
// How far along somebody is who needs a moment to get going (ease 1), to stop (2)
// or both (3). `b` and `c` are those moments as shares of the whole run: about a
// second each, however far they go. In between they keep one speed.
const settling=1.1;
export function gone(w,b,c){
 const top=1/(1-b/2-c/2);
 return w<b?top*w*w/(2*b):w>1-c?1-top*(1-w)*(1-w)/(2*c):top*(w-b/2);
}
function ease(entry,how){
 const share=entry.span>0?min(.3,settling/entry.span):0;
 entry.b=how&1?share:0;entry.c=how&2?share:0;
}
const spot={q:0,x:0,yaw:0,w:0};
function stand(a,S){
 const s=S-a.at;
 if(a.mode===STEP){
  const c=max(0,min(a.n,s*a.beat)),k=floor(c),d=k+carried(c-k);
  spot.q=a.q+a.dq*d;spot.x=a.x+a.dx*d;spot.w=c;
 }else{
  const w=a.span>0?gone(clamp(s/a.span),a.b,a.c):1;
  spot.q=a.q+a.dq*w;spot.x=a.x+a.dx*w;spot.w=w;
 }
 spot.yaw=a.yaw+a.turn*soft(s/a.over)+a.bend*spot.w;
}
const round=(a,S,t,w)=>a.mode===IDLE?a.u+t*a.beat:a.mode===ACT?a.u+(S-a.at)*a.beat:a.mode===GAIT?a.u+w*a.laps:w;

// How long so many metres take with clip `c` for somebody of this size.
export function spend(c,scale,metres,rate=tempo,how=0){
 const s=metres/(abs(c.stride)*scale)*c.seconds/rate,slow=(how&1)+(how>>1);
 return max(.05,min(s/(1-.15*slow),s+settling*slow/2));
}

// The note of a great bell runs over the field as a ring, so many metres a second
// for so many seconds. Whoever it passes answers: the Ferrylights crouch behind
// what they hold, the Choir sounds along.
export const note={speed:42,life:3.2};
const answer={ready:'brace',lock:'brace',loom:'ring'};

// And this is what they do, wherever they stand, when somebody flies over them: a lamp goes up
// after him, a bell is struck by the air he drags along.
const startled={ferry:{ready:'held',stand:'held'},choir:{loom:'toll',ring:'toll'}},above={S:0,q:0,x:0,h:0};

// How far from the rail a body stays, in metres.
const room={ferry:2.7,choir:2.7,clapper:4.4,wagon:5.6,cantor:7.5};
class Part{
 constructor(stage,kind,look,q,x,face,scale){
  Object.assign(this,{stage,kind,look,scale,clips:stage.rigs[kind].clips,rest:rests[kind],list:[],now:0,
   seed:(stage.count++*.618034)%1,upright:kind==='ferry'||kind==='choir',flight:false,ball:null,reach:0,lamps:(stage.shapes?.[kind]?.lights??lights[kind])(look),born:-1e3,lit:-1e3,dark:1e3,again:undefined,unmade:null,rank:0,mate:null});
  this.side=x<0?-1:1;
  [this.q,this.x]=this.safe(q,x);
  this.yaw=this.toward(face);
 }
 safe(q,x){return this.stage.clear([q,x],this.side,room[this.kind])}
 // A heading: a number, or a place to look at.
 toward(face=this.yaw){return Array.isArray(face)?this.stage.bearing(this.q,this.x,face[0],face[1]):face}
 // Where it is at second S, for whoever writes the next entry.
 locate(S){
  const list=this.list;let i=list.length-1;
  if(i<0)return this;
  while(i>0&&S<list[i].at)i--;
  stand(list[i],S);this.q=spot.q;this.x=spot.x;this.yaw=spot.yaw;
  return this;
 }
 add(at,clip,mode,{face,rate=tempo,u=0,mix=.2,over=.35}={}){
  const c=this.clips[clip],last=this.list.at(-1);
  if(!c)throw new Error('No clip called '+clip+' for a '+this.kind);
  if(last&&at<last.at)throw new Error(`${this.kind} asked for ${clip} at ${at.toFixed(2)}, before ${last.clip} at ${last.at.toFixed(2)}`);
  this.locate(at);
  const entry={at,clip,mode,q:this.q,x:this.x,dq:0,dx:0,span:0,b:0,c:0,yaw:this.yaw,turn:0,over,bend:0,u,mix:last?mix:0,laps:0,n:0,beat:rate/c.seconds,lie:lies[clip]??0};
  entry.turn=wrapped(this.toward(face)-this.yaw);
  this.list.push(entry);
  return entry;
 }
 // Stay here and live.
 idle(at,clip=this.rest,options){this.add(at,clip,IDLE,{u:this.seed,...options});return this}
 // Do something at an exact moment. With `to` it is thrown there in `span` seconds
 // and skids to a stop.
 act(at,clip,{to,span,ease:how=2,...options}={}){
  const e=this.add(at,clip,ACT,{mix:.14,...options});
  if(to){const [q,x]=this.safe(to[0],to[1]);e.dq=q-e.q;e.dx=x-e.x;e.span=span;ease(e,how)}
  return this;
 }
 // How long a walk of so many metres takes.
 takes(clip,metres,rate,how){return spend(this.clips[clip],this.scale,metres,rate,how)}
 // Go somewhere on your own feet. Returns the second of arrival.
 go(at,clip,q,x,options={}){
  const c=this.clips[clip],{rate=tempo,ease:how=0,end}=options;
  [q,x]=this.safe(q,x);
  this.locate(at);
  const length=this.stage.stretch(this.q,this.x,q,x),e=this.add(at,clip,GAIT,{over:.3,...options,face:options.face??this.stage.bearing(this.q,this.x,q,x)});
  e.dq=q-e.q;e.dx=x-e.x;e.laps=length/(abs(c.stride)*this.scale);
  e.span=end?end-at:this.takes(clip,length,rate,how);ease(e,how);
  // The road bends under a long run.
  if(options.face===undefined)e.bend=wrapped(this.stage.bearing(e.q+e.dq*.96,e.x+e.dx*.96,q,x)-e.yaw-e.turn);
  e.u=options.u??this.seed;
  return at+e.span;
 }
 // The same, but it is the arrival that matters.
 arrive(T,clip,q,x,options={}){
  [q,x]=this.safe(q,x);
  this.locate(Infinity);
  const span=this.takes(clip,this.stage.stretch(this.q,this.x,q,x),options.rate,options.ease),at=max(T-span,this.list.at(-1)?.at??-Infinity);
  this.go(at,clip,q,x,{...options,end:T});
  return at;
 }
 // Push forward behind the shield, n steps together.
 step(at,n,clip='shove',{rate=tempo,reach=.62,...options}={}){
  const e=this.add(at,clip,STEP,{rate,...options}),yaw=e.yaw+e.turn,[q,x]=this.stage.from(e.q,e.x,yaw,reach*this.scale);
  e.dq=q-e.q;e.dx=x-e.x;e.n=n;e.span=n*this.clips[clip].seconds/rate;
  return at+e.span;
 }
 // Nobody runs on the spot and nobody strikes twice by accident. Whoever is
 // done before the next entry waits.
 close(){
  const full=[];
  for(const [i,a] of this.list.entries()){
   full.push(a);
   const c=this.clips[a.clip],next=this.list[i+1]?.at??Infinity,calm=c.loop?this.rest:after[a.clip];
   if(a.mode===IDLE||!calm)continue;
   const done=max(a.at+a.span,a.mode===ACT?a.at+(1-a.u)/a.beat:-Infinity);
   if(next<=done+.12)continue;
   stand(a,done);
   full.push({...a,at:done,clip:calm,mode:IDLE,q:spot.q,x:spot.x,dq:0,dx:0,span:0,yaw:spot.yaw,turn:0,bend:0,u:this.seed,mix:.3,laps:0,n:0,beat:tempo/this.clips[calm].seconds,lie:0});
  }
  this.list=full;
  return this;
 }
}

// --- the air -------------------------------------------------------------------

// A flyer passes through [second, q, x, height above the road]. The bank comes
// from the curve. `moves` names the clips from which second on.
const rate=20;
class Flight{
 constructor(stage,kind,look,scale,points,moves){
  const {clips}=stage.rigs[kind];
  Object.assign(this,{stage,kind,look,scale,clips,seed:(stage.count++*.618034)%1,upright:false,flight:true,at:points[0][0],until:points.at(-1)[0],first:points[0][1],ball:null,reach:0,lamps:(stage.shapes?.[kind]?.lights??lights[kind])(look),lit:-1e3,dark:1e3,again:undefined,unmade:null,rank:0});
  this.moves=moves.map(([at,clip,r=1])=>({at,clip,beat:r/clips[clip].seconds}));
  const n=Math.ceil((this.until-this.at)*rate)+1,places=points.map(([s,q,x,h])=>{const p=stage.above(q,x,h);return [s,p.x,p.y,p.z]});
  const path=s=>{
   let i=0;while(i<places.length-2&&s>=places[i+1][0])i++;
   const o=places[max(0,i-1)],a=places[i],b=places[i+1],c=places[min(places.length-1,i+2)],d=b[0]-a[0],w=clamp((s-a[0])/d),w2=w*w,w3=w2*w;
   return new T.Vector3(...[1,2,3].map(k=>{
    const m0=(b[k]-o[k])/(b[0]-o[0])*d,m1=(c[k]-a[k])/(c[0]-a[0])*d;
    return a[k]*(2*w3-3*w2+1)+m0*(w3-2*w2+w)+b[k]*(3*w2-2*w3)+m1*(w3-w2);
   }));
  };
  this.places=new Float32Array(n*3);this.turns=new Float32Array(n*4);
  const ahead=new T.Vector3(),behind=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler();
  let last=null;
  for(let i=0;i<n;i++){
   const s=min(this.until,this.at+i/rate),p=path(s),a=path(min(this.until,s+.3)),b=path(max(this.at,s-.3));
   p.toArray(this.places,i*3);
   ahead.subVectors(a,p);behind.subVectors(p,b);if(ahead.lengthSq()<1e-6)ahead.copy(behind);if(behind.lengthSq()<1e-6)behind.copy(ahead);
   const way=ahead.clone().add(behind).normalize(),turn=wrapped(atan2(ahead.x,ahead.z)-atan2(behind.x,behind.z))/.3,speed=ahead.length()/.3;
   e.set(-Math.asin(way.y)*.9,atan2(way.x,way.z),-max(-1.25,min(1.25,turn*speed*.05)),'YXZ');
   q.setFromEuler(e);
   if(last&&last.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);
   q.toArray(this.turns,i*4);last=q.clone();
  }
  this.shadow=false;
 }
 close(){
  if(!this.shadow)return this;
  // Where it is over the field, for its shadow.
  const n=this.places.length/3,c=new T.Vector3();
  this.track=new Float32Array(n*2);
  for(let i=0,q=this.first;i<n;i++){const [a,b]=this.stage.back(this.places[i*3],this.places[i*3+2],q,c);this.track[i*2]=q=a;this.track[i*2+1]=b}
  return this;
 }
 over(S){const f=min((S-this.at)*rate,this.track.length/2-1.001),i=floor(f),w=f-i,{track:t}=this;spot.q=t[i*2]+(t[i*2+2]-t[i*2])*w;spot.x=t[i*2+1]+(t[i*2+3]-t[i*2+1])*w;return spot}
}

// --- how far they reach ----------------------------------------------------------

// A lamp-pole is longer than its owner is tall. So what counts beside the rail is
// not where somebody stands, but how far the pole goes: for every frame of a
// move, how far the body and what it carries come in each of sixteen directions,
// from straight ahead round to the left.
const rays=16,sines=Array.from({length:rays},(_,i)=>[sin(i*TAU/rays),cos(i*TAU/rays)]),hulls=new Map(),spans=new Map();
function hull(part){
 const id=part.stage.castKey+part.kind+part.look;let boxes=hulls.get(id);
 if(boxes)return boxes;
 const shape=part.stage.shapes[part.kind],{position,rig}=(shape.near).geometry.attributes,worn=(shape.looks??looks[part.kind])[part.look].wear??[];
 boxes=[];
 for(let i=0;i<position.count;i++){
  const wear=rig.getW(i),j=rig.getX(i);
  if(wear&&!worn.includes(wear))continue;
  const b=boxes[j]??=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity],p=[position.getX(i),position.getY(i),position.getZ(i)];
  for(let k=0;k<3;k++){b[k]=min(b[k],p[k]);b[k+3]=max(b[k+3],p[k])}
 }
 hulls.set(id,boxes);return boxes;
}
function span(part,clip){
 const id=part.stage.castKey+part.kind+part.look+clip;let frames=spans.get(id);
 if(frames)return frames;
 const {rows}=part.stage.rigs[part.kind],c=part.clips[clip],boxes=hull(part),all=new Float32Array(rays);
 frames=[];
 for(let i=0;i<=c.frames;i++){
  const most=new Float32Array(rays);
  boxes.forEach((b,j)=>{
   const e=rows[c.start+i][j].elements;
   for(let k=0;k<8;k++){
    const x=b[k&1?3:0],y=b[k&2?4:1],z=b[k&4?5:2],px=e[0]*x+e[4]*y+e[8]*z+e[12],pz=e[2]*x+e[6]*y+e[10]*z+e[14];
    for(let r=0;r<rays;r++)most[r]=max(most[r],px*sines[r][0]+pz*sines[r][1]);
   }
  });
  for(let r=0;r<rays;r++)all[r]=max(all[r],most[r]);
  frames.push(most);
 }
 frames.all=all;spans.set(id,frames);
 return frames;
}

// --- the stage -----------------------------------------------------------------

const roles={ferry:wardrobe,choir:score},starts={};
export const looks={};
for(const [kind,sets] of Object.entries(roles)){
 looks[kind]=[];starts[kind]={};
 for(const [role,list] of Object.entries(sets)){starts[kind][role]=[looks[kind].length,list.length];looks[kind].push(...list)}
}
function lookAt(kind,role,index){
 if(!roles[kind])return role;
 const [first,n]=starts[kind][role];
 return first+(index%n+n)%n;
}
// Where the lights are on a body: joint, place on it, size, colour.
const lampWhite=[1,.76,.38],ember=[1,.34,.07];
const lights={
 ferry:look=>{const {wear}=looks.ferry[look],tip=wear.includes(kit.pole)?1.5:wear.includes(kit.hook)?1:0;return tip?[[13,0,.2,tip,.62,lampWhite]]:wear.includes(kit.pack)?[[15,0,.5,-.12,.5,lampWhite]]:[]},
 choir:look=>looks.choir[look].c===0xffffff?[[1,0,.5,.06,.62,ember]]:[],
 clapper:look=>look===3?[]:[[2,0,0,0,.8,ember],[0,0,0,-.7,.9,ember]],
 // The third is dark, and the fourth has no bell of its own (finale-bell.mjs).
 cantor:look=>look===2?[]:[[2,0,-3.4,0,7,ember],[0,0,.6,0,6,ember]].slice(look===3?1:0),
 wagon:()=>[[8,0,3.3,0,1.1,lampWhite]],
 rasp:()=>[[0,0,0,-.5,.7,ember]],
 kite:()=>[[6,0,-.75,0,.8,lampWhite],[7,0,-.75,0,.8,lampWhite]]
};

export class Stage{
 // `stills` says at which second the field stands for whoever has asked for less
 // motion: [from this lap on, second], in order.
 // `passing` is somebody who flies over the field, low and very fast: `over(q,out)` says when
 // they are over that lap (out.S) and how many metres from the centre line (out.x), and
 // `noticed(q)` how much of it anybody there feels, 0 to 1. See `follow`.
 constructor(ground,length,{clock=clockwork(length),stills=null,passing=null,costumes=null}={}){
  this.ground=ground;this.length=length;this.clock=clock;this.stills=stills;this.passing=passing;this.count=0;this.scenes=[];this.scene=null;this.notes=[];
  // The notes in the air at second `heard` (see `bend`).
  this.heard=NaN;this.sounding=[];
  const {ferry,choir}=armies(),all=beasts();
  this.castKey=costumes?'field:':'';
  const stock={ferry,choir,...all};
  this.shapes=costumes?costumes(stock):stock;
  this.rigs=Object.fromEntries(Object.entries(this.shapes).map(([k,s])=>[k,s.rig??s.near.rig]));
 }
 // Flat place in the world, and back.
 flat(q,x,out=new T.Vector3()){
  const {rows,step}=this.ground,f=max(0,min(rows.length-1.0001,(q-rows[0].q)/step)),i=floor(f),w=f-i,a=rows[i],b=rows[i+1];
  return out.set(a.x+(b.x-a.x)*w+(a.rx+(b.rx-a.rx)*w)*x,a.y+(b.y-a.y)*w,a.z+(b.z-a.z)*w+(a.rz+(b.rz-a.rz)*w)*x);
 }
 above(q,x,h){const p=this.flat(q,x);p.y+=h;return p}
 heading(q){return this.ground.heading(q)}
 // Facing `phi` degrees away from the ride: 0 goes along with the rider, 180
 // comes towards them, 90 looks away from the road, -90 looks at it.
 facing(q,x,phi){return this.heading(q)-Math.sign(x||1)*phi*PI/180}
 bearing(q0,x0,q1,x1){const a=this.flat(q0,x0),b=this.flat(q1,x1);return atan2(b.x-a.x,b.z-a.z)}
 stretch(q0,x0,q1,x1){
  // Follow the bend of the road rather than the chord.
  let sum=0,a=this.flat(q0,x0);
  const n=max(1,Math.ceil(abs(q1-q0)*this.length/12));
  for(let i=1;i<=n;i++){const b=this.flat(q0+(q1-q0)*i/n,x0+(x1-x0)*i/n);sum+=hypot(b.x-a.x,b.z-a.z);a=b}
  return sum;
 }
 // The place `ahead` metres along a heading and `left` metres to its left.
 from(q,x,yaw,ahead,left=0){
  const p=this.flat(q,x),wx=p.x+sin(yaw)*ahead+cos(yaw)*left,wz=p.z+cos(yaw)*ahead-sin(yaw)*left,c=new T.Vector3();
  return this.back(wx,wz,q,c);
 }
 // World to field, from a guess near by.
 back(wx,wz,q,c=new T.Vector3()){
  let x=0;
  for(let i=0;i<5;i++){
   const on=this.heading(q),fx=sin(on),fz=cos(on);
   this.flat(q,0,c);
   const along=(wx-c.x)*fx+(wz-c.z)*fz;x=-(wx-c.x)*fz+(wz-c.z)*fx;
   q+=along/(this.length*max(.4,this.squeeze(q,x)));
  }
  return [q,x];
 }
 // Metres of field per metre of road, out here in the bend.
 squeeze(q,x){const {rows}=this.ground;q=max(rows[0].q+.002,min(rows.at(-1).q-.002,q));const a=this.flat(q-.001,x),b=this.flat(q+.001,x),c=this.flat(q-.001,0),d=this.flat(q+.001,0);return hypot(b.x-a.x,b.z-a.z)/hypot(d.x-c.x,d.z-c.z)}
 // A small stage of its own: metres ahead and to the left of a point.
 frame(q,x,phi=0){
  const yaw=this.facing(q,x,phi);
  return {q,x,yaw,at:(ahead,left=0)=>this.clear(this.from(q,x,yaw,ahead,left),x)};
 }
 // Nobody steps on the road. Whoever would is moved out over the rail.
 clear(place,side=place[1],room=2.7){
  const s=Math.sign(side||1),edge=this.ground.edge(place[0])+room;
  if(place[1]*s<edge)place[1]=s*edge;
  return place;
 }
 // `eye` is for a scene that is watched from one place, [lap, metres from the centre line, at
 // this second]: whoever is nearest to it comes first and gets one of the detailed bodies.
 play(name,{from,to,tall=false,eye=null},build){
  const scene={name,from,to,tall,parts:[],events:[],chains:[],bells:[]};
  this.scenes.push(scene);this.scene=scene;
  build(this);
  if(eye){
   const at=this.flat(eye[0],eye[1]),p=new T.Vector3(),far=new Map(scene.parts.map(part=>{
    if(part.flight)return [part,Infinity];
    const {q,x}=part.locate(eye[2]);
    return [part,this.flat(q,x,p).distanceTo(at)];
   }));
   scene.parts.sort((a,b)=>far.get(a)-far.get(b)||0);
  }
  for(const part of scene.parts)part.close();
  for(const e of scene.events)if(e.type==='ring'){const p=this.flat(e.q,e.x);this.notes.push({at:e.at,x:p.x,z:p.z,power:e.power??1})}
  this.settle(scene);
  this.scene=null;
  return scene;
 }
 // Does a note pass this place between those two seconds?
 hears(q,x,from,until){
  const p=this.flat(q,x);
  return this.notes.some(n=>{const late=hypot(p.x-n.x,p.z-n.z)/note.speed;return late<note.life&&n.at+late>from-2&&n.at+late<until+.5});
 }
 // Nobody holds anything over the rail. Whoever would, moves out by as much as it
 // takes, and whoever fights them comes along: a `knot` is a list of parts, with
 // the sparks between them, that only makes sense together.
 settle(scene){
  const first=this.clock.at(scene.from),last=this.clock.at(scene.to),short=new Map();
  // A still may show a second from before the scene begins or after it is over.
  const rest=(this.stills??[]).filter(([from,S],i,all)=>from<scene.to&&(all[i+1]?.[0]??Infinity)>scene.from&&(S<first||S>last)).map(one=>one[1]);
  for(const part of scene.parts){
   if(part.flight||part.kind==='cantor')continue;
   const {list}=part,knot=part.knot??part;let need=short.get(knot)??0;
   for(const [i,a] of list.entries()){
    const next=list[i+1],until=min(next?next.at+next.mix:last,last);
    if(min(abs(a.x),abs(a.x+a.dx*(a.n||1)))>32+need)continue;
    const seconds=rest.filter(S=>S>=a.at&&!(next&&S>next.at+next.mix));
    // Whoever only waits stays where they are as soon as they have turned round.
    for(let s=max(a.at,first);s<=until;s+=.1){seconds.push(s);if(a.mode===IDLE&&s>=a.at+a.over)break}
    for(const s of seconds){
     stand(a,s);
     const {q,x,yaw}=spot,free=abs(x)-this.ground.edge(q)+.15;
     if(free<11+need){
      const frames=span(part,a.clip),n=frames.length-1,f=wrapped(this.heading(q)+part.side*PI/2-yaw)/TAU*rays+rays,k=floor(f),w=f-k;
      const most=reach=>{need=max(need,1.02*part.scale*(reach[k%rays]*(1-w)+reach[(k+1)%rays]*w)-free)};
      // A blow is exact. Whoever walks or waits may be anywhere in their round.
      if(a.mode!==ACT){
       most(frames.all);
       if(a.mode===IDLE&&answer[a.clip]&&this.hears(q,x,a.at,max(until,s)))most(span(part,answer[a.clip]).all);
       const lifts=a.mode===IDLE&&startled[part.kind]?.[a.clip];
       if(lifts&&this.passing?.noticed(q)){const T=this.passing.over(q,above).S;if(T>a.at-2&&T<max(until,s)+4)most(span(part,lifts).all)}
      }
      else for(let i=floor(((s-a.at)*a.beat+a.u)*n),end=i+2+.1*a.beat*n;i<end;i++)most(frames[part.clips[a.clip].loop?i%n:min(i,n)]);
     }
    }
   }
   short.set(knot,need);
  }
  for(const part of scene.parts){const need=short.get(part.knot??part);if(need>0)for(const a of part.list)a.x+=part.side*need}
  for(const [knot,need] of short)if(need>0)for(const e of knot.events??[]){const s=Math.sign(e.x);e.x+=s*need;if(e.to)e.to=[e.to[0],e.to[1]+s*need]}
 }
 // Looks come in lists per role: add('ferry','poles',3, …). Beasts have a number.
 add(kind,role,index,q,x,face=0,scale=3.3){
  const part=new Part(this,kind,lookAt(kind,role,index),q,x,face,scale);
  this.scene.parts.push(part);
  return part;
 }
 fly(kind,look,scale,points,moves){
  const part=new Flight(this,kind,look,scale,points,moves);
  this.scene.parts.push(part);
  return part;
 }
 // Something for the eyes: dust, sparks, chunks. See war-effects.mjs.
 event(type,at,q,x,options){this.scene.events.push({type,at,q,x,...options})}
}

// --- drawing it ----------------------------------------------------------------

// A note goes over the ranks like a gust over grain: everybody leans with it,
// swings back and stands. Nobody is pushed out over the rail.
const leaned=new T.Quaternion();
function bend(part,a,S,q,x){
 const {stage}=part,{sounding}=stage,{position}=pose,reach=note.speed*note.life;
 if(S!==stage.heard){
  stage.heard=S;sounding.length=0;
  for(const n of stage.notes)if(S>n.at-.3&&S<n.at+note.life+2)sounding.push(n);
 }
 for(let i=0;i<sounding.length;i++){
  const n=sounding[i];let ux=position.x-n.x,uz=position.z-n.z;
  const d=sqrt(ux*ux+uz*uz),age=S-n.at-d/note.speed;
  if(d<6||d>reach||age<-.3||age>2)continue;
  const k=n.power*(1-(d/reach)**2),echo=a.mode===IDLE&&pose.second===null?answer[a.clip]:undefined;
  if(echo){
   const bell=part.kind==='choir',w=bell?soft((age+.3)/.3)*(1-soft((age-1.5)/.5)):min(1,1.5*k)*soft((age+.14)/.26)*(1-soft((age-.5)/.9));
   if(w>0){pose.second=echo;pose.blend=w;pose.v=bell?clamp((age+.42)/2.3):part.seed+S*.6}
  }
  if(age<=0)continue;
  const most=(part.kind==='choir'?.36:.72)*(a.mode===IDLE?1:a.mode===GAIT?.7:.5);
  lean(part,q,x,ux/d,uz/d,.5*most*min(1.1,k)*(1-exp(-11*age))*exp(-1.9*age)*cos(3.3*age));
 }
}
// Tip a body by half the angle `turn` towards (ux, uz), but never over the rail.
function lean(part,q,x,ux,uz,turn){
 if(abs(x)<30){
  const {stage}=part,on=stage.heading(q)+part.side*PI/2,ix=sin(on),iz=cos(on),over=ux*ix+uz*iz;
  if(over>0){const w=over*(1-soft((abs(x)-stage.ground.edge(q)-5)/9));ux-=ix*w;uz-=iz*w}
 }
 const s=sin(turn);
 pose.quaternion.premultiply(leaned.set(uz*s,0,-ux*s,cos(turn)));
}
// Somebody has flown over them a moment ago. The nearer they stand to his way, the more they
// feel of it: they lean after him, the lamps flare up, the mouths of the bells go out.
function follow(part,a,S,q,x){
 const {stage,kind}=part,{passing}=stage,much=passing.noticed(q);
 if(!much)return;
 const age=S-passing.over(q,above).S;
 if(age<-1||age>4.2)return;
 const far=max(0,abs(x-above.x)-10)/36,k=much/(1+far*far),bell=kind==='choir',late=.4*(part.seed-.3);
 pose.stir=k*soft((age+.3)/.4)*(1-soft((age-1)/2));
 const lifts=a.mode===IDLE&&pose.second===null?startled[kind]?.[a.clip]:undefined;
 if(lifts){
  // They see him come. A bell only finds out when it is hit.
  const w=min(1,1.7*k)*(bell?soft((age-late+.1)/.16)*(1-soft((age-late-.8)/.35)):soft((age-late+.75)/.55)*(1-soft((age-late-2)/1.1)));
  if(w>.004){pose.second=lifts;pose.blend=w;pose.v=bell?clamp((age-late+.08)/1.15):part.seed+S*.28}
 }
 if(age<=0)return;
 const on=stage.heading(q),out=.5*(x<above.x?-1:1),fx=.86*sin(on)-out*cos(on),fz=.86*cos(on)+out*sin(on);
 lean(part,q,x,fx,fz,.5*(bell?.46:.3)*(a.mode===IDLE?1:a.mode===GAIT?.6:.45)*min(1.1,k)*(1-exp(-9*age))*exp(-1.6*age)*cos(2.9*age));
}
// One pose of one part: place, turn, clip rows. Everything on the field goes
// through here, also the tests.
// `stir`, 0 to 1, is how much of somebody who flies past they feel at this moment.
export const pose={position:new T.Vector3(),quaternion:new T.Quaternion(),normal:new T.Vector3(),clip:'',u:0,second:null,v:0,blend:0,stir:0};
export function act(part,S,t){
 const {position,quaternion}=pose;
 pose.second=null;pose.blend=pose.stir=0;
 // Whoever came apart isn't there any more, on the ground or in the air.
 if(part.unmade&&S>=part.unmade.at+part.unmade.span)return false;
 if(part.flight){
  if(S<part.at||S>part.until)return false;
  const f=min((S-part.at)*rate,part.places.length/3-1.001),i=floor(f),w=f-i,{places:p,turns:r}=part;
  position.set(p[i*3]+(p[i*3+3]-p[i*3])*w,p[i*3+1]+(p[i*3+4]-p[i*3+1])*w,p[i*3+2]+(p[i*3+5]-p[i*3+2])*w);
  quaternion.set(r[i*4]+(r[i*4+4]-r[i*4])*w,r[i*4+1]+(r[i*4+5]-r[i*4+1])*w,r[i*4+2]+(r[i*4+6]-r[i*4+2])*w,r[i*4+3]+(r[i*4+7]-r[i*4+3])*w).normalize();
  let m=0;while(m<part.moves.length-1&&S>=part.moves[m+1].at)m++;
  const a=part.moves[m],b=part.moves[m-1];
  pose.clip=a.clip;pose.u=part.seed+S*a.beat;
  if(b&&S-a.at<.4){pose.second=b.clip;pose.v=part.seed+S*b.beat;pose.blend=1-soft((S-a.at)/.4)}
  return true;
 }
 // Whoever comes through a gate isn't there before.
 if(S<part.born)return false;
 const list=part.list;let i=min(part.now,list.length-1);
 while(i>0&&S<list[i].at)i--;
 while(i<list.length-1&&S>=list[i+1].at)i++;
 part.now=i;
 const a=list[i];
 stand(a,S);
 const {q,x,yaw}=spot,u=round(a,S,t,spot.w);
 let tilt=!part.upright?1:a.lie>0?soft((u-.3)/.4):a.lie<0?1-soft((u-.1)/.4):0;
 pose.clip=a.clip;pose.u=u;
 if(i&&S-a.at<a.mix){
  const b=list[i-1];
  stand(b,S);
  pose.second=b.clip;pose.v=round(b,S,t,spot.w);pose.blend=1-soft((S-a.at)/a.mix);
  if(b.lie>0&&a.lie>=0)tilt=max(tilt,pose.blend*soft((pose.v-.3)/.4));
 }
 const n=pose.normal.copy(part.stage.ground.place(q,x,position)),s=sin(yaw/2),c=cos(yaw/2);
 if(tilt>0){
  const a=n.z*tilt,b=-n.x*tilt,w=1+n.y;
  quaternion.set(a*c-b*s,w*s,a*s+b*c,w*c).normalize();
 }else quaternion.set(0,s,0,c);
 if(part.upright&&tilt<.5){
  if(part.stage.notes.length)bend(part,a,S,q,x);
  if(part.stage.passing)follow(part,a,S,q,x);
 }
 return true;
}
// The finished matrix of one joint in the pose that was just struck, blended the
// way the shader does it, so a lamp never jumps off its pole.
const mixed=new Float32Array(16);
function row(part,clip,u,joint,weight){
 const c=part.clips[clip],{rows}=part.stage.rigs[part.kind],f=c.start+c.frames*(c.loop?u-floor(u):clamp(u)),i=floor(f),w=f-i,a=rows[i][joint].elements,b=(rows[i+1]??rows[i])[joint].elements;
 if(weight===1)for(let k=0;k<16;k++)mixed[k]=a[k]+(b[k]-a[k])*w;
 else for(let k=0;k<16;k++)mixed[k]+=(a[k]+(b[k]-a[k])*w-mixed[k])*weight;
}
export function bone(part,joint){
 row(part,pose.clip,pose.u,joint,1);
 if(pose.second&&pose.blend>.004)row(part,pose.second,pose.v,joint,min(.9999,pose.blend));
 return mixed;
}

// The pools every scene draws from. A crowd thins itself in the lighter quality
// modes and drops whoever was put last. Here that would leave a lamp in the air
// and a blow without a target, so `draw` chooses instead: masses far from the
// road lose a fixed share of their people, with their light, shade and opponent.
// Whoever finds a pool full is drawn from the next one, so only the last has to
// hold everybody who is left.
const sizes={near:[96,64],mid:[170,170],far:[720,680]},levels=['near','mid','far'];
export function troupe(parent,stage){
 const {shapes}=stage,pools={};
 const pool=(key,shape,size,options)=>{
  const c=crowd(parent,shape,size,options),{at,rig,mesh}=c,lists=[mesh.instanceMatrix,...['play','dyeA','dyeB','dyeC','gone'].flatMap(name=>mesh.geometry.attributes[name]??[])];
  // The flakes of a crowd that can crumble are hung in right after it.
  const dust=options.unmake?parent.children.at(-1):null;
  // How far the light of each of them has gone out (see `enlight` in war-effects.mjs).
  const out=new T.InstancedBufferAttribute(new Float32Array(size),1);out.setUsage(T.DynamicDrawUsage);mesh.geometry.setAttribute('spent',out);
  let n=0,flying=0,changed=false;
  pools[key]={at,rig,mesh,full:()=>n>=size,begin(){n=flying=0;c.begin()},hide:c.hide,
   spent(v){if(out.array[n-1]!==v){out.array[n-1]=v;changed=true}},
   end(){
    c.end();
    if(!n)return;
    if(changed){out.clearUpdateRanges();out.addUpdateRange(0,n);out.needsUpdate=true;changed=false}
    if(dust){dust.visible=flying>0;dust.count=max(1,flying)}
    if(mesh.count===n)return;
    mesh.count=n;for(const a of lists){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize)}
   },
   gone(u,still){c.gone(u,still);if(u>0&&u<1&&!still)flying=n},
   put(id,clip,u,second,v,blend){const ok=c.put(id,clip,u,second,v,blend);if(ok)n++;return ok}};
 };
 for(const [i,army] of ['ferry','choir'].entries())for(const level of levels)
  pool(army+level,shapes[army][level],sizes[level][i],{name:(i?'Salt Skids · ':'Silt Union · ')+level,looks:shapes[army].looks??looks[army],cast:level==='near',reach:2.2});
 const beast=(kind,count,name,reach)=>pool(kind,shapes[kind].near,count,{name,looks:shapes[kind].looks,reach});
 beast('cantor',4,'Walking refineries',26);beast('clapper',14,'Gun crawlers',2.4);beast('wagon',12,'Dock tenders',4);
 beast('rasp',14,'Folding landers',2.6);beast('kite',12,'Shallows gliders',2.6);
 // Whoever comes apart (`part.unmade`) is drawn from pools of their own from that second
 // on, and only a war in which that happens has them.
 if(stage.scenes.some(one=>one.parts.some(part=>part.unmade))){
  const rust={wind:[7,4.6,4.4],ember:'#ff8a34',ash:0x6f4838};
  for(const [level,size,flakes,reach] of [['near',30,46,2.2],['mid',84,24,2.2],['far',320,9,2.2]])
   pool('loosechoir'+level,shapes.choir[level],size,{name:'Skids coming apart · '+level,looks:shapes.choir.looks??looks.choir,cast:false,reach,unmake:{...rust,crumb:.5,size:.42,rough:.5,flakes}});
  for(const [kind,size,name,reach,options] of [['clapper',8,'Gun crawlers coming apart',2.4,{crumb:.8,size:.62,rough:.6,flakes:110}],
   ['cantor',3,'Refineries coming apart',26,{wind:[13,7,8],crumb:2.4,size:1.7,rough:.82,flakes:520,life:.5}],['rasp',8,'Folding landers coming apart',2.6,{wind:[7,-5,4.4],crumb:.7,size:.55,rough:.6,flakes:80}]])
   pool('loose'+kind,shapes[kind].near,size,{name,looks:shapes[kind].looks,cast:false,reach,unmake:{...rust,...options}});
 }
 return pools;
}

// The ball that holds a figure in every pose, in its own units, for the frustum.
// Any smaller, and a wing or a pole goes out while it is still in the picture.
export const girth={ferry:3.3,choir:4,clapper:3.9,cantor:29.8,wagon:4.2,rasp:3.2,kite:4};
// The ball a part stays in, so whoever is behind the lens costs one test. And
// whoever ever comes near the road is never left out.
const beside=40;
export function measure(part){
 const low=new T.Vector3().setScalar(Infinity),high=low.clone().negate(),p=new T.Vector3(),grow=()=>{low.min(p);high.max(p)};
 if(part.flight)for(let i=0;i<part.places.length;i+=3){p.fromArray(part.places,i);grow()}
 else for(const a of part.list)for(const w of a.span>0?[0,.25,.5,.75,1]:[0]){
  const n=a.mode===STEP?a.n:1,x=a.x+a.dx*w*n;part.stage.ground.place(a.q+a.dq*w*n,x,p);grow();
  if(abs(x)<beside){part.rank=0;if(part.mate)part.mate.rank=0}
 }
 part.reach=girth[part.kind]*part.scale;
 part.ball=new T.Sphere(low.clone().add(high).multiplyScalar(.5),low.distanceTo(high)/2+part.reach);
}

const planes=new T.Frustum(),view=new T.Matrix4(),point=new T.Sphere(),wide=new T.Sphere();
// How far the sun carries a shadow over the ground, per metre of height.
const cast=new T.Vector3();let slope=0;
// Look through this lens. Returns its length against the travelling one.
export function look(camera,sun){
 camera.updateMatrixWorld();
 view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 planes.setFromProjectionMatrix(view);
 slope=0;
 if(sun){const {x,y,z}=sun.position,far=hypot(x,z),k=1/max(y,.4*far);cast.set(-x*k,-1,-z*k);slope=far*k}
 return camera.projectionMatrix.elements[5]/1.664;
}
// The large ones throw a shadow that still crosses the picture when they have left
// it. How high above the ground is what throws it?
function lofty(part,S){
 if(!slope)return 0;
 if(part.flight){if(!part.shadow)return 0;const {q,x}=part.over(S);return max(0,pose.position.y-part.stage.flat(q,x,cold).y)}
 return part.upright?0:part.reach*.55;
}
const cold=new T.Vector3();
export function draw(scene,pools,S,t,camera,lens,halo,shade){
 const fine=lens*(.4+.6*tune.crowd)*tune.sight,eye=camera.position,near=(70*fine)**2,mid=(190*fine)**2,none=(1500*lens)**2;
 for(let i=0;i<scene.parts.length;i++){
  const part=scene.parts[i];
  if(part.rank>=tune.crowd)continue;
  // `unmade` is {at, span}: the second at which somebody starts to come apart, and how
  // long it takes until the last flake of them is gone.
  const {unmade}=part,gone=unmade?(S-unmade.at)/unmade.span:0;
  if(gone>=1)continue;
  wide.center.copy(part.ball.center);wide.radius=part.ball.radius+(part.upright?0:slope*(part.shadow?40:part.reach));
  if(!planes.intersectsSphere(wide)||!act(part,S,t))continue;
  const {position,quaternion}=pose,d=position.distanceToSquared(eye),{kind,scale}=part;
  point.center.copy(position);point.center.y+=part.reach*.3;point.radius=part.reach;
  if(d>none)continue;
  if(!planes.intersectsSphere(point)){
   const high=lofty(part,S);
   if(!high)continue;
   point.center.addScaledVector(cast,high);
   if(!planes.intersectsSphere(point))continue;
  }
  const from=gone>0?'loose'+kind:kind;
  let pool=pools[from];
  if(!pool){
   const size=d*(3.3/scale)**2;
   pool=size<near&&!pools[from+'near'].full()?pools[from+'near']:size<mid&&!pools[from+'mid'].full()?pools[from+'mid']:pools[from+'far'];
  }
  const {at}=pool;
  at.position.copy(position);at.quaternion.copy(quaternion);at.scale.setScalar(scale);
  if(!pool.put(part.look,pose.clip,pose.u,pose.second,pose.v,pose.blend))continue;
  if(gone>0)pool.gone(gone,!t);
  // A lamp may be lit at a certain second, a mouth may go dark, and what went out may be
  // lit `again`. In somebody who comes apart it flares up once more.
  const {lamps}=part,m=at.matrix.elements,{stir}=pose;let power=soft((S-part.lit)/.7)*(1-soft((S-part.dark)/1.6)),flare=1;
  if(part.again!==undefined)power=max(power,soft((S-part.again)/.9));
  if(stir){if(kind==='ferry'){power*=1+1.3*stir;flare+=.45*stir}else power*=1-.75*stir}
  if(gone>0)power*=(1+2.4*soft(gone/.12))*(1-soft((gone-.12)/.5));
  pool.spent(Math.fround(1-min(1,power)));
  if(power>.01)for(let j=0;j<lamps.length;j++){
   const l=lamps[j],e=bone(part,l[0]),x=l[1],y=l[2],z=l[3];
   const gx=e[0]*x+e[4]*y+e[8]*z+e[12],gy=e[1]*x+e[5]*y+e[9]*z+e[13],gz=e[2]*x+e[6]*y+e[10]*z+e[14];
   halo(m[0]*gx+m[4]*gy+m[8]*gz+m[12],m[1]*gx+m[5]*gy+m[9]*gz+m[13],m[2]*gx+m[6]*gy+m[10]*gz+m[14],l[4]*scale*flare,l[5],part.seed,power);
  }
  if(d<mid)shade(part,pose,lamps.length?power:0,gone>0?1-gone:1);
 }
}
