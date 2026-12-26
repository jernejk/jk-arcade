import {carve} from './doom-cast-forms.mjs';
import {Vector3} from './three.mjs';
import {landed,lineGuards} from './doom-vanguard.mjs';
import {Section as Plain,TAU,sides,coats} from './city-geometry.mjs';
// Woven armour, skin and fur (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({
 iron:[0x202542,0x252433,0x26293a,0x303146,0x404258,0x525269],lacquer:[0xd33229,0xb13f33,0x911f2a],
 cloth:[0x273148,0x771d25],skin:[0xa66744,0x95523e],leather:[0x524042]}));
import {ramp} from './route-doom.mjs';
import {bind} from './vigil-bind.mjs';

const ink=0x221c32,slate='#34324a',obsidian='#252135',steambrown='#6a4451',red='#ee8061',
 copper='#d48159',amber='#fcd58e',cream='#ffe9bc',mint='#92eccc';
const pant=0x273148,fur=0x524042,ivory='#e5cfa3';

// The projector of the line guard once more, for hands of the captain's size: a grip
// block, and two prongs that lean towards each other round a light.
function projector(s){
 s.beam(0x202542,[0,0,-.42],[0,0,.5],.46,.36);
 for(const d of sides){
  s.beam(copper,[d*.21,0,.4],[d*.31,0,1.25],.13,.27);
  s.beam('#77ead9',[d*.31,0,1.25],[d*.16,0,1.62],.1,.18);
 }
 for(const d of sides)for(let i=0;i<4;i++){
  const q=i*TAU/4,r=q+TAU/4*d;
  s.face([amber,amber,cream],[.15*Math.cos(q),.15*Math.sin(q),.86],[.15*Math.cos(r),.15*Math.sin(r),.86],[0,0,.86+d*.26]);
 }
}

function landing(k,base,radius=18){
 const rock=new Section(),n=7;
 const ring=(r,y)=>Array.from({length:n},(_,i)=>[r*Math.cos(TAU*i/n),y,r*.78*Math.sin(TAU*i/n)]);
 const foot=ring(radius+3,-base.position.y-10),rim=ring(radius+1.5,-1.5),deck=ring(radius,0);
 rock.hull('#344b4a',foot,rim,false);
 rock.hull(0x596749,rim,deck,false);
 for(let i=0;i<n;i++)rock.face(i%2?0x677747:0x626e45,deck[i],deck[(i+1)%n],[0,0,0]);
 k.faces(base,rock);
}

function capsule(k,parent,lead){
 const body=new Section(),rim=(r,y)=>Array.from({length:6},(_,i)=>{
  const a=(i+.5)*TAU/6;return [r*Math.cos(a),y,r*Math.sin(a)];
 });
 const rows=[rim(3.2,-.4),rim(5.25,7),rim(5,28),rim(3.2,35),rim(1.4,38)];
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<6;i++){
  const n=(i+1)%6;
  body.face([slate,obsidian,steambrown,slate][(i+j)%4],rows[j][i],rows[j][n],rows[j+1][n],rows[j+1][i]);
 }
 for(let i=0;i<6;i++)body.face(steambrown,rows.at(-1)[i],rows.at(-1)[(i+1)%6],[0,40,0]);
 if(lead)for(const side of sides){
  body.face(slate,[side*4.2,4,0],[side*7.4,-.4,0],[side*6.9,27,0],[side*4.12,32,0]);
  body.face(steambrown,[side*5.74,11,.28],[side*6.47,11,.28],[side*6.36,22,.28],[side*5.57,24,.28]);
  body.face(red,[side*4.52,11,2.47],[side*4.83,11,2.47],[side*4.6,26,2.35],[side*4.29,27,2.35]);
 }
 k.faces(parent,body);
 const leaves=lead?sides.map(d=>{
  const g=k.node(parent,d*1.71,4,4.34,'Outrider capsule petal'),leaf=new Section();
  leaf.hull(slate,[[-1.78,0,0],[1.78,0,0],[1.62,21,0],[-1.62,21,0]],
   [[-1.78,0,.54],[1.78,0,.54],[1.62,21,.54],[-1.62,21,.54]],true);
  leaf.face(red,[-.12,3,.55],[.12,3,.55],[.12,18,.55],[-.12,18,.55]);
  k.faces(g,leaf);return g;
 }):[];
 const throat=new Section();
 throat.face('#231a25',[-3.48,3.8,4.35],[3.48,3.8,4.35],[3.19,25.4,4.35],[-3.19,25.4,4.35]);
 throat.face('#935248',[-1.35,6,4.4],[1.35,6,4.4],[.9,22,4.4],[-.9,22,4.4]);
 if(lead)k.faces(parent,throat);
 const jet=new Section();
 for(const side of sides){
  jet.face([cream,amber,red],[side*.1,0,.8],[side*2.12,0,.8],[side*.75,-15,1.1]);
  jet.face([cream,red,amber],[.8,0,side*2.12],[.8,0,side*.1],[1.1,-15,side*.75]);
 }
 const braking=k.actor(parent,'Outrider capsule braking flame',0,2,0,jet);
 return {leaves,braking};
}

