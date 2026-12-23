// The Silt Union hold the valley against the undertow machines.
// Seconds from 1.329 on, on the rider's clock. A place is a lap and metres
// from the centre line, negative to the left.
import {sector} from './field-volley.mjs';
import {collision} from './field-diver.mjs';
import {shock} from './field-flyer.mjs';
import {salvo} from './field-roof.mjs';
import {rand} from './tracks.mjs';
import {soft} from './war-field.mjs';
import {drill} from './war-drill.mjs';
import {toppling} from './war-beasts.mjs';
import {contacts} from './finale-scenes.mjs';
import {lastStand} from './finale-quiet.mjs';
import {theWay} from './finale-way.mjs';
import {breaksAway} from './finale-bell.mjs';


// Where the light opens for those who come to help: lap, metres from the centre
// line, radius, and the distance at which it begins to open. doom-endgame.mjs
// draws the gates. They look at the rider, turned a little to the road.
export const gates=[[1.412,-37,16,1.379],[1.537,42,20,1.491],[1.632,-34,13,1.594],[1.708,42,19,1.67]],askew=201.8;
// They run up behind the light and come out through it, between the five who
// hold the gate. Before that nobody is there.
function relief(stage,d,gate,{at,path=[],files=4,ranks=3,seed,role=(r,c)=>!r&&c===1?'leaders':(r+c)%3?'poles':'wardens'}){
 const [q,x,r,begin]=gates[gate],yaw=stage.facing(q,x,askew),out=n=>stage.from(q,x,yaw,n);
 stage.event('glow',stage.clock.at(begin+.004),...out(8),{until:stage.clock.at(q+.02),rgb:[1,.52,.2],power:1.5,size:r/18});
 const squad=d.column({path:[out(-9),out(12),...path],files,ranks,gap:[3.7,5.6],clip:'storm',at,seed,leader:false,ease:1,role,step:false,sway:1.27,fan:files>2?1.6:1});
 for(const part of squad){part.born=part.list.find(a=>a.clip==='storm').at;part.gate=gate}
 return squad;
}

// The first relief is already under fire when the camera looks down the road.
function reliefRoad(stage){
 const d=drill(stage);
 sector(stage,[[1.338,-44],[1.34,28],[1.346,-33],[1.359,-28],[1.369,82],[1.376,-68],[1.386,32],[1.398,36],[1.397,-38],[1.414,77],[1.427,39],[1.43,-36],[1.424,-105]],301);
 d.wagon(3,{path:[[1.334,27],[1.344,27]],at:-1.4,crew:3,seed:2});
 d.mortar({at:[1.3895,-29],seed:4,shots:[[4.1,[1.4215,-84],3.5],[7.6,[1.4262,-112],3.7],[11.2,[1.4190,-78],3.3]]});
 d.mortar({at:[1.3868,-41],seed:6,shots:[[5.9,[1.4243,-101],3.8],[9.5,[1.4205,-93],3.4]]});
 relief(stage,d,0,{at:14.4,path:[[1.4074,-28.5]],ranks:4,seed:46});
 d.aid({at:[1.4206,24],face:0,T:17.3,seed:47});
 d.aid({at:[1.4150,37],face:60,T:15.9,seed:65,off:[1.4120,58]});
 shock(stage);
 // Across the road, right over the bow of the ship.
 stage.fly('rasp',0,3.9,[[12.2,1.3990,84,44],[13.1,1.3950,40,28],[13.75,1.3925,8,23],[14.35,1.3912,-26,24],[15.4,1.3960,-70,36],[16.6,1.4060,-104,52]],[[0,'glide'],[13,'stoop'],[14.4,'flap']]).shadow=true;
 stage.fly('kite',0,3.6,[[12.7,1.3975,92,52],[13.8,1.3945,42,29],[14.5,1.3922,6,21.5],[15.1,1.3915,-28,22],[16.2,1.3965,-68,40],[17.4,1.4062,-98,56]],[[0,'swoop'],[14.6,'heel'],[16,'soar']]).shadow=true;
}


