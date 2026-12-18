import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, PerspectiveCamera } from '../vector-tide/three.mjs';
import { createDoomVisit } from '../vector-tide/doom-visit.mjs';
import { rand } from '../vector-tide/tracks.mjs';

test('the dock lowers a canister into a moving sled before the heist road leaves it behind',()=>{
 const {find,pose}=tour();
 const dock=find('Borrowed time · clandestine dock transfer');
 const cargo=find('Heist canister · loading'),sled=find('Quiet extraction sled');
 pose(1.080);
 assert.ok(dock.visible && cargo.position.y>6);
 pose(1.103);
 assert.ok(cargo.position.y-sled.position.y<1.1);
 const loaded=sled.position.clone();
 pose(1.120);
 assert.ok(sled.position.distanceTo(loaded)>12);
 assert.equal(cargo.position.x,sled.position.x);
 assert.equal(cargo.position.z,sled.position.z);
 pose(1.188);
 assert.equal(dock.visible,false);
});
test('Hold the Field stages the cast before the take and lets Hulk brace while Thanos yields',()=>{
 const {find,pose}=tour();
 const field=find('The team holds the field'),hulk=find('Hulk holds the line');
 const titan=find('Thanos held back'),rhodey=find('Rhodey · War Machine covers Hulk');
 pose(1.60);
 assert.ok(field.visible && rhodey.parent===field && hulk.parent===field);
 const start=hulk.position.clone(),guard=hulk.userData.limbs[0].arm.rotation.x;
 for(let i=1610;i<=1680;i++){
  pose(i/1000);
  assert.ok(titan.position.x-hulk.position.x>12,'Hulk and Thanos keep distinct foot positions through the approach');
 }
 assert.ok(start.distanceTo(hulk.position)>4);
 assert.ok(hulk.userData.limbs[0].arm.rotation.x<guard-.5);
 assert.ok(titan.position.x>49 && titan.rotation.z<-.1);
 pose(1.714);
 assert.equal(field.visible,false);
});
function tour(){
 const course=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const update=course.scenery({course,group,camera,random:rand(course.seed)});
 return {find:name=>group.getObjectByName(name),
  pose:p=>{update(p*180,1/60,{s:p*course.length});group.updateMatrixWorld(true);}};
}