function outrider(k,g,i){
 const s=new Section();
 s.hull(fur,[[-1.2,1.45,-1.3],[1.2,1.45,-1.3],[1.3,1.55,1.48],[-1.3,1.55,1.48]],
 [[-1.4,2.25,-1.14],[1.4,2.25,-1.14],[1.66,2.81,1.18],[-1.66,2.81,1.18]],true);
 s.beam(slate,[0,2.4,.9],[0,2.54,2.54],1.48,1.05);
 s.face(ivory,[-.46,2.39,2.56],[.44,2.39,2.56],[0,2.23,2.59]);
 for(const d of sides){
  s.face(amber,[d*.09,2.64,2.82],[d*.68,2.86,2.56],[d*.51,2.55,2.72]);
  s.face(ivory,[d*.2,2.4,2.76],[d*.7,2.49,2.66],[d*.45,1.82,2.85]);
  s.face(copper,[d*.2,2.8,.7],[d*.86,2.6,.22],[d*.75,3.8,-.37]);
 }
 k.faces(g,s);
 const legs=[];
 for(const d of sides)for(let j=0;j<3;j++){
  const leg=new Section(),front=j!==2,root=k.node(g,d*(front?1.18:.96),front?2.07:1.72,1.12-j*1.07);
  const x=d*(1.11+(front?.42:0)),z=front?(j===0?.67:.15):-.6;
  leg.beam(fur,[0,0,0],[x,-.57,z],.59,.4);
  leg.beam(slate,[x,-.57,z],[x+d*.33,-1.8,z+.88],.39,.22);
  leg.face(ivory,[x+d*.31,-1.68,z+.82],[x+d*.57,-1.66,z+.82],[x+d*.45,-1.83,z+1.42]);k.faces(root,leg);
  legs.push(root);
 }
 bind(k,g);
 return ({t,p})=>{
  const onset=.571+i*.0021;
  const run=ramp(p,onset,onset+.0085);
  g.visible=p>=onset&&p<.607;
  // Break left of the captains as the lens comes down behind the line.
  g.position.set((i?1:-1)*(1+3*run)-6.5*run,.14+.15*Math.abs(Math.sin(t*9+i)),3+8*run);
  g.rotation.y=(i?-.4:-.86)*run+.10*Math.sin(t*2.5+i);
  legs.forEach((leg,j)=>leg.rotation.x=(.46-.33*run)*Math.sin(t*9+j*Math.PI+i*.83));
 };
}

// Three strokes, .43 seconds apart at the pace of the ride.
const call=.5795,period=.0027;
function stroke(p){
 const u=(p-call)/period;
 return u>=0&&u<3?u%1:0;
}

