// The battle beside the road, scene by scene.
//
// The Ferrylights hold a road for anybody who needs to pass. The Rust Choir
// wants the whole valley to be one note. Between story distance 1.329 and 1.889
// the rider sees both lines form, the first charge break on the shields, a
// fight that keeps up with the ride, the great belfry chained and brought down,
// a night of lanterns, the last push and at last a field that goes quiet.
//
// Seconds are seconds of the ride from 1.329 on (see `clockwork`). Places are
// (lap, metres from the centre line): left is negative.
import {rand} from './tracks.mjs';
import {soft} from './war-field.mjs';
import {drill} from './war-drill.mjs';
import {toppling} from './war-beasts.mjs';
import {contacts} from './finale-scenes.mjs';

const {max,abs,hypot,floor}=Math;
const standing=part=>!['drop','hurled','fall','flung'].includes(part.list.at(-1).clip);
// Everybody in a list of bouts, whoever won.
const both=bouts=>bouts.flatMap(({hero,foes})=>[hero,...foes]);
// The moment the fight stops. The bells run up the slope. Whoever fought them
// gets their breath back, looks, and then it bursts out of them.
function stop(stage,parts,T,seed,{shout=2.1,away=46}={}){
 const next=rand(seed);
 for(const p of parts){
  if(!standing(p))continue;
  const on=max(T+.9*next(),p.list.at(-1).at+.5);
  if(p.kind==='choir'){
   const {q,x}=p.locate(on);
   p.go(on,'rush',...stage.from(q,x,stage.facing(q,x,90+70*(next()-.5)),away*(1+.5*next())),{ease:1});
  }else{
   p.idle(on,'ready',{mix:.5});
   if(shout)p.idle(max(T+shout+1.7*next(),on+.6),'cheer',{mix:.35,rate:.75+.2*next()});
  }
 }
}
// A lamp-pole with nothing to do yet.
function pole(stage,q,x,phi,i,role='poles'){const p=stage.add('ferry',role,i,q,x,stage.facing(q,x,phi));p.idle(-99,'ready');return p}

// --- the relief ----------------------------------------------------------------

// Where the light opens for those who come to help: lap, metres from the centre
// line, radius, and the distance at which it begins to open. doom-endgame.mjs
// draws the gates. They look at the rider, turned a little to the road.
export const gates=[[1.412,-37,16,1.379],[1.537,42,20,1.491],[1.632,-34,13,1.594],[1.708,42,19,1.67]],askew=201.8;
// They run up behind the light and come out through it, between the five who
// hold the gate. Before that nobody is there.
function relief(stage,d,gate,{at,path=[],files=4,ranks=3,seed,role=(r,c)=>!r&&c===1?'leaders':(r+c)%3?'poles':'wardens'}){
 const [q,x,r,begin]=gates[gate],yaw=stage.facing(q,x,askew),out=n=>stage.from(q,x,yaw,n);
 stage.event('glow',stage.clock.at(begin+.004),...out(8),{until:stage.clock.at(q+.02),rgb:[1,.52,.2],power:1.5,size:r/18});
 const squad=d.column({path:[out(-9),out(12),...path],files,ranks,gap:[3.7,5.6],clip:'storm',at,seed,leader:false,ease:1,role,step:false,sway:.7,fan:files>2?1.6:1});
 for(const part of squad){part.born=part.list.find(a=>a.clip==='storm').at;part.gate=gate}
 return squad;
}
// One comes out last, sees a belfry fall out of the sky, and forgets to run. The one in
// front looks round, comes back, and pulls.
function stops(stage,gate,at){
 const [q,x]=gates[gate],yaw=stage.facing(q,x,askew),out=(n,left)=>stage.from(q,x,yaw,n,left),tower=[1.5304,-62];
 const one=stage.add('ferry','poles',7,...out(-9,-6),yaw),friend=stage.add('ferry','haulers',4,...out(-9,-8.6),yaw);
 for(const p of [one,friend]){p.idle(-99,'ready');p.born=at-.1;p.gate=gate}
 const T=one.go(at,'storm',...out(9.5,-6),{ease:3});
 one.idle(T,'stand',{face:tower,over:.4,mix:.45});
 const back=friend.go(at-.05,'storm',...out(16,-9),{ease:3});
 friend.idle(back,'ready',{face:out(9.5,-6),over:.35});
 const there=friend.go(back+.45,'jogging',...out(11.2,-8.2),{ease:3});
 friend.idle(there,'haul',{face:out(9.5,-6),over:.3,mix:.25});
 const off=max(there+1,34.5),run=[1.5305,31];
 one.done=one.go(off,'storm',...run,{ease:1});friend.done=friend.go(off-.05,'storm',...stage.from(...run,yaw,3.4,-2.6),{ease:1});
}

// --- the great belfries -------------------------------------------------------

// Walk to a place. The ground shakes under each foot as it comes down.
const stilts=[[1,1,.25],[-1,1,.75],[1,-1,0],[-1,-1,.5]];
function tramp(stage,part,entry,power=1){
 const reach=3.3,laps=entry.laps;
 for(const [a,b,offset] of stilts)for(let n=Math.ceil(entry.u+offset);n<=entry.u+laps+offset;n++){
  const w=(n-offset-entry.u)/laps,S=entry.at+entry.span*w,p=part.locate(S);
  stage.event('quake',S,...stage.from(p.q,p.x,p.yaw,(b*4.9+reach)*part.scale,a*4.7*part.scale),{n:11,size:.85*power,clods:4});
 }
}
function belfry(stage,{path,at,face,look=0,scale=.85,rate=.9}){
 const c=stage.add('cantor',look,0,...path[0],path[1],scale);
 stage.scene.bells.push({part:c,name:'bell',x:0,y:-3.6,z:0,reach:48*scale,power:1.7});
 c.idle(-99);let T=at;
 for(const spot of path.slice(1)){T=c.go(T,'stalk',...spot,{rate,face:face===undefined?undefined:stage.facing(...spot,face),over:4,u:0});tramp(stage,c,c.list.at(-1))}
 c.done=T;
 return c;
}
// One swing of the bell. The ground hears it at .42 of the clip.
const toll=(stage,c,T,power=1)=>{const p=c.locate(T);c.act(T-.42*4.4,'toll',{rate:1,mix:.4});stage.event('ring',T,p.q,p.x,{power,h:14})};

