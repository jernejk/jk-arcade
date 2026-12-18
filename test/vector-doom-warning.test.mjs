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
 const ships=Array.from({length:4},(_,i)=>group.getObjectByName('Ship crossing the vision breach '+(i+1)));
 assert.deepEqual(mound.children.filter(x=>x.isGroup).map(x=>x.name),['Captain America','Black Widow','Hawkeye','Hulk','Thor']);
 step(.25);
 assert.ok(!mound.visible&&!breach.visible&&ships.every(x=>!x.visible));
 step(.304);
 assert.ok(mound.visible&&shield.visible&&breach.visible&&ships.every(x=>x.visible));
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
  const upper=project(breach),middle=project(mound.getObjectByName('Hulk'),2),lower=project(shield);
  for(const {x,y,z} of [upper,middle,lower])assert.ok(Math.abs(x)<.90&&Math.abs(y)<.92&&z<1);
  assert.ok(upper.y>middle.y&&middle.y>lower.y,'breach, crest, shield read in descending screen order');
 }
 step(.309);
 assert.ok(ships.every((ship,i)=>ship.position.z>before[i]),'ships fly out of the breach');
 step(.368);
 assert.ok(!mound.visible&&!breach.visible&&ships.every(x=>!x.visible));
});
