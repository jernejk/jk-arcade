import * as T from './three.mjs';
import {Section,TAU,sides,lampGlow} from './city-geometry.mjs';

// The whole puppet theatre lives in the local frame of the castle keep.
const {sin,cos,PI}=Math, yaw=PI-.4;
const at=(x,y,z)=>[-478+x*cos(yaw)+z*sin(yaw),y,298+z*cos(yaw)+x*sin(-yaw)];
const ink='#101531',indigo='#253991',blue='#507df5',sky='#91daf9',frost='#dbfaff',
      bronze='#aa4a39',copper='#ff9148',gold='#ffcf56',cream='#fff2ad',white='#ffffee';
export const shots=[
 {title:'The apprentice',hint:'Pip has polished a suit of armour for the occasion.',
  eye:at(-68,156,104),end:at(-62,156,108),look:at(-49,155,88),fov:37,portraitFov:58},
 {title:'A paper swan',hint:'One of the little lights on the Savinja has taken flight.',
  eye:at(-16,153,125),end:at(-80,170,121),look:at(-49,149,93),fov:48,portraitFov:74},
 {title:'The sky key',hint:'Follow the gold key. Each turn sets a star in motion.',
  eye:at(-68,157,188),end:at(19,212,166),look:at(0,184,12),fov:57,portraitFov:75},
 {title:'Three stars over Celje',hint:'The six-pointed stars of the Counts shine over the castle.',
  eye:at(-84,143,258),end:at(-40,84,314),look:at(0,159,9),fov:53,portraitFov:60}
];

function mount(parent,b,x=0,y=0,z=0){
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 b.lights.mesh(parent,m);
 const obj=parent.children.at(-1);
 obj.position.set(x,y,z);
 return obj;
}
function jewel(b,x,y,z,r,cols=[gold,cream,copper,white]){
 const rim=i=>{
  const a=i*TAU/12,d=i%2?r*.47:r;
  return [x+d*sin(a),y+d*cos(a),z];
 };
 for(let i=0;i<12;i++){
  const a=rim(i),next=rim(i+1);
  b.face(cols[i%4],a,next,[x,y,z+r*.33]);
  b.face(cols[3-i%4],a,next,[x,y,z-r*.33]);
 }
}
function hoop(b,x,y,z,r,w,color,segments=48){
 const p=(i,d)=>[x+sin(i*TAU/segments)*d,y+cos(i*TAU/segments)*d,z];
 for(let i=0;i<segments;i++)b.face(color,p(i,r),p(i+1,r),p(i+1,r-w),p(i,r-w));
}

function knight(parent){
 const b=new Section();
 b.drum(indigo,0,0,0,1.62,2,2.7);
 b.drum(gold,0,1,0,2,2,.29);
 b.drum(bronze,0,2.55,0,2.2,2.2,.4);
 b.drum(blue,0,2.9,0,2.3,2.8,1);
 b.drum(sky,0,3.9,0,2.8,2.8,2.65);
 b.drum(frost,0,6.55,0,2.8,1.5,1.2);
 b.drum(blue,0,7.75,0,1.55,.9,.3);
 b.drum(gold,0,8,0,.76,.42,1.1);
 // Visor with bevelled silver rim.
 for(const [w,h,z,c] of [[2.68,1.84,2.81,indigo],[2.51,1.7,2.84,frost],[2.31,1.5,2.87,ink]]){
  b.block(c,0,4.86,z,w*2-.98,h*2,.04);
  for(const s of sides)b.face(c,[s*(w-.5),4.86-h,z],[s*w,5.36-h,z],[s*w,4.36+h,z],[s*(w-.5),4.86+h,z]);
 }
 const eyes=new Section();
 for(const s of sides){
  const x=1.08*s;
  eyes.block('#75ffe2',x,.1,0,.46,1.22,.22);
  eyes.block(white,x,.48,.13,.24,.28,.04);
  b.block('#ff9199',1.67*s,4.33,2.9,.51,.18,.06);
  b.beam('#75ffe2',[0,4.04,2.95],[s*.4,4.29,2.95],.16);
  b.drum(copper,s*2.73,4.55,0,.57,.71,.97);
  b.drum(cream,s*2.73,5.52,0,.71,.52,.32);
  b.drum(blue,s*2.24,.96,.6,.84,1,1.1);
  b.drum(gold,s*2.24,2.06,.6,1,.52,.59);
  b.beam(indigo,[s*2.35,1.25,.9],[s*1.34,.49,2.31],.93);
  b.drum(frost,s*1.35,.27,2.32,.66,.59,.68);
 }
 jewel(b,0,6.84,2.78,.73);
 const helm=mount(parent,b,0,1.3,-1.42);
 const blink=mount(helm,eyes,0,4.93,3);
 const plume=new Section();
 for(let j=0;j<3;j++){
  const c=['#cb3065','#fc5979','#ff9d84'][j];
  const d=j*.56;
  plume.beam(c,[0,0,0],[1.22+d,1.15+d,-1],.7);
  plume.beam(c,[1.22+d,1.15+d,-1],[3.2+d,d,-2],.82,.68);
  plume.beam(c,[3.2+d,d,-2],[3.56+d,d-1.83,-3.45],.68,.48);
 }
 const feather=mount(helm,plume,0,8.8,0);
 return t=>{
  blink.scale.y=1-.94*Math.pow(Math.max(0,cos(t*2.7+1)),75);
  helm.rotation.y=t<6?-.57+.19*sin(t*1.6):.25*sin(t*1.6);
  feather.rotation.z=.11*sin(t*6);
 };
}

