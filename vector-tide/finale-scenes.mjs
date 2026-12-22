// What the great ones do to everybody near them.
//
// The war scenes of the finale: dust, sparks and thrown earth where a blow lands, and
// the two armies close by, who duck, fall over, turn their heads or run. Seconds come
// from `at` in finale-blows.mjs, so a spark and the hand that makes it never part.
// Places are metres in the frame of a stand (finale-ground.mjs): to the right of the
// road, and back towards the rider.
import {at} from './finale-blows.mjs';
import {stands} from './finale-ground.mjs';
import {rand} from './tracks.mjs';
import {drill} from './war-drill.mjs';

const {atan2,floor}=Math;
const script=(stage,stand)=>{
 // A place in the frame of the stand, as (lap, metres from the centre line).
 const to=(x,z)=>stage.from(stand.at,0,stage.heading(stand.at),-z,-x);
 return {
  to,put:(type,S,x,z,options)=>stage.event(type,S,...to(x,z),options),
  // Where a direction of that frame points in the world.
  way:(dx,dz)=>stage.heading(stand.at)+atan2(-dx,-dz),
  // The same with a height above the stand, for whoever flies there.
  air:(S,x,y,z)=>{const [q,out]=to(x,z);return [S,q,out,y+stage.flat(stand.at,0).y-stage.flat(q,out).y]}
 };
};
// Somebody who stands there from the start and looks at a place.
const look=(part,place)=>{part.yaw=part.toward(place);part.list[0].yaw=part.yaw;return part};

// --- 1.337 · The line holds --------------------------------------------------------------

function theLine(stage){
 const {put,to,way}=script(stage,stands[0]);
 // Out of the crowd on the slope, over the heads of the column, and down.
 put('fan',at.leap,95,-70,{yaw:way(1,-1),n:12,size:1.1,clods:3,speed:11});
 put('comet',at.leap,95,-70,{to:to(49.5,-1),until:at.landing,over:26,size:1.25,n:76});
 // Dust shows how hard it was, and then it gets out of the way of the next blow.
 put('quake',at.landing,49.5,-1,{n:20,size:1.45,clods:20,life:1.5});
 put('fan',at.landing+.02,49.5,2,{yaw:way(.5,1),arc:1.1,n:16,size:.95,clods:9,speed:24,life:1});
 put('ring',at.landing,49.5,-1,{power:1.1,n:8});
 for(const [S,x,z] of [[7.62,50.4,.4],[8.28,44.6,2.6]])put('thud',S,x,z,{n:8,size:1.1,clods:3});
 // The axe on the forearm, and whoever swung it goes back through the earth.
 put('clang',at.parry,41.4,1.2,{h:11.6,yaw:way(1,-.4),size:1.05,n:34,power:1.7});
 put('gouge',at.parry+.2,37.6,3,{to:to(28,7.2),until:9.86,n:30,size:.9});
 put('fan',9.84,27.6,7.4,{yaw:way(-.8,.6),n:10,size:.7,clods:7,speed:12,life:1.2});
 for(const [S,x,z] of [[9.94,46.4,1.6],[10.44,43.6,4.6]])put('thud',S,x,z,{n:8,size:1.1,clods:3});
 // The next one is meant for him. A shield gets there first.
 put('clang',at.shield,38.2,1.9,{h:10.2,yaw:way(-1,-.2),size:1.5,n:44,chips:14,rgb:[1,.86,.55],power:2});
 put('ring',at.shield,37.6,1.4,{power:1.1,n:8});
 put('quake',at.shield+.03,35,.8,{n:12,size:.85,clods:8,life:1.4});
 put('gouge',at.shield+.05,35.4,.6,{to:to(32.9,0),until:11.3,n:14,size:.8});
 for(const [S,x,z] of [[11.86,46,4.2],[12.3,43.4,1.2]])put('thud',S,x,z,{n:6,size:1,clods:2});
}

