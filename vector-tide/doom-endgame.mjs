// The battle is a sequence of practical, original low-poly tableaux. These
// don't add track forks or a second simulation; each has its own literal staging.
import {Color,Vector3,AdditiveBlending,DoubleSide,Mesh,PlaneGeometry,ShaderMaterial} from './three.mjs';
import {Section,TAU} from './city-geometry.mjs';
import {ramp} from './route-doom.mjs';
import {hero,carve} from './doom-cast-forms.mjs';

export const endgameChapters=[
 [1.329,1.359,'The line holds','Thanos comes down from the summit.', 'The battle · One line against Thanos'],
 [1.408,1.459,'Pass the gauntlet','Left, right, then left. The team clears a way together.', 'The gauntlet relay · Follow the gold'],
 [1.503,1.583,'Worthier than he knew','Steve catches Mjolnir and calls lightning.', 'Steve Rogers · Mjolnir answers'],
 [1.60,1.648,'Hold the field','The team keeps Thanos pinned long enough for Tony to reach him.', 'No retreat · Give Tony a moment'],
 [1.78,1.852,'I am Iron Man','He takes the Stones, turns to Thanos, and snaps.', 'Tony’s choice · One last snap'],
 [1.899,1.943,'The tree of time','A door opens between timelines. Loki keeps the branches alive.', 'Loki · There is more than one future'],
];
const cues=[[1.351,'rally'],[1.438,'pass'],[1.458,'pass'],[1.479,'pass'],[1.576,'mjolnir'],[1.632,'rally'],[1.847,'ironsnap'],[1.945,'roots']];
export const endgameCues=(from,to)=>cues.filter(([at])=>from<at&&at<=to).map(([,key])=>key);
export function endgameBeat(p){
 return p>=1.9?'branches':p>=1.846?'sacrifice':p>=1.775?'laststand':'battle';
}
const places={line:1.359,relay:1.459,hammer:1.583,field:1.648,tony:1.852,tree:1.947};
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
 [1.552,1.602,places.hammer,33,[11,19,61],[13,22,55],[34,17,1],45,75],
 [1.628,1.67,places.field,38,[10,11,57],[11,14,52],[36,11,0],52,80],
 [1.819,1.889,places.tony,33,[9,13,46],[14,12,40],[34,12,2],46,76],
 [1.91,1.951,places.tree,0,[2,14,133],[-4,18,89],[0,29,0],54,80]
];
function pose(course,take,p){
 const [a,b,at,,eye,end,look,fov,portraitFov]=take,f=course.point(at);
 const r=new Vector3(f.right.x,0,f.right.z).normalize(),d=new Vector3(f.forward.x,0,f.forward.z).normalize();
 const point=([x,y,z])=>f.p.clone().addScaledVector(r,x).addScaledVector(d,-z).add(new Vector3(0,y,0)).toArray();
 const aim=look.slice();
 if(at===places.relay){
  const {i,move}=relayTime(p),x=runnerMarks[i][0]*(1-move)+runnerMarks[i+1][0]*move;
  aim[0]=x*.47;
 }
 return {t:ramp(p,a,b),eye:point(eye),end:point(end),look:point(aim),fov,portraitFov};
}
export function endgameShot(course,p){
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
const hue=[0x68ec8b,0xa989ff,0x88e9ff,0xffbb6d,0xff7771,0xfff4a2];
function actor(k,parent,label,x,y,z,c,s=1,articulate=false){
 const g=k.node(parent,x,y,z,label),p=new Section(),limbs=[];
 g.userData.dynamic=true;g.scale.setScalar(s);
 // Faceted bevels establish knees, boots, shoulder plates and helmet; this
 // is actual shallow 3-D geometry, not character sprites over the road.
 if(!articulate){p.block(c,-.66,1.6,.08,1.04,3.2,1.38);p.block(c,.66,1.67,-.11,1.04,3.34,1.38);}
 p.hull(c,[[-1.21,3,-.83],[1.21,3,-.83],[1.21,3,.84],[-1.21,3,.84]],
  [[-1.8,5.68,-.8],[1.8,5.68,-.8],[1.8,5.68,.9],[-1.8,5.68,.9]]);
 if(c===colors.purple){
  carve(p,[0x754570,0xb471a0,0xb471a0,0x935483],[
    [5.52,.68,.7,.13],[5.77,.97,.79,.12],[6.23,1.03,.89,.12],[6.83,.95,.81,.07],[7.14,.62,.64,.03]
  ],8);
  p.beam(0x663b60,[-.74,6.45,.93],[.74,6.45,.93],.12,.12);
  for(const q of [-1,1]){
   p.beam(0xc38cae,[q*.1,6.33,.975],[q*.54,6.4,.887],.075,.054);
   p.beam(0x6d4366,[q*.21,5.76,.83],[q*.3,6.12,.96],.08,.079);
   p.beam(colors.amber,[q*1.28,5.59,-.13],[q*2.27,4.88,.12],.47,.41);
  }
  p.beam(0x553747,[-.47,6.04,.94],[.46,6.02,.95],.073,.072);
 }else{
  carve(p,c,[[5.55,.72,.67,.13],[5.82,.95,.83,.13],[6.58,1.02,.81,.08],[6.95,.75,.65,.05]],7);
  p.face(0x322e3b,[-.63,6.52,.86],[.64,6.52,.86],[.55,6.23,.94],[-.56,6.27,.94]);
 }

 for(const side of [-1,1]){
  if(!articulate){
   p.beam(c,[side*1.64,5.09,.27],[side*2.39,3.58,.44],.95,.74);
   p.block(colors.ink,side*.65,.34,.36,1.03,.62,1.54);
   continue;
  }
  const upper=new Section(),lower=new Section(),stride=new Section();
  const elbow=[side*.43,-1.32,.35],wrist=[-side*.23,-2.24,.78];
  upper.beam(c,[0,0,0],elbow,.96,.73);
  lower.beam(c,[0,0,0],wrist.map((v,i)=>v-elbow[i]),.68,.58);
  stride.beam(colors.ink,[0,0,0],[side*.28,-1.41,.30],.91,.76);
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
function armoredGauntlet(k,g,name,x,y,z,scale=1){
 const palm=new Section(),ochre=0xbf7c46,dark=0x572b27,gold=0xffc475;
 palm.hull(gold,[[-.48,-1,-.37],[.46,-1,-.37],[.47,-1,.31],[-.5,-1,.31]],
  [[-.77,.47,-.35],[.72,.47,-.35],[.79,.47,.32],[-.74,.47,.32]]);
 palm.block(dark,0,-.74,0,1.2,.19,.77);
 palm.block(ochre,0,.68,0,1.51,.38,.76);
 palm.face(ochre,[-.58,-.54,.322],[.55,-.54,.322],[.7,.5,.322],[-.63,.5,.322]);
 for(let i=0;i<6;i++){
  const xx=-.5+i%3*.49,yy=-.11+Math.floor(i/3)*.39;
  palm.block(gold,xx,yy,.339,.3,.28,.14);
  palm.block(hue[i],xx,yy,.39,.25,.24,.17);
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
function stages(k,{group,course}){
 const make=(p,name)=>{const g=k.site(p);g.name=name;g.userData.dynamic=true;g.visible=false;return g;};
 const line=make(places.line,'Last stand below the mountain');
 plinth(k,line,0x414057,35,2,32);const titan=actor(k,line,'Thanos descends',43,0,1,colors.purple,2.28);
 actor(k,line,'Front line',26,0,1,colors.blue,1.48);actor(k,line,'Front line',34,0,6,colors.rust,1.55);

 const relay=make(places.relay,'Gauntlet relay across the landing');
 plinth(k,relay,0x29374b,-32,0,22);plinth(k,relay,0x29374b,32,0,22);
 const runners=[];
 for(const [i,[x,z,c,name]] of [[-29,16,colors.teal,'Valkyrie'],[28,10,colors.red,'Wanda'],[-28,-8,colors.blue,'Captain Marvel'],[30,-14,colors.ink,'Shuri']].entries()){
  const silhouette=actor(k,relay,name,runnerMarks[i][0],0,runnerMarks[i][1],c,1.55,true);silhouette.rotation.y=-Math.sign(x)*.7;runners.push(silhouette);
  const traits=new Section();
  if(name==='Valkyrie'){
   traits.block(0x7181ad,0,4.8,.94,1.9,.37,.13);
   traits.beam(colors.white,[-2.6,3.2,-.02],[-3.1,7.66,1.26],.36,.31);
   traits.hull(0x4f5479,[[-1.7,2,-1.1],[1.4,2,-1.1],[.1,5.8,-.7]],
    [[-1.7,2,-1.3],[1.4,2,-1.3],[.1,5.8,-.9]]);
  }else if(name==='Wanda'){
   traits.face(0xa62949,[-1.09,6.92,.99],[-.65,7.76,1],[0,7.31,1.25],[.67,7.76,1],[1.11,6.92,1]);
   traits.hull(0x7f253f,[[-1.73,1,-1.05],[1.7,1,-1.05],[0,5.68,-.8]],
    [[-1.73,1,-1.2],[1.7,1,-1.2],[0,5.68,-.95]]);
   traits.drum('#ffa1b3',-2.2,4.6,1.1,.81,.81,.13,6);
  }else if(name==='Captain Marvel'){
   traits.face(0xd6ac59,[-1.6,5.78,1],[1.58,5.78,1],[0,4.36,1]);
   traits.block(0xaa383c,0,3.21,.9,2.63,.3,.25);
   traits.block(0xd6ac59,0,6.81,.18,1.5,.47,1.54);
  }else{
   for(const sign of [-1,1]){
    traits.block(0x817fa8,sign*2.2,3.54,.89,.91,.88,.93);
    traits.drum('#96f3fa',sign*2.24,3.16,1.35,.47,.47,.2,6);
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
 for(let i=0;i<7;i++)iron.block(i%2?0x956c60:0x45364a,0,-.59+i*.53,0,.76,.15,.69);
 iron.beam(0x63444e,[0,-.90,0],[.90,-1.42,.32],.21,.11);
 iron.beam(0x63444e,[.90,-1.42,.32],[.28,-1.78,.26],.21,.11);
 const club=k.actor(hammer,'Mjolnir comes to Steve',44,13,0,iron);
 const surgeShape=new Section();
 const bolt=[[.3,4.6,.38],[2.2,9.2,.24],[-.3,12.5,.41],[1.9,17.5,.35],[.6,21.7,.47],[3.5,27.5,.38]];
 for(let i=1;i<bolt.length;i++){
  surgeShape.beam(colors.ice,bolt[i-1],bolt[i],.31*(1-i*.11));
  if(i%2)surgeShape.beam(colors.white,bolt[i],bolt[i].map((n,k)=>n+[-3.8,3.2,1.43][k]),.13);
 }
 const surge=k.actor(club,'Lightning answers Mjolnir',0,0,0,surgeShape);

 const field=make(places.field,'The team holds the field');
 plinth(k,field,0x403950,34,0,28);plinth(k,field,0x394150,-34,0,28);
 const team=[[-35,colors.rust],[-28,colors.blue],[28,colors.ice],[38,colors.teal]].map(([x,c],i)=>
  actor(k,field,'Team holds the line',x,0,(i-2)*5,c,1.7));
 const giant=actor(k,field,'Ant-Man towers over the field',48,0,-16,colors.red,3.8);
 const suit=new Section();
 suit.beam(colors.ice,[-.72,6.35,.88],[-.12,6.24,.97],.23,.12);
 suit.beam(colors.ice,[.72,6.35,.88],[.12,6.24,.97],.23,.12);
 for(const side of [-1,1])suit.beam(0x9eafc5,[side*.73,6.62,.48],[side*.91,7.50,.21],.31,.22);
 suit.block(0x343648,0,4.42,.88,2.47,1.15,.37);
 suit.beam(colors.rose,[-.78,4.29,1.10],[.78,4.29,1.10],.15,.09);
 k.faces(giant,suit);
 const foe=actor(k,field,'Thanos held back',35,0,4,colors.purple,1.75);

 const snap=make(places.tony,'Tony’s last snap');
 plinth(k,snap,0x4c4554,33,2,32);
 const tonyMount=k.node(snap,29,0,4);
 const tony=hero(k,tonyMount,'snap',1.42);
 const {hinge:tonyArm,grip:tonyGrip}=tony.userData.actingArm;
 const hand=armoredGauntlet(k,tonyGrip,'Tony’s six Stones',.06,.43,.68,1.08),fist=hand.glove;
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
 const vanishing=actor(k,snap,'Thanos after Tony’s snap',45,0,-1,colors.purple,2.3);
 const vertices=new Section();
 for(let j=0;j<25;j++){const a=j*2.39,r=j%7*.57; vertices.face(j%2?colors.amber:colors.rose,
  [Math.cos(a)*r,j%8*1.48,Math.sin(a)*r],[Math.cos(a)*r+.36,j%8*1.48+.16,Math.sin(a)*r],[Math.cos(a)*r,j%8*1.48+.53,Math.sin(a)*r+.27]);}
 const brass=new Section();
 brass.block(colors.amber,0,5.45,.86,3.1,.53,.22);brass.block(colors.amber,0,3.28,.86,1.7,.38,.25);
 k.faces(vanishing,brass);
 const ash=k.actor(snap,'Thanos breaks into ash',45,2,-1,vertices);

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
  k.rail(trunk,0x326b67,stem,2.6,undefined,4);k.rail(trunk,jade,stem,.88,undefined,4);
  for(let j=0;j<4;j++){
   const start=stem[j+2],end=start.clone().add(new Vector3(side*(24-j*2),13+j*3,-14-j*2));
   k.rail(trunk,j%2?mint:jade,[start,start.clone().lerp(end,.52).add(new Vector3(0,4,-4)),end],.81,undefined,3);
  }
 }
 const loki=actor(k,tree,'Loki tending the branches',-28,34,-18,colors.teal,1.5);
 const horns=new Section();for(const side of [-1,1])horns.beam(colors.amber,[side*.53,6.7,.15],[side*1.12,8.73,.12],.42,.13);k.faces(loki,horns);
 const inStage=(obj,stage)=>stage.worldToLocal(obj.getWorldPosition(new Vector3()));
 return (t,p)=>{
  const on=(g,a,b)=>g.visible=p>=a&&p<b;
  on(line,1.333,1.395);on(relay,1.413,1.491);on(hammer,1.547,1.608);
  on(field,1.605,1.68);on(snap,1.803,1.894);on(tree,1.855,2.044);
  on(threshold,1.973,2.043);
  veilUniform.wake.value=ramp(p,1.973,1.995)*(1-ramp(p,2.0,2.027));
  veilUniform.flow.value=t?Math.min(2.044,p)*151:0;
  veilUniform.destination.value=ramp(p,1.980,1.994)*(1-ramp(p,2.0,2.010));
  if(line.visible)titan.position.y=7*(1-ramp(p,1.346,1.363));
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
   const incoming=ramp(p,1.557,1.576),catching=ramp(p,1.563,1.576),lift=eased(ramp(p,1.578,1.589));
   const recoil=.19*ramp(p,1.575,1.579)*(1-ramp(p,1.579,1.584));
   steve.rotation.y=-.24+.42*catching-.17*lift;
   steve.rotation.z=.08*catching-.1*lift;
   steveArm.rotation.set(-.12-.98*catching-1.45*lift+recoil,.05,.29+.17*lift);
   club.position.set(58,31,18).lerp(inStage(steveGrip,hammer),eased(incoming));
   club.rotation.set(.30*(1-incoming)-.19*lift,.3,(1-incoming)*3.64-.31+.26*lift);
   const charge=ramp(p,1.586,1.591)*(1-ramp(p,1.593,1.600));
   surge.visible=charge>.01;
   surge.scale.set(.8+charge*.23,.33+.67*charge,.82+charge*.3);
  }
  if(field.visible){
   const surge=ramp(p,1.626,1.643),yielding=ramp(p,1.641,1.662);
   giant.rotation.z=.04+.13*surge;
   for(const [i,g] of team.entries()){
    g.rotation.y=(i<2?1:-1)*(.52+.32*surge);
    g.rotation.z=(i<2?-1:1)*.19*surge;
   }
   foe.rotation.set(.25*yielding, -.33*surge,-.21*yielding);
   foe.position.z=4-2.9*yielding;
  }
  if(snap.visible){
   const u=ramp(p,1.847,1.866);
   const press=ramp(p,1.837,1.847),release=ramp(p,1.847,1.851),tension=press*(1-release);
   const resolve=eased(ramp(p,1.817,1.839)),after=eased(ramp(p,1.853,1.879));
   tony.rotation.y=.38*(1-resolve)-.16*resolve+.08*after;
   tony.rotation.z=.042*resolve+.13*after;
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
   vanishing.visible=p<1.863;
   vanishing.rotation.set(.19*u,-.22-.30*u,-.31*u);
   vanishing.position.y=-2*u;
   vanishing.scale.setScalar(2.3-.71*u);
   ash.visible=p>=1.847;ash.scale.setScalar(.5+1.82*u);
   ash.position.set(45+u*3.8,2+u*8,-1-u*2.7);
   ash.rotation.y=1.14*u;
  }
 };
}

export function endgameScene(k,context){
 const run=stages(k,context),{sky,scene}=context;
 const cold=new Color(0x291b38),red=new Color(0xeb7258), jade=new Color(0x3ca89b), ivory=new Color(0xffedce);
 return (t,p)=>{
  run(t,p);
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
