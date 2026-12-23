// What a long day of fighting leaves on the ground: bells that fell and stayed
// down, shields, poles still standing where somebody planted them, a wheel, a
// Breakwater that didn't make it, and the holes that the lantern shells made.
//
// All of it is drawn into the ground itself, so it costs no draws of its own.
// The further the ride goes, the more lies about. Nothing lies where somebody
// has to stand.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {lamp as burning,mouth} from './war-cast.mjs';

const {sin,cos,abs,PI,floor}=Math,TAU=PI*2;
const rust=[0x8a4329,0x6d3828,0x9c5332,0x5a3029],verdigris=0x4f7a70,soot=0x2a2028,iron=0x43363f,wood=0x5b3d31,brass=0xb98d48,rope=0x7d6750;
const glass=[0x123f4b,0x17616c,0x23858a,0x4fbcae,0xbdeede];
const loop=(n,r,z,y=0,from=.5)=>Array.from({length:n},(_,i)=>[r*cos((i+from)/n*TAU),y+r*sin((i+from)/n*TAU),z]);
const flat=(n,r,y,wild)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,k=r*(1+wild(i));return [k*cos(a),y,k*sin(a)]});
const band=(s,tone,a,b)=>{for(let i=0;i<a.length;i++){const j=(i+1)%a.length;s.face(Array.isArray(tone)?tone[i%tone.length]:tone,a[i],a[j],b[j],b[i])}};
const cap=(s,tone,ring)=>{for(let i=1;i<ring.length-1;i++)s.face(tone,ring[0],ring[i],ring[i+1])};

