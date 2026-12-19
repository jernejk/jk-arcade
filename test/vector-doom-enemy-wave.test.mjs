import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {endgameShot} from '../vector-tide/doom-endgame.mjs';
import {landmarkCamera} from '../vector-tide/tour-camera.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {roadClearance} from './vector-clearance.mjs';

function stage(){
 const course=createDoomVisit(),group=new Group();
 const update=course.scenery({course,group,random:rand(course.seed)});
 const pose=p=>{update(160*p,1/60,{s:p*course.length});group.updateMatrixWorld(true);};
 const find=name=>group.getObjectByName(name);
 const ships=['Distant Leviathan 0','Distant Leviathan 1','Diving breach ship','Banking wingman'].map(find);
 return {course,pose,find,ships,army:find('The first ash wave')};
}
const surface=actor=>actor.children.filter(o=>o.isMesh).map(o=>o.geometry.attributes.position.array.slice());

test('the final enemy formation sheds its own facets and clears before the second wave',()=>{
 const {pose,find,army,ships,course}=stage();
 const dust=find('Thanos breaks into ash'),titan=find('Thanos after Tony’s snap');
 const line=find('The last enemy line'),clear=roadClearance(course.lap2Road);
 pose(1.74);
 assert.ok(clear(line)<630,'only the ranks and their platforms need new geometry');
 for(let i=1752;i<1855;i++){
  pose(i/1000);
  clear(line);
 }
 pose(1.78);
 assert.ok(army.visible&&ships.every(ship=>ship.parent===army&&ship.visible));
 pose(1.847);
 const rank=army.getObjectByName('Chitauri on the parapet'),actors=[...ships,rank];
 const intact=actors.map(surface);
 pose(1.8505);
 assert.ok(army.visible&&titan.visible&&!dust.visible);
 const ash=actors.map(surface);
 ash.forEach((chips,i)=>assert.notDeepEqual(chips,intact[i]));
 pose(1.855);
 assert.ok(!army.visible&&titan.visible&&!dust.visible);
 pose(1.861);
 assert.ok(!army.visible&&dust.visible);
 pose(1.8505);
 assert.deepEqual(actors.map(surface),ash,'the same plates drift to the same places after a seek');
 pose(1.844);
 assert.deepEqual(actors.map(surface),intact);
});

test('seeking from the ash wave restores all borrowed ships to their original flybys',()=>{
 const {pose,ships}=stage();
 const state=()=>ships.map(actor=>({
  parent:actor.parent.name,visible:actor.visible,order:actor.rotation.order,
  matrix:actor.matrixWorld.toArray(),faces:surface(actor)
 }));
 for(const p of [1.362,1.525,1.648]){
  pose(p);
  const initial=state();
  pose(1.8505);
  pose(p);
  assert.deepEqual(state(),initial,'restore formation at '+p);
 }
});

test('both Leviathans and the central rank are visible around Tony at the snap',()=>{
 const {pose,course,ships,army,find}=stage(),p=1.847;
 pose(p);
 const shot=endgameShot(course,p),ray=new Raycaster();
 const front=[find('Tony’s approach'),find('Thanos after Tony’s snap')];
 const middle=army.children.filter(o=>o.name==='Chitauri on the parapet')[1];
 const targets=[...ships.slice(0,2).map(ship=>ship.getWorldPosition(new Vector3())),
  middle.localToWorld(new Vector3(3.75,4,-1.24))];
 for(const aspect of [390/844,844/390]){
  const camera=new PerspectiveCamera(60,aspect,1,1100);
  landmarkCamera(camera,shot,shot.t);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  for(const point of targets){
   const v=point.clone().project(camera);
   assert.ok(Math.abs(v.x)<.9&&Math.abs(v.y)<.9&&Math.abs(v.z)<1);
   ray.set(camera.position,point.clone().sub(camera.position).normalize());
   assert.equal(ray.intersectObjects(front,true).length,0);
  }
 }
});
