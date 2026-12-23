// The stand on the high fields.
//
// Between story distance .5565 and .6725 the road runs through farmland that climbs on
// both sides. The Rust Choir comes over the crest, and the Terrace watch leaves its
// harvest and holds the slope: trays locked, a charge of bellnecks, stilt walkers in the
// middle of it, paper kites overhead. Then all of them stop and look up at the ridge.
// A front of light runs out from it. The grass bows, and every lamp and every bell mouth
// in the valley goes out. Nobody is hurt by it. It is dark, and then somebody strikes a
// light, and the next one takes it from them.
//
// It is played like the war on lap two (see war.mjs, war-field.mjs, war-drill.mjs) and
// keeps its rule: the distance alone says who is where, so every seek finds the same
// field. Seconds are seconds of the scenic ride from .545 on, places are (lap, metres
// from the centre line), left is negative.
import * as T from './three.mjs';
import {crowd} from './crowd.mjs';
import {Section} from './city-geometry.mjs';
import {clockwork,draw,look,looks,measure,soft,Stage} from './war-field.mjs';
import {effects,enlight} from './war-effects.mjs';
import {drill,size} from './war-drill.mjs';
import {battleground,lay} from './war-ground.mjs';
import {meadow} from './meadow.mjs';
import {rand} from './tracks.mjs';
import {flareValue,glow} from './tune.mjs';
import {doomMarks as m,ramp,tourPace} from './route-doom.mjs';
import {noShadow} from './unmake.mjs';
import {join} from './vigil-bind.mjs';
import {dressAs,lampsOf,lantern,people,stick,unlit,warm} from './vigil-cast.mjs';
import {herd,lights} from './vigil-beasts.mjs';
import {keepers,mouth,rest,survey} from './vigil-rest.mjs';
import {flood,flooded,terraces} from './vigil-terraces.mjs';
import {breath,furnish,harvest,splashes} from './vigil-harvest.mjs';
import {craters,dust,earthen,falls,glows,landing,ripples,shock,spared,under,walled} from './vigil-landing.mjs';
import {weave} from './vigil-weave.mjs';

const {abs,cos,floor,hypot,max,min,sin,sqrt,PI}=Math,TAU=PI*2;
// The farmland, and the ground as a whole: it goes on to the foot of the mountain.
export const farmed=[.5565,.6725],ridge=[.612,-31];
const piece=(farmed[1]-farmed[0])/15;
export const laps=[farmed[0],farmed[0]+18*piece];
const clock=length=>clockwork(length,{pace:tourPace,from:.38,to:.71,start:.545});
// Who has asked for less motion sees one clear moment of each part: the harvest, the
// baskets that burn, both lines locked and leaning on each other, everybody still, the dark,
// the lamps that are back, and those of the pine on their way. Nobody beside the road may be
// in the middle of a blow then, so the seconds are chosen for that. Pairs that fight in a
// loop know no second. For them it is where the wall clock stands: `held`.
export const stills=[[.39,-12.6],[.4785,-6.2],[.53,5.42],[.5935,10.4],[m.snap,15.5],[.6385,20.2],[.6835,24.6]],held=13.4;

// --- the front of light -----------------------------------------------------------------

// How far it has run, so many seconds after the pinch. It leaves with the ring that was
// always there and then gets faster and faster.
const ringed=.77,first=47,speed=first*1.2/ringed,gain=105;
export const reach=s=>s<=0?0:s<ringed?first*(s/ringed)**1.2:first+speed*(s-ringed)+gain*(s-ringed)**2;
export const passes=far=>far<first?ringed*(far/first)**(1/1.2):ringed+(sqrt(speed*speed+4*gain*(far-first))-speed)/(2*gain);

// --- who is who --------------------------------------------------------------------------

// The drill book asks for the kinds of lap two. Here other bodies answer to those names,
// and once a scene is written they get their own.
const ours={ferry:'terrace',wagon:'bellneck',rasp:'stilts',kite:'lampkite',clapper:'crane'};
// How far each of them reaches from its middle, one metre tall. The tape of lap two only
// knows its own armies: it measures the way of ours, and we put in the size.
export const spans={terrace:3.3,bellneck:4.4,stilts:5.4,lampkite:4.3,crane:1.9};
function tape(part){
 const {kind,scale}=part,span=spans[kind];
 if(!span)return measure(part);
 part.kind='ferry';measure(part);part.kind=kind;
 part.ball.radius+=span*scale-part.reach;part.reach=span*scale;
}
const spent=looks.choir.length,choirLooks=[...looks.choir,...looks.choir.map(l=>({...l,c:0x241a1f}))];
class Field extends Stage{
 constructor(ground,length){
  super(ground,length,{clock:clock(length),stills});
  const {choir,cantor}=this.shapes,{stilts,bellneck,lampkite,crane}=herd(),folk=people();
  this.shapes={ferry:folk,choir,cantor,wagon:bellneck,rasp:stilts,kite:lampkite,clapper:crane,terrace:folk,bellneck,stilts,lampkite,crane};
  this.rigs=Object.fromEntries(Object.entries(this.shapes).map(([k,s])=>[k,s.rig??s.near.rig]));
  const p=this.flat(...ridge);this.centre=[p.x,p.z];
 }
 // Somebody of the Terrace watch who is in no drill book: a reaper, a lamp bearer …
 person(role,i,q,x,face=0,scale=size){const p=this.add('ferry','poles',i,q,x,face,scale);p.look=dressAs(role,i);return p}
 // Metres from the ridge, and the second at which the light gets there. After some 300
 // metres the curtain is too faint to see, and whatever is further away goes out with it.
 away(q,x){const p=this.flat(q,x);return hypot(p.x-this.centre[0],p.z-this.centre[1])}
 dusk(q,x){return this.clock.at(m.snap)+min(2.05,passes(this.away(q,x)))}
 settle(scene){
  for(const part of scene.parts){
   part.kind=ours[part.kind]??part.kind;
   // The dark twin of its look, and what shines on it.
   const {kind}=part;
   if(kind==='stilts')part.upright=true;
   part.shine=kind==='terrace'?lampsOf(part.look):lights[kind]?.(part.look)??part.lamps;
   part.twin=part.look+(kind==='terrace'?unlit:kind==='choir'?spent:kind==='cantor'?2-part.look:this.shapes[kind].unlit??0);
   part.base=part.look;part.lamps=part.shine;part.out??=1e3;
  }
  super.settle(scene);
 }
}
// A lamp is lit from one second on and out from another. Everybody else is dressed once.
function kindle(part,S){
 const burns=S>part.lit+.15&&S<part.out;
 part.look=burns?part.base:part.twin;part.lamps=burns?part.shine:none;
}
const none=[];

// --- the stand ----------------------------------------------------------------------------

