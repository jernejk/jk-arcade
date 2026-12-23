// Burnt pressure bottles, burst radiator fins and parts of downed landers.
// The old keys also appear in the ground stamps around the cast.
// All of it is drawn into the ground itself, so it costs no draws of its own.
// The further the ride goes, the more lies about. Nothing lies where somebody
// has to stand.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {box} from './war-cast.mjs';

const {sin,cos,abs,PI,floor}=Math,TAU=PI*2;
const slag=0x272337,iron=0x455269,teal=0x397175,scorch=0x704539;
const flat=(n,r,y,wild)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,k=r*(1+wild(i));return [k*cos(a),y,k*sin(a)]});
const band=(s,tone,a,b)=>{for(let i=0;i<a.length;i++){const j=(i+1)%a.length;s.face(Array.isArray(tone)?tone[i%tone.length]:tone,a[i],a[j],b[j],b[i])}};
const cap=(s,tone,ring)=>{for(let i=1;i<ring.length-1;i++)s.face(tone,ring[0],ring[i],ring[i+1])};

// Every thing lies at the origin with the ground at y=0, in metres for somebody
// who is as tall as a door. `lay` makes it as large as the fighters are.
export const things={
 // An engine cassette, its ceramic back and part of a cooling rack.
 bell(s,next){
  s.hull(slag,box(.6,.52,-.1),box(.48,.39,.53,.08));
  for(let i=-1;i<2;i++)s.block(i?iron:teal,.31*i,.48,0,.25,.21+.32*next(),.8);
  s.block('#c34a36',0,.3,.521,.72,.064,.045);
 },
 shard(s,next){
  s.hull(next()<.5?iron:scorch,box(.62,.41,-.1),box(.31,.44,.55,-.39,.29));
 },
 shield(s,next){
  const y=.5+.3*next();
  s.hull(iron,box(.69,.27,-.16),box(.47,.23,y,.2,-.23));
  s.block(teal,.2,y,-.23,.95,.06,.42);
 },
 lamp(s){
  s.block(slag,0,.21,0,.67,.63,.53);
  s.block('#68b5ca',0,.57,0,.55,.11,.48);
 },
 pole(s){s.beam(iron,[-.42,0,.19],[.52,.38,-.31],.19);s.block(scorch,.47,.36,-.3,.4,.33,.37)},
 fork(s){s.hull(slag,box(.64,.25,-.14),box(.49,.17,.34,.12));s.block(teal,0,.3,0,.93,.2,.42)},
 wheel(s){s.drum(iron,0,-.1,0,.57,.57,.41,6);s.drum(slag,0,.3,0,.37,.37,.18,6)},
 wreck(s,next){
  s.hull(slag,box(1.64,1.2,-.2),box(1.11,.91,.73,.39,-.25));
  for(const d of [-1,1]){
   s.hull(iron,box(.37,1.25,.03,d*1.34),box(.31,.95,1.62+next(),d*1.07,.56));
   s.beam(teal,[d*1.34,.15,-1.12],[d*.85,1.92,-.31],.31);
  }
  for(let i=-1;i<=1;i++)s.block(scorch,i*.49,.68,-.93,.43,.43,.63);
 },
 // A hole with a soft rim. The earth in it is still black.
 crater(s,next){
  const k=.8+.44*next(),wild=()=>.26*(next()-.5),rim=flat(9,1.05*k,.17*k,wild),out=flat(9,1.75*k,-.03,wild),foot=flat(9,.5*k,.03,wild);
  band(s,[0x54444c,0x4a3b45],out,rim);band(s,[0x33262e,0x291f28],rim,foot);cap(s,0x1b141c,foot);
  for(let i=0;i<4;i++){const a=next()*TAU,d=(1.7+1.1*next())*k,h=.07+.1*next(),x=d*cos(a),z=d*sin(a);s.face(0x5e4d53,[x-h,0,z-h],[x+h,0,z],[x,h*1.3,z]);s.face(0x3e323b,[x+h,0,z],[x,0,z+h],[x,h*1.3,z])}
 }
};

