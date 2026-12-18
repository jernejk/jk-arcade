// The battle is a sequence of practical, original low-poly tableaux. These
// don't add track forks or a second simulation; each has its own literal staging.
import {Color,Quaternion,Vector3,AdditiveBlending,DoubleSide,Mesh,PlaneGeometry,ShaderMaterial} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {ramp} from './route-doom.mjs';
import {funeralAt,funeralRaft} from './doom-funeral.mjs';
import {hero,carve,disc} from './doom-cast-forms.mjs';
import {stageKeeper,timelineSky} from './doom-loki-tree.mjs';

export const endgameChapters=[
 [1.329,1.359,'The line holds','Thanos comes down from the summit.', 'The battle · One line against Thanos'],
 [1.408,1.459,'Pass the gauntlet','Left, right, then left. The team clears a way together.', 'The gauntlet relay · Follow the gold'],
 [1.503,1.583,'Worthier than he knew','Steve catches Mjolnir and calls lightning.', 'Steve Rogers · Mjolnir answers'],
 [1.60,1.648,'Hold the field','The team keeps Thanos pinned long enough for Tony to reach him.', 'No retreat · Give Tony a moment'],
 [1.78,1.852,'I am Iron Man','He takes the Stones, turns to Thanos, and snaps.', 'Tony’s choice · One last snap'],
 [1.886,funeralAt,'A quiet farewell','Proof That Tony Stark Has a Heart.', 'Proof That Tony Stark Has a Heart'],
 [1.924,1.943,'The tree of time','A door opens between timelines. Loki keeps the branches alive.', 'Loki · There is more than one future'],
];
const cues=[[1.351,'rally'],[1.438,'pass'],[1.458,'pass'],[1.479,'pass'],[1.576,'mjolnir'],[1.632,'rally'],[1.847,'ironsnap'],[1.945,'roots']];
export const endgameCues=(from,to)=>cues.filter(([at])=>from<at&&at<=to).map(([,key])=>key);
export function endgameBeat(p){
 return p>=1.9?'branches':p>=1.846?'sacrifice':p>=1.775?'laststand':'battle';
}
const places={line:1.359,relay:1.459,hammer:1.583,field:1.648,tony:1.852,tree:1.947};
const up=new Vector3(0,1,0),landing=new Vector3(29,0,4);
// The tracking shot and the flying suit follow one path, expressed in
// the command deck's upright frame. The pilot keeps driving underneath.
function approach(course,p){
 const enter=ramp(p,1.67,1.692),bank=ramp(p,1.69,1.723),thrust=ramp(p,1.721,1.749);
 const dive=ramp(p,1.755,1.798),brake=ramp(p,1.777,1.798);
 const f=course.at(p*course.length-60+103*enter-14*bank+41*thrust,
  16-10*enter-14*bank+15*thrust,26-6*enter+3*thrust);
 const base=course.point(places.tony),yaw=Math.atan2(-base.forward.x,-base.forward.z);
 const pos=f.p.sub(base.p).applyAxisAngle(up,-yaw).lerp(landing,dive);
 pos.y+=17*Math.sin(Math.PI*dive);
 const heading=Math.atan2(f.forward.x,f.forward.z)-yaw;
 const aim=Math.atan2(landing.x-pos.x,landing.z-pos.z);
 const facing=heading+(aim-heading)*ramp(p,1.748,1.771);
 return {base:base.p,yaw,pos,brake,
  pitch:(1.24-.37*bank+.45*thrust)*(1-brake),
  roll:.39*Math.sin(Math.PI*bank)-.54*Math.sin(Math.PI*thrust)+.45*Math.sin(Math.PI*dive),
  turn:facing*(1-brake)+(1.34-TAU)*brake};
}
function trackingShot(course,p){
 const {base,yaw,pos}=approach(course,p),arc=ramp(p,1.741,1.791);
 const close=ramp(p,1.79,1.804),out=ramp(p,1.808,1.817);
 const world=v=>v.applyAxisAngle(up,yaw).add(base);
 const eye=world(pos.clone().add(new Vector3(-36+43*arc,3+13*arc,-12+47*arc-6*close)));
 const look=world(pos.clone().add(new Vector3(-10+17*arc,8+5*arc,-5+2*arc)));
 const snap=pose(course,takes[4],p);
 const blend=(v,target)=>v.clone().lerp(new Vector3(...target),out).toArray();
 const lens=39-4*close;
 return {t:snap.t,eye:blend(eye,snap.eye),end:blend(eye,snap.end),look:blend(look,snap.look),
  fov:lens+(snap.fov-lens)*out,portraitFov:76};
}
// Each throw has airtime and a hand-to-hand hold before the next one.
const tosses=[[1.431,1.447],[1.451,1.465],[1.469,1.483]];
const runnerMarks=[[-29,16],[28,10],[-28,-8],[30,-14]];
const eased=u=>u*u*(3-2*u);
function relayTime(p){
 const i=p<tosses[1][0]?0:p<tosses[2][0]?1:2;
 const [a,b]=tosses[i],u=ramp(p,a,b);
 return {i,u,move:eased(u)};
}
const takes=[
 [1.342,1.379,places.line,37,[10,10,54],[15,12,41],[35,9,0],50,77],
 [1.423,1.485,places.relay,0,[1,19,103],[-2,16,79],[0,12,0],48,76],
 [1.549,1.606,places.hammer,33,[25,13,38],[34,15,30],[34,13,3],37,67],
 [1.628,1.67,places.field,38,[10,11,57],[11,14,52],[36,11,0],52,80],
 [1.803,1.889,places.tony,33,[9,13,46],[14,12,40],[34,12,2],46,76],
 [1.889,1.917,funeralAt,28,[10,11,29],[15,9,23],[29,.6,-3],41,58],
 [1.922,1.951,places.tree,0,[2,14,133],[-4,18,89],[-7,32,0],54,80]
];
function pose(course,take,p){
 const [a,b,at,,eye,end,look,fov,portraitFov]=take,f=course.point(at);
 const r=new Vector3(f.right.x,0,f.right.z).normalize(),d=new Vector3(f.forward.x,0,f.forward.z).normalize();
 const point=([x,y,z])=>f.p.clone().addScaledVector(r,x).addScaledVector(d,-z).add(new Vector3(0,y,0)).toArray();
 const aim=look.slice();
 if(at===places.hammer){
  const incoming=ramp(p,1.554,1.565)*(1-ramp(p,1.566,1.576)),lift=ramp(p,1.578,1.591);
  aim[0]+=3*incoming+lift;aim[1]+=3.3*incoming+3.1*lift;
 }
 if(at===funeralAt){const drift=ramp(p,1.885,1.919);aim[0]=25+8*drift;aim[1]=-1;aim[2]=3-14*drift;}

 if(at===places.tony){
  const fall=ramp(p,1.852,1.879);aim[0]-=2*fall;aim[1]-=6.4*fall;
 }
 if(at===places.relay){
  const {i,move}=relayTime(p),x=runnerMarks[i][0]*(1-move)+runnerMarks[i+1][0]*move;
  aim[0]=x*.47;
 }
 return {t:ramp(p,a,b),eye:point(eye),end:point(end),look:point(aim),fov,portraitFov};
}
export function endgameShot(course,p){
 if(p>=1.736&&p<1.817)return trackingShot(course,p);
 const take=takes.find(([a,b])=>p>=a&&p<b);
 return take?pose(course,take,p):null;
}
export function endgameViews(course){
 return endgameChapters.map(([begin,preview,title,hint,transition],i)=>({
  ...pose(course,takes[i],preview),begin,at:preview,preview,title,hint,transition,travel:true,lap:2
 }));
}
const colors={blue:0x456fbd,ice:0x90f6ef,rust:0xb23a44,rose:0xe77b8a,amber:0xffbc70,purple:0x905486,
 ink:0x231d32,teal:0x39765c,red:0x892a4c,white:0xf9ecda};
