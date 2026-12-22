// Shared by the tests of the last lap: people as they are really posed, one
// number for everything that can move, and what a scene costs to draw.
import {BufferGeometry,Float32BufferAttribute,Matrix4,Mesh,Vector3} from '../vector-tide/three.mjs';

// The bodies of a crowd in the pose of this moment, with only what each of them
// wears. The mesh itself knows its limbs round their own joints, in every size.
export function posed(crowd,rig){
 const {rig:tags,play,position}=crowd.geometry.attributes,index=crowd.geometry.index,xyz=[],at=new Matrix4(),bone=new Matrix4(),v=new Vector3();
 for(let n=0;n<crowd.count;n++){
  crowd.getMatrixAt(n,at);at.premultiply(crowd.matrixWorld);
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
// One number for everything a scene shows and can change.
export function print(root){
 let sum=0;
 const add=list=>{for(let i=0;i<list.length;i++)sum=(sum*31+Math.round(list[i]*4096))%2147483647};
 root.updateMatrixWorld(true);
 root.traverseVisible(o=>{
  if(!o.isMesh&&!o.isPoints)return;
  add([o.id%997,o.count??1]);add(o.matrixWorld.elements);
  const {play}=o.geometry.attributes;
  if(o.isInstancedMesh)add(o.instanceMatrix.array.subarray(0,o.count*16));
  if(play)add(play.array.subarray(0,o.count*4));
  if(o.geometry.attributes.position.usage===35048)add(o.geometry.attributes.position.array);
  for(const {value} of Object.values(o.material.uniforms??{}))if(typeof value==='number')add([value]);else if(ArrayBuffer.isView(value))add(value);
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