const lying=new Set(['fall','flung','drop','hurled']);
// Everybody stops, whoever is nearest to the ridge first, and looks up at it. When the
// light comes they brace, and then they stand in the dark.
function halt(stage,T,seed){
 const next=rand(seed),on=stage.clock.at(m.snap);
 for(const part of stage.scene.parts){
  if(part.flight){const [,q,x]=part.last;part.out=stage.dusk(q,x);continue}
  const calm=part.kind==='ferry'?(next()<.5?'gaze':'stand'):part.kind==='choir'?'still':part.kind==='cantor'?'mute':part.rest,{list}=part;
  part.locate(T);
  const stop=T+stage.away(part.q,part.x)/110+.5*next();
  while(list.length>1&&list.at(-1).at>stop)list.pop();
  const a=list.at(-1);
  part.locate(stop);part.out=stage.dusk(part.q,part.x);
  const wave=max(part.out,on+.2);
  if(lying.has(a.clip)){
   // Whoever was knocked down gets up again and looks as well.
   if(part.kind!=='ferry')continue;
   part.act(max(stop+1.1+next(),a.at+1.6),'rise',{face:ridge});part.idle(part.list.at(-1).at+1.9,calm,{mix:.5});
  }else{
   // A blow that has started is finished.
   const free=a.mode===1&&a.span===0?min(stop+1.1,a.at+(1-a.u)/a.beat):stop;
   part.idle(max(stop,free,a.at+.05),calm,{face:ridge,mix:.8,over:1.2,rate:.7});
  }
  if(part.kind==='ferry'){part.idle(wave-.12,'brace',{mix:.16});part.idle(wave+1.05,'stand',{mix:.7,rate:.6})}
  else if(part.kind==='choir')part.act(wave-.05,'toll',{mix:.1,rate:.55}),part.idle(wave+1.2,'still',{mix:.6});
 }
}
// A row of riders, heads down, and whoever is in the way.
function ride(stage,d,{from,by,to,on,at,count,seed}){
 const next=rand(seed),yaw=stage.bearing(...by,...to),riders=[];
 for(let i=0;i<count;i++){
  const row=(i+1)>>1,side=i%2?1:-1,v=side*row*4.6+(next()-.5),back=row*4.2+next()*1.6,yaw0=stage.bearing(...from,...by);
  const b=stage.add('wagon',6+i%3,0,...stage.from(...from,yaw0,-back,v),yaw0,3.1+.25*next());
  b.idle(-99);
  let T=b.go(at,'gallop',...stage.from(...by,yaw,-back,v),{ease:1,rate:.9});
  T=b.go(T,'gallop',...stage.from(...to,yaw,-back*.8,v*1.15),{rate:.9});
  b.go(T,'gallop',...stage.from(...on,yaw,-back*.6,v*1.5),{ease:2,rate:.86});
  b.hit=T;riders.push(b);
  // The bells it goes through: one is thrown aside, one is knocked over.
  for(let j=0;j<2;j++){
   const s=j?-1:1,hit=T+.12+.16*j+.1*next(),spot=stage.from(...to,yaw,4.5*j-back*.8+2.5,v*1.15+s*(1.4+next())),c=stage.add('choir','forks',floor(next()*12),...spot,yaw+PI+(next()-.5)*.7,size*(.94+.12*next()));
   c.idle(-99,next()<.5?'loom':'ring');
   c.act(hit,'hurled',{to:stage.from(...spot,yaw,7+6*next(),s*(4+5*next())),span:1.35,face:yaw+PI,over:.3});d.down(hit+1.3,c);
   if(!j){stage.event('spark',hit,...spot,{h:4,size:1.5,n:9});stage.event('throw',hit+.04,...spot,{h:4,kind:3,speed:10})}
  }
 }
 stage.event('roll',at+1,...from,{to:by,until:riders[0].hit-1.6,wide:9,n:26,scale:1.3,dense:.42});
 stage.event('roll',riders[0].hit-1.7,...by,{to:on,until:riders[0].hit+1.4,wide:11,n:34,scale:1.6,dense:.45});
 return riders;
}
// High over it all, wading like a heron: long steps, then the flail comes round and
// whoever is under it flies.
function wade(stage,d,{path,at,blows,look:l,seed}){
 const next=rand(seed),w=stage.add('rasp',l,0,...path[0],path[1],3.35+.3*next());
 w.idle(-99);let T=at;
 for(const spot of path.slice(1))T=w.go(T,'stride',...spot,{rate:.95,ease:3});
 for(const [when,side] of blows){
  const on=max(T+.3,when-1.25);w.locate(on);
  const yaw=w.yaw+side*.5,spot=stage.from(w.q,w.x,yaw,7.5,1.5);
  w.act(on,'sweep',{rate:.9,face:yaw,mix:.3});T=on+2.7;
  for(let j=0;j<2;j++){
   const place=stage.from(...spot,yaw,1.5*j,-2.4*j),c=stage.add('choir',j?'chains':'forks',floor(next()*12),...place,yaw+PI,size);
   c.idle(-99,'loom');c.act(on+1.24+.12*j,'hurled',{to:stage.from(...place,yaw,5+4*next(),9+5*next()),span:1.35,face:yaw+PI,over:.3});d.down(on+2.5+.12*j,c);
  }
  stage.event('spark',on+1.24,...spot,{h:4.5,size:1.8,n:12});stage.event('throw',on+1.3,...spot,{h:4,kind:3,speed:11});
 }
 return w;
}
function kite(stage,l,points,moves,drops=[]){
 const k=stage.fly('kite',l,3.4,points,moves);
 k.last=points.at(-1);
 for(const [T,q,x,h,to] of drops)stage.event('shell',T,q,x,{h,to,span:1.7,fall:15,quiet:true,size:.75,clods:3});
 return k;
}
const quietly=[[-99,'soar']];

