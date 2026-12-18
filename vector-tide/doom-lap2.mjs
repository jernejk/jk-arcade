// Alternate time-heist causeway. The pilot joins it continuously, then
// leaves from Loki's branch without restarting the renderer or audio.
import {Color,Vector3,Mesh,PlaneGeometry,ShaderMaterial,AdditiveBlending,DoubleSide} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {titanRig} from './doom-endgame.mjs';
import {doomMarks as m,ramp} from './route-doom.mjs';

export const lap2Finish=1.329;
export const lap2Chapters=[
 [1,1.023,'Through the gate','The gate opens onto a service causeway. The heist has begun.', 'Lap 2 · Off the old route'],
 [1.071,1.094,'Borrowed time','Stay low and follow the signals. This time we came for the Stones.', 'The time heist · Stay unseen'],
 [1.154,1.21,'The warning returns','The heist road climbs out of the docks. The mountain on the horizon is all too familiar.', 'A familiar warning · The mountain ahead'],
 [1.274,1.304,'The mountain','Tony recognizes the future he is trying to undo. Someone is waiting at the summit.', 'Tony’s vision · Now he knows the cost'],
];

export function lap2Shot(course,p){
 if(p<1.276||p>lap2Finish)return null;
 const f=course.point(1+m.warning),r=new Vector3(f.right.x,0,f.right.z).normalize();
 const d=new Vector3(f.forward.x,0,f.forward.z).normalize();
 const point=(x,y,z)=>f.p.clone().addScaledVector(r,x).addScaledVector(d,-z).add(new Vector3(0,y,0)).toArray();
 // Keep both foreground hands and the distant summit in a narrow phone
 // frame: arc across the scene, rather than pushing in toward the mound.
 return {t:ramp(p,1.276,lap2Finish),eye:point(9,14,59),end:point(14,20,58),look:point(47,22,7),
  fov:61,portraitFov:82};
}

export function lap2Views(course){
 return lap2Chapters.map(([begin,preview,title,hint,transition],i)=>{
  const f=course.point(preview),eye=f.p.clone().addScaledVector(f.forward,-29).addScaledVector(f.up,8);
  const end=f.p.clone().addScaledVector(f.forward,-18).addScaledVector(f.up,11);
  const look=course.point(preview+.017,0,8).p;
  const pose=i===3?lap2Shot(course,preview):{t:.5,eye:eye.toArray(),end:end.toArray(),look:look.toArray(),fov:55,portraitFov:72};
  return {...pose,begin,at:preview,preview,title,hint,transition,travel:true,lap:2};
 });
}

