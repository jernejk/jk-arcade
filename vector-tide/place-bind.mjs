// Fewer draws for the same picture.
//
// A scene of the story is a tree of nodes that turn on each other, and every part of it is a
// draw of its own: once for the lens and once for each map of the shadows. `bind` hands all
// of them to the graphics card as one body whose bones are those very parts. No corner, no
// colour and no name changes. Whoever moves, stretches or hides a part goes on doing just
// that, and what hangs on a hidden part is folded away with it.
//
//   if(scene)bind(scene,root);            // once, when everything hangs where it belongs
//
// A fleet of carts comes apart into as many bones as there are carts, and is still moved as a
// fleet. Left out is whatever is not plain paint: glass, plasma, cloth, lettering and people. A
// material whose colour changes along the ride says so with `userData.changes`. It stays the
// one it is, in the same body.
import * as T from './three.mjs';
import {glow} from './tune.mjs';
import {noShadow,patch} from './unmake.mjs';
import {coatRgb,keepCoat} from './city-geometry.mjs';

const {abs,max,min,sqrt}=Math,untouched=T.Material.prototype.onBeforeCompile,was=[0,0,0];
// Three lets every corner hang on four bones. Here it is always one, and one is a quarter of
// the reading. And bones only turn a slope: one that is stretched in one direction, like a
// flag that comes off its pole or the arm of somebody who is wider than tall, has to lean the
// other way for it. Walls and lamps come from two programs. A corner that both have is to be
// in the very same place for both.
const boned=m=>patch(m,{},'place-body',[
 ['vertexShader','void main() {','invariant gl_Position;\nvoid main() {'],
 ['vertexShader','#include <skinbase_vertex>','mat4 bone=getBoneMatrix(skinIndex.x);'],
 ['vertexShader','#include <skinnormal_vertex>','{mat3 m=mat3(bone),n=mat3(cross(m[1],m[2]),cross(m[2],m[0]),cross(m[0],m[1]));objectNormal=(dot(m[0],n[0])<0.?-1.:1.)*(n*normal);}'],
 ['vertexShader','#include <skinning_vertex>','transformed=(bone*vec4(transformed,1.)).xyz;']]);
// Three looks for the right program again wherever one material goes from a body with bones to
// one without, in every frame. So these have paint of their own, one pot for a whole scene,
// and one material for all their shadows. The lamps are mixed first, as everywhere in the
// story: three draws in that order, and where two faces share a plane the later one wins.
const look={vertexColors:true,side:T.DoubleSide},pots=new WeakMap();
const depth=Object.assign(boned(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,colorWrite:false})),{dispose(){}});
function paint(scene){
 if(!pots.has(scene))pots.set(scene,{bright:boned(new T.MeshBasicMaterial(look)),lit:boned(new T.MeshLambertMaterial(look))});
 return pots.get(scene);
}
function plain(o){
 const m=o.material;
 return o.isMesh&&!o.isSkinnedMesh&&(m.isMeshLambertMaterial||m.isMeshBasicMaterial)&&!m.transparent&&!m.map&&!m.wireframe&&m.fog&&m.depthWrite&&m.color!==glow&&m.onBeforeCompile===untouched;
}
// One of many that share a mesh. It has no node of its own, only a line in the list of their
// places, and hangs on the mesh like any other part.
class One{
 visible=true;matrixWorld=new T.Matrix4();
 constructor(fleet,i){this.parent=fleet;this.i=i}
 find(){this.matrixWorld.fromArray(this.parent.instanceMatrix.array,this.i*16).premultiply(this.parent.matrixWorld)}
}

class Bones extends T.Skeleton{
 // Which of them are out of sight: hidden, or hanging on something that is.
 out=new Uint8Array(this.bones.length);
 update(){
  super.update();
  for(let i=0;i<this.out.length;i++)if(this.out[i])this.boneMatrices.fill(0,i*16,i*16+16);
 }
}
// It stays where the world begins, and its corners go where the bones are. Before every
// picture it finds out how far they reach now, and is left out when it is not in there.
class Body extends T.SkinnedMesh{
 updateMatrixWorld(){this.userData.reckon?.()}
}