function stand(stage){
 const d=drill(stage),stop=7.75;
 // The main line. It holds the slope behind the two platforms with its back to the road,
 // so the lens looks over its shoulders at the red mouths that come down.
 const line=d.wall({at:[.6030,-101],face:80,n:12,seed:4,gap:3,bow:1.6,leader:[-6.5,4]});
 d.charge(line,{crash:i=>3.75+.055*(line.n-1-i)+.05*(i%2),shove:5.05,steps:2,far:42,seed:14,holes:.06,flying:.55,over:[3,8]});
 d.storm(d.mob({at:[.6050,-182],face:-96,count:32,deep:22,wide:46,seed:31,leaders:2}),{at:2.9,to:[.6040,-128],seed:32,lag:.9});
 stage.event('roll',1.6,.6050,-172,{to:[.6036,-122],until:4.4,wide:26,n:46,scale:1.7,dense:.4});
 // The riders go past the platform and into the flank of it.
 ride(stage,d,{from:[.5842,-70],by:[.5958,-83],to:[.6052,-121],on:[.6100,-142],at:-.6,count:7,seed:41});
 // Those who got there first, and the ones who have been fighting since the alarm.
 d.skirmish({at:[.5975,-96],face:95,deep:22,wide:30,count:5,seed:51});
 d.skirmish({at:[.6120,-118],face:100,deep:34,wide:44,count:9,seed:52});
 for(const [i,spot] of [[.6068,-103],[.6095,-133],[.5938,-104]].entries())d.bout({at:spot,face:80+40*i,from:1.5+i*.4,until:7.4,seed:60+i,role:i%2?'poles':'wardens'});
 wade(stage,d,{path:[[.6000,-116],[.6058,-133]],at:-1.4,blows:[[4.7,1],[7.3,-1]],look:0,seed:71});
 wade(stage,d,{path:[[.6090,-86],[.6128,-104]],at:-.8,blows:[[3.9,1],[6.6,1]],look:1,seed:72});
 wade(stage,d,{path:[[.5905,-112],[.5962,-124]],at:0,blows:[[5.4,-1]],look:2,seed:73});
 wade(stage,d,{path:[[.6205,-92],[.6240,-106]],at:0,blows:[[6.2,1]],look:3,seed:74});
 // A walking belfry has come over the crest. Its note runs down the slope.
 const bell=stage.add('cantor',0,0,.6060,-226,[.6035,-150],1.35);
 bell.idle(-99);const there=bell.go(-3,'stalk',.6072,-186,{rate:.9,u:0});
 bell.act(max(there+.2,5.0),'toll',{rate:1,mix:.4});stage.event('ring',max(there+.2,5.0)+1.85,.6072,-186,{power:.9,h:14});
 stage.scene.bells.push({part:bell,name:'bell',x:0,y:-3.6,z:0,reach:56,power:1.7});
 // Further on, on both sides of the ridge: two hosts who will only look at each other.
 // This is what stands behind him.
 d.watch({at:[.6226,-108],face:86,rows:3,files:11,seed:81,role:'poles',clip:'ready'});
 const left=d.mob({at:[.6262,-176],face:-94,count:36,deep:30,wide:64,seed:82,leaders:3});
 d.skirmish({at:[.6262,-134],face:95,deep:20,wide:40,count:5,seed:83});
 d.watch({at:[.6400,-47],face:92,rows:3,files:11,seed:84,role:'poles',clip:'ready'});
 const right=d.mob({at:[.6480,-112],face:-98,count:30,deep:26,wide:56,seed:85,leaders:2});
 d.skirmish({at:[.6432,-76],face:95,deep:20,wide:36,count:5,seed:86});
 for(const [i,p] of [...left,...right].entries())p.go(-1.5+i%7*.3,'limp',...stage.from(p.q,p.x,p.yaw,14+i%3*2),{});
 // Right of the road the rider passes a second line.
 const second=d.wall({at:[.5985,48],face:84,n:9,seed:9,gap:3,bow:1,leader:[-6.5,-3]});
 d.charge(second,{crash:i=>6.35+.07*i,shove:7.2,steps:2,far:36,seed:19,holes:.1,flying:.5,reply:false});
 d.storm(d.mob({at:[.6000,112],face:-92,count:20,deep:18,wide:34,seed:91}),{at:5.2,to:[.5992,72],seed:92});
 d.skirmish({at:[.5850,72],face:85,deep:24,wide:40,count:6,seed:93});
 d.skirmish({at:[.6080,84],face:90,deep:28,wide:44,count:6,seed:94});
 // Along both rails they run to where they are needed, round the last posts of the shield.
 d.column({path:[[.5652,-29],[.5745,-24.5],[.5838,-28]],files:2,ranks:7,clip:'storm',at:-1.8,seed:95,role:r=>r%3?'poles':'wardens'});
 d.column({path:[[.5650,29],[.5740,24],[.5850,27]],files:2,ranks:7,clip:'storm',at:-2.6,seed:96,role:r=>r%2?'poles':'wardens'});
 d.watch({at:[.5795,43],face:60,rows:2,files:5,seed:97,role:'poles',raise:(r,c)=>2.4+.35*c+.2*r});
 for(const [i,[q,x]] of [[.5905,24],[.6045,23],[.6105,27],[.6178,24],[.6262,25]].entries())d.bout({at:[q,x],face:70+30*i,from:2+i,until:7.6,seed:100+i,role:i%2?'wardens':'poles'});
 // Paper kites carry lamps over the line and let them fall behind it. They have been circling
 // over the slopes since the first alarm, so every one of them flies into the picture.
 kite(stage,0,[[-11,.5765,-176,62],[-7,.5725,-140,50],[-3,.5730,-96,34],[-.4,.5775,-62,20],[1.6,.5835,-66,22],[3.2,.5895,-78,28],[4.8,.5958,-96,33],[6.4,.6020,-120,36],[8.2,.6080,-150,42],[10.6,.6160,-176,48],[13,.6240,-172,46],[15.4,.6300,-150,34]],[[-99,'soar'],[4.2,'swoop'],[5.6,'heel'],[8,'soar']],[[4.8,.5958,-96,30,[.6026,-131]],[5.9,.6,-112,32,[.6066,-150]]]);
 kite(stage,1,[[-11,.5990,-30,66],[-7,.5900,20,60],[-3.6,.5815,34,54],[-1,.5780,14,50],[.8,.5825,-6,47],[2.4,.5880,-20,44],[4,.5925,-36,42],[5.6,.5962,-78,40],[7.2,.6030,-104,42],[9,.6100,-122,48],[11.4,.6180,-118,54],[14,.6260,-128,46],[15.6,.6300,-140,36]],[[-99,'heel'],[4.6,'swoop'],[6.6,'soar']],[[6.4,.6,-92,38,[.6050,-140]]]);
 kite(stage,2,[[-11,.6180,-262,84],[-6,.6135,-238,70],[-1,.6070,-206,52],[1.6,.6035,-170,46],[3.6,.6000,-140,40],[5.4,.6010,-112,38],[7.2,.6075,-104,42],[9.4,.6170,-80,50],[12,.6300,-50,52],[14,.6390,-48,46],[15.6,.6440,-56,36]],[[-99,'soar'],[3,'heel'],[5,'soar']],[[3.6,.6,-140,37,[.6040,-158]]]);
 kite(stage,0,[[-11,.5905,118,58],[-5,.5815,104,44],[-.5,.5735,76,32],[2,.5738,44,27],[3.4,.5790,38,26],[5.2,.5865,40,30],[7,.5940,41,34],[9,.6020,66,40],[12,.6150,72,48],[14.6,.6260,60,40]],[[-99,'soar'],[6.4,'heel'],[8.4,'soar']],[[7,.5940,41,31,[.6000,80]]]);
 // Nobody comes out of the wall of an old tower.
 const shut=new Set(stage.scene.parts.filter(p=>!p.flight&&p.list.some(a=>walled(stage,a.q,a.x,0))));
 stage.scene.parts=stage.scene.parts.filter(p=>!shut.has(p)&&!shut.has(p.mate));
 // Three ships come down in the middle of it, and the whole field feels that.
 shock(stage);
 halt(stage,stop,7);
}

// --- the road after ---------------------------------------------------------------------------

