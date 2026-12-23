// One wind over the whole field.
//
// It comes from where the smoke comes from, and everything that is loose answers it:
// dry grass that a day of boots has left in patches, long streamers on the poles of
// the Ferrylights, torn rust cloth on the forks of the Choir, and what the great ones
// wear. A heavy blow lays the grass down in a ring and lets it get up again.
import * as T from './three.mjs';
import {Section} from './city-geometry.mjs';
import {rand} from './tracks.mjs';
import {gusts,meadow,sway} from './meadow.mjs';
import {noShadow,patch} from './unmake.mjs';
import {plot,stands} from './finale-ground.mjs';

const {sin,cos,abs,hypot,PI}=Math,TAU=PI*2;
// The dust of war-effects.mjs drifts this way as well.
export const wind=[1.1,.12,.7];

// --- grass ---------------------------------------------------------------------

// Where it still grows: patches, never where somebody stands or a stone lies.
const patchy=(x,z)=>.5+.32*sin(x*.19+z*.07+1.1)*cos(z*.16-x*.05)+.24*sin(x*.41-z*.37+2.3);
const straw=[0x5f4a45,0x93694c,0xb98d58,0x7d6a4c];
const fields=[
 // [stands of one place, from x, to x, from z, to z, tufts]
 [[0],19,66,-30,37,290],[[1,2],-62,-19,-36,38,190],[[3,4],19,62,-40,38,190],[[5],18.5,60,-28,34,240],[[6],18.5,74,-32,40,280],[[7],18.5,64,-26,26,240]
];
export function grass(parent,stage,course){
 return fields.map(([list,x0,x1,z0,z1,count],i)=>{
  const next=rand(6100+i*37),group=list.map(j=>stands[j]),places=[],plots=group.map(s=>plot(course,stage,s)),p=new T.Vector3(),middle=new T.Vector3();
  const bare=group.flatMap(s=>[...(s.stones??[]).map(([x,z,w])=>[x,z,w*1.1]),...(s.plates??[]).map(([x,z,w])=>[x,z,w*1.2]),...(s.lay??[]).map(([name,x,z,w])=>[x,z,name==='wreck'?w*2.2:name==='crater'?w*1.5:w*.7])]);
  for(let tries=0;places.length<count*5&&tries<count*30;tries++){
   const x=x0+(x1-x0)*next(),z=z0+(z1-z0)*next(),out=Math.min(...plots.map(o=>o.outside(x,z)));
   if(out<.9||patchy(x,z)+.16*next()<.56||bare.some(([a,b,r])=>hypot(x-a,z-b)<r))continue;
   const plot=plots[plots.length>1&&plots[1].outside(x,z)<plots[0].outside(x,z)?1:0],[q,s]=plot.field(x,z);
   if(abs(s)<stage.ground.edge(q)+2)continue;
   plot.world(x,plot.height(x,z)-.08,z,p);
   places.push(p.x,p.y,p.z,(.62+.6*next())*(out<3?.72:1),.15+.8*next());
  }
  plots[0].world((x0+x1)/2,0,0,middle);
  const field=meadow(parent,places,{tones:straw,tall:1.75,blades:3,wind,bend:.62,seed:71+i,name:'Dry grass '+(i+1)});
  return {...field,x:middle.x,z:middle.z};
 });
}

// --- cloth ---------------------------------------------------------------------