const at=new T.Vector3(),turn=new T.Quaternion(),size=new T.Vector3(),one=new T.Vector3(1,1,1),v=new T.Vector3(),slope=new T.Matrix3();
// A part without its place and its turn. What is left is how large it is: lamps are dressed
// by their width in metres.
function grown(o){
 o.matrixWorld.decompose(at,turn,size);
 const fit=new T.Matrix4().compose(at,turn,one).invert().multiply(o.matrixWorld);
 return abs(fit.determinant())>1e-9?fit:fit.identity();
}

// Only what is `dynamic`, or hangs on something that is, comes along: what stands still is
// batched with the ground. `of` names the branches to look through instead of the whole
// tree. `skip` leaves one out: something that somebody else takes along, or that has a body
// of its own.
export function bind(scene,root,{of=[root],skip=()=>false,name=root.name+' · one body'}={}){
 root.updateWorldMatrix(true,true);
 const parts=[],keys=[];
 const visit=(o,moves)=>{
  if(skip(o))return;
  moves||=o.userData.dynamic;
  for(const child of o.children)visit(child,moves);
  if(!moves||!plain(o))return;
  const {geometry:g,material:m}=o,key=m.userData.changes?m:m.isMeshLambertMaterial?'lit':'bright';
  if(!keys.includes(key))keys.push(key);
  if(!g.boundingSphere)g.computeBoundingSphere();
  if(!g.attributes.normal)g.computeVertexNormals();
  const part={o,g,m,key,fit:grown(o),round:g.boundingSphere.clone(),casts:o.customDepthMaterial!==noShadow,count:g.index?.count??g.attributes.position.count};
  if(!o.isInstancedMesh){parts.push(part);return}
  // A crowd of the same thing comes apart. Each of them brings the colour it has.
  for(let i=0;i<o.instanceMatrix.count;i++)parts.push({...part,o:new One(o,i),dye:o.instanceColor&&new T.Color().fromArray(o.instanceColor.array,i*3)});
 };
 for(const branch of of)visit(branch,false);
 if(parts.length<2)return [];
 // Whatever throws a shadow comes first, so that one draw is enough for the shadow of
 // everything. After that each kind of paint is one run.
 const rank=({key,casts})=>casts?keys.indexOf(key):2*keys.length-keys.indexOf(key);
 parts.sort((a,b)=>rank(a)-rank(b));
 const corners=parts.reduce((n,{g})=>n+g.attributes.position.count,0),length=parts.reduce((n,{count})=>n+count,0);
 const position=new Float32Array(corners*3),normal=new Float32Array(corners*3),color=new Float32Array(corners*3),joint=new Float32Array(corners);
 const index=new (corners>65535?Uint32Array:Uint16Array)(length),runs=[];
 let p=0,k=0,shade=0;
 for(const [bone,{g,m,key,fit,casts,count,dye}] of parts.entries()){
  const {position:xyz,normal:way,color:tone}=g.attributes,own=typeof key!=='string',n=xyz.count,flip=fit.determinant()<0,dyed=m.vertexColors&&tone;
  let r=own?1:m.color.r,y=own?1:m.color.g,b=own?1:m.color.b;
  if(dye){r*=dye.r;y*=dye.g;b*=dye.b}
  const coat=m.isMeshLambertMaterial&&m.userData.coat;
  if(runs.at(-1)?.key!==key)runs.push({key,from:k,count:0});
  runs.at(-1).count+=count;if(casts)shade=k+count;
  // Seen in a mirror, the corners of a face go round the other way.
  for(let i=0;i<count;i++){const j=flip&&i%3?i+3-2*(i%3):i;index[k++]=p+(g.index?g.index.getX(j):j)}
  slope.getNormalMatrix(fit);
  for(let i=0;i<n;i++,p++){
   v.fromBufferAttribute(xyz,i).applyMatrix4(fit).toArray(position,p*3);
   v.fromBufferAttribute(way,i).applyNormalMatrix(slope).toArray(normal,p*3);
   color[p*3]=r*(dyed?tone.getX(i):1);color[p*3+1]=y*(dyed?tone.getY(i):1);color[p*3+2]=b*(dyed?tone.getZ(i):1);
   // What the paint is made of goes along: the coat of a plain material, or the one a
   // corner had before a tint other than white.
   if(coat)color.set(coatRgb([color[p*3],color[p*3+1],color[p*3+2]],coat),p*3);
   else if(dyed&&(r!==1||y!==1||b!==1)){was[0]=tone.getX(i);was[1]=tone.getY(i);was[2]=tone.getZ(i);keepCoat(color,p*3,was)}
   joint[p]=bone;
  }
 }
 const geometry=new T.BufferGeometry().setIndex(new T.BufferAttribute(index,1));
 for(const [key,array,items] of [['position',position,3],['normal',normal,3],['color',color,3],['skinIndex',joint,1]])geometry.setAttribute(key,new T.BufferAttribute(array,items));
 const skeleton=new Bones(parts.map(({o})=>o),parts.map(({fit})=>fit.clone().invert())),ball=new T.Sphere(),still=new T.Matrix4();
 geometry.addEventListener('dispose',()=>skeleton.dispose());
 // The parts keep their place in the tree, with nothing left of them to draw.
 for(const {o} of parts){const own=o instanceof One?o.parent:o;own.isMesh=own.isInstancedMesh=false;own.geometry=own.material=undefined}
 const meshes=runs.map(({key,from,count},i)=>{
  // The corners of what changes its colour are white. With the same settings as the rest it
  // needs no program of its own.
  const mesh=new Body(geometry,typeof key==='string'?paint(scene)[key]:boned(Object.assign(key,look)));
  mesh.name=name;mesh.userData.dynamic=true;mesh.boundingSphere=ball;mesh.raycast=()=>{};
  mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=false;mesh.bind(skeleton,still);
  mesh.onBeforeRender=()=>geometry.setDrawRange(from,count);
  mesh.onBeforeShadow=()=>geometry.setDrawRange(0,shade);
  mesh.castShadow=!i&&shade>0;mesh.customDepthMaterial=mesh.castShadow?depth:noShadow;
  root.add(mesh);return mesh;
 });
 // Where everything is right now. The first of the meshes looks for all of them.
 const {out}=skeleton,{center}=ball,reach=new Float32Array(parts.length*4),low=new T.Vector3(),high=new T.Vector3();
 const hidden=o=>{for(;o&&o!==root;o=o.parent)if(!o.visible)return true;return false};
 const reckon=meshes[0].userData.reckon=()=>{
  // The whole scene is somewhere else.
  for(let o=root;o;o=o.parent)if(!o.visible)return;
  let any=false;low.setScalar(Infinity);high.setScalar(-Infinity);
  for(let i=0;i<parts.length;i++){
   const {o,round}=parts[i];let r=0;
   if(!hidden(o)){if(o instanceof One)o.find();r=round.radius*o.matrixWorld.getMaxScaleOnAxis()}
   out[i]=r<1e-6?1:0;reach[i*4+3]=r;if(out[i])continue;
   any=true;v.copy(round.center).applyMatrix4(o.matrixWorld).toArray(reach,i*4);
   low.set(min(low.x,v.x-r),min(low.y,v.y-r),min(low.z,v.z-r));high.set(max(high.x,v.x+r),max(high.y,v.y+r),max(high.z,v.z+r));
  }
  for(let i=0;i<meshes.length;i++)meshes[i].visible=any;
  if(!any)return;
  center.addVectors(low,high).multiplyScalar(.5);ball.radius=0;
  for(let i=0;i<parts.length;i++)if(!out[i]){
   const x=reach[i*4]-center.x,y=reach[i*4+1]-center.y,z=reach[i*4+2]-center.z;
   ball.radius=max(ball.radius,sqrt(x*x+y*y+z*z)+reach[i*4+3]);
  }
 };
 reckon();
 return meshes;
}
