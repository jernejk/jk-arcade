// The Tolls. Black weights as tall as a house hang from the dark without a line,
// row behind row, and all of them drop one step on every stroke. Nobody is struck.
// Where the shadow of a row arrives the lamps are out, and whoever was still
// backing away from the row before stops in mid-step and turns to the colour of
// the ground. The last stroke belongs to one small lamp.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {beside,can,flock,mix,put,ringOf,shadeless,slab} from './realm-kit.mjs';
import {above,beat,spent,stroke} from './inevitable-beat.mjs';
import {walkers} from './inevitable-walkers.mjs';
import {tune} from './tune.mjs';
import {spot} from './spots.mjs';
import {rand} from './tracks.mjs';

const {max,min,floor,PI}=Math;
export const tollSpan=[2.865,3];
const step=7.5,hang=6.4,over=15;
// Each row: where it hangs across the road, on which stroke before the last one its
// shadow arrives, and which places of the row are taken. A place at nought hangs
// over the deck and never comes lower than `over`.
export const rows=[
 // The right bank is in the picture while the throne is, so its rows are down before
 // they could stand in front of it. The left bank follows when the rider is among them.
 {q:.9475,n:13,x:[-29]},{q:.9535,n:11,x:[37]},{q:.9595,n:10,x:[35]},{q:.9652,n:9,x:[32]},
 {q:.9535,n:8,x:[-29,-56]},{q:.9595,n:5,x:[-29]},{q:.9652,n:4,x:[-31]},
 {q:.9925,n:3,x:[-29,0,30,-60,62]},{q:.9982,n:2,x:[-30,-62,64]},{q:1.0044,n:1,x:[-30,-64,60]},
 // This is the one that hangs over the last lamp.
 {q:1.0038,n:0,x:[24],y:7},
 // Behind them the rows go on, and no road is long enough to see the last of them land.
 ...Array.from({length:4},(_,i)=>({q:1.0135+i*.0095,n:-1-i,x:[-100,-50,0,50,100].map(x=>x+(i%2?25:0)),far:true}))
];
// Whoever has the last lamp has climbed up with it, as far as one can climb here.
const refuge={q:1.0038,x:21.6,y:7};

// A long point that widens all the way up to a shoulder and is cut off flat there.
// It has no neck, no ring and no face, and nothing holds it. Every length is turned
// against the last one, so the edges run round it like a slow screw.
function toll(s){
 const rings=[[0,.12],[5.5,1.35],[12,2.9],[18,4.5],[22.5,5.9],[23.6,5.9],[25.4,4.2]].map(([y,r],i)=>ringOf(0,y,0,r,5,min(i,4)*.21));
 const black=0x050609,edge=0x151a26,tones=[edge,[edge,edge,black,black],[edge,edge,black,black],[edge,edge,black,black],0x323c50,black];
 for(let i=0;i<tones.length;i++)s.hull(tones[i],rings[i],rings[i+1],false);
 can(s,black,rings.at(-1),ringOf(0,25.6,0,4.1,5,.84));
}
function lantern(s){
 s.block(0x2b3038,0,0,0,.62,.16,.62);s.block(0x2b3038,0,1.02,0,.7,.16,.7);
 for(const x of [-.25,.25])for(const z of [-.25,.25])s.block(0x2b3038,x,.5,z,.09,1,.09);
 s.block('#ffffff',0,.5,0,.4,.78,.4);s.block(0x2b3038,0,1.3,0,.1,.5,.1);
}
function post(s){
 s.block(0x39424f,0,.35,0,1.1,.7,1.1);s.drum(0x39424f,0,.7,0,.3,.2,6.3,5);
 s.block(0x4b5665,0,7.1,0,1.5,.2,1.5);s.block('#ffffff',0,7.75,0,.95,1.1,.95);s.block(0x39424f,0,8.4,0,1.6,.22,1.6);
}
// A round patch that is black in the middle and gone at the rim.
function patch(parent,count){
 const xyz=[0,0,0],tone=[0,0,0,.93],index=[],n=20;
 for(const [r,a] of [[.55,.86],[1,0]])for(let i=0;i<n;i++){const w=i/n*PI*2;xyz.push(r*Math.cos(w),0,r*Math.sin(w));tone.push(0,0,0,a)}
 for(let i=0;i<n;i++){const j=(i+1)%n;index.push(0,1+j,1+i,1+i,1+j,1+n+j,1+i,1+n+j,1+n+i)}
 const g=new T.BufferGeometry().setIndex(index);
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(tone,4));
 const mesh=new T.InstancedMesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),count);
 mesh.name='Shadows of the Tolls';mesh.userData.dynamic=mesh.userData.opticalOnly=true;mesh.raycast=()=>{};mesh.frustumCulled=false;mesh.renderOrder=2;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(mesh);return shadeless(mesh,true).isMesh?mesh:mesh;
}