// Cloth with a `loose` number per corner: 0 is sewn on, 1 flies.
const flutter=(material,uniforms)=>patch(material,uniforms,'finale-cloth',[
 ['fragmentShader','#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 {vec3 slope=cross(dFdx(vViewPosition),dFdy(vViewPosition));if(dot(slope,slope)>1e-20)normal=normalize(slope);}`],
 ['vertexShader','void main() {',`attribute float loose;uniform float clothTime,clothPower;uniform vec3 clothWind;${gusts}
void main() {`],
 ['vertexShader','#include <begin_vertex>',`#include <begin_vertex>
 {
  vec4 spot=modelMatrix*vec4(position,1.);
  vec3 blow=clothWind*clothPower,side=normalize(cross(clothWind,vec3(0.,1.,0.)));
  float g=gustAt(spot.xz,clothTime*1.7),run=loose*5.2-clothTime*(4.6+1.6*g);
  // It streams out along the wind and sinks where the wind lets go. Waves run from
  // the pole to the tip and grow on the way.
  vec3 move=blow*loose*(2.6+2.2*g)-vec3(0.,loose*(1.6-1.1*g),0.);
  move+=side*loose*(.55+.5*g)*sin(run+spot.x*.7)+vec3(0.,.4*loose*sin(run*1.3+spot.z*.6),0.);
  transformed+=inverse(mat3(modelMatrix))*move;
 }`]]);

// What one of the great ones wears on the shoulders: fine enough to fall in folds.
// `top` and `hem` are its two edges, left corner first, in the space of `parent`.
// `side` lets it swing out past its owner, or a lens in front would never see it.
export function cape(k,parent,name,{top,hem,tones,x=0,y=0,z=0,cols=5,rows=6,reach=2.6,lift=.9,side=0,right=null,fold=.16,ragged=.3}){
 const s=new Section(),at=(i,j)=>{
  const u=i/cols,v=j/rows,p=[0,1,2].map(n=>(top[0][n]*(1-u)+top[1][n]*u)*(1-v)+(hem[0][n]*(1-u)+hem[1][n]*u)*v);
  p[2]-=fold*(i%2)*(.3+v);if(j===rows)p[1]+=ragged*(i%2);
  return p;
 };
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)s.face(tones[(i+(j===rows-1?2:0))%tones.length],at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1));
 const node=k.actor(parent,name,x,y,z,s),[mesh]=node.children,middle=(a,b)=>a.map((v,n)=>(v+b[n])/2),blow=[wind[0]*reach,lift*reach,wind[2]*reach];
 if(right)for(const n of [0,2])blow[n]+=side*right.getComponent(n);
 const loose=sway(mesh,{from:middle(...top),to:middle(...hem),wind:blow,ripple:.3,beat:1.7});
 return {node,set:loose.set};
}

