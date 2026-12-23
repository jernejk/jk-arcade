import assert from 'node:assert/strict';
import test from 'node:test';
import {Color,Group,PerspectiveCamera} from '../vector-tide/three.mjs';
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
 const spire=returnCity.getObjectByName('Spire');
 const lamps=spire.children.find(x=>x.material?.isMeshBasicMaterial).geometry.attributes.color;
 const gold=new Color('#ecc18e');
 let rooms=0;
 for(let i=0;i<lamps.count;i++){
  const dr=lamps.getX(i)-gold.r,dg=lamps.getY(i)-gold.g,db=lamps.getZ(i)-gold.b;
  if(Math.abs(dr)+Math.abs(dg)+Math.abs(db)<1e-5)rooms++;
 }
 assert.equal(rooms,12,'exactly three road-facing warm window quads survive in the Spire');
 assert.ok(faces(returnCity,'Flight deck')>faces(arrival,'Flight deck')*2/3,'occupied district remains readable');
 const train=returnCity.getObjectByName('Westbound local');
 assert.ok(train);
 const lights=train.children.find(o=>o.material?.isMeshBasicMaterial).geometry.attributes.color;
 let dim=0,bright=0;
 for(let i=0;i<lights.count;i++){
  if(lights.getX(i)<.08)dim++;else bright++;
 }
 assert.ok(dim>bright*4&&bright>0,'the local keeps its headlamps but the carriages go dark');
 assert.ok(!returnCity.getObjectByName('Eastbound express'));
});
