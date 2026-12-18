// The battle is a sequence of practical, original low-poly tableaux. These
// don't add track forks or a second simulation; each has its own literal staging.
import {Color,Vector3,DoubleSide,Mesh,PlaneGeometry,ShaderMaterial} from './three.mjs';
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
const takes=[
 [1.342,1.379,places.line,37,[10,10,54],[15,12,41],[35,9,0],50,77],
 [1.423,1.485,places.relay,0,[1,17,104],[-2,14,78],[0,11,0],48,71],
 [1.552,1.602,places.hammer,33,[11,17,65],[13,17,59],[32,15,0],45,74],
 [1.628,1.67,places.field,38,[10,11,57],[11,14,52],[36,11,0],52,80],
 [1.819,1.889,places.tony,33,[7,11,49],[13,13,45],[32,11,1],48,77],
 [1.91,1.951,places.tree,0,[2,14,133],[-4,18,89],[0,29,0],54,80]
];
function pose(course,take,p){
 const [a,b,at,,eye,end,look,fov,portraitFov]=take,f=course.point(at);
 const r=new Vector3(f.right.x,0,f.right.z).normalize(),d=new Vector3(f.forward.x,0,f.forward.z).normalize();
 const point=([x,y,z])=>f.p.clone().addScaledVector(r,x).addScaledVector(d,-z).add(new Vector3(0,y,0)).toArray();
 return {t:ramp(p,a,b),eye:point(eye),end:point(end),look:point(look),fov,portraitFov};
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
function actor(k,parent,label,x,y,z,c,s=1){
 const g=k.node(parent,x,y,z,label),p=new Section();
 g.userData.dynamic=true;g.scale.setScalar(s);
 // Faceted bevels establish knees, boots, shoulder plates and helmet; this
 // is actual shallow 3-D geometry, not character sprites over the road.
 p.block(c,-.66,1.6,.08,1.04,3.2,1.38);p.block(c,.66,1.67,-.11,1.04,3.34,1.38);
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
  p.beam(c,[side*1.64,5.09,.27],[side*2.39,3.58,.44],.95,.74);
  p.block(colors.ink,side*.65,.34,.36,1.03,.62,1.54);
 }
 k.faces(g,p);return g;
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
  const silhouette=actor(k,relay,name,x,0,z,c,1.65);silhouette.rotation.y=-Math.sign(x)*.7;runners.push(silhouette);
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
  const g=silhouette;
  const hand=new Section();hand.beam(c,[Math.sign(x)*1.55,4.8,0],[-Math.sign(x)*.8,6.24,1.38],.69,.49);k.faces(g,hand);
 }
 const {glove:gauntlet}=armoredGauntlet(k,relay,'The stones change hands',-28,8,14,1.9);

 const hammer=make(places.hammer,'Steve catches Mjolnir');
 plinth(k,hammer,0x38475a,33,0,25);
 const steveMount=k.node(hammer,32,0,1);
 const steve=hero(k,steveMount,'defend',1.33);
 const lift=new Section();lift.beam(colors.blue,[2.55,10.32,.55],[5.45,13.37,2.13],.9,.64);k.faces(steve,lift);
 const iron=new Section();iron.block(0x99c9df,0,3.04,0,2.8,1.62,1.35);iron.block(0x704545,0,1.71,0,.52,2.05,.57);
 const club=k.actor(hammer,'Mjolnir comes to Steve',44,13,0,iron);

 const field=make(places.field,'The team holds the field');
 plinth(k,field,0x403950,34,0,28);plinth(k,field,0x394150,-34,0,28);
 for(const [i,[x,c]] of [[-35,colors.rust],[-28,colors.blue],[28,colors.ice],[38,colors.teal]].entries())
  actor(k,field,'Team in silhouette',x,0,(i-2)*5,c,1.7);
 const giant=actor(k,field,'Ant-Man towers over the field',48,0,-16,colors.red,3.8);
 const foe=actor(k,field,'Thanos held back',35,0,4,colors.purple,1.75);

 const snap=make(places.tony,'Tony’s last snap');
 plinth(k,snap,0x4c4554,33,2,32);
 const tonyMount=k.node(snap,29,0,4);
 const tony=hero(k,tonyMount,'snap',1.42);
 const hand=armoredGauntlet(k,tony,'Tony’s six Stones',2.86,11.43,6.52,.81),fist=hand.glove;
 const vanishing=actor(k,snap,'Thanos after Tony’s snap',45,0,-1,colors.purple,2.3);
 const vertices=new Section();
 for(let j=0;j<25;j++){const a=j*2.39,r=j%7*.57; vertices.face(j%2?colors.amber:colors.rose,
  [Math.cos(a)*r,j%8*1.48,Math.sin(a)*r],[Math.cos(a)*r+.22,j%8*1.48+.1,Math.sin(a)*r],[Math.cos(a)*r,j%8*1.48+.32,Math.sin(a)*r+.18]);}
 const brass=new Section();
 brass.block(colors.amber,0,5.45,.86,3.1,.53,.22);brass.block(colors.amber,0,3.28,.86,1.7,.38,.25);
 k.faces(vanishing,brass);
 const ash=k.actor(snap,'Thanos breaks into ash',45,2,-1,vertices);

 const tree=make(places.tree,'Loki’s branching road');
 const threshold=make(2.0,'The unfamiliar branch threshold');
 const veilUniform={wake:{value:0},flow:{value:0}};
 const veil=new Mesh(new PlaneGeometry(35,31),new ShaderMaterial({
  uniforms:veilUniform,transparent:true,depthWrite:false,side:DoubleSide,
  vertexShader:`varying vec2 windowUV; void main(){windowUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 windowUV;uniform float wake,flow;
   void main(){
    vec2 uv=windowUV;
    float ring=length((uv-vec2(.5,.22))*vec2(1.63,1.04));
    float arch=1.-smoothstep(.75,.88,ring);
    float loom=sin(uv.x*22.+sin(uv.y*16.+flow)*1.91+flow*2.1);
    float waves=.42+.45*smoothstep(-.2,.82,loom);
    float side=smoothstep(.34,.51,abs(uv.x-.5));
    gl_FragColor=vec4(mix(vec3(.04,.18,.35),vec3(.6,.97,.82),waves),wake*arch*(.25+.22*waves+side*.2)*smoothstep(0.,.09,uv.y));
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
 return (t,p)=>{
  const on=(g,a,b)=>g.visible=p>=a&&p<b;
  on(line,1.333,1.395);on(relay,1.413,1.491);on(hammer,1.547,1.608);
  on(field,1.605,1.68);on(snap,1.803,1.894);on(tree,1.855,2.044);
  on(threshold,1.973,2.043);
  veilUniform.wake.value=ramp(p,1.973,1.995)*(1-ramp(p,2.0,2.027));
  veilUniform.flow.value=t?Math.min(2.044,p)*151:0;
  if(line.visible)titan.position.y=7*(1-ramp(p,1.346,1.363));
  if(relay.visible){
   const q=Math.min(2.999,3*ramp(p,1.433,1.484)),i=Math.floor(q),u=q-i;
   gauntlet.position.copy(runners[i].position).lerp(runners[i+1].position,u);
   gauntlet.position.y=12+9*Math.sin(Math.PI*u);gauntlet.rotation.y=t?u*TAU:0;
  }
  if(hammer.visible){
   const u=ramp(p,1.557,1.576);club.position.set(57-17.7*u,31-13.1*u,14-11.1*u);
   club.rotation.z=t?(1-u)*2.29:.12;club.rotation.y=.31;
  }
  if(field.visible){giant.rotation.z=.06*ramp(p,1.625,1.664);foe.rotation.x=.09*ramp(p,1.638,1.663);}
  if(snap.visible){
   const u=ramp(p,1.847,1.866);
   const press=ramp(p,1.837,1.847),release=ramp(p,1.847,1.851),tension=press*(1-release);
   fist.rotation.set(-.31*press,.18*release,-.14*press);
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
   vanishing.visible=p<1.859;vanishing.scale.setScalar(2.3-.45*u);
   ash.visible=p>=1.847;ash.scale.setScalar(.5+1.6*u);ash.position.y=2+u*8;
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