// --- 1 · The two lines -----------------------------------------------------------

function lines(stage){
 const d=drill(stage);
 // Beside the road: a column that keeps the rider company, and Breakwaters
 // with their crews leaning in.
 d.column({path:[[1.3346,-25],[1.3480,-24.5],[1.3640,-26]],files:3,ranks:9,at:-2.5,seed:5,role:r=>r%3?'poles':'wardens'});
 d.wagon(3,{path:[[1.3362,26],[1.3440,26.5]],at:-1.4,crew:3,seed:2});
 // A narrow screen sees only the rail ahead, so a squad runs there too.
 d.column({path:[[1.3462,22.5],[1.3488,23]],files:2,ranks:6,at:-.4,seed:16,role:r=>r%2?'poles':'wardens'});
 d.wagon(1,{path:[[1.3338,39],[1.3436,41]],at:-1,crew:2,seed:3});
 d.column({path:[[1.3392,60],[1.3478,62]],files:4,ranks:7,at:-2,seed:9,role:r=>r%2?'poles':'wardens'});
 d.column({path:[[1.3420,-62],[1.3560,-58]],files:4,ranks:8,at:-2,seed:14,clip:'march'});
 // Across the field, seen past the shoulders of the four who hold the line:
 // the mortars answer the bells on the far slope.
 d.mortar({at:[1.3895,-29],seed:4,shots:[[4.1,[1.4215,-84],3.5],[7.6,[1.4262,-112],3.7],[11.2,[1.4190,-78],3.3]]});
 d.mortar({at:[1.3868,-41],seed:6,shots:[[5.9,[1.4243,-101],3.8],[9.5,[1.4205,-93],3.4]]});
 const crest=d.mob({at:[1.4370,-150],face:180,count:34,deep:34,wide:48,seed:41});
 for(const [i,p] of crest.entries())p.go(1+i%5*.4,'limp',...stage.from(p.q,p.x,p.yaw,16),{});
 // The company on the right slope comes down past the great ones.
 const right=d.mob({at:[1.3790,104],face:20,count:26,deep:18,wide:30,seed:43});
 d.storm(right,{at:12.4,to:[1.3945,66],seed:44,limp:7,fight:false});
 for(const [i,[q,x]] of [[1.3765,86],[1.3815,118]].entries()){
  const c=stage.add('clapper',i,0,q,x,stage.facing(q,x,15));
  c.idle(-99);c.go(2+i,'prowl',...stage.from(q,x,c.yaw,13));c.go(12.2+i*.4,'bound',1.3965,60+i*16,{ease:1});
 }
}

// --- 2 · First contact ---------------------------------------------------------

function firstContact(stage){
 const d=drill(stage);
 // Right: a wall along the rail with its back to the rider. The charge runs
 // down the slope and the blows walk along the shields with the ride.
 const rail=d.wall({at:[1.4004,24.4],face:90,n:15,seed:3,gap:2.95,leader:[-1.5,25]});
 d.charge(rail,{crash:i=>13.95+(rail.n-1-i)*.082,shove:15.3,steps:2,far:40,seed:11,holes:.1,flying:.45});
 const second=d.mob({at:[1.4012,74],face:-90,count:26,deep:13,wide:36,seed:51});
 d.storm(second,{at:14.1,to:[1.4006,33],seed:52,lag:.9});
 stage.event('roll',13.2,1.4008,56,{to:[1.4006,31],until:16.4,wide:27,n:52,scale:1.5,dense:.4});
 // Left: they come running, lock right across the field and take it as one.
 const across=d.wall({at:[1.4035,-39],face:0,n:13,seed:21,gap:3.05,bow:1.5,enter:{from:[1.3896,-26],at:.6}});
 d.charge(across,{crash:i=>14.35+.05*abs(i-6)+.04*(i%3),shove:15.45,steps:2,far:46,seed:31,holes:.08,flying:.5});
 const flood=d.mob({at:[1.4225,-86],face:180,count:52,deep:36,wide:40,seed:53,leaders:3});
 d.storm(flood,{at:13.1,to:[1.4085,-62],seed:54,limp:8,lag:1.2,fight:false});
 // Behind them a belfry has walked over the hill since the lines formed. It is
 // the one that gives the note: one swing, and all of them run. It stands clear
 // of the ruin and of the gate, or nobody would see who it was.
 const caller=belfry(stage,{path:[[1.4236,-146],[1.4180,-134]],at:.3,look:1,scale:1.5});
 toll(stage,caller,13.05,.9);
 // Runners along the right rail, for the end of the wall.
 d.column({path:[[1.3838,22],[1.3925,22.5],[1.3968,31]],files:2,ranks:7,clip:'storm',at:12.2,seed:55,role:r=>r%3?'poles':'haulers'});
 // The first few were faster than the note. On the left the reserve sets off.
 d.melee({at:[1.3902,37],face:80,deep:8,wide:24,count:5,from:12.6,until:15.8,seed:56});
 d.column({path:[[1.3940,-27],[1.4006,-28]],files:3,ranks:4,clip:'storm',at:13.7,seed:57,role:r=>r%2?'poles':'wardens'});
 // Then the light opens, and there are more of them.
 relief(stage,d,0,{at:14.4,path:[[1.4074,-28.5]],ranks:4,seed:46});
 // And where the road leaves the wall behind, the next ones come over the hill.
 d.melee({at:[1.4238,37],face:90,deep:11,wide:30,count:7,from:15.2,until:20,seed:58});
 d.storm(d.mob({at:[1.4300,112],face:-100,count:34,deep:18,wide:40,seed:59,leaders:2}),{at:15.6,to:[1.4262,66],seed:60,lag:1.3,limp:6,fight:false});
 d.aid({at:[1.4206,24],face:0,T:17.3,seed:47});
 d.melee({at:[1.4262,-29],face:170,deep:7,wide:30,count:6,from:15.4,until:20,seed:48});
 stage.event('roll',13.4,1.4120,-52,{to:[1.4052,-44],until:15.6,wide:20,n:40,scale:1.6,dense:.42});
 stage.event('roll',14.2,1.4200,-80,{to:[1.4100,-64],until:20,wide:30,n:60,scale:1.9,dense:.36});
 // One of the big ones goes for the middle of the wall, and over it.
 const c=stage.add('clapper',1,0,1.4130,-50,stage.bearing(1.4130,-50,1.4048,-33));
 c.idle(-99);c.arrive(15.55,'bound',1.4061,-34.5,{ease:1});c.act(15.55,'tumble',{rate:.9});
 stage.event('quake',16.35,1.4050,-33,{n:14,size:1,clods:8});
 // Behind the wall the rider passes pairs that broke through, close to the rail.
 d.bout({at:[1.4098,24],face:160,from:14.6,until:18.4,seed:61,role:'poles'});
 d.bout({at:[1.4131,27],face:200,from:15.2,until:19,seed:62,role:'wardens'});
 d.bout({at:[1.4112,40],face:120,from:14.2,until:19,seed:63,role:'poles'});
 d.bout({at:[1.4163,23],face:150,from:16,until:19.4,seed:64,role:'poles'});
 d.aid({at:[1.4150,37],face:60,T:15.9,seed:65,off:[1.4120,58]});
 d.melee({at:[1.4155,66],face:180,deep:26,wide:34,count:7,from:12.6,until:19.4,seed:66});
 d.bout({at:[1.4178,-23],face:190,from:15.4,until:19.6,seed:67,role:'wardens'});
 d.bout({at:[1.4195,-31],face:160,from:15.4,until:19.6,seed:68,role:'poles'});
 d.melee({at:[1.4215,-52],face:180,deep:22,wide:28,count:6,from:12.8,until:19.6,seed:69});
 // Across the road, right over the bow of the ship.
 stage.fly('rasp',0,3.9,[[12.2,1.3990,84,44],[13.1,1.3950,40,22],[13.75,1.3925,8,16],[14.35,1.3912,-26,17.6],[15.4,1.3960,-70,36],[16.6,1.4060,-104,52]],[[0,'glide'],[13,'stoop'],[14.4,'flap']]).shadow=true;
 stage.fly('kite',0,3.6,[[12.7,1.3975,92,52],[13.8,1.3945,42,29],[14.5,1.3922,6,21.5],[15.1,1.3915,-28,22],[16.2,1.3965,-68,40],[17.4,1.4062,-98,56]],[[0,'swoop'],[14.6,'heel'],[16,'soar']]).shadow=true;
}

