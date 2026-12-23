// The two armies round the last stand.
//
// The Ferrylights have made a ring round the place where he comes down. The Rust Choir
// runs at it from the whole slope with everything it has left, and all of that moves as if
// the field held its breath. Then the light goes out from his hand (finale-blows.mjs):
// every bell that it reaches sounds once more and comes apart while it still swings, the
// nearest first and the belfries at the end of the valley last. Whoever was fighting one of
// them stands there alone, with an arm before the eyes. Nobody cheers. One lamp is lit
// again, then a few, then the hill, and the last ones on the ridge answer.
//
// Places are metres in the frame of the last stand (finale-ground.mjs), or an angle and a
// distance from the middle of the ring: 0 is on along the road, 90 away from it.
import {arrival,hand} from './finale-blows.mjs';
import {stands} from './finale-ground.mjs';
import {look,script} from './finale-scenes.mjs';
import {sits} from './finale-titan.mjs';
import {rand} from './tracks.mjs';
import {drill} from './war-drill.mjs';

const {cos,floor,hypot,max,sin,PI}=Math;
// How fast the field still moves, and the same as the pace of a clip.
const slow=.24,pace=.82*slow;
// The lamp that somebody keeps by him: where it stands in the end and how high it hangs, from
// when on it burns, and when it is set down (that one is known when the armies are cast).
export const kept={at:[35.9,1],high:3.7,lit:83.7,down:90};

