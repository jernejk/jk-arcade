// 1.76 to 1.881 · The last one on the field.
//
// He stands there, breathes, and holds up the gauntlet that is empty now. When the light has
// gone over him he looks round, and behind him an army is turning into dust. Then his knees
// give way. He sits down on the bare ground, heavily, one forearm over his knee, and goes as
// the last of all of them: slowly, with the wind. What is left is a drift of ash with some
// glow in it, and after a while the wind takes that too.
//
// Everything is keys on the clock of the ride (seconds from 1.329 on). His feet stay where
// they were planted, and the legs are solved from them. Lengths are in units of the figure,
// from the soles up; places are metres in the frame of the last stand.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {at} from './finale-blows.mjs';
import {clamp,reach,soft,swell,track,within} from './finale-rig.mjs';
import {ramp} from './route-doom.mjs';
import {spot} from './spots.mjs';
import {rand} from './tracks.mjs';
import {unmake} from './unmake.mjs';

const {sin,cos,sqrt,max,PI}=Math,TAU=PI*2;
// The light is with him, he is on the ground, the wind has him, and nothing is left of him.
export const sits=83.42,goes=[83.6,88.4];
const lit=at.snap+.44,yaw=-.22,seat=new T.Vector3(0,3.09,.07),up=new T.Vector3(0,1,0);
const facing=new T.Vector3(sin(yaw),0,cos(yaw));

// How far the hips are down and back. He leans away from it, gives a little in the knees,
// holds on for a moment, and then he falls the last part.
const drop=track([lit-.1,0],[lit+.25,.07,'spent'],[82.1,.04],[82.62,.34],[sits,2.6,'blow'],[sits+.13,2.5,'spent'],[sits+.36,2.6]);
const back=track([82.02,0],[82.62,.34],[sits,1.95],[sits+.4,1.99]);
const bow=track([lit-.06,0],[lit+.26,-.11,'spent'],[82.2,-.02],[83.1,.3],[sits+.1,.38],[sits+.42,.16,'spent'],[84.3,.3],[86.6,.4]);
const turn=track([81.45,0],[82.3,.4],[82.75,.38],[83.6,.08],[84.6,0]);
const roll=track([81.5,0],[82.4,-.035],[sits,.03],[sits+.5,.05]);
// Where he looks: at who has landed, at the gauntlet, up again when that hand goes up, over
// his shoulder, and in the end at nobody.
const look=track([68.4,0],[70,-.58],[72.3,-.58],[73.8,-.3],[77.2,-.3],[78.7,-.7],[lit-.06,-.7],[lit+.3,-.46,'spent'],[82.25,.95],[82.8,.95],[83.7,-.32],[85,-.2]);
const nod=track([69.2,0],[70.6,.12],[72.3,.16],[73.8,.38],[77.2,.34],[78.7,-.04],[lit-.06,-.04],[lit+.24,-.26,'spent'],[82.2,-.03],[83.3,.06],[sits+.14,.5,'blow'],[sits+.5,.34,'spent'],[84.8,.62]);
// The raised forearm sinks, the other one opens, and when he sits one lies over his knee and
// the other one props him up.
const raised=track([lit+.2,1],[82.6,.42]),opened=track([lit-.06,0],[lit+.26,.26,'spent'],[82.2,.1],[83,.34]);
const rest=track([82.9,0],[83.95,1]),prop=track([82.95,0],[sits,1,'blow']);

