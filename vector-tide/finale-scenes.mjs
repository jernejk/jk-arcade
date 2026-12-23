// What the great ones do to everybody near them.
//
// The war scenes of the finale: dust, sparks and thrown earth where a blow lands, and
// the two armies close by, who duck, fall over, turn their heads or run. Seconds come
// from `at` in finale-blows.mjs, so a spark and the hand that makes it never part.
// Places are metres in the frame of a stand (finale-ground.mjs): to the right of the
// road, and back towards the rider.
import {at} from './finale-blows.mjs';
import {stands} from './finale-ground.mjs';
import {harbours,outward} from './finale-harbours.mjs';
import {covered,fieldShot} from './finale-field.mjs';
import {lineShot} from './finale-line.mjs';
import {stormShot} from './finale-storm.mjs';
import {ramp} from './route-doom.mjs';
import {Vector3} from './three.mjs';
import {rand} from './tracks.mjs';
import {drill} from './war-drill.mjs';

const {atan2,ceil,cos,sin}=Math;
export const script=(stage,stand)=>{
 // A place in the frame of the stand, as (lap, metres from the centre line).
 const to=(x,z)=>stage.from(stand.at,0,stage.heading(stand.at),-z,-x),p=new Vector3(),put=(type,S,x,z,options)=>stage.event(type,S,...to(x,z),options);
 return {
  to,put,
  // The same at a height above the stand, wherever the field itself is there.
  hit(type,S,x,y,z,options){const [q,out]=to(x,z);stage.ground.place(q,out,p);put(type,S,x,z,{...options,h:y+stage.flat(stand.at,0).y-p.y})},
  // The ring of a blow. It gets to the lens of this stand a good second later, and the dust
  // it raises must not stand between the rider and what has just happened.
  ring(S,x,z,shot,options){const {eye}=shot(S+1.3);put('ring',S,x,z,{...options,lens:to(eye[0],eye[2])})},
  // Smoke and embers behind something that is not one of the fighters. `path(S)` is
  // where it is, in the frame of the stand.
  trail(from,until,scale,path){
   const n=ceil((until-from)*20)+1,places=new Float32Array(n*3),deck=stage.flat(stand.at,0).y;
   for(let i=0;i<n;i++){const [x,y,z]=path(from+i/20),[q,out]=to(x,z);stage.flat(q,out,p);places.set([p.x,deck+y,p.z],i*3)}
   const [x,,z]=path(from);put('wake',from,x,z,{part:{at:from,places},until,scale});
  },
  // Where a direction of that frame points in the world.
  way:(dx,dz)=>stage.heading(stand.at)+atan2(-dx,-dz),
  // The same with a height above the stand, for whoever flies there.
  air:(S,x,y,z)=>{const [q,out]=to(x,z);return [S,q,out,y+stage.flat(stand.at,0).y-stage.flat(q,out).y]}
 };
};
// Somebody who stands there from the start and looks at a place.
export const look=(part,place)=>{part.yaw=part.toward(place);part.list[0].yaw=part.yaw;return part};

// --- 1.337 · The line holds --------------------------------------------------------------

