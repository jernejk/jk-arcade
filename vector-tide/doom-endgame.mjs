import {enemyWave} from './doom-enemy-wave.mjs';
import {restoration,snapFingers} from './doom-restoration.mjs';
import {lineGuards} from './doom-vanguard.mjs';
// The battle is a sequence of practical, original low-poly tableaux. These
// don't add track forks or a second simulation; each has its own literal staging.
import {Color,Euler,Quaternion,Vector3,AdditiveBlending,DoubleSide,Mesh,PlaneGeometry,ShaderMaterial} from './three.mjs';
import {Section as Plain,TAU,coats} from './city-geometry.mjs';
import {ramp,glide} from './route-doom.mjs';
// What the cast of the battle wears, by paint: gold and steel armour, lacquered
// plates and shields, suits and capes, leather and skin.
const Section=Plain.dressed(coats({
 gold:[0xc59556,0xd9a96d,0xffc475,0xffd780,0xd6a04d,0xf4bb61,0xe4ae55,0xfdd988,0xffe8bd,0xe9a14b,0xffbd62,0xda8a44,0xd09b69],
 bronze:[0x956840,0x803928,0x884527,0xc48960,0x9a5127,0x6f3425,0x7c3927,0x603648],brass:[0xbf7c46],
 lacquer:[0xbe3035,0x97262e,0xb63034,0x582338,0xaa3b42,0x315387,0xc24249,0xa23451,0x9f3041,0x456fbd,0x304883,0xc54b4a,0xb94f50,0xff5367],
 steel:[0xd5dbe7,0xa8b7cc,0xd6e7ef,0x506181,0x5e7092,0xb0bac1,0xb2b9ce,0x8299b8,0xb1bacb,0xadb2ba,0xa3afbd,0x9da5af,0x899cac,0x8c98ad,0x9cb1c2,0xc5c8d2,0xc8dae4,0x9faec6,0x838eaa,0xccbdd5,0xbacabf],
 iron:[0x525d70,0x293146,0x424954,0x282032,0x34233f,0x473045,0x221a32,0x211f38],
 cloth:[0x25263a,0x3c3b52,0x231d32,0x292539,0x343648,0x36334e,0x66618f,0x425275,0x3965a4,0x395793,0x806e9c,0x574365,
  0x2a2034,0x683847,0x883345,0x291f32,0xc79155,0xdfaf6c,0xe8c27b,0xb98558,0xc9945b,0x724238],
 leather:[0x332c42,0x572b27,0x805943,0x754333,0x674246,0x892a4c,0xb12f50,0xba5667,0x39765c,0x373046],
 skin:[0xaa6c96,0x754666,0xa45d8c,0x90517c,0x583349,0xe1bdc8,0xc187ad,0x4f2e42,0x764762,0xe4a782,
  0x80b568,0x9ab66b,0x648f4a,0x628646,0x79a863,0x60783f,0x709d58,0xae7c67,0xe4b39c,0xe6bf9d,0x9e6e55,0xde966d]}));
import {distantBattle} from './doom-distant-battle.mjs';
import {battlefield,secondAt} from './war.mjs';
import {stills} from './war-scenes.mjs';
import {askew,gates} from './war-scenes.mjs';
import {cape,grass} from './finale-wind.mjs';
import {plot,stands} from './finale-ground.mjs';
import {jolt,scars,shocks} from './finale-blows.mjs';
import {holdTheLine,lineShot} from './finale-line.mjs';
import {marks as runnerMarks,passOn,relayShot} from './finale-relay.mjs';
import {gloom,stormShot,struck,theStorm} from './finale-storm.mjs';
import {fieldShot,holdTheField} from './finale-field.mjs';
import {held,hush,sheen,theWave,warmth} from './finale-wave.mjs';
import {lastOnTheField} from './finale-titan.mjs';
import {approach,heading,lag,landing,theFlight} from './finale-flight.mjs';
import {breath,gathering,theChoice} from './finale-choice.mjs';
import {gateway,pace,spireAir,spires,steps} from './finale-gates.mjs';
import {answers} from './finale-harbours.mjs';
import {theBell} from './finale-bell.mjs';
import {clockwork} from './war-field.mjs';
import {corona} from './breach.mjs';
import {spot} from './spots.mjs';
import {funeralAt,funeralRaft,farewellShot} from './doom-funeral.mjs';
import {hero,carve,disc} from './doom-cast-forms.mjs';
import {keeperRise,stageKeeper,timelineSky,livingBoughs,newBranch} from './doom-loki-tree.mjs';
import {lineLight,stormLight,relayLight,fieldPower,flightPower} from './doom-power.mjs';

export const endgameChapters=[
 [1.329,1.359,'The line holds','Thanos comes down from the summit.', 'The battle · One line against Thanos'],
 [1.408,1.459,'Pass the gauntlet','Left, right, then left. The team clears a way together.', 'The gauntlet relay · Follow the gold'],
 [1.503,1.583,'Worthier than he knew','Steve catches Mjolnir and calls lightning.', 'Steve Rogers · Mjolnir answers'],
 [1.60,1.648,'Hold the field','The team keeps Thanos pinned long enough for Tony to reach him.', 'No retreat · Give Tony a moment'],
 [1.78,1.852,'I am Iron Man','He takes the Stones, turns to Thanos, and snaps.', 'Tony’s choice · One last snap'],
 [1.886,funeralAt,'A quiet farewell','Proof That Tony Stark Has a Heart.', 'Proof That Tony Stark Has a Heart'],
 [1.924,1.943,'The tree of time','A door opens between timelines. Loki keeps the branches alive.', 'Loki · There is more than one future'],
];
// The sound of the glove lasts .63 s until a hand closes on it: it begins that much before the picture of each catch, at
// the 38 m/s of the relay. Whoever holds S or W sees the glove fly slower or quicker, and hears it so.
// The arc jumps into the axe .74 s after its sparks begin, and the axe comes down on the shield. In the field one giant runs
// into the other, the stone strikes twice, and then the red one hits the ship: the blows are those of finale-blows.mjs.
const cues=[[1.351,'rally'],[1.35758,'axe'],[1.36905,'guard'],[1.4426,'pass'],[1.4606,'pass'],[1.4786,'pass'],[1.5141,'ram'],[1.5207,'spin'],[1.576,'mjolnir'],
 [1.62406,'blow'],[1.63479,'strike'],[1.64524,'strike'],[1.66141,'crush'],[1.84148,'gems'],[1.847,'ironsnap'],[1.945,'roots']];
