// Between the islands, story distance 1.105 to 1.222: the ferries that no longer run.
//
// The water is seventy metres down here, so people used to cross by rope bridge, or in
// boats that hang under a paper lantern. The boats are tied up now with their flames turned
// down, and the huts on the rocks are empty. When the ship comes past, the lamps on the
// bridges come on again, one after the other, a little ahead of it. One person crosses with
// a lamp of their own, and one still waits for the ferry.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {dress,ground,heading,place,ramp,wear} from './place-kit.mjs';
import {beasts,birds,flock,herd} from './place-beasts.mjs';
import {bench,boat,crate,garden,ink,terrace,tree,turned,wood} from './place-props.mjs';
import {shutter,split} from './empty-street.mjs';
import {onWatch} from './place-keepers.mjs';
import {flight} from './place-wings.mjs';
import {sledAt} from './doom-lap2.mjs';

const {sin,cos,sign,PI}=Math,U=2.6,floor=-.6;
const up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1);
// How far ahead of the ship a lamp comes on, in laps.
const ahead=.0125;

// A boat at its mooring. The paper has gone grey and hangs in folds over a flame that is
// barely alive, just enough to keep the hull off the water.
function moored(s){
 boat(s,{hull:0x5d5562,rim:0x8c8272,long:1.9,lantern:false});
 turned(s,['#8a5a42',0x6f6a72,0x5d5b6a,0x4b4b5d,0x3d3e50],0,2.3,0,[[.38,0],[.98,.42],[1.18,1.15],[1.02,1.75],[.5,2.1],[0,1.96]],9,.2);
 for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])s.stick(0x544740,[x*.3,2.35,z*.3],[x*.6,.56,z*1.15],.07);
 // A tarpaulin over the thwarts.
 s.hull(0x47545f,[[-.6,.56,-1.3],[.6,.56,-1.3],[.6,.56,.8],[-.6,.56,.8]],[[-.12,.86,-1.2],[.12,.86,-1.2],[.12,.82,.7],[-.12,.82,.7]]);
}