// Streamers and torn cloth, each with the pole it hangs on. Poles stand still: they are
// drawn into the ground (`store`), the cloth of one place is a single draw.
const poles=[
 // [stand, x, z, height, whose: 0 Ferrylights, 1 the Choir, lean, length of the cloth]
 // Where the wind blows towards the road, a pole near it carries a short one. None may
 // stand between a lens and those it looks at: at the line they frame the picture on the
 // left as it begins (the last one here) and on the right as it ends (the first).
 [0,50,21,9.6,0,-.06,3.2],[0,56.6,17,9,0,-.12],[0,66,-17,9.6,0,.06],[0,53,-15,8.4,1,.2],[0,19.6,-19,8.8,0,-.05],
 [1,-47.5,5,9.6,0,.1],[2,-21.8,-26,9,0,-.08],[3,48,-1,9.4,0,-.1],[4,52,-9,8.6,1,.1],[4,43,-28,9,0,.1],
 [5,23.6,-3.4,9.4,0,-.08,2.3],[5,47.4,7,9.8,0,-.1],[5,37.4,-11,9,0,.05],[5,54,-15,8.6,1,.2],
 [6,23.4,-13,9.4,0,-.06,2.3],[6,84,-3,9,1,-.16],[6,75.4,15.4,8.8,0,.1],[6,30,-22,9.2,0,-.08],
 [7,21,-11,9,0,.08],[7,59,9,9.2,0,-.1],[7,51,-19,8.8,0,.1],[0,19.4,17,9.2,0,.06,2]
];
const teal=[0x1f6f78,0x2f8f8e,0x58b9a8],gold=0xe8b45c,rust=[0x8a3426,0xa8492c,0x6d2a25];
export function plant(store,stage,course){
 const plots=stands.map(s=>plot(course,stage,s)),matrix=new T.Matrix4(),turn=new T.Quaternion(),lean=new T.Quaternion(),one=new T.Vector3(1,1,1),at=new T.Vector3(),ahead=new T.Vector3(0,0,1),up=new T.Vector3(0,1,0);
 for(const [i,[j,x,z,h,whose,tilt]] of poles.entries()){
  const place=plots[j],s=new Section(),next=rand(880+i);
  s.beam(whose?0x2f2329:0x5b3d31,[0,-.9,0],[0,h,0],.34);
  if(whose){s.beam(0x43363f,[-.7,h,0],[.7,h,0],.26);for(const d of [-1,1])s.beam(0xcfa15a,[d*.62,h,0],[d*.62,h+1.7,0],.22)}
  else{
   // The hook of a lamp-pole, with its lamp.
   s.beam(0xb98d48,[0,h-.2,0],[.75,h+.5,0],.24);s.beam(0xb98d48,[.75,h+.5,0],[1.15,h-.1,0],.2);
   const a=[1.15,h-.1,0],b=[1.15,h-1.5,0],r=k=>[1.15+.42*cos(k*TAU/4),h-.75,.42*sin(k*TAU/4)];
   // Round the last stand they are out: the light that goes over it leaves none burning.
   const [high,low,rim]=j===7?[0x93a7a8,0x3d4f57,0x5d7177]:['#fff3cf','#ff9a3c','#ffc56b'];
   for(let k=0;k<4;k++){s.face([high,rim,rim],a,r(k),r(k+1));s.face([low,rim,rim],b,r(k+1),r(k))}
  }
  for(let k=0;k<3;k++){const a=next()*TAU,d=.7+.4*next();s.face(0x5e4d53,[d*cos(a)-.5,-.2,d*sin(a)],[d*cos(a)+.5,-.2,d*sin(a)+.3],[.4*cos(a),.7,.4*sin(a)])}
  place.world(x,place.height(x,z),z,at);
  matrix.compose(at,turn.setFromAxisAngle(up,place.yaw).multiply(lean.setFromAxisAngle(ahead,tilt)),one);
  store.stamp(place.field(x,z)[0],s,matrix);
 }
}
export function streamers(parent,stage,course){
 const uniforms={clothTime:{value:0},clothPower:{value:1},clothWind:{value:new T.Vector3(...wind)}},root=new T.Group(),a=new T.Vector3(),along=new T.Vector3(...wind).setY(0).normalize();
 root.name='Streamers in the wind';root.userData.dynamic=true;parent.add(root);
 const material=flutter(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),uniforms),paint=new T.Color();
 for(const [j,stand] of stands.entries()){
  const own=poles.filter(o=>o[0]===j);
  if(!own.length)continue;
  const place=plot(course,stage,stand),position=[],color=[],loose=[];
  for(const [i,[,x,z,h,whose,tilt,cut]] of own.entries()){
   const whole=whose?3.6:6.6,long=cut??whole;
   const next=rand(j*50+i+400),steps=whose?5:8,high=whose?2.6:1.5;
   place.world(x-tilt*(h-1),place.height(x,z)+h-(whose?.2:.9),z,a);
   // Corners along the cloth: at rest it hangs out along the wind by a little.
   const row=k=>{
    const u=k/steps,torn=whose?.5*next()*u:0,w=whose?high*(1-.35*u)-torn:high*(1-.45*u);
    return [0,1].map(side=>({p:[a.x+along.x*long*u,a.y-side*w-.35*u,a.z+along.z*long*u],u:u*long/whole}));
   };
   const put=(corner,c,light)=>{position.push(...corner.p);loose.push(corner.u);paint.set(c).multiplyScalar(light);color.push(paint.r,paint.g,paint.b)};
   const rows=Array.from({length:steps+1},(_,k)=>row(k));
   for(let k=0;k<steps;k++){
    const [p,q]=rows[k],[r,s]=rows[k+1],last=k===steps-1;
    const c=whose?rust[k%3]:k===1?gold:k>5?gold:teal[k%3];
    // The end is cut to two tails.
    if(last&&!whose){const m={p:p.p.map((v,n)=>(v+q.p[n])/2),u:p.u};for(const [e,f] of [[p,r],[q,s]]){put(e,c,1.1);put(m,c,.9);put(f,c,1.15)}}
    else for(const o of [[p,q,s],[p,s,r]])for(const corner of o)put(corner,c,.8+.35*next());
   }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));geometry.setAttribute('loose',new T.Float32BufferAttribute(loose,1));
  geometry.computeVertexNormals();geometry.computeBoundingSphere();geometry.boundingSphere.radius+=9;
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Streamers '+(j+1);mesh.userData.dynamic=true;mesh.customDepthMaterial=noShadow;mesh.castShadow=false;root.add(mesh);
 }
 return {root,set(time,power=1){uniforms.clothTime.value=time;uniforms.clothPower.value=power}};
}