function swan(root){
 const b=new Section();
 // Broad, creased folds, mirrored about the keel.
 for(const s of sides){
  const base=[0,-2.65,-1],nose=[0,-.4,7],tip=[0,4,-11],ridge=[s*4.6,1.1,-5];
  b.face(sky,base,nose,ridge);b.face(blue,base,ridge,tip);
  b.face(frost,nose,[0,1.66,-3],ridge);b.face(white,ridge,[0,1.66,-3],tip);
  b.beam(gold,ridge,tip,.23);b.beam(gold,ridge,nose,.23);
  const throat=[0,8.2,8],neck=[s*1.3,4,6],chin=[0,6,10.3];
  b.face(frost,nose,neck,[0,1,2]);b.face(sky,[0,1,2],neck,throat);
  b.face(white,nose,[0,3.8,7.68],neck);
  b.face(cream,[0,3.8,7.68],chin,neck);
  b.face(frost,neck,throat,chin);
  b.face(copper,chin,[0,5,13], [s*.8,7,10]);
  b.face(gold,throat,[0,5,13],[s*.8,7,10]);
  b.face(white,throat,[s*.8,7,10],chin);
  b.block(ink,s*.53,6.95,8.74,.48,.53,.6);
  b.block(white,s*.79,7.04,8.79,.1,.16,.14);
 }
 b.drum(gold,0,7.9,8,.68,1.15,.82,6);
 jewel(b,0,9.1,8.31,.92);
 const bird=mount(root,b),helm=knight(bird);
 const wings=sides.map(s=>{
  const b=new Section();
  for(let j=0;j<9;j++){
   const a=j/8;
   const tip=[s*(16-10*a*a),4+3*a,4-16*a];
   const base=[0,0,6-10*a],fold=[s*(8-4*a*a),1.2,3-12*a];
   const corner=[s*(9-5*a*a),.3,1.1-12*a];
   b.face(frost,base,fold,tip);
   b.face(j%2?sky:blue,base,corner,tip);
   b.face(j%2?white:frost,fold,corner,tip);
   b.beam(j%3?cream:gold,fold,tip,.145);
  }
  return mount(bird,b,s*2.4,.38,-1);
 });
 const key=new Section();
 key.beam(gold,[0,0,0],[0,9,0],.59);
 for(const s of sides)hoop(key,s*1.3,9,0,1.63,.45,cream,16);
 key.block(gold,0,6,0,2,.58,.56);
 const wind=mount(bird,key,0,1,-7);
 return (t,travel)=>{
  const u=travel?Math.min(1,(t-12)/6):0;
  bird.position.set(-49+u*133,148+sin(t*PI)*.51+u*56,89-u*44);
  if(t>18){
   const a=(t-18)*PI/6;
   bird.position.set(84+110*sin(a*.66),204-94*sin(a/2),45+175*sin(a/2));
  }
  bird.rotation.y=travel?1.77*u-Math.max(0,t-18)*.33:-.05+.1*cos(t*1.2);
  bird.rotation.z=.064*cos(t*PI);
  if(t<6)bird.rotation.y=.16+.1*cos(t*1.35);
  for(const [i,s] of sides.entries())wings[i].rotation.z=s*(.15+.41*sin(t*PI-.65));
  wind.rotation.y=t*PI;
  helm(t);
 };
}