// --- 3 · Behind the relay ----------------------------------------------------------

function runningFight(stage){
 const d=drill(stage);
 // Left slope: two Breakwaters under sail and their crews race for the next
 // ridge, with the bells at their heels.
 d.wagon(1,{path:[[1.4500,-58],[1.4660,-61],[1.4830,-70]],at:14.2,crew:3,seed:71});
 d.wagon(3,{path:[[1.4470,-71],[1.4640,-74],[1.4790,-82]],at:14.6,crew:3,seed:72});
 d.column({path:[[1.4540,-66],[1.4660,-67],[1.4820,-76]],files:3,ranks:6,at:14.4,seed:73,role:r=>r%2?'poles':'wardens'});
 d.storm(d.mob({at:[1.4478,-76],count:18,deep:16,wide:12,seed:74}),{at:14.6,to:[1.4760,-76],seed:75,lag:1.2});
 // The rear guard stops, turns round and holds out its hooks. Twice.
 for(const [q,xs,T,from,on] of [[1.4592,[-55,-58.6,-62.4],19.7,[1.4440,-70],[1.4700,-64]],[1.4714,[-56.5,-60,-63.6],25.9,[1.4560,-80],[1.4810,-64]]]){
  const hooks=xs.map((x,i)=>pole(stage,q,x,180,i+5));
  d.trip({from,to:[q-.0002,xs[1]],T,poles:hooks});
  for(const [i,p] of hooks.entries())p.go(T+1.9+.25*i,'jogging',on[0],on[1]+3.6*(1-i),{ease:1});
 }
 d.melee({at:[1.4840,-56],face:100,deep:20,wide:24,count:7,from:20.5,until:29.8,seed:76});
 d.skirmish({at:[1.4920,-98],face:150,deep:40,wide:56,count:14,seed:77});
 // Right slope: a wall across the hill. The reserve runs by behind it, and two
 // of them bring somebody down.
 const ridge=d.wall({at:[1.4660,66],face:70,n:12,seed:81,gap:3,bow:1.4});
 d.charge(ridge,{crash:i=>22.2+.07*i,shove:23.6,steps:3,far:44,seed:82,flying:.5,holes:.12});
 d.storm(d.mob({at:[1.4700,122],face:-110,count:32,deep:18,wide:40,seed:83}),{at:24.4,to:[1.4672,88],seed:86,lag:1.4});
 d.column({path:[[1.4560,56],[1.4700,55],[1.4870,60]],files:3,ranks:7,clip:'storm',at:21.4,seed:84});
 d.carry({from:[1.4690,60],to:[1.4640,54],at:21.2,seed:85});
 d.aid({at:[1.4735,57],face:40,T:27.4,seed:87});
 d.melee({at:[1.4810,74],face:80,deep:20,wide:26,count:8,from:20,until:30,seed:88});
 // High over the road they hunt each other in rings.
 const ring=[[18.6,1.4740,-130,64],[20.2,1.4820,-58,62],[21.6,1.4900,14,56],[23,1.4905,86,50],[24.4,1.4800,104,56],[25.8,1.4760,40,64],[27.2,1.4820,-44,58],[28.6,1.4960,-92,52],[30.4,1.5140,-96,50]];
 stage.fly('rasp',0,4.4,ring,[[0,'glide'],[21,'flap'],[24,'glide'],[26.4,'stoop'],[28,'flap']]);
 stage.fly('kite',1,4.2,ring.map(([S,q,x,h])=>[S+1,q,x,h+3]),[[0,'soar'],[21.6,'swoop'],[24.6,'heel'],[27,'swoop']]);
 stage.fly('rasp',1,3.8,ring.map(([S,q,x,h])=>[S+1.5,q+.0012,x-9,h-7]),[[0,'flap'],[22,'glide'],[25,'flap']]);
 // One of them doesn't get away. It goes round and round, and into the hill.
 const hit=24.6,down=27.1,prey=stage.fly('rasp',1,4.6,[[20.4,1.5200,-70,78],[22,1.5080,-30,74],[23.4,1.4960,18,66],[hit,1.4880,30,60],[25.3,1.4850,42,52],[26.2,1.4835,60,36],[down,1.4828,80,15]],[[0,'glide'],[hit,'spin',1.1]]);
 stage.event('burst',hit,1.4880,30,{h:60,size:.6,clods:0});
 stage.event('wake',hit,1.4880,30,{part:prey,until:down,scale:1.5});
 stage.event('quake',down,1.4828,80,{n:20,size:1.6,clods:12});stage.event('fire',down+.2,1.4828,80,{until:38,size:1.4});
 stage.fly('kite',2,4.2,[[21,1.4700,-50,40],[22.6,1.4780,-14,50],[23.8,1.4850,12,56],[25,1.4910,-6,64],[26.6,1.4950,-64,58],[28.6,1.5060,-96,50]],[[0,'swoop'],[24.4,'heel'],[26,'soar']]);
 for(const [i,lag] of [0,.4,.9].entries())stage.fly('rasp',i%2,4.4,[[18+lag,1.5300,150-i*8,88-i*4],[21.4+lag,1.5200,26-i*8,84-i*4],[24.6+lag,1.5260,-120-i*8,80-i*4],[29+lag,1.5420,-190,84]],[[0,i%2?'flap':'glide'],[22,'flap']]);
}