// The first light is struck close in front of the rider. Each of the others takes it from
// a neighbour, so it runs ahead up the road and out over the slopes.
const spreads=(stage,q,x)=>stage.clock.at(.6428)+max(0,q-.6484)*78+max(0,x-24)/55;
// Low walls beside the road where three can sit: lap, metres from the centre line.
const benches=[[.6512,-25.5],[.6572,26],[.6634,-26]];
function after(stage){
 const next=rand(311),from=(q,x=0)=>spreads(stage,q,abs(x))+.3*next(),plain=['reapers','haulers','bearers','crews','wardens'];
 const carry=(role,i,q,x,clip,{face=0,go,late=0,at}={})=>{
  const p=stage.person(role,i,q,x,face,size*(.93+.12*next())),shines=lampsOf(p.look).length>0,T=(at??from(q,x))+late;
  p.lit=shines?T:1e3;p.out=shines?1e3:-1e3;p.idle(-99,clip);
  // They set off up the mountain once they can see where they tread.
  if(go){const start=T+.4*next();if(shines)p.act(start-.6,'raise',{mix:.5,rate:1.1});p.go(start+1.3,'climb',...go,{ease:1,rate:.9,mix:.5})}
  return p;
 };
 // Two and two beside the road: one holds a lamp out, the other waits for the light.
 for(const [i,[q,x]] of [[.6474,-21],[.6489,21],[.6541,-21.5],[.6556,21.5],[.6596,-21],[.6619,22],[.6662,-21.5]].entries()){
  const yaw=stage.facing(q,x,(i%2?55:125)+50*next()),[a,b]=stage.from(q,x,yaw,5);
  carry('lamps',i,q,x,'stand',{face:yaw}).act(from(q)-1.1,'lend',{mix:.5});
  if(i%3===1)carry(plain[i%5],i,a,b,'gaze',{face:yaw+PI});else carry(i%2?'poles':'lamps',i+3,a,b,'stand',{face:yaw+PI,late:.9});
 }
 // Three on a wall round one lamp. Nobody says anything.
 for(const [i,[q,x]] of benches.entries())for(let j=-1;j<2;j++)carry(j?plain[(i+j+5)%5]:'lamps',i*3+j+2,...stage.from(q,x,stage.heading(q),j*3.3+.5*next()),'sit',{face:stage.facing(q,x,-90)+.35*j});
 // One by one, and sometimes two together, they walk. The line of their lamps leads up
 // to the shelf.
 for(let i=0;i<15;i++){
  const q=.6455+i*.0018+.0006*next(),side=i%2?1:-1,x=side*(19.5+2.4*next()),to=q+.012;
  carry('lamps',i,q,x,'stand',{face:stage.heading(q),go:[to,x],late:.3*next()});
  if(i%4===1)carry(plain[i%3],i,q-.0004,x+side*3.4,'stand',{face:stage.heading(q),go:[to-.0004,x+side*3.4]});
 }
 // Those who came with the bells stand where they stood, without a sound. Somebody
 // holds a light out to one of them.
 for(const [i,[q,x]] of [[.6500,-33],[.6527,31],[.6569,-34],[.6603,31],[.6648,-32],[.6668,34]].entries()){
  const b=stage.add('choir','quiet',i,q,x,stage.facing(q,x,-60+40*next()),size*(.95+.1*next()));
  b.out=-1e3;b.rest='still';b.idle(-99,'still');
  if(i%2)continue;
  const [a,c]=stage.from(b.q,b.x,b.yaw,6);
  carry('lamps',i+1,a,c,'stand',{face:b.yaw+PI,late:.6}).act(from(q)+.4,'lend',{mix:.6});
 }
 // An animal waits for whoever left it here.
 for(const [i,[q,x,l]] of [[.6476,25,4],[.6590,-27,3],[.6655,27,0]].entries()){
  const b=stage.add('wagon',l,0,q,x,stage.facing(q,x,-35+25*i),3.1);
  b.idle(-99,i===1?'graze':'parked');b.lit=from(q)+.7;b.out=1e3;
 }
 for(const [i,[q,x]] of [[.6532,56],[.6605,-54],[.6500,-78]].entries()){const w=stage.add('rasp',i,0,q,x,stage.facing(q,x,-70),3.4);w.idle(-99,i?'glide':'gather');w.lit=from(q)+1.2;w.out=1e3}
 // The slopes: one point of light after another, up to the crest.
 for(let i=0;i<58;i++){
  const q=.6440+.028*next(),side=next()<.5?-1:1;let x=side*(44+150*next()**1.3);
  while(walled(stage,q,x))x+=side*4;
  carry('lamps',i,q,x,next()<.5?'stand':'gaze',{face:stage.facing(q,x,-90+80*(next()-.5)),late:.6+2.6*next()});
 }
 for(let i=0;i<26;i++){
  const q=.6440+.026*next(),side=next()<.5?-1:1;let x=side*(40+110*next());
  while(walled(stage,q,x))x+=side*4;
  const b=stage.add('choir','quiet',i,q,x,stage.facing(q,x,-90+70*(next()-.5)));
  b.out=-1e3;b.rest='still';b.idle(-99,'still');
 }
 keepers(stage,stage.ground.rock,carry);
}

// Where everybody stands: in the flooded terraces, on the fields above them, and past those
// on the old steps in the mountain. The road is known from well before the first of them.
export function land(course){
 const long=battleground(course,{...shape,laps:[laps[0],laps[0]+19*piece],pieces:19}),all=battleground(course,{...shape,laps:[laps[0]-20*piece,laps[0]+19*piece],pieces:39}),low=terraces(course,all),rock=survey(course),up=new T.Vector3(0,1,0);
 return {...all,course,flat:long,low,rock,place(q,x,out){
  if(q<laps[0])return low.place(q,x,out);
  const n=long.place(q,x,out),y=q>.669?rock.height(q,x):-1e3;
  if(y<=out.y)return n;
  out.y=y;return up;
 }};
}
export function raise(ground,length){
 const stage=new Field(ground,length);
 // They are up there from the moment the first basket burns, small and far away.
 stage.play('The stand',{from:.5452,to:.6380},stand).early=.492;
 stage.play('The lamps',{from:.6380,to:.7035},after);
 // It comes first on the ride and last in the list: every scene draws its dust from a
 // number that goes by its place there.
 stage.play('The harvest',{from:.3980,to:.5615},harvest);
 // Nobody plays in this one, it is all earth and dust.
 // The dust is gone by .595, but what was thrown stays where it fell.
 stage.play('The landing',{from:.5452,to:.6380},landing);
 for(const scene of stage.scenes)for(const part of scene.parts)tape(part);
 // Whoever is drawn first gets the finer body. After the fight those are the ones beside
 // the road, wherever they stand on the list.
 const beside=part=>part.flight?1e3:min(...part.list.map(a=>abs(a.x)));
 stage.scenes[1].parts.sort((a,b)=>beside(a)-beside(b));
 return stage;
}

// --- the ground ---------------------------------------------------------------------------------

