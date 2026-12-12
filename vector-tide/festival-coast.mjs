import {Group,MeshBasicMaterial,DoubleSide} from './three.mjs';
import {Section,TAU,lampGlow,sides} from './city-geometry.mjs';

export const lookouts={
 melbourne:{eye:[228,43,-36],end:[202,31,-87],look:[66,67,-89],fov:53,portraitFov:61},
 sydney:{eye:[244,78,-437],end:[206,59,-411],look:[108,84,-238],fov:45,portraitFov:53}
};
const gold='#ffca62',ivory='#fff2c7',ice='#a1ffff',aqua='#35ddd9',ink='#202052';
const {sin,cos}=Math;

// These are luminous sculptures, kept out of the street geometry batches.
// Each articulated section has a single vertex-colour draw.
function mount(parent,b,x=0,y=0,z=0){
 const part=new Group();
 b.lights.mesh(part,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}));
 part.position.set(x,y,z);
 parent.add(part);
 return part;
}

function balloons(scene){
 const fleet=[];
 for(const [x,y,z,size,c,d] of [
  [79,89,-87,1,'#ff596b','#90255a'],[45,67,-143,.67,'#36e4c5','#136595'],
  [19,80,-8,.81,'#ff9642','#a53c64'],[155,55,-26,.54,'#ff5c85','#89379a'],
  [209,93,-113,.73,'#e777ff','#6e379c']
 ]){
  const b=new Section(),lamps=[];
  // Twelve bulging gores. The broken ring of cream diamonds is stitched
  // into the panels so the pattern still reads from below at race speed.
  const rings=[[-20,4],[-14,8],[-6,14],[0,16],[7,16.4],[13,14.2],[17,10],[20,4],[20.5,0]];
  const n=24;
  const p=(i,j)=>{
   const [h,r]=rings[j],a=i*TAU/n,w=r*(i%2?1:.972);
   return [w*cos(a),h,w*sin(a)];
  };
  for(let i=0;i<n;i++){
   for(let j=0;j<rings.length-1;j++){
    const left=p(i,j),right=p(i+1,j),next=p(i+1,j+1),top=p(i,j+1);
    const paint=j===0||j===6?gold:i%4<2?c:d;
    if(j===2||j===3){
     const middle=i%2?right:left,peak=i%2?top:next;
     b.face(j===2?paint:ivory,left,right,peak);
     b.face(j===2?ivory:paint,top,next,middle);
    }else b.face(paint,left,right,next,top);
    if(i%4===0)b.beam(gold,left,top,.25);
   }
   if(i%3===0){
    const a=i*TAU/n;
    b.beam(ink,p(i,0),[2*cos(a),-26,2*sin(a)],.24);
    lamps.push([...p(i,1),gold]);
   }
  }
  b.drum('#9c4a47',0,-29,0,2.4,2.8,3.6);
  b.drum(gold,0,-26,0,2.8,2.8,.7);
  b.drum(ivory,0,-25,0,.4,1.2,4.9);
  const basket=mount(scene,b,x,y,z);
  basket.scale.setScalar(size);
  const aura=new Group();
  basket.add(aura);
  lampGlow(aura,[...lamps,[0,-22,0,gold]],42);
  fleet.push({basket,aura,x,y});
 }
 return (t,charge,saver)=>{
  for(let i=0;i<fleet.length;i++){
   const {basket,aura,x,y}=fleet[i];
   basket.position.y=y+4*sin(t*.51+i*2)+charge*(i+1)*1.8;
   basket.position.x=x+11*sin(t*.23+i);
   basket.rotation.y=.15*t+i;
   basket.rotation.z=.045*sin(t*.48+i);
   aura.visible=!saver;
   aura.children[0].material.opacity=.54+.28*sin(t*3+i)+.18*charge;
  }
 };
}

// A humpback, traced from the pleated throat to the trailing edge of
// the flukes. Surface ribs and stars stay on when Saver omits the glow.
function whale(scene){
 const b=new Section(),lights=[];
 const spine=[[-48,3,1],[-39,4,9],[-23,3,13],[-9,1,14],[7,-2,11],[24,-4,7],[41,0,3],[51,5,2]];
 const vertex=([x,y,r],i)=>{
  const a=i*TAU/16;
  return [x,y+r*sin(a),r*.88*cos(a)];
 };
 for(let j=1;j<spine.length;j++){
  for(let i=0;i<16;i++){
   const p=vertex(spine[j-1],i),q=vertex(spine[j],i),u=vertex(spine[j],i+1),v=vertex(spine[j-1],i+1);
   const color=i<8?['#25418d','#3058ae','#388eda','#3771ca'][i%4]:i===8||i===15?'#2064a0':'#4ba9d9';
   b.face(color,p,q,u,v);
   b.beam(i<8?aqua:ice,p,q,i===0||i===8?.57:.23);
   b.beam('#6eddfd',q,u,.18);
   if(i%3===1){
    lights.push([...q,ice]);
    b.drum(ice,q[0],q[1]-.6,q[2],.58,0,1.32,5);
   }
  }
 }
 for(const s of sides){
  b.block(ink,-27,3,11*s,3.6,3.2,2.5);
  b.block(ivory,-27.3,3.4,12.3*s,1.8,1.6,.55);
  b.beam(ice,[-48,3,s],[-30,1,11.6*s],.72);
 }
 b.face('#497ad2',[13,7,0],[21,13,0],[21,4,0]);
 b.beam(aqua,[13,7,0],[21,13,0],.55);
 const body=mount(scene,b,126,110,-233);
 const fins=[],tail=new Section();
 for(const s of sides){
  const fin=new Section();
  for(const [part,points] of [
   [fin,[[0,0,0],[3,-5,12*s],[13,-10,23*s],[20,-12,26*s],[12,-4,11*s],[10,1,0]]],
   [tail,[[0,0,0],[6,4,14*s],[16,6,22*s],[12,3,11*s],[11,1,5*s],[9,1,0]]]
  ]){
   for(let i=1;i<points.length;i++){
    if(i>1)part.face(i%2?'#477adc':'#65ceef',points[0],points[i-1],points[i]);
    part.beam(ice,points[i-1],points[i],.64);
   }
  }
  fins.push(mount(body,fin,-19,-4,9*s));
 }
 const flukes=mount(body,tail,50,5,0);
 const glow=new Group();
 body.add(glow);
 lampGlow(glow,lights,25);
 return (t,charge,saver)=>{
  const beat=t*.94;
  body.position.y=105+7*sin(beat)+8*charge;
  body.position.x=130-28*sin(t*.24);
  body.rotation.set(.11*sin(beat),.16+.13*sin(t*.34),-.19*cos(beat));
  flukes.rotation.z=.56*sin(beat-1.3);
  for(let i=0;i<2;i++)fins[i].rotation.x=(i?1:-1)*.37*sin(beat-.5);
  glow.visible=!saver;
  glow.children[0].material.opacity=.45+.1*cos(beat)+.3*charge;
 };
}

export function skyLights(scene,course){
 const draw=course.id==='melbourne'?balloons(scene):whale(scene);
 return (time,{motion,charge,saver})=>draw(motion?time:3,charge,saver);
}