export function nightFerries(context){
 // It starts while the houses of the Row still hide all of it.
 const town=place(context,'Night ferries',{from:1.01,to:1.2255,seed:71}),{pen,air,course}=town,world=new T.Matrix4();
 // The landings of the heist lean with the road. What stands on them does as well.
 const decks=[[1.135,48,5],[1.146,-37,5],[1.174,37,5],[1.183,-37,5],[1.198,37,5],[1.222,-37,7]].map(([p,x,h])=>{
  const f=course.point(p,x,h);
  return {p,on:new T.Matrix4().compose(f.p,f.q.clone().multiply(new T.Quaternion().setFromAxisAngle(up,-sign(x)*.37)),one)};
 });
 const edge=(i,x,z)=>({at:new T.Vector3(x,0,z).applyMatrix4(decks[i].on),r:0,p:decks[i].p});
 const onDeck=(i,x,z,yaw,draw)=>pen.inside(decks[i].on,s=>s.on(x,0,z,yaw,draw,U));
 // A rock: a small garden gone wild on top, and a foot that is lost in the dark.
 const rock=(p,x,h,r=4.7)=>{
  const at=ground(course,p,x,h);
  turned(pen,[0x1b2140,0x272f4c,0x3a4562,0x525f7c,0x55695f],at.x,at.y,at.z,[[r*1.7,-54],[r*.95,-26],[r*.6,-9],[r*1.16,-1.7],[r,0],[0,0]],7,p*97);
  return {at,r,p,x,h};
 };
 // Planks and two ropes, with a lamp on every second hanger on the side of the road.
 const lamps=[];
 function bridge(a,b,near,from,to){
  const long=a.distanceTo(b),n=Math.max(4,Math.round(long/4.7)),sag=long*.08,flat=new T.Vector3(b.x-a.x,0,b.z-a.z).normalize();
  const at=(u,out=0,h=0)=>[a.x+(b.x-a.x)*u-flat.z*out,a.y+(b.y-a.y)*u-sag*4*u*(1-u)+h,a.z+(b.z-a.z)*u+flat.x*out],thin=.09/long;
  for(let i=0;i<n;i++){
   const u=i/n,v=(i+1)/n;
   pen.face(i%2?0x776658:0x5f5148,at(u,-1.2),at(v,-1.2),at(v,1.2),at(u,1.2));
   for(const d of [-1,1]){pen.face(0x9a917f,at(u,d*1.25,2.5),at(v,d*1.25,2.5),at(v,d*1.25,2.74),at(u,d*1.25,2.74));if(i)pen.face(0x7b7364,at(u-thin,d*1.25,-.2),at(u+thin,d*1.25,-.2),at(u+thin,d*1.25,2.5),at(u-thin,d*1.25,2.5))}
   if(i%2){const spot=at(u,near*1.3,2.8);pen.drum(0x465068,...spot,.24,.31,.52,4);lamps.push([spot,from+(to-from)*u])}
  }
  return u=>at(u);
 }
 // From stone to stone, as one long walk. Returns its points.
 function walk(stops,near){
  const path=[];
  for(let i=1;i<stops.length;i++){
   const a=stops[i-1],b=stops[i],way=new T.Vector3(b.at.x-a.at.x,0,b.at.z-a.at.z).normalize();
   const at=bridge(a.at.clone().addScaledVector(way,a.r*.94),b.at.clone().addScaledVector(way,-b.r*.94),near,a.p,b.p);
   for(let k=0;k<=6;k++)path.push(at(k/6));
  }
  return path;
 }
 // The rocks swing out before every stop and the bridges reach it from behind, so that
 // nothing stands between the rider and the name of the place. The first two on the right
 // are low: over their roofs one sees the golden city, long before it is its turn.
 const R1=rock(1.1455,34,1.8),R2=rock(1.1545,37.5,2.2),R3=rock(1.1642,45,7.8),R4=rock(1.1868,46.5,8.6),R5=rock(1.2095,32,8.2);
 const L1=rock(1.1555,-32.6,9),L2=rock(1.1645,-37,8.4),L3=rock(1.1738,-45,7.2),L4=rock(1.194,-32,8.6),L5=rock(1.203,-37,9),L6=rock(1.2122,-46,8.8);
 walk([edge(0,-13,-8),R1,R2,R3,edge(2,14,8)],-1);walk([edge(2,14,-8),R4,edge(4,14,8)],-1);walk([edge(4,-13,-8),R5],-1);
 const west=walk([edge(1,13,-8),L1,L2,L3,edge(3,-14,8)],1);walk([edge(3,13,-8),L4,L5,L6,edge(5,-14,8)],1);

 // --- 1.108 to 1.12: where the ferry used to leave on the left, and the shut kiosks on the right
 for(const d of [-1,1])terrace(town,d<0?1.107:1.1085,d<0?1.1192:1.1213,d*17.5,d*28.5,{tones:[0x363b54,0x3e4560,0x2f344c],edge:0x6f7587,joint:0x232840,piers:30});
 const left=(p,x,yaw,draw)=>town.at(p,x,floor,yaw,draw,U),right=left;
 left(1.1172,-23.6,.3,s=>{
  for(const x of [-2,2]){s.beam(wood,[x,0,0],[x,3.6,0],.15);s.block(0x465068,x,3.86,0,.28,.4,.28);s.drum(ink,x,4.06,0,.26,0,.24,5)}
  s.beam(wood,[-2.2,3.3,0],[2.2,3.3,0],.12);
  s.sign({w:3.6,h:.82,at:[0,2.86,.08],plate:'#1c2a3a',rim:'#6d6a60',lines:[{text:'NIGHT FERRY',color:'#a9a693',font:'round',size:.56},{text:'NO SAILINGS',color:'#8f9aa0',font:'sans',size:.26}]});
 });
 left(1.1136,-26.4,.9,s=>shutter(s,3,0));
 left(1.1162,-20.6,.5,s=>bench(s,0,0,0,0x6f5c4c));
 left(1.1108,-24,.4,s=>{crate(s,0,0,0,.8,0x6b5c50,.2);crate(s,.95,0,.2,.6,wood,.6);garden(s,-1,0,.2,1,.7,6,9,{flowers:.1,tall:.8})});
 right(1.1112,24.2,-.7,s=>shutter(s,8,0));right(1.1152,24.6,-.7,s=>shutter(s,11,0));
 right(1.1186,23.8,-.7,s=>{bench(s,0,0,0,0x6f5c4c);garden(s,1.6,0,0,1.2,.8,7,12,{flowers:.1,tall:.9})});
 for(const [i,[p,x]] of [[1.1092,-19.6],[1.1122,-20.2],[1.1184,-19.5],[1.1098,19.8],[1.1129,20.4],[1.1165,19.7],[1.1201,20.6]].entries())left(p,x,1.3,s=>split(s,i+71,12));
 // Two hulls that were carried ashore, one on its side.
 left(1.1149,-25.2,1,s=>s.lean([0,.34,0],[0,0,.5],t=>boat(t,{hull:0x5d5562,rim:0x8c8272,long:1.9,lantern:false})));
 right(1.1134,21,-.3,s=>s.lean([0,.72,0],[0,0,PI-.12],t=>boat(t,{hull:0x4b5f69,rim:0x8c8272,long:1.9,lantern:false})));

 // --- what people had made of the rocks
 const top=({p,x,h},yaw,draw)=>town.at(p,x,h,yaw,draw,U);
 const hut=(s,tone,roof)=>{s.walls(tone,0,0,-.5,1.25,1.5,1.1);s.pane(0x17233a,.12,.86,.015,.5,.6);s.beam(0x77614f,[-.2,.72,.05],[.44,1.02,.05],.09,.04);s.pane(0x2a2a3c,-.36,.6,.015,.34,1.15);for(const d of [-1,1])s.face(roof,[d*.84,1.38,.22],[0,2.2,.22],[0,2.2,-1.25],[d*.84,1.38,-1.25]);s.face(tone,[-.62,1.5,0],[.62,1.5,0],[0,2.12,0]);s.block(0x54453f,.36,2.1,-.8,.26,.7,.26)};
 const wild=(s,x,z,w,seed)=>garden(s,x,0,z,w,w*.7,7,seed,{flowers:.15,tall:.9});
 top(R1,-.5,s=>{hut(s,0x6b5457,0x393c54);wild(s,1.1,.3,1,31)});
 top(R2,-.55,s=>{bench(s,0,.2,0,0x6f5c4c);wild(s,-1,-.5,1.1,32)});
 top(R3,-.8,s=>{crate(s,.6,0,-.7,.55,0x6b5c50,.3);wild(s,-.6,0,1.2,33)});
 top(R4,-.7,s=>{hut(s,0x4f5f6c,0x44404f);wild(s,1.1,.2,1,34)});
 top(R5,0,s=>{tree(s,-.4,0,-.5,2.9,0x3d6152,9);wild(s,.8,0,1.1,35)});
 top(L1,.5,s=>{for(const d of [-1,1]){s.beam(wood,[d*1,0,.4],[d*.75,2.7,0],.14);s.beam(wood,[d*1,0,-.4],[d*.75,2.7,0],.14)}s.beam(wood,[-1,2.7,0],[1,2.7,0],.16);wild(s,1.1,.4,.9,36)});
 top(L2,.6,s=>{tree(s,-.6,0,-.7,3.3,0x456b57,5);wild(s,.8,.2,1.4,37)});
 top(L3,.5,s=>{s.drum(ink,0,0,.1,.32,.42,.34,6);bench(s,-1.1,-.7,.5,0x6f5c4c);wild(s,1,-.4,.9,38)});
 top(L4,.5,s=>{s.beam(wood,[.3,0,0],[.1,2.6,0],.14);wild(s,-.7,0,1.3,39)});
 top(L5,.6,s=>{hut(s,0x4a5a6d,0x5e4a4d);wild(s,1.2,.1,.9,40)});
 top(L6,.5,s=>{tree(s,.7,0,-.4,2.6,0x3d6152,12);wild(s,-.8,.1,1.1,41)});
 // The bell of the crossing. Nobody rings it, and the wind is not strong enough.
 const bell=town.actor('Ferry bell',s=>s.inside(new T.Matrix4().makeScale(U,U,U),t=>turned(t,[0x6f6148,0x84735a,0x94856a],0,-1,0,[[.5,0],[.36,.3],[.3,.65],[0,.86]],8)));

 // Boats at their moorings: where, and which way the bow points. The rope goes to the rock or
 // to the quay beside it.
 const fleet=[[1.1213,-24,-2.4,.3,[1.1192,-23,-.6]],[1.1236,24,-3,-.4,[1.1213,24,-.6]],[1.1478,42,.6,.5,R1],[1.1572,46,1.4,-.5,R2],[1.1535,-41,8,.4,L1],[1.1668,-45.5,7.6,-.3,L2],[1.1842,54,7.4,.4,R4],[1.1968,-40,7.4,.5,L4],[1.2055,-45,7.6,-.4,L5],[1.2118,39.5,7.2,.3,R5]];
 const ties=fleet.map(([p,x,h,,to])=>{
  const at=ground(course,p,x,h),end=Array.isArray(to)?ground(course,...to):to.at.clone();
  if(!Array.isArray(to)){const way=at.clone().sub(end).setY(0).normalize();end.addScaledVector(way,to.r*.86)}
  // Slack, so that it does not matter how the hull moves at the other end.
  const bow=at.clone();bow.y+=1;const mid=bow.clone().lerp(end,.5);mid.y-=1.3;
  pen.beam(0x9a917f,end.toArray(),mid.toArray(),.12);pen.beam(0x9a917f,mid.toArray(),bow.toArray(),.12);
  return at;
 });

 // --- everybody -----------------------------------------------------------------------------------
 const at=(p,x,h=floor)=>[p,x,h];
 const people=town.folk('Two between the islands',[
  // Still waiting, with a bag, beside a board that says there is no boat.
  {needed:true,at:at(1.1163,-20.5),yaw:.5,look:0,acts:[{do:'sit'}]},
  // Halfway across, on the way home, with a lamp.
  {needed:true,on:world,home:1.16,at:west[0],look:1,acts:[{p:1.11,do:'lampWalk',to:west.slice(1),speed:1.45,start:34}]}
 ],{seed:17,wardrobe:dress(2,73,{0:[wear.coat,wear.bag],1:[wear.lamp]},{a:[0xa9a08f,0xb3bfc3],extras:[[]],heads:[[wear.bob],[wear.silver]]})});
 // The garden on the second rock belongs to a goat now.
 const pets=town.folk('A goat with a view',[{at:[L2.p+.0003,L2.x+.4,L2.h],yaw:.9,look:0,size:2.4,acts:[{do:'graze'},{p:1.1535,do:'alert'}]}],{shape:beasts(),wardrobe:herd('goat',1,[4])});
 // On the ridge of the second stop somebody writes down what is borrowed, and when.
 const keeper=onWatch(town,{when:[1.094,1.1465],on:decks[1].on,home:1.146,at:[-10.6,25,-1],yaw:.15,acts:[{do:'note'},{p:1.129,do:'lookUp'},{p:1.1335,do:'salute',once:true}]});
 const ring=(p,x,h,r,n=6)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n;return [p+r*cos(a)/course.length,x+r*sin(a)*.8,h+1.6*sin(a*2)]});
 // Three gulls come in from the side and keep up with the case, all the way to the end.
 const escort=[[1.19,10,4,2.5],[1.1925,14,-6,6],[1.1965,-9.5,3,3.5]].map(([from,dx,dz,dh],i)=>{
  const marks=Array.from({length:12},(_,k)=>{
   const when=from+(1.2235-from)*k/11,[q,x,h]=sledAt(course,when),away=1-ramp(when,from,from+.016);
   return [when,q+(dz+10*away+2.2*sin(k*1.1+i*2))/course.length,x+dx+sign(dx)*80*away+1.3*sin(k*1.6+i),h+dh+10*away+.9*sin(k*2.1+i*1.4),k%5===i+1?'glide':'flap'];
  });
  return {when:[from,1.2225],home:1.225,at:marks[0].slice(1,4),size:4.2,look:i,acts:flight(course,marks)};
 });
 const gulls=town.folk('Gulls over the inlet',[...escort,...[[1.1205,-27,13,9],[1.1455,34,11,10],[1.1645,-37,17,12],[1.1868,46,18,10],[1.2122,-46,18,11]].map(([p,x,h,r],i)=>{const [from,...to]=ring(p,x,h,r);return {when:[p-.07,p+.01],at:from,size:4,look:i,acts:[{p:p-.08,do:i%3===1?'glide':'flap',to,round:'loop',speed:7+i%3,start:9*i}]}})],{shape:birds(),wardrobe:flock.gull,cast:false});

 // --- light: it follows the lamps along the bridges
 const glows=[[1.1525,31,6],[1.1595,-34,12],[1.1655,41,11],[1.1715,-41,11],[1.1862,41,12],[1.198,-34,12],[1.2045,34,13],[1.2085,-41,12]].map(([p,x,h])=>{const lamp=town.light('#ffc27a',38);lamp.position.set(...town.point(p,x,h));return {lamp,p}});
 const walker=town.light('#ffc77e',19);
 const hulls=town.fleet('Moored boats',moored,fleet.length);
 const lit=town.fleet('Lamps of the bridges',s=>s.drum('#ffd694',0,0,0,.29,.38,.62,5),lamps.length);
 town.close();

 // --- what moves ------------------------------------------------------------------------------------
 const m=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),turn=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3(U,U,U),grow=new T.Vector3();
 const hung=town.point(L1.p,L1.x,L1.h+2.62*U),bows=fleet.map(([p,,,yaw])=>heading(course,p)+yaw),swing=heading(course,L1.p)+.5;
 return (t,p)=>{
  if(!town.set(p,t))return false;
  for(let i=0;i<fleet.length;i++){
   if(p>fleet[i][0]+.013){hulls.hide(i);continue}
   v.copy(ties[i]);v.y+=.24*sin(t*.6+i*2.1);
   turn.set(.02*sin(t*.5+i),bows[i]+.06*sin(t*.27+i),.035*sin(t*.55+i*1.3));hulls.set(i,m.compose(v,q.setFromEuler(turn),size));
  }
  for(let i=0;i<lamps.length;i++){
   const [spot,here]=lamps[i],on=ramp(p,here-ahead,here-ahead+.0028);
   lit.set(i,m.compose(v.set(spot[0],spot[1]-.05,spot[2]),q.identity(),grow.setScalar(Math.max(.001,on))));
  }
  people(t,p);pets(t,p);gulls(t,p);keeper(t,p);
  bell.visible=p<1.17;bell.position.set(...hung);bell.rotation.set(0,swing,.03*sin(t*.7));
  for(const {lamp,p:here} of glows)lamp.power=.9*ramp(p,here-ahead,here-ahead+.005)*(1-ramp(p,here+.002,here+.01));
  walker.position.copy(people.where(1,p).at);walker.position.y+=2.4;walker.power=1.1*ramp(p,1.118,1.126)*(1-ramp(p,1.162,1.17));
  return true;
 };
}