// Farmland. Beside the road it was trodden down long ago, further up lies field by field,
// each in the colour of what grows on it, with low walls between them.
const level={0:-.95,21:-.6,26:-.2,33:.5,42:1.6,54:3.2,70:5.6,92:9.4,118:14,150:20,188:28};
// The last rows end inside the mountain and stay below its top.
const crest=(i,side)=>i>47?30:50+13*sin(i*.277+side*1.9)+7*sin(i*.633+side*.7+1);
// The older platforms keep their own height: the ground dips under each.
const dips=[[.597,-1,14,60,20,-4],[.602,-1,38,84,20,-.4],[.612,-1,16,46,14,-1.2]];
const shape={rough:.45,crest,dips,level};
const paint={mud:0x566a3c,ash:0x7f9448,shade:0x33473f,slope:0x587a48,rock:0x55706a,rim:0x6f8f58,lit:0xa9b463};
// Between the lens and the two captains nothing tall grows and nothing stands. In the
// mountain grow other trees.
const framed=(q,x)=>x<-12&&x>-70&&q>.571&&q<.607||q>.6725;
const crops=[0xc9a94e,0x6f9a4c,0xdcbf62,0x4f8157,0xb58f45,0x86a653,0x78603f];
const hash=(a,b,c)=>{const v=sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return v-floor(v)};
const bands=[42,70,92,118,150,188,236];
function quilt(store,stage){
 const c=new T.Vector3(),plots=crops.map(store.rgb),long=.00773;
 for(const [n,{at,tone}] of store.lit.entries())for(let i=0,guess=laps[0]+(n+.5)/store.lit.length*(laps[1]-laps[0]);i<at.length;i+=9){
  const [q,x]=stage.back((at[i]+at[i+3]+at[i+6])/3,(at[i+2]+at[i+5]+at[i+8])/3,guess,c),r=abs(x);
  if(r<33)continue;
  // Where the two lines meet it is all young green, three kinds of it: coats of straw and
  // coats of rust both stand out from that.
  const row=floor((q-laps[0])/long),band=bands.findIndex(b=>r<b),young=x<0&&row>2&&row<8&&band>0&&band<5;
  const plot=plots[young?[3,1,5][(row+band)%3]:floor(hash(row,band,x<0?1:2)*crops.length)],share=r<42?.35:.72,light=.86+.28*hash(i,n,3);
  for(let k=0;k<9;k++)tone[i+k]+=(plot[k%3]*light-tone[i+k])*share;
 }
}
// What of the ground lies deep inside the mountain is never seen. And from the last row to
// the mouth of the mine it needs a small piece more.
function finish(store,stage,ground,course){
 const c=new T.Vector3(),sheet=store.lit.at(-1),keep={at:[],tone:[]},{at,tone}=sheet;
 for(let i=0;i<at.length;i+=9){
  const [q,x]=stage.back((at[i]+at[i+3]+at[i+6])/3,(at[i+2]+at[i+5]+at[i+8])/3,.69,c);
  if((mouth-q)*course.length<62&&abs(x)>74)continue;
  for(let k=0;k<9;k++){keep.at.push(at[i+k]);keep.tone.push(tone[i+k])}
 }
 sheet.at=keep.at;sheet.tone=keep.tone;
 const n=3,cols=[0,21,26,33],turf=[0x566a3c,0x667a45].map(store.rgb),dark=store.rgb(0x33473f),spot=(i,j,side)=>{const q=laps[1]+(mouth-laps[1])*i/n;ground.flat.place(q,side*max(ground.edge(q),cols[j]),c);return c.toArray()};
 for(const side of [-1,1])for(let i=0;i<n;i++){
  for(let j=0;j<3;j++){const p=[spot(i,j,side),spot(i+1,j,side),spot(i+1,j+1,side),spot(i,j+1,side)],t=turf[(i+j)%2];store.face(laps[1],p[0],p[1],p[2],t);store.face(laps[1],p[0],p[2],p[3],t)}
  const a=spot(i,0,side),b=spot(i+1,0,side),drop=([x,y,z])=>[x,y-15,z];store.face(laps[1],a,b,drop(b),dark);store.face(laps[1],a,drop(b),drop(a),dark);
 }
 for(const side of [-1,1])for(let j=0;j<3;j++){const a=spot(n,j,side),b=spot(n,j+1,side),drop=([x,y,z])=>[x,y-6,z];store.face(laps[1],a,b,drop(b),dark);store.face(laps[1],a,drop(b),drop(a),dark)}
}
// Drystone along the edges of the fields, exactly on the lines of the ground. Where a ship
// breaks through one, it stops at the bank of earth.
function walls(store,ground,stage,next){
 const from=new T.Vector3(),to=new T.Vector3(),n=15,stone=store.rgb(0x8c8a80),low=store.rgb(0x55584f),cap=store.rgb(0xc5bfa6),row=i=>farmed[0]+i/n*(farmed[1]-farmed[0]);
 const run=(q0,x0,q1,x1)=>{
  if(next()<.24)return;
  ground.place(q0,x0,from);ground.place(q1,x1,to);
  const h=1+.5*next();
  for(const [i,j] of spared(stage,from,to)){
   const a=from.clone().lerp(to,i),b=from.clone().lerp(to,j),d=hypot(b.x-a.x,b.z-a.z),u=(b.z-a.z)/d*.5,w=-(b.x-a.x)/d*.5,p=(v,s,y)=>[v.x+s*u,v.y+y,v.z+s*w];
   for(const s of [-1,1]){store.face(q0,p(a,s,-.4),p(b,s,-.4),p(b,s*.7,h),low,low,stone);store.face(q0,p(a,s,-.4),p(b,s*.7,h),p(a,s*.7,h),low,stone,stone)}
   store.face(q0,p(a,-.7,h),p(b,-.7,h),p(b,.7,h),cap);store.face(q0,p(a,-.7,h),p(b,.7,h),p(a,.7,h),cap);
  }
 };
 for(const side of [-1,1]){
  for(const x of [70,92,118,150,188])for(let i=0;i<n;i++)run(row(i),side*x,row(i+1),side*x);
  for(let i=1;i<n;i++)for(const [x0,x1] of [[70,92],[92,118],[118,150],[150,188],[188,236]])run(row(i),side*x0,row(i),side*x1);
 }
}
// Sheaves set up to dry, three and three. Harvest was today.
function stooks(store,ground,stage,next,taken){
 const s=new Section(),m4=new T.Matrix4(),p=new T.Vector3(),turn=new T.Quaternion(),one=new T.Vector3(),up=new T.Vector3(0,1,0);
 for(let i=0;i<5;i++){const a=i*TAU/5,b=(i+1)*TAU/5,r=(q,y,o=0)=>[q*cos(o),y,q*sin(o)];s.face([0xa98338,0xe2c169,0xe2c169,0xa98338],r(1,0,a),r(.42,1.5,a),r(.42,1.5,b),r(1,0,b));s.face([0xe2c169,0xf6e2a0,0xf6e2a0,0xe2c169],r(.42,1.5,a),r(.8,2.5,a),r(.8,2.5,b),r(.42,1.5,b));s.face(0xd8b75c,[0,2.3,0],r(.8,2.5,b),r(.8,2.5,a))}
 for(let i=0,made=0;i<400&&made<44;i++){
  const q=farmed[0]+.004+next()*(farmed[1]-farmed[0]-.008),x=(next()<.5?-1:1)*(27+44*next());
  if(taken(q,x,14))continue;
  made++;
  for(let j=0;j<3;j++){const [a,b]=stage.from(q,x,j*2.1+i,2.1);ground.place(a,b,p);store.stamp(a,s,m4.compose(p,turn.setFromAxisAngle(up,i+j),one.setScalar(1+.25*next())))}
 }
}
// The walls that people sit on. A seat is .36 of a person high.
function seat(){
 const s=new Section(),next=rand(61);
 for(let i=0;i<7;i++){const z=(i-3)*1.62,h=1.16+.07*next();s.block(i%2?0x77756b:0x8c8a7c,0,h/2-.5,z,1.5+.2*next(),h+1,1.5)}
 s.block(0xb0aa92,0,1.17,0,1.9,.16,11.6);
 return s;
}
function seats(store,ground,stage){
 const s=seat(),p=new T.Vector3();
 for(const [q,x] of benches){ground.place(q,x,p);store.stamp(q,s,new T.Matrix4().makeRotationY(stage.heading(q)).setPosition(p.x,p.y-.02,p.z))}
}
// A farm: one long roof of reed, a small one across it, dark windows, two paper lamps.
function farm(){
 const s=new Section(),roof=(w,l,y,h,x=0,z=0,turn=false)=>{const p=(a,b,c)=>turn?[x+c,b,z+a]:[x+a,b,z+c],f=(t,...q)=>s.face(t,...(turn?q.reverse():q));
  for(const d of [-1,1]){const q=[p(-l,y,d*w),p(l,y,d*w),p(l*.8,y+h,0),p(-l*.8,y+h,0)];f([0x8f6b35,0x8f6b35,0xd6b264,0xd6b264],...(d>0?q:q.reverse()));}
  for(const d of [-1,1]){const q=[p(d*l,y,-w),p(d*l*.8,y+h,0),p(d*l,y,w)];f([0x7d5c2e,0xc9a251,0x7d5c2e],...(d>0?q:q.reverse()))}
  s.beam(0x5b4630,p(-l*.86,y+h+.1,0),p(l*.86,y+h+.1,0),.5)};
 s.block(0xc9bfa4,0,1.2,0,13,6.4,6.6);s.block(0xb9ad90,5.2,1,5.4,5,6,6);
 roof(5.2,8.6,4,5.2);roof(4,5.2,3.6,4,5.2,5.6,true);
 for(const x of [-4.4,-1.2,2])s.face('#2d2a3c',[x-.7,1.6,3.36],[x+.7,1.6,3.36],[x+.7,3.4,3.36],[x-.7,3.4,3.36]);
 s.beam(0x4c4a44,[-5,6,-1],[-5,10.4,-1],1.1);
 return s;
}
const farms=[[.5668,-84,.5],[.5735,-128,-.4],[.5885,-150,.2],[.6150,-206,.3],[.6330,-128,-.2],[.6345,-186,.4],[.6540,-104,.2],[.6590,-150,-.5],[.6655,-88,.3],
 [.5700,138,.4],[.5790,120,-.2],[.6150,112,.3],[.6240,86,-.3],[.6345,130,.2],[.6420,104,-.4],[.6610,96,.3],[.6660,140,.1]];
