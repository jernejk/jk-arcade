import assert from 'node:assert/strict';
import test from 'node:test';
import {Color,Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {endgameShot} from '../vector-tide/doom-endgame.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {roadClearance} from './vector-clearance.mjs';

function stage(){
 const course=createDoomVisit(),group=new Group();
 const update=course.scenery({course,group,random:rand(course.seed)});
 const pose=p=>{update(160*p,1/60,{s:p*course.length});group.updateMatrixWorld(true)};
 const find=name=>group.getObjectByName(name);
 const world=name=>find(name).getWorldPosition(new Vector3());
 return {course,find,pose,world};
}

test('cover fire precedes a sustained block, then the fists separate on the retreat',()=>{
 const {find,pose,world}=stage();
 const gap=()=>world('Hulk knuckle').distanceTo(world('Thanos guard contact'));
 const tracer=find('Cover fire'),guard=find('Hulk stops the gauntlet');
 pose(1.628);
 assert.ok(tracer.visible&&gap()>1&&!guard.visible);
 const start=world('War Machine palm cannon'),target=world('Diving breach ship');
 const ray=tracer.localToWorld(new Vector3(0,0,1)).sub(world('Cover fire'));
 assert.ok(ray.normalize().dot(target.sub(start).normalize())>.99999);
 for(const p of [1.648,1.649,1.65,1.651,1.652]){
  pose(p);
  assert.ok(gap()<1e-5&&guard.visible&&!tracer.visible);
 }
 pose(1.665);assert.ok(gap()>3&&!guard.visible);
 pose(1.649);assert.ok(gap()<1e-5&&guard.visible,'the same contact survives a backwards seek');
});

test('the throw clears every carrier’s eyes as they watch, catch and turn',()=>{
 const {course,pose,find}=stage();
 const names=['Valkyrie','Wanda','Captain Marvel','Shuri'];
 const heads=names.map(name=>find(name+' head'));
 const glove=find('The stones change hands'),ray=new Raycaster();
 const cameras=[390/844,844/390].map(aspect=>new PerspectiveCamera(60,aspect,1,1100));
 for(let i=14190;i<14930;i++){
  const p=i/10000,shot=endgameShot(course,p);
  pose(p);
  for(const camera of cameras){
   landmarkCamera(camera,shot,shot.t);
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
   for(const head of heads)for(const side of [-1,1]){
    const eye=head.localToWorld(new Vector3(.41*side,6.4,.97));
    ray.far=camera.position.distanceTo(eye);
    ray.set(camera.position,eye.sub(camera.position).normalize());
    assert.equal(ray.intersectObject(glove,true).length,0,head.name+' obscured at '+p);
   }
  }
 }
 for(const [j,p] of [[1,1.447],[2,1.465],[3,1.483]]){
  pose(p-.003);
  const incoming=heads[j].matrixWorld.clone(),neck=heads[j].parent;
  assert.ok(neck.rotation.x<-.2,'looks up for the catch');
  pose(p+.0015);assert.ok(neck.rotation.x>.1,'looks down as the arm absorbs the catch');
  pose(p-.003);assert.deepEqual(heads[j].matrixWorld,incoming);
 }
});

test('the spinning hammer clears the broken span and stays in view before the close-up',()=>{
 const {course,pose,find}=stage(),hammer=find('Mjolnir comes to Steve');
 const cameras=[390/844,844/390].map(aspect=>new PerspectiveCamera(60,aspect,1,1100));
 pose(1.499);const start=hammer.rotation.z;
 for(let i=1499;i<1549;i++){
  const s=i*course.length/1000;
  pose(i/1000);
  for(const camera of cameras){
   pilotCamera(camera,course,{s,x:0,speed:34},{kind:'horizon',reveals:[]});
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
   const v=hammer.localToWorld(new Vector3(0,4.2,0)).project(camera);
   assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y))<.9&&Math.abs(v.z)<1,'hammer cropped at '+i/1000);
  }
 }
 assert.ok(start-hammer.rotation.z>6,'one turn before the throw to Steve');
});

test('the clenched block carries the same six stone colors as the relay glove',()=>{
 const {find,pose}=stage();
 pose(1.657);
 const wrist=find('Thanos held back').getObjectByName('Thanos wrist');
 const palette=o=>{
  const colors=o.children.find(x=>x.material?.isMeshBasicMaterial).geometry.attributes.color;
  return new Set(Array.from({length:colors.count},(_,i)=>new Color().fromBufferAttribute(colors,i).getHex()));
 };
 const guard=palette(wrist),relay=palette(find('The stones change hands'));
 assert.equal(guard.size,6);
 for(const color of guard)assert.ok(relay.has(color));
});

test('the relay and incoming hammer stay inside the Director frame at both phone aspects',()=>{
 const {course,find,pose}=stage();
 const cameras=[390/844,844/390].map(aspect=>new PerspectiveCamera(60,aspect,1,1100));
 for(const [a,b,name,h] of [[1420,1492,'The stones change hands',0],[1550,1604,'Mjolnir comes to Steve',4.2]]){
  const subject=find(name);
  for(let i=a;i<=b;i++){
   const p=i/1000,shot=endgameShot(course,p);
   pose(p);
   for(const camera of cameras){
    landmarkCamera(camera,shot,shot.t);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    const v=subject.localToWorld(new Vector3(0,h,0)).project(camera);
    assert.ok(Math.abs(v.x)<.85&&Math.abs(v.y)<.82&&Math.abs(v.z)<1,name+' at '+p);
   }
  }
 }
});

test('each relief column and both banked ships clear the road during their full approach',()=>{
 const {course,find,pose,world}=stage();
 const clear=roadClearance(course.lap2Road);
 const sites=['Reinforcement ledge','The breach ships return','Gauntlet relay across the landing',
  'The team holds the field','Steve catches Mjolnir'].map(find);
 for(let i=1330;i<=1740;i++){
  pose(i/1000);
  for(const site of sites)if(site.visible)clear(site);
 }
 const vanguard='Vanguard through the breach';
 pose(1.528);const position=world(vanguard);
 pose(1.683);assert.ok(world(vanguard).distanceTo(position)>100);
 pose(1.528);assert.ok(world(vanguard).distanceTo(position)<1e-5);
});