// Stretches of the field: from, to, how many things, and of which sort.
const some=(list)=>next=>list[floor(next()*list.length)];
const fresh=some(['crater','crater','shard','shield','bell']);
const old=some(['bell','bell','bell','shard','shield','shield','pole','fork','fork','crater','crater','wheel','lamp']);
const stretches=[[1.334,1.398,14,fresh],[1.4,1.44,16,fresh],[1.44,1.5,30,old],[1.5,1.56,30,old],[1.56,1.645,40,old],[1.645,1.77,54,old],[1.77,1.884,34,old]];
// What was there before keeps its room: [q, x from, x to, half length in metres].
const kept=[[1.359,14,56,20],[1.459,14,54,32],[1.459,-54,-14,32],[1.583,14,54,22],[1.648,14,66,22],[1.852,14,54,22],[1.412,-60,-20,22],[1.537,22,62,22],[1.632,-52,-18,22],[1.708,24,62,22],
 // and the room of the four large moments
 [1.4265,-58,-18,24],[1.722,-72,-18,46]];
// Right under the lens of a standing shot. The edge of the picture would cut in
// half whatever lies here by chance.
const underLens=[[1.6421,18,72,26],[1.8465,18,64,25],
 [1.5335,-54,-17,13]]; // and here the great bell comes through
const within=(places,q,x,length)=>places.some(([a,b,c,half])=>x>b&&x<c&&abs(q-a)*length<half);

export function litter(store,stage){
 const {ground,length}=stage,next=rand(4711),up=new T.Vector3(0,1,0),at=new T.Vector3(),turn=new T.Quaternion(),own=new T.Quaternion(),scale=new T.Vector3(),matrix=new T.Matrix4();
 // Where anybody stands for a while, in squares of five metres.
 const taken=new Set(),key=(x,z)=>Math.round(x/5)+','+Math.round(z/5),p=new T.Vector3();
 for(const scene of stage.scenes)for(const part of scene.parts)if(part.list)for(const a of part.list){
  stage.flat(a.q+a.dq,a.x+a.dx,p);
  const r=part.upright?0:part.kind==='cantor'?3:1;
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)taken.add(key(p.x+i*5,p.z+j*5));
 }
 const lay=(name,q,x,size=3.3)=>{
  const section=new Section();
  x=Math.sign(x)*Math.max(abs(x),ground.edge(q)+(name==='crater'?14:name==='wreck'?11:6));
  things[name](section,next);
  const normal=ground.place(q,x,at);
  turn.setFromUnitVectors(up,normal);turn.multiply(own.setFromAxisAngle(up,next()*TAU));
  matrix.compose(at,turn,scale.setScalar(size*(.9+.25*next())));
  if(!within(underLens,q,x,length))store.stamp(q,section,matrix);
 };
 for(const [from,to,count,pick] of stretches)for(let i=0,tries=0;i<count&&tries<count*12;tries++){
  const side=next()<.5?-1:1,near=next()<.5,q=from+(to-from)*next(),x=side*(near?ground.edge(q)+5+26*next():48+70*next()*next());
  if(within(kept,q,x,length))continue;
  stage.flat(q,x,p);
  if(taken.has(key(p.x,p.z)))continue;
  taken.add(key(p.x,p.z));
  lay(pick(next),q,x);i++;
 }
 // Hard cover where the firing groups have stopped.
 for(const scene of stage.scenes)for(const [q,x] of scene.cover??[])lay('wreck',q,x,2.36);
 // Something has to burn in a fire.
 for(const scene of stage.scenes)for(const e of scene.events)if(e.type==='fire'&&!e.bare){
  lay(next()<.45?'wreck':'bell',e.q,e.x);
  if(next()<.6)lay('shard',...stage.clear(stage.from(e.q,e.x,next()*TAU,4+2*next()),e.x,5));
 }
}
