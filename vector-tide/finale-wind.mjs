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
 s.coat='cloth';
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)s.face(tones[(i+(j===rows-1?2:0))%tones.length],at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1));
 const node=k.actor(parent,name,x,y,z,s),[mesh]=node.children,middle=(a,b)=>a.map((v,n)=>(v+b[n])/2),blow=[wind[0]*reach,lift*reach,wind[2]*reach];
 if(right)for(const n of [0,2])blow[n]+=side*right.getComponent(n);
 const loose=sway(mesh,{from:middle(...top),to:middle(...hem),wind:blow,ripple:.3,beat:1.7});
 return {node,set:loose.set};
}

// The short ground relays have three cooling fins and a recessed indicator.
export function plant(store,stage,course){
 const plots=stands.map(s=>plot(course,stage,s)),matrix=new T.Matrix4(),at=new T.Vector3();
 for(const [j,x,z] of [[0,56.6,17],[0,66,-17],[1,-47.5,5],[2,-21.8,-26],[3,48,-1],[4,52,-9],[5,54,-15],[6,84,-3],[7,59,9]]){
  const place=plots[j],s=new Section();
  s.block(0x282839,0,1,0,3.2,3.2,2.2);
  for(const k of [-1,0,1])s.block(0x52687b,k*.94,2.8,0,.71,2-.6*k,1.93);
  s.block(j===7?0x405569:'#74badb',0,1.91,1.12,2.76,.2,.12);
  place.world(x,place.height(x,z),z,at);
  store.stamp(place.field(x,z)[0],s,matrix.makeRotationY(place.yaw).setPosition(at));
 }
}