function fighter(k,base,col,accent,style,j){
 const royal=style==='royal';
 const g=k.node(base,0,0,0,royal?'Panther leading the defense':'Dora Milaje captain');
 g.scale.setScalar(2.08);
 const s=new Section(),skin=royal?0x303146:0xa66744;
 carve(s,[royal?0x252433:0x771d25,col,col],[[1.12,.58,.45],[1.6,.55,.4],[2.45,.91,.55],[2.79,.66,.38]],6);
 carve(s,[skin,skin,royal?0x26293a:0x95523e],[[2.69,.29,.34,.13],[3.07,.55,.52,.11],[3.54,.53,.49,.04],[3.77,.29,.29]],6);
 // Separate eye planes and angled cheek plates keep the mask readable
 // when the line turns. The guard has a banded collar and red tabard.
 for(const d of sides){
  const p=(x,y,z)=>[d*x,y,z];
  s.face(royal?'#fff8df':ink,p(.06,3.19,.55),p(.42,3.32,.46),p(.31,3.13,.53),p(.09,3.10,.59));
  if(royal){
   s.face(0x15182a,p(.53,3.37,.1),p(.16,3.57,.3),p(.52,4.11,-.02));
   s.face(accent,p(.5,3.51,.13),p(.33,3.57,.29),p(.49,3.91,.08));
   s.face(0x525269,p(.4,3.11,.42),p(.15,2.82,.44),p(.03,3.05,.64));
   s.face(accent,p(.26,3.32,.5),p(.44,3.53,.35),p(.15,3.31,.52));
   for(let i=0;i<3;i++){
    const x=.058+i*.206,y=2.37+i*.12;
    s.face(accent,p(x,y,.52),p(x+.19,y+.082,.48),p(x+.06,y-.27,.54));
   }
  }else{
   s.face(0x78402e,p(0,3.26,.61),p(.12,3.04,.64),p(0,3.03,.68));
   s.face(0x81232e,p(0,2.91,.58),p(.17,2.92,.51),p(0,2.855,.57));
   s.face(0x911f2a,p(.11,1.72,.38),p(.55,1.61,.34),p(.76,.59,.57),p(.34,.88,.55));
   s.face(accent,p(.25,2.4,.5),p(.83,2.66,.29),p(.59,2.18,.46));
   s.face(0xffab51,p(.2,2.1,.49),p(.73,2.36,.38),p(.45,1.84,.43));
  }
  s.face(royal?0x404258:0xb13f33,p(.51,1.7,.27),p(.7,2.08,.3),p(.14,1.59,.42));
 }
 s.drum(accent,0,1.41,0,.61,.6,.15,6);
 if(!royal)for(let i=0;i<3;i++)
  s.drum(i===1?copper:accent,0,2.59+.085*i,0,.57-i*.072,.52-i*.072,.075,7);
 k.faces(g,s);
 // A contact shadow under the moving feet, with its own fixed ground plane.
 const shade=new Section(),rim=i=>[2.75*Math.cos(i*TAU/10),0,1.9*Math.sin(i*TAU/10)];
 for(let i=0;i<10;i++)shade.face([0x343b2d,0x575f42,0x575f42],[0,0,0],rim(i),rim(i+1));
 const contact=k.actor(base,'Feet on the ridge',0,.018,0,shade);
 let tool,grip;
 const limbs=sides.map(d=>{
  const leg=k.node(g,d*.36,1.23,0,royal||d>0?'':'The captain’s stamping leg'),arm=k.node(g,d*.78,2.67,0);
  const pose=new Section(),action=new Section();
  pose.beam(pant,[0,0,0],[d*.04,-.70,.16],.52,.45);
  pose.beam(col,[d*.04,-.70,.16],[d*.06,-1.1,-.18],.42);
  pose.block(obsidian,d*.06,-1.11,.06,.52,.24,.81);k.faces(leg,pose);
  action.beam(col,[0,0,0],[d*.28,-.69,.23],.55,.43);
  action.beam(royal?0x45465c:accent,[d*.28,-.69,.23],[d*.3,-1.12,.45],.35,.27);
  action.block(royal?0x1c1c35:skin,d*.31,-1.16,.49,.37,.42,.42);
  action.face(accent,[d*.18,-.11,.23],[d*.44,-.36,.24],[d*.18,-.41,.38]);
  if(d===1&&style==='guard'){
   const shape=new Section();projector(shape);
   tool=k.actor(g,'The captain’s projector',1.09,1.5,.49,shape);
   grip=new Vector3(.31,-1.16,.49);
  }
  k.faces(arm,action);return [leg,arm];
 });
 bind(k,g);
 return (t,p)=>{
  const move=ramp(p,.565+j*.0008,royal?.587:call);
  const step=royal?t*6.5:move*TAU*2+1.62,brace=royal?ramp(p,.583,.590):ramp(p,.576,call);
  g.visible=p>=.556&&p<.6285;
  g.position.set((j-1)*6.3-3+3.5*move,.04+.14*Math.abs(Math.sin(step))*(1-brace),-4+j*1.25+9*move);
  contact.visible=g.visible;
  contact.position.x=g.position.x;contact.position.z=g.position.z;
  g.rotation.y=-.06+.29*move+.19*brace;
  for(let i=0;i<2;i++){
   const phase=Math.sin(step+i*Math.PI)*(1-brace);
   const tilt=.48*phase;
   limbs[i][0].rotation.x=tilt;
   // The rear edge of one boot takes the weight as the other swings.
   limbs[i][0].position.y=1.23*Math.cos(tilt)+.06*Math.sin(tilt)+.405*Math.abs(Math.sin(tilt))
    -g.position.y/g.scale.y+.28*Math.max(0,phase);
   limbs[i][1].rotation.x=-.51*phase-(royal?1.26:.58)*brace;
   limbs[i][1].rotation.z=(i?1:-1)*(royal?-.54*brace:.13);
  }
  if(tool){
   // One knee comes up with the projector. Both come down on the beat.
   const [boot]=limbs[0],arm=limbs[1][1],u=stroke(p);
   const lift=ramp(u,0,.36)*(1-ramp(u,.36,landed));
   const hit=ramp(u,.36,landed)*(1-ramp(u,landed+.06,.94));
   boot.rotation.x-=.5*lift;boot.position.y+=.32*lift;
   arm.rotation.x=-.5-.62*lift+.12*hit+.16*Math.sin(step)*(1-brace);
   arm.rotation.z=.13*(1-brace)-.1*brace;
   tool.position.copy(grip).applyQuaternion(arm.quaternion).add(arm.position);
   tool.rotation.set(-.72-.5*lift+.42*hit,-.14,0);
  }
 };
}