// Where a lamp hangs on a post, at a corner of the fields: burning until the light comes.
function posts(stage,ground,store,course){
 const next=rand(77),p=new T.Vector3(),m4=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),pole=new Section(),house=farm(),all=[];
 stick(pole,0x6e5530,[0,-.5,0],[0,5.6,0],.26);stick(pole,0x6e5530,[0,5.4,0],[1.3,5.7,0],.18);
 const hang=(q,x,at,size,lit)=>{all.push({p:at,size,out:stage.dusk(q,x),lit,on:true})};
 // Bamboo canes lean in over the road from both sides, three lamps on each. Nothing
 // of them comes lower than eleven metres over the deck.
 const bow=[[0,-2.4],[-.15,3],[-.6,7],[-1.5,10.6],[-3.3,14],[-6,16.4],[-9.4,17.6]],tones=[0x7d6a35,0xa88f48,0xc4a95a];
 for(let i=0;i<32;i++){
  const q=.5594+i*.0034,side=i%2?1:-1;
  if(side<0&&q>.568&&q<.6165||q>.6655)continue;
  const f=course.point(q),foot=f.width/2+3.7,tip=.4+.5*next(),at=(x,h,lean=0)=>f.p.clone().addScaledVector(f.right,side*(foot+x)).addScaledVector(f.up,h).addScaledVector(f.forward,lean),s=new Section();
  const line=bow.map(([x,h],j)=>at(x,h*(1+.04*tip),tip*j*.5));
  for(let j=0;j<line.length-1;j++)stick(s,tones[(i+j)%3],line[j].toArray(),line[j+1].toArray(),.36-.045*j,.32-.045*j);
  for(const [j,[x,w,drop]] of [[-3.3,4,1.5],[-6,5,1.9],[-9.4,6,2.4]].entries()){
   const top=line[w],low=top.clone().addScaledVector(f.up,-drop);
   stick(s,0x4a3a2a,top.toArray(),low.toArray(),.07);
   hang(q,side*(foot+x),low.addScaledVector(f.up,-.7),.8,spreads(stage,q,20)+.16*(3-j)+.2*next());
  }
  store.stamp(q,s,m4.identity());
 }
 for(const side of [-1,1])for(let i=1;i<15;i++)for(const x of [33,70,92,118,150,188]){
  const q=farmed[0]+i/15*(farmed[1]-farmed[0]),a=next()*TAU;
  if(next()<(x<70?.35:.3)||framed(q,side*x)||under(stage,q,side*x))continue;
  ground.place(q,side*(x+(x<70?0:1.5)),p);store.stamp(q,pole,m4.compose(p,turn.setFromAxisAngle(up,a),one));
  hang(q,side*x,new T.Vector3(p.x+1.3*cos(a),p.y+4.9,p.z-1.3*sin(a)),.75,q>.6415?spreads(stage,q,x)+.8*next():1e3);
 }
 for(const [q,x,tilt] of farms){
  ground.place(q,x,p);p.y-=.6;const yaw=stage.facing(q,x,-90)+tilt;store.stamp(q,house,m4.compose(p,turn.setFromAxisAngle(up,yaw),one));
  for(const at of [[-6.9,3,3.9],[.6,3.2,3.9]])hang(q,x,new T.Vector3(...at).applyMatrix4(m4),.85,q>.65?spreads(stage,q,abs(x))+.6+next():1e3);
 }
 return all;
}
function strings(parent,all){
 const s=new Section();lantern(s,0,0,0,1,1.25,6);
 const holder=new T.Group();s.lights.mesh(holder);
 const material=new T.MeshBasicMaterial({vertexColors:true});material.color=glow;
 const mesh=new T.InstancedMesh(holder.children[0].geometry,material,all.length),at=new T.Object3D(),tone=new T.Color();
 for(const [i,l] of all.entries()){l.end??=1e3;at.position.copy(l.p);at.scale.setScalar(l.size);at.updateMatrix();mesh.setMatrixAt(i,at.matrix);mesh.setColorAt(i,tone.setScalar(1))}
 mesh.name='Lamps between the fields';mesh.userData.dynamic=true;mesh.computeBoundingSphere();parent.add(mesh);
 return (S,halo,ahead)=>{
  // Those behind the lens still shine on whoever stands beside it.
  mesh.visible=ahead;
  for(let i=0;i<all.length;i++){
   const l=all[i],on=S<l.out||S>l.lit&&S<l.end;
   if(on)halo(l.p.x,l.p.y,l.p.z,2.6*l.size,warm,l.size,l.lit<S?soft((S-l.lit)/.6):1);
   if(on===l.on)continue;
   // By day one sees the paper of a lamp that is out, at night only a dark shape.
   l.on=on;mesh.setColorAt(i,on?tone.setScalar(1):l.day?tone.setRGB(.44,.41,.42):tone.setRGB(.1,.085,.08));mesh.instanceColor.needsUpdate=true;
  }
 };
}
// The ground and everybody on it know eight lights. Those that no fire needs go to the
// lamps nearest to the lens, so a lamp also shines on the face behind it.
function glimmer(light){
 const n=light.pool.value.length,best=Array.from({length:n+1},()=>({w:0,x:0,y:0,z:0,k:0})),eye=new T.Vector3();
 return {
  begin(at){eye.copy(at);for(const b of best)b.w=0},
  offer(x,y,z,power){
   const w=power/(16+hypot(x-eye.x,y-eye.y,z-eye.z)),last=best[n];
   if(w<=last.w)return;
   last.w=w;last.x=x;last.y=y;last.z=z;last.k=power;
   for(let i=n;i>0&&best[i].w>best[i-1].w;i--){const b=best[i];best[i]=best[i-1];best[i-1]=b}
  },
  end(strength){
   const {pool,tint}={pool:light.pool.value,tint:light.tint.value};let free=0;
   for(const t of tint)if(t.r+t.g+t.b<.002)free++;
   // Whoever comes in next stands in for the last one without a jump.
   const next=best[free].w;
   for(let i=0,j=0;i<n;i++)if(tint[i].r+tint[i].g+tint[i].b<.002){
    const b=best[j++];
    if(!b.w)continue;
    const k=strength*b.k*soft((b.w-next)/(.25*b.w));
    pool[i].set(b.x,b.y-4.4,b.z,17);tint[i].setRGB(warm[0]*k,.86*warm[1]*k,.7*warm[2]*k);
   }
  }
 };
}

// --- the light itself ------------------------------------------------------------------------------

