import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {roadClearance} from './vector-clearance.mjs';

test('three identical sentries pass clear of the road as the windows go dark in order',()=>{
 const course=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=course.scenery({course,group,camera,random:rand(course.seed)});
 const patrol=group.getObjectByName('Curfew patrol'),clear=roadClearance(course);
 const units=patrol.children.filter(o=>o.name==='Patrol unit');
 const rooms=patrol.children.filter(o=>o.name==='Occupied window');
 const beam=patrol.getObjectByName('Wrist searchlight').children[0];
 assert.equal(units.length,3);
 assert.ok(units.every(o=>o.children[0].geometry===units[0].children[0].geometry));
 const at=p=>{
  draw(p*160,1/60,{s:p*course.length});
  patrol.updateWorldMatrix(true,true);
  return rooms.map(room=>room.children[0].material.color.r>.5);
 };
 at(1.555);assert.equal(patrol.visible,false);
 assert.deepEqual(at(2.54),[true,true,true]);
 assert.deepEqual(at(2.555),[false,true,true]);
 const initial=beam.matrix.clone();
 for(let i=0;i<81;i++){
  at(2.49+i*.002);
  assert.ok(clear(patrol)<=350);
  if(!beam.visible)continue;
  const lamp=units[0].localToWorld(new Vector3(3.34,-.35,.27));
  assert.ok(beam.getWorldPosition(new Vector3()).distanceTo(lamp)<1e-5);
  assert.ok(Math.abs(new Vector3(0,0,1).applyMatrix4(beam.matrix).z-.39)<1e-5);
 }
 assert.deepEqual(at(2.563),[false,false,true]);
 assert.deepEqual(at(2.575),[false,false,false]);
 at(2.67);assert.equal(patrol.visible,false);
 at(2.555);assert.ok(beam.visible&&beam.matrix.equals(initial));
});