function runningFight(stage){
 const d=drill(stage);
 sector(stage,[[1.442,-58],[1.454,62],[1.471,-69],[1.479,75],[1.489,-28],[1.5,35],[1.503,-65],[1.513,92],[1.525,-92],[1.547,-84],[1.558,42]],341);
 d.wagon(1,{path:[[1.45,-58],[1.466,-61],[1.483,-70]],at:14.2,crew:3,seed:71});
 d.carry({from:[1.469,60],to:[1.464,54],at:21.2,seed:85});
 d.aid({at:[1.4735,57],face:40,T:27.4,seed:87});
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


function crossing(stage){
 const d=drill(stage);
 collision(stage);
 relief(stage,d,1,{at:30.6,path:[[1.5332,57]],ranks:4,seed:99}); // round the boots of Bellows Nine
 d.aid({at:[1.54,-22.5],face:180,T:34.9,seed:117,far:12});
 d.aid({at:[1.526,26],face:90,T:34.3,seed:118});
 sector(stage,[[1.507,-29],[1.517,32],[1.55,62],[1.558,-31],[1.59,-45]],371);
}

function night(stage){
 const d=drill(stage);
 sector(stage,[[1.589,70],[1.595,-64],[1.607,-34],[1.61,93],[1.631,-82],[1.651,-39],[1.654,102],[1.665,-94],[1.683,-44],[1.689,97],[1.7,-103]],401);
 // Shells and slow flares light the ground for a moment at a time.
 d.mortar({at:[1.5866,60],seed:137,shots:[[37.6,[1.6115,130],3.6],[42.3,[1.6240,64],3.7],[45.4,[1.6180,110],3.6]]});
 d.mortar({at:[1.5960,-72],seed:138,shots:[[39.6,[1.6230,-122],3.7],[43.1,[1.6292,-60],3.5]]});
 // Out of the light into the dark, the rescue shift arrives.
 relief(stage,d,2,{at:43.6,path:[[1.6268,-26.5],[1.6236,-25]],files:2,ranks:8,seed:129});
 for(const [S,q,x,h] of [[38.6,1.6010,112,46],[43.4,1.6150,-78,50],[46.6,1.6920,-66,58],[51.6,1.6880,-92,60]])stage.event('flare',S,q,x,{h,...(S>46&&x<0&&{size:1.35,radius:66,power:2.4})});
 d.mortar({at:[1.6500,-62],seed:155,shots:[[47.6,[1.6970,-112],3.7],[50.4,[1.7050,-80],3.8],[53,[1.7010,-134],3.8]]});
 d.mortar({at:[1.6530,98],seed:156,shots:[[48.8,[1.6810,150],3.6],[52,[1.6850,120],3.7]]});
}


function extraction(stage){
 const d=drill(stage);
 sector(stage,[[1.677,28],[1.69,34],[1.7,-32],[1.715,68],[1.728,-98],[1.731,87],[1.747,-39],[1.753,68],[1.763,-74]],431);
 relief(stage,d,3,{at:55.6,path:[[1.7026,32]],ranks:4,seed:189});
 d.aid({at:[1.6938,24],face:0,T:56.7,seed:206,off:[1.69,40]});
 salvo(stage);
 d.carry({from:[1.7742,51],to:[1.78,72],at:60.6,seed:233});
 d.carry({from:[1.7862,58],to:[1.7826,80],at:61.4,seed:234});
 for(const [q,x,s] of [[1.6815,-31,1.3],[1.6880,31,1.1],[1.6935,-54,1.5],[1.6990,66,1.4],[1.7045,-74,1.6],[1.7088,-61,1.3],[1.7150,64,1.5],[1.7230,27,1.2],[1.7310,-42,1.5],[1.7395,72,1.6],[1.7470,31,1.3],[1.7560,60,1.4],[1.7640,92,1.5]])stage.event('fire',40,q,x,{until:90,size:s});
}
// --- the walking engine ---

// Walk to a place. The ground shakes under each foot as it comes down.
const stilts=[[1,1,.25],[-1,1,.75],[1,-1,0],[-1,-1,.5]];
function tramp(stage,part,entry,power=1){
 const reach=3.3,laps=entry.laps;
 for(const [a,b,offset] of stilts)for(let n=Math.ceil(entry.u+offset);n<=entry.u+laps+offset;n++){
  const w=(n-offset-entry.u)/laps,S=entry.at+entry.span*w,p=part.locate(S);
  stage.event('quake',S,...stage.from(p.q,p.x,p.yaw,(b*4.9+reach)*part.scale,a*4.7*part.scale),{n:11,size:.85*power,clods:4});
 }
}
function engine(stage,{path,at,face,look=0,scale=.85,rate=.9}){
 const c=stage.add('cantor',look,0,...path[0],path[1],scale);
 stage.scene.bells.push({part:c,name:'bell',x:0,y:-3.6,z:0,reach:48*scale,power:1.7});
 c.idle(-99);let T=at;
 for(const spot of path.slice(1)){T=c.go(T,'stalk',...spot,{rate,face:face===undefined?undefined:stage.facing(...spot,face),over:4,u:0});tramp(stage,c,c.list.at(-1))}
 c.done=T;
 return c;
}
// One swing of the bell. The ground hears it at .42 of the clip.
const toll=(stage,c,T,power=1)=>{const p=c.locate(T);c.act(T-.42*4.4,'toll',{rate:1,mix:.4});stage.event('ring',T,p.q,p.x,{power,h:14})};


// A dock tender pays out a tow line as the engine tries to get back up.
function caught(stage){
 const d=drill(stage),T=46.3,place=[1.627,60];
 const c=engine(stage,{path:[[1.627,106],place],at:23,face:-90,look:3,scale:1.85,rate:.75});
 toll(stage,c,37);
 c.act(T-toppling.hit,'topple',{rate:1,mix:.7});c.dark=T+2.4;
 stage.scene.bells.at(-1).loose=breaksAway(stage,c,T);
 stage.event('ring',T,...place,{power:1.2});
 stage.event('quake',T,...place,{n:22,size:1.5,clods:22});
 const w=d.wagon(3,{path:[[1.61,34],[1.62,34]],at:28,crew:3,seed:91,lock:37});
 w.idle(39,'wind',{rate:1});w.act(T+.05,'shaken',{rate:1});
 stage.scene.chains.push({from:{part:w,name:'drum',x:0,y:.5,z:0},to:{part:c,name:'frame',x:2.9,y:-.2,z:2.9},
  at:38,until:47.05,throw:1.1,slack:S=>.4+2.4*(1-soft(S-39))+4*soft(S-T),links:30,size:1.3});
}

export const scenes=[
 ['Relief road',{from:1.329,to:1.42},reliefRoad],
 ['Behind the relay',{from:1.381,to:1.507},runningFight],
 ['Crossing the cut',{from:1.419,to:1.549},crossing],
 ['Shore leave',{from:1.493,to:1.69},night],
 ['The catch',{from:1.549,to:1.619},caught],
 ['Extraction',{from:1.606,to:1.79},extraction],
 ['Around the finale',{from:1.721,to:1.8935,eye:[1.846,22,80]},lastStand],
 ...contacts,
 ['The way to him',{from:1.721,to:1.808},theWay]
];
// With reduced motion every beat is one picture: from this distance on, the field and the
// great ones on it stand at this second. Each is a moment between two blows: nobody whom the
// rider can see stands there with their weapon stuck in somebody's shield, nobody hangs in
// the air, and whoever comes through a gate finds it open.
export const stills=[[1.329,1.2],[1.337,9.6],[1.381,15.62],[1.419,19.6],[1.4445,22],[1.4585,24.5],[1.47,26.3],[1.484,28.64],[1.493,33.12],[1.522,34],[1.5325,36.2],
 [1.549,39.6],[1.5655,42.08],[1.59,44.2],[1.606,47.85],[1.619,50.4],[1.66,53.6],[1.674,55.13],[1.695,59.87],[1.721,61.5],[1.75,64],[1.7625,66],[1.775,67.4],[1.7975,71.5],[1.817,76],[1.847,81.9],[1.856,84.6],[1.864,88.3],[1.8765,91.4]];