export const endgameCues=(from,to)=>cues.filter(([at])=>from<at&&at<=to).map(([,key])=>key);
export const endgamePace=(key,pilot)=>key==='pass'&&pilot.ride?pilot.ride.speed/38:1;
export function endgameBeat(p){
 return p>=1.9?'branches':p>=1.846?'sacrifice':p>=1.775?'laststand':'battle';
}
const places={line:1.359,relay:1.459,hammer:1.583,field:1.648,tony:1.852,tree:1.947};
const up=new Vector3(0,1,0),dawn=new Color(0xfff1d8);
function trackingShot(course,p){
 const {base,yaw,pos,pitch,turn,roll}=approach(course,p);
 const arc=ramp(p,1.735,1.787),land=ramp(p,1.781,1.798),close=ramp(p,1.796,1.805);
 const orbit=-1.87+2.06*arc,radius=32+8*arc;
 // Orbit the shoulder line on a constant-radius arc. A linear chord
 // through the turn used to fly past the suit and lose it below frame.
 const chest=new Vector3(0,14,0).applyEuler(new Euler(pitch,turn,roll,'YXZ')).add(pos);
 // When he kicks, the lens is left behind for a moment and has to catch up.
 const left=lag(second(course,p)),way=left?heading(course,p):up;
 const settle=ramp(p,1.789,1.798);
 const look=chest.clone().addScaledVector(way,-3.4*left).lerp(new Vector3(36,15.55,2),settle);
 const eye=chest.add(new Vector3(radius*Math.sin(orbit),6+8*arc,radius*Math.cos(orbit))).addScaledVector(way,-15*left)
  .lerp(new Vector3(34,17.5,35-5*close-90*Math.max(0,Math.min(p,1.817)-1.798)),settle);
 const world=v=>v.applyAxisAngle(up,yaw).add(base);
 const mix=ramp(p,1.81,1.817),snap=pose(course,takes[4],p);
 const blend=(v,target)=>world(v).lerp(new Vector3(...target),mix).toArray();
 const lens=39-6*land-5*close+5*left;
 return {t:snap.t,eye:blend(eye.clone(),snap.eye),end:blend(eye,snap.end),look:blend(look,snap.look),
  fov:lens+(snap.fov-lens)*mix,portraitFov:72+9*land+3*left+(snap.portraitFov-81)*mix};
}
// Constant speed after a short, soft start. Unlike a ramp it is still moving
// when it reaches its end, so a hold never settles before the next beat.
const steady=(p,a,b)=>{
 const u=Math.min(1,Math.max(0,(p-a)/(b-a)));
 return (u<.2?u*u*2.5:u-.1)/.9;
};
// Transfer two-shot → eyes and fingertips → the space he leaves behind.
// Keep the optical centre on the chest as the suit buckles.
function lastShot(p){
 const study=ramp(p,1.819,1.84),open=ramp(p,1.847,1.855);
 const sink=ramp(p,1.864,1.879),quiet=ramp(p,1.874,1.889);
 const mix=(a,b,c,d,e)=>a+(b-a)*study+(c-b)*open+(d-c)*sink+(e-d)*quiet;
 // One slow creep runs under all four moves, so the breath before the
 // snap and the hold after it stay alive instead of reading as a stall.
 const creep=Math.min(1,Math.max(0,(p-1.8)/.089));
 // Steady speed right up to the contact frame, then an easy retreat while
 // the picture opens. Both start gently, inside a move already under way.
 const lean=steady(p,1.829,1.847)*(1-ramp(p,1.847,1.852)),leave=steady(p,1.8515,1.870);
 // A phone has no room to spare at the sides. Open the lens as the camera
 // comes in, or the one the snap is meant for leaves the picture.
 const room=5*study*(1-sink)+6*lean;
 // Afterwards the lens sinks with him, stays where it is, and leaves the slope open for
 // those who light their lamps again.
 return {
  eye:[mix(31,19,20,21.6,22.4)+4.2*creep+1.5*lean-2.1*leave,mix(17.5,17,16,11,7.8)-.8*creep+.35*lean+.5*leave,
   mix(35,26.8,40.5,41,39.6)-5.6*creep-2.9*lean+2.7*leave],
  look:[mix(34.5,28.6,35.1,37,38.4),mix(15.2,18.9,14.9,9.8,8.9),mix(3,7,4,0,-2)],
  portraitLook:[mix(34.5,28.6,35.1,33,33.6),mix(15.2,18.9,14.9,10.2,9.4),mix(3,7,4,0,-2)],
  fov:mix(31,37,39,37,34),portraitFov:mix(79,72,81,68,63)+room+16*(ramp(p,1.819,1.834)-open)
 };
}
const takes=[
 [1.337,1.381,places.line],
 [1.419,1.493,places.relay],
 [1.549,1.606,places.hammer],
 [1.619,1.674,places.field],
 [1.817,1.889,places.tony],
 [1.889,1.922,funeralAt],
 [1.922,1.951,places.tree,0,[-2,27,76],[-6,40,54],[-15,29,-4],45,68]
];
function pose(course,take,p,calm){
 const [a,b,at,,eye,end,look,fov,portraitFov]=take,f=course.point(at);
 // The landmark rig eases this value. Easing it here as well parked the
 // lens for seconds at both ends of every take.
 const u=glide(p,a,b);
 const r=new Vector3(f.right.x,0,f.right.z).normalize(),d=new Vector3(f.forward.x,0,f.forward.z).normalize();
 const point=([x,y,z])=>f.p.clone().addScaledVector(r,x).addScaledVector(d,-z).add(new Vector3(0,y,0)).toArray();
 if(at===places.tony||at===funeralAt){
  const shot=at===funeralAt?farewellShot(p):lastShot(p);
  return {...shot,t:ramp(p,a,b),eye:point(shot.eye),end:point(shot.eye),look:point(shot.look),...(shot.portraitLook&&{portraitLook:point(shot.portraitLook)})};
 }
 const ours=at===places.line?lineShot:at===places.relay?relayShot:at===places.hammer?stormShot:at===places.field?fieldShot:null;
 if(ours){
  const shot=ours(calm?heldAt(p):second(course,p));
  return {...shot,t:u,eye:point(shot.eye),end:point(shot.eye),look:point(shot.look),portraitLook:point(shot.portraitLook??shot.look)};
 }
 const aim=look.slice();
 if(at===places.tree){
  // Rise with the hand, then open back out along the deck under the arch.
  const widen=ramp(p,1.941,1.951);
  aim[0]+=4*widen;
  aim[1]+=11*keeperRise(p)-5*widen;
  return {t:u,eye:point(eye),end:point(end),look:point(aim),fov:fov+11*widen,portraitFov:portraitFov+10*widen};
 }
 return {t:u,eye:point(eye),end:point(end),look:point(aim),fov,portraitFov};
}
// With less motion the lens stands where it is at the second of the still, or it would follow
// a throw that nobody makes.
const heldAt=p=>stills.findLast(([from])=>p>=from)[1];
// The second of the ride at p, as the armies count it.
const clocks=new Map();
function second(course,p){
 let clock=clocks.get(course.length);
 if(!clock)clocks.set(course.length,clock=clockwork(course.length));
 return clock.at(p);
}
// A heavy blow throws the lens a hand's breadth, and it swings to rest. Only for
// riders who want everything to move.
function shaken(course,p,shot){
 const {x,y}=jolt(second(course,p));
 if(!x&&!y)return shot;
 const r=course.point(p).right,move=(v,k)=>[v[0]+r.x*x*k,v[1]+y*k,v[2]+r.z*x*k];
 return {...shot,eye:move(shot.eye,.35),end:move(shot.end,.35),look:move(shot.look,1),...(shot.portraitLook&&{portraitLook:move(shot.portraitLook,1)})};
}
export function endgameShot(course,p,motion){
 if(p>=1.721&&p<1.817)return trackingShot(course,p);
 const take=takes.find(([a,b])=>p>=a&&p<b),shot=take?pose(course,take,p,motion===false):null;
 return shot&&motion===true?shaken(course,p,shot):shot;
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
function actor(k,parent,label,x,y,z,c,s=1,articulate=false,head){
 const g=k.node(parent,x,y,z,label),p=new Section(),limbs=[];
 const titan=c===colors.purple,uniform=titan?0x313450:c;
 const skin=label==='Valkyrie'?0xae7c67:label==='Wanda'?0xe4b39c:label==='Captain Marvel'?0xe6bf9d:label==='Shuri'?0x9e6e55:label==='Thor with Stormbreaker'?0xde966d:c;
 g.userData.dynamic=true;g.scale.setScalar(s);
 // Faceted bevels establish knees, boots, shoulder plates and helmet; this
 // is actual shallow 3-D geometry, not character sprites over the road.
 if(!articulate&&!titan){p.block(c,-.66,1.6,.08,1.04,3.2,1.38);p.block(c,.66,1.67,-.11,1.04,3.34,1.38);}
 if(articulate){
  carve(p,[c,c],[[2.95,1.14,.79],[4.94,1.84,1],[5.57,1.43,.91]],6);
  for(const d of [-1,1]){
   p.face(0x292539,[d*1.06,3.4,.52],[d*1.41,4.53,.62],[d*.83,4.18,.845],[d*.68,3.3,.77]);
  }
 }else if(!titan)p.hull(uniform,[[-1.21,3,-.83],[1.21,3,-.83],[1.21,3,.84],[-1.21,3,.84]],
  [[-1.8,5.68,-.8],[1.8,5.68,-.8],[1.8,5.68,.9],[-1.8,5.68,.9]]);
 if(c===colors.purple){
  drawTitan(p,false);
 }else{
  const features=head??p;
  carve(features,skin,[[5.55,.72,.67,.13],[5.82,.95,.83,.13],[6.58,1.02,.81,.08],[6.95,.75,.65,.05]],articulate?5:7);
  if(!articulate)features.face(0x322e3b,[-.63,6.52,.86],[.64,6.52,.86],[.55,6.23,.94],[-.56,6.27,.94]);
  else {
   for(const d of [-1,1])features.face(0x39263e,[d*.13,6.42,.93],[d*.66,6.48,.839],[d*.42,6.35,.916]);
   if(label!=='Wanda')features.face(0x654339,[-.37,6.02,.89],[.36,6.03,.89],[.18,5.97,.92]);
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
  const elbow=[side*.53,-1.28,.25],wrist=[-side*.19,-1.14,.54];
  // Open ends inside the next joint. Taper out to a separate cuff and
  // bring the shin forward over the toe, leaving a distinct boot profile.
  const ring=([x,y,z],w,d)=>[[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d]];
  const shoulder=ring([0,.39,0],.56,.5);
  upper.hull(c,ring(elbow,.36,.36),shoulder,false);
  upper.face(c,...shoulder);
  // Give the line a stepped shoulder profile, a visible hand beyond
  // each cuff and a knee plate that follows the stride. Keep trim in
  // each limb's existing batch so the camera move costs no extra draws.
  const heavy=label==='Hulk holds the line';
  const trim=heavy?0x709d58:label==='Captain Marvel'?0xc54b4a:label==='Wanda'?0xb12f50:
   label==='Shuri'?0x806e9c:label==='Valkyrie'?0x9faec6:label.includes('Ant-Man')?0x373046:
   label.startsWith('Captain America')?0x395793:0x838eaa;
  const pad=(x,y,z)=>[x*side,y,z];
  upper.face(trim,pad(-.42,.38,.5),pad(.11,.61,.32),pad(.67,.33,.45),pad(.79,-.38,.57));
  upper.face(trim,pad(.11,.61,.32),pad(.18,.47,-.45),pad(.82,-.43,-.37),pad(.79,-.38,.57));
  upper.face(trim,pad(.11,.61,.32),pad(.79,-.38,.57),pad(.67,.33,.45));
  upper.face(trim,pad(.79,-.38,.57),pad(.82,-.43,-.37),pad(.69,-.56,.49));
  const cuff=ring(wrist,.34,.36);
  lower.hull(c,cuff,ring([0,.2,0],.41,.43),false);
  lower.face(colors.ink,...cuff);
  if(!heavy){
   const palm=ring([wrist[0],-1.51,.65],.26,.26);
   lower.hull(label==='Wanda'||label==='Valkyrie'?skin:colors.ink,palm,cuff,false);
   lower.face(colors.ink,...palm);
   lower.face(trim,pad(-.51,-.99,.84),pad(.16,-.99,.84),pad(.22,-.65,.72),pad(-.49,-.73,.73));
  }
  const knee=ring([side*.33,-1.4,.36],.44,.46);
  stride.hull(label==='Captain Marvel'?0x304883:colors.ink,knee,ring([0,.23,0],.51,.54),false);
  stride.hull(c,ring([side*.33,-2.88,.05],.36,.34),knee,false);
  stride.face(trim,pad(-.07,-1.3,.84),pad(.33,-1.02,.83),pad(.74,-1.3,.84),pad(.33,-1.86,.72));
  stride.face(trim,pad(.07,-2.19,.61),pad(.64,-2.35,.57),pad(.64,-2.53,.55),pad(.07,-2.38,.56));
  stride.hull(colors.ink,ring([side*.33,-3.1,.29],.43,.63),ring([side*.33,-2.54,.21],.38,.53));
  const arm=k.actor(g,label+' shoulder '+side,side*1.56,5.12,.17,upper);
  const fore=k.actor(arm,label+' elbow '+side,...elbow,lower);
  const grip=k.node(fore,...wrist,label+' relay grip '+side);
  const leg=k.actor(g,label+' stride '+side,side*.57,3.1,0,stride);
  limbs.push({arm,fore,grip,leg,side});
 }
 k.faces(g,p);g.userData.limbs=limbs;return g;
}
// Project local gravity onto each boot's sole. Both feet can carry weight
// through an upper-body lean, or one foot can lift during a stride.
function plant(g,step=0){
 const n=up.clone().applyQuaternion(g.quaternion.clone().invert()).multiply(g.scale);
 for(const {leg,side} of g.userData.limbs){
  const v=n.clone().applyQuaternion(leg.quaternion.clone().invert());
  const floor=side*.33*v.x-3.1*v.y+.29*v.z-.43*Math.abs(v.x)-.63*Math.abs(v.z);
  leg.position.y=(Math.max(0,step*side)-floor-leg.position.x*n.x)/n.y;
 }
}
function polygon(s,c,...pts){
 if(pts.length<=4){s.face(c,...pts);return;}
 // All faceted trim here is planar and convex or has a known fan root.
 for(let i=1;i<pts.length-1;i++)s.face(c,pts[0],pts[i],pts[i+1]);
}
// Aged battlefield armor: gold wraps the shoulders, with a heavy gorget,
// broad sleeveless silhouette and a purple chin below cheek guards.
const elbow=[-2.35,3.91,.4],wrist=[-2.53,2.73,.67];
// `limbs` puts the same planes of arms and legs into sections of their own, so that
// they can hang on shoulders and hips. With `shins` and `head` knees and neck turn too.
function drawTitan(s,detail,bracer=s,limbs=null){
 const dark=0x25263a,suit=0x3c3b52,oldGold=0x956840,gold=0xc59556,lit=0xd9a96d,skin=0xaa6c96;
 const head=limbs?.head??s;
 const quads=(c,...verts)=>polygon(s,c,...verts),features=(c,...verts)=>polygon(head,c,...verts);
 carve(head,[0x754666,0xa45d8c,skin,0x90517c],[
  [5.36,.54,.58,.27],[5.69,.88,.74,.20],[6.11,1.07,.90,.12],
  [6.79,.99,.83,.07],[7.23,.64,.61,.02]
 ],detail?7:5);
 carve(s,[dark,suit,suit],[[2.83,1.02,.65],[3.73,1.31,.74],[4.95,1.92,.96],[5.47,1.29,.76]],detail?6:5);
 carve(head,gold,[[6.57,1.17,.91,-.04],[6.94,1.13,.91,-.04],[7.40,.73,.69,.02]],detail?6:5);
 for(const d of [-1,1]){
  quads(oldGold,[d*.82,5.43,.34],[d*2.35,5.48,.31],[d*2.20,4.73,.68],[d*1.16,4.71,.98]);
  quads(gold,[d*1.06,5.29,-.61],[d*2.40,5.14,-.48],[d*2.35,5.48,.31],[d*.82,5.43,.34]);
  quads(lit,[d*.82,5.43,.34],[d*2.35,5.48,.31],[d*2.17,5.31,.52],[d*.74,5.22,.68]);
  quads(oldGold,[d*.83,5.37,.58],[d*1.16,4.7,.98],[d*.51,4.02,.925],[0,4.11,1.08],[0,5.27,.88]);
  quads(gold,[d*.76,5.23,.67],[d*1.07,4.73,1.005],[d*.46,4.38,1.075],[0,4.52,1.11],[0,5.11,.99]);
  quads(lit,[0,4.53,1.13],[d*.52,4.65,1.075],[d*.42,4.75,1.10],[0,4.65,1.14]);
  features(gold,[d*.76,6.87,.576],[d*1.10,6.60,.664],[d*.93,5.93,.726],[d*.71,5.76,.81],[d*.73,6.34,.87]);
  features(0x583349,[d*.11,6.405,.964],[d*.739,6.54,.91],[d*.654,6.30,.948],[d*.17,6.26,.97]);
  features(0xe1bdc8,[d*.22,6.363,1.003],[d*.63,6.41,.965],[d*.54,6.34,.99],[d*.24,6.30,1.005]);
  features(0xc187ad,[d*.06,6.35,1.04],[d*.17,6.14,1.046],[0,5.99,1.043]);
  features(0x4f2e42,[0,5.925,.99],[d*.53,5.99,.964],[d*.46,5.884,.98],[0,5.856,1.015]);
  if(detail)for(let i=1;i<=3;i++){const x=d*i*.135;features(0x764762,[x-.026,5.82,.993],[x+.018,5.82,.997],[x+.044,5.56,.939],[x+.001,5.58,.944]);}
  const arm=limbs?limbs.arms[d<0?0:1]:s,leg=limbs?limbs.legs[d<0?0:1]:s,shin=limbs?.shins?.[d<0?0:1]??leg;
  arm.beam(skin,[d*1.82,4.98,.03],[d*2.35,3.76,.39],1.13,.91);
  if(d<0)bracer.beam(oldGold,elbow,wrist,.81,.78);
  else arm.beam(oldGold,[2.35,3.91,.40],[2.53,2.73,.67],.81,.78);
  leg.beam(dark,[d*.60,3.09,.07],[d*.86,1.64,.29],1.12,.98);
  shin.beam(suit,[d*.86,1.76,.27],[d*.91,.32,.34],.87,.92);
  polygon(shin,lit,[d*.52,1.73,.759],[d*1.19,1.71,.762],[d*1.13,1.12,.826],[d*.66,.91,.807]);
 }
}
const hipAt=d=>[d*.6,3.09,.07],shoulderAt=d=>[d*1.82,4.98,.03],kneeAt=d=>[d*.86,1.7,.28],ankleAt=d=>[d*.9,.5,.33];
// Keep the original vertex coordinates for the ash shader. The same
// hinged forearm gives the figure on the ridge a readable silhouette.
export function titanRig(k,parent,name,x,y,z,scale,limbs=null){
 const body=new Section(),bracer=new Section();
 drawTitan(body,true,bracer,limbs);
 const figure=k.actor(parent,name,x,y,z,body);
 figure.scale.setScalar(scale);
 const joint=(at,label,section)=>{const node=k.node(figure,...at,label);k.actor(node,label+' plate',...at.map(v=>-v),section);return node};
 const shoulders=limbs&&[-1,1].map((d,i)=>joint(shoulderAt(d),'Thanos shoulder '+d,limbs.arms[i]));
 const arm=k.node(shoulders?.[0]??figure,...(limbs?elbow.map((v,i)=>v-shoulderAt(-1)[i]):elbow),'Thanos lifts his forearm');
 k.actor(arm,'Armour at the elbow',...elbow.map(v=>-v),bracer);
 const grip=k.node(arm,...wrist.map((v,i)=>v-elbow[i]),'Thanos wrist');
 return {figure,arm,grip,shoulders,joint};
}
// The last of the three also has knees, ankles and a neck (`loose`): he sits down.
function battleTitan(k,parent,name,x,y,z,scale,loose=false){
 const two=()=>[new Section(),new Section()],limbs={arms:two(),legs:two(),...(loose&&{shins:two(),boots:two(),head:new Section()})};
 const rig=titanRig(k,parent,name,x,y,z,scale,limbs),s=new Section();
 for(const d of [-1,1]){
  const x=.91*d,s=(limbs.boots??limbs.legs)[d<0?0:1];
  s.hull(0x332c42,[[x-.53,0,-.17],[x+.53,0,-.17],[x+.53,0,1.17],[x-.53,0,1.17]],
   [[x-.41,.58,-.12],[x+.41,.58,-.12],[x+.41,.58,.87],[x-.41,.58,.87]],false);
  s.face(0xd6a04d,[x-.48,.13,1.12],[x+.48,.13,1.12],[x+.43,.26,1.06],[x-.43,.26,1.06]);
 }
 for(const d of [-1,1]){
  s.face(0xf4bb61,[0,3.97,1.03],[d*1.42,4.54,.75],[d*1.31,4.32,.83],[0,3.8,1.04]);
  (limbs.head??s).face('#fff3cc',[d*.18,6.37,1.028],[d*.63,6.43,.981],[d*.52,6.32,1.02],[d*.22,6.3,1.03]);
 }
 k.faces(rig.figure,s);
 // A joint further down the leg. What hangs on it keeps the place it was drawn at.
 const next=(node,from,at,label,section)=>{const turn=k.node(node,...at.map((v,j)=>v-from[j]),label);k.actor(turn,label+' plate',...at.map(v=>-v),section);return turn};
 rig.legs=[-1,1].map((d,i)=>{
  const leg=rig.joint(hipAt(d),'Thanos stride '+d,limbs.legs[i]);
  if(!loose)return {side:d,leg,sole:[d*.31,-3.09,.43,.53,.67]};
  const shin=next(leg,hipAt(d),kneeAt(d),'Thanos knee '+d,limbs.shins[i]);
  return {side:d,leg,shin,boot:next(shin,kneeAt(d),ankleAt(d),'Thanos ankle '+d,limbs.boots[i])};
 });
 if(loose)rig.head=rig.joint([0,5.5,-.05],'Thanos looks up',limbs.head);
 rig.fist=k.node(rig.shoulders[1],.74,-2.4,.96,'Thanos fist');
 rig.bracer=k.node(rig.arm,-.1,-.72,.32,'Thanos forearm guard');
 return rig;
}
function armoredGauntlet(k,g,name,x,y,z,scale=1,stones){
 const palm=new Section(),ochre=0xbf7c46,dark=0x572b27,gold=0xffc475;
 palm.hull(gold,[[-.48,-1,-.37],[.46,-1,-.37],[.47,-1,.31],[-.5,-1,.31]],
  [[-.77,.47,-.35],[.72,.47,-.35],[.79,.47,.32],[-.74,.47,.32]]);
 palm.block(dark,0,-.74,0,1.2,.19,.77);
 if(stones){
  // Four separate knuckle guards leave a readable valley at each joint.
  for(let i=0;i<4;i++){
   const x=-.59+i*.387;
   const row=(y,w,d)=>[[x-w,y,-d],[x+w,y,-d],[x+w,y,d],[x-w,y,d]];
   palm.hull(i%2?0x97262e:0xb63034,row(.43,.196,.32),row(.81,.153,.18));
   palm.face(gold,[x-.156,.81,.19],[x+.156,.81,.19],[x+.17,.73,.225],[x-.17,.73,.225]);
  }
 }else palm.block(ochre,0,.68,0,1.51,.38,.76);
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
 // The sockets face +Z. Wrap the backs of the metacarpals with red
 // armour and let the fingertips fold away, onto the bare palm at -Z.
 const red=0xbe3035,seam=0x582338,edge=0xffd780;
 for(const d of [-1,1]){
  const v=(x,y,z)=>[x*d,y,z];
  palm.face([seam,red,red,seam],v(.51,-.62,.36),v(.84,.47,.38),v(.76,.46,-.24),v(.48,-.62,-.31));
  palm.face(red,v(.01,-.61,.35),v(.54,-.61,.36),v(.7,.57,.387),v(.01,.58,.394));
  palm.face(edge,v(0,-.62,.37),v(.55,-.52,.38),v(.55,-.44,.38),v(0,-.55,.37));
  palm.face(red,v(.58,-.85,.39),v(.75,-.7,.39),v(.54,-.61,.37),v(.14,-.85,.39));
 }
 for(const [x,y,r] of sockets){
  for(let j=0;j<4;j++){
   const corner=(i,w,z)=>[x+w*Math.cos(i*TAU/4),y+w*Math.sin(i*TAU/4),z];
   palm.face(j<2?edge:ochre,corner(j,r+.05,.41),corner(j+1,r+.05,.41),
    corner(j+1,r+.009,.422),corner(j,r+.009,.422));
  }
 }
 const glove=k.actor(g,name,x,y,z,palm);glove.scale.setScalar(scale);
 const fingers=[];
 let fingerPad;
 for(let i=0;i<4;i++){
  const xx=-.59+i*.387, length=[.72,.94,.86,.67][i],tech=new Section();
  const upper=[0,length*.64,-.04],tip=[0,length,-.23];
  tech.beam(red,[0,0,0],upper,.276,.24);
  tech.beam(ochre,upper,tip,.244,.205);
  tech.beam(seam,[0,length*.52,-.04],upper,.295,.27);
  tech.face([edge,gold,gold,edge],[-.13,.1,.129],[.13,.1,.129],[.09,length*.45,.107],[-.09,length*.45,.107]);
  const digit=k.actor(glove,'Articulated finger '+i,xx,.76,0,tech);
  if(i===1)fingerPad=k.node(digit,...tip,'Tony middle contact');
  fingers.push(digit);
 }
 const thumb=new Section(),thumbTip=[-.48,.85,-.33];
 thumb.beam(red,[0,0,0],[-.48,.49,-.13],.32,.31);
 thumb.beam(ochre,[-.47,.48,-.12],thumbTip,.26,.25);
 const grip=k.actor(glove,'Articulated thumb',-.66,.22,-.04,thumb);
 const thumbPad=k.node(grip,...thumbTip,'Tony thumb contact');
 return {glove,grip,fingers,thumbPad,fingerPad};
}
// Reinforcements arrive in waves on the empty shoulders between takes.
// An opening with a rim like the edge of a sun and a row of lit projectors read
// from the driving line even when the driver never sees a Director shot. Five of them hold the gate, and the Ferrylights run out
// between them (see `relief` in war-scenes.mjs).
function reinforcements(k,bank,{stage,ground,facing}){
 const posts=[[-7,2,.83],[-3.7,4,.94],[.3,6,1.14],[4,3,.95],[7,1,.91]];
 // The passing sites never overlap. Reuse the rig and move it only in
 // the interval between waves, keeping a seek independent of frame time.
 // The second one opens on the right: the sky on the left belongs to the
 // belfry that comes down there. All of them stand on the field itself.
 const waves=gates.map(([at,x,r,begin])=>{
  const place=new Vector3(),yaw=facing(at,x,askew),lie=ground.place(at,x,place).clone().applyAxisAngle(up,-yaw);
  return {place,yaw,at,r,begin,slope:new Quaternion().setFromUnitVectors(up,lie)};
 });
 const g=k.node(bank,...waves[0].place.toArray(),'Reinforcement ledge');
 g.rotation.y=waves[0].yaw;
 // The lip of the light lies on the edge of the picture, wherever that is while
 // it grows. Its loops reach a quarter further out and stay off the road.
 const opening=k.node(g,0,12,0,'Beyond the breach'),lip=.78;
 // Beyond it the opposite ridge and its spires, and the shadows of those who come.
 const people=waves.flatMap(({place,yaw,r},i)=>steps(stage,i,place,yaw,r).map(one=>({...one,pole:false})));
 const land=gateway(opening,spires(people),{name:'The other side',high:'#6d3151',low:'#ffad71',mist:'#e58c60',thick:.17,pace:pace(people),air:spireAir()});
 const gate=corona(1/lip,{mouth:lip,name:'Reinforcement portal'}),warmth=spot('#ffae55',84,g);
 gate.mesh.position.z=.05;gate.mesh.userData.opticalOnly=true;gate.mesh.raycast=()=>{};
 opening.add(gate.mesh);
 const squad=lineGuards(g,posts.length,{name:'Vanguard through the breach',cloth:[0x302336],tabards:[0xc36c45]});
 squad.mesh.scale.setScalar(1.12);
 return (t,p,S)=>{
  // The last wave leaves on the cut to the flight, not during it.
  const wave=waves.find(({begin,at})=>p>begin-.015&&p<Math.min(at+.021,1.721));
  g.visible=!!wave;
  if(!wave)return;
  const {place,yaw,r,begin,slope}=wave;
  g.position.copy(place);g.rotation.y=yaw;
  const open=ramp(p,begin,begin+.011);
  opening.position.y=r*.8;
  opening.scale.setScalar(r);
  land.set(t,S,ramp(open,0,.9));
  gate.set(t,open);
  opening.localToWorld(warmth.position.set(0,-.1,.4));warmth.power=2.3*open;
  squad.mesh.quaternion.copy(slope);
  squad.begin();
  for(let i=0;i<posts.length;i++){
   const [x,z,size]=posts[i],start=begin+.009+.001*Math.abs(i-2);
   if(p<start)continue;
   // Step through the surface at full size. It hides the first stride.
   const stop=start+.006+z*.0015,left=(z+2)*(1-ramp(p,start,stop));
   squad.at.position.set(x,0,z-left);squad.at.scale.setScalar(size*6.37/1.8);
   if(left>0)squad.march(i,left);
   else squad.put(i,'stand',0,'stand',squad.beat('stand',t),ramp(p,stop,stop+.004));
  }
  squad.end();
 };
}

// The swept wings from the mountain warning return above the battlefield.
// Use the same silhouette in pairs on the approach and in a diving attack.
function raiders(k,bank){
 const wing=new Section();
 for(const d of [-1,1]){
  const v=(x,y,z)=>[d*x,y,z],tip=v(11,.05,-3.2),joint=v(3.9,.65,1),nose=v(1.02,.18,3.6),tail=v(3,-.2,-4.4);
  wing.face(0x282032,tip,joint,nose,tail);
  wing.face(0x603648,tip,joint,nose);
  wing.face(0x34233f,tail,tip,v(3.8,-.92,-.92),nose);
  wing.face(0x473045,[0,1.48,-2],tail,nose,[0,-.49,4.3]);
  wing.face(0x221a32,[0,-1.48,-2],tail,nose,[0,-.49,4.3]);
  wing.face('#f7a272',v(1.11,.38,3.44),v(3.84,.71,1.07),v(3.7,.49,.84));
  wing.face('#e97db0',tail,v(4,-.03,-4.16),v(3.7,.23,-4.29),v(3,.07,-4.41));
  wing.face(['#ffb288','#ca487f','#72345f'],tail,v(4,-.03,-4.16),v(3.8,.22,-11));
 }
 const formation=k.node(bank,0,0,0,'The breach ships return');
 const dive=k.actor(formation,'Diving breach ship',0,0,0,wing);
 const escort=k.actor(formation,'Banking wingman',0,0,0,wing);
 return {dive,fly:(course,p)=>{
  const run=p<1.476?1.354:p<1.605?1.489:1.605;
  const u=(p-run)/(run===1.605?.095:.084);
  formation.visible=u>=0&&u<=1;
  if(!formation.visible)return;
  const scale=ramp(u,0,.13)*(1-ramp(u,.85,1));
  for(const [i,ship] of [dive,escort].entries()){
   const side=i?1:-1,hit=run===1.605&&!i?ramp(p,1.636,1.654):0;
   const turn=Math.sin(1.37*Math.PI*u);
   const pos=course.at(p*course.length+206-273*u+i*25,side*(70-119*u)-hit*41,54-34*turn+12*i+hit*53);
   ship.position.copy(pos.p);
   ship.quaternion.copy(pos.q);
   ship.rotateY(side*.51);
   if(run===1.605&&!i){
    const target=course.point(places.field);
    const frame=new Quaternion().setFromAxisAngle(up,Math.atan2(-target.forward.x,-target.forward.z));
    const arc=new Vector3(-43+182*u,35-13*turn+hit*51,-55+37*u);
    ship.position.lerp(arc.applyQuaternion(frame).add(target.p),ramp(u,0,.16));
    ship.quaternion.slerp(frame.multiply(new Quaternion().setFromAxisAngle(up,1.1)),ramp(u,0,.16));
   }
   ship.rotateZ(side*.63*turn+hit*4.2);
   ship.scale.setScalar((i?.84:1.19)*scale);
  }
 }};
}

// Fold over the right knee, keeping both greaves on the deck. Solve
// the second thigh from the first hip height and the roll of the pelvis.
function kneel(tony,fold){
 const [left,right]=tony.userData.legs;
 const toe=.33+1.4*Math.cos(Math.PI/6)-1.09;
 const height=a=>3.43*Math.cos(a)+toe*Math.sin(a);
 const pelvis=new Vector3(left.hip.position.x,0,0).applyQuaternion(tony.quaternion);
 const lead=-1.02*fold,shin=.69*fold,trail=1.43*fold;
 const lift=height(shin)-left.hinge.position.y*Math.cos(lead)+left.hinge.position.z*Math.sin(lead);
 const back=right.hinge.position,length=Math.hypot(back.y,back.z);
 const drop=lift-2*pelvis.y-height(trail);
 const bend=Math.atan2(back.z,-back.y)-Math.acos(Math.max(-1,Math.min(1,drop/length)));
 const vertical=tony.quaternion.clone().invert().multiply(new Quaternion().setFromAxisAngle(up,tony.rotation.y));
 for(const [{hip,hinge},thigh,boot] of [[left,lead,shin],[right,bend,trail]]){
  hip.quaternion.copy(vertical);hip.rotateX(thigh);
  hinge.rotation.x=boot-thigh;
 }
 const center=new Vector3(0,left.hip.position.y,0).applyQuaternion(tony.quaternion);
 tony.position.set(-.53*fold,lift-pelvis.y,-.32*fold).sub(center).multiplyScalar(tony.scale.x);
}
// When the wind has him, and when there is nothing left to see of him. The ash is on its
// way for a little longer (finale-titan.mjs).
const titanFade=1.858,titanGone=1.870,ashGone=1.881;
function stages(k,{group,course,scene,sky,camera}){
 const practical=scene?.children.find(o=>o.isPointLight);
 const {bank:escarpment,ground,light,stage,armies}=battlefield(k,course,group,{scene,camera,sky});
 const meadows=grass(escarpment,stage,course),capes=[],shock=shocks(course,stage),trodden={value:0},earth=scars(escarpment,stage,course,trodden);
 const assemble=reinforcements(k,escarpment,{stage,ground,facing:(q,x,phi)=>stage.facing(q,x,phi)}),others=answers(escarpment,stage),runaway=theBell(escarpment,stage),{dive,fly}=raiders(k,escarpment);
 const make=(p,name)=>{const g=k.site(p);g.name=name;g.userData.dynamic=true;g.visible=false;return g;};
 const line=make(places.line,'Last stand below the mountain');
 const titan=battleTitan(k,line,'Thanos descends',45,0,0,2.4),faces=[new Section(),new Section()];
 // Face and headgear turn on the neck, so that they can look at who is coming.
 const neck=(figure,name,features)=>{const turn=k.node(figure,0,5.55,0,name+' looks');k.actor(turn,name+' head',0,-5.55,0,features);figure.userData.neck=turn};
 const captain=actor(k,line,'Captain America holds the line',25,0,1,0x3965a4,1.86,true,faces[0]);
 const cap=new Section();
 for(const [shade,size,z] of [[0xaa3b42,1.73,1.15],[0xd5dbe7,1.39,1.17],[0xaa3b42,1.08,1.19],[0x315387,.71,1.21]])
  disc(cap,shade,0,0,z-.82,size,size,14);
 for(let i=0;i<10;i++){
  const a=i*TAU/10,b=(i+1)*TAU/10,r=i%2?.17:.4,s=i%2?.4:.17;
  cap.face(0xe8eefa,[0,0,.41],[r*Math.sin(a),r*Math.cos(a),.41],[s*Math.sin(b),s*Math.cos(b),.41]);
 }
 const shield=k.actor(captain,'Shield against the descent',0,0,0,cap);
 const stripes=new Section();
 faces[0].face(0xe4a782,[-.47,5.89,.88],[.47,5.89,.88],[.59,6.23,.95],[-.59,6.23,.95]);
 for(const d of [-1,1]){
  faces[0].face('#f4faff',[d*.03,7.05,.85],[d*.33,6.6,.935],[d*.17,6.6,.935],[0,6.91,.86]);
  stripes.face(0xffffff,[0,4.07,.99],[d*.2,4.98,1],[d*.91,4.96,.93],[0,4.57,1]);
  stripes.face(0xc24249,[d*.14,3.28,.79],[d*.38,3.28,.79],[d*.46,4.01,.9],[d*.14,4.01,.92]);
 }
 stripes.face(0xffffff,[0,5.48,.97],[-.59,4.25,.97],[.59,4.25,.97]);
 k.faces(captain,stripes);neck(captain,'Captain America',faces[0]);
 const thor=actor(k,line,'Thor with Stormbreaker',34,0,5,0x425275,1.99,true,faces[1]);
 const thunder=new Section();
 carve(faces[1],0xb98558,[[5.93,.88,.69,-.11],[6.59,1.07,.91,-.14],[7.13,.76,.66,-.12]],6);
 capes.push(cape(k,thor,'Cape in the wind',{top:[[-1.52,5.53,-.94],[1.51,5.53,-.91]],hem:[[-2.47,.69,-2.19],[1.62,.54,-1.57]],
  tones:[0x8a243c,0x7a1f38,0x96293f],reach:3.4,lift:1.3,side:1.5,right:course.point(places.line).right}));
 faces[1].face(0x724238,[-.69,6.21,.85],[.65,6.21,.85],[.4,5.55,.93],[0,5.27,1.02]);
 for(const d of [-1,1])faces[1].face(0xc9945b,[d*.6,6.88,.63],[d*1.04,6.69,.16],[d*1.49,5.18,.68],[d*.82,5.62,.58]);
 for(const x of [-.67,.67])for(const y of [4.29,5.1])disc(thunder,0xb2b9ce,x,y,1.03,.28,.28,6);
 k.faces(thor,thunder);neck(thor,'Thor',faces[1]);
 const thorArm=thor.userData.limbs.find(j=>j.side===1),axe=new Section();
 axe.beam(0x805943,[0,-.64,0],[0,2.53,0],.15,.13);
 axe.hull(0xb0bac1,[[0,1.93,-.15],[.85,1.74,-.13],[1.31,2.52,-.08],[0,2.71,-.14]],
  [[0,1.93,.15],[.85,1.74,.13],[1.31,2.52,.08],[0,2.71,.14]]);
 k.faces(thorArm.grip,axe);
 thor.userData.edge=k.node(thorArm.grip,1.12,2.2,0,'Stormbreaker edge');
 const fight=holdTheLine(line,{titan,captain,thor,shield,hill:plot(course,stage,stands[0]).under(95,-70)});
 const lineLit=lineLight(line,{titan,captain,thor,shield});

 const relay=make(places.relay,'Gauntlet relay across the landing');
 const runners=[],mantles=[],heads=[];
 for(const [i,[c,name]] of [[colors.teal,'Valkyrie'],[colors.red,'Wanda'],[colors.blue,'Captain Marvel'],[colors.ink,'Shuri']].entries()){
  const [x,z]=runnerMarks[i];
  const features=new Section(),traits=new Section();
  const silhouette=actor(k,relay,name,x,0,z,c,i<2?2.12:2.46,true,features);
  runners.push(silhouette);
  if(name==='Valkyrie'){
   polygon(traits,0xb1bacb,[-1.48,5.37,.91],[-.42,5.38,.94],[0,4.35,1.06],[.47,5.38,.94],[1.48,5.38,.91],[.64,4.41,1.03],[0,3.96,1.05],[-.78,4.48,1.02]);
   carve(features,0x2a2034,[[5.98,.93,.42,-.20],[6.68,1.05,.86,-.07],[7.21,.76,.68,-.06]],5);
   const blade=new Section();
   blade.face('#cdedff',[-.23,-.2,0],[0,-.5,0],[.27,.15,0],[.4,4.75,0]);
   blade.face(0x8299b8,[-.23,-.2,0],[.4,4.75,0],[-.32,.68,0]);
   blade.beam(0xd09b69,[-.65,.23,0],[.64,.23,0],.19);
   k.faces(silhouette.userData.limbs[1].grip,blade);
   for(const d of [-1,1]){
    features.face(0xf2e9df,[.3*d,6.32,.96],[.67*d,6.32,.91],[.63*d,6.17,.94],[.29*d,6.24,.95]);
    traits.face(0xb1bacb,[1.6*d,5.51,.73],[1.35*d,5.69,.44],[1.84*d,5.33,.56],[2.18*d,4.99,.46]);
   }
   carve(features,0x2a2034,[[6.93,.32,.34,-.42],[7.49,.63,.58,-.49],[7.82,.38,.41,-.48]],5);
  }else if(name==='Wanda'){
   polygon(features,0xff5367,[-1.09,6.92,.99],[-.65,7.76,1],[0,7.31,1.25],[.67,7.76,1],[1.11,6.92,1],[.52,7.16,1.19],[0,7.0,1.21],[-.52,7.16,1.19]);
   carve(features,0x683847,[[5.13,1.23,.50,-.28],[6.37,1.09,.65,-.28],[7.18,.85,.62,-.15]],5);
   polygon(traits,0xba5667,[-1.44,5.43,.96],[0,5.03,1.03],[1.44,5.43,.96],[.73,4.27,1.02],[0,4.07,1.03],[-.73,4.27,1.02]);
   for(const d of [-1,1]){
    features.face(0x883345,[d*.58,7.02,.73],[d*1.06,6.66,.33],[d*1.46,4.83,.65],[d*.87,5.54,.79]);
   }
   // In front of the open palm, or the hand shows as a dark square in it.
   const magic=new Section();
   disc(magic,'#ff4565',0,-.3,.55,.54,.57,7);
   disc(magic,'#ffc4aa',0,-.2,.59,.29,.34,6);
   for(let i=0;i<12;i++){
    const v=(j,r)=>[r*Math.cos(j*TAU/12),r*Math.sin(j*TAU/12)-.3,.57];
    magic.face('#ff567d',v(i,.76),v(i+.75,.83),v(i+1,.72),v(i,.69));
   }
   k.faces(silhouette.userData.limbs[0].grip,magic);
  }else if(name==='Captain Marvel'){
   const star=Array.from({length:8},(_,j)=>[(j%2?.26:.81)*Math.sin(j*TAU/8),4.66+(j%2?.26:.79)*Math.cos(j*TAU/8),1.01]);
   for(let j=0;j<8;j++)traits.face(j%2?0xfdd988:0xffe8bd,[0,4.66,1.035],star[j],star[(j+1)%8]);
   polygon(traits,0xb94f50,[-1.65,5.43,.90],[-.34,5.28,.92],[0,5.07,1.00],[.34,5.28,.92],[1.65,5.43,.90],[1.24,5.68,.95],[-1.24,5.68,.95]);
   polygon(traits,0xb94f50,[-1.2,3.38,.88],[1.2,3.38,.88],[1.24,3.69,.91],[0,3.58,.94],[-1.24,3.69,.91]);
   carve(features,[0xc79155,0xdfaf6c,0xe8c27b],[[5.53,.58,.52,-.41],[6.43,1.1,.66,-.2],[7.0,1.04,.78,-.1],[7.23,.77,.69,.19]],5);
   for(const d of [-1,1]){
    traits.face(0xe4ae55,[d*.1,4.8,1.06],[d*1.49,5.32,.98],[d*1.45,5.16,1.02],[d*.1,4.63,1.05]);
    features.face('#fff9b2',[d*.16,6.41,.96],[d*.62,6.47,.88],[d*.4,6.35,.94]);
   }
  }else{
   carve(features,0x291f32,[[6.44,.93,.78,.05],[6.88,1.01,.78,.06],[7.49,.56,.54,.07]],5);
   for(const sign of [-1,1]){
    traits.face(0xccbdd5,[sign*.21,5.21,.955],[sign*1.51,5.57,.95],[sign*.87,4.54,1.0]);
    features.face(0xede6ed,[sign*.12,6.24,.96],[sign*.70,6.45,.866],[sign*.49,6.27,.949]);
    const wrist=silhouette.userData.limbs.find(j=>j.side===sign).fore,cuff=new Section();
    cuff.hull(0x66618f,[[-.36,-.72,.49],[.36,-.72,.49],[.36,-.72,.9],[-.36,-.72,.9]],
     [[-.43,-1.04,.39],[.43,-1.04,.39],[.43,-1.04,1.01],[-.43,-1.04,1.01]]);
    cuff.face('#86e6fc',[-.19,-.74,.925],[.19,-.74,.925],[.12,-1.02,1.03],[-.12,-1.02,1.03]);k.faces(wrist,cuff);
   }
  }
  if(i<2){
   // A split hem trails the shoulder turn. Pivot at the neck seam so
   // the fabric can lift behind the planted feet on the follow-through.
   const cloth=cape(k,silhouette,name+' mantle',{y:5.24,z:-.58,top:[[-1.42,0,0],[1.42,0,0]],hem:[[-2.38,-4.48,-2.1],[2.38,-4.48,-2.1]],
    tones:i?[0x7c1537,0xbc3352]:[0x405b8a,0x9db5e1],cols:4,ragged:.37,reach:2.9,lift:1.2,side:i?-1.2:1.2,right:course.point(places.relay).right});
   mantles.push(cloth.node);capes.push(cloth);
  }
  // Reuse the authored face and headgear around the neck seam. One
  // shared pivot keeps the crown, eyes and hair together through a nod.
  const neck=k.node(silhouette,0,5.55,0,name+' follows the gold');
  k.actor(neck,name+' head',0,-5.55,0,features);
  heads.push(neck);
  k.faces(silhouette,traits);
 }
 const {glove:gauntlet}=armoredGauntlet(k,relay,'The stones change hands',-37,8,14,2.7);
 const cuff=new Section();
 carve(cuff,[0x803928,0xe9a14b,0x884527],[[-1.24,.82,.54],[-1.13,.85,.57],[-.89,.65,.46],[-.8,.62,.43]],8);
 for(const d of [-1,1]){
  cuff.face('#ffe798',[d*.68,-1.06,.34],[d*.39,-.52,.38],[d*.23,-.48,.37],[d*.58,-1.06,.42]);
  cuff.face('#ffd281',[d*.71,.59,.39],[d*.12,.63,.39],[d*.3,.69,.39],[d*.68,.72,.39]);
 }
 k.faces(gauntlet,cuff);
 // The grip is on the inside lining. Leave the runner's fingers inside
 // the shell even as the recipient folds their wrist on the catch.
 for(const shell of gauntlet.children)shell.position.z=.37;
 const pass=passOn(k,relay,{runners,heads,mantles,glove:gauntlet});
 const relayLit=relayLight(gauntlet,sockets);

 const hammer=make(places.hammer,'Steve catches Mjolnir');
 const steveMount=k.node(hammer,32,0,1);
 const steve=hero(k,steveMount,'catch',1.33);
 const iron=new Section();
 iron.hull(0xa8b7cc,[[-2.25,3.35,-.76],[2.25,3.35,-.76],[2.25,3.35,.76],[-2.25,3.35,.76]],
  [[-1.99,5.02,-.67],[1.99,5.02,-.67],[1.99,5.02,.67],[-1.99,5.02,.67]]);
 for(const d of [-1,1]){
  iron.block(0xd6e7ef,d*2.09,4.19,0,.31,1.53,1.47);
  for(const face of [-1,1]){
   const p=(x,y,h=0)=>[d*x,y,face*(.786-.052*(y-3.35)+h)];
   iron.face(0x506181,p(1.87,3.54),p(1.87,4.81),p(.61,4.81));
   iron.face('#8ee3ff',p(1.78,3.69,.018),p(.79,4.64,.018),p(1.05,4.64,.018));
   iron.face(0x5e7092,p(0,3.57),p(.72,4.2),p(0,4.78));
   iron.face('#cbf6fe',p(0,3.85,.018),p(.38,4.2,.018),p(0,4.57,.018));
  }
 }
 iron.block(0x674246,0,1.23,0,.72,4.25,.64);
 for(let i=0;i<7;i++){
  const y=-.59+i*.53;
  iron.face(0xc48960,[-.36,y,.33],[.36,y+.14,.33],[.36,y+.28,.33],[-.36,y+.14,.33]);
 }
 const club=k.actor(hammer,'Mjolnir comes to Steve',44,13,0,iron);
 const strap=new Section();
 const cord=i=>[.57*Math.sin(i*TAU/10),.85*(Math.cos(i*TAU/10)-1),.1*Math.sin(i*TAU/5)];
 for(let i=0;i<10;i++){
  const edge=j=>cord(j).map((x,k)=>k===0?x*1.29:k===1?x*1.13-.09:x);
  strap.face(0x754333,cord(i),cord(i+1),edge(i+1),edge(i));
 }
 const loop=k.actor(club,'Mjolnir wrist loop',0,-.87,0,strap);
 const storm=theStorm(k,hammer,{steve,mount:steveMount,club,loop,course,place:plot(course,stage,stands[5])});
 const stormLit=stormLight(hammer,{steve,club});

 const field=make(places.field,'The team holds the field');
 // All three of them look at whoever they are dealing with.
 const looks=[new Section(),new Section(),new Section()];
 const hulk=actor(k,field,'Hulk holds the line',32,0,4,0x80b568,2.17,true,looks[0]);
 hulk.scale.x*=1.16;
 const smash=new Section();
 smash.face(0x574365,[-1.2,3.05,.85],[1.2,3.05,.85],[1.31,3.52,.91],[-1.31,3.52,.91]);
 looks[0].face(0x303b33,[-.86,6.62,.69],[.86,6.62,.69],[.72,7.03,.58],[-.69,7.12,.58]);
 looks[0].face(0x60783f,[-.79,6.48,.86],[.80,6.48,.86],[.61,6.25,.925],[-.61,6.25,.925]);
 for(const d of [-1,1]){
  smash.face(0x9ab66b,[d*.08,5.27,.93],[d*1.51,5.46,.93],[d*1.07,4.62,1.06],[0,4.52,1.08]);
  smash.face(0x648f4a,[d*.08,4.49,1.08],[d*1.07,4.62,1.06],[d*.62,4.29,.99],[0,4.21,.98]);
  smash.face(0x628646,[d*.18,4.05,.97],[d*.71,4.17,.96],[d*.53,3.84,.89],[d*.19,3.78,.92]);
  looks[0].face(0x303b33,[d*.26,6.73,.67],[d*.67,7.07,.58],[d*1.03,6.65,.43],[d*.91,6.16,.38]);
  looks[0].face(0x293930,[d*.11,6.32,.957],[d*.68,6.46,.934],[d*.51,6.31,.954],[d*.16,6.24,.97]);
  const fist=new Section();
  fist.hull(0x79a863,[[-.41,-.43,-.32],[.41,-.43,-.32],[.41,-.43,.39],[-.41,-.43,.39]],
   [[-.47,.24,-.40],[.47,.24,-.40],[.47,.24,.41],[-.47,.24,.41]]);
  k.faces(hulk.userData.limbs.find(j=>j.side===d).grip,fist);
 }
 k.faces(hulk,smash);neck(hulk,'Hulk',looks[0]);
 const rhodey=actor(k,field,'Rhodey · War Machine covers Hulk',24,0,-4,0x525d70,1.86,true,looks[1]);
 const rhodeyArmor=new Section();
 looks[1].face(0xadb2ba,[-.69,6.61,.89],[.67,6.61,.89],[.57,5.90,.92],[-.53,5.90,.92]);
 looks[1].face('#e99a92',[-.57,6.45,.925],[.57,6.45,.925],[.48,6.34,.95],[-.48,6.34,.95]);
 rhodeyArmor.face(0xa3afbd,[-1.53,5.25,.93],[1.53,5.25,.93],[.88,4.27,.94],[-.88,4.27,.94]);
 rhodeyArmor.face('#e8ebed',[0,5.04,.96],[.24,4.74,.98],[0,4.46,.98],[-.24,4.74,.98]);
 // Receiver, strut and barrel share a visible mount through the rear shoulder.
 rhodeyArmor.beam(0x293146,[-1.04,4.92,-.67],[-1.36,5.95,-.75],.56);
 rhodeyArmor.beam(0x424954,[-1.36,5.95,-.80],[-1.52,6.12,.86],.53);
 rhodeyArmor.beam(0x9da5af,[-1.50,6.10,.61],[-1.61,6.14,1.39],.34);
 k.faces(rhodey,rhodeyArmor);neck(rhodey,'Rhodey',looks[1]);
 const giant=actor(k,field,'Ant-Man braces the rear line',48,0,-15,0xa23451,2.55,true,looks[2]);
 const suit=new Section();
 looks[2].face(0x899cac,[-.87,6.73,.879],[.87,6.73,.879],[.60,5.90,.98],[-.60,5.90,.98]);
 looks[2].face(0x36334e,[-.69,6.60,.915],[.70,6.60,.915],[.51,6.24,1.013],[-.51,6.24,1.013]);
 looks[2].face('#eba490',[-.56,6.50,.959],[-.12,6.44,1.017],[-.19,6.35,1.022],[-.52,6.38,.975]);
 looks[2].face('#eba490',[.56,6.50,.959],[.12,6.44,1.017],[.19,6.35,1.022],[.52,6.38,.975]);
 suit.face(0x343648,[-1.40,5.21,.93],[1.42,5.21,.93],[.82,3.67,.91],[-.83,3.67,.91]);
 for(const d of [-1,1]){
  looks[2].beam(0x9cb1c2,[d*.89,6.42,.18],[d*1.12,7.41,.09],.14);
  looks[2].face(0xbacabf,[d*.77,6.29,.91],[d*.23,5.77,.97],[d*.3,6.12,.98]);
  suit.face(0x9f3041,[d*1.21,5.07,1],[d*.7,4.39,1.01],[d*.47,4.63,1.02]);
  suit.face(0x8c98ad,[d*.77,4.61,1.01],[d*1.38,5.28,.98],[d*.68,4.08,1.03],[d*.24,3.95,1.04]);
  suit.face(0x343648,[d*.17,3.64,.97],[d*1.08,3.65,.84],[d*1.19,3.28,.77],[d*.17,3.26,.88]);
 }
 disc(suit,0xc5c8d2,0,3.47,.98,.31,.31,8);
 disc(suit,'#f87b64',0,3.47,1,.2,.2,8);
 disc(looks[2],0x211f38,0,6,.98,.23,.21,6);
 disc(looks[2],0xc8dae4,0,6,1,.135,.13,6);
 k.faces(giant,suit);neck(giant,'Ant-Man',looks[2]);
 const portalShip=group.parent?.getObjectByName('Leviathan');
 const distant=distantBattle(k,{course,bank:escarpment,field,giant,portalShip});
 const foe=battleTitan(k,field,'Thanos held back',47.5,0,2,2.14),{grip:block}=foe;
 const guardHand=new Section();
 // A clenched version of the travelling gold shell. Reuse its six
 // sockets on the back of the fist and leave the contact knuckle clear.
 carve(guardHand,[0x9a5127,0xffbd62,0xda8a44],[[-.29,.53,.51],[0,.49,.48],[.43,.61,.54],[.93,.49,.48]],6);
 for(let i=0;i<3;i++)guardHand.face(0x7c3927,[-.53,.19+.19*i,.34],[-.37,.24+.19*i,.49],[-.37,.31+.19*i,.49],[-.53,.28+.19*i,.34]);
 guardHand.face(0x6f3425,[-.45,-.1,.45],[.45,-.1,.45],[.57,.73,.51],[-.57,.73,.51]);
 for(const [x,y,r,color] of sockets){
  const u=x*.8,h=.24+y*.86,w=r*.87;
  guardHand.face(color,[u-w,h,.53],[u,h-w,.53],[u+w,h,.53],[u,h+w,.55]);
 }
 k.faces(block,guardHand);
 const knuckle=k.node(hulk.userData.limbs[1].grip,.41,-.43,-.11,'Hulk knuckle');
 const palm=k.node(block,-.245,.93,.48*Math.cos(Math.PI/6),'Thanos guard contact');
 const sparks=new Section(),flare=new Section();
 for(let i=0;i<10;i++){
  const ray=(j,r)=>[Math.cos(j*TAU/10)*r,Math.sin(j*TAU/10)*r,0];
  sparks.face(['#ffc678','#fff0bd','#ff8d45'],ray(i-.37,.74),ray(i+.19,.74),ray(i,i%2?2.6:3.9));
 }
 const clash=k.actor(field,'Hulk stops the gauntlet',40,11,3,sparks);
 const repulsor=rhodey.userData.limbs[1].grip;
 disc(flare,'#ff9062',0,0,.12,.54,.59,8);disc(flare,'#ffffde',0,0,.17,.34,.38,8);
 const muzzle=k.actor(repulsor,'War Machine palm cannon',0,0,0,flare);
 const streak=new Section();
 for(const d of [-1,1]){
  streak.face(['#ff804b','#fff3a6','#ffbe59'],[d*.15,0,0],[0,.11,1],[0,-.11,1]);
 }
 const tracer=k.actor(field,'Cover fire',24,9,-5,streak);
 const duel=holdTheField(k,field,{hulk,rhodey,giant,titan:foe,distant,clash,muzzle,tracer,dive,knuckle,palm});
 const fieldLit=fieldPower(field,block);

 const snap=make(places.tony,'Tony’s last snap');
 const firstWave=enemyWave(k,snap);
 const tonyMount=k.node(snap,...landing.toArray(),'Tony’s approach');
 const tony=hero(k,tonyMount,'snap',1.42);
 tonyMount.rotation.order='YXZ';
 const armor=[];
 tony.traverse(o=>{
  const colours=o.geometry?.attributes?.color;
  if(colours)armor.push({colours,original:colours.array.slice(),lamp:o.material.isMeshBasicMaterial,
   eyes:o.parent.name==='Flight helmet'});
 });
 let lastWear=-1,lastDim=-1;
 const {hinge:tonyArm,grip:tonyGrip}=tony.userData.actingArm;
 const inlay=new Section();
 const hand=armoredGauntlet(k,tonyGrip,'Tony’s six Stones',.06,.43,.68,1.08,inlay),fist=hand.glove;
 const stones=k.actor(snap,'Six Stones between the armours',...landing.toArray(),inlay);
 const facets=stones.children[0];
 facets.material=facets.material.clone();
 const soaring=theFlight(snap,{course,stage,tony});
 const flightLit=flightPower(snap,{tony,fist,sockets});
 const pulse={value:0};
 const impulse=new Mesh(new PlaneGeometry(5.4,5.4),new ShaderMaterial({
  uniforms:{pulse},transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,
  vertexShader:`varying vec2 sparkUV; void main(){sparkUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 sparkUV;uniform float pulse;
   void main(){
    vec2 d=(sparkUV-.5)*2.;float angle=atan(d.y,d.x);
    float rim=1.-smoothstep(.011,.072,abs(length(d)-.75));
    float breaks=.36+.64*pow(max(.5+.5*sin(angle*8.+.4),0.),8.);
    float rays=pow(abs(cos(angle*3.+.4)),14.);
    float spark=1.-smoothstep(.02,.15+.62*rays,length(d));
    float crack=spark*pulse*pulse+exp(-16.*dot(d,d))*.66;
    gl_FragColor=vec4(mix(vec3(1.,.55,.19),vec3(1.,.98,.83),spark),pulse*(rim*breaks*.72+crack));
   }`
 }));
 impulse.name='Arc of Tony’s snap';impulse.userData.opticalOnly=true;impulse.raycast=()=>{};
 tonyGrip.add(impulse);
 const defeated=battleTitan(k,snap,'Thanos after Tony’s snap',45,0,-1,2.3,true),{figure:vanishing}=defeated;
 const {glove:gauntletShell}=armoredGauntlet(k,defeated.grip,'Thanos retains the gauntlet',0,.84,.23,1,null);
 const last=lastOnTheField(k,snap,defeated,gauntletShell);
 // Keep Tony's red armour distinct from the heavy glove across the gap.
 const plates=[];
 fist.traverse(o=>{
  if(!o.isMesh)return;
  o.material=o.material.clone();plates.push(o.material);
 });
 const choice=theChoice(snap,{stones,fist,hand,shell:gauntletShell,plates,sockets}),air={lean:0,nod:0};
 function reach(t,p,resolve,after){
  const withdraw=ramp(p,1.81,1.817),ready=1-withdraw;
  const extend=ramp(p,1.797,1.805),take=ramp(p,1.805,1.81);
  if(p<1.817){
   const {pos,pitch,turn,roll,brake}=approach(course,p);
   tonyMount.position.copy(pos);
   tonyMount.rotation.set(pitch,turn,roll);
   tony.rotation.y=.38*withdraw;
   tonyMount.rotation.y=(turn+TAU)*ready;
   tony.userData.helmet.rotation.set(-.83*pitch+.33*brake*ready,.52*withdraw,-.12*roll);
   tonyArm.rotation.set((-1.32+2.3*brake-.36*extend)*ready+.48*withdraw,
    -.19-.23*extend*ready,-.37*withdraw);
   fist.rotation.y=-1.12*extend*ready;
  }else{
   tonyMount.position.copy(landing);tonyMount.rotation.set(0,0,0);
   tony.userData.helmet.rotation.set(.19*Math.sin(resolve*Math.PI)+.51*after+air.nod,
    .52*(1-resolve)+.24*resolve-.34*after,.06*resolve+.2*after);
  }
  // The body is where it belongs, so the legs can find their feet.
  if(p>=1.81&&!after){const W=stage.clock.at(p);soaring.sways(W,tonyMount);soaring.stands(W)}
  for(const plate of plates)plate.color.setRGB(1,1-.88*ready,1-.72*ready).multiplyScalar(1-.67*after);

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
  const crossing=Math.sin(Math.PI*take);
  stones.position.z+=1.25*crossing;
  stones.position.y+=.54*crossing;
  const charge=ramp(p,1.831,1.847),burnout=ramp(p,1.849,1.861);
  facets.material.color.setScalar((1+.8*crossing+.68*charge)*(1-.97*burnout));
 }
 const wave=theWave(snap,{stage,light,place:plot(course,stage,stands[7])});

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
    // A seam opens from the centre. Once the branch is chosen, pull the
    // luminous border apart and let the pilot see clean road beyond.
    float aperture=abs(uv.x-.5)-wake*.53;
    float seam=1.-smoothstep(.005,.033,abs(aperture));
    float arch=(1.-smoothstep(.75,.88,ring))*(1.-smoothstep(.0,.05,aperture));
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
    colour=mix(colour,vec3(1.,.82,.41),seam);
    float alpha=arch*smoothstep(0.,.27,wake)*(.22+.19*waves+side*.2+destination*(.14+.34*planet)+seam*.57)*smoothstep(0.,.09,uv.y);
    float edge=smoothstep(0.,.073,min(uv.x,1.-uv.x))*(1.-smoothstep(.95,1.,uv.y));
    gl_FragColor=vec4(colour,alpha*edge);
   }`
 }));
 veil.name='Loki’s visible timeline membrane';veil.position.set(0,15.5,0);veil.userData.opticalOnly=true;veil.raycast=()=>{};
 threshold.add(veil);

 const trunk=k.node(tree,0,0,-16,'Yggdrasil timeline frame');
 const jade='#73f5c8',mint='#bbffe9';
 let keep,branch;
 // The twin roots leave the road as clear as a real gateway; artery
 // branches braid over the roof, never obstruct the racing surface.
 for(const side of [-1,1]){
  const stem=[new Vector3(side*29,-15,12),new Vector3(side*24,5,7),new Vector3(side*32,16,2),new Vector3(side*26,29,-8),new Vector3(side*15,39,-15),new Vector3(0,45,-19)];
  k.rail(trunk,'#1c674f',stem,1.74,undefined,4);
  livingBoughs(k,trunk,stem,side);
  if(side===-1)branch=newBranch(course,tree,stem.at(-1).clone().add(trunk.position));
  for(let j=0;j<3;j++){
   const start=stem[j+2],end=start.clone().add(new Vector3(side*(24-j*2),13+j*3,-14-j*2));
   const fork=k.rail(trunk,j%2?mint:jade,[start,start.clone().lerp(end,.52).add(new Vector3(0,4,-4)),end],.81,undefined,3);
   if(side===-1&&j===2)keep=stageKeeper(k,tree,fork,start,end);
  }
 }
 const restore=restoration(k,{sky,scene,hulk,plant,hand,stones,impulse,pulse,sockets});
 const inStage=(obj,stage)=>stage.worldToLocal(obj.getWorldPosition(new Vector3()));
 return (t,p)=>{
  if(p<1.556||p>=1.708)duel.rest();
  restore(p);firstWave(p);
  const on=(g,a,b)=>g.visible=p>=a&&p<b;
  on(escarpment,1.329,1.889);
  // The second of the ride. With reduced motion every beat is one picture instead: the
  // armies, the great ones, the gates and what is loose in the wind all stand at its second,
  // and `there` is where the rider would be then.
  const S=escarpment.visible?secondAt(stage,t,p):0,there=t||!escarpment.visible?p:stage.clock.when(S);
  distant.fly(p);
  if(escarpment.visible){
   assemble(t,there,S);others(t,p,S);fly(course,p);runaway(S,t,p);
   // Whatever is loose moves in the same wind, and lies down under the same blows.
   const air=shock(S),gale=gloom(S);
   air.gust=.8*gale;
   for(const field of meadows)field.set(t,air);
   for(const cloth of capes)cloth.set(t);
   trodden.value=S;
   earth.line.visible=p<1.41;earth.relay.visible=p>=1.419&&p<1.5;earth.storm.visible=p>=1.545&&p<1.615;earth.field.visible=p>=1.615&&p<1.71;
  }
  on(line,1.329,1.395);on(relay,1.381,1.509);on(hammer,1.477,1.613);
  on(field,1.556,1.708);on(snap,1.674,1.893);on(memorial,1.889,1.922);on(tree,1.91,2.044);
  // The front of light and the armies it goes over keep one second. It hangs on the last
  // stand, which is there a little longer than the slope.
  if(escarpment.visible||snap.visible)wave(secondAt(stage,t,p));
  if(memorial.visible)floatRaft(t,p);
  on(threshold,1.973,2.043);keep(p);branch(p);
  veilUniform.wake.value=ramp(p,1.973,1.991)*(1-ramp(p,2.0,2.027));
  veil.scale.x=1+.86*ramp(p,1.997,2.004);
  veilUniform.flow.value=t?Math.min(2.044,p)*151:0;
  veilUniform.destination.value=ramp(p,1.980,1.992)*(1-ramp(p,1.997,2.004));
  if(line.visible){fight(S,t);lineLit(S,t)}
  if(relay.visible){
   const {high,seen}=pass(S,t);
   relayLit(S,t,seen);
   if(practical&&seen){
    gauntlet.localToWorld(practical.position.set(0,.5,1.6));
    practical.color.set(0xffbc70);practical.intensity=seen*(104-60*high);
   }
  }
  if(hammer.visible){storm(S,t,there,practical);stormLit(S,t)}
  if(field.visible){duel(S,t,there,practical);fieldLit(S,t)}
  if(snap.visible){
   // The army is gone before the wind reaches the Titan.
   const W=stage.clock.at(p);
   const press=ramp(p,1.837,1.847),release=ramp(p,1.847,1.851);
   // After the blast he catches himself once, then the knees give out.
   const resolve=ramp(p,1.817,1.839),buckling=ramp(p,1.853,1.862);
   const after=.33*buckling-.08*ramp(p,1.862,1.866)+.75*ramp(p,1.866,1.878);
   tony.rotation.y=.38*(1-resolve)-.16*resolve+.08*after;
   tony.rotation.z=.022*resolve-.96*after;
   breath(W,t,air);
   tony.rotation.x=.18*after-.12*Math.sin(Math.PI*buckling)+air.lean;
   soaring.legs(p);
   if(p>=1.817)kneel(tony,after);else tony.position.set(0,0,0);
   const dim=.58*ramp(p,1.865,1.872)-.14*ramp(p,1.872,1.875)+.56*ramp(p,1.875,1.888);
   if(lastWear!==after||lastDim!==dim){
    lastWear=after;lastDim=dim;
    for(const {colours,original,lamp,eyes} of armor){
     for(let i=0;i<original.length;i+=3){
      const gray=(original[i]*.30+original[i+1]*.50+original[i+2]*.20)*.78+.07;
      for(let j=0;j<3;j++)colours.array[i+j]=lamp?original[i+j]*(1-dim*(eyes?.99:.86)):
       original[i+j]+(gray-original[i+j])*after;
     }
     colours.needsUpdate=true;
    }
   }
   const spent=ramp(p,1.849,1.866);
   tonyArm.rotation.set(.48-.69*resolve+1.34*spent,-.19*(1-resolve)-.39*after,-.37*(1-resolve)+.19*after);
   fist.scale.setScalar(1.11+.42*resolve);
   // Keep the dorsal plates square to the camera through the release.
   fist.rotation.set(.19*resolve-.14*press,-.17*resolve+.23*press-.17*release,-.14*press);
   const arc=ramp(p,1.847,1.858);
   impulse.visible=p>=1.847&&p<1.858;
   pulse.value=(1-.87*arc);
   impulse.scale.setScalar(.87+1.08*arc);
   snapFingers(hand,press,release,after);
   if(impulse.visible){
    const contact=inStage(hand.fingerPad,tonyGrip);
    // The point of contact is on the palm side. Carry its flash
    // up the outside edge so the armour cannot hide the strike.
    impulse.position.copy(contact);
    impulse.position.z=Math.max(impulse.position.z,fist.position.z+fist.scale.z*.76);
   }
   if(p<ashGone)last.pose(W,t,p);
   last.leave(W,t,p<titanGone,p>=titanFade&&p<ashGone);
   reach(t,p,resolve,after);
   soaring.set(W,t,p);
   choice.set(W,secondAt(stage,t,p),t,ramp(p,1.805,1.81));
   flightLit(p,t);
   if(practical&&p>=1.798){
    stones.getWorldPosition(practical.position);
    practical.position.y+=1.25;
    // Warm while it is only the stones, clear when it is the light itself.
    practical.color.set(0xffb056).lerp(dawn,Math.min(1,arc*7));
    practical.intensity=14*ramp(p,1.798,1.805)*(1-ramp(p,1.809,1.816))+
     (7*press+52*arc)*(1-ramp(p,1.855,1.862));
   }
  }else choice.rest();
  armies(t,p);
 };
}

// The light over the field, by distance: top of the sky, the band above the
// hills, and the air between the ridges. The air stays lighter than the near
// ground, so each ridge stands clear of the one behind it.
const fieldLight=[
 [1.360,0x21132e,0xf47c48,0x935550],
 [1.500,0x271838,0xf08c55,0x8d5a5c],
 [1.556,0x0e1630,0x6d8fb6,0x4b5f80],
 [1.606,0x0e1630,0x6485ae,0x475b7c],
 [1.650,0x1c0e24,0xe0533c,0x7d4146],
 [1.700,0x1a1838,0xf6a66c,0x86606c]
].map(([at,...tones])=>({at,tones:tones.map(c=>new Color(c))})),shade=new Color();
function overField(sky,p){
 // Smoke hides the stars here. The sky only knows stars or none, so they go
 // out on the cut into the battle and come back on the cut into the last take.
 if(p>=1.337&&p<1.721)sky.dark.value=.34;
 const weight=ramp(p,1.335,1.395)*(1-ramp(p,1.702,1.721));
 if(weight<=0)return;
 const next=fieldLight.findIndex(g=>g.at>=p),j=next<0?fieldLight.length-1:Math.max(1,next);
 const a=fieldLight[j-1],b=fieldLight[j],mix=ramp(p,a.at,b.at);
 for(const [i,id] of ['topColor','midColor','haze'].entries())
  sky[id].value.lerp(shade.copy(a.tones[i]).lerp(b.tones[i],mix),weight*.9);
}

export function endgameScene(k,context){
 const run=stages(k,context),{sky,scene}=context,treeSky=timelineSky(context);
 const sun=scene?.children.find(o=>o.isDirectionalLight),fill=scene?.children.find(o=>o.isHemisphereLight);
 const warm=new Color(0xffddc8),cool=new Color(0xcddfff),smoke=new Color(0x6b4b63);
 const cold=new Color(0x291b38),red=new Color(0xeb7258), jade=new Color(0x3ca89b), ivory=new Color(0xffedce);
 const night=[0x060a18,0x24344f,0x1b2740].map(c=>new Color(c)),bright=new Color(0x9fc6ff);
 const [ebb,clear,quiet,mellow]=[[0x0b0716,0x63262e,0x2c1728],[0x7f9cb8,0xeef4f6,0xcdd6da],[0x262b37,0x858b95,0x646973],[0x343446,0xcfa587,0x85756f]].map(tones=>tones.map(c=>new Color(c))),gold=new Color(0xffcf9c);
 return (t,p)=>{
  run(t,p);treeSky(p);
  if(!sky||p<1.329||p>=2.044)return;
  const battle=ramp(p,1.329,1.39)*(1-ramp(p,1.891,1.931)),branch=ramp(p,1.898,1.96);
  sky.topColor.value.lerp(cold,battle*.76).lerp(jade,branch*.53);
  sky.midColor.value.lerp(red,battle*.55).lerp(jade,branch*.75);
  sky.haze.value.lerp(cold,battle*.5).lerp(jade,branch*.55);
  const lens=ramp(p,1.982,2)*(1-ramp(p,2,2.031));
  sky.topColor.value.lerp(jade,lens*.3);sky.midColor.value.lerp(ivory,lens*.11);
  // This section crosses the first circuit's blackout. Keep the key on
  // the flying suit without changing the grade before or after the battle.
  const flight=ramp(p,1.68,1.71)*(1-ramp(p,1.76,1.791));
  if(flight&&sun&&fill){
   sun.color.lerp(warm,flight);fill.color.lerp(cool,flight);
   sun.intensity+=(2.75-sun.intensity)*flight;
   // Low enough that the plates of his back still have a light and a dark side.
   fill.intensity+=(1.5-fill.intensity)*flight;
   sky.haze.value.lerp(smoke,flight*.83);
  }
  // Once the lens is behind him the sun is too, and red in full sun is one flat red.
  if(sun)sun.intensity*=1-.66*ramp(p,1.757,1.768)*(1-ramp(p,1.788,1.798));
  overField(sky,p);
  // The day goes out before the storm answers, and what comes down lights all of it.
  const S=p>1.55&&p<1.61?t?second(context.course,p):heldAt(p):0,dusk=S?gloom(S):0,strike=S?struck(S,3):0;
  if(dusk||strike){
   for(const [id,tone,k] of [['topColor',night[0],.72],['midColor',night[1],.74],['haze',night[2],.6],['sunColor',night[1],.66]])sky[id].value.lerp(tone,dusk*k).lerp(bright,strike*.2);
   if(sun&&fill){sun.intensity*=1-.74*dusk;fill.intensity*=(1-.5*dusk)*(1+1.3*strike);fill.color.lerp(bright,.6*strike)}
  }
  // The day goes down while the stones wake, so that they are what lights this place.
  if(p>1.81&&p<1.85){
   const low=gathering(second(context.course,p));
   for(const [i,id] of ['topColor','midColor','haze'].entries())sky[id].value.lerp(ebb[i],.66*low);
   sky.sunColor?.value.multiplyScalar(1-.45*low);
   if(sun&&fill){sun.intensity*=1-.5*low;fill.intensity*=1-.36*low}
  }
  // The front of clear light goes over, and takes the red out of the air with it. What is left
  // is grey, and after a while a little warm.
  if(p>1.846&&p<1.9){
   const W=second(context.course,p),light=sheen(t?W:heldAt(p)),grey=hush(W),mild=warmth(W);
   for(const [i,id] of ['topColor','midColor','haze'].entries())
    sky[id].value.lerp(quiet[i],.86*grey).lerp(mellow[i],.62*mild).lerp(clear[i],[.8,.86,.84][i]*light);
   if(sun&&fill){
    sun.color.lerp(quiet[1],.7*grey).lerp(gold,.75*mild);fill.color.lerp(clear[1],.5*grey+.4*light);
    sun.intensity*=1-.3*grey+.35*mild;fill.intensity*=1+1.1*light+.1*grey;
   }
  }
  if(scene?.fog){
   scene.fog.color.copy(sky.haze.value);scene.fog.density+=battle*.00045;
   scene.fog.density+=(.0028-scene.fog.density)*flight;
  }
 };
}