// A low curtain that stands on the ground all the way round and runs over hill and road.
function curtain(parent,stage,ground){
 const n=120,steps=22,stride=20,heights=new Float32Array((n+1)*steps),p=new T.Vector3(),c=new T.Vector3(),[cx,cz]=stage.centre,home=stage.flat(...ridge).y;
 for(let i=0;i<=n;i++){
  let q=ridge[0];
  for(let j=0;j<steps;j++){const a=i/n*TAU,wx=cx+sin(a)*j*stride,wz=cz+cos(a)*j*stride,[q1,x]=stage.back(wx,wz,q,c);q=max(laps[0],min(laps[1],q1));ground.place(q,x,p);heights[i*steps+j]=abs(x)<ground.edge(q)?stage.flat(q,x,c).y:p.y}
 }
 const geometry=new T.BufferGeometry(),position=new Float32Array((n+1)*9),fade=new Float32Array((n+1)*6),index=[];
 for(let i=0;i<=n;i++)for(let r=0;r<3;r++){fade[(i*3+r)*2]=i/n;fade[(i*3+r)*2+1]=r/2;if(i<n&&r<2){const a=i*3+r;index.push(a,a+3,a+1,a+1,a+3,a+4)}}
 geometry.setAttribute('position',new T.BufferAttribute(position,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('at',new T.BufferAttribute(fade,2));geometry.setIndex(index);
 const uniforms={burn:flareValue,power:{value:0},run:{value:0}};
 const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,premultipliedAlpha:true,
  vertexShader:`attribute vec2 at;varying vec2 v;varying float near;
void main(){v=at;vec4 mv=modelViewMatrix*vec4(position,1.);near=smoothstep(4.,26.,length(mv.xyz));gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float burn,power,run;varying vec2 v;varying float near;
float hash(float n){return fract(sin(n*91.345)*47453.5453);}
float ripple(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(i),hash(i+1.),f);}
void main(){
 // Tongues of different height, hard at the foot and frayed at the top.
 float tall=.38+.42*ripple(v.x*170.)+.2*ripple(v.x*53.+run*.02),y=clamp(v.y/max(tall,.05),0.,1.);
 float k=pow(1.-y,2.4)*power*near;
 vec3 c=mix(vec3(1.,.62,.24),vec3(1.,.93,.74),pow(1.-y,5.));
 gl_FragColor=vec4(c*k*burn,k*.35);
 #include <colorspace_fragment>
}`}));
 mesh.name='Front of light';mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=114;parent.add(mesh);
 const high=(i,r)=>{const f=min(steps-1.001,r/stride),j=floor(f),w=f-j;return heights[i*steps+j]*(1-w)+heights[i*steps+j+1]*w};
 return s=>{
  const r=reach(s),live=s>.35&&r<steps*stride;
  mesh.visible=live;
  if(!live)return;
  uniforms.power.value=soft((s-.35)/.4)*(1-soft((r-250)/170))*1.5;uniforms.run.value=r;
  for(let i=0;i<=n;i++){
   const a=i/n*TAU,x=cx+sin(a)*r,z=cz+cos(a)*r,y=high(i,r),k=i*9,tall=9+r*.055;
   for(let j=0;j<3;j++){position[k+j*3]=x;position[k+j*3+1]=y-1+tall*j*.5;position[k+j*3+2]=z}
  }
  geometry.attributes.position.needsUpdate=true;
 };
}

// --- all of it ------------------------------------------------------------------------------------------

