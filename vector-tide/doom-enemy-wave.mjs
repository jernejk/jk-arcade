import {Vector3} from './three.mjs';
import {Section as Plain,coats} from './city-geometry.mjs';
// Dull armour with bronze edges, on a pier of dark stone (see coats() in city-geometry.mjs).
const Section=Plain.dressed(coats({iron:[0x241d31,0x594354],bronze:[0x9e725c,0x896055],stone:[0x403446,0x322939,0x73505a,0x34283c,0x493849,0x543e4e]}));
import {ramp} from './route-doom.mjs';

const snapAt=1.847,clearAt=1.8548;

// Section owns three or four vertices per face. Break each plate free as
// a single chip, reusing those vertices instead of drawing a second cloud.
function ashFront(actor,delay){
 const layers=[];
 for(const mesh of actor.children){
  if(!mesh.isMesh)continue;
  const {index,attributes:{position}}=mesh.geometry;
  const base=position.array.slice(),plates=[];
  for(let j=0;j<index.count;){
   const first=index.getX(j),n=j+3<index.count&&index.getX(j+3)===first?4:3;
   const center=new Vector3();
   for(let v=first;v<first+n;v++){
    center.x+=position.getX(v)/n;
    center.y+=position.getY(v)/n;
    center.z+=position.getZ(v)/n;
   }
   const phase=(first*17%37)/37;
   plates.push({first,n,center,start:snapAt+delay+.00185*phase,spin:first*2.39});
   j+=n===4?6:3;
  }
  layers.push({mesh,cull:mesh.frustumCulled,position,base,plates});
 }
 let scattered=false;
 const offset=new Vector3(),inverse=actor.quaternion.clone();
 return p=>{
  const sweep=p>snapAt&&p<clearAt;
  if(!sweep&&!scattered)return;
  inverse.copy(actor.quaternion).invert();
  for(const {mesh,cull,position,base,plates} of layers){
   // The drifting chips can leave the original actor bounds.
   mesh.frustumCulled=!sweep&&cull;
   if(!sweep)position.array.set(base);
   else for(const {first,n,center,start,spin} of plates){
    const t=ramp(p,start,start+.004),a=spin+t*7;
    offset.set(4+4*Math.sin(a)+first%7,4+first%11+Math.cos(a),3*Math.cos(a));
    offset.applyQuaternion(inverse).multiplyScalar(t/actor.scale.x).add(center);
    const size=(1-t)**1.63;
    for(let j=first;j<first+n;j++){
     position.setXYZ(j,offset.x+(base[j*3]-center.x)*size,
      offset.y+(base[j*3+1]-center.y)*size,offset.z+(base[j*3+2]-center.z)*size);
    }
   }
   position.needsUpdate=true;
  }
  scattered=sweep;
 };
}

// Heavy shoulder blades, high pincers and low grasping hands distinguish
// the attacking ranks from the guards with their projectors at the breaches.
function enemyRank(k,parent,x,y,z,count){
 const guards=new Section(),dark=0x241d31,plate=0x594354;
 for(let i=0;i<count;i++){
  const scale=.91+.055*(i%3),lean=(i%3-1)*.069;
  const at=(a,b,c=0)=>[i*3.75+a*scale+b*lean,b*scale,c-(i%2)*1.24];
  guards.face(dark,at(-.82,1.88),at(.82,1.88),at(1.29,3.96),at(-1.29,3.96));
  guards.face(plate,at(-.74,3.8,.14),at(.74,3.8,.14),at(.43,4.85,.2),at(-.43,4.85,.2));
  guards.face('#ffb364',at(-.47,4.43,.27),at(.48,4.43,.27),at(0,4.17,.3));
  for(const side of [-1,1]){
   const v=(a,b,c=0)=>at(side*a,b,c);
   guards.face(dark,v(.12,2.14),v(.8,2.15),v(1.15,0),v(.68,0));
   guards.face(dark,v(.66,3.52),v(1.39,3.98),v(1.67,2.68),v(1.15,1.97,.6));
   guards.face(plate,v(.31,3.41,.1),v(1.75,4.14,.1),v(1.19,4.61,.1),v(.33,3.79,.1));
   guards.face(dark,v(.68,3.73,.05),v(1.37,4.27,.05),v(1.55+.16*side,5.45+.28*(i%3)+side*.26*(i%2),.05));
   guards.face(0x9e725c,v(.02,3.25,.2),v(.97,3.68,.12),v(.19,2.61,.13));
  }
 }
 return k.actor(parent,'Chitauri on the parapet',x,y,z,guards);
}