export function detourCamera(camera,course,pilot,reveals){
 const p=pilot.s/course.length-1;
 if(p<=.019||p>=.986)return;
 const portrait=camera.aspect<1,back=portrait?19:20,lag=reveals?(pilot.ride?.gap??0):0;
 const f=course.at(pilot.s-back-lag,pilot.x*.9);
 const ship=course.at(pilot.s,pilot.x,1.35).p;
 const dock=ramp(p,.074,.088)*(1-ramp(p,.112,.134));
 const target=course.at(pilot.s+34,pilot.x*.57+3*dock*(1-Math.min(1,Math.abs(pilot.x)/9)),5.5+1.2*dock).p.lerp(ship,.38);
 const eye=f.p.addScaledVector(f.up,6.1+Math.min(lag,8)*.15);
 const weight=ramp(p,.019,.034)*(1-ramp(p,.969,.986));
 const old=camera.position.clone().addScaledVector(camera.getWorldDirection(new Vector3()),40);
 const next=eye.clone().addScaledVector(target.sub(eye).normalize(),40);
 camera.position.lerp(eye,weight);
 camera.up.set(0,1,0);
 camera.lookAt(old.lerp(next,weight));
 camera.fov+=((portrait?74:62)-camera.fov)*weight;
}
export function lap2Scene(k,{sky,scene,group,course,memorial}){
 const sites=[];
 // Three sets of in-world field markers: gone from the dramatic first
 // pass, these direct the quiet heist without a subtitle or arrow wall.
 for(const [at,side,hue] of [[.034,-1,0x6ec8eb],[.223,-1,0xb2a8ff],[.263,1,0xffbe87]]){
  for(let i=0;i<3;i++){
   const g=k.site(1+at+i*.002,side*(20+i*.4),-2,true),s=new Section();
   g.userData.dynamic=true;
   const h=3+i*.8;
   s.block(0x182c44,0,h*.5,0,1.5,h,1.4);
   s.face(hue,[-.72,h-.7,.71],[.72,h-.7,.71],[.72,h+.4,.71],[0,h+.9,.71],[-.72,h+.4,.71]);
   k.faces(g,s);g.visible=false;sites.push(g);
  }
 }
 // A quiet heist happening at the docks: the lit canister is lowered
 // into a sled that slips behind the shelter. No tourist statue or captions
 // are needed to distinguish this from the open road on the first lap.
 const dock=k.site(1.112,31,0,true),yard=new Section(),cabinet=new Section();
 dock.name='Borrowed time · clandestine dock transfer';dock.userData.dynamic=true;
 yard.hull(0x213346,[[-10,-47,-15],[16,-47,-15],[16,-47,15],[-10,-47,15]],
  [[-11,0,-19],[17,0,-19],[17,0,16],[-11,0,16]],false);
 yard.face(0x49536d,[-11,0,-19],[-11,0,16],[17,0,16],[17,0,-19]);
 const steel=0x455c6d,nightBlue=0x293b50,lit='#83c9ce',ochre=0x916a48;
 for(const z of [-18,14]){
  yard.beam(steel,[10,0,z],[10,14,z],1.35);
  yard.beam(steel,[-8,0,z],[-8,14,z],1.35);
  yard.beam(steel,[-8.5,13.5,z],[11,13.5,z],1.2);
 }
 yard.beam(steel,[-1,14,-18],[-1,14,15],1.55);
 yard.face(lit,[-8.6,12.65,14.71],[10.6,12.65,14.71],[10.6,12.84,14.71],[-8.6,12.84,14.71]);
 yard.face('#eaba81',[-8.69,2,14.70],[-7.91,2,14.70],[-7.91,11.2,14.70],[-8.69,11.2,14.70]);
 yard.block(nightBlue,8,3.6,-10,13.5,7.1,13);
 yard.face(0x56667d,[1.2,7.15,-16.5],[14.8,7.15,-16.5],[14.8,8.3,-4],[1.2,8.3,-4]);
 for(const x of [2.6,8.9,12.1])yard.face(ochre,[x,1,-3.46],[x+.7,1,-3.46],[x+.7,5.7,-3.46],[x,5.7,-3.46]);
 yard.face('#e5bd85',[-7,.15,12],[-6,.15,12],[.96,.15,-6],[0,.15,-6]);
 k.faces(dock,yard);
 // The crane stays at the dock. The load and tray share a moving frame
 // which starts exactly on the crane's banked foundation.
 const carrier=k.site(1.112,31,0,true),tray=new Section();
 carrier.name='Loaded sled on the heist road';carrier.userData.dynamic=true;
 tray.block(steel,0,.62,0,5.5,.85,4.1);
 tray.face(lit,[-2.54,.68,2.07],[2.54,.68,2.07],[2.54,.92,2.07],[-2.54,.92,2.07]);
 const sled=k.actor(carrier,'Quiet extraction sled',-2,.09,8,tray);
 cabinet.beam(0x536c83,[0,0,0],[0,1.9,0],2.43,1.62);
 cabinet.face('#f8c879',[-.72,.38,.835],[.72,.38,.835],[.72,1.58,.835],[-.72,1.58,.835]);
 cabinet.face('#ffe0a7',[-.92,.54,-.5],[-.92,.54,.56],[-.92,1.43,.56],[-.92,1.43,-.5]);
 const cargo=k.actor(carrier,'Heist canister · loading',-2,8,8,cabinet);
 const hook=k.block(dock,steel,-2,12,8,.17,1,.17);
 const jets=new Section();
 for(const x of [-2,2]){
  jets.beam('#7cd7ed',[x,0,0],[x,-.92,2.2],.58,.36);
  jets.beam('#e2ffff',[x,0,0],[x,-.40,1.32],.36,.31);
 }
 const wake=k.actor(sled,'Sled lift jets',0,.52,2,jets);
 function extraction(p){
  const load=ramp(p,1.080,1.092),depart=ramp(p,1.093,1.109),lift=ramp(p,1.093,1.105);
  sled.position.set(-2+4.8*depart,.08,10-17*depart);
  cargo.position.copy(sled.position);cargo.position.y=8.3-7.19*load;
  const bottom=load<1?cargo.position.y+1.9:3.01+10.4*lift;
  hook.position.y=(bottom+13.8)*.5;
  hook.scale.y=13.8-bottom;

  // Slip through the back of the shelter, climb clear of the rail, then
  // cross the pilot's sightline. Break right over the last amber beacon.
  const clear=ramp(p,1.114,1.129),join=ramp(p,1.115,1.142);
  const cross=ramp(p,1.144,1.177),turn=ramp(p,1.18,1.215);
  const climb=ramp(p,1.212,1.24),leave=ramp(p,1.242,1.27);
  const at=1.112+(p-1.109)*ramp(p,1.109,1.118);
  const side=31-30*join-11*cross+16*turn-12*climb+32*leave;
  const height=15*clear-cross+5*climb-42*ramp(p,1.259,1.274);
  const f=course.at(at*course.length+10*join-12*cross+14*turn+44*leave,side,height);
  carrier.position.copy(f.p);carrier.quaternion.copy(f.q);
  carrier.rotateZ(.24*Math.sin(Math.PI*join)-.19*Math.sin(Math.PI*turn)-.34*Math.sin(Math.PI*leave));
  wake.visible=clear>0;
  wake.scale.set(1,clear,clear*(1.25+.8*leave));
 }
 const {figure:summit,arm:challenge,grip}=titanRig(k,memorial,'Thanos waiting at the summit',39,41.1,-5,1.86);
 summit.visible=false;
 k.block(grip,0x9d628a,0,-.16,.08,.91,.73,.87);
 k.block(summit,0x534461,0,-.22,0,4.4,1.24,3.7);
 // Use the same body, shield and planted front boot. The second visit is
 // an acting beat, not a second copy of the mountain or an outro title.
 const witness=memorial.getObjectByName('Tony beneath the mountain');
 const armor=witness.getObjectByName('warning'),helmet=witness.getObjectByName('Tony looks toward the fallen');
 const seated=witness.rotation.clone(),seatedAt=witness.position.clone(),lookBack=helmet.rotation.clone();
 const frontBoot=new Vector3(-2.45,3.44,7.46).multiplyScalar(armor.scale.x);
 const savedFoot=frontBoot.clone().applyEuler(seated),movedFoot=new Vector3();
 const reactor={value:0};
 const resolve=new Mesh(new PlaneGeometry(5.2,5.2),new ShaderMaterial({
  uniforms:{reactor},transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,
  vertexShader:`varying vec2 lightUV;void main(){lightUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 lightUV;uniform float reactor;
   void main(){
    float r=length((lightUV-.5)*2.);
    float glow=exp(-4.1*r*r)*(1.-smoothstep(.62,1.,r));
    float reactorEdge=1.-smoothstep(.03,.11,abs(r-.30));
    gl_FragColor=vec4(mix(vec3(.22,.65,1.),vec3(.85,.99,1.),reactorEdge),reactor*(.38*glow+.88*reactorEdge));
   }`
 }));
 resolve.name='Resolve lights Tony’s arc reactor';
 resolve.position.set(0,10,1.77);resolve.visible=false;
 resolve.userData.opticalOnly=true;resolve.raycast=()=>{};
 armor.add(resolve);

 // Low river terraces and lantern towers give the alternate deck a
 // legible horizon. Architecture transitions into the contested field.
 const stationLayer=k.node(group,0,0,0,'Detour banks and terraces');stationLayer.userData.dynamic=true;
 const moss=0x244654,deep=0x182b3b,leadMetal=0x526572;
 for(const [i,p] of [1.015,1.039,1.069,1.099,1.128,1.159,1.192,1.223,1.25,1.348,1.374,1.416,1.447,1.493,1.531,1.576,1.624,1.665,1.715,1.753,1.798,1.84,1.885,1.92].entries()){
  const field=p>=1.33,side=i%2?-1:1;
  if(p===1.099||p===1.128)continue;
  const g=k.site(p,side*(field?50:43),-6,true);
  stationLayer.attach(g);
  const s=new Section(),h=7+((i*7)%11);
  s.hull(i%3?deep:moss,[[-20,-28,-11],[22,-28,-11],[22,-28,11],[-20,-28,11]],
   [[-16,0,-12],[24,0,-12],[19,0,12],[-19,0,12]]);
  s.block(leadMetal,-2,-.35,0,42,.7,24);
  if(!field)for(const shift of [-8,8]){
   s.block(deep,shift,h*.5,0,4,h,4);
   s.block(leadMetal,shift,h+.22,0,5,.62,5);
   s.face(shift<0?'#4ac6c9':'#95f2cc',[shift-1.76,h*.74,2.03],[shift+1.76,h*.74,2.03],
    [shift+1.76,h*.84,2.03],[shift-1.76,h*.84,2.03]);
  }
  else{
   s.block(i%2?0x5b4c57:0x3a424c,-9,1.35,-3,14,2.7,5.1);
   s.block(0x485361,5,3.2,3,4,6.4,4.9);
   s.face(i%2?'#fba57a':'#a0afcb',[3.1,4.8,5.47],[6.9,4.8,5.47],[6.9,5.8,5.47],[3.1,5.8,5.47]);
  }
  k.faces(g,s);
 }
 const navy=new Color(0x19294a),teal=new Color(0x5facc2),violet=new Color(0x302344);
 const gold=new Color(0xffaf89),lead=scene?.children.find(o=>o.isDirectionalLight);
 return (t,p)=>{
  const signalled=p>1.014&&p<=lap2Finish;
  dock.visible=p>=1.035&&p<1.158;
  carrier.visible=p>=1.035&&p<1.274;
  if(carrier.visible)extraction(p);
  stationLayer.visible=p>=1&&p<2;
  summit.visible=p>=1.264&&p<=lap2Finish;
  const watch=ramp(p,1.279,1.302),raise=ramp(p,1.293,1.315);
  summit.rotation.y=-.91+.63*watch;
  challenge.rotation.set(-.38-.32*watch,0,-.16-2.35*raise);
  const remembering=ramp(p,1.281,1.295)*(1-ramp(p,1.302,1.312));
  const committing=ramp(p,1.301,1.318);
  if(p>=1.274&&p<1.363){
   // Let the spectator read 'sees the shield' before 'chooses to face
   // the summit'. Heel-to-toe weight transfer is tied to the front sole.
   witness.rotation.set(seated.x+.19*remembering+.31*committing,seated.y+.17*remembering-.17*committing,seated.z-.08*committing);
   movedFoot.copy(frontBoot).applyEuler(witness.rotation);
   witness.position.copy(seatedAt).add(savedFoot).sub(movedFoot);
   helmet.rotation.set(lookBack.x+.84*remembering-.35*committing,lookBack.y+.59*remembering-.49*committing,lookBack.z+.09*remembering);
   reactor.value=.31*committing+.67*ramp(p,1.305,1.317)*(1-ramp(p,1.319,1.326));
   resolve.visible=reactor.value>0;
  }else{
   witness.rotation.copy(seated);witness.position.copy(seatedAt);
   helmet.rotation.copy(lookBack);resolve.visible=false;
  }
  for(const g of sites)g.visible=signalled;
  if(!sky||p<.983)return;
  const shear=ramp(p,.983,1.019),recognition=ramp(p,1.233,1.305);
  // Previous scene colours are assigned first each frame, so both a
  // linear ride and a direct chapter seek get identical authored grading.
  sky.topColor.value.lerp(navy,shear*.93).lerp(violet,recognition*.54);
  sky.midColor.value.lerp(teal,shear*.68).lerp(gold,recognition*.32);
  sky.haze.value.lerp(navy,shear*.61).lerp(violet,recognition*.44);
  sky.dark.value=Math.max(sky.dark.value,shear*.45);
  if(lead)lead.color.lerp(teal,shear*.38).lerp(gold,recognition*.55);
  if(scene?.fog){scene.fog.color.copy(sky.haze.value);scene.fog.density+=shear*.00026+recognition*.00017;}
 };
}
