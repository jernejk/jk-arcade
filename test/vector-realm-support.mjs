// Shared by the tests of the last lap: the story as the game draws it, people as they
// are really posed, one number for everything that can move, and what a scene costs.
import {BufferGeometry,Float32BufferAttribute,Group,Matrix4,Mesh,PerspectiveCamera,Scene,Vector3} from '../vector-tide/three.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';

// What a clock says that starts with the story and runs at the pace of the tour.
export const clock=p=>(p-1.92)*170+1;
// The whole story, as the game draws it: the same lens at the same distance. Weather
// and torn sky hang on the scene itself, everything else on its group.
export function stage(road,aspect=16/9){
 const scene=new Scene(),group=new Group(),camera=new PerspectiveCamera(55,aspect,.5,2400),pilot={s:0,x:0};
 const draw=road.scenery({course:road,scene,group,camera,random:rand(road.seed)}),guide=new Guide({course:road,me:pilot,format:'tour'},true),layer=group.getObjectByName('Pieces of six cities');
 scene.add(group);
 return {scene,group,camera,layer,find:name=>layer.getObjectByName(name),
  at(p,t=clock(p)){
   pilot.s=p*road.length;const shot=guide.shot;
   if(shot.kind==='landmark')landmarkCamera(camera,shot.stop,shot.t);else pilotCamera(camera,road,pilot,shot);
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
   draw(t,1/60,{s:pilot.s});scene.updateMatrixWorld(true);
  }};
}

// The bodies of a crowd in the pose of this moment, with only what each of them
// wears: read from the same texture and mixed the same way as in the shader.
// `only(at,n)` may leave out whoever stands nowhere near what is being tested.
export function posed(crowd,only=()=>true){
 const {rig:tags,play,position}=crowd.geometry.attributes,index=crowd.geometry.index,{data,width}=crowd.material.bones.image;
 const xyz=[],at=new Matrix4(),v=new Vector3(),one=new Float64Array(12),two=new Float64Array(12);
 const read=(row,slot,out)=>{const y=Math.floor(row),t=row-y,a=(y*width+slot*3)*4,b=a+width*4;for(let j=0;j<12;j++)out[j]=data[a+j]+(data[b+j]-data[a+j])*t};
 for(let n=0;n<crowd.count;n++){
  crowd.getMatrixAt(n,at);at.premultiply(crowd.matrixWorld);
  if(!only(at,n))continue;
  const mix=play.getZ(n),worn=Math.round(play.getW(n)),bones=new Map();
  const limb=slot=>{
   if(!bones.has(slot)){
    read(play.getX(n),slot,one);
    if(mix>0){read(play.getY(n),slot,two);for(let j=0;j<12;j++)one[j]+=(two[j]-one[j])*mix}
    bones.set(slot,new Matrix4().set(...one,0,0,0,1).premultiply(at));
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
   const row=play.getX(n),blend=play.getZ(n),[clip,c]=named(row),[second,d]=blend>0?named(play.getY(n)):[],mostly=blend>.5?second:clip;
   // `mostly` is the clip that is seen when one of them runs over into another.
   // `second` is the other one, and `v` how far that is.
   list.push({mesh,n,at,row,clip,mostly,u:c&&(row-c.start)/c.frames,second,v:d&&(play.getY(n)-d.start)/d.frames,blend,worn:play.getW(n),rig,
    // In the frame of the figure, or in the world.
    joint(slot,world=true){const i=Math.floor(row),a=rig.rows[i][slot].elements,b=rig.rows[Math.min(i+1,rig.rows.length-1)][slot].elements,v=new Vector3(...[12,13,14].map(j=>a[j]+(b[j]-a[j])*(row-i)));return world?v.applyMatrix4(at):v}});
  }
 }
 return list;
}
// The most changes that any corner of a set of puppets goes through over a row of looks,
// of the corners that are `inside` at one of them. A small thing that is up or down
// changes once; one that swings and rings changes at every look.
export function changes(puppets,inside,looks){
 const sides=puppets.children.map(({geometry})=>{const {array}=geometry.attributes.position,n=array.length/3;return {array,last:null,times:new Uint16Array(n),mine:new Uint8Array(n)}}),v=new Vector3();
 for(const look of looks){
  look();
  for(const side of sides){
   const {array,last,times,mine}=side;
   for(let i=0;i<mine.length;i++){
    if(!mine[i]&&array[i*3+1]>-399&&inside(v.fromArray(array,i*3)))mine[i]=1;
    if(last&&(Math.abs(array[i*3]-last[i*3])+Math.abs(array[i*3+1]-last[i*3+1])+Math.abs(array[i*3+2]-last[i*3+2])>1e-4))times[i]++;
   }
   side.last=array.slice();
  }
 }
 let most=0,corners=0;
 for(const {times,mine} of sides)mine.forEach((yes,i)=>{if(yes){corners++;most=Math.max(most,times[i])}});
 return {most,corners};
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
// One number for everything a scene shows and can change: which things there are, where
// they stand and in which pose, which part of them is drawn, and what their shaders are
// told. Two scenes that were built alike have the same number.
export function print(root){
 let sum=0,place=0;const number=new Map();
 root.updateMatrixWorld(true);root.traverse(o=>number.set(o,place++));
 root.traverseVisible(o=>{
  if(!o.isMesh&&!o.isPoints)return;
  const {geometry}=o,copies=o.count??(geometry.isInstancedBufferGeometry?Math.min(geometry.instanceCount,1e6):1);
  sum=into(sum,[number.get(o),copies,geometry.drawRange.start,Math.min(geometry.drawRange.count,1e6)]);sum=into(sum,o.matrixWorld.elements);
  if(o.isInstancedMesh)sum=into(sum,o.instanceMatrix.array.subarray(0,copies*16));
  if(o.instanceColor)sum=into(sum,o.instanceColor.array.subarray(0,copies*3));
  const {position}=geometry.attributes;
  for(const [name,one] of Object.entries(geometry.attributes)){
   if(one.isInstancedBufferAttribute)sum=into(sum,one.array.subarray(0,copies*one.itemSize));
   // A puppet that is put away lies far below the road, and nobody turns it over there.
   else if(one.usage===dynamic)sum=into(sum,name==='normal'?one.array.filter((_,i)=>position.getY(Math.floor(i/3))>-399):one.array);
  }
  for(const {value} of Object.values(o.material.uniforms??{}))if(typeof value==='number')sum=into(sum,[value]);else if(ArrayBuffer.isView(value))sum=into(sum,value);else if(value?.toArray)sum=into(sum,value.toArray());
 });
 return sum;
}
export function cost(root){
 let draws=0,shadows=0,triangles=0;
 root.traverseVisible(o=>{
  if(!o.isMesh&&!o.isPoints)return;
  draws++;triangles+=o.isMesh?(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:o.geometry.isInstancedBufferGeometry?o.geometry.instanceCount:1):0;
  const m=o.material;
  if(o.isMesh&&!m.transparent&&(m.isMeshLambertMaterial||m.isMeshBasicMaterial)&&!o.customDepthMaterial)shadows++;
 });
 return {draws,shadows,triangles};
}