function theLine(stage){
 const {put,ring,to,way}=script(stage,stands[0]);
 // Out of the crowd on the slope, over the heads of the column, and down.
 put('fan',at.leap,95,-70,{yaw:way(1,-1),n:12,size:1.1,clods:3,speed:11});
 put('comet',at.leap,95,-70,{to:to(49.5,-1),until:at.landing,over:26,size:1.25,n:76});
 // Dust shows how hard it was, and then it gets out of the way of the next blow.
 put('quake',at.landing,49.5,-1,{n:20,size:1.45,clods:20,life:1.5});
 put('fan',at.landing+.02,49.5,2,{yaw:way(.5,1),arc:1.1,n:16,size:.95,clods:9,speed:24,life:1});
 ring(at.landing,49.5,-1,lineShot,{power:1.1,n:8});
 for(const [S,x,z] of [[7.79,50.5,3.1],[8.08,45.3,.5]])put('thud',S,x,z,{n:8,size:1.1,clods:3});
 // The axe on the forearm, and whoever swung it goes back through the earth.
 put('clang',at.parry,42.8,-1.8,{h:12.9,yaw:way(1,-.4),size:1.05,n:34,power:1.7});
 put('gouge',at.parry+.15,33.6,3,{to:to(26.6,9),until:9.86,n:30,size:.9});
 put('fan',9.84,25.4,9.6,{yaw:way(-.6,.8),n:10,size:.7,clods:7,speed:12,life:1.2});
 // The next one is meant for him. A shield gets there first.
 put('thud',at.shield-.02,42.6,-.4,{n:7,size:1.1,clods:3});
 put('clang',at.shield,40,6.4,{h:9.8,yaw:way(-1,-.2),size:1.5,n:44,chips:14,rgb:[1,.86,.55],power:2});
 ring(at.shield,39,2.6,lineShot,{power:1.1,n:8});
 put('quake',at.shield+.03,36,.8,{n:12,size:.85,clods:8,life:1.4});
 put('gouge',at.shield+.05,37,1,{to:to(34.4,.4),until:11.3,n:14,size:.8});
 for(const [S,x,z] of [[11.17,49.1,3.3],[12.17,45.3,.2]])put('thud',S,x,z,{n:6,size:1,clods:2});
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
 put('puff',at.chain,-38.4,14.8,{n:5,size:1.2});put('thud',19.28,-41,16,{n:9,size:1.2,clods:5});
 put('clang',at.cut,-43.6,19.1,{h:2.9,yaw:way(-.8,.6),size:.8,n:24,chips:13,power:1.2});
 // Hand to hand. Gold falls out of every catch, and the weight goes into the ground.
 for(const [S,x,y,z,side,home] of [[20.34,-35.7,15.1,19.6,1],[at.catches[0],44.7,14.1,9.4,1,true],[23.3,36,15.1,15.5,-1],[at.catches[1],-39,20.4,-12.6,-1,true],[25.88,-31.5,17.3,-4.8,1],[at.catches[2],38.4,16.7,-16.3,1,true]])
  put('clang',S,x,z,{h:y,yaw:way(side,-.1),size:home?.95:.55,n:home?26:12,chips:home?12:4,rgb:warm,hot:[1,.6,.2],power:home?1.5:.7});
 for(const [S,x,z,size] of [[20.41,-34,18.3,1],[21.32,36,11.5,.8],[21.59,33.4,9.7,.8],[22.18,40.1,9.1,.8],[22.55,36.8,13.8,1.1],[23.37,30.7,10.2,.9],[24.6,-31,-11,.9],[26.04,-27.6,-7,.9]])put('thud',S,x,z,{n:7,size,clods:3});
 put('quake',at.down,-31,-12,{n:14,size:.85,clods:11,life:1.5});
 put('gouge',27.64,31.4,-14.6,{to:to(35.4,-15.4),until:28.12,n:20,size:.85});put('thud',28.12,38,-12,{n:8,size:1.1,clods:4});
 for(const [S,x,z] of [[28.74,38.6,-16.1],[29.04,30.8,-18.8],[29.32,35.9,-23.4]])put('fan',S,x,z,{yaw:way(0,1),arc:.7,n:6,size:.6,clods:4,speed:11,life:1.1});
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

// --- 1.549 · The storm answers ---------------------------------------------------------------

const ice=[.62,.84,1];
function theStorm(stage){
 const d=drill(stage),{put,ring,to,way}=script(stage,stands[5]),next=rand(411),cx=32,cz=.6,him=to(cx,cz);
 const round=(angle,r)=>[cx+r*cos(angle),cz+r*sin(angle)];
 // It comes home, and it does not stop at the hand.
 put('clang',at.caught,42.2,-.2,{h:15.6,yaw:way(-1,-.2),size:.95,n:30,chips:12,rgb:ice,hot:[.4,.7,1],power:1.6});
 put('gouge',at.caught+.04,29.4,2.8,{to:to(26.6,1.4),until:41.4,n:16,size:.8});put('gouge',at.caught+.04,37.2,-1.4,{to:to(35.2,-2.6),until:41.4,n:16,size:.8});
 put('quake',41.36,28.6,-.6,{n:9,size:.7,clods:6,life:1.3});
 for(const [S,x,z,size] of [[39.9,37.2,-1.2,.9],[41.9,27.2,2.8,.9],[42.2,36.6,-.4,1],[44.56,36.4,5,1.1],[45.3,27.4,8.4,1.1]])put('thud',S,x,z,{n:7,size,clods:3});
 // Down it comes: light in the hand and at the feet, the earth jumps, and a ring runs
 // out through the dust and both armies.
 put('clang',at.answer,38.4,-2,{h:22.6,yaw:way(0,1),size:1.7,n:26,chips:16,rgb:ice,hot:[.35,.62,1],power:1.5,life:1.3});
 put('clang',at.answer+.05,32,2.4,{h:1.2,yaw:way(0,1),size:1.2,n:40,chips:18,rgb:[.3,.58,1],hot:[.3,.55,1],power:.9,life:1.5});
 put('quake',at.answer+.05,32,-1,{n:13,size:1.15,clods:24,life:1.1});ring(at.answer+.03,32,1,stormShot,{power:1.5,n:6,rgb:[.12,.25,.5]});
 for(const [dx,dz] of [[1,.3],[-.3,-1],[.8,-.8]])put('fan',at.answer+.08,32+8*dx,1+8*dz,{yaw:way(dx,dz),arc:.8,n:7,size:.7,clods:5,speed:24,life:1});
 // Then it jumps over to whatever stands up out of the field.
 for(const [S,x,z,h] of [[43.02,24.3,-3.4,9.4],[43.38,48,7,9.8],[43.76,52.4,-15,9.6],[44.14,37,-11,9]])put('clang',S,x,z,{h:h-.4,yaw:way(1,0),size:.6,n:15,chips:9,rgb:ice,hot:[.35,.62,1],power:1.1});
 // A pack of the Choir has seen him standing there alone. They come from the slope and
 // from behind, and they are nearly there.
 for(let i=0;i<22;i++){
  // Most from behind and from the right, a few come round in front of him.
  const angle=-1.62+2.5*(i+.5*next())/22,near=11.5+(i%3)*3.6+2.4*next(),far=near+23+15*next(),big=i%7===3,p=stage.add('choir',big?'leaders':i%3===1?'chains':'forks',i*3+1,...to(...round(angle+.18*(next()-.5),far)),him);
  p.idle(-99,i%4?'loom':'ring');
  p.arrive(41.9+.055*(near-11)+.3*next(),i%3?'rush':'swarm',...to(...round(angle,near)),{ease:1.4});
  const T=at.answer+.04+(near-9)/42,out=near+8+7*next();
  if(i%5===4){ // thrown back on their feet, and off they go
   p.act(T,'toll',{to:to(...round(angle,near+4)),span:.8,face:him});p.go(44.1+.5*next(),'limp',...to(...round(angle+.2,far+6)),{});continue;
  }
  p.act(T,'hurled',{to:to(...round(angle+.12*(next()-.5),out)),span:1.3+.2*next(),face:him});d.down(T+1.5,p);
 }
 // Four with their backs to him who would not leave. They go down on one knee, the shields
 // ring, and then they get up and walk where he walks.
 for(const [i,[x,z,role]] of [[22.6,-8.2,'wardens'],[27.6,-11.6,'poles'],[45,-6.8,'wardens'],[47.6,-1.4,'poles']].entries()){
  const p=stage.add('ferry',role,i*3+2,...to(x,z),to(cx+(x-cx)*3,cz+(z-cz)*3));
  p.idle(-99,'ready');p.idle(40.4+.2*i,'brace',{over:.6});p.idle(43.7+.15*i,'ready',{over:.8,face:to(cx,40)});
  p.go(44.3+.13*i,'march',...to(x+(x<cx?1:-1),z+13),{});
 }
}

// --- 1.606 · Hold the field -------------------------------------------------------------------

function theField(stage){
 const d=drill(stage),{put,hit,ring,to,way,air,trail}=script(stage,stands[6]),next=rand(611);
 // Somebody that heavy is felt before he is there.
 for(const [S,x,z,size] of [[45.45,62,-8.7,1],[46.05,62.3,-3.8,1],[46.3,56.9,-6.7,1.1],[46.87,57.9,-2.1,1.1],[47.14,51.4,-3.4,1.2],[47.84,51.4,-.2,1.2]])put('thud',S,x,z,{n:8,size,clods:4});
 for(const [S,x,z] of [[46.36,35.1,-1.1],[46.65,35.4,5],[47.32,36.8,-2.2],[47.78,38.6,5.9]])put('thud',S,x,z,{n:6,size:.95,clods:3});
 // Two hands catch the fist. There is no metal in that: a ring of air, and the earth
 // gives way under four feet.
 hit('clang',at.ram,41.4,8.2,3.6,{yaw:way(-1,0),size:1.3,n:0,chips:0,rgb:[1,.84,.66],hot:[.5,.28,.16],power:.9});
 ring(at.ram,41,2.6,fieldShot,{power:1.1,n:6});put('quake',at.ram+.03,41,-3,{n:9,size:.85,clods:14,life:.9});
 for(const [x,z,a,b] of [[38.6,5.9,35.9,6.4],[36.8,-2.2,32.8,-2.6]])put('gouge',at.ram+.05,x,z,{to:to(a,b),until:49.05,n:16,size:.68});
 // Whoever is behind that fist comes after it, one foot before the other.
 for(const [S,x,z,size] of [[48.2,44.7,-4.9,1.1],[48.62,46.7,.3,1],[48.97,39.6,-3.7,1.1]])put('thud',S,x,z,{n:7,size,clods:5});
 for(const [x,z,a,b] of [[39.6,-3.7,44.4,-1.7],[46.7,.3,52.3,-1.1]])put('gouge',at.shove+.03,x,z,{to:to(a,b),until:50.2,n:14,size:.72});
 put('thud',50.2,52.8,-1.1,{n:8,size:1.2,clods:6});
 // The ship gets one too many, and climbs away with smoke behind it (see `raiders` in
 // doom-endgame.mjs for where it flies).
 const ship=S=>{const p=stage.clock.when(S),u=(p-1.605)/.095;return [-43+182*u,35-13*sin(1.37*Math.PI*u)+51*ramp(p,1.636,1.654),-55+37*u]};
 hit('burst',49.72,...ship(49.72),{size:.75,clods:0});trail(49.76,51.9,1.9,ship);
 // Two for the glove, from the side.
 for(const [S,x,y,z] of [[covered[0],43.2,14.2,-3.3],[covered[1],41.6,13.9,-2.4]])hit('clang',S,x,y,z,{yaw:way(1,-.2),size:.7,n:16,chips:7,rgb:[1,.6,.4],power:1});
 hit('clang',at.clash,46.5,10.3,2.6,{yaw:way(1,-.3),size:1.6,n:44,chips:16,power:1.1});
 put('quake',at.clash+.03,41,1.5,{n:9,size:.75,clods:9,life:.9});put('thud',at.clash-.02,36.6,6.1,{n:6,size:.9,clods:4});put('thud',51.62,44.5,.9,{n:5,size:.9,clods:4});
 // He loses the ground, a load of earth goes up with his boots, and then he comes down.
 // The dust goes out low and fast, over the side of the lens, and shows him lying there.
 put('thud',at.free-.12,50,-1,{n:8,size:.9,clods:10});
 put('quake',at.fall,57.6,-5,{n:15,size:1.3,clods:22,life:1.05});
 put('fan',at.fall+.02,55.5,4.6,{yaw:way(-.35,1),arc:1,n:11,size:.85,clods:14,speed:31,life:.62});
 ring(at.fall,57,-1,fieldShot,{power:1.5,n:6});put('thud',at.fall+.26,51.6,-1,{n:6,size:.9,clods:5});
 hit('clang',at.punch,44.7,21,-18.4,{yaw:way(-1,.3),size:2.1,n:42,chips:24,power:.55,life:1.2});

 // A handful have stayed with them. They go down behind their shields at every blow, and
 // then they can hardly believe it.
 for(const [i,[x,z,role]] of [[38,-21.4,'wardens'],[41.8,-19.8,'wardens'],[45.4,-21.6,'wardens'],[39.6,-26,'poles'],[43.6,-25.4,'poles'],[35.4,-25.6,'leaders'],[47.6,-26.4,'poles']].entries()){
  const p=stage.add('ferry',role,i*2+1,...to(x,z),to(46,0)),shield=role==='wardens';p.rest=shield?'lock':'ready';p.idle(-99);
  p.idle(48.3+.04*i,'brace',{over:.2,mix:.12});p.idle(49.7+.1*i,undefined,{mix:.4});
  p.idle(at.clash+.05+.03*i,'brace',{over:.2,mix:.12});p.idle(52.1+.08*i,undefined,{face:to(54,0),over:.7,mix:.4});
  p.idle(at.fall+.07+.03*i,'brace',{mix:.12});p.idle(54.05+.16*i,'cheer',{mix:.35,rate:.75+.2*next()});
 }
 // A pack of the Choir comes in at his heels and rings for him. Then he lands among them.
 for(const [i,[x,z]] of [[66.5,5],[70,-1.6],[73.4,5],[68,-8],[74.6,-5.4],[71.6,10.4],[78,1.4],[79.6,8],[77,-13],[71.6,-14],[82,-6.4],[65.4,12.6]].entries()){
  const far=26+9*next(),p=stage.add('choir',i%5===1?'leaders':i%3?'forks':'chains',i*2+1,...to(x+far,z-.5*far+7*next()),to(48,0));
  const there=47.4+.06*(x-64)+.4*next();
  p.idle(-99);p.arrive(there,i%3?'swarm':'rush',...to(x,z),{ease:1});
  p.idle(there+.3*next(),'ring',{face:to(44,0),over:.5});p.idle(50+.3*next(),'loom',{over:.6,mix:.4});
  const dx=x-58,dz=z+1.5,r=Math.hypot(dx,dz),T=at.fall+r/42,out=(11+7*next())/r;
  if(r<19){p.act(T,'hurled',{to:to(x+dx*out,z+dz*out*.8),span:1.3+.2*next(),face:to(58,-1.5)});d.down(T+1.35,p)}
  else{p.act(T,'toll',{to:to(x+4,z+.2*dz),span:.7,face:to(58,-1.5)});p.go(54.5+.5*next(),'limp',...to(x+26,z-9),{})}
 }
 // Over the slopes they hunt each other against the red sky. One of the hunters is
 // fast enough.
 const got=50.1,prey=stage.fly('rasp',1,5.2,[air(46.4,108,52,-108),air(48,68,44,-86),air(49.2,36,40,-78),air(got,13,42,-82),air(50.9,-7,34,-96),air(51.7,-25,17,-116),air(52.3,-37,7,-130)],[[0,'flap'],[47.8,'glide'],[got,'spin',1.2]]);
 stage.fly('kite',0,5.2,[air(46.7,116,62,-112),air(48.4,68,52,-86),air(49.5,33,46,-78),air(got,14.4,44,-81),air(50.9,2,51,-74),air(52,-10,66,-58),air(53.6,-16,86,-22)],[[0,'swoop'],[50.2,'heel'],[51.3,'soar']]);
 hit('clang',got,13.4,42.4,-81.6,{yaw:way(-1,-.2),size:1.8,n:28,chips:14,power:1.1});
 stage.event('wake',got,...to(13,-82),{part:prey,until:52.3,scale:1.8});put('quake',52.3,-37,-130,{n:16,size:1.6,clods:8});put('fire',52.5,-37,-130,{until:60,size:1.5});
 // An upright picture has room for two more, high up.
 stage.fly('rasp',0,5.4,[air(48.2,-34,60,-104),air(49.8,8,68,-92),air(51.4,42,63,-86),air(53,72,52,-94),air(54.8,100,42,-116)],[[0,'glide'],[50,'flap'],[52.4,'stoop'],[53.6,'flap']]);
 stage.fly('kite',2,5.2,[air(48.9,-36,66,-104),air(50.5,8,72,-90),air(52,42,66,-84),air(53.5,72,55,-92),air(55.2,98,46,-112)],[[0,'soar'],[51,'swoop'],[53.8,'heel']]);
}

// --- the other harbours --------------------------------------------------------------------------

// Who comes through the gates high on the slopes (finale-harbours.mjs). `out` is metres in
// front of the sill and to the left of its middle. Nobody is there before they run up to it
// from behind, and until they are through they are shadows in the gate.
const answer=(name,people)=>{
 const h=harbours.find(o=>o.name===name),{at:lap,x,opens:[a,b],light}=h;
 return [name,{from:h.from,to:h.to},stage=>{
  const yaw=outward(stage,h),out=(ahead,left=0)=>stage.from(lap,x,yaw,ahead,left),until=stage.clock.at(h.to)+2;
  const through=parts=>{for(const part of parts){part.gate=name;part.born=part.list[1].at;part.done??=part.list.at(-1).at+part.list.at(-1).span}return parts};
  stage.event('glow',a+.5,...out(9),{until,rgb:light,power:1.5,size:1.1});
  people({stage,d:drill(stage),out,through,on:b-.6,next:rand(Math.round(lap*1e4))});
 }];
};
const answers=[
 // Porters who have put down their baskets and kept the poles.
 answer('Lanternwade',({d,out,through,on})=>{
  through(d.column({path:[out(-9),out(14),[1.4308,-84],[1.4246,-72]],files:3,ranks:7,gap:[4,5],clip:'storm',at:on,seed:461,leader:false,ease:1,step:false,sway:1.2,fan:1.7,role:r=>r%3===2?'haulers':'poles'}));
 }),
 // The watch from the quay, in step, and they sing.
 answer('Chalkhaven',({d,out,through,on})=>{
  through(d.column({path:[out(-9),out(16),out(48,2),out(84,-4)],files:4,ranks:6,gap:[3.7,4.4],clip:'jogging',at:on,seed:462,ease:1,role:r=>r%3?'wardens':'poles'}));
 }),
 // The yard brings what it has built in the winter. A pack of the Choir stands with its back
 // to that hill. They see their own shadows first, then they turn round.
 answer('Rimewharf',({stage,d,out,through,on,next})=>{
  const sill=out(0),wagons=[[1,7,0],[3,-7,.35]].map(([look,left,late],i)=>{
   const w=d.wagon(look,{path:[out(-7,left),out(16,left*1.1),out(78,left*1.6)],at:on+late,crew:3,seed:463+i});through([w,...w.crew]);
   return {w,left};
  });
  through(d.column({path:[out(-21),out(15),out(46),out(82,5)],files:3,ranks:7,gap:[4,5.2],clip:'storm',at:on+1.2,seed:465,leader:false,ease:1,step:false,fan:1.8,role:r=>r%3?'poles':'wardens'}));
  const pack=d.mob({at:out(33),face:211,count:20,deep:7,wide:15,seed:467,leaders:2,knots:4}),{f}=pack;
  for(const p of pack){
   p.idle(on-.5+.5*next(),'ring',{face:sill,over:.5,mix:.3});
   // Whoever stands in the way of a wagon flies. The others make room, fast.
   const {w,left}=wagons[p.v>0?0:1],far=stage.stretch(...sill,p.q,p.x)-7*1.2;let T=on+.4;
   while(T<on+6){w.locate(T);if(stage.stretch(...sill,w.q,w.x)>=far)break;T+=.05}
   const side=Math.sign(p.v-left*1.2)||1;
   if(Math.abs(p.v-left*1.2)<6){p.act(T,'hurled',{to:f.at(p.u+8+5*next(),p.v+side*(6+4*next())),span:1.35,face:sill});d.down(T+1.3,p)}
   else p.go(T-.5*next(),'rush',...f.at(p.u+14+8*next(),p.v+side*(22+10*next())),{ease:1});
  }
 }),
 // A whole city that has heard it is needed. They have been on their way over that bridge
 // for a while, and they come out under the one who flies.
 answer('Manybridge',({d,out,through})=>{
  through(d.column({path:[out(-9),out(15),out(44),[1.7730,38]],files:4,ranks:10,gap:[3.6,4.8],clip:'storm',at:61.5,seed:466,leader:false,ease:1,step:false,sway:1.6,fan:2,role:(r,c)=>(r+c)%4===1?'wardens':(r+c)%4===3?'haulers':'poles'}));
 })
];

export const contacts=[
 ['The line holds',{from:1.337,to:1.397},theLine],
 ['The relay',{from:1.4187,to:1.4945},theRelay],
 ['The storm answers',{from:1.5475,to:1.6135},theStorm],
 ['Hold the field',{from:1.606,to:1.6745},theField],
 ...answers
];