// --- 4 · The cantor falls ------------------------------------------------------------

function belfryFalls(stage){
 const d=drill(stage),T=33,place=[1.5314,-75],tall=2,first=T-toppling.hit;
 // It comes down over the ridge and stops where the hill gets steep. Its bell
 // goes over the field once. Then the chains bite. It hangs back, rings a
 // second time, and there is nothing under it but slope.
 const c=belfry(stage,{path:[[1.5314,-122],place],at:12,face:-90,scale:tall,rate:.75});
 toll(stage,c,23.4);
 c.act(first,'topple',{rate:1,mix:.7});c.dark=T+2.4;
 const yaw=c.locate(30).yaw,ahead=(n,left=0)=>stage.from(...place,yaw,n*tall,left*tall);
 stage.event('ring',first+toppling.strike,...place,{power:1.5});
 stage.event('quake',T-.45,...ahead(8),{n:16,size:1.6,clods:8});
 stage.event('quake',T,...ahead(20),{n:22,size:1.5,clods:22});
 stage.event('wall',T,...place,{yaw,long:12*tall,wide:9,n:105,clods:30,size:1.15,lean:1.5});
 stage.event('thud',T+1.6,...ahead(16,3),{n:12,size:2.6,clods:4});
 for(const [n,left,late,size] of [[17,-1,1.5,2],[9,1,2,1.6],[22,2,2.6,1.3]])stage.event('fire',T+late,...ahead(n,left),{until:52,size});
 // Three Breakwaters roll up on it, lock, and throw a chain each round the
 // floor of the belfry. The one behind can't hold. It comes down between the other
 // two, and nothing stands between its head and the rider.
 const slack=S=>.4+2.4*(1-soft((S-25.8)/1))+4.5*soft((S-T+1.5)/1.5);
 const crew=[];
 for(const [i,[look,path,at,lock,hook,thrown,until]] of [
  [3,[[1.5172,-49],[1.5248,-54]],15.8,23.2,[-2.9,2.9],24.4,60],
  [3,[[1.5402,-23],[1.5370,-32]],18,23.6,[2.9,2.9],24.7,60],
  [0,[[1.5172,-100],[1.5250,-98]],15.6,24,[-2.9,-2.9],25.1,31.3]].entries()){
  const w=d.wagon(look,{path,at,crew:3,seed:91+i,lock});
  w.idle(25.8,'wind',{rate:1});w.act(T+.05,'shaken',{rate:1});
  stage.scene.chains.push({from:{part:w,name:'drum',x:0,y:.5,z:0},to:{part:c,name:'frame',x:hook[0],y:-.2,z:hook[1]},at:thrown,until,throw:1.1,slack,links:30,size:1.3});
  crew.push(...w.crew);
  if(i<2){
   // Hands on the rope, on the side of the road, where there is room for them.
   const pull=stage.bearing(w.q,w.x,...place);
   for(let k=0;k<4;k++){const h=stage.add('ferry','haulers',k+3*i,...stage.from(w.q,w.x,w.yaw,5.4-3.4*k,(i?1:-1)*(k%2?7.4:6.2)),pull);h.idle(-99,'ready');h.idle(25.4+.1*k,'haul',{u:k*.23});crew.push(h)}
  }
 }
 stage.event('throw',31.3,1.5290,-88,{h:19,kind:3,speed:12});stage.event('spark',31.3,1.5290,-88,{h:19,size:2.8,n:16});
 // Shields keep the bells off the chains.
 const ring=d.wall({at:[1.5216,-76],face:35,n:9,seed:94,gap:3.1,bow:2});
 d.charge(ring,{crash:i=>26.8+.07*i,shove:28.2,steps:2,far:34,seed:95,flying:.4,holes:.2});
 const guard=d.mob({at:[1.5296,-122],face:-120,count:28,deep:12,wide:32,seed:96});
 d.storm(Object.assign(guard.filter((_,i)=>i%2),{f:guard.f}),{at:26.6,to:[1.5250,-112],seed:97});
 // On both sides of the road they fight on until the ground jumps.
 const fights=both([
  ...d.melee({at:[1.5030,-33],face:80,deep:14,wide:22,count:5,from:22,until:31.6,seed:101}),
  ...d.melee({at:[1.5155,-28],face:80,deep:8,wide:20,count:4,from:23,until:32.4,seed:100}),
  ...d.melee({at:[1.5010,33],face:90,deep:14,wide:20,count:5,from:22,until:31.4,seed:102}),
  ...d.melee({at:[1.5150,40],face:100,deep:18,wide:24,count:6,from:23,until:32.8,seed:103}),
  ...d.melee({at:[1.5262,36],face:80,deep:18,wide:24,count:7,from:23,until:32.8,seed:104}),
  ...d.melee({at:[1.5462,46],face:90,deep:18,wide:20,count:6,from:24,until:32.8,seed:105})]);
 // Whoever stands where it is going to land runs for it, friend and foe, to both
 // sides. They also show how large it is.
 for(const [i,[kind,role,q,x,on,out]] of [['choir','forks',1.5310,-33,1.5281,-29],['ferry','poles',1.5305,-26,1.5279,-23.5],['choir','chains',1.5307,-42,1.5274,-37],
  ['ferry','wardens',1.5318,-25,1.5349,-22.5],['choir','forks',1.5320,-31,1.5345,-26.5],['choir','forks',1.5322,-38,1.5342,-33]].entries()){
  const p=stage.add(kind,role,3+i*5,q,x,place);
  p.idle(-99);p.go(30.8+.17*(i*2%5),kind==='choir'?'rush':'storm',on,out,{ease:1});fights.push(p);
 }
 const slopes=[
  ...d.skirmish({at:[1.5130,98],face:110,deep:36,wide:56,count:14,seed:106}),...d.skirmish({at:[1.5450,104],face:80,deep:40,wide:60,count:16,seed:107}),
  ...d.skirmish({at:[1.5080,-104],face:100,deep:36,wide:50,count:14,seed:108}),...d.skirmish({at:[1.5480,-100],face:90,deep:36,wide:54,count:14,seed:109})];
 // Ropes and hands for the capstans, at a run beside the rider.
 const late=d.column({path:[[1.4975,-24],[1.5150,-25]],files:2,ranks:6,clip:'storm',at:24.2,seed:110,role:r=>r%2?'haulers':'wardens'});
 // Further on they have seen it lean. They stand and look.
 const crowd=[...d.watch({at:[1.5440,-29],rows:3,files:8,seed:111,clip:'ready',to:[1.5310,-45],role:'poles'}),...d.watch({at:[1.5395,-52],rows:2,files:8,seed:112,clip:'ready',to:[1.5310,-45],role:'wardens'}),
  ...d.watch({at:[1.5478,28],rows:3,files:7,seed:113,clip:'ready',to:[1.5310,-45],role:'poles'}),...d.watch({at:[1.5535,-27],rows:2,files:7,seed:119,clip:'ready',to:[1.5310,-45],role:'wardens'}),
  ...d.watch({at:[1.5574,25],rows:2,files:5,seed:120,clip:'ready',to:[1.5310,-45],role:'poles'})];
 // The relief comes out of the light into the silence, sees it, and shouts first.
 const next=rand(98);
 for(const p of relief(stage,d,1,{at:30.6,path:[[1.5318,33]],ranks:4,seed:99}))p.idle(p.done,'ready',{face:[1.5300,-60],over:.6}).idle(p.done+.5+1.1*next(),'cheer',{mix:.35,rate:.75+.2*next()});
 stops(stage,1,31.6);
 stop(stage,[...fights,...guard],T+.3,114);stop(stage,slopes,T+.8,115,{away:60});
 stop(stage,[...crew,...ring.wardens,...ring.poles,ring.chief,...late,...crowd],T+.5,116,{shout:1.7});
 d.aid({at:[1.5406,-22.5],face:180,T:34.9,seed:117,far:12});d.aid({at:[1.5300,25],face:90,T:34.3,seed:118});
}