export function lastOnTheField(k,snap,rig,shell){
 const {figure,arm:guard,grip,shoulders,legs,head,fist}=rig,s=figure.scale.y,home=figure.position.clone();
 figure.rotation.order=head.rotation.order='YXZ';figure.rotation.set(0,yaw,0);
 const ankles=legs.map(({boot})=>within(snap,boot,new T.Vector3())),level=figure.quaternion.clone();
 const pelvis=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3(),pole=new T.Vector3(),q=new T.Quaternion();
 const outward=new T.Vector3(-.6,-.75,-.1),along=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),PI),armAsCast=fist.position.clone().normalize(),armLength=fist.position.length()*s;
 const pose=(S,t,p)=>{
  // Between breaths he keeps still while two hands meet at his wrist.
  const calm=1-.85*swell(S,68.4,69.4,71.6,72.6),alive=calm*(1-soft((S-lit)/2)),air=sin(t*1.45)*alive,shift=sin(t*.47)*alive;
  const down=drop(S),low=down/2.6;
  pelvis.copy(seat).multiplyScalar(s).applyAxisAngle(up,yaw).add(home).addScaledVector(facing,-back(S)*s);
  pelvis.x+=.17*shift;pelvis.y-=s*(down+(.05-.022*air)*(1-low));
  figure.rotation.set(bow(S)-.011*air,yaw+turn(S)+.02*shift,roll(S)+.01*shift);
  figure.position.copy(pelvis).sub(v.copy(seat).multiplyScalar(s).applyQuaternion(figure.quaternion));
  for(const [i,{side,leg,shin,boot}] of legs.entries()){
   reach(snap,figure,{arm:leg,fore:shin},boot,ankles[i],pole.set(side*(.1+.3*low),1.3*low,1),1,1);
   boot.quaternion.copy(q.copy(figure.quaternion).multiply(leg.quaternion).multiply(shin.quaternion).invert()).multiply(level);
  }
  head.rotation.set(nod(S)+.014*air,look(S)-.4*turn(S),0);
  // The arm with the gauntlet. It keeps its fingers up as long as he holds it up.
  const inspect=ramp(p,1.812,1.826)*raised(S),hold=ramp(p,1.766,1.798)*(1-ramp(p,1.81,1.817))+.74*inspect,lie=rest(S);
  shoulders[0].rotation.set(0,0,-.012*air);
  guard.rotation.set(-2.1*hold,.28*hold,-.32*hold);
  grip.quaternion.copy(guard.quaternion).invert();
  shell.rotation.z=.57*inspect*(1-lie);
  if(lie>0){
   // The elbow finds the knee, and the hand hangs down in front of it.
   within(snap,legs[0].shin,v).addScaledVector(facing,.74*s);v.x+=.12*s;v.y-=.02*s;
   reach(snap,figure,{arm:shoulders[0],fore:guard},grip,v,outward,lie);
   grip.quaternion.slerp(along,lie);
  }
  // The other one is cast in one piece, with a bend in it.
  shoulders[1].rotation.set(.04*air+.5*opened(S),0,opened(S)+.014*air);
  const lean=prop(S);
  if(lean>0){
   within(snap,shoulders[1],v);
   const far=sqrt(max(0,armLength**2-(v.y-.4)**2)),c=cos(figure.rotation.y),n=sin(figure.rotation.y);
   // Out to the side and a little behind him.
   v.set(v.x+far*(.88*c-.47*n),.4,v.z+far*(-.88*n-.47*c));
   figure.worldToLocal(snap.localToWorld(v)).sub(shoulders[1].position).normalize();
   shoulders[1].quaternion.slerp(q.setFromUnitVectors(armAsCast,v),lean);
  }
 };
 // He comes apart sitting, so that is how he is measured.
 pose(84.6,0,1.863);
 const body=unmake(figure,{flakes:1500,seed:41,wind:[11,6.5,6.5],ember:'#ffa55c',ash:0x6a5d68,crumb:.62,size:.46,rough:.42,life:.57,swirl:2.3});
 // The flakes are on their way for longer than he is there to be seen.
 const ash=k.node(snap,0,0,0,'Thanos breaks into ash');ash.userData.dynamic=true;ash.visible=false;
 const loose=body.flakes.map(flake=>{const part=flake.parent;ash.add(flake);flake.matrixWorldAutoUpdate=false;return [flake,part]});
 const drift=heap(k,ash),wind=unmake(drift.node,{flakes:460,seed:43,wind:[13,2.6,8.2],ember:'#ff8a3c',ash:0x81767b,crumb:.5,size:.32,rough:.75,life:.8,swirl:1.8});
 const embers=drift.node.children.filter(o=>o.isMesh&&o.material.isMeshBasicMaterial),glow=spot('#ff9a50',38,snap);
 return {pose,
  // `there` and `flying` say when he and the ash may be seen.
  leave(S,t,there,flying){
   figure.visible=there;ash.visible=flying;glow.power=0;
   const u=clamp((S-goes[0])/(goes[1]-goes[0]));
   body.set(flying?u:0,t);
   if(!flying)return;
   snap.updateWorldMatrix(true,false);figure.updateMatrixWorld(true);
   for(const [flake,part] of loose)flake.matrixWorld.copy(part.matrixWorld);
   // It heaps up under him as he goes.
   const grown=soft((S-84)/2.5),hot=grown*(1-soft((S-86.3)/2.3));
   drift.node.scale.set(.55+.45*grown,max(.001,grown),.55+.45*grown);
   for(const o of embers)o.material.color.setScalar(.15+1.6*hot);
   wind.set(clamp((S-87)/2.45),t);
   glow.power=1.05*swell(S,goes[0]+.2,84.9,86.2,88.6);
   if(glow.power>.001)snap.localToWorld(glow.position.set(45.4,3.6,-2.2));
  }};
}

// A low drift where he sat. The wind has drawn it out: steep on the side it comes from, and
// on the other one it runs out into the earth without an edge.
function heap(k,parent){
 const s=new Section(),next=rand(97),n=15,lee=1.23,rings=[[1,0,0x43363f],[.72,.3,0x52464f],[.44,.74,0x6b6067],[.2,1,0x7d7277],[.05,.94,0x776c71]];
 const rows=rings.map(([r,h,tone],j)=>Array.from({length:n},(_,i)=>{
  const t=(i+.5*(j%2)+.5*(next()-.5))/n*TAU,far=r*(2.5+3.4*max(0,cos(t-lee))**2)*(.8+.4*next()),shift=-1.1*(1-r);
  return {at:[far*cos(t)+shift*cos(lee),.86*h*(.82+.36*next())-.06,far*sin(t)+shift*sin(lee)],tone};
 }));
 const face=(...p)=>{const k=.9+.2*next();s.face(p.map(({tone})=>[16,8,0].reduce((c,b)=>c|Math.min(255,Math.round((tone>>b&255)*k))<<b,0)),...p.map(o=>o.at))};
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
  const a=rows[j-1],b=rows[j],l=(i+1)%n;
  if(j%2){face(a[l],a[i],b[i]);face(a[l],b[i],b[l])}else{face(a[i],b[i],b[l]);face(a[l],a[i],b[l])}
 }
 // What still glows lies in the folds.
 for(let i=0;i<20;i++){
  const p=rows[1+i%4][(next()*n)|0].at,o=rows[1+(i+1)%4][(next()*n)|0].at,m=.2+.6*next(),[x,y,z]=p.map((v,j)=>v+(o[j]-v)*m*(j===1?.5:.35)),w=.07+.13*next(),a=next()*TAU;
  s.face(i%3?'#ff7a2c':'#ffc070',[x+w*cos(a),y+.05,z+w*sin(a)],[x+w*cos(a+2.4),y+.06,z+w*sin(a+2.4)],[x+w*1.6*cos(a+4.2),y+.08,z+w*1.6*sin(a+4.2)]);
 }
 return {node:k.actor(parent,'What is left of him',45.8,0,-4.2,s)};
}