// The same projector and tabard as the vanguard on the next lap.
// Keep the feet on the ledge as each file advances to the front rank.
function borderRanks(defense){
 const file=lineGuards(defense,21,{name:'Wakandan guard line',cloth:[0x422a3b,0x273648],tabards:[0x289995,0xcf5945,0xcf5945]});
 const yaw=.13,c=Math.cos(yaw),s=Math.sin(yaw);
 // Front first, also when the lighter quality settings leave out the rear.
 const posts=Array.from({length:21},(_,i)=>{
  const j=i%7,r=Math.floor(i/7),row=1-r,x=(j-3)*4.1+row*1.25,z=.41*(j%2);
  // The back of the ledge tapers away at both ends. Shorten the
  // approach there so even the trailing heel starts on stone.
  const steps=r===2?[3,4,5,5,4,3,2][j]:r===1&&j===6?3:5;
  const scale=(.73+(j+2-r)%3*.047)*6.37/1.8;
  return {j,scale,walk:file.approach(steps,scale),duration:steps*.004,x:1.3+c*x+s*z,z:-4.7+3.7*row-s*x+c*z,
   stop:.577+r*.001,delay:.00038+.00024*Math.abs(j-3)+.00019*r};
 });
 file.at.rotation.y=yaw;
 return (t,p)=>{
  file.begin();
  for(const {j,walk,duration,x,z,scale,stop,delay} of posts){
   const left=walk*(1-ramp(p,stop-duration,stop));
   file.at.position.set(x-s*left,0,z-c*left);file.at.scale.setScalar(scale);
   const u=stroke(p-delay);
   if(left>0)file.march(j,left);
   else if(u)file.put(j,'beat',u);
   else file.put(j,'stand',0,'stand',file.beat('stand',t),ramp(p,call+3*period+delay,call+4*period+delay));
  }
  file.end();
 };
}

export function wakandaInvasion(k){
 const columns=[[.602,-61,1,.537,.57],[.617,-160,-38,.541,.575],[.635,-84,-58,.547,.582]];
 const pods=columns.map(([at,x,h,begin,dock],i)=>{
  const base=k.site(at,x,h);base.name='Wakanda forest capsule clearing';
  base.userData.dynamic=true;landing(k,base,20);
  const pod=k.node(base,0,0,0,'Descending Outrider drop capsule');
  const {leaves,braking}=capsule(k,pod,i===0);
  pod.scale.setScalar(i===0?1.32:2.1+i*.34);
  // The ship comes from 135 metres above its clearing. The ball round both has to reach there.
  for(const body of bind(k,base,{skip:o=>o===braking}))body.boundingSphere.radius+=150;
  const beasts=i===0?Array.from({length:2},(_,j)=>{
   const g=k.node(base,0,0,0,'Six-limbed Outrider');g.scale.setScalar(1.41);return outrider(k,g,j);
  }):[];
  return (t,p)=>{
   const altitude=(1-ramp(p,begin,dock))*135,rest=ramp(p,dock,dock+.006);
   base.visible=p>begin-.009&&p<.6285;
   pod.position.y=altitude;
   pod.rotation.z=.18*(1-ramp(p,begin,dock));
   const open=ramp(p,dock,dock+.004);
   leaves.forEach((leaf,j)=>leaf.rotation.set(.19*open,0,(j===0?1:-1)*.95*open));
   braking.visible=p>=begin&&p<dock-.001;
   braking.scale.y=Math.min(1,altitude/17)*(.75+.22*Math.sin(t*21+i));
   for(const run of beasts)run({t,p});
   pod.position.x=(1-ramp(p,begin,dock))*(i===1?14:-14);
   pod.rotation.x=-.13*(1-rest);
  };
 });
 const defense=k.site(.597,-38,-3);
 defense.name='Wakandan defense line'; defense.userData.dynamic=true;landing(k,defense,20);
 bind(k,defense);
 const ranks=borderRanks(defense);
 const troops=[
  fighter(k,defense,0x282739,'#ddd4eb','royal',0),
  fighter(k,defense,0xd33229,'#f2b657','guard',1)
 ];
 return (t,p)=>{
  for(const pod of pods)pod(t,p);
  defense.visible=p>=.551&&p<.6285;
  for(const march of troops)march(t,p);
  if(defense.visible)ranks(t,p);
 };
}