// --- 5 · Night of lanterns --------------------------------------------------------------

function lanterns(stage){
 const d=drill(stage);
 // Lamps in clumps across the right slope, and the mouths above them.
 for(const [q,x,face,rows,files,seed] of [[1.5915,66,60,2,8,121],[1.5975,88,50,3,9,122],[1.6045,72,30,2,8,123],[1.5890,104,70,2,7,124],[1.6130,96,40,3,8,125]])
  d.watch({at:[q,x],face,rows,files,gap:[4.4,5.4],seed,role:'poles',clip:'ready',holes:.2});
 d.skirmish({at:[1.6000,100],face:60,deep:28,wide:56,count:14,seed:126,loose:.7});
 const above=d.mob({at:[1.6080,140],face:-120,count:44,deep:26,wide:64,seed:127,knots:6});
 for(const [i,p] of above.entries())if(i%3===0)p.idle(-98,'ring');
 d.storm(Object.assign(above.filter((_,i)=>i%2),{f:above.f}),{at:40.4,to:[1.6010,112],seed:128,lag:1.4});
 // Three duels on the crest, dark against the bursts.
 for(const [q,x,face,seed,role] of [[1.5893,49,100,131,'poles'],[1.5910,58,80,132,'wardens'],[1.5882,67,100,133,'poles']])d.bout({at:[q,x],face,from:37.2,until:45.8,seed,role,far:14});
 // Left: a column with its lamps lit, and what waits for it.
 d.column({path:[[1.5930,-38],[1.6100,-42],[1.6240,-56]],files:3,ranks:10,at:35.5,seed:134});
 d.melee({at:[1.6090,-62],face:80,deep:22,wide:26,count:7,from:36,until:47.6,seed:135});
 d.skirmish({at:[1.6210,-112],face:140,deep:44,wide:60,count:18,seed:136});
 // Shells and slow flares light the ground for a moment at a time.
 d.mortar({at:[1.5866,60],seed:137,shots:[[37.6,[1.6115,130],3.6],[42.3,[1.6240,64],3.7],[45.4,[1.6180,110],3.6]]});
 d.mortar({at:[1.5960,-72],seed:138,shots:[[39.6,[1.6230,-122],3.7],[43.1,[1.6292,-60],3.5]]});
 // Out of the light into the dark, two by two, with their lamps in front of them.
 relief(stage,d,2,{at:43.6,path:[[1.6268,-26.5],[1.6236,-25]],files:2,ranks:8,seed:129});
 // By the rail, for the first second after the cut.
 d.melee({at:[1.6106,27],face:80,deep:5,wide:16,count:3,from:42.6,until:47,seed:148,role:'poles'});
 d.aid({at:[1.6100,-25],face:0,T:44.9,seed:149});d.bout({at:[1.6126,-28],face:170,from:43.6,until:47.4,seed:159,role:'wardens'});
 for(const [S,q,x,h] of [[38.6,1.6010,112,46],[43.4,1.6150,-78,50],[46.6,1.6920,-66,58],[49.2,1.6990,-112,66],[51.6,1.6880,-92,60],[49.4,1.6630,104,50]])stage.event('flare',S,q,x,{h,...(S>46&&x<0&&{size:1.35,radius:66,power:2.4})});
 // The clappers come down the hill at the road, one, two, three. Lamp-poles.
 for(const [i,[q,x,from,T]] of [[1.6176,-26,[1.6285,-70],46.1],[1.6190,-35,[1.6300,-86],46.5],[1.6206,-26.5,[1.6318,-66],46.9]].entries()){
  const yaw=stage.bearing(...from,q,x),hooks=[-3.4,0,3.4].map((v,k)=>{const p=stage.add('ferry','poles',i*3+k,...stage.from(q,x,yaw,.4*(k%2),v),yaw+Math.PI);p.idle(-99,'ready');return p});
  d.trip({from,to:[q,x],T,poles:hooks,look:i%2});
 }
 d.watch({at:[1.6160,-32],face:20,rows:2,files:6,seed:141,role:'wardens',clip:'lock'});
 d.melee({at:[1.6145,32],face:90,deep:14,wide:20,count:6,from:38,until:47.6,seed:142});
 d.melee({at:[1.6270,36],face:90,deep:16,wide:22,count:6,from:40,until:49.4,seed:143});
 // The wide one: lamps as far as the ridge, and beyond them as many mouths.
 for(const [path,seed] of [[[[1.6540,-40],[1.6960,-48]],144],[[[1.6500,-74],[1.6980,-82]],145],[[[1.6580,-116],[1.6980,-122]],146]])d.column({path,files:4,ranks:11,at:43,seed,role:r=>r%4?'poles':'wardens',dust:seed<146});
 for(const [q,x,count,seed] of [[1.6930,-108,12,148],[1.7060,-154,12,149]])d.skirmish({at:[q,x],face:160,deep:40,wide:58,count,seed,loose:.5});
 // Two packs on the far slope. They have only stood there and rung. Then they come
 // down, one after the other, with their dust in front of them.
 for(const [at,count,wide,seed,T,to] of [[[1.7110,-86],40,54,150,47.6,[1.6990,-72]],[[1.7200,-164],34,60,151,50,[1.7090,-148]]]){
  d.storm(d.mob({at,face:180,count,deep:26,wide,seed,knots:4,leaders:2}),{at:T,to,seed:seed+90,lag:1.8,limp:2});
  stage.event('roll',T+.6,...at,{to,until:T+9,wide:wide*.4,n:46,scale:2.1,dense:.4});
 }
 for(const [q,x,from,T] of [[1.6675,-30,[1.6860,-70],50.4],[1.6705,-52,[1.6900,-96],52.7]]){
  const hooks=[-3.4,0,3.4].map((v,k)=>{const yaw=stage.bearing(...from,q,x),p=stage.add('ferry','poles',k+4,...stage.from(q,x,yaw,.4*(k%2),v),yaw+Math.PI);p.idle(-99,'ready');return p});
  d.trip({from,to:[q,x],T,poles:hooks,look:1});
 }
 const hill=d.wall({at:[1.6650,84],face:40,n:10,seed:152,gap:3,bow:1});
 d.charge(hill,{crash:i=>49.4+.08*i,shove:50.9,steps:2,far:42,seed:153});
 d.skirmish({at:[1.6720,130],face:60,deep:40,wide:50,count:14,seed:154});
 d.mortar({at:[1.6500,-62],seed:155,shots:[[47.6,[1.6970,-112],3.7],[50.4,[1.7050,-80],3.8],[53,[1.7010,-134],3.8]]});
 d.mortar({at:[1.6530,98],seed:156,shots:[[48.8,[1.6810,150],3.6],[52,[1.6850,120],3.7]]});
}

