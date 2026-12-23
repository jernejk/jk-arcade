// Out over the river, story distance .096 to .142. The sky is open behind the rider, and
// whoever can walk has walked out of the city: a string of lamps along the footway.
//
// The old lift bridge next door has stuck halfway, with the No. 7 on its edge. Everybody
// who was on board has got hold of the rope. On the big tower two painters hang in front
// of a wall that is half done, and only one of them has turned round.
import * as T from './three.mjs';
import {dress,lapTime,place,ramp,seat,wear} from './place-kit.mjs';
import {beasts,herd} from './place-beasts.mjs';
import {cab,cart,crate,gear,ink,linen,loaf,plank,steel,terrace,window as pane,wood} from './place-props.mjs';

const {sin,cos,abs,exp,atan2,PI}=Math,U=2.6,floor=-.6,red='#ff5b45',warm='#ffb35c';
// The way +Z of a matrix looks, as a turn round the vertical.
const faces=m=>atan2(m.elements[8],m.elements[10]);
// From the top of the tower down to the painters’ plank.
const drop=new T.Matrix4().makeTranslation(0,-13,0);

export function theRiver(context){
 const town=place(context,'The river',{from:.068,to:.147,seed:17,wind:[-.7,.2,1]}),{pen,air,course}=town;
 const one=new T.Vector3(1,1,1),at=(p,x,yaw,draw)=>town.at(p,x,floor,yaw,draw,U);

 // --- the footway outside the cables ------------------------------------------------------------
 const outer=34.6,lamp=i=>.1022+.0029*i;
 terrace(town,.1012,.1408,28.9,outer,{tones:[0x4a4568,0x544e74,0x433e60],edge:0x857fa8,joint:0x2f2c48,step:.0022,deep:1.3});
 for(let i=0;i<14;i++){
  const p=lamp(i),a=town.point(p,outer-.3,floor),b=i<13?town.point(lamp(i+1),outer-.3,floor):null;
  pen.stick(ink,a,[a[0],a[1]+7.4,a[2]],.34);pen.drum('#ffd48a',a[0],a[1]+7.3,a[2],.5,.36,1.1,5);
  if(b)for(const h of [1.6,3])pen.stick(0x857fa8,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.2);
 }
 const wagon=town.actor('Handcart',s=>cart(s,{load:8,seed:5})),pace=1.25,goods=p=>.1158+(p-.105)*lapTime*pace/course.length;
 at(.1262,32.6,.5,s=>{crate(s,0,0,0,.62,0x9c5b38);crate(s,.75,0,.2,.5,0x2fb5c4,.4)});
 const on=(p,x)=>[p,x,floor],stroll=(p,x,look,clip,speed,more={})=>({at:on(p,x),yaw:PI,look,...more,acts:[{do:clip,p:.05,to:[on(p+.03,x)],speed}]});
 // A few walk on and a few have to look back. Those who look back look at the rider.
 const back=(p,x,look,clip,yaw,more={})=>({at:on(p,x),yaw,look,...more,acts:[{do:clip}]});
 const leaving={when:[.068,.147],looks:dress(24,61,{0:[wear.child],3:[wear.silver],5:[wear.basket],8:[wear.bag],9:[wear.lamp],12:[wear.bag],14:[wear.phone],16:[wear.lamp],19:[wear.lamp],21:[wear.pack],22:[wear.lamp]}),people:[
  stroll(.1016,31,0,'carryOn',1.5),stroll(.1019,33,1,'walk',1.5,{size:2.05}),
  back(.1052,30.6,2,'pointUp',.12),back(.1056,32.6,4,'hug',.5),back(.10585,33.3,5,'hug',.5-PI),
  stroll(.1072,31.4,3,'trudge',.9),stroll(.1073,33,6,'walk',.9),
  // the handcart: one pulls, one pushes
  {needed:true,at:on(.1165,31.8),look:7,acts:[{do:'walk',p:.105,to:[on(.1165+.03,31.8)],speed:pace}]},{at:on(.1150,31.8),look:21,acts:[{do:'push',p:.105,to:[on(.1150+.03,31.8)],speed:pace}]},
  back(.1187,30.4,9,'raise',.15),back(.1191,32.6,10,'lookUp',.2),back(.1194,33.6,11,'shade',-.1,{size:2.1}),
  stroll(.1178,33.4,8,'trudge',1.2),stroll(.1209,31,12,'trudge',1.4),stroll(.1213,33.2,13,'walk',1.4),
  back(.1238,30.8,14,'film',.05),back(.1262,32.7,15,'sit',.3),
  stroll(.1250,31.2,16,'lampWalk',1.5),stroll(.1284,30.6,17,'carryOn',1.6),stroll(.1287,32.8,18,'walk',1.6,{size:2.1}),stroll(.1312,31.6,19,'lampWalk',1.6),stroll(.1330,33,20,'walk',1.5),
  back(.1346,30.8,22,'raise',.1),back(.1350,32.6,23,'waveOff',.1)
 ]};

 // --- the painters ---------------------------------------------------------------------------------
 // Frames of the two towers, leaning with the road as the towers do.
 const tower=p=>{const f=course.point(p);return new T.Matrix4().compose(f.p,f.q,one)},first=tower(.1107),second=tower(.1413);
 // As far as they have come: fresh paint along the haunch of the arch.
 pen.inside(first,s=>{
  const z=4.78,line=[[-18.2,29.4,37],[-14.6,28.6,37],[-11.2,30.3,37],[-9.4,31.8,37]],to=[.1,.75,.35,.9];
  for(let i=1;i<line.length;i++){const [a,b,c]=line[i-1],[d,e,f]=line[i],y=z+.03*(i%2);s.face([0x35c0b2,0x2fb0a6,0x35c0b2][i-1],[a,b+to[i-1],y],[d-.2,e+to[i],y],[d+.5*(i%2),f-1.4*(i%2),y],[a,c,y])}
  for(const x of [-15.6,-6.2]){s.beam(ink,[x,38.9,3],[x,39.7,7.4],.4);s.block(steel,x,39,2.2,1.6,.6,1.4)}
 });
 const cradle=town.actor('Painters’ cradle',s=>{
  s.cube(plank,0,0,0,10.6,.34,2.5);s.ledge(0xd8743c,0,.02,1.28,10.6,.5,.08);
  for(const x of [-4.7,4.7]){s.stick(linen,[x,0,-1],[x,12.8,.2],.16);s.stick(linen,[x,0,1],[x,12.8,.2],.16);s.stick(ink,[x,3,-1],[x,3,1],.16)}
  s.stick(ink,[-4.7,3,1],[4.7,3,1],.14);
  for(const [x,tone] of [[1.7,0x35c0b2],[2.6,0xffc94a]]){s.drum(steel,x,.17,.6,.42,.5,.9,6);s.drum(tone,x,1.02,.6,.46,.46,.08,6)}
 });
 const swing=new T.Matrix4(),hang=new T.Matrix4();
 cradle.matrixAutoUpdate=false;
 // The sheets under it take the drops.
 pen.inside(first.clone().multiply(new T.Matrix4().makeTranslation(-10.9,26.2,7.2)),s=>{
  s.cloth(linen,[-4.9,-.2,1.1],[-1.4,-.2,1.1],[-1.6,-4.4,1.3],[-4.7,-3.8,1.3],{down:3,loose:.8});
  s.cloth([0x35c0b2,linen,0xffc94a],[-.6,-.2,1.1],[2.4,-.2,1.1],[2.2,-3.2,1.3],[-.4,-3.7,1.3],{down:3,loose:.8});
  s.sign({tone:.035,w:4.4,h:1.35,at:[3,-1.2,1.35],plate:'#fff1d8',rim:'#d1495b',lines:[{text:'WET PAINT',color:'#c23c5a',font:'round',size:.64}]});
 });
 const painters={when:[.068,.1135],on:swing,home:.1107,looks:[{a:0xf4ead6,b:0x4f6f86,c:0xc98a5e,wear:[wear.hair,wear.cap,wear.broom]},{a:0xffb52e,b:0x3c4a72,c:0xf3c7a2,wear:[wear.bob,wear.brim]}],people:[
  {at:[-1.8,.17,.1],yaw:PI,look:0,size:2.7,acts:[{do:'paint'}]},{at:[3.3,.17,.3],yaw:.1,look:1,size:2.7,acts:[{do:'pointUp'},{p:.1012,do:'warn',yaw:.1},{p:.1048,do:'lookUp',yaw:.1}]}
 ]};
 // On the far tower they have seen who comes to help.
 const crown={when:[.09,.1445],on:second,home:.1413,looks:dress(4,83,{0:[wear.lamp],2:[wear.vest]}),people:[
  {at:[-9.6,38.9,3.6],yaw:.5,look:0,acts:[{do:'raise'}]},{at:[-6.6,38.9,3.2],yaw:PI-.5,look:1,acts:[{do:'cheer'}]},{at:[-3.6,38.9,3.6],yaw:.2,look:2,acts:[{do:'direct'}]},{at:[8.4,38.9,3],yaw:PI+.3,look:3,acts:[{do:'waveOff'}]}
 ]};

 // --- the lift bridge ------------------------------------------------------------------------------
 // Its leaf goes up from the left towards the road and ends in mid-air at x=-33.
 const size=2.9,slope=.42,long=45,hinge=[-41.1,1.2],lift=seat(course,.1354,-32.5,0,-.1),leaf=new T.Matrix4().makeRotationZ(slope).setPosition(hinge[0],hinge[1],0);
 const onLeaf=(d,up=0,z=0)=>new T.Vector3(d,up,z).applyMatrix4(leaf);
 pen.inside(lift,s=>{
  s.inside(leaf,t=>{
   t.cube(0x4b5386,long/2,-.5,0,long,1,14);t.ledge(warm,long/2,-.1,7.06,long,.34,.12);
   const under=x=>-6.4+4.7*x/long;
   for(const z of [-6.9,6.9]){t.face(0x343b68,[0,-1,z],[long,-1,z],[long,under(long),z],[0,under(0),z])}
   t.face(0x262c52,[0,under(0),-6.9],[0,under(0),6.9],[long,under(long),6.9],[long,under(long),-6.9]);
   for(let i=0;i<9;i++){const a=i*5,b=a+5;t.stick(0x6d78b4,[a,i%2?under(a)+.3:-1.2,7],[b,i%2?-1.2:under(b)+.3,7],.5)}
   for(let i=0;i<9;i++)t.stick(0x6d78b4,[2+i*4.6,0,6.6],[2+i*4.6,2.5,6.6],.2);t.stick(0x6d78b4,[2,2.5,6.6],[38.8,2.5,6.6],.22);
   for(let i=0;i<5;i++)t.block(i%2?linen:0xe4574e,long-.4,.1,-5.6+2.8*i,.9,.2,2.8);
   t.block(red,long-.7,.7,6.6,.7,1.2,.7);t.block(red,long-.7,.7,-6.6,.7,1.2,.7);
  });
  // The pier with its engine room, the frame and the counterweight.
  const [x,y]=hinge;
  s.walls(0x3a416e,x-6.5,-18,0,19,18.6,18,0x565f96);s.ledge(0x7a83bd,x-6.5,.4,9.1,19.4,.8,.5);
  for(const d of [-1,1]){s.beam(0x565f96,[x-9,.6,d*7.6],[x-3.6,31,d*7.6],1.5);s.beam(0x565f96,[x+2.4,.6,d*7.6],[x-3.6,31,d*7.6],1.5);s.stick(steel,[x-3.4,31,d*6.6],[x+30.5*cos(slope),y+30.5*sin(slope),d*6.6],.34);s.stick(steel,[x-4,31,d*4],[x-11,20,d*4],.34)}
  s.cube(0x565f96,x-3.6,31.4,0,4.6,2.2,18);s.on(x-3.6,31.4,9.3,0,t=>gear(t,3.1,{teeth:10,w:.8}));
  s.block(0x9c3f4f,x-11.4,17,0,5.4,6.4,11);s.block(red,x-3.6,33.4,9,.9,1.4,.9);
  s.walls(0x6a4a78,x-10,.6,4.6,7,8.6,8,0x4a4658);for(const d of [-1.7,1.7])pane(s,x-10+d,5.4,8.64,2.4,3,{who:d>0});
  s.sign({tone:.05,w:16.4,h:4.6,at:[x-6.4,-3.4,9.2],plate:'#fff1d8',rim:'#3f5aa8',lines:[{text:'LIFT BRIDGE',color:'#33458f',font:'round',size:.44},{text:'BACK IN FIVE MINUTES',color:'#b23a4e',font:'sans',size:.24}]});
  // The road that leads here, and the first in the queue.
  s.cube(0x4b5386,x-34.5,-.4,0,37,2,14);s.ledge(warm,x-34.5,.5,7.06,37,.34,.12);for(const d of [-26,-44])s.beam(0x343b68,[x+d,-20,0],[x+d,-1,0],4,9);
  s.on(x-28,.6,1.4,PI/2,t=>cab(t,{door:true}),size);
 });
 // The name stands on the roof, big enough to be read across the water.
 const bus=town.actor('No. 7',s=>{
  loaf(s,{lit:false});s.cube(ink,0,4.2,0,.16,1.24,7.7);for(const z of [-3,3])s.stick(ink,[0,3.4,z],[0,3.8,z],.2);
  s.on(-.1,4.2,0,-PI/2,t=>t.sign({tone:.018,w:7.5,h:1.12,at:[0,0,0],plate:'#2a2148',rim:'#ffd98a',lines:[{text:'7 · NOWHERE FAST',color:'#ffd98a',font:'round',size:.62}]}));
 },{sheet:512});
 const edge=onLeaf(long).applyMatrix4(lift),way=faces(lift),q=new T.Quaternion(),lean=new T.Euler(0,0,0,'YXZ'),off=new T.Vector3(),frame=new T.Matrix4(),rope=town.actor('Rope of the No. 7',s=>s.beam(0xf0d9a8,[0,0,.5],[0,0,-.5],.34));
 const hand=onLeaf(4.5,2.1,2.6).applyMatrix4(lift),hook=new T.Vector3();
 const crew={when:[.068,.147],on:lift,home:.1345,looks:dress(12,97,{0:[wear.apron],4:[wear.scarf],7:[wear.vest]}),people:[
  ...[0,1,2,3,4,5,6].map(i=>{const s=5.2+2.1*i,spot=onLeaf(s,0,i%2?2.2:4.4);return {at:spot.toArray(),yaw:PI/2,look:i,size:3,phase:.02*i,tempo:1,acts:[{do:'heave'},{p:.146+.00025*(6-i),do:i%3===1?'wave':'cheer',yaw:[.2,PI/2,-.4][i%3]}]}}),
  // One gives the time, one cannot look, and two wait at the engine room.
  {at:onLeaf(21.4,0,5.4).toArray(),yaw:-1.2,look:7,size:3,acts:[{do:'direct'},{p:.146,do:'cheer',yaw:0}]},{at:[hinge[0]-3.6,.7,6.8],yaw:.4,look:8,size:3,acts:[{do:'cower'},{p:.146,do:'cheer',yaw:.4}]},
  {at:[hinge[0]-15.4,.7,7],yaw:.9,look:9,size:3,acts:[{do:'pointUp',yaw:.9},{p:.146,do:'clap',yaw:.6}]}
 ]};
 // The weight at the back: three hang on to the bumper.
 const ballast={when:[.068,.147],on:frame,home:.1365,looks:dress(3,109),people:[-1.9,0,1.9].map((x,i)=>({at:[x,.4,-4.16*size-.75],yaw:0,look:i,size:2.6,acts:[{do:'climb'},{p:.146,do:'cheer',yaw:PI}]}))};
 air.thud(edge.clone().add(new T.Vector3(0,.4,0)),.11615,{size:1.2,n:8,rgb:[.36,.33,.44],dense:.34});
 air.sparks(edge,.1153,{n:18,speed:9,rgb:[1,.72,.36],size:.26,life:.8,flash:2.5,late:.1});
 air.steam([.1354,-81,2],{from:.068,to:.147,size:1.5,n:5,dense:.3});
 const flood=town.light('#ffd9a0',46);flood.position.copy(onLeaf(long-9,9,13).applyMatrix4(lift));
 const foot=town.light('#ffbe70',36);foot.position.set(...town.point(.1195,31,8));

 const people=town.folk('People on the river',[leaving,painters,crown,crew,ballast],{seed:8});
 const dog=town.folk('Dog on the footway',[{at:on(.1022,32),yaw:PI,look:0,size:2.2,acts:[{do:'walk',p:.05,to:[on(.13,32)],speed:1.5}]}],{shape:beasts(),wardrobe:herd('dog',2),seed:5});
 town.close();
 return (t,p)=>{
  if(!town.set(p,t))return false;
  wagon.put(goods(p),31.8,floor,PI,U);
  // The cradle hangs from the top of the tower and swings about it.
  hang.makeRotationX(.022*sin(t*.9)).setPosition(-10.9,39.2,7.2);
  swing.multiplyMatrices(first,hang).multiply(drop);cradle.matrix.copy(swing);cradle.matrixWorldNeedsUpdate=true;
  // On the edge: it cannot make up its mind. Then one long pull, and it comes down on
  // its wheels, bounces and rolls back.
  const pull=ramp(p,.1138,.1161),s=(p-.1161)*lapTime,rolled=ramp(p,.1163,.1212);
  const tip=(.2+.085*sin(t*1.05)+.03*sin(t*2.3+1))*(1-pull)+(s>0?.055*exp(-3.2*s)*abs(sin(s*7)):0);
  lean.set(-(slope-tip),way+PI/2,0);q.setFromEuler(lean);
  off.set(0,-.12*size*(1-pull),-1.55*size-3.6*size*rolled).applyQuaternion(q);
  bus.position.copy(edge).add(off);bus.quaternion.copy(q);bus.scale.setScalar(size);
  frame.compose(bus.position,q,one);
  hook.set(0,1.15*size*.7,-4.2*size).applyQuaternion(q).add(bus.position);
  rope.position.lerpVectors(hook,hand,.5);rope.lookAt(hand);rope.scale.set(1,1,hook.distanceTo(hand));
  people(t,p);dog(t,p);
  flood.power=.42*ramp(p,.085,.1)*(1-ramp(p,.126,.134));foot.power=.35*ramp(p,.096,.106)*(1-ramp(p,.124,.132));
  return true;
 };
}
