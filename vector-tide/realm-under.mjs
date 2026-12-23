// Three horizons over the bend. The two lower ones roll towards one another.
// Their skylines meet first. The third comes down between them from above.
import {Color} from './three.mjs';
import {Section} from './city-geometry.mjs';
import {beside,ease,flock,put,slab,still,wall} from './realm-kit.mjs';
import {shores} from './realm-towns.mjs';
import {rand} from './tracks.mjs';

// Saltmere's pump house. Keep the three bays of the original scene at x = -17,
// -7 and 3. The shutters of the upper floors have already come down.
export function lastHouse(s,floorY){
 const salt=0x96acbc,slate=0x334656,ink=0x192332;
 s.hull([ink,slate,slate,ink],slab(-28,12,34,64,floorY),slab(-27,11,34,62,-2));
 s.hull([ink,slate,slate,ink],slab(-27,11,34,63,-2),slab(-27,11,34,63,26));
 const f=wall(s,-8,0,63),l=wall(s,-27,0,48.5,-Math.PI/2);
 for(const x of [-9,1,11])f.quad(salt,x-4.5,.5,x+4.5,7.5,.08).quad(ink,x-4,1,x+4,7,.16);
 for(const side of [f,l]){
  const w=side===f?19:14.5;
  for(const y of [-2,8,16,24])side.box(salt,-w,y,w,y+.65,0,.65);
  for(let x=-w+1;x<w;x+=4.6){
   side.box(slate,x-.5,9,x+.6,26,0,1.1);
   for(const y of [10,18])side.quad(ink,x+.7,y,x+3.4,y+4);
  }
 }
 for(let i=0;i<3;i++){
  const x=-19+10*i;
  s.drum(slate,x,26,44,4.4,3,6+i*2,8);
  s.drum(salt,x,32+i*2,44,3.2,3.2,.7,8);
  s.drum(ink,x,32.7+i*2,44,2.8,2.8,.3,8);
 }
}

const {sin,cos,PI}=Math;
const rests=[2.46,2.526,2.561];
// They are there from the cut to the tower on. Until then the sky has bodies of its own.
export const underSpan=[2.487,2.593];

// A strip of a cylinder. Every building is planted on a tangent to the
// strip, and the front of the cut shows its several beds of rock.
function horizon(k,parent,shore,side,random){
 const arc=k.node(parent,0,0,0,shore.name+' horizon'),s=new Section();
 const {rim,soil,rock}=shore,r=230;
 const point=(a,y,z)=>[(r+y)*sin(a),(r+y)*cos(a)-r,z];
 const step=.105,first=side===0?-6:side<0?-13:0,last=side===0?6:side<0?0:13;
 const cuts=[];
 for(let i=first;i<=last;i++){
  const a=i*step,z=26+10*random(),d=20+11*random();
  cuts.push([point(a,0,-42),point(a,0,z),point(a,-2,z+1),point(a,-6-random()*4,z-1),
   point(a,-d*.53,z+2),point(a,-d,z-8),point(a,-d-2,-26),point(a,-8,-43)]);
 }
 const beds=[soil,rim,rock,soil,[rock,0x151d2c,0x151d2c,rock],0x1c2633,rock,soil];
 for(let i=0;i<cuts.length-1;i++){
  const a=cuts[i],b=cuts[i+1];
  for(let j=0;j<beds.length;j++){
   const n=(j+1)%beds.length;
   s.face(beds[j],a[j],a[n],b[n],b[j]);
  }
  const angle=(first+i+.5)*step;
  // The foremost pair of towers rake across one another, not through
  // one another. Their streets slide in opposite directions along z.
  const near=Math.abs(angle)<.1,z=side<0?12:side>0?-12:0;
  // Away from where they meet every other plot is low houses only.
  const depth=near?z:random()*24-12,scale=near?1.32:.68+.38*random();
  if(near||i%2===0)put(s,k,arc,point(angle,-1,depth),0,shore.draw,{lean:-angle,scale});
  for(let j=0;j<4;j++){
   const a=angle+(j-1.5)*.022,h=6+random()*19;
   put(s,k,arc,point(a,-1,-32),0,v=>{
    v.block(rock,0,h/2,0,4.5,h,8);
    v.block(soil,0,h,0,4.6,2,8.2);
   },{lean:-a});
  }
  // Fractures expose the colour inside each layer.
  for(let j=0;j<5;j++){
   const a=angle+.08*(random()-.5),z=37+random()*5;
   s.face([soil,rock,0x191f2c],point(a,-2,z),point(a+.026,-4,z-1),point(a+.058*random(),-16-random()*12,z-8));
  }
 }
 for(const edge of [cuts[0],cuts.at(-1)])for(let j=1;j<edge.length-1;j++)s.face(rock,edge[0],edge[j],edge[j+1]);
 k.faces(arc,s);
 return arc;
}

export function undertow({k,layer,course},folk){
 const road=beside(course),random=rand(571),root=k.node(layer,...road.at(.572,0,54),'Contact');
 root.rotation.y=road.yaw(.572);root.userData.dynamic=true;
 const salt=horizon(k,root,shores[0],-1,random),cinder=horizon(k,root,shores[1],1,random),wood=horizon(k,root,shores[2],0,random);
 const chips=new Section();
 chips.hull(['#65707c','#ffffff','#b4c5cd','#667481'],slab(-.75,.5,-.55,.35,-.5),slab(-.2,.48,-.4,.35,.5));
 const loose=Array.from({length:114},(_,i)=>({
  shore:i%3,u:random(),x:random()*70,z:39+random()*15,size:.4+random()**3*2,
  tint:new Color(shores[i%3].signal).multiplyScalar(i%3===1?.63:.82)
 }));
 const dust=flock(k,root,chips,loose.length,'Water, clinker and leaves',{tinted:true});
 return {update(t,p){
  root.visible=p>=underSpan[0]&&p<underSpan[1];
  if(!root.visible)return;
  const q=still(t,p,rests),curl=ease((q-2.456)/.082),press=ease((q-2.488)/.073);
  const gap=105*(1-curl)+23*(1-press),tilt=.36+.71*curl;
  salt.position.set(-gap,0,-15*(1-press));salt.rotation.z=-tilt;
  cinder.position.set(gap,0,15*(1-press));cinder.rotation.z=tilt;
  wood.position.set(0,58+113*(1-press),-53+15*press);wood.rotation.z=PI;
  for(let i=0;i<loose.length;i++){
   const {shore,u,x,z,size,tint}=loose[i],a=dust.at;
   const up=ease((q-2.49-u*.048)/.045),d=shore===0?-1:1;
   a.position.set(shore===2?x-35:d*(gap+x)*(1-up*.93),shore===2?wood.position.y-6-37*up:x*.63-28+up*54,z);
   a.rotation.set(.3*u+up,2*x+1.2*up,(shore===0?-.18:1.8)*up+u*.32);
   a.scale.set(size*(shore===0?.4:1.7),size*(shore===0?4:shore===2?.27:1),size*.7);
   dust.tint(i,tint);dust.put(i);
  }
  dust.done();
 }};
}