// --- 6 · The last push --------------------------------------------------------------------

function lastPush(stage){
 const d=drill(stage);
 // Everything the Ferrylights have left runs with the rider. They do not go all at
 // once: squad after squad, with room between them, so that one sees them go.
 for(const [q,x,far,seed,at,ranks,files] of [[1.6772,-24,-25,161,49.6,8,3],[1.6796,-47,-50,162,48.2,7,4],[1.6762,24,25,163,51.2,8,4],[1.6790,60,64,164,50.2,8,4],[1.6856,-80,-86,165,47.4,7,4]])
  d.column({path:[[q,x],[q+.03,far],[q+.04,far*1.04]],files,ranks,clip:'storm',at,seed,role:r=>r%3?'poles':'wardens',step:false,sway:1.1,fan:1.3});
 // Two walls are there already. It all breaks on them in front of the rider, first
 // on one side, then on the other. They hold until the lens has turned round, and
 // then they throw it back.
 const left=d.wall({at:[1.7165,-34],face:0,n:12,seed:166,gap:3,bow:1.6}),right=d.wall({at:[1.7190,38],face:0,n:11,seed:167,gap:3,bow:1.6});
 d.charge(left,{crash:i=>58.3+.05*i,shove:60.9,steps:3,far:48,seed:168,flying:.5,over:[2,5,9]});
 d.charge(right,{crash:i=>58.8+.05*(10-i),shove:61.3,steps:3,far:48,seed:169,flying:.5,over:[8,5,2]});
 for(const [w,T] of [[left,58.35],[right,58.85]])for(const [k,v] of [12,1,-11].entries())stage.event('quake',T+.17*k,...w.f.at(6,v),{n:3,size:.6,clods:9});
 for(const [q,x,count,to,seed] of [[1.7330,-48,40,[1.7205,-44],171],[1.7350,56,40,[1.7225,50],172],[1.7440,-108,34,[1.7280,-86],173],[1.7470,112,34,[1.7300,92],174]])
  d.storm(d.mob({at:[q,x],face:180,count,deep:24,wide:34,seed,leaders:3}),{at:57.4,to,seed:seed+10,lag:1.6,limp:8});
 for(const [q,x,until] of [[1.7300,-52,1.7200],[1.7320,50,1.7220]])stage.event('roll',57.6,q,x,{to:[until,x*.9],until:63,wide:24,n:60,scale:1.7});
 for(const [q,x,count,seed] of [[1.7290,-34,6,185],[1.7300,30,6,186],[1.7100,60,5,187],[1.7060,-50,5,188]])d.melee({at:[q,x],face:x<0?100:80,deep:18,wide:24,count,from:54,until:65.4,seed});
 for(const [q,x,count,seed] of [[1.7040,-112,18,191],[1.7000,112,16,192],[1.7220,136,16,193],[1.7260,-150,16,194],[1.7480,-66,12,195]])d.skirmish({at:[q,x],face:x<0?160:140,deep:44,wide:60,count,seed});
 // Another belfry has come down to the road. It walks right past the rail.
 belfry(stage,{path:[[1.7112,-31.4],[1.6976,-30.9]],at:43.2,face:180,look:1,scale:1.3});
 // The last gate opens right beside the road.
 relief(stage,d,3,{at:55.6,path:[[1.7026,32]],ranks:4,seed:189});
 // Close to the rail there are still a few who have not seen what is coming.
 for(const [q,x,deep,wide,count,from,until,seed] of [[1.6994,30,8,16,4,53.4,59.2,201],[1.6958,-50,10,18,4,53,59.4,202],[1.7092,-27,6,14,3,54.2,60.4,203],[1.7122,25,5,12,2,54.6,60.6,204]])d.melee({at:[q,x],face:x<0?100:80,deep,wide,count,from,until,seed});
 // Hard by the rail, ahead of those who run.
 for(const [q,x,face,from,until,seed,role] of [[1.6866,-23,160,53.6,57.4,207,'poles'],[1.6908,-21.5,200,53.9,57.9,208,'wardens'],[1.6868,21.5,150,53.4,57.4,209,'poles']])d.bout({at:[q,x],face,from,until,seed,role,far:14});
 d.aid({at:[1.7062,-24],face:0,T:57.4,seed:205});d.aid({at:[1.6938,24],face:0,T:56.7,seed:206,off:[1.6900,40]});
 for(const [q,x,s] of [[1.6815,-31,1.3],[1.6880,31,1.1],[1.6935,-54,1.5],[1.6990,66,1.4],[1.7045,-74,1.6],[1.7088,-61,1.3],[1.7150,64,1.5],[1.7230,27,1.2],[1.7310,-42,1.5],[1.7395,72,1.6],[1.7470,31,1.3],[1.7560,60,1.4],[1.7640,92,1.5]])stage.event('fire',40,q,x,{until:90,size:s});
 // Then a great light goes over their heads, and the bells forget what they
 // were ringing for.
 const last=d.mob({at:[1.7570,64],face:10,count:44,deep:30,wide:46,seed:196,leaders:2});
 const next=rand(197);
 for(const p of last){p.go(59+2.4*next(),'limp',...stage.from(p.q,p.x,stage.facing(p.q,p.x,20+30*next()),7+9*next()),{});p.act(64+3*next(),'hush',{mix:.6,face:[1.8520,34]});p.dark=65.4+2*next()}
 const tired=d.watch({at:[1.7490,34],face:0,rows:3,files:8,seed:198,role:'poles',clip:'ready',to:[1.8520,34]});
 for(const [i,p] of tired.entries())p.idle(63+i%5*.6,'stand',{mix:.8});
 // Behind the front nobody fights any more. They sit up, they are carried in,
 // they stand round a fire. Those who came to break the wall walk by.
 d.aid({at:[1.7708,57],face:30,T:62.6,seed:231});d.aid({at:[1.7772,49],face:-20,T:63.5,seed:232});
 d.carry({from:[1.7742,51],to:[1.7800,72],at:60.6,seed:233});d.carry({from:[1.7862,58],to:[1.7826,80],at:61.4,seed:234});
 hearth(stage,1.7812,86,9,235);hearth(stage,1.7902,82,7,236);
 for(const [path,at,seed] of [[[[1.7770,66],[1.7880,70]],60,237],[[[1.7850,113],[1.7990,110]],59,238]]){
  const walk=d.mob({at:path[0],face:0,count:13,deep:12,wide:12,seed,role:'quiet',chains:0,leaders:0});
  for(const [i,p] of walk.entries()){p.go(at+.17*i,'limp',...stage.from(...path[1],stage.bearing(...path[0],...path[1]),p.u,p.v),{});p.dark=0}
 }
 d.column({path:[[1.7866,95],[1.7990,91]],files:3,ranks:5,clip:'march',at:59,seed:239,dust:false});
 // One of the big ones has lain down. Somebody stays with it.
 const [q,x]=[1.7932,66],beast=stage.add('clapper',1,0,q,x,stage.facing(q,x,60));beast.idle(-99);beast.act(61.4,'fold');beast.dark=63;
 for(const [ahead,left] of [[3,6.4],[-4,7]]){const at=stage.from(q,x,beast.yaw,ahead,left),p=stage.add('ferry','haulers',ahead+7,...at,stage.bearing(...at,q,x));p.idle(-99,'lend')}
 // While the great ones hold the middle of the picture, one shield beside them
 // still has its hands full.
 d.bout({at:[1.6512,88],face:-140,from:46.6,until:54.6,seed:240,role:'wardens',far:16,open:.7});
}
// Friends round a fire, with a gap where one more could sit.
function hearth(stage,q,x,n,seed){
 const next=rand(seed),turn=next()*6.3;
 stage.event('fire',50,q,x,{until:96,size:1.2,bare:true});
 for(let i=0;i<n;i++){
  if(i===3)continue;
  const at=stage.from(q,x,turn+(i+.3*next())/n*2*Math.PI,7.2+1.6*next()),p=stage.add('ferry',i%4===1?'haulers':'poles',floor(next()*12),...at,stage.bearing(...at,q,x));
  p.idle(-99,['stand','ready','stand','lend'][i%4]);
 }
}

