import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera} from '../vector-tide/three.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';

test('the returning city holds the same skyline, with a visibly depopulated side',()=>{
 const course=createDoomVisit(),group=new Group();
 course.scenery({course,group,camera:new PerspectiveCamera(),random:rand(course.seed)});
 const arrival=group.getObjectByName('Manhattan cross-town junction');
 const returnCity=group.getObjectByName('Manhattan cross-town junction · silent');
 const faces=(city,name)=>{
  const tower=city.getObjectByName(name);
  const lit= tower.children.find(x=>x.material?.isMeshBasicMaterial);
  return lit.geometry.attributes.color.count;
 };
 for(const name of ['Spire','Flight deck']){
  assert.deepEqual(arrival.getObjectByName(name).position,returnCity.getObjectByName(name).position);
 }
 assert.ok(faces(returnCity,'Spire')<faces(arrival,'Spire')/4,'dark district loses most window lights');
 assert.ok(faces(returnCity,'Flight deck')>faces(arrival,'Flight deck')*2/3,'occupied district remains readable');
 assert.ok(returnCity.getObjectByName('Westbound local'));
 assert.ok(!returnCity.getObjectByName('Eastbound express'));
});
