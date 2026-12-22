import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {landmarkCamera} from '../vector-tide/tour-camera.mjs';

test('Tony’s vision holds the fallen heroes, broken shield and invading ships in one composition',()=>{
 const course=createDoomVisit(),group=new Group();
 const refresh=course.scenery({course,group,random:rand(course.seed)});
 const step=p=>{refresh(0,0,{s:p*course.length});group.updateMatrixWorld(true)};
 const mound=group.getObjectByName('Fallen Avengers on the crest');
 const shield=group.getObjectByName('Broken shield omen');
 const breach=group.getObjectByName('Ominous vision breach');
 const tony=group.getObjectByName('Tony beneath the mountain');
 const holder=tony.getObjectByName('warning');
 const helmet=holder.getObjectByName('Tony looks toward the fallen');
 const left=holder.getObjectByName('Left shield grip'),right=holder.getObjectByName('Right shield grip');
 const ships=Array.from({length:4},(_,i)=>group.getObjectByName('Ship crossing the vision breach '+(i+1)));
 assert.deepEqual(mound.children.filter(x=>x.isGroup).map(x=>x.name),['Captain America','Black Widow','Hawkeye','Hulk','Thor']);
 step(.25);
 assert.ok(!mound.visible&&!breach.visible&&ships.every(x=>!x.visible));
 step(.304);
 assert.ok(mound.visible&&shield.visible&&breach.visible&&ships.every(x=>x.visible));
 assert.equal(shield.parent,holder,'shield follows Tony, not the terrain');
 assert.ok(helmet.rotation.x<-.45,'Tony lifts his face toward the crest');
 assert.ok(tony.position.y< -5&&tony.rotation.x<-.15,'Tony is seated and leaning into the rock');
 assert.ok(mound.getObjectByName('Thor').position.y>tony.scale.y*34,'mountain towers over Tony');
 const point=node=>node.getWorldPosition(new Vector3());
 // Both grip centres intersect their corresponding animated shard rim.
 function nearestSurface(grip,shard){
  const target=point(grip),vertex=new Vector3();
  let nearest=Infinity;
  shard.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const positions=mesh.geometry.attributes.position;
   for(let i=0;i<positions.count;i++){
    vertex.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
    nearest=Math.min(nearest,target.distanceTo(vertex));
   }
  });
  return nearest;
 }
 for(const p of [.288,.301,.304,.315]){
  step(p);
  assert.ok(nearestSurface(left,shield.children[0])<.95,'left grip rests on its shard');
  assert.ok(nearestSurface(right,shield.children[1])<.95,'right grip rests on its shard');
 }
 step(.304);
 const before=ships.map(x=>x.position.z);
 for(const aspect of [390/844,844/390]){
  const camera=new PerspectiveCamera(60,aspect,1,1100);
  const shot=course.heroShot(course,.304*course.length);
  landmarkCamera(camera,shot,shot.t);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  function project(node,y=0,z=0){
   return new Vector3(0,y,z).applyMatrix4(node.matrixWorld).project(camera);
  }
  // Test the silhouette gap and not just the two group origins: two
  // shifted meshes could still read as one joined disc from the camera.
  const silhouette=shield.children.map(shard=>{
   let left=Infinity,right=-Infinity;
   shard.traverse(mesh=>{if(mesh.isMesh){
    const positions=mesh.geometry.attributes.position,vertex=new Vector3();
    for(let i=0;i<positions.count;i++){
     const x=vertex.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld).project(camera).x;
     left=Math.min(left,x);right=Math.max(right,x);
    }
   }});
   return {left,right};
  });
  const pixels=(silhouette[1].left-silhouette[0].right)*(aspect<1?390:844)/2;
  assert.ok(pixels>5,'two shield silhouettes remain separated by visible space');
  const upper=project(breach),middle=project(mound.getObjectByName('Hulk'),2),lower=project(shield);
  for(const {x,y,z} of [upper,middle,lower])assert.ok(Math.abs(x)<.90&&Math.abs(y)<.92&&z<1);
  assert.ok(upper.y>middle.y&&middle.y>lower.y,'breach, crest, shield read in descending screen order');
 }
 step(.309);
 assert.ok(ships.every((ship,i)=>ship.position.z>before[i]),'ships fly out of the breach');
 step(.368);
 assert.ok(!mound.visible&&!breach.visible&&ships.every(x=>!x.visible));
});

test('the warning tableau rises before its fixed composition; the portal fades separately by distance',()=>{
 const course=createDoomVisit(),group=new Group(),refresh=course.scenery({course,group,random:rand(course.seed)});
 const stage=group.getObjectByName('Tony’s warning');
 const breach=group.getObjectByName('Ominous vision breach');
 const {power}=breach.children.find(node=>node.isMesh).material.uniforms;
 const step=(p,t=0)=>{
  refresh(t,0,{s:p*course.length});
  return {y:stage.position.y,alpha:power.value,stage:stage.visible};
 };
 const p=[.250,.253,.265,.274,.281,.288,.296,.304],samples=p.map(x=>step(x));
 assert.ok(!samples[0].stage&&samples[1].stage&&samples[1].y+41<0,'visibility starts below the waterline');
 for(let i=2;i<samples.length;i++)assert.ok(samples[i].y>=samples[i-1].y,'the whole stage rises continuously');
 assert.ok(samples[2].y<67&&samples[2].alpha===0,'body movement precedes the separate portal cue');
 assert.ok(samples[4].alpha>0&&samples[4].alpha<1&&samples[6].alpha===1);
 assert.equal(samples.at(-1).y,course.point(.305).p.y,'the final pose and camera anchors are untouched');
 assert.deepEqual(step(.274,8),samples[3],'replaying, seeking, and reduced motion share distance-bound poses');
 assert.deepEqual(step(.304,0),samples.at(-1),'a chapter jump never inherits an old stage height or opacity');
});