// --- 7 · Around the finale -------------------------------------------------------------------

function quietField(stage){
 const d=drill(stage),deck=[1.8520,34];
 // Both armies stand where they stopped, turned to the landing. First one
 // lamp goes up, then a few, then the hill.
 const next=rand(211),rise=(q,x)=>{const p=stage.flat(q,x),o=stage.flat(...deck);return 85.6+hypot(p.x-o.x,p.z-o.z)/27+1.9*next()};
 for(const [q,x,rows,files,seed] of [[1.8605,68,3,9,212],[1.8660,86,4,11,213],[1.8725,66,4,10,214],[1.8795,54,3,9,215],[1.8690,-36,3,8,216],[1.8760,-54,4,9,217],[1.8825,-86,4,9,218],[1.8480,96,3,9,219],[1.8400,-36,3,8,220]])
  d.watch({at:[q,x],face:0,rows,files,gap:[4.2,5],seed,role:'poles',to:deck,holes:.16,raise:()=>rise(q,x)});
 // Close by, the rank that held the rail all afternoon.
 d.watch({at:[1.8560,58],face:0,rows:1,files:7,gap:[4,5],seed:221,role:'poles',to:deck,holes:0,raise:(r,c)=>[88.6,87.6,86,84.4,85.7,87.1,88.2][c]});
 for(const [q,x,rows,files,seed] of [[1.8120,84,3,9,222],[1.8320,98,3,10,223]])d.watch({at:[q,x],face:0,rows,files,seed,role:'poles',to:deck});
 for(const [q,x,count,seed] of [[1.8230,104,26,224],[1.8440,116,24,225],[1.8680,124,32,226],[1.8775,108,26,227],[1.8640,-60,18,228],[1.8720,-104,24,229]]){
  const bells=d.mob({at:[q,x],face:0,count,deep:20,wide:32,seed,leaders:0,role:'quiet',chains:0});
  for(const p of bells){p.yaw=p.toward(deck);p.list[0].yaw=p.yaw;p.idle(-98,'still')}
 }
 for(const [q,x] of [[1.8620,106],[1.8735,112],[1.8785,-72]])stage.add('clapper',3,0,q,x,deck).idle(-99,'rest');
 for(const [q,x] of [[1.8800,136],[1.8790,-128]])stage.add('cantor',2,0,q,x,deck,1.5).idle(-99,'mute');
}