// Every thing lies at the origin with the ground at y=0, in metres for somebody
// who is as tall as a door. `lay` makes it as large as the fighters are.
export const things={
 // On its side, half sunk. The mouth has gone dark.
 bell(s,next){
  const tone=rust[floor(next()*4)],green=next()<.35?verdigris:tone,lip=loop(7,.56,-.6,.4),low=loop(7,.42,-.3,.36),mid=loop(7,.33,.25,.3),top=loop(7,.12,.55,.27);
  band(s,tone,lip,low);band(s,[tone,tone,green],low,mid);band(s,green,mid,top);cap(s,tone,top);
  band(s,soot,lip,loop(7,.3,-.15,.34));cap(s,0x170f16,loop(7,.3,-.15,.34));
 },
 // A piece of one, standing on its edge.
 shard(s,next){
  const tone=rust[floor(next()*4)],at=(a,y,r)=>[r*cos(a),y,r*sin(a)-.5];
  for(let i=0;i<3;i++){const a=.75+i*.55,b=a+.55,h=.36+.42*next();s.face(tone,at(a,-.1,.62),at(b,-.1,.62),at(b,h,.5),at(a,h*.8,.5));if(i===1)s.face(mouth[2],at(a+.1,.02,.6),at(b-.1,.02,.6),at(b-.16,.08,.585),at(a+.16,.08,.585))}
 },
 // A wave of sea-glass, planted or fallen on its face.
 shield(s,next){
  const up=next()<.55,wave=[[-.3,0],[.18,-.03],[.5,.02],[.78,.13],[.92,.3]],on=([y,z],x)=>up?[x,y,z]:[x,.12+z*.8,y];
  for(let i=1;i<wave.length;i++){const a=.36-.02*i,b=.34-.02*i;s.face(glass[i],on(wave[i-1],-a),on(wave[i-1],a),on(wave[i],b),on(wave[i],-b))}
  s.face(brass,on([-.3,-.03],-.4),on([-.3,-.03],-.34),on([.78,.1],-.3),on([.78,.1],-.36));s.face(brass,on([-.3,-.03],.34),on([-.3,-.03],.4),on([.78,.1],.36),on([.78,.1],.3));
 },
 // Somebody put this one upright in the ground, with its lamp still burning.
 lamp(s,next){
  const h=1.75+.3*next(),lean=.12*(next()-.5);
  s.beam(wood,[0,-.2,0],[lean,h,0],.045);s.beam(brass,[lean,h-.1,0],[lean+.16,h+.02,0],.035);
  const a=[lean+.17,h+.13,0],b=[lean+.17,h-.2,0],r=i=>[lean+.17+.085*cos(i*TAU/4),h-.03,.085*sin(i*TAU/4)];
  for(let i=0;i<4;i++){s.face([burning[0],burning[1],burning[1]],a,r(i),r(i+1));s.face([burning[2],burning[1],burning[1]],b,r(i+1),r(i))}
 },
 // A pole that broke, and a fork that stuck.
 pole(s,next){const h=.7+.7*next();s.beam(wood,[0,-.15,0],[.1*h,h,.32*h],.045);s.beam(wood,[.5,.03,-.2],[1.35,.04,.45],.045)},
 fork(s,next){
  const h=1.25+.45*next(),a=.42+.3*next(),at=(x,y)=>[x,y*cos(a),y*sin(a)];
  s.beam(soot,at(0,-.2),at(0,h),.05);s.beam(iron,at(-.15,h),at(.15,h),.05);for(const d of [-1,1])s.beam(0xcfa15a,at(d*.14,h),at(d*.14,h+.42),.045);
 },
 wheel(s,next){
  const lean=.35+.5*next(),at=(i,r,w)=>{const a=i/8*TAU,y=.56+r*sin(a),x=r*cos(a);return [x,y*cos(lean)-w*sin(lean),y*sin(lean)+w*cos(lean)]};
  for(let i=0;i<8;i++){s.face(0x8a6334,at(i,.58,-.05),at(i+1,.58,-.05),at(i+1,.58,.05),at(i,.58,.05));s.face(wood,at(i,.58,.05),at(i+1,.58,.05),at(i+1,.44,.05),at(i,.44,.05))}
  for(let i=0;i<3;i++)s.face(brass,at(i*1.33-.14,.46,0),at(i*1.33+.14,.46,0),at(i*1.33+4-.14,.46,0),at(i*1.33+4+.14,.46,0));
 },
 // A Breakwater on its side: deck, a burst wall and the stump of the mast.
 wreck(s,next){
  const n=.5+.3*next(),r=([x,y,z])=>[x*cos(n)-y*sin(n),x*sin(n)+y*cos(n)-.1,z],box=(w,d,y)=>[[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]].map(r);
  const a=box(1,1.6,.35),b=box(1.08,1.7,.72);
  band(s,[0x1a5a62,0x236f74],a,b);cap(s,0x2c3a42,a);
  // The deck, plank by plank. One is gone.
  for(let i=0;i<5;i++)if(i!==3){const x=-1.02+i*.41;s.face([0x5b3d31,0x4c342c,0x694838][i%3],r([x,.74,-1.62]),r([x,.74,1.62]),r([x+.37,.74,1.62]),r([x+.37,.74,-1.62]))}
  // What is left of the wall: panes between brass ribs. The high ones broke first
  // and left teeth.
  const wall=(x,h)=>r([x,.55+h*1.5,1.75+h*h*.36]),rib=i=>-1.3+i*.52;
  for(let i=0;i<5;i++)for(let k=0;k<3;k++){
   const gone=next()<[.06,.34,.66][k],x=rib(i)+.03,w=.46,y=k/3,h=1/3;
   if(!gone)s.face(glass[k+(i===2?2:1)],wall(x,y),wall(x+w,y),wall(x+w,y+h*.97),wall(x,y+h*.97));
   else{s.face(glass[k+1],wall(x,y),wall(x+w*.55,y),wall(x,y+h*(.4+.5*next())));s.face(glass[k+1],wall(x+w*.5,y),wall(x+w,y),wall(x+w,y+h*(.3+.6*next())))}
  }
  for(let i=0;i<6;i++){const top=.5+.5*next();s.beam(brass,wall(rib(i),-.03),wall(rib(i),top*.5),.05);s.beam(brass,wall(rib(i),top*.5),wall(rib(i),top),.045)}
  s.beam(wood,r([0,.7,-.2]),r([.3,1.9,-.5]),.09);s.beam(wood,[1.2,.05,-1.9],[2.6,.12,-.6],.08);s.beam(rope,r([.9,.8,-1.5]),[2.1,.02,-1.8],.05);
  for(const z of [-1,.95]){const c=r([-1.15,.45,z]);for(let i=0;i<6;i++){const p=(j,k)=>[c[0]+.05,c[1]+k*sin(j/6*TAU),c[2]+k*cos(j/6*TAU)];s.face(i%2?0x8a6334:wood,p(i,.56),p(i+1,.56),p(i+1,.3),p(i,.3))}}
 },
 // A hole with a soft rim. The earth in it is still black.
 crater(s,next){
  const k=.8+.8*next(),wild=()=>.26*(next()-.5),rim=flat(9,1.05*k,.17*k,wild),out=flat(9,1.75*k,-.03,wild),foot=flat(9,.5*k,.03,wild);
  band(s,[0x54444c,0x4a3b45],out,rim);band(s,[0x33262e,0x291f28],rim,foot);cap(s,0x1b141c,foot);
  for(let i=0;i<4;i++){const a=next()*TAU,d=(1.7+1.1*next())*k,h=.07+.1*next(),x=d*cos(a),z=d*sin(a);s.face(0x5e4d53,[x-h,0,z-h],[x+h,0,z],[x,h*1.3,z]);s.face(0x3e323b,[x+h,0,z],[x,0,z+h],[x,h*1.3,z])}
 }
};

// Stretches of the field: from, to, how many things, and of which sort.
const some=(list)=>next=>list[floor(next()*list.length)];
const fresh=some(['crater','crater','shard','shield','bell']);
const old=some(['bell','bell','bell','shard','shield','shield','pole','fork','fork','crater','crater','wheel','lamp']);
const stretches=[[1.334,1.398,14,fresh],[1.4,1.44,16,fresh],[1.44,1.5,42,old],[1.5,1.56,44,old],[1.56,1.645,58,old],[1.645,1.77,122,old],[1.77,1.884,70,old]];
// What was there before keeps its room: [q, x from, x to, half length in metres].
const kept=[[1.359,14,56,20],[1.459,14,54,32],[1.459,-54,-14,32],[1.583,14,54,22],[1.648,14,66,22],[1.852,14,54,22],[1.412,-60,-20,22],[1.537,22,62,22],[1.632,-52,-18,22],[1.708,24,62,22]];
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
 // Something has to burn in a fire.
 for(const scene of stage.scenes)for(const e of scene.events)if(e.type==='fire'&&!e.bare){
  lay(next()<.45?'wreck':'bell',e.q,e.x);
  if(next()<.6)lay('shard',...stage.clear(stage.from(e.q,e.x,next()*TAU,4+2*next()),e.x,5));
 }
}