function battlements(root){
 const b=new Section(),glow=[];
 for(let i=0;i<16;i++){
  const p=(j,h)=>[sin(j*TAU/16)*49,h,cos(j*TAU/16)*38];
  b.beam(i%2?sky:gold,p(i,111.4),p(i+1,111.4),1.05);
  const [x,y,z]=p(i,115.3);
  b.drum(cream,x,y-1.6,z,1.2,0,3.7);
  glow.push([x,y,z,gold]);
 }
 for(let j=0;j<5;j++)for(const s of sides){
  b.block(cream,-25+10*s,155.2,-4+j*5,3,.65,3);
  b.block(cream,-35+j*5,155.2,6+10*s,3,.65,3);
 }
 for(const s of sides){
  b.block(gold,-25+s*11.64,133,17.7,.8,42,.8);
  b.block(sky,-25+s*11.64,133,-5.7,.8,42,.8);
 }
 mount(root,b);
 lampGlow(root,glow,40);
}

function skyDial(root){
 const dial=new Section(),wheel=new Section();
 for(const [radius,c,w] of [[81,sky,1],[72,blue,2.8],[69,gold,.81],[56,cream,.43]]){
  hoop(dial,0,0,0,radius,w,c,96);
 }
 for(let i=0;i<72;i++){
  const a=i*TAU/72,x=sin(a),y=cos(a);
  const big=i%6===0;
  wheel.beam(big?cream:copper,[x*(big?59:64),y*(big?59:64),0],[x*67,y*67,0],big?2.4:1.08,1);
  if(big)jewel(dial,x*81,y*81,1,6.2,[white,sky,frost,blue]);
  else jewel(dial,x*76,y*76,0,1.33);
 }
 const ring=mount(root,dial,0,190,-29),inner=mount(ring,wheel,0,0,1);
 const stars=[];
 for(const [i,x] of [-26,26,0].entries()){
  const y=i===2?-23:19,b=new Section();
  jewel(b,0,0,0,23);
  const star=mount(ring,b,x,y,9);
  lampGlow(star,[[0,0,6,cream]],125);
  stars.push(star);
 }
 return (t,charge,show,saver)=>{
  const build=show?T.MathUtils.smoothstep(t,10,15):.45+charge*.55;
  ring.visible=build>0;
  if(!ring.visible)return;
  ring.scale.setScalar(build);
  ring.rotation.y=-.12+.2*cos(t*PI/4);
  inner.rotation.z=t*PI/12;
  inner.visible=show||!saver;
  stars.forEach((star,i)=>{
   const d=show?T.MathUtils.smoothstep(t,13+i*1.35,14.3+i*1.35):.26+T.MathUtils.smoothstep(charge,i/3,(i+1)/3)*.74;
   star.visible=d>0;
   star.scale.setScalar(d*(.96+.052*cos(t*TAU)));
   star.rotation.z=(1-d)*PI+.1*sin(t*PI);
   star.position.z=9+sin(t*PI+i)*3;
  });
 };
}

// Launch paired comets like illuminated pages turning out from the dial.
// All trails and stars in each cascade transform together.
function bookends(root){
 const waves=[0,1,2].map(i=>{
  const b=new Section();
  for(const s of sides)for(let row=0;row<3;row++){
   const p=u=>[s*(44+u*(68+row*13)),3+Math.sin(u*PI*.85)*(35+12*i)-row*11-u*13,-7-15*i];
   const colors=i===1?[gold,cream,copper,cream]:[white,frost,sky,blue];
   for(let k=1;k<=16;k++){
    const u=k/16;
    if(k%3!==1)b.beam(colors[k%4],p(u-.053),p(u),.36+k*.025);
    else jewel(b,...p(u),.6+u*1.9,colors);
   }
   jewel(b,...p(1),row===1?6.5:4.2,colors);
  }
  return mount(root,b,0,121,6);
 });
 return (t,enabled)=>{
  waves.forEach((w,i)=>{
   const u=T.MathUtils.smoothstep(t,18.25+i,20.25+i);
   w.visible=enabled&&u>0;
   if(w.visible){
    w.scale.set(u,Math.sqrt(u),1);
    w.position.y=109+(31+i*20)*u;
   }
  });
 };
}

export function festival(scene){
 const root=new T.Group();
 root.position.set(-478,0,298);root.rotation.y=yaw;scene.add(root);
 const fly=swan(root),shine=skyDial(root),arcs=bookends(root);
 battlements(root);
 return (time,{motion,saver,charge,show})=>{
  const t=motion?time:show?Math.floor(time/6)*6+3:3;
  fly(show?t:3+sin(t*.3),show&&t>=12);
  shine(t,charge,show,saver);
  arcs(t,show&&!saver);
 };
}
