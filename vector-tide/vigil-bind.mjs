// Fewer draws for the same picture.
//
// `bind`: the figures of the story are nodes that turn on each other: a body, six legs, ten
// finger bones, each with two draws of its own. It hands the finished parts to the graphics
// card as one body whose bones are those very nodes. Only the number of draws changes. The
// corners, colours and names stay, and whoever turns a node still turns what hangs on it.
// A bone cannot be hidden. Bind only what comes and goes together, and leave out the rest
// with `skip`.
//
// `join`: ground that is cut into sheets along the road becomes one body as well, and still
// nothing is drawn that is out of the picture.
import * as T from './three.mjs';
import {glow} from './tune.mjs';
import {coatRgb,keepCoat} from './city-geometry.mjs';
const was=[0,0,0];

// Three would look for the right program again at each change between bodies with bones
// and without, in every frame. So bodies with bones have paint of their own, one set
// for each kit, and one depth material for all. A lamp that burns with the shared glow
// keeps doing so.
const pots=new WeakMap(),depth=Object.assign(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,colorWrite:false}),{dispose(){}});
function paints(kit){
 let pot=pots.get(kit);
 if(!pot){
  const look={vertexColors:true,side:T.DoubleSide};
  pots.set(kit,pot={lit:new T.MeshLambertMaterial(look),bright:new T.MeshBasicMaterial(look),hot:new T.MeshBasicMaterial(look)});
  pot.hot.color=glow;
 }
 return pot;
}
const plain=m=>!m.transparent&&!m.map&&!m.wireframe&&(m.isMeshLambertMaterial||m.isMeshBasicMaterial),white=new T.Color(1,1,1);

export function bind(kit,root,{skip=()=>false,name=root.name+' · one body'}={}){
 root.updateWorldMatrix(true,true);
 const home=root.matrixWorld.clone().invert(),bones=[],stacks={lit:[],bright:[],hot:[]},at=new T.Matrix4(),v=new T.Vector3(),turn=new T.Matrix3();
 const visit=o=>{
  if(o!==root&&skip(o))return;
  for(const child of [...o.children])visit(child);
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!plain(o.material))return;
  if(!bones.includes(o.parent))bones.push(o.parent);
  stacks[o.material.isMeshLambertMaterial?'lit':o.material.color===glow?'hot':'bright'].push(o);
 };
 visit(root);
 const skeleton=new T.Skeleton(bones,bones.map(b=>b.matrixWorld.clone().invert())),made=[];
 for(const [kind,parts] of Object.entries(stacks)){
  if(!parts.length)continue;
  const count=parts.reduce((n,o)=>n+o.geometry.attributes.position.count,0),length=parts.reduce((n,o)=>n+(o.geometry.index?.count??o.geometry.attributes.position.count),0);
  const position=new Float32Array(count*3),normal=new Float32Array(count*3),color=new Float32Array(count*3),joint=new Uint16Array(count*4),weight=new Float32Array(count*4),index=new (count>65534?Uint32Array:Uint16Array)(length);
  let p=0,k=0;
  for(const o of parts){
   const {geometry:g,material:m}=o,{attributes:a}=g,tone=m.vertexColors&&a.color,base=kind==='hot'?white:m.color,bone=bones.indexOf(o.parent),n=a.position.count;
   // What the paint is made of goes along (see coats() in city-geometry.mjs).
   const coat=kind==='lit'&&m.userData.coat,tinted=tone&&!base.equals(white);
   if(!a.normal)g.computeVertexNormals();
   at.multiplyMatrices(home,o.matrixWorld);turn.getNormalMatrix(at);
   for(let i=0;i<(g.index?.count??n);i++)index[k++]=p+(g.index?g.index.getX(i):i);
   for(let i=0;i<n;i++,p++){
    v.fromBufferAttribute(a.position,i).applyMatrix4(at).toArray(position,p*3);
    v.fromBufferAttribute(a.normal,i).applyNormalMatrix(turn).toArray(normal,p*3);
    color[p*3]=base.r*(tone?tone.getX(i):1);color[p*3+1]=base.g*(tone?tone.getY(i):1);color[p*3+2]=base.b*(tone?tone.getZ(i):1);
    if(coat)color.set(coatRgb([color[p*3],color[p*3+1],color[p*3+2]],coat),p*3);
    else if(tinted){was[0]=tone.getX(i);was[1]=tone.getY(i);was[2]=tone.getZ(i);keepCoat(color,p*3,was)}
    joint[p*4]=bone;weight[p*4]=1;
   }
   o.removeFromParent();
  }
  const geometry=new T.BufferGeometry().setIndex(new T.BufferAttribute(index,1));
  for(const [key,array,size] of [['position',position,3],['normal',normal,3],['color',color,3],['skinIndex',joint,4],['skinWeight',weight,4]])geometry.setAttribute(key,new T.BufferAttribute(array,size));
  geometry.computeBoundingSphere();
  const mesh=new T.SkinnedMesh(geometry,paints(kit)[kind]);
  mesh.name=name;mesh.castShadow=true;mesh.customDepthMaterial=depth;
  root.add(mesh);mesh.updateMatrixWorld(true);mesh.bind(skeleton,root.matrixWorld);
  // It leaves its first pose, and its limbs reach further then: the fingers of the great hand
  // almost twice as far. So nobody is left out of a picture who is still in it.
  mesh.boundingSphere=geometry.boundingSphere.clone();mesh.boundingSphere.radius*=2;
  made.push(mesh);
 }
 return made;
}

// The sheets lie in the body one after the other, as they do along the road. So whatever a
// picture can see of them is one run, and each picture draws its own: the lens the sheets
// ahead of it, the two maps of the shadows those that the sun has to pass. `show(a,b)` says
// which sheets there are at all: from the first one named up to, not including, the second.
export function join(parent,name,sheets){
 const starts=[0],balls=sheets.map(({geometry:g})=>{g.computeBoundingSphere();starts.push(starts.at(-1)+g.attributes.position.count);return g.boundingSphere}),geometry=new T.BufferGeometry();
 for(const key of ['position','normal','color']){
  const all=new Float32Array(starts.at(-1)*3);
  for(const [i,{geometry:g}] of sheets.entries())all.set(g.attributes[key].array,starts[i]*3);
  geometry.setAttribute(key,new T.BufferAttribute(all,3));
 }
 geometry.computeBoundingSphere();
 const mesh=new T.Mesh(geometry,sheets[0].material),open=[0,sheets.length],view=new T.Frustum(),both=new T.Matrix4();
 const cut=eye=>{
  view.setFromProjectionMatrix(both.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse),eye.coordinateSystem,eye.reversedDepth);
  let [a,b]=open;
  while(a<b&&!view.intersectsSphere(balls[a]))a++;
  while(a<b&&!view.intersectsSphere(balls[b-1]))b--;
  geometry.setDrawRange(starts[a],starts[b]-starts[a]);
 };
 mesh.onBeforeRender=(renderer,scene,eye)=>cut(eye);mesh.onBeforeShadow=(renderer,o,lens,eye)=>cut(eye);
 mesh.name=name;mesh.receiveShadow=sheets[0].receiveShadow;mesh.userData.dynamic=true;mesh.userData.open=open;mesh.userData.starts=starts;
 for(const o of sheets)o.removeFromParent();
 parent.add(mesh);
 return {mesh,show(a,b){open[0]=a;open[1]=b;mesh.visible=b>a}};
}
