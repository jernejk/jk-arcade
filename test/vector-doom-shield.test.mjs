import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {lap3Scene,lap3Shot,lap3Views} from '../vector-tide/doom-lap3.mjs';
import {landmarkCamera} from '../vector-tide/tour-camera.mjs';

test('the wharf shield reveals a small red seal inside the star on both phone cameras',()=>{
 const course=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera(60,1,1,1100);
 const paint=lap3Scene(forms({course,group}),{course,camera});
 const shield=group.getObjectByName('Fallen shield');
 const bands=shield.children.find(o=>o.material?.isMeshLambertMaterial);
 const enamel=shield.children.find(o=>o.material?.isMeshBasicMaterial);
 const {position,color}=enamel.geometry.attributes;
 const seal=[];
 for(let i=0;i<position.count;i++){
  // Isolate the dark red engraving from the pale star and blue enamel.
  if(color.getX(i)>color.getY(i)*2&&color.getX(i)>color.getZ(i))
   seal.push(new Vector3().fromBufferAttribute(position,i));
 }
 assert.ok(seal.length>0);
 const rim=bands.geometry.attributes.position;
 const edge=Array.from({length:rim.count},(_,i)=>new Vector3().fromBufferAttribute(rim,i));
 for(const [w,h] of [[390,844],[844,390]])for(const p of [2.281,2.291,2.305,2.318]){
  const shot=lap3Shot(course,p);
  camera.aspect=w/h;landmarkCamera(camera,shot,shot.t);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  paint(160*p,p);group.updateMatrixWorld(true);
  const project=points=>new Box3().setFromPoints(points.map(v=>shield.localToWorld(v.clone()).project(camera)));
  const body=project(edge),mark=project(seal);
  const span=box=>(box.max.x-box.min.x)*w/2;
  assert.ok(body.min.x>-1&&body.max.x<1&&body.min.y>-1&&body.max.y<1);
  assert.ok(span(mark)>=16&&span(mark)<.30*span(body),'visible engraving within the star');
  const visible=[];
  group.traverseVisible(o=>{if(o.isMesh)visible.push(o)});
  const ray=new Raycaster();
  ray.setFromCamera(mark.getCenter(new Vector3()),camera);
  assert.ok(ray.intersectObjects(visible,false)[0]?.object===enamel,'the impact leaves the seal in view');
 }
 const chapter=lap3Views(course).find(view=>view.at===2.305);
 assert.match(chapter.hint,/\bshield\b/i);
 assert.doesNotMatch(chapter.hint,/HYDRA/i,'the emblem is a visual clue');
});
