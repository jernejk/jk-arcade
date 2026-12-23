// Between the islands, story distance 1.105 to 1.222: the night ferries.
//
// The water is seventy metres down here, so people cross by rope bridge, or in rowing
// boats that hang under a paper lantern. To them every stop of the heist is one more
// island. There are lamps on the ropes, somebody lives on every rock, and the whole
// shore has come out to wave at whatever it was that just flew past.
import * as T from './three.mjs';
import {TAU} from './city-geometry.mjs';
import {dress,ground,heading,lapTime,place,ramp,wear} from './place-kit.mjs';
import {beasts,birds,flock,herd} from './place-beasts.mjs';
import {barrel,bench,bulbs,crate,garden,ink,kiosk,lanternBoat,linen,plank,post,steel,terrace,tree,turned,wood} from './place-props.mjs';
import {onWatch} from './place-keepers.mjs';
import {flight} from './place-wings.mjs';
import {sledAt} from './doom-lap2.mjs';

const {sin,cos,sign,PI}=Math,U=2.6,floor=-.6;
const up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1);

export function nightFerries(context){
 // It starts while the houses of the Row still hide all of it.
 const town=place(context,'Night ferries',{from:1.01,to:1.2255,seed:71}),{pen,air,course}=town,world=new T.Matrix4();
 // The landings of the heist lean with the road. What stands on them does as well.
 const decks=[[1.135,48,5],[1.146,-37,5],[1.174,37,5],[1.183,-37,5],[1.198,37,5],[1.222,-37,7]].map(([p,x,h])=>{
  const f=course.point(p,x,h);
  return {p,on:new T.Matrix4().compose(f.p,f.q.clone().multiply(new T.Quaternion().setFromAxisAngle(up,-sign(x)*.37)),one)};
 });
 const edge=(i,x,z)=>({at:new T.Vector3(x,0,z).applyMatrix4(decks[i].on),r:0});
 const onDeck=(i,x,z,yaw,draw)=>pen.inside(decks[i].on,s=>s.on(x,0,z,yaw,draw,U));
 // A rock: a small garden on top, and a foot that is lost in the dark.
 const rock=(p,x,h,r=4.7)=>{
  const at=ground(course,p,x,h);
  turned(pen,[0x1b2140,0x2a3458,0x42507c,0x63749e,0x6f9083],at.x,at.y,at.z,[[r*1.7,-54],[r*.95,-26],[r*.6,-9],[r*1.16,-1.7],[r,0],[0,0]],7,p*97);
  return {at,r,p,x,h};
 };
 // Planks and two ropes, with a lamp on every second hanger on the side of the road.
 function bridge(a,b,near){
  const long=a.distanceTo(b),n=Math.max(4,Math.round(long/4.7)),sag=long*.08,flat=new T.Vector3(b.x-a.x,0,b.z-a.z).normalize();
  const at=(u,out=0,h=0)=>[a.x+(b.x-a.x)*u-flat.z*out,a.y+(b.y-a.y)*u-sag*4*u*(1-u)+h,a.z+(b.z-a.z)*u+flat.x*out],thin=.09/long;
  for(let i=0;i<n;i++){
   const u=i/n,v=(i+1)/n;
   pen.face(i%2?0xb07f50:0x8a5f3c,at(u,-1.2),at(v,-1.2),at(v,1.2),at(u,1.2));
   for(const d of [-1,1]){pen.face(0xe0cda4,at(u,d*1.25,2.5),at(v,d*1.25,2.5),at(v,d*1.25,2.74),at(u,d*1.25,2.74));if(i)pen.face(0xb59f78,at(u-thin,d*1.25,-.2),at(u+thin,d*1.25,-.2),at(u+thin,d*1.25,2.5),at(u-thin,d*1.25,2.5))}
   if(i%2)pen.drum('#ffd98c',...at(u,near*1.3,2.8),.26,.34,.56,4);
  }
  return u=>at(u);
 }
 // From stone to stone, as one long walk. Returns its points and a place on every span.
 function walk(stops,near){
  const path=[],spans=[];
  for(let i=1;i<stops.length;i++){
   const a=stops[i-1],b=stops[i],way=new T.Vector3(b.at.x-a.at.x,0,b.at.z-a.at.z).normalize();
   const at=bridge(a.at.clone().addScaledVector(way,a.r*.94),b.at.clone().addScaledVector(way,-b.r*.94),near);
   spans.push(at);for(let k=0;k<=6;k++)path.push(at(k/6));
  }
  return {path,back:path.slice().reverse(),spans};
 }
 // The rocks swing out before every stop and the bridges reach it from behind, so that
 // nothing stands between the rider and the name of the place. The first two on the right
 // are low: over their roofs one sees the golden city, long before it is its turn.
 const R1=rock(1.1455,34,1.8),R2=rock(1.1545,37.5,2.2),R3=rock(1.1642,45,7.8),R4=rock(1.1868,46.5,8.6),R5=rock(1.2095,32,8.2);
 const L1=rock(1.1555,-32.6,9),L2=rock(1.1645,-37,8.4),L3=rock(1.1738,-45,7.2),L4=rock(1.194,-32,8.6),L5=rock(1.203,-37,9),L6=rock(1.2122,-46,8.8);
 const east=walk([edge(0,-13,-8),R1,R2,R3,edge(2,14,8)],-1),south=walk([edge(2,14,-8),R4,edge(4,14,8)],-1),last=walk([edge(4,-13,-8),R5],-1);
 const west=walk([edge(1,13,-8),L1,L2,L3,edge(3,-14,8)],1),north=walk([edge(3,13,-8),L4,L5,L6,edge(5,-14,8)],1);

 // --- 1.108 to 1.12: where the ferry leaves on the left, and where they watch on the right
 terrace(town,1.107,1.1192,-17.5,-28.5,{tones:[0x4a4a72,0x545582,0x3f4068],edge:0x8f86a8,joint:0x343559,piers:30});
 terrace(town,1.1085,1.1213,17.5,28.5,{tones:[0x4a4a72,0x545582,0x3f4068],edge:0x8f86a8,joint:0x343559,piers:30});
 const left=(p,x,yaw,draw)=>town.at(p,x,floor,yaw,draw,U),right=left;
 left(1.1172,-23.6,.3,s=>{
  for(const x of [-2,2]){s.beam(wood,[x,0,0],[x,3.6,0],.15);s.block('#ffcf7a',x,3.86,0,.28,.4,.28);s.drum(ink,x,4.06,0,.26,0,.24,5)}
  s.beam(wood,[-2.2,3.3,0],[2.2,3.3,0],.12);
  s.sign({w:3.6,h:.82,at:[0,2.86,.08],plate:'#17324a',rim:'#ffcf7a',lines:[{text:'NIGHT FERRY',color:'#ffeec4',font:'round',size:.56},{text:'ALL SHORES, SOONER OR LATER',color:'#9fe4e0',font:'sans',size:.24}]});
 });
 left(1.1142,-26.6,.9,s=>{ // the ticket hut, and bunting to the sign
  s.walls(0xc8605a,0,0,-.8,2,2.1,1.6);s.pane('#ffcf87',.1,1.35,.02,1.1,.8);s.block(linen,.1,.9,.12,1.3,.1,.3);
  for(const d of [-1,1])s.face(0x2f7f8c,[d*1.25,1.95,.3],[0,3,.3],[0,3,-1.9],[d*1.25,1.95,-1.9]);s.face(0xc8605a,[-1,2.1,.0],[1,2.1,.0],[0,2.95,.0]);
  bench(s,-2.2,.3,.2);
 });
 left(1.112,-25.4,.4,s=>{crate(s,0,0,0,.8,plank,.2);crate(s,.95,0,.2,.6,wood,.6);crate(s,.1,.8,.05,.55,0xc98a3c,.7);barrel(s,-1,0,.1)});
 { // a flight of paper lanterns that have not left yet
  const a=town.point(1.1125,-27.4,9.5),b=town.point(1.1172,-28.4,9.6),c=town.point(1.1188,-19.4,9.4);
  bulbs(pen,a,b,8,{sag:1.6,tones:['#ffb95c','#ff8f7a','#ffe09a'],r:.42});bulbs(pen,b,c,7,{sag:1.4,tones:['#ff8f7a','#ffe09a','#ffb95c'],r:.42});for(const q of [a,b,c])pen.beam(wood,[q[0],q[1]-10,q[2]],q,.3);
 }
 pen.beam(plank,town.point(1.1188,-23,-.5),town.point(1.1203,-23,-.3),1.8,.2);
 right(1.11,21.3,-.62,s=>{kiosk(s,{tone:0x2f8f96,top:0xffb648});s.sign({w:2.3,h:.38,at:[0,2.14,1.06],plate:'#3a2148',rim:'#ffd98c',lines:[{text:'BLANKETS & BINOCULARS',color:'#ffeec4',font:'round',size:.5}]})});
 const scope=s=>{for(let i=0;i<3;i++)s.beam(ink,[0,1.1,0],[.42*cos(i*TAU/3),0,.42*sin(i*TAU/3)],.06);s.beam(0xd8a748,[-.1,1,-.5],[.12,1.6,.72],.16);s.beam(ink,[.12,1.6,.72],[.15,1.68,.88],.2)};
 right(1.1158,20.2,-.9,scope);right(1.1186,23.8,-.7,s=>{bench(s,0,0);bench(s,2,.3,-.2)});
 for(const [p,x] of [[1.1132,26.6],[1.1192,27],[1.1165,27.4],[1.109,-19.2],[1.1152,-27.6]])left(p,x,0,s=>post(s,0,0,0,2.7,{glow:'#ffcf87',r:.17}));

 // --- what people have made of the rocks
 const top=({p,x,h},yaw,draw)=>town.at(p,x,h,yaw,draw,U);
 const hut=(s,tone,roof)=>{s.walls(tone,0,0,-.5,1.25,1.5,1.1);s.pane('#ffc670',.12,.86,.015,.5,.6);s.pane(0x3a2a44,-.36,.6,.015,.34,1.15);for(const d of [-1,1])s.face(roof,[d*.84,1.38,.22],[0,2.2,.22],[0,2.2,-1.25],[d*.84,1.38,-1.25]);s.face(tone,[-.62,1.5,.0],[.62,1.5,.0],[0,2.12,.0]);s.block(0x7a4038,.36,2.1,-.8,.26,.7,.26)};
 top(R1,-.5,s=>{hut(s,0xc8605a,0x4b3f7a);s.beam(wood,[1.45,0,.2],[1.45,1.9,.2],.08);s.stick(ink,[.6,1.75,.1],[1.45,1.85,.2],.03);s.cloth(0xffe2a8,[.7,1.76,.1],[.98,1.79,.14],[.98,1.2,.14],[.7,1.17,.1]);s.cloth(0x7fd0d8,[1.04,1.8,.15],[1.38,1.84,.19],[1.38,1.1,.19],[1.04,1.06,.15])});
 top(R3,-.8,s=>{crate(s,.6,0,-.7,.55,plank,.3);s.beam(0xd8c08c,[-.5,1.3,.5],[-1.7,2.5,2.6],.05);s.stick(linen,[-1.7,2.5,2.6],[-1.7,-9,2.6],.03);barrel(s,1.1,0,-.2,0x2f7f8c)});
 top(R2,-.55,s=>{s.block(wood,0,.5,0,2,1,.6);s.block(plank,0,1.03,.05,2.2,.08,.8);for(const x of [-1,1])s.beam(wood,[x,0,-.2],[x,2.3,-.2],.09);s.cloth([0xe2574f,linen,0xe2574f,linen,0xe2574f],[-1.15,2.35,-.3],[1.15,2.35,-.3],[1.3,1.95,.9],[-1.3,1.95,.9],{down:1,loose:.25});s.drum(steel,.55,1.08,0,.2,.16,.34,7);s.block('#ff9a3c',-.4,1.12,.05,.5,.08,.3);s.sign({w:2.2,h:.4,at:[0,2.56,-.2],plate:'#2f1b33',rim:'#ffb648',lines:[{text:'TEA · HALF WAY',color:'#ffeec4',font:'round',size:.62}]})});
 top(R4,-.7,s=>{scope(s);bench(s,1.1,-.6,-.2)});
 top(R5,0,s=>{post(s,0,0,-.4,3.4,{glow:'#ffe09a',r:.3,tone:wood});crate(s,.9,0,-.2,.5,plank,.5)});
 top(L1,.5,s=>{for(const d of [-1,1]){s.beam(wood,[d*1,0,.4],[d*.75,2.7,0],.14);s.beam(wood,[d*1,0,-.4],[d*.75,2.7,0],.14)}s.beam(wood,[-1,2.7,0],[1,2.7,0],.16);post(s,1.35,0,.5,1.6)});
 top(L2,.6,s=>{tree(s,-.6,0,-.7,3.3,0x4f9a62,5);garden(s,.7,0,.2,1.6,1.4,6,4);post(s,1.2,0,-.6,1.5)});
 top(L3,.5,s=>{s.drum(ink,0,0,.1,.32,.42,.34,6);s.drum('#ff8f3a',0,.34,.1,.3,.1,.16,5);bench(s,-1.1,-.7,.5);crate(s,1.2,0,-.6,.5,plank,.2)});
 top(L4,.5,s=>{
  s.beam(wood,[0,0,0],[0,3.1,0],.14);
  for(const [i,[word,y,d,tone]] of [['THERE',2.75,1,'#c8605a'],['OVER THERE',2.22,-1,'#2f7f8c'],['STILL THERE',1.69,1,'#8a6fb0']].entries())s.on(0,y,.1,d*.22,t=>t.sign({w:1.9,h:.44,at:[d*.62,0,.02+.02*i],plate:tone,lines:[{text:word,color:'#fff4dc',font:'round',size:.62}]}));
  post(s,-1.2,0,-.5,1.6);
 });
 top(L5,.6,s=>{hut(s,0x4f7fa8,0xc8605a);garden(s,1.1,0,.1,.9,1,4,8)});
 top(L6,.5,s=>{s.beam(wood,[1,0,-.4],[1,3.8,-.4],.1);s.cloth([0xffb648,0xe2574f],[1.05,3.7,-.4],[2.9,3.5,-.6],[2.7,2.7,-.5],[1.05,2.8,-.4],{across:3,loose:1,top:.5});post(s,-1.1,0,-.3,1.7)});
 const bell=town.actor('Ferry bell',s=>s.inside(new T.Matrix4().makeScale(U,U,U),t=>turned(t,[0xb8863a,0xe0b050,0xf0c566],0,-1,0,[[.5,0],[.36,.3],[.3,.65],[0,.86]],8)));

 // --- on the landings, beside the stones and never in front of them
 onDeck(1,-4.9,2,.3,s=>{bench(s,0,0);post(s,1.1,0,0,1.7)});onDeck(4,4.9,2,-.2,s=>post(s,0,0,0,.35,{glow:'#ffcf87',r:.12}));onDeck(5,-5,1.9,.2,s=>{crate(s,0,0,0,.7,plank,.1);crate(s,.9,0,-.2,.6,wood,.5);crate(s,.2,.7,0,.5,0xc98a3c,.8)});

 // --- everybody ---------------------------------------------------------------------------------
 const small=2.05,at=(p,x,h=floor)=>[p,x,h],stand=({p,x,h},dx=0,dp=0)=>[p+dp,x+dx,h];
 // Somebody on a bridge: `k` tells which span, `u` how far over it.
 const over=(line,p,k,u,yaw,look,act,extra)=>({on:world,home:p,at:line.spans[k](u),yaw:heading(course,p)+yaw,look,acts:[{do:act}],...extra});
 const crossing=(line,way,p,start,look,act='lampWalk',speed=1.5,extra={})=>({on:world,home:p,at:line[way][0],look,acts:[{p:p-.05,do:act,to:line[way].slice(1),speed,start}],...extra});
 const quay={when:[1.06,1.1235],people:[
  {at:at(1.1183,-20.6),yaw:.2,look:0,acts:[{do:'raise'}]},{at:at(1.1186,-25.2),yaw:2.7,look:1,acts:[{do:'waveOff'}]},{at:at(1.118,-26.6),yaw:2.9,look:2,size:small,acts:[{do:'cheer'}]},
  {at:at(1.1158,-21.8),yaw:PI,look:3,acts:[{do:'trudge',to:[at(1.1178,-22.6)],speed:1.3,p:1.093,then:'wave'}]},{at:at(1.1149,-22.4),yaw:PI,look:4,acts:[{do:'trudge',to:[at(1.1168,-22)],speed:1.3,p:1.093,then:'idle'}]},
  {at:at(1.1133,-21.4),yaw:1.5,look:5,acts:[{do:'hug'}]},{at:at(1.1133,-20),yaw:-1.6,look:6,acts:[{do:'hug'}]},{at:at(1.1139,-24.8),yaw:.9,look:7,acts:[{do:'phone'}]},
  // and across the road
  {at:at(1.1166,20.8),yaw:-2.5,look:8,acts:[{do:'lean'}]},{at:at(1.1172,22.6),yaw:-2.6,look:9,acts:[{do:'lookUp'},{p:1.1165,do:'pointUp'}]},{at:at(1.1176,21),yaw:-2.3,look:10,size:small,acts:[{do:'shade'},{p:1.1172,do:'cheer'}]},
  {at:at(1.1186,24.4),yaw:-.7,look:11,acts:[{do:'sit'}]},{at:at(1.1148,22.2),yaw:-2.2,look:12,acts:[{do:'waveOff'}]},{at:at(1.1131,21),yaw:-1.9,look:13,acts:[{do:'film'}]},{at:at(1.1113,22),yaw:.4,look:14,acts:[{do:'toast'}]},{at:at(1.1203,20.4),yaw:.2,look:15,acts:[{do:'waveOff'}]}
 ],looks:dress(16,73,{0:[wear.lamp],3:[wear.bag],4:[wear.bag,wear.child],8:[wear.goggles],12:[wear.apron],13:[wear.phone],14:[wear.cup]})};
 const near={when:[1.08,1.178],people:[
  crossing(east,'path',1.152,18,0,'lampWalk'),crossing(east,'path',1.152,24,1,'carryOn'),crossing(east,'back',1.16,46,2,'lampWalk'),crossing(east,'back',1.16,51,3,'walk',1.5,{size:small}),
  over(east,1.151,1,.55,-.6,4,'waveOff'),over(east,1.159,2,.4,-.5,5,'cheer'),over(east,1.16,2,.5,-.7,6,'waveOff',{size:small}),
  crossing(west,'path',1.16,30,7,'lampWalk'),crossing(west,'path',1.16,37,8,'trudge'),crossing(west,'back',1.17,30,9,'lampWalk'),
  over(west,1.151,0,.6,.6,10,'waveOff'),over(west,1.16,1,.45,.5,11,'point'),over(west,1.17,2,.5,.6,12,'cheer'),
  {at:stand(R1,-2.2,-.0003),yaw:-.3,look:13,acts:[{do:'waveOff'}]},{at:stand(R3,-1.4,-.0002),yaw:-.8,look:14,acts:[{do:'point'}]},{at:stand(R3,1.6,-.0004),yaw:-.6,look:15,size:small,acts:[{do:'cheer'}]},
  {at:stand(R2,.6,.0003),yaw:-.5,look:16,acts:[{do:'waveOff'}]},{at:stand(R2,-2.6,-.0005),yaw:2.6,look:17,acts:[{do:'toast'}]},
  {at:stand(L1,.4,-.0003),yaw:.2,look:18,phase:0,tempo:1,acts:[{do:'bellRope'}]},{at:stand(L2,2.4,-.0004),yaw:.5,look:19,acts:[{do:'waveOff'}]},
  {at:stand(L3,1.4,.0001),yaw:1.2,look:20,acts:[{do:'dance'}]},{at:stand(L3,-2.4,-.0003),yaw:-.4,look:21,acts:[{do:'clap'}]},
  // On the landings of the first stops
  {on:decks[0].on,home:1.135,at:[-14.4,0,4.6],yaw:-.1,look:22,acts:[{do:'waveOff'}]},{on:decks[0].on,home:1.135,at:[14.6,0,5.4],yaw:-.4,look:23,acts:[{do:'film'},{p:1.1165,do:'pointUp'}]},
  {on:decks[1].on,home:1.146,at:[-13.2,0,4.2],yaw:.1,look:24,acts:[{do:'sit'}]},{on:decks[1].on,home:1.146,at:[13.6,0,4.6],yaw:.3,look:25,acts:[{do:'push'},{p:1.131,do:'lookUp'}]}
 ],looks:dress(26,79,{0:[wear.lamp],1:[wear.child],2:[wear.lamp],7:[wear.lamp],8:[wear.bag,wear.pack],9:[wear.lamp],13:[wear.apron],16:[wear.apron],17:[wear.cup],19:[wear.basket],23:[wear.phone],25:[wear.broom]})};
 const later={when:[1.12,1.2255],people:[
  {on:decks[2].on,home:1.174,at:[-14.6,0,4.4],yaw:.3,look:0,acts:[{do:'dance'}]},{on:decks[2].on,home:1.174,at:[-12,0,5.4],yaw:-.5,look:1,acts:[{do:'clap'}]},{on:decks[2].on,home:1.174,at:[14.8,0,4],yaw:-.4,look:2,acts:[{do:'cheer'}]},
  {on:decks[3].on,home:1.183,at:[13.8,0,4.4],yaw:.2,look:3,acts:[{do:'raise'}]},{on:decks[3].on,home:1.183,at:[-14.4,0,4.8],yaw:.3,look:4,acts:[{do:'shade'}]},
  // At this one nobody waves. Somebody has set down a lamp and taken off a hat.
  {on:decks[4].on,home:1.198,at:[14.6,0,4.4],yaw:-2.2,look:5,acts:[{do:'salute'}]},
  {on:decks[5].on,home:1.222,at:[-10.4,0,5],yaw:.3,look:6,acts:[{do:'direct'}]},{on:decks[5].on,home:1.222,at:[14.2,0,4.6],yaw:.4,look:7,acts:[{do:'heave'}]},
  crossing(south,'path',1.18,14,8,'lampWalk'),crossing(south,'path',1.18,20,9,'walk',1.5,{size:small}),crossing(south,'back',1.193,22,10,'lampWalk'),over(south,1.191,1,.5,-.5,11,'waveOff'),
  crossing(north,'path',1.19,12,12,'lampWalk'),crossing(north,'path',1.19,18,13,'trudge'),crossing(north,'back',1.207,64,14,'lampWalk'),over(north,1.198,1,.5,.6,15,'cheer'),over(north,1.2075,2,.45,.5,16,'waveOff'),
  over(last,1.2045,0,.45,-.4,17,'waveOff'),{at:stand(R5,-1.6,-.0004),yaw:-.1,look:18,acts:[{do:'raise'}]},{at:stand(R4,-.4,.0003),yaw:-2.4,look:19,acts:[{do:'lean'}]},{at:stand(R4,2.2,-.0002),yaw:-1.5,look:20,acts:[{do:'pointUp'}]},
  {at:stand(L4,2.2,-.0002),yaw:-2,look:21,acts:[{do:'shade'}]},{at:stand(L5,2.6,-.0003),yaw:.5,look:22,acts:[{do:'waveOff'}]},{at:stand(L5,3.4,.0003),yaw:.2,look:23,size:small,acts:[{do:'cheer'}]},{at:stand(L6,1.6,-.0003),yaw:.5,look:24,acts:[{do:'waveOff'}]},{at:stand(L6,-1.4,-.0001),yaw:.4,look:25,acts:[{do:'wave'}]}
 ],looks:dress(26,83,{3:[wear.lamp],6:[wear.vest],7:[wear.vest],8:[wear.lamp],10:[wear.lamp],12:[wear.lamp],13:[wear.pack,wear.bag],14:[wear.lamp],18:[wear.lamp],22:[wear.child]})};
 // The last pillars before the compound. A few have climbed up there with their lamps, to
 // see the case go by with all six of them.
 const bay=course.point(1.233),gallery=new T.Matrix4().compose(bay.p,bay.q,one);
 const lookout={when:[1.18,1.2225],on:gallery,home:1.231,looks:dress(6,87,{0:[wear.lamp],2:[wear.lamp],3:[wear.child],5:[wear.lamp]}),
  people:[[24.6,20.4,'raise'],[27.4,19.8,'pointUp'],[29.6,20.6,'cheer'],[24,1.8,'waveOff'],[29.9,1.2,'raise'],[24.2,-16.4,'raise']].map(([x,z,clip],i)=>({at:[x,25,z],yaw:-.3+.1*(i%3),look:[0,1,4,3,2,5][i],acts:[{do:clip}]}))};
 // Boats: where, which way they drift, and who is on board. The first one is leaving. The
 // last three hang high over the road, and there everybody leans out to look down.
 const fleet=[[1.1213,-23,-.2,1.2],[1.1265,-42,5,.8],[1.153,57,11,-1],[1.1655,60,5,1],[1.1598,-54,11,-1],[1.1705,-58,5,.9],[1.1872,61,10,-1],[1.1965,-48,9,1],[1.2075,-57,4,-.8],[1.2115,44,6,1],[1.2195,39,2,-1],[1.1268,-15,31,-.6],[1.1722,17,31,-.6],[1.1893,-14,30,-.6]];
 const berths=fleet.map(()=>new T.Matrix4()),plankY=.42,rowed=11;
 const aboard={people:fleet.slice(0,rowed).flatMap(([p],i)=>[
  {when:[p-.075,p+.012],on:berths[i],home:p,at:[0,plankY,-.4],yaw:PI,look:i*2,phase:0,tempo:1,acts:[{do:'row'}]},
  {when:[p-.075,p+.012],on:berths[i],home:p,at:[0,plankY,i%3?2.7:-3.2],yaw:[2.2,1.4,-1.3,-1.2,1.3,1.5,-1.4,1.2,1.4,-1.3,-1.2][i],look:i*2+1,size:i%4===3?small:undefined,acts:[{do:['wave','cheer','waveOff'][i%3]}]}]),
  looks:dress(rowed*2,89,{1:[wear.scarf],5:[wear.lamp],9:[wear.child],13:[wear.scarf]})};
 for(const [i,[p]] of fleet.entries())if(i>=rowed)for(const k of [0,1])aboard.people.push({when:[p-.075,p+.012],on:berths[i],home:p,at:[k?-.5:.4,plankY,k?-1.6:2.9],yaw:k?-.7:.3,look:i+k*3,size:k&&i%2?small:undefined,acts:[{do:k?'waveOff':['cheer','lean','wave'][i%3]}]});
 const people=town.folk('Everybody between the islands',[quay,near,later,lookout,...aboard.people.map(who=>({needed:true,when:who.when,people:[who],looks:aboard.looks}))],{seed:17});
 const pets=town.folk('A goat with a view',[{at:stand(L2,.4,.0003),yaw:.9,look:0,size:2.4,acts:[{do:'alert'}]},{at:at(1.1127,-23.4),yaw:.6,look:1,size:2.3,acts:[{do:'sit'}]},{at:at(1.1195,22.6),yaw:.3,look:2,size:2.3,acts:[{do:'stand'}]}],{shape:beasts(),wardrobe:[...herd('goat',1,[4]),...herd('dog',2)]});
 // On the ridge of the second stop somebody writes down what is borrowed, and when.
 const keeper=onWatch(town,{when:[1.094,1.1465],on:decks[1].on,home:1.146,at:[-10.6,25,-1],yaw:.15,acts:[{do:'note'},{p:1.129,do:'lookUp'},{p:1.1335,do:'salute',once:true}]});
 // Gulls follow whoever eats.
 const ring=(p,x,h,r,n=6)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n;return [p+r*cos(a)/course.length,x+r*sin(a)*.8,h+1.6*sin(a*2)]});
 // Three of them come in from the side and keep up with the case, all the way to the end.
 const escort=[[1.19,10,4,2.5],[1.1925,14,-6,6],[1.1965,-9.5,3,3.5]].map(([from,dx,dz,dh],i)=>{
  const marks=Array.from({length:12},(_,k)=>{
   const when=from+(1.2235-from)*k/11,[q,x,h]=sledAt(course,when),away=1-ramp(when,from,from+.016);
   return [when,q+(dz+10*away+2.2*sin(k*1.1+i*2))/course.length,x+dx+sign(dx)*80*away+1.3*sin(k*1.6+i),h+dh+10*away+.9*sin(k*2.1+i*1.4),k%5===i+1?'glide':'flap'];
  });
  return {when:[from,1.2225],home:1.225,at:marks[0].slice(1,4),size:4.2,look:i,acts:flight(course,marks)};
 });
 const gulls=town.folk('Gulls over the inlet',[...escort,...[[1.1205,-27,13,9],[1.1205,-27,15,12],[1.1455,34,11,10],[1.1555,-33,18,11],[1.1545,38,12,9],[1.1645,-37,17,12],[1.1868,46,18,10],[1.195,-32,18,12],[1.2095,32,18,10],[1.2122,-46,18,11]].map(([p,x,h,r],i)=>{const [from,...to]=ring(p,x,h,r);return {when:[p-.07,p+.01],at:from,size:4,look:i,acts:[{p:p-.08,do:i%3===1?'glide':'flap',to,round:'loop',speed:7+i%3,start:9*i}]}})],{shape:birds(),wardrobe:flock.gull,cast:false});

 // --- air and light -------------------------------------------------------------------------------
 air.steam(stand(R2,1.2,-.0001).map((v,i)=>i===2?v+4:v),{from:1.1,to:1.17,size:.6,n:5,dense:.36});air.smoke(stand(R1,1,.0004).map((v,i)=>i===2?v+6.4:v),{from:1.09,to:1.15,size:.8,n:4,dense:.34});air.smoke(stand(L5,-1.2,.0005).map((v,i)=>i===2?v+6.4:v),{from:1.15,to:1.21,size:.8,n:4,dense:.34});
 air.fire(stand(L3,0,-.0001).map((v,i)=>i===2?v+1.2:v),{from:1.12,to:1.18,size:.5,smoke:false,n:3});
 air.motes([1.109,1.12],[-28,-18],1,{from:1.09,to:1.122,n:16,rgb:[1,.72,.36],rise:1.2});air.motes([1.109,1.121],[18,28],1,{from:1.09,to:1.123,n:12,rgb:[1,.8,.5],rise:1});
 const lights=[['#ffb35a',44,1.1165,-22,6,1.15],['#ffc27a',40,1.1155,21.5,7,.95],['#ffbe6a',42,1.151,31,6,.85],['#ffbe6a',42,1.1565,-30,12,.85],['#ff9a4a',40,1.1735,-41,9,.9],['#ffbe6a',42,1.1635,40,11,.8],['#ffbe6a',42,1.1862,41,12,.85],['#ffbe6a',42,1.197,-30,12,.85],['#ffd08a',42,1.2095,29,15,.9],['#ffbe6a',40,1.2118,-41,12,.8],['#ffc27a',34,1.2293,22,30,1.1]]
  .map(([tone,reach,p,x,h,power])=>{const lamp=town.light(tone,reach);lamp.position.set(...town.point(p,x,h));return {lamp,p,power}});
 const hulls=town.fleet('Lantern boats',lanternBoat,fleet.length,{tints:[0xffffff,0xffe0d0,0xffffff,0xffd2dc,0xfff0c8,0xffffff,0xffe0d0,0xffffff,0xffd2dc]});
 const oars=town.fleet('Oars',s=>{s.stick(plank,[-.4,0,0],[1.15,0,0],.09);s.face(linen,[1,0,-.13],[1.62,0,-.17],[1.62,0,.17],[1,0,.13])},rowed*2);
 town.close();

 // --- what moves ------------------------------------------------------------------------------------
 const m=new T.Matrix4(),local=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),turn=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3(U,U,U),spare=new T.Vector3();
 const hung=town.point(L1.p,L1.x,L1.h+2.62*U);
 return (t,p)=>{
  if(!town.set(p,t))return false;
  const stroke=TAU*t/2.2,reach=.42*cos(stroke),dip=.16+.17*sin(stroke);
  for(const [i,[home,x,h,drift]] of fleet.entries()){
   const S=(p-home+.03)*lapTime,go=i?0:ramp(p,1.0985,1.1125),hidden=p>home+.013;
   const at=home+(i?drift*S:26*go)/course.length;
   ground(course,at,x-7*go,h+9.5*go*go+.32*sin(t*.8+i*2.1),v);
   turn.set(.02*sin(t*.6+i),heading(course,at)+(drift<0?0:PI)+(i%2?.35:-.35)*(i?1:.4)+.07*sin(t*.33+i),.035*sin(t*.7+i*1.3));q.setFromEuler(turn);
   berths[i].compose(v,q,one);
   if(hidden){hulls.hide(i);if(i<rowed){oars.hide(i*2);oars.hide(i*2+1)}continue}
   hulls.set(i,m.compose(v,q,size));
   if(i<rowed)for(const d of [0,1]){
    // Both blades go back in the water and forward through the air.
    turn.set(0,d?reach:PI-reach,-dip);local.compose(spare.set(d?.68:-.68,.62,-.1),q.setFromEuler(turn),one);
    oars.set(i*2+d,local.premultiply(m));
   }
  }
  people(t,p);pets(t,p);gulls(t,p);keeper(t,p);
  bell.visible=p<1.17;bell.position.set(...hung);bell.rotation.set(0,heading(course,L1.p)+.5,.34*sin(TAU*t/1.9));
  for(const {lamp,p:here,power} of lights)lamp.power=power*ramp(p,here-.05,here-.028)*(1-ramp(p,here+.002,here+.01));
  return true;
 };
}