export function enemyWave(k,snap){
 const line=k.node(snap,0,0,0,'The last enemy line'),deck=new Section();
 const army=k.node(line,0,0,0,'The first ash wave');
 const ranks=[];
 for(const [x,y,z,n] of [[22,11,-21,4],[37,18.3,-26,5],[55,18.8,-31,6]]){
  const u=x-2,v=x+(n-1)*3.75+2;
  deck.face(0x403446,[u,y,z+1],[v,y,z+1],[v,y,z-3],[u,y,z-3]);
  deck.face(0x322939,[u,y,z+1],[v,y,z+1],[v,y-1.5,z+1],[u,y-1.5,z+1]);
  deck.face(0x73505a,[u,y,z+1],[v,y,z+1],[v,y-.23,z+1.04],[u,y-.23,z+1.04]);
  for(const [a,d] of [[u,1],[v,-1]]){
   const pier=(dx,h,dz=0)=>[a+d*dx,h,z+dz];
   deck.face(0x34283c,pier(0,y),pier(2,y),pier(3,-11),pier(-1,-11));
   deck.face(0x493849,pier(0,y),pier(-1,-11),pier(-1,-11,-3),pier(0,y,-3));
   deck.face(0x543e4e,pier(2,y-1,.07),pier(6,y-1,.07),pier(2,y-6,.07));
   deck.face(0x896055,pier(2,y-5,.14),pier(5,y-1,.14),pier(5.74,y-1,.14),pier(2,y-5.5,.14));
  }
  ranks.push(enemyRank(k,army,x,y,z,n));
 }
 k.faces(line,deck);
 // These are the same two Leviathans and returning breach ships seen
 // earlier in this act. Each has finished its run before the last stand.
 const ships=[
  ['Distant Leviathan 0',37,36,-35,.32,1.09],
  ['Distant Leviathan 1',58,40.8,-39,.35,-1.14],
  ['Diving breach ship',21,26,-20,.47,.77],
  ['Banking wingman',66,29,-24,.57,-.64]
 ].map(([name,x,y,z,scale,yaw])=>{
  const actor=snap.parent.getObjectByName(name);
  const saved={position:new Vector3(),rotation:actor.rotation.clone(),scale:new Vector3()};
  return {actor,home:actor.parent,x,y,z,scale,yaw,saved};
 });
 const dust=[...ships.map(s=>s.actor),...ranks].map((actor,i)=>ashFront(actor,.00026*i));
 return p=>{
  line.visible=p>=1.752&&p<1.893;
  army.visible=line.visible&&p<clearAt;
  if(!army.visible&&ships[0].actor.parent!==army)return;
  const u=Math.min(0,(p-snapAt)/.08),lift=ramp(p,1.817,1.84);
  for(const [i,{actor,home,x,y,z,scale,yaw,saved}] of ships.entries()){
   if(!army.visible){
    if(actor.parent===army){
     home.add(actor);
     actor.position.copy(saved.position);
     actor.rotation.copy(saved.rotation);
     actor.scale.copy(saved.scale);
     actor.visible=saved.visible;
    }
    continue;
   }
   if(actor.parent!==army){
    saved.position.copy(actor.position);
    saved.rotation.copy(actor.rotation);
    saved.scale.copy(actor.scale);
    saved.visible=actor.visible;
    army.add(actor);
   }
   actor.visible=true;
   const altitude=y+2*Math.sin(4*u+i)-(i===1?10:4)*(1-lift);
   actor.position.set(x+Math.sign(yaw)*u*(21+3*i),altitude,z+12*u);
   actor.rotation.set(.04,yaw,.28*Math.cos(u*6+i),'YXZ');
   actor.scale.setScalar(scale);
  }
  for(const disperse of dust)disperse(p);
 };
}