export function lastStand(stage){
 const d=drill(stage),{to,way}=script(stage,stands[7]),next=rand(811),deck=to(36,0),scene=stage.scene;
 const heart=stage.flat(...to(hand[0],hand[2]));
 // The second at which the light gets to somebody.
 const reached=(q,x)=>{const p=stage.flat(q,x);return arrival(hypot(p.x-heart.x,p.z-heart.z))};
 const polar=(angle,far)=>{const a=angle*PI/180;return to(36+far*sin(a),-1-far*cos(a))};
 // A direction in the world, as degrees away from the ride.
 const phi=(q,x,yaw)=>(stage.heading(q)-yaw)*180/PI*Math.sign(x);
 const outward=angle=>way(sin(angle*PI/180),-cos(angle*PI/180));
 const slowly=parts=>{for(const p of parts)for(const a of p.list)a.beat*=slow;return parts};
 const pair=(place,yaw,n,seed)=>slowly(d.duel(...place,phi(...place,yaw),n,seed));

 // --- the ring ---
 for(const [i,n] of [1,0,4,2,1,3,4,0,1,5,4].entries()){
  const angle=-27+11.4*i+3*(next()-.5);
  for(const p of pair(polar(angle,27.5+2*(next()-.5)),outward(angle+16*(next()-.5)),n,820+i))p.rank=0;
 }
 // Behind them a few with long poles, where they hide nobody.
 for(const [i,angle] of [21,34,47,59,72,86].entries()){
  const p=stage.add('ferry',i%3===1?'leaders':'poles',i*3+1,...polar(angle,20.5+2*next()),outward(angle));
  p.idle(-99,'ready');slowly([p]);
 }
 // One bell has come through, between the two of them. The fork goes up, and in front of it
 // somebody lies on the ground who has nothing but a lamp.
 const lying=to(37.4,-9.8),above=to(40.8,-14.8);
 const under=stage.add('ferry','keepers',0,...lying,above,3.2),breaker=stage.add('choir','leaders',1,...above,lying,3.7);
 under.idle(-99,'under');slowly([under]);
 breaker.idle(-99,'loom');breaker.act(66,'fell',{u:.1,rate:1.4*.225/(reached(...above)-66),mix:0});
 breaker.lasts=2.7;

 // --- the strip beside the road ---
 // They stand with their backs to the rail and don't give a step.
 for(const [i,[x,z]] of [[23.5,-47.5],[25.5,-69],[26,-94],[27,-124],[28,-152]].entries())
  slowly(d.watch({at:to(x,z),face:48,rows:3,files:6,gap:[3.7,4.1],seed:841+i,role:i%2?'poles':'wardens',clip:i%2?'ready':'lock',holes:.1}));
 for(const [i,[x,z]] of [[39,-47],[41.5,-55.5],[41,-70.5],[41.5,-86],[43,-100],[39,-114],[43,-131]].entries())pair(to(x,z),way(1,-.35+.9*(next()-.5)),[4,0,1,3,2,4,5][i],851+i);

 // --- the slope ---
 // They fight all over it, two by two, and between them the packs come down.
 for(const [angle,far,deep,wide,count,seed] of [[20,66,13,17,5,861],[44,74,14,18,6,902],[71,68,13,15,4,863],[22,118,18,24,6,864],[45,126,20,26,6,865],[66,116,18,20,4,866]]){
  const at=polar(angle,far);
  slowly(d.skirmish({at,face:phi(...at,outward(angle)),deep,wide,count,seed,loose:.35}));
 }
 // From (angle, metres) each pack runs so far towards the ring.
 for(const [angle,far,count,deep,wide,run,seed] of [[7,92,17,13,13,44,871],[32,96,18,14,14,46,872],[57,98,18,14,14,46,873],[80,84,13,11,11,38,874],[12,150,16,15,16,48,875],[33,154,16,16,18,48,876],[55,150,14,15,18,46,877]]){
  const at=polar(angle,far),down=outward(angle)+PI,pack=d.mob({at,face:phi(...at,down),count,deep,wide,seed,leaders:2});
  for(const p of pack){
   p.yaw=p.list[0].yaw=down+.3*(next()-.5);
   p.go(57+3*next(),next()<.7?'swarm':'rush',...stage.from(p.q,p.x,down,run*(.92+.2*next())),{rate:pace*(.92+.16*next()),ease:1});
  }
  stage.event('roll',62,...at,{to:stage.from(...at,down,run*.7),until:81,wide:wide*.8,n:30,scale:1.9,dense:.42});
 }
 // Three of the big ones are in the air, and will be for a while.
 for(const [i,[a,far,b,near]] of [[25,112,18,44],[50,104,42,46],[74,96,66,44]].entries()){
  const beast=stage.add('clapper',i,0,...polar(a,far),polar(b,near));
  beast.idle(-99);beast.go(58,'bound',...polar(b,near),{rate:pace*(.8+.1*i),ease:1});
 }
 // The belfries walk behind all of it. When the light is there, they toll.
 for(const [i,[angle,far,size]] of [[14,196,1.25],[41,192,1.5]].entries()){
  const c=stage.add('cantor',i,0,...polar(angle,far),polar(angle,0),size);
  c.idle(-99);c.go(54,'stalk',...polar(angle,far-42),{rate:pace*.8,ease:1});
 }

 // --- across the road ---
 for(const [q,x,rows,files,seed] of [[1.8600,-28,3,7,881],[1.8690,-34,3,8,882],[1.8770,-40,3,8,883],[1.8430,-34,3,7,884]])slowly(d.watch({at:[q,x],face:70,rows,files,gap:[4,4.6],seed,role:'poles',clip:'ready',holes:.14}));
 for(const [q,x,count,seed] of [[1.8640,-72,18,886],[1.8750,-86,20,887]]){
  const pack=d.mob({at:[q,x],face:-100,count,deep:18,wide:26,seed,leaders:2});
  for(const p of pack){look(p,[p.q-.002,-20]);p.go(58+3*next(),'swarm',...stage.from(p.q,p.x,p.yaw,34),{rate:pace,ease:1})}
 }
 {const c=stage.add('cantor',2,0,1.8790,-128,deck,1.5);c.idle(-99);slowly([c])}
 // Lamps on the skyline, all afternoon.
 for(const [q,x,files,seed] of [[1.8868,72,9,891],[1.8862,112,9,892],[1.8855,150,8,893],[1.8866,-64,8,894]])
  slowly(d.watch({at:[q,x],face:0,rows:2,files,gap:[4.4,4.2],seed,role:'poles',to:deck,holes:.1}));

 // --- over it ---
 const fly=(kind,look,size,points,clip,rate)=>stage.fly(kind,look,size,points.map(([S,angle,far,h])=>[S,...polar(angle,far),h]),[[0,clip,rate]]);
 for(const [i,points] of [
  [[62,34,150,64],[70,26,118,52],[78,17,92,43],[84,11,74,37],[90,4,60,33]],[[62,60,140,70],[70,50,116,58],[78,41,98,49],[84,35,86,44],[90,28,76,40]],
  [[62,8,176,58],[70,14,150,54],[78,21,130,50],[84,27,118,48],[90,33,106,46]],[[62,74,120,56],[70,66,96,48],[78,58,78,42],[84,53,68,38],[90,48,58,35]],
  [[62,44,190,74],[70,41,164,68],[78,37,142,62],[84,34,128,58],[90,31,114,54]]].entries())fly('rasp',i%2,5.2,points,i%3?'flap':'glide',.3);
 fly('kite',0,5.2,[[62,-8,120,66],[72,10,108,60],[80,30,104,58],[86,46,112,60],[92,60,130,66]],'soar',.5);
 fly('kite',2,5.2,[[62,70,150,58],[72,54,150,62],[80,40,152,66],[86,28,156,70],[92,16,166,76]],'soar',.5);

 // --- fires, until the light has gone over them ---
 for(const [angle,far,size] of [[4,44,1],[29,50,1.3],[53,46,1.1],[75,58,1.4],[15,82,1.5],[38,104,1.7],[62,92,1.5],[9,128,1.7],[50,150,1.8]]){
  const at=polar(angle,far);stage.event('fire',56,...at,{until:reached(...at)+.35,size});
 }

 // --- the light ---
 stage.event('front',0,...to(hand[0],hand[2]),{when:arrival,tones:[[1,.84,.3],[1,.5,.2],[1,.3,.4],[.72,.45,1],[.36,.68,1],[.42,1,.7]]});
 // What stands on the spans above and hangs in the air over them goes the same way
 // (doom-enemy-wave.mjs), and leaves embers.
 for(const [x,h,z,n,size] of [[27,13,-21,20,2.6],[45,20,-26,24,3],[64,20,-31,26,3.2],[37,30,-35,46,5],[58,34,-39,46,5],[21,22,-20,24,3],[66,25,-24,24,3]]){
  const S=arrival(hypot(x-hand[0],h-hand[1],z-hand[2]));
  stage.event('mote',S+.1,...to(x,z),{h,n,size,over:1,rgb:[1,.5,.16]});stage.event('mote',S+.3,...to(x,z),{h,n:n>>1,size,over:1.4,lift:1.8});
 }
 const alone=[];
 for(const part of scene.parts){
  const {kind}=part;
  if(part.flight){
   if(kind!=='rasp')continue;
   let S=81;for(let i=0;i<4;i++){const k=3*floor((S-part.at)*20);S=arrival(hypot(part.places[k]-heart.x,part.places[k+2]-heart.z,part.places[k+1]-heart.y-hand[1]))}
   part.unmade={at:S,span:2.2};
   stage.event('wake',S,...deck,{part,until:S+1.5,every:.04,scale:1.1,clean:true});
   continue;
  }
  let T=81;for(let i=0;i<4;i++){part.locate(T);T=reached(part.q,part.x)}
  if(kind==='ferry'){
   // Too much light. Then they look, and what they were fighting is gone.
   if(part===under)continue;
   part.act(T-.22,'shade',{face:deck,over:.6,rate:.75+.2*next(),mix:.22});part.dark=T-.1;
   alone.push([part,T]);
  }else if(kind==='choir'){
   if(part!==breaker&&next()<.7)part.act(T-.2,'toll',{rate:.42+.14*next(),over:.5,mix:.16});
   part.unmade={at:T,span:part.lasts??1.7+.7*next()};
   stage.event('mote',T+.3,part.q,part.x,{n:next()<.5?4:3,over:1.2,size:1.1});
  }else if(kind==='clapper'){
   part.unmade={at:T,span:2.4};stage.event('mote',T+.3,part.q,part.x,{n:12,over:1.6,size:2});
  }else if(kind==='cantor'){ // the hammer meets the bell when the light meets both
   part.act(T-2.25,'toll');part.unmade={at:T,span:3.4};
   stage.event('mote',T+.5,part.q,part.x,{n:40,over:3,size:6,lift:2});
  }
 }

 // --- after it ---
 // The first lamp is one of the ring. Then it goes up the slope, faster and faster, and it
 // is the ridge that answers last.
 for(const [part,T] of alone){
  part.locate(T+2);
  const p=stage.flat(part.q,part.x),again=max(T+2.6,83.9+.031*hypot(p.x-heart.x,p.z-heart.z)+1.8*next());
  part.act(again,'raise',{mix:.5,rate:.8,face:deck,over:1.2});part.again=again+.35;
 }
 // Whoever lay on the ground gets up, goes to him, and sets the lamp into the earth there. It
 // is the first one that burns again.
 under.act(reached(...lying)+.7,'rise',{rate:1,mix:.5});under.dark=reached(...lying)-.1;under.again=kept.lit;
 const on=under.go(82.95,'march',...to(kept.at[0]+1.3,kept.at[1]+.8),{ease:1.5,rate:.92});
 under.act(on-.15,'tend',{face:to(26,kept.at[1]+1.6),over:.6,rate:1.1,mix:.35});
 kept.down=on+1.2;
 stage.event('glow',kept.down,...to(...kept.at),{until:99,rgb:[1,.66,.3],power:1.2,size:.6});
 // Somebody that heavy sits down on the bare ground (finale-titan.mjs).
 stage.event('thud',sits,...to(46,-5.4),{n:15,size:1.35,clods:7});
}