// When there is anything to see of a crowd of sprites or clods: from the first that is born
// until the last is gone, and a clod stays where it fell. Every such crowd is a draw of its
// own, also in all the seconds in which nothing flies.
const spell=mesh=>{
 const {born,flow,hold,kind}=mesh.geometry.attributes;let from=1e9,to=-1e9;
 for(let i=0;i<(born??kind).count;i++){
  const at=born?born.getW(i):kind.getY(i),life=!born?1e9:flow.getW(i)<0?hold.getX(i):flow.getW(i);
  from=min(from,at);to=max(to,at+life);
 }
 return S=>S>from&&S<to;
};
// How dark it is for the lamps.
const night=p=>.2*ramp(p,.476,.5)+.14*ramp(p,.552,.578)+.66*ramp(p,.6275,.6345);
const sizes={terrace:{near:20,mid:80,far:240},choir:{near:18,mid:80,far:240}};
function troupe(parent,stage,light){
 const pools={},{shapes}=stage;
 const pool=(key,shape,count,options)=>{
  const c=crowd(parent,shape,count,options),{at,rig,mesh}=c,lists=[mesh.instanceMatrix,...['play','dyeA','dyeB','dyeC'].map(name=>mesh.geometry.attributes[name])];let n=0;
  enlight(mesh.material,light);
  // On the last field a lamp grows dim on the body that carries it. Here whoever has none
  // changes into their dark twin (see `kindle`), and nobody is dimmed on top of that.
  mesh.geometry.setAttribute('spent',new T.InstancedBufferAttribute(new Float32Array(count),1));
  pools[key]={at,rig,mesh,spent(){},full:()=>n>=count,begin(){n=0;c.begin()},hide:c.hide,put(...pose){const ok=c.put(...pose);if(ok)n++;return ok},
   end(){c.end();if(n&&mesh.count!==n){mesh.count=n;for(const a of lists){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize)}}}};
 };
 for(const [army,name,looks] of [['terrace','Terrace watch',shapes.terrace.looks],['choir','Rust Choir on the crest',choirLooks]])
  for(const level of ['near','mid','far'])pool(army+level,shapes[army][level],sizes[army][level],{name:name+' · '+level,looks,cast:level==='near',reach:2.2});
 for(const [kind,count,name,wide] of [['cantor',1,'Belfry on the crest',26],['stilts',7,'Stilt walkers',5],['bellneck',10,'Bellnecks',4],['lampkite',4,'Lampkites',3],['crane',21,'Cranes',2]])
  pool(kind,shapes[kind].near,count,{name,looks:shapes[kind].looks,reach:wide,cast:kind==='bellneck'||kind==='stilts'});
 return pools;
}
export function standField(k,{course,group,scene,camera,sky}){
 let stage,hanging,old;
 const next=rand(29),taken=[],ground=land(course);
 const {bank,light}=lay(k,course,group,'The high fields',{...shape,laps,pieces:18,paint,sheets:9},store=>{
  stage=raise(ground,course.length);
  for(const scene of stage.scenes)for(const part of scene.parts)if(!part.flight)for(const a of part.list)if(abs(a.x)<80)taken.push([a.q*course.length,a.x]);
  for(const [q,x,r] of [[.597,-38,26],[.602,-61,26],[.612,-31,18],...falls.flatMap(f=>[[f.q,f.x,14],[f.q,f.x,34]])])for(let i=0;i<8;i++)taken.push([q*course.length+r*cos(i*TAU/8)*.6,x+r*sin(i*TAU/8)*.6]);
  quilt(store,stage);finish(store,stage,ground,course);walls(store,ground,stage,next);stooks(store,ground,stage,next,busy);seats(store,ground,stage);
  hanging=posts(stage,ground,store,course);
  // The mountain comes last: it has colours of its own.
  old=rest(ground.rock,store);
 });
 let evening;
 const steps=old.start(bank),skin=bank.children.find(o=>o.receiveShadow).material,wet=flood(group,ground.low,ground,skin,store=>{evening=furnish(store,{ground,stage,house:farm(),bench:seat()})});
 hanging.push(...evening.lamps);for(const [q,x] of evening.taken)taken.push([q*course.length,x]);
 // Terraces and high fields follow each other along the road: all their ground is one body, and
 // so is everything on it that shines. A lit window needs no shadow, its wall has one.
 const earth=k.node(group,0,0,0,'Ground of the fields');earth.userData.dynamic=true;
 const [[low,high],[dim,bright]]=[['Terraces ','Battlefield ground '],['Lights on the terraces ','Lamps on the field ']].map(names=>names.map((name,i)=>[wet.group,bank][i].children.filter(o=>o.name.startsWith(name))));
 const soil=join(earth,'Fields and terraces',[...low,...high]),panes=join(earth,'Lights on the fields',[...dim,...bright]);
 panes.mesh.customDepthMaterial=noShadow;
 function busy(q,x,room=9){const s=q*course.length;return taken.some(([a,b])=>(a-s)**2+(b-x)**2<room*room)}
 // Everybody, and all that moves with them: there before the high fields are.
 const live=k.node(group,0,0,0,'Life on the fields');live.userData.dynamic=true;
 const lamps=strings(live,hanging),front=curtain(live,stage,ground),pools=troupe(live,stage,light),crowds=Object.values(pools),fx=effects(live,stage,light),near=glimmer(light),
  haze=breath(wet.group,evening.air),drops=splashes(live,stage.scenes[2].splash),hits=weave(live,course,stage.scenes[2].stones),
  fall=stage.scenes[3],broken=craters(live,stage,skin);
 fall.rings.push(...ripples(stage));fall.lights.push(...glows(stage));earthen(fall);
 // The dust of a scene carries its lights as well (see `spot`). Where there are any it stays on.
 const splash=spell(drops.mesh),aloft=stage.scenes.flatMap(one=>one.effects.filter((mesh,i)=>i||!one.bells.length&&!one.lights.some(l=>l.beam)).map(mesh=>[mesh,spell(mesh)]));
 // Nobody holds the walking belfry by a chain here.
 live.children.find(o=>o.name==='Chains on the cantor').removeFromParent();
 // A flame that has just caught is small, not dim.
 const halo=(x,y,z,size,tone,seed,power)=>{fx.halo(x,y,z,size*(.3+.7*power),tone,seed,max(.8,power));if(tone===warm)near.offer(x,y,z,power)};
 // Grass on both banks, in three lengths, so that only what is in front of the lens is
 // drawn. It leaves room for boots.
 const grass=[0,1,2].map(n=>{
  const places=[],r=rand(500+n),p=new T.Vector3(),span=(farmed[1]-farmed[0])/3;
  for(let i=0;i<5200&&places.length<900*5;i++){
   // It grows thicker where the lens comes down to the two captains, and it goes on up
   // the first steps in the mountain.
   const low=n===0&&r()<.34,q=low?.5835+.0125*r():laps[0]+span*(n+r()*(n===2?1.6:1)),side=low||r()<.5?-1:1,x=side*(ground.edge(q)+1.2+(low?40*r():46*r()**1.7));
   if(busy(q,x,r()<.4?3:6))continue;
   ground.place(q,x,p);places.push(p.x,p.y-.1,p.z,.75+.75*r(),hash(floor(q*180),floor(abs(x)/14),side));
  }
  return meadow(bank,places,{tones:[0x7c9a4a,0xc6b157,0x5d8a50,0xd9c670],tall:1.7,blades:3,bend:.55,seed:9+n,name:'Grass on the high fields'});
 });
 // A field that is still far away needs fewer blades to look the same. The others grow while
 // the scenic ride cuts from the wide view of the valley to the ridge.
 const thick=(n,p)=>n?(n>1?.4:.8)+(n>1?.6:.2)*ramp(p,.589,.5935):1;
 const spare=new T.PerspectiveCamera(74,16/9,1,1100),from=new T.Vector3(),to=new T.Vector3(),on=stage.clock.at(m.snap),[cx,cz]=stage.centre;
 // The rings that run over the field at this second, the way the grass wants them. It knows two.
 const running=[0,1].map(()=>({x:0,z:0,r:-99,power:0}));
 function ringing(S){
  let n=0;
  for(const one of stage.scenes)if(one.live)for(const r of one.rings){
   const s=S-r.at;
   if(n>1||s<=0||s>=r.life)continue;
   const w=running[n++];w.x=r.x;w.z=r.z;w.r=s*r.speed;w.power=.5*r.power*min(1,3*(1-s/r.life));
  }
  for(;n<2;n++){running[n].r=-99;running[n].power=0}
  return running;
 }
 let awake=true;
 bank.visible=live.visible=earth.visible=false;
 function update(t,p){
  // Every part comes with the last cut of the scenic ride before it can be made out: nothing
  // may turn up in the middle of a shot, however far away it is.
  const S=t?stage.clock.at(p):stills[stills.findLastIndex(([from])=>p>=from)]?.[1]??0,s=t?S-on:-1,wall=t||held,air=scene?.fog?.color??sky?.haze?.value;
  if(air)ground.rock.haze.value=air;
  const wide=wet.group.visible=p>=.32&&p<.5615,here=bank.visible=live.visible=p>=.401&&p<.7045;
  // Its water, its fog combs and its splashes stay behind one after the other.
  if(wide){wet.water.set(t);haze.mesh.visible=p<.532;haze.set(t,S)}
  // Of the high fields the last sheet lies behind the mountain until the road turns towards it,
  // and the first one stays behind the lens. So do all windows and lamps past the last farm.
  const farms=p<.675;
  earth.visible=wide||here;
  soil.show(wide?0:low.length+(p<.576?0:1),low.length+(here?high.length-(p>.44?0:1):0));
  panes.show(wide?0:dim.length,dim.length+(here&&farms?bright.length:0));
  let any=false;
  for(const one of stage.scenes){one.live=live.visible&&p>=(one.early??one.from)&&p<one.to&&(t>0||one!==fall);any||=one.live}
  broken.set(p,!t);drops.mesh.visible=stage.scenes[2].live&&p<.525&&splash(S);drops.set(S);hits.set(stage.scenes[2].live?S:-1e3);
  if(!any){
   if(awake){
    for(const c of crowds)c.hide();fx.hide(stage.scenes);front(-1);steps.group.visible=false;steps.glim.power=0;awake=false;
    // The flooded terraces have the light of the fields and can be seen from .32 on. Whoever
    // jumps back there out of the fight must not find its fires and rings on the ground.
    for(const tint of light.tint.value)tint.setRGB(0,0,0);
    for(const ring of light.ring.value)ring.set(0,0,-99,0);
   }
   if(!live.visible)return;
  }
  // Grass: the light lays it down, and the wind that follows the light goes on over it. From
  // the terraces no blade can be told from another, so it comes up on the way to the towers.
  const waves=s>0&&s<9?[{x:cx,z:cz,r:reach(s),power:1.25*(1-soft((s-2.2)/1.4))},{x:cx,z:cz,r:22+46*s,power:.62*soft((s-.5)/.6)*(1-soft((s-4)/4))}]:ringing(S);
  // Its last third comes with the wide view of the valley: under the shield nobody sees that far.
  const grown=p<.7?ramp(p,.465,.492):0;
  for(let n=0;n<grass.length;n++){const {mesh}=grass[n];mesh.visible=grown>0&&(n<2||p>=.5515);if(!mesh.visible)continue;grass[n].set(t,{waves,gust:.1+.3*ramp(p,.545,.575)*(1-ramp(p,.592,.6))});mesh.count=floor(mesh.count*thick(n,p)*grown)}
  if(!any)return;
  awake=true;
  let lens=camera;
  if(!lens){lens=spare;from.copy(course.at(p*course.length-20,0,6).p);to.copy(course.at(p*course.length+20,0,4).p);lens.position.copy(from);lens.lookAt(to)}
  const sun=scene?.children.find(o=>o.isDirectionalLight),zoom=look(lens,sun);
  const dark=night(p);
  for(const c of crowds)c.begin();
  fx.begin(S,wall,air,dark);near.begin(lens.position);
  for(const one of stage.scenes)if(one.live){for(const part of one.parts)kindle(part,S);draw(one,pools,S,wall,lens,zoom,halo,fx.shade)}
  lamps(S,halo,farms);steps.update(S,t,halo);
  for(const c of crowds)c.end();
  fx.end(stage.scenes,S,wall,lens.position);near.end(.95*dark*dark);
  for(const [mesh,flies] of aloft)if(!flies(S))mesh.visible=false;
  front(s);
  if(s>0&&s<4){for(const tone of light.ringTone?.value??[])tone.setRGB(...dust);light.ring.value[0].set(cx,cz,reach(s),3.4*soft(s/.6)*(1-soft((s-2)/1.6)));light.ring.value[1].set(cx,cz,reach(s-.16),1.6*soft((s-.2)/.6)*(1-soft((s-2)/1.6)))}
 }
 return {bank,ground,stage,update,busy,framed,old,broken,glim:steps.glim,
  // For the scenery that was here before: does this place lie on the fields, how far do
  // the crests behind them step back, and how high over the plane of the deck is it? In
  // the water a tree gets a small island.
  holds:q=>q>flooded[0]-.004&&q<laps[1],back:q=>q>laps[0]?74:30,
  high(q,x){return (q<laps[0]?ground.low.level(q,x)+1.2:(ground.place(q,x,from),from.y))-course.point(q,x).p.y}};
}
