// One draw for a figure made of many stiff parts.
//
// The figures of the story are nodes that turn on each other: a body, six legs, ten
// finger bones, each with two draws of its own. `bind` hands the finished parts to the
// graphics card as one body whose bones are those very nodes. Only the number of draws
// changes. The corners, colours and names stay, and whoever turns a node still turns
// what hangs on it.
//
// A bone cannot be hidden. Bind only what comes and goes together, and leave out the
// rest with `skip`.
import * as T from './three.mjs';

// Three would look for the right program again at each change between bodies with bones
// and without, in every frame. So bodies with bones have paint of their own, one pair
// for each kit, and one depth material for all.
const pairs=new WeakMap(),depth=Object.assign(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,colorWrite:false}),{dispose(){}});
function paints(kit){
 let pair=pairs.get(kit);
 if(!pair)pairs.set(kit,pair={lit:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),bright:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})});
 return pair;
}
const plain=m=>!m.transparent&&!m.map&&!m.wireframe&&(m.isMeshLambertMaterial||m.isMeshBasicMaterial);

export function bind(kit,root,{skip=()=>false,name=root.name+' · one body'}={}){
 root.updateWorldMatrix(true,true);
 const home=root.matrixWorld.clone().invert(),bones=[],stacks={lit:[],bright:[]},at=new T.Matrix4(),v=new T.Vector3(),turn=new T.Matrix3();
 const visit=o=>{
  if(o!==root&&skip(o))return;
  for(const child of [...o.children])visit(child);
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!plain(o.material))return;
  if(!bones.includes(o.parent))bones.push(o.parent);
  stacks[o.material.isMeshLambertMaterial?'lit':'bright'].push(o);
 };
 visit(root);
 const skeleton=new T.Skeleton(bones,bones.map(b=>b.matrixWorld.clone().invert())),made=[];
 for(const [kind,parts] of Object.entries(stacks)){
  if(!parts.length)continue;
  const count=parts.reduce((n,o)=>n+o.geometry.attributes.position.count,0),length=parts.reduce((n,o)=>n+(o.geometry.index?.count??o.geometry.attributes.position.count),0);
  const position=new Float32Array(count*3),normal=new Float32Array(count*3),color=new Float32Array(count*3),joint=new Uint16Array(count*4),weight=new Float32Array(count*4),index=new (count>65534?Uint32Array:Uint16Array)(length);
  let p=0,k=0;
  for(const o of parts){
   const {geometry:g,material:m}=o,{attributes:a}=g,tone=m.vertexColors&&a.color,bone=bones.indexOf(o.parent),n=a.position.count;
   if(!a.normal)g.computeVertexNormals();
   at.multiplyMatrices(home,o.matrixWorld);turn.getNormalMatrix(at);
   for(let i=0;i<(g.index?.count??n);i++)index[k++]=p+(g.index?g.index.getX(i):i);
   for(let i=0;i<n;i++,p++){
    v.fromBufferAttribute(a.position,i).applyMatrix4(at).toArray(position,p*3);
    v.fromBufferAttribute(a.normal,i).applyNormalMatrix(turn).toArray(normal,p*3);
    color[p*3]=m.color.r*(tone?tone.getX(i):1);color[p*3+1]=m.color.g*(tone?tone.getY(i):1);color[p*3+2]=m.color.b*(tone?tone.getZ(i):1);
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
  // It leaves its first pose, and its limbs reach a little further then.
  mesh.boundingSphere=geometry.boundingSphere.clone();mesh.boundingSphere.radius*=1.4;
  made.push(mesh);
 }
 return made;
}