// --- and two that belong to one shot ---------------------------------------------------

// Behind the three of the first standing shot the slope would be bare. A squad
// runs up it to its place in the line, past a Breakwater that needs a push.
function upTheSlope(stage){
 const d=drill(stage);
 d.column({path:[[1.3585,73],[1.3640,76],[1.3722,84]],files:3,ranks:7,at:1.6,seed:251,role:r=>r%3?'poles':'wardens'});
 d.wagon(0,{path:[[1.3646,89],[1.3694,97]],at:1,crew:3,seed:252});
}
// The shot of the field on a tall screen has a third of its picture below the
// great ones. Down here, close to the lens, two bring a friend out of the fight to
// where a small light burns. A wide screen would only see the tops of their hats.
function underTheLens(stage){
 const d=drill(stage),[q,x]=[1.6426,42.6];
 stage.event('fire',40,q,x,{until:56,size:.55,bare:true,clean:true});
 d.carry({from:[1.6431,29.8],to:[1.6429,37.4],at:47,seed:241});
 for(const [i,[ahead,left]] of [[3.4,1.4],[-1.2,3.8]].entries()){
  const at=stage.from(q,x,stage.heading(q),ahead,left),p=stage.add('ferry','haulers',i+3,...at,stage.bearing(...at,q,x));p.idle(-99,'lend');
 }
}

// --- all of them --------------------------------------------------------------------

// The stretch of the ride in which each of them is there. They come and go on a
// cut of the camera, or out of sight. A `tall` one is for upright screens only.
export const scenes=[
 ['The two lines',{from:1.329,to:1.397},lines],
 ['First contact',{from:1.337,to:1.42},firstContact],
 ['Behind the relay',{from:1.381,to:1.4975},runningFight],
 ['The cantor falls',{from:1.419,to:1.549},belfryFalls],
 ['Night of lanterns',{from:1.493,to:1.69},lanterns],
 ['The last push',{from:1.606,to:1.79},lastPush],
 ['Around the finale',{from:1.721,to:1.8935},quietField],
 ['Up the slope',{from:1.3365,to:1.3812},upTheSlope],
 ['Under the lens',{from:1.6175,to:1.6745,tall:true},underTheLens],
 // What the great ones do to the ground, the air and everybody near them.
 ...contacts
];
// With reduced motion every beat is one picture: from this distance on, the
// field stands at this second.
export const stills=[[1.329,1.2],[1.337,9.6],[1.381,14.6],[1.4,16.1],[1.419,19.6],[1.4445,22],[1.4585,24.5],[1.47,26.3],[1.484,28.3],[1.493,30.9],[1.511,32],[1.522,34],[1.5325,36.2],
 [1.549,39.6],[1.5655,42],[1.59,44.2],[1.606,46.5],[1.619,50.4],[1.66,53.6],[1.674,56.6],[1.695,58.9],[1.721,61],[1.75,64],[1.775,67.4],[1.817,76],[1.862,88.8],[1.8765,91.4]];