export function tolls({k,layer,course,glow}){
 const root=k.node(layer,0,0,0,'Under the Tolls'),road=beside(course),s=new Section(),r=rand(2994),L=course.length;
 root.userData.dynamic=true;
 // The deck leans into the bends, and the ground beside it goes on from its edge.
 const lift=(q,x)=>max(-17,min(17,x))*course.point(q-floor(q)).right.y,ground=-.55;
 const P=(q,x,y=0)=>road.at(q,x,lift(q,x)+y);

 // Two banks of bare paving, in the grey that everybody turns into.
 for(const [a,b] of [[.9435,.9676],[.9885,1.0125]])for(const d of [-1,1]){
  const n=Math.round((b-a)*L/9),cut=i=>mix(a,b,i/n),wide=[18.8,24,30,37,46];
  for(let i=0;i<n;i++){
   const u=cut(i),v=cut(i+1);
   for(let j=0;j<4;j++){
    const tone=[0x5a6270,0x515967,0x606876][(i*2+j*5+(d>0?1:0))%3],x=d*wide[j],y=d*wide[j+1];
    s.face(tone,P(u,x,ground),P(v,x,ground),P(v,y,ground),P(u,y,ground));
   }
   s.face(0x8b96a5,P(u,d*18.8,ground),P(v,d*18.8,ground),P(v,d*18.8,ground-.8),P(u,d*18.8,ground-.8));
   s.face([0x3a414e,0x3a414e,0x12151d,0x12151d],P(u,d*18.85,ground-.8),P(v,d*18.85,ground-.8),P(v,d*22,-13),P(u,d*22,-13));
   s.face([0x3a414e,0x3a414e,0x12151d,0x12151d],P(u,d*46,ground),P(v,d*46,ground),P(v,d*43,-13),P(u,d*43,-13));
  }
  for(const q of [a,b])s.face([0x3a414e,0x3a414e,0x12151d,0x12151d],P(q,d*18.8,ground),P(q,d*46,ground),P(q,d*43,-13),P(q,d*22,-13));
 }
 // The plinth of something that was never put up, with steps on the side of the road.
 {
  const {q,x,y}=refuge,[X,Y,Z]=P(q,x+1.4,ground);
  put(s,k,root,[X,Y,Z],road.yaw(q),w=>{
   w.hull([0x343c49,0x343c49,0x515b69,0x515b69],slab(-2.7,2.9,-3,3,-9),slab(-2.4,2.6,-2.7,2.7,y-.5),false);
   w.hull(0x8b96a5,slab(-2.7,2.9,-3,3,y-.5),slab(-2.7,2.9,-3,3,y));
   for(let i=0;i<5;i++)w.block(0x6a7583,.1,y*(i+.5)/6,3.1+(5-i)*.75,4,y*(i+1)/6,.8);
  });
 }
 k.faces(root,s);

 // Everything that hangs, and what lies below it.
 const weights=rows.flatMap(({q,n,x,y:high=0,far},i)=>x.map((x,j)=>{
  const [X,Y,Z]=P(q,x),{right,up}=course.point(q-floor(q)),deck=x===0;
  return {n,x:X,z:Z,rest:Y+high+(deck?over:hang),floor:Y+(deck?.12:ground+.08),size:far?1.7:Math.abs(x)>50?1.3:.9+.06*((i*3+j*5)%4),turn:road.yaw(q)+j*.9,far,deck,right,up};
 }));
 const body=new Section();toll(body);
 const hung=flock(k,root,body,weights.length,'The Tolls'),near=weights.filter(one=>!one.far),dark=patch(root,near.length),at=new T.Object3D(),basis=new T.Matrix4(),along=new T.Vector3();

 // People stand under every row that lands, and so do their lamps.
 const folk=[],lights=[];
 rows.forEach(({q,n,x,far},i)=>{
  if(far)return;
  for(const d of [-1,1]){
   if(!x.some(v=>v*d>0&&Math.abs(v)<40))continue;
   const last=n===0,count=last?1:i<7?6:5;
   for(let j=0;j<count;j++){
    const X=last?refuge.x:20.6+(j%3)*3.6+1.6*r(),back=last?0:(floor(j/3)-.5)*7+2.4*(r()-.5),here=q-back/L,go=last?1.6:4+2*r();
    folk.push({frame:road.frame(q),n,x:d*X,back,y:lift(here,d*X)+ground+(last?refuge.y:0),rise:last?0:lift(here+go/L,d*X)-lift(here,d*X),go,yaw:-d*(.2+.35*r()),size:last?3.5:j%5===4?1.9:2.65,lamp:last||j%3===0});
   }
   if(!last)for(const back of [-14,-3,8]){
    const here=q-back/L,[X,Y,Z]=P(here,d*20.1,ground);
    lights.push({n,x:X,y:Y,z:Z,yaw:road.yaw(here),glow:7.75,late:.0004*(back>0?1:0)});
   }
  }
 });
 // A slow machine thins the crowd from the end: the last lamp comes first.
 folk.sort((a,b)=>a.n-b.n);
 const crew=walkers(root,'People under the Tolls',folk.length);
 const posts=new Section(),hand=new Section();post(posts);lantern(hand);
 const lampPosts=flock(k,root,posts,lights.length,'Lamps on the bank',{tinted:true}),carried=folk.filter(one=>one.lamp),lanterns=flock(k,root,hand,carried.length,'Lamps in the hand',{tinted:true});
 const warm=new T.Color(0xffb35c),out=new T.Color(0x11141a),dye=new T.Color(),white=new T.Color(0xffffff),stone=new T.Color(0x8d949c),pool=spot('#ffab5e',30,root),place=new T.Vector3();
 lights.forEach(({x,y,z,yaw},i)=>{lampPosts.at.position.set(x,y,z);lampPosts.at.rotation.y=yaw;lampPosts.put(i)});
 shadeless(root,true);
 return {root,weights,folk,update(t,p){
  root.visible=p>=tollSpan[0]&&p<tollSpan[1];
  if(!root.visible){pool.power=0;return}
  for(let i=0;i<weights.length;i++){
   const {n,x,z,rest,size,turn}=weights[i],steps=above(t,p,n);
   hung.at.position.set(x,rest+steps*step,z);hung.at.rotation.y=turn+steps*.45;hung.at.scale.setScalar(size);hung.put(i);
  }
  hung.done();
  for(let i=0;i<near.length;i++){
   const {n,x,z,floor:y,size,deck,right,up}=near[i],steps=above(t,p,n),wide=(deck?14.5:15)*size*max(.001,1-steps/3.2);
   at.position.set(x,y,z);
   if(deck){along.crossVectors(right,up);basis.makeBasis(right,up,along.negate());at.quaternion.setFromRotationMatrix(basis)}else at.rotation.set(0,0,0);
   at.scale.set(wide,1,wide);at.updateMatrix();dark.setMatrixAt(i,at.matrix);
  }
  dark.instanceMatrix.needsUpdate=true;
  for(let i=0;i<lights.length;i++){
   const {n,x,y,z,glow:high,late}=lights[i],on=1-spent(t,p,stroke(n)+late);
   lampPosts.shine(i,dye.copy(out).lerp(warm,on));
   if(on>.01)glow.put(x,y+high,z,2.5,warm,.55*on);
  }
  lampPosts.done();
  // A crowd that is thinned from its end takes its lamps along.
  const here=max(12,Math.ceil(folk.length*tune.crowd));
  crew.begin();let shown=0;pool.power=0;
  for(let i=0;i<folk.length;i++){
   const one=folk[i],{frame,n,x,back,y,rise,go,yaw,size,lamp}=one,when=stroke(n);
   // They back away from the row that has landed. The last of the way is shut.
   const u=max(0,min(1,(p-when+beat*(n===0?1.8:2.6))/(beat*(n===0?1.8:2.6)))),went=go*u,grey=spent(t,p,when,n===0?.0018:.0028);
   crew.put(frame,i,x,y+rise*u,back-went,yaw,size,-went,grey);
   if(!lamp||i>=here)continue;
   road.set(place,frame,x-.42*size*Math.cos(yaw),y+rise*u+.34*size,back-went+.42*size*Math.sin(yaw));
   const on=1-spent(t,p,when,n===0?.0007:.0016);
   lanterns.at.position.copy(place);lanterns.at.rotation.y=frame.yaw+yaw;lanterns.at.scale.setScalar(size*.42);
   lanterns.tint(shown,dye.copy(white).lerp(stone,grey));lanterns.shine(shown,dye.copy(out).lerp(warm,on));lanterns.put(shown++);
   if(on>.01){
    glow.put(place.x,place.y+.2*size,place.z,n===0?6.5:2,warm,(n===0?1:.5)*on);
    if(n===0){pool.position.copy(place);pool.position.y+=3;pool.power=.9*on}
   }
  }
  lanterns.done(shown);crew.end();
 }};
}
