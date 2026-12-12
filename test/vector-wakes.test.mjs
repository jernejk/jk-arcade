import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera} from '../vector-tide/three.mjs';
import {buildCourse,tracks,rand} from '../vector-tide/tracks.mjs';
import {cities} from '../vector-tide/cities.mjs';

for(const [id,far,near] of [['brisbane',.66,.04],['valley',.38,.74],['maribor',.77,.04]]){
 test(id+' wakes follow the selected pilot and restore on closing Photo mode',()=>{
  const course=buildCourse(tracks.find(t=>t.id===id));
  const group=new Group(),race=new PerspectiveCamera(),photo=new PerspectiveCamera();
  race.position.copy(course.at(far*course.length).p);
  photo.position.copy(course.at(near*course.length).p);
  const update=cities({course,group,camera:race,random:rand(course.seed)});
  const mesh=group.getObjectByName('Bow waves');
  const {position,color}=mesh.geometry.attributes;
  for(const time of [0,2.5]){
   // The race never drew this pose. A photo must build the missing foam,
   // including the frozen pose used when extra motion is disabled.
   const version=position.version;
   update(time,0,race);
   assert.equal(mesh.visible,false);
   assert.equal(position.version,version);
   update.waterfront(time,photo);
   assert.equal(mesh.visible,true);
   assert.equal(position.version,version+1);
   assert.ok(position.array.every(Number.isFinite));
   assert.ok(color.array.some((v,i)=>i%4===3&&v>0));

   // Switching pilots and exporting the same frame reuse the geometry.
   update.waterfront(time,race);
   assert.equal(mesh.visible,false);
   update.waterfront(time,photo);
   update.waterfront(time,photo);
   assert.equal(mesh.visible,true);
   assert.equal(position.version,version+1);
   update.waterfront(time,race);
   assert.equal(mesh.visible,false);
  }
 });
}