// --- 1.419 · The relay ---------------------------------------------------------------------

const warm=[1,.84,.46];
function theRelay(stage){
 const d=drill(stage),{put,to,way,air}=script(stage,stands[1]),next=rand(311),marks=[[-37,14],[37,10],[-30,-12],[30,-16]].map(p=>to(...p));
 // The first one. Two with chains catch a shin, the rest run at it, and one cut of the
 // sword gets rid of all of them.
 for(const [i,[x,z]] of [[-47,24],[-49.4,20.4]].entries()){
  const p=stage.add('choir','chains',i*2,...to(x,z),marks[0]);
  p.idle(-99);d.land(p,'whirl',at.chain-.02*i,{face:marks[0]});p.idle(at.chain+.3,'loom');
  p.act(at.cut+.05+.05*i,'hurled',{to:to(x-9,z+8-3*i),span:1.35,face:marks[0]});d.down(at.cut+1.35,p);
 }
 // They come from the left and from behind, so that nobody stands in front of it.
 for(const [i,[x,z,sx,sz,ox,oz]] of [[-45.6,15,-53,2,-54,20],[-43,11.6,-47,-8,-50,4],[-34.4,7.8,-31,-12,-31,-3],[-52,25,-62,33],[-47.6,8.6,-55,-9]].entries()){
  const p=stage.add('choir',i%3?'forks':'leaders',i*5+1,...to(sx,sz),marks[0]);
  p.idle(-99,'ring');p.arrive(at.cut-.06*i,i%2?'rush':'swarm',...to(x,z),{ease:1});
  if(ox){p.act(at.cut+.04*i,'hurled',{to:to(ox,oz),span:1.35,face:marks[0]});d.down(at.cut+1.32,p);continue}
  p.act(at.cut+.1,'toll',{to:to(x*1.03,z+5),span:.6,face:marks[0]});p.idle(20.62+.1*next(),'loom',{face:marks[1],over:.6});
 }
 put('puff',at.chain,-38.4,14.8,{n:5,size:1.2});put('thud',at.chain+.18,-41,16,{n:9,size:1.2,clods:5});
 put('clang',at.cut,-40,15.6,{h:2.4,yaw:way(-.8,.6),size:.8,n:24,chips:13,power:1.2});
 // Hand to hand. Gold falls out of every catch, and the weight goes into the ground.
 for(const [S,x,y,z,side,home] of [[20.14,-33.8,15.3,18.8,1],[at.catches[0],44.7,13.6,9.4,1,true],[23.01,33.9,15.3,14.8,-1],[at.catches[1],-38.9,20.3,-12.7,-1,true],[25.59,-29.6,17.5,-5,1],[at.catches[2],38.4,16.7,-16.3,1,true]])
  put('clang',S,x,z,{h:y,yaw:way(side,-.1),size:home?.95:.55,n:home?26:12,chips:home?12:4,rgb:warm,hot:[1,.6,.2],power:home?1.5:.7});
 for(const [S,x,z,size] of [[20.12,-35.4,16,1],[21.47,33.4,8.6,.8],[21.79,35.4,11.6,.8],[22.32,37.4,8.8,.8],[22.6,38.6,10.6,1.1],[23,34.6,11,.9],[24.6,-29.6,-11,.9],[25.55,-30,-9.4,.9]])put('thud',S,x,z,{n:7,size,clods:3});
 put('quake',at.down,-31,-12,{n:14,size:.85,clods:11,life:1.5});
 put('gouge',27.64,31.4,-14.6,{to:to(35.4,-15.4),until:28.12,n:20,size:.85});put('thud',28.12,38,-12,{n:8,size:1.1,clods:4});
 for(const [S,x,z] of [[28.5,33.4,-15],[28.95,33.2,-21]])put('fan',S,x,z,{yaw:way(0,1),arc:.7,n:7,size:.6,clods:5,speed:11,life:1.1});
 // A rasp comes up behind the light and nearly has it. A kitewarden has seen that.
 const thief=stage.fly('rasp',0,4.6,[air(22.4,64,24,-52),air(23.1,40,32.5,-24),air(23.65,20.5,35.6,-4),air(at.snatch,5,35.4,2.6),air(24.35,-5,34,-.4),air(at.rammed,-8.6,32.8,-1.8),air(25,-22,25,-17),air(25.5,-36,14,-29),air(25.95,-46,3,-38)],[[0,'flap'],[23.5,'stoop'],[at.rammed,'spin',1.2]]);
 // It dives out of the sky on the right, never between the lens and the light.
 stage.fly('kite',2,4.4,[air(22.6,74,58,6),air(23.4,40,53,12),air(24,16,44,8),air(at.rammed,-5.2,35,-.6),air(24.9,-13,26,-20),air(25.6,-8,24,-52),air(27,26,40,-100)],[[0,'swoop'],[24.7,'heel'],[25.8,'soar']]);
 put('clang',at.rammed,-6.6,-.6,{h:34,yaw:way(-1,-.3),size:1.05,n:30,chips:16,power:1.4});
 stage.event('wake',at.rammed,...to(-8,-1.6),{part:thief,until:25.95,scale:1.3});
 put('quake',25.95,-46,-38,{n:18,size:1.35,clods:12,life:2});put('fire',26.1,-46,-38,{until:34,size:1.2});
 // Both packs of bells follow it with everything they have. They run where it is, and
 // it is gone again. Their heads go round as one.
 const turned=(pack,T,place,clip)=>{for(const p of pack)p.idle(T+.16*next(),clip,{face:marks[place],over:.45,mix:.3})};
 const left=d.mob({at:to(-40,-52),face:180,count:20,deep:9,wide:9,seed:313,leaders:2});
 for(const p of left)look(p,marks[0]);
 turned(left,20.5,1,'ring');
 d.storm(left,{at:23.7,to:to(-39,-32),seed:314,lag:.5,fight:false});
 turned(left,25.95,3,'ring');
 const right=d.mob({at:to(45,-104),face:180,count:20,deep:9,wide:11,seed:315,leaders:2});
 for(const p of right)look(p,marks[0]);
 turned(right,20.6,1,'ring');turned(right,23.4,2,'loom');
 d.storm(right,{at:26.6,to:to(41,-88),seed:316,lag:.4,fight:false});
 // A company has stood in the way of the last runner. Now it is a street with lamps.
 for(let i=0;i<7;i++)for(const side of [-1,1]){
  const z=-27-5.1*i-(side>0?2.2:0),p=stage.add('ferry',i===6?'wardens':i?'poles':'leaders',i*2+(side>0?1:0),...to(33.4+side*2.1+(next()-.5),z),marks[2]);
  p.idle(-99,'ready');p.idle(25.7+.2*next(),'ready',{face:marks[3],over:.5});
  const T=p.go(27.42+.09*i+.05*next(),'jogging',...to(33.6+side*6.7,z),{ease:3});
  p.act(T+.04,'raise',{face:to(33.6,z+6),mix:.35,rate:1.15});
 }
 const gate=d.wall({at:to(33.6,-70),face:0,n:7,gap:2.9,seed:317,leader:false});
 d.charge(gate,{crash:i=>28.05+.07*Math.abs(i-3),far:26,seed:318,holes:.1});
 // Low down between them the little ones have a fight of their own.
 for(const [x,z,from,until,seed,role] of [[48,20,19.6,25,322,'wardens'],[-25.4,-28,21.6,27,323,'poles'],[25.4,-24,23.4,28.4,324,'wardens']])
  d.bout({at:to(x,z),face:x<0?100:80,from,until,seed,role,far:13,open:.8});
}

export const contacts=[
 ['The line holds',{from:1.337,to:1.397},theLine],
 ['The relay',{from:1.4187,to:1.4945},theRelay]
];