// The same order and larger centre stone as the first-lap hand.
const sockets=[[-.54,.4,.125,'#be4aff'],[-.18,.42,.125,'#259aff'],[.18,.42,.125,'#ff2141'],
 [.54,.4,.125,'#ff8411'],[.4,-.1,.13,'#30fa79'],[-.1,-.09,.22,'#fff22a']];
function actor(k,parent,label,x,y,z,c,s=1,articulate=false){
 const g=k.node(parent,x,y,z,label),p=new Section(),limbs=[];
 const titan=c===colors.purple,uniform=titan?0x313450:c;
 const skin=label==='Valkyrie'?0xae7c67:label==='Wanda'?0xe4b39c:label==='Captain Marvel'?0xe6bf9d:label==='Shuri'?0x9e6e55:c;
 g.userData.dynamic=true;g.scale.setScalar(s);
 // Faceted bevels establish knees, boots, shoulder plates and helmet; this
 // is actual shallow 3-D geometry, not character sprites over the road.
 if(!articulate&&!titan){p.block(c,-.66,1.6,.08,1.04,3.2,1.38);p.block(c,.66,1.67,-.11,1.04,3.34,1.38);}
 if(!titan)p.hull(uniform,[[-1.21,3,-.83],[1.21,3,-.83],[1.21,3,.84],[-1.21,3,.84]],
  [[-1.8,5.68,-.8],[1.8,5.68,-.8],[1.8,5.68,.9],[-1.8,5.68,.9]]);
 if(c===colors.purple){
  drawTitan(p,false);
 }else{
  carve(p,skin,[[5.55,.72,.67,.13],[5.82,.95,.83,.13],[6.58,1.02,.81,.08],[6.95,.75,.65,.05]],7);
  if(!articulate)p.face(0x322e3b,[-.63,6.52,.86],[.64,6.52,.86],[.55,6.23,.94],[-.56,6.27,.94]);
  else {
   for(const d of [-1,1])p.face(0x39263e,[d*.13,6.42,.93],[d*.66,6.48,.839],[d*.42,6.35,.916]);
   if(label!=='Wanda')p.face(0x654339,[-.37,6.02,.89],[.36,6.03,.89],[.18,5.97,.92]);
  }
 }

 for(const side of [-1,1]){
  if(titan)continue;
  if(!articulate){
   p.beam(c,[side*1.64,5.09,.27],[side*2.39,3.58,.44],.95,.74);
   p.block(colors.ink,side*.65,.34,.36,1.03,.62,1.54);
   continue;
  }
  const upper=new Section(),lower=new Section(),stride=new Section();
  const elbow=[side*.43,-1.32,.35],wrist=[-side*.23,-2.24,.78];
  upper.beam(c,[0,0,0],elbow,.96,.73);
  lower.beam(c,[0,0,0],wrist.map((v,i)=>v-elbow[i]),.68,.58);
  stride.beam(label==='Captain Marvel'?0x304883:colors.ink,[0,0,0],[side*.28,-1.41,.30],.91,.76);
  stride.beam(c,[side*.28,-1.41,.30],[side*.17,-2.86,.05],.72,.56);
  stride.block(colors.ink,side*.17,-2.87,.24,.75,.52,1.13);
  const arm=k.actor(g,label+' shoulder '+side,side*1.59,5.12,.17,upper);
  const fore=k.actor(arm,label+' elbow '+side,...elbow,lower);
  const grip=k.node(fore,...wrist.map((v,i)=>v-elbow[i]),label+' relay grip '+side);
  const leg=k.actor(g,label+' stride '+side,side*.51,3.1,0,stride);
  limbs.push({arm,fore,grip,leg,side});
 }
 k.faces(g,p);g.userData.limbs=limbs;return g;
}
function polygon(s,c,...pts){
 if(pts.length<=4){s.face(c,...pts);return;}
 // All faceted trim here is planar and convex or has a known fan root.
 for(let i=1;i<pts.length-1;i++)s.face(c,pts[0],pts[i],pts[i+1]);
}
// Aged battlefield armor: gold wraps the shoulders, with a heavy gorget,
// broad sleeveless silhouette and a purple chin below cheek guards.
const elbow=[-2.35,3.91,.4],wrist=[-2.53,2.73,.67];
function drawTitan(s,detail,bracer=s){
 const dark=0x25263a,suit=0x3c3b52,oldGold=0x956840,gold=0xc59556,lit=0xd9a96d,skin=0xaa6c96;
 const quads=(c,...verts)=>polygon(s,c,...verts);
 carve(s,[0x754666,0xa45d8c,skin,0x90517c],[
  [5.36,.54,.58,.27],[5.69,.88,.74,.20],[6.11,1.07,.90,.12],
  [6.79,.99,.83,.07],[7.23,.64,.61,.02]
 ],detail?7:5);
 carve(s,[dark,suit,suit],[[2.83,1.02,.65],[3.73,1.31,.74],[4.95,1.92,.96],[5.47,1.29,.76]],detail?6:5);
 carve(s,gold,[[6.57,1.17,.91,-.04],[6.94,1.13,.91,-.04],[7.40,.73,.69,.02]],detail?6:5);
 for(const d of [-1,1]){
  quads(oldGold,[d*.82,5.43,.34],[d*2.35,5.48,.31],[d*2.20,4.73,.68],[d*1.16,4.71,.98]);
  quads(gold,[d*1.06,5.29,-.61],[d*2.40,5.14,-.48],[d*2.35,5.48,.31],[d*.82,5.43,.34]);
  quads(lit,[d*.82,5.43,.34],[d*2.35,5.48,.31],[d*2.17,5.31,.52],[d*.74,5.22,.68]);
  quads(oldGold,[d*.83,5.37,.58],[d*1.16,4.7,.98],[d*.51,4.02,.925],[0,4.11,1.08],[0,5.27,.88]);
  quads(gold,[d*.76,5.23,.67],[d*1.07,4.73,1.005],[d*.46,4.38,1.075],[0,4.52,1.11],[0,5.11,.99]);
  quads(lit,[0,4.53,1.13],[d*.52,4.65,1.075],[d*.42,4.75,1.10],[0,4.65,1.14]);
  quads(gold,[d*.76,6.87,.576],[d*1.10,6.60,.664],[d*.93,5.93,.726],[d*.71,5.76,.81],[d*.73,6.34,.87]);
  quads(0x583349,[d*.11,6.405,.964],[d*.739,6.54,.91],[d*.654,6.30,.948],[d*.17,6.26,.97]);
  quads(0xe1bdc8,[d*.22,6.363,1.003],[d*.63,6.41,.965],[d*.54,6.34,.99],[d*.24,6.30,1.005]);
  quads(0xc187ad,[d*.06,6.35,1.04],[d*.17,6.14,1.046],[0,5.99,1.043]);
  quads(0x4f2e42,[0,5.925,.99],[d*.53,5.99,.964],[d*.46,5.884,.98],[0,5.856,1.015]);
  if(detail)for(let i=1;i<=3;i++){const x=d*i*.135;quads(0x764762,[x-.026,5.82,.993],[x+.018,5.82,.997],[x+.044,5.56,.939],[x+.001,5.58,.944]);}
  s.beam(skin,[d*1.82,4.98,.03],[d*2.35,3.76,.39],1.13,.91);
  if(d<0)bracer.beam(oldGold,elbow,wrist,.81,.78);
  else s.beam(oldGold,[2.35,3.91,.40],[2.53,2.73,.67],.81,.78);
  s.beam(dark,[d*.60,3.09,.07],[d*.86,1.64,.29],1.12,.98);
  s.beam(suit,[d*.86,1.76,.27],[d*.91,.32,.34],.87,.92);
  quads(lit,[d*.52,1.73,.759],[d*1.19,1.71,.762],[d*1.13,1.12,.826],[d*.66,.91,.807]);
 }
}
// Keep the original vertex coordinates for the ash shader. The same
// hinged forearm gives the figure on the ridge a readable silhouette.
export function titanRig(k,parent,name,x,y,z,scale){
 const body=new Section(),bracer=new Section();
 drawTitan(body,true,bracer);
 const figure=k.actor(parent,name,x,y,z,body);
 figure.scale.setScalar(scale);
 const arm=k.node(figure,...elbow,'Thanos lifts his forearm');
 k.actor(arm,'Armour at the elbow',...elbow.map(v=>-v),bracer);
 const grip=k.node(arm,...wrist.map((v,i)=>v-elbow[i]),'Thanos wrist');
 return {figure,arm,grip};
}
function armoredGauntlet(k,g,name,x,y,z,scale=1,stones){
 const palm=new Section(),ochre=0xbf7c46,dark=0x572b27,gold=0xffc475;
 palm.hull(gold,[[-.48,-1,-.37],[.46,-1,-.37],[.47,-1,.31],[-.5,-1,.31]],
  [[-.77,.47,-.35],[.72,.47,-.35],[.79,.47,.32],[-.74,.47,.32]]);
 palm.block(dark,0,-.74,0,1.2,.19,.77);
 palm.block(ochre,0,.68,0,1.51,.38,.76);
 palm.face(ochre,[-.58,-.54,.322],[.55,-.54,.322],[.7,.5,.322],[-.63,.5,.322]);
 for(const [xx,yy,r,tint] of sockets){
  const bezel=size=>[[xx,yy-size,.405],[xx+size,yy,.406],[xx,yy+size,.405],[xx-size,yy,.406]];
  palm.face(dark,...bezel(r+.055));
  const gem=bezel(r).map(([x,y])=>[x,y,.425]);
  const inlay=stones===undefined?palm:stones;
  if(inlay)for(let j=0;j<4;j++)inlay.face([tint,j===2?'#fff8ed':tint,tint],gem[j],gem[(j+1)%4],[xx,yy,.53]);
 }
 // The two travelling shells have a fixed grasp. Batch their fluted
 // knuckles into the palm. Only the striking hand needs five live joints.
 if(!stones){
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.37,h=[1.22,1.45,1.49,1.28][i];
   const ring=(y,z,r)=>[[x-r,y,z-.16],[x+r,y,z-.16],[x+r,y,z+.16],[x-r,y,z+.16]];
   const tip=ring(h,-.21,.142);
   palm.hull(gold,ring(.79,0,.17),tip,false);
   palm.face(ochre,...tip);
  }
  palm.beam(ochre,[-.54,-.23,.04],[-.98,.55,.01],.39,.46);
  const glove=k.actor(g,name,x,y,z,palm);glove.scale.setScalar(scale);
  return {glove};
 }
 const glove=k.actor(g,name,x,y,z,palm);glove.scale.setScalar(scale);
 const fingers=[];
 for(let i=0;i<4;i++){
  const xx=-.59+i*.387, length=[.61,.87,.9,.67][i],tech=new Section();
  tech.beam(gold,[0,0,0],[0,length*.64,.04],.23,.205);
  tech.beam(ochre,[0,length*.60,.04],[0,length,.23],.21,.17);
  tech.beam(dark,[0,length*.57,.17],[0,length*.69,.25],.185,.12);
  fingers.push(k.actor(glove,'Articulated finger '+i,xx,.76,0,tech));
 }
 const thumb=new Section();thumb.beam(gold,[0,0,0],[-.48,.49,.13],.29,.25);
 thumb.beam(ochre,[-.47,.48,.12],[-.48,.85,.33],.25,.20);
 const grip=k.actor(glove,'Articulated thumb',-.66,.22,.04,thumb);
 const thumbPad=k.node(grip,-.48,.85,.33,'Tony thumb contact');
 const fingerPad=k.node(fingers[1],0,.87,.23,'Tony middle contact');
 return {glove,grip,fingers,thumbPad,fingerPad};
}
function plinth(k,g,c,x,z,w,h=3){
 const q=new Section();q.block(c,x,-h*.5,z,w,h,20);k.faces(g,q);
}
function ruinedDeck(k,g,name,x,z,width,tone){
 const s=new Section(),u=width/2;
 const cut=[[-u+1,-10],[-u,-5],[-u+1.1,6],[-u+5.2,9.6],[u-4,10],[u-.8,7],[u,2],[u,-9]];
 const deck=(y,shift)=>cut.map(([a,b])=>[x+a*(1-shift),y,z+b*(1-shift)]);
 const top=deck(0,0),bottom=deck(-2.5,.12);
 for(let i=0;i<cut.length;i++){
  const j=(i+1)%cut.length;
  s.face(i%3?0x303346:0x4b4653,[x,0,z],top[i],top[j]);
  s.face(i%2?0x242a3a:tone,bottom[i],top[i],top[j],bottom[j]);
 }
 // Tapered foundations connect the elevated deck to the dark bank below.
 for(const [side,depth] of [[-.46,-3.4],[.54,1.8]]){
  const f=x+side*u,j=z+depth;
  s.hull(0x222a39,[[f-2.9,-45,j-2],[f+3.1,-45,j-1.8],[f+3.2,-45,j+2],[f-3.2,-45,j+2.2]],
   [[f-3.9,-1.9,j-3.08],[f+3.6,-1.9,j-2.5],[f+3.26,-1.9,j+2.28],[f-3.2,-1.9,j+2.47]],false);
 }
 const scratch=[
  [[-11,-5],[-3,-4.0],[.7,-1.5],[5.5,-.9],[13,3.9]],
  [[-.7,-2.3],[-1.5,1.9],[-5,6.1],[-4.6,9.1]],
  [[-11.0,.7],[-7.6,2.2],[-7.0,4.3],[-4.6,5.7]],
  [[11.5,-7],[9.8,-3.6],[5.2,-.6]],
 ];
 for(const [pathIndex,path] of scratch.entries())for(let i=1;i<path.length;i++){
  const [[a,b],[c,d]]=[path[i-1],path[i]],scale=u/16;
  s.face(0x171e30,[x+a*scale,.022,z+b],[x+c*scale,.023,z+d],[x+c*scale+.26,.029,z+d+.26],[x+a*scale+.22,.025,z+b+.14]);
  if(pathIndex===0)s.face(0x78564e,[x+a*scale+.22,.025,z+b+.14],[x+c*scale+.26,.028,z+d+.26],[x+c*scale+.47,.029,z+d+.41],[x+a*scale+.34,.027,z+b+.19]);
 }
 // Broken concrete vanes are recessed below the actors' silhouette and
 // backed by the ships' dark water, never by an opaque backdrop.
 for(const [side,depth,h] of [[-7,-7,1.7],[9,-7.3,3.6],[13,-5,2.7],[-10,3.3,.87]]){
  const f=x+side*u/16,j=z+depth;
  const a=[f-2,0,j-1.2],b=[f+2,0,j-1.2],c=[f+1.3,0,j+1.2],d=[f-1.8,h,j-1.02];
  s.face(0x3e3d4b,a,b,d);s.face(0x4a4855,b,c,d);s.face(0x575560,c,a,d);
 }
 k.actor(g,name,0,0,0,s);
}
function stages(k,{group,course}){
 const make=(p,name)=>{const g=k.site(p);g.name=name;g.userData.dynamic=true;g.visible=false;return g;};
 const line=make(places.line,'Last stand below the mountain');
 ruinedDeck(k,line,'Broken field stones under the line',35,2,32,0x414057);
 const {figure:titan,arm:lineGuard}=titanRig(k,line,'Thanos descends',43,0,1,2.28);
 const captain=actor(k,line,'Captain America holds the line',26,0,1,colors.blue,1.48);
 const cap=new Section();
 for(const [shade,size,z] of [[0xaa3b42,1.73,1.15],[0xd5dbe7,1.39,1.17],[0xaa3b42,1.08,1.19],[0x315387,.71,1.21]])
  disc(cap,shade,-1.85,4.12,z,size,size,10);
 for(let i=0;i<10;i++){
  const a=i*TAU/10,b=(i+1)*TAU/10,r=i%2?.17:.4,s=i%2?.4:.17;
  cap.face(0xe8eefa,[-1.85,4.12,1.23],[-1.85+r*Math.sin(a),4.12+r*Math.cos(a),1.23],[-1.85+s*Math.sin(b),4.12+s*Math.cos(b),1.23]);
 }
 cap.face(0xc4cbd9,[-.46,6.86,.83],[0,7.18,.83],[.46,6.86,.83],[0,6.98,.85]);
 k.faces(captain,cap);
 const thor=actor(k,line,'Thor with Stormbreaker',34,0,6,0x425275,1.55,true);
 const thunder=new Section();
 carve(thunder,0xb98558,[[5.93,.88,.69,-.11],[6.59,1.07,.91,-.14],[7.13,.76,.66,-.12]],6);
 thunder.face(0x9e223b,[-1.52,5.53,-.94],[1.51,5.53,-.91],[1.28,1.09,-1.37],[-1.43,1.33,-1.39]);
 for(const x of [-.67,.67])for(const y of [4.29,5.1])disc(thunder,0xb2b9ce,x,y,1.03,.28,.28,6);
 k.faces(thor,thunder);
 const thorArm=thor.userData.limbs.find(j=>j.side===1),axe=new Section();
 axe.beam(0x805943,[0,-.64,0],[0,2.53,0],.15,.13);
 axe.hull(0xb0bac1,[[0,1.93,-.15],[.85,1.74,-.13],[1.31,2.52,-.08],[0,2.71,-.14]],
  [[0,1.93,.15],[.85,1.74,.13],[1.31,2.52,.08],[0,2.71,.14]]);
 k.faces(thorArm.grip,axe);

 const relay=make(places.relay,'Gauntlet relay across the landing');
 plinth(k,relay,0x29374b,-32,0,22);plinth(k,relay,0x29374b,32,0,22);
 const runners=[];
 for(const [i,[x,z,c,name]] of [[-29,16,colors.teal,'Valkyrie'],[28,10,colors.red,'Wanda'],[-28,-8,colors.blue,'Captain Marvel'],[30,-14,colors.ink,'Shuri']].entries()){
  const silhouette=actor(k,relay,name,runnerMarks[i][0],0,runnerMarks[i][1],c,1.55,true);silhouette.rotation.y=-Math.sign(x)*.7;runners.push(silhouette);
  const traits=new Section();
  if(name==='Valkyrie'){
   polygon(traits,0xb1bacb,[-1.48,5.37,.91],[-.42,5.38,.94],[0,4.35,1.06],[.47,5.38,.94],[1.48,5.38,.91],[.64,4.41,1.03],[0,3.96,1.05],[-.78,4.48,1.02]);
   carve(traits,0x2a2034,[[5.98,.93,.42,-.20],[6.68,1.05,.86,-.07],[7.21,.76,.68,-.06]],5);
   traits.beam(colors.white,[-2.6,3.2,-.02],[-3.1,7.66,1.26],.36,.31);
   traits.hull(0x4f5479,[[-1.7,2,-1.1],[1.4,2,-1.1],[.1,5.8,-.7]],
    [[-1.7,2,-1.3],[1.4,2,-1.3],[.1,5.8,-.9]]);
  }else if(name==='Wanda'){
   polygon(traits,0xff5367,[-1.09,6.92,.99],[-.65,7.76,1],[0,7.31,1.25],[.67,7.76,1],[1.11,6.92,1],[.52,7.16,1.19],[0,7.0,1.21],[-.52,7.16,1.19]);
   carve(traits,0x683847,[[5.13,1.23,.50,-.28],[6.37,1.09,.65,-.28],[7.18,.85,.62,-.15]],5);
   polygon(traits,0xba5667,[-1.44,5.43,.96],[0,5.03,1.03],[1.44,5.43,.96],[.73,4.27,1.02],[0,4.07,1.03],[-.73,4.27,1.02]);
   traits.hull(0x7f253f,[[-1.73,1,-1.05],[1.7,1,-1.05],[0,5.68,-.8]],
    [[-1.73,1,-1.2],[1.7,1,-1.2],[0,5.68,-.95]]);
   traits.drum('#ffa1b3',-2.2,4.6,1.1,.81,.81,.13,6);
  }else if(name==='Captain Marvel'){
   const star=Array.from({length:8},(_,j)=>[(j%2?.26:.81)*Math.sin(j*TAU/8),4.66+(j%2?.26:.79)*Math.cos(j*TAU/8),1.01]);
   for(let j=0;j<8;j++)traits.face(j%2?0xfdd988:0xffe8bd,[0,4.66,1.035],star[j],star[(j+1)%8]);
   polygon(traits,0xb94f50,[-1.65,5.43,.90],[-.34,5.28,.92],[0,5.07,1.00],[.34,5.28,.92],[1.65,5.43,.90],[1.24,5.68,.95],[-1.24,5.68,.95]);
   polygon(traits,0xb94f50,[-1.2,3.38,.88],[1.2,3.38,.88],[1.24,3.69,.91],[0,3.58,.94],[-1.24,3.69,.91]);
   carve(traits,[0xc79155,0xdfaf6c,0xe8c27b],[[5.53,.58,.52,-.41],[6.43,1.1,.66,-.2],[7.0,1.04,.78,-.1],[7.23,.77,.69,.19]],5);
  }else{
   carve(traits,0x291f32,[[6.44,.93,.78,.05],[6.88,1.01,.78,.06],[7.49,.56,.54,.07]],5);
   for(const sign of [-1,1]){
    traits.face(0xccbdd5,[sign*.21,5.21,.955],[sign*1.51,5.57,.95],[sign*.87,4.54,1.0]);
    traits.face(0xede6ed,[sign*.12,6.24,.96],[sign*.70,6.45,.866],[sign*.49,6.27,.949]);
    const wrist=silhouette.userData.limbs.find(j=>j.side===sign).fore,cuff=new Section();
    cuff.hull(0x66618f,[[-.36,-.72,.49],[.36,-.72,.49],[.36,-.72,.9],[-.36,-.72,.9]],
     [[-.43,-1.04,.39],[.43,-1.04,.39],[.43,-1.04,1.01],[-.43,-1.04,1.01]]);
    cuff.face('#86e6fc',[-.19,-.74,.925],[.19,-.74,.925],[.12,-1.02,1.03],[-.12,-1.02,1.03]);k.faces(wrist,cuff);
   }
  }
  k.faces(silhouette,traits);

 }
 const {glove:gauntlet}=armoredGauntlet(k,relay,'The stones change hands',-28,8,14,1.9);

 const hammer=make(places.hammer,'Steve catches Mjolnir');
 plinth(k,hammer,0x38475a,33,0,25);
 const steveMount=k.node(hammer,32,0,1);
 const steve=hero(k,steveMount,'catch',1.33);
 const {hinge:steveArm,grip:steveGrip}=steve.userData.actingArm;
 const iron=new Section();
 iron.hull(0xa8b7cc,[[-2.25,3.35,-.76],[2.25,3.35,-.76],[2.25,3.35,.76],[-2.25,3.35,.76]],
  [[-1.99,5.02,-.67],[1.99,5.02,-.67],[1.99,5.02,.67],[-1.99,5.02,.67]]);
 for(const d of [-1,1]){
  iron.block(0xd6e7ef,d*2.09,4.19,0,.31,1.53,1.47);
  iron.beam(colors.ice,[d*1.78,3.70,.786],[d*.87,4.63,.77],.125,.085);
 }
 iron.block(0x674246,0,1.23,0,.72,4.25,.64);
 for(let i=0;i<7;i++){
  const y=-.59+i*.53;
  iron.face(0xc48960,[-.36,y,.33],[.36,y+.14,.33],[.36,y+.28,.33],[-.36,y+.14,.33]);
 }
 iron.beam(0x63444e,[0,-.90,0],[.90,-1.42,.32],.21,.11);
 iron.beam(0x63444e,[.90,-1.42,.32],[.28,-1.78,.26],.21,.11);
 const club=k.actor(hammer,'Mjolnir comes to Steve',44,13,0,iron);
 const surgeShape=new Section();
 // Scale the bolt about its contact on the hammer, never about the hand.
 const bolt=[[0,0,0],[.94,1.9,.12],[.23,2.24,.37],[2.1,4.16,.14],[1.4,5.1,.19],
  [3.74,7.2,.24],[1,10.5,.41],[2.9,15.5,.35],[1.6,20.7,.47],[4.5,26,.38]];
 function fork(path,width,tint){
  const edge=([x,y,z],d)=>[x+width*d,y,z];
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i];
   surgeShape.face(tint,edge(a,-1),edge(a,1),edge(b,1),edge(b,-1));
  }
 }
 fork(bolt,.19,'#83eaff');
 fork(bolt.map(([x,y,z])=>[x,y,z+.032]),.075,'#ffffff');
 fork([bolt[2],[-1.9,3.1,.35],[-1.3,3.45,.24],[-5.6,5,.35]],.085,'#a1ebff');
 fork([bolt[3],[4.1,3.8,.2],[3.5,3.36,.18],[6.2,2.2,.26]],.09,'#bffaff');
 const surge=k.actor(club,'Lightning answers Mjolnir',0,4.93,0,surgeShape);

 const field=make(places.field,'The team holds the field');
 ruinedDeck(k,field,'Broken battlefield approach',38,0,42,0x3f4758);
 const rear=new Section();
 rear.hull(0x3b354d,[[14,-36,-16],[78,-36,-16],[78,-36,-8],[14,-36,-8]],
  [[20,0,-19],[75,0,-19],[74,0,-8],[18,0,-8]],false);
 k.faces(field,rear);
 const hulk=actor(k,field,'Hulk holds the line',32,0,4,0x74a263,1.82,true);
 hulk.scale.x*=1.16;
 const smash=new Section();
 smash.face(0x574365,[-1.2,3.05,.85],[1.2,3.05,.85],[1.31,3.52,.91],[-1.31,3.52,.91]);
 smash.face(0x303b33,[-.86,6.62,.69],[.86,6.62,.69],[.72,7.03,.58],[-.69,7.12,.58]);
 smash.face(0x60783f,[-.79,6.48,.86],[.80,6.48,.86],[.61,6.25,.925],[-.61,6.25,.925]);
 for(const d of [-1,1]){
  smash.face(0x9ab66b,[d*.08,5.27,.93],[d*1.51,5.46,.93],[d*.85,4.63,.87],[0,4.52,.93]);
  const fist=new Section();
  fist.hull(0x79a863,[[-.41,-.43,-.32],[.41,-.43,-.32],[.41,-.43,.39],[-.41,-.43,.39]],
   [[-.47,.24,-.40],[.47,.24,-.40],[.47,.24,.41],[-.47,.24,.41]]);
  k.faces(hulk.userData.limbs.find(j=>j.side===d).grip,fist);
 }
 k.faces(hulk,smash);
 const rhodey=actor(k,field,'Rhodey · War Machine covers Hulk',24,0,-4,0x525d70,1.48);
 const rhodeyArmor=new Section();
 rhodeyArmor.face(0xadb2ba,[-.69,6.61,.89],[.67,6.61,.89],[.57,5.90,.92],[-.53,5.90,.92]);
 rhodeyArmor.face('#e99a92',[-.57,6.45,.925],[.57,6.45,.925],[.48,6.34,.95],[-.48,6.34,.95]);
 rhodeyArmor.face(0xa3afbd,[-1.53,5.25,.93],[1.53,5.25,.93],[.88,4.27,.94],[-.88,4.27,.94]);
 rhodeyArmor.face('#e8ebed',[0,5.04,.96],[.24,4.74,.98],[0,4.46,.98],[-.24,4.74,.98]);
 // Receiver, strut and barrel share a visible mount through the rear shoulder.
 rhodeyArmor.beam(0x293146,[-1.04,4.92,-.67],[-1.36,5.95,-.75],.56);
 rhodeyArmor.beam(0x424954,[-1.36,5.95,-.80],[-1.52,6.12,.86],.53);
 rhodeyArmor.beam(0x9da5af,[-1.50,6.10,.61],[-1.61,6.14,1.39],.34);
 k.faces(rhodey,rhodeyArmor);
 const giant=actor(k,field,'Ant-Man braces the rear line',48,0,-15,0xa23451,2.55,true);
 const suit=new Section();
 suit.face(0x899cac,[-.87,6.73,.879],[.87,6.73,.879],[.60,5.90,.98],[-.60,5.90,.98]);
 suit.face(0x36334e,[-.69,6.60,.915],[.70,6.60,.915],[.51,6.24,1.013],[-.51,6.24,1.013]);
 suit.face('#eba490',[-.56,6.50,.959],[-.12,6.44,1.017],[-.19,6.35,1.022],[-.52,6.38,.975]);
 suit.face('#eba490',[.56,6.50,.959],[.12,6.44,1.017],[.19,6.35,1.022],[.52,6.38,.975]);
 suit.face(0x343648,[-1.40,5.21,.93],[1.42,5.21,.93],[.82,3.67,.91],[-.83,3.67,.91]);
 k.faces(giant,suit);
 const foe=actor(k,field,'Thanos held back',47.5,0,2,colors.purple,1.84);

 const snap=make(places.tony,'Tony’s last snap');
 ruinedDeck(k,snap,'Ruined command deck with fractured copper seams',34,2,34,0x48424e);
 const tonyMount=k.node(snap,...landing.toArray(),'Tony’s approach');
 const tony=hero(k,tonyMount,'snap',1.42);
 tonyMount.rotation.order='YXZ';
 const armor=[];
 tony.traverse(o=>{
  const colours=o.geometry?.attributes?.color;
  if(colours)armor.push({colours,original:colours.array.slice()});
 });
 let lastWear=-1;
 const {hinge:tonyArm,grip:tonyGrip}=tony.userData.actingArm;
 const inlay=new Section();
 const hand=armoredGauntlet(k,tonyGrip,'Tony’s six Stones',.06,.43,.68,1.08,inlay),fist=hand.glove;
 const stones=k.actor(snap,'Six Stones between the armours',...landing.toArray(),inlay);
 const facets=stones.children[0];
 facets.material=facets.material.clone();
 const thrust=new Section();
 for(const d of [-1,1]){
  const x=d*2.6,z=d*1.25+.33;
  thrust.drum('#a5f5ff',x,-3.9,z,.02,.69,4,7);
  thrust.drum('#ffffff',x,-1.9,z,.35,.75,2,7);
 }
 const jets=k.actor(tony,'Tony’s boot jets',0,0,0,thrust);
 const pulse={value:0};
 const impulse=new Mesh(new PlaneGeometry(5.4,5.4),new ShaderMaterial({
  uniforms:{pulse},transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,
  vertexShader:`varying vec2 sparkUV; void main(){sparkUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 sparkUV;uniform float pulse;
   void main(){
    vec2 d=(sparkUV-.5)*2.;float angle=atan(d.y,d.x);
    float rim=1.-smoothstep(.011,.072,abs(length(d)-.75));
    float breaks=.36+.64*pow(.5+.5*sin(angle*8.+.4),8.);
    float crack=(1.-smoothstep(.02,.071,length(d)))*2.3;
    gl_FragColor=vec4(1.,.72,.4,pulse*(rim*breaks*.77+crack));
   }`
 }));
 impulse.name='Arc of Tony’s snap';impulse.userData.opticalOnly=true;impulse.raycast=()=>{};
 tonyGrip.add(impulse);
 const {figure:vanishing,arm:guard,grip:titanGrip}=titanRig(k,snap,'Thanos after Tony’s snap',45,0,-1,2.3);
 const disintegrate={value:0};
 vanishing.traverse(o=>{
  if(!o.isMesh)return;
  o.material=o.material.clone();
  o.material.onBeforeCompile=sh=>{
   sh.uniforms.disintegrate=disintegrate;
   sh.vertexShader='varying vec3 dustPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dustPos=position;');
   sh.fragmentShader='uniform float disintegrate;varying vec3 dustPos;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 cell=floor(dustPos*6.);
    float grain=fract(sin(dot(cell,vec3(17.7,67.2,43.4)))*43158.55);
    float gate=grain*.43+.56*(1.-clamp(dustPos.y/8.7,0.,1.));
    if(disintegrate>gate)discard;
    outgoingLight=mix(outgoingLight,vec3(.31,.27,.3),disintegrate*.76);
    #include <opaque_fragment>`);
  };
 });
 const {glove:gauntletShell}=armoredGauntlet(k,titanGrip,'Thanos retains the gauntlet',0,.84,.23,1,null);
 // Keep Tony's red armour distinct from the heavy glove across the gap.
 const plates=[];
 fist.traverse(o=>{
  if(!o.isMesh)return;
  o.material=o.material.clone();plates.push(o.material);
 });
 function reach(p){
  const withdraw=ramp(p,1.81,1.817),ready=1-withdraw;
  const extend=ramp(p,1.797,1.805),take=ramp(p,1.805,1.81);
  if(p<1.817){
   const {pos,pitch,turn,roll,brake}=approach(course,p);
   tonyMount.position.copy(pos);
   tonyMount.rotation.set(pitch,turn,roll);
   tony.rotation.y=.38*withdraw;
   tonyMount.rotation.y=(turn+TAU)*ready;
   tony.userData.helmet.rotation.x=-.83*pitch+.33*brake*ready;
   tonyArm.rotation.set((-1.32+2.3*brake-.36*extend)*ready+.48*withdraw,
    -.19-.23*extend*ready,-.37*withdraw);
   fist.rotation.y=-1.12*extend*ready;
   jets.scale.y=(1-brake)*(1+.8*ramp(p,1.721,1.75));
  }else{
   tonyMount.position.copy(landing);tonyMount.rotation.set(0,0,0);
   tony.userData.helmet.rotation.x=0;
  }
  jets.visible=p<1.798;
  for(const plate of plates)plate.color.setRGB(1,1-.88*ready,1-.72*ready);

  const hold=ramp(p,1.766,1.798)*ready;
  guard.rotation.set(-2.1*hold,.28*hold,-.32*hold);
  titanGrip.quaternion.copy(guard.quaternion).invert();
  gauntletShell.visible=p<1.817;
  gauntletShell.scale.setScalar(ready);
  gauntletShell.position.y=.84*ready;
  // One set of six stones. Only the inlay crosses the touching wrists.
  const target=fist.getWorldQuaternion(new Quaternion());
  stones.position.copy(inStage(fist,snap));
  stones.quaternion.copy(target);
  stones.scale.setScalar(tony.scale.x*fist.scale.x);
  if(take<1){
   stones.position.lerp(inStage(gauntletShell,snap),1-take);
   stones.quaternion.slerp(gauntletShell.getWorldQuaternion(target),1-take);
   stones.scale.lerp(vanishing.scale,1-take);
  }
  stones.quaternion.premultiply(snap.getWorldQuaternion(target).invert());
  facets.material.color.setScalar(1+ready*(4+9*Math.sin(Math.PI*take)));
 }
 const vertices=new Section();
 for(let j=0;j<25;j++){const a=j*2.39,r=j%7*.57; vertices.face(j%2?0x98919a:0x665f76,
  [Math.cos(a)*r,j%8*1.48,Math.sin(a)*r],[Math.cos(a)*r+.36,j%8*1.48+.16,Math.sin(a)*r],[Math.cos(a)*r,j%8*1.48+.53,Math.sin(a)*r+.27]);}

 const ash=k.actor(snap,'Thanos breaks into ash',45,2,-1,vertices);

 const memorial=make(funeralAt,'Tony’s lakeside farewell');
 const floatRaft=funeralRaft(k,memorial);
 const tree=make(places.tree,'Loki’s branching road');
 const threshold=make(2.0,'The unfamiliar branch threshold');
 const veilUniform={wake:{value:0},flow:{value:0},destination:{value:0}};
 const veil=new Mesh(new PlaneGeometry(35,31),new ShaderMaterial({
  uniforms:veilUniform,transparent:true,depthWrite:false,side:DoubleSide,
  vertexShader:`varying vec2 windowUV; void main(){windowUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 windowUV;uniform float wake,flow,destination;
   void main(){
    vec2 uv=windowUV;
    float ring=length((uv-vec2(.5,.22))*vec2(1.63,1.04));
    float arch=1.-smoothstep(.75,.88,ring);
    float loom=sin(uv.x*22.+sin(uv.y*16.+flow)*1.91+flow*2.1);
    float waves=.42+.45*smoothstep(-.2,.82,loom);
    float side=smoothstep(.34,.51,abs(uv.x-.5));
    // A destination glimpsed through glass, not a second obstacle. The split
    // warm Earth in this window anticipates the same landmark beyond the seam.
    vec2 w=(uv-vec2(.53,.57))*vec2(1.15,1.);
    float fault=.040*sin(w.y*25.)+.022*sin(w.y*51.)+.020;
    float sideOfFault=w.x-fault;
    vec2 shard=w-vec2(sideOfFault<0.?-.026:.026,0.);
    float planet=1.-smoothstep(.198,.213,length(shard));
    float crack=(1.-smoothstep(.006,.021,abs(sideOfFault)))*planet;
    float lit=.23+.77*max(0.,1.-length(shard+vec2(.09,-.09))*3.8);
    vec3 jade=mix(vec3(.04,.18,.35),vec3(.6,.97,.82),waves);
    float land=smoothstep(.24,.39,sin(shard.x*31.+shard.y*14.)+.56*cos(shard.y*38.-shard.x*7.)+.47*cos(shard.x*43.));
    vec3 farSide=mix(vec3(.16,.32,.56),vec3(.37,.60,.42),land)*lit;
    farSide=mix(farSide,vec3(1.,.73,.43),crack);
    vec3 colour=mix(jade,mix(vec3(.23,.10,.23),farSide,planet),destination*.93);
    float alpha=wake*arch*(.25+.22*waves+side*.2+destination*(.17+.23*planet))*smoothstep(0.,.09,uv.y);
    gl_FragColor=vec4(colour,alpha);
   }`
 }));
 veil.name='Loki’s visible timeline membrane';veil.position.set(0,15.5,0);veil.userData.opticalOnly=true;veil.raycast=()=>{};
 threshold.add(veil);

 const trunk=k.node(tree,0,0,-16,'Yggdrasil timeline frame');
 const jade='#73f5c8',mint='#bbffe9';
 // The twin roots leave the road as clear as a real gateway; artery
 // branches braid over the roof, never obstruct the racing surface.
 for(const side of [-1,1]){
  const stem=[new Vector3(side*29,-15,12),new Vector3(side*24,5,7),new Vector3(side*32,16,2),new Vector3(side*26,29,-8),new Vector3(side*15,39,-15),new Vector3(0,45,-19)];
  k.rail(trunk,'#529c82',stem,1.74,undefined,4);
  for(let j=0;j<3;j++){
   const start=stem[j+2],end=start.clone().add(new Vector3(side*(24-j*2),13+j*3,-14-j*2));
   k.rail(trunk,j%2?mint:jade,[start,start.clone().lerp(end,.52).add(new Vector3(0,4,-4)),end],.81,undefined,3);
  }
 }
 const loki=actor(k,tree,'Loki tending the branches',-28,34,-18,colors.teal,1.95);
 for(const side of [-1,1]){
  const crest=[[.48,6.58,.67],[.76,7.28,.55],[1.18,7.83,.34],[1.38,8.43,.16],[1.28,8.86,.09]]
   .map(([x,y,z])=>new Vector3(side*x,y,z));
  k.rail(loki,'#d9af67',crest,.16,undefined,4);
 }
 const keep=stageKeeper(k,loki);
 const inStage=(obj,stage)=>stage.worldToLocal(obj.getWorldPosition(new Vector3()));
 return (t,p)=>{
  const on=(g,a,b)=>g.visible=p>=a&&p<b;
  on(line,1.333,1.395);on(relay,1.413,1.491);on(hammer,1.547,1.608);
  on(field,1.573,1.708);on(snap,1.67,1.893);on(memorial,1.88,1.921);on(tree,1.91,2.044);
  if(memorial.visible)floatRaft(t,p);
  on(threshold,1.973,2.043);keep(p);
  veilUniform.wake.value=ramp(p,1.973,1.995)*(1-ramp(p,2.0,2.027));
  veilUniform.flow.value=t?Math.min(2.044,p)*151:0;
  veilUniform.destination.value=ramp(p,1.980,1.994)*(1-ramp(p,2.0,2.010));
  if(line.visible){
   const descent=ramp(p,1.346,1.363),brace=ramp(p,1.351,1.373);
   titan.position.y=7*(1-descent);titan.rotation.y=-.32-.36*descent;
   lineGuard.rotation.x=-1.05*brace;captain.rotation.set(.12*brace,-.15+.53*brace,-.08*brace);
   thor.rotation.y=.23+.45*brace;thorArm.arm.rotation.x=-.7*brace;
  }
  if(relay.visible){
   const {i,u,move}=relayTime(p),grips=[];
   for(const [j,runner] of runners.entries()){
    const receiving=j===i+1,throwing=j===i;
    const gather=receiving?ramp(u,.36,.94):throwing?1-ramp(u,.04,.47):0;
    const load=j===i+1?ramp(u,.76,1):throwing?1-ramp(u,.18,.54):0;
    const side=Math.sign(runnerMarks[j][0]);
    runner.position.x=runnerMarks[j][0]-side*1.05*load;
    runner.rotation.z=side*.17*gather;
    runner.rotation.y=-side*(.44+.19*gather);
    for(const joint of runner.userData.limbs){
     const lead=side===joint.side?1:.56;
     joint.arm.rotation.set(-.26-.98*lead*gather,0,-joint.side*(.23+.37*lead*gather));
     joint.fore.rotation.x=-.36-.87*lead*gather;
     joint.leg.rotation.x=-joint.side*side*.31*load;
     if(lead===1)grips[j]=joint.grip;
    }
   }
   gauntlet.position.copy(inStage(grips[i],relay)).lerp(inStage(grips[i+1],relay),move);
   gauntlet.position.y+=5.8*Math.sin(Math.PI*u);
   gauntlet.rotation.set(.7+.55*Math.sin(u*TAU),.18+Math.sin(u*Math.PI)*1.32,-.21*Math.cos((i+u)*Math.PI));
   gauntlet.scale.setScalar(1.85+.25*Math.sin(Math.PI*u));
  }
  if(hammer.visible){
   const incoming=ramp(p,1.552,1.576),catching=ramp(p,1.559,1.575),lift=ramp(p,1.579,1.590);
   const recoil=ramp(p,1.575,1.579)*(1-ramp(p,1.579,1.584)),lower=ramp(p,1.595,1.607);
   steve.rotation.y=-.06+.26*catching-.21*lift;
   steve.userData.helmet.rotation.set(-.38+.6*catching-.54*lift+.47*lower,.58-.32*catching-.38*lower,.08*recoil);
   steveArm.rotation.set(-.12-.98*catching-1.45*lift+.52*recoil+.45*lower,.05,.29+.17*lift);
   club.position.set(57,28,14).lerp(inStage(steveGrip,hammer),incoming);
   club.rotation.set(.30*(1-incoming)-.19*lift,.3,(1-incoming)*TAU-.31+.26*lift-.4*recoil);
   const charge=ramp(p,1.586,1.591)*(1-ramp(p,1.593,1.600));
   surge.visible=charge>.01;
   surge.scale.set(charge*(1+.14*Math.sin(charge*15)),charge,charge);
  }
  if(field.visible){
   // Hulk moves from cover, plants both feet, then checks Thanos short of
   // contact. Thanos yields away into depth, never crossing Hulk's stance.
   const enter=eased(ramp(p,1.597,1.625)),
    brace=eased(ramp(p,1.627,1.642)),
    impact=ramp(p,1.642,1.649)*(1-ramp(p,1.650,1.662)),
    yieldBack=eased(ramp(p,1.645,1.670)),
    resume=eased(ramp(p,1.670,1.690)),
    stride=Math.sin(enter*Math.PI);
   hulk.position.set(28+5*enter+1.2*impact,.29*stride,4.8-.9*enter);
   hulk.rotation.set(-.08-.13*brace,.48+.22*brace-.13*resume,-.12*stride-.10*impact);
   for(const {arm,fore,leg,side} of hulk.userData.limbs){
    const hit=side<0?1:.65;
    arm.rotation.set(-.20-.79*brace-.39*impact*hit,.13*side,-side*(.21+.15*brace));
    fore.rotation.x=-.24-.73*brace+.63*impact*hit;
    leg.rotation.x=side*.48*stride-.14*brace;
   }
   rhodey.position.set(23.1+1.2*enter,0,-5.6);
   rhodey.rotation.set(-.07*brace,.26+.31*brace,.09*impact);
   giant.position.set(69.2-.4*impact,0,-14.3+.68*enter);
   giant.rotation.set(.11-.13*impact,-.43-.24*brace,.06+.09*impact);
   for(const {arm,fore,side} of giant.userData.limbs){
    arm.rotation.set(-.19-.54*brace,.14*side,-side*(.32+.22*brace));
    fore.rotation.x=-.43-.38*impact;
   }
   foe.rotation.set(.21*yieldBack,-.63+.33*yieldBack,-.18*yieldBack);
   foe.position.set(47.5+2.7*yieldBack,0,2.3-2.7*yieldBack);
  }
  if(snap.visible){
   const u=ramp(p,1.847,1.866);
   const press=ramp(p,1.837,1.847),release=ramp(p,1.847,1.851),tension=press*(1-release);
   const resolve=eased(ramp(p,1.817,1.839)),after=eased(ramp(p,1.853,1.879));
   tony.rotation.y=.38*(1-resolve)-.16*resolve+.08*after;
   tony.rotation.z=.042*resolve-.96*after;
   tony.rotation.x=.18*after;
   tony.position.set(-3.1*after,0,1.35*after);
   if(lastWear!==after){
    lastWear=after;
    for(const {colours,original} of armor){
     for(let i=0;i<original.length;i+=3){
      const gray=(original[i]*.30+original[i+1]*.50+original[i+2]*.20)*.78+.07;
      for(let j=0;j<3;j++)colours.array[i+j]=original[i+j]+(gray-original[i+j])*after;
     }
     colours.needsUpdate=true;
    }
   }
   tonyArm.rotation.set(.48-.69*resolve+.23*after,-.19*(1-resolve),-.37*(1-resolve)+.19*after);
   fist.rotation.set(-.31*press,.18*release,-.14*press);
   const arc=ramp(p,1.847,1.858);
   impulse.visible=p>=1.847&&p<1.858;
   pulse.value=(1-.87*arc);
   impulse.scale.setScalar(.54+1.04*arc);
   for(const [i,joint] of hand.fingers.entries()){
    joint.rotation.x=[.2,.32,.24,.55][i]*press+[.26,1.27,.32,.2][i]*tension;
    joint.rotation.z=(i-.9)*.105*(1-press)+.23*tension*(i===1?1:0);
   }
   hand.grip.rotation.set(.24*tension,-.43*tension,-1.37*tension+.17*release);
   hand.grip.position.set(-.66,.22,.04);
   if(tension){
    const middle=hand.fingers[1],contact=hand.fingerPad.position.clone().applyEuler(middle.rotation).add(middle.position);
    const offset=hand.thumbPad.position.clone().applyEuler(hand.grip.rotation);
    hand.grip.position.lerp(contact.sub(offset),tension);
   }
   if(impulse.visible){
    const contact=inStage(hand.fingerPad,tonyGrip);
    impulse.position.copy(contact).add(new Vector3(0,0,.29));
   }
   disintegrate.value=eased(ramp(p,1.847,1.863));
   vanishing.visible=p<1.863;
   vanishing.rotation.set(.19*u,-.22-.30*u,-.31*u);
   vanishing.position.y=-2*u;
   vanishing.scale.setScalar(2.3);
   reach(p);
   ash.visible=p>=1.847;ash.scale.setScalar(.5+1.82*u);
   ash.position.set(45+u*10,2+u*6,-1-u*5);
   ash.visible=ash.visible&&p<1.881;
   ash.rotation.y=1.14*u;
  }
 };
}

export function endgameScene(k,context){
 const run=stages(k,context),{sky,scene}=context,treeSky=timelineSky(context);
 const cold=new Color(0x291b38),red=new Color(0xeb7258), jade=new Color(0x3ca89b), ivory=new Color(0xffedce);
 return (t,p)=>{
  run(t,p);treeSky(p);
  if(!sky||p<1.329||p>=2.044)return;
  const battle=ramp(p,1.329,1.39)*(1-ramp(p,1.891,1.931)),branch=ramp(p,1.898,1.96),
   flash=.26*ramp(p,1.842,1.85)*(1-ramp(p,1.852,1.877));
  sky.topColor.value.lerp(cold,battle*.76).lerp(jade,branch*.53);
  sky.midColor.value.lerp(red,battle*.55).lerp(jade,branch*.75).lerp(ivory,flash);
  sky.haze.value.lerp(cold,battle*.5).lerp(jade,branch*.55);
  const lens=ramp(p,1.982,2)*(1-ramp(p,2,2.031));
  sky.topColor.value.lerp(jade,lens*.3);sky.midColor.value.lerp(ivory,lens*.11);
  if(scene?.fog){scene.fog.color.copy(sky.haze.value);scene.fog.density+=battle*.00045;}
 };
}
