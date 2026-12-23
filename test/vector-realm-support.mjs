// Shared by the tests of the last lap: people as they are really posed, one
// number for everything that can move, and what a scene costs to draw.
import {BufferGeometry,Float32BufferAttribute,Matrix4,Mesh,Vector3} from '../vector-tide/three.mjs';

// The bodies of a crowd in the pose of this moment, with only what each of them
// wears. The mesh itself knows its limbs round their own joints, in every size.
// `only(at)` may leave out whoever stands nowhere near what is being tested.
export function posed(crowd,rig,only=()=>true){
 const {rig:tags,play,position}=crowd.geometry.attributes,index=crowd.geometry.index,xyz=[],at=new Matrix4(),bone=new Matrix4(),v=new Vector3();
 for(let n=0;n<crowd.count;n++){
  crowd.getMatrixAt(n,at);at.premultiply(crowd.matrixWorld);
  if(!only(at))continue;
  const row=play.getX(n),i=Math.floor(row),t=row-i,mix=play.getZ(n),other=Math.floor(play.getY(n)),worn=Math.round(play.getW(n)),bones=new Map();
  const limb=slot=>{
   if(!bones.has(slot)){
    const a=rig.rows[i][slot].elements,b=rig.rows[Math.min(i+1,rig.rows.length-1)][slot].elements,c=rig.rows[other][slot].elements;
    bone.elements.forEach((_,j)=>{const x=a[j]+(b[j]-a[j])*t;bone.elements[j]=x+(c[j]-x)*mix});
    bones.set(slot,at.clone().multiply(bone));
   }
   return bones.get(slot);
  };
  for(let j=0;j<index.count;j++){
   const k=index.getX(j),wear=Math.round(tags.getW(k));
   if(wear&&!(worn>>(wear-1)&1)){j+=2-j%3;continue}
   v.fromBufferAttribute(position,k).applyMatrix4(limb(Math.round(tags.getX(k))));xyz.push(v.x,v.y,v.z);
  }
 }
 const mesh=new Mesh(new BufferGeometry().setAttribute('position',new Float32BufferAttribute(xyz,3)));
 mesh.name=crowd.name;mesh.updateMatrixWorld(true);return mesh;
}
// Every crowd that can be seen below a node. The flakes of a crowd that crumbles
// carry the same poses, but they are not people.
export function crowds(root){
 const list=[];
 root.traverseVisible(o=>{if(o.isInstancedMesh&&o.geometry.attributes.play&&!o.userData.opticalOnly)list.push(o)});
 return list;
}
// Everybody in them: where they stand, which clip they are in and how far, and where
// a joint of theirs is in the world.
export function people(root,rigs=[]){
 const list=[];
 for(const mesh of crowds(root)){
  const {play}=mesh.geometry.attributes,rig=rigs.find(({bones})=>bones===mesh.material.bones),named=row=>rig?Object.entries(rig.clips).find(([,c])=>row>=c.start&&row<=c.start+c.frames):[];
  for(let n=0;n<mesh.count;n++){
   const at=new Matrix4();mesh.getMatrixAt(n,at);at.premultiply(mesh.matrixWorld);
   const row=play.getX(n),blend=play.getZ(n),[clip,c]=named(row),mostly=blend>.5?named(play.getY(n))[0]:clip;
   // `mostly` is the clip that is seen when one of them runs over into another.
   list.push({mesh,n,at,row,clip,mostly,u:c&&(row-c.start)/c.frames,blend,worn:play.getW(n),rig,
    // In the frame of the figure, or in the world.
    joint(slot,world=true){const i=Math.floor(row),a=rig.rows[i][slot].elements,b=rig.rows[Math.min(i+1,rig.rows.length-1)][slot].elements,v=new Vector3(...[12,13,14].map(j=>a[j]+(b[j]-a[j])*(row-i)));return world?v.applyMatrix4(at):v}});
  }
 }
 return list;
}
const into=(sum,list)=>{for(let i=0;i<list.length;i++)sum=(sum*31+Math.round(list[i]*4096))%2147483647;return sum};
const dynamic=35048;
// One number for where a mesh stands and what shape it has now.
export function stance(o){
 let sum=into(1,o.matrixWorld.elements);
 if(o.isInstancedMesh)sum=into(sum,o.instanceMatrix.array.subarray(0,o.count*16));
 const {position}=o.geometry.attributes;
 return position.usage===dynamic?into(sum,position.array):sum;
}
// One number for everything a scene shows and can change.
export function print(root){
 let sum=0;
 root.updateMatrixWorld(true);
 root.traverseVisible(o=>{
  if(!o.isMesh&&!o.isPoints)return;
  sum=into(sum,[o.id%997,o.count??1]);sum=into(sum,o.matrixWorld.elements);
  const {play}=o.geometry.attributes;
  if(o.isInstancedMesh)sum=into(sum,o.instanceMatrix.array.subarray(0,o.count*16));
  if(play)sum=into(sum,play.array.subarray(0,o.count*4));
  if(o.geometry.attributes.position.usage===dynamic)sum=into(sum,o.geometry.attributes.position.array);
  for(const {value} of Object.values(o.material.uniforms??{}))if(typeof value==='number')sum=into(sum,[value]);else if(ArrayBuffer.isView(value))sum=into(sum,value);
 });
 return sum;
}
export function cost(root){
 let draws=0,shadows=0,triangles=0;
 root.traverseVisible(o=>{
  if(!o.isMesh&&!o.isPoints)return;
  draws++;triangles+=o.isMesh?(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1):0;
  const m=o.material;
  if(o.isMesh&&!m.transparent&&(m.isMeshLambertMaterial||m.isMeshBasicMaterial)&&!o.customDepthMaterial)shadows++;
 });
 return {draws,shadows,triangles};
}
