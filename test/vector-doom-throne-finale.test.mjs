import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {landmarkCamera} from '../vector-tide/tour-camera.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {lap3Finish,lap3Scene,lap3Shot} from '../vector-tide/doom-lap3.mjs';

test('the finale sends the actual road under a solid crown vault into the Battleworld sky',()=>{
 const course=createDoomVisit(),group=new Group(),update=lap3Scene(forms({course,group}));
 const find=name=>group.getObjectByName(name);
 const throne=find('Seat above the road'),world=find('Battleworld · intact world behind the crown');
 assert.ok(throne&&world&&world.parent===throne&&world.position.z<-170);
 assert.notEqual(world,find('Earth split into drifting pieces'));
 const paint=p=>{update(0,p);group.updateMatrixWorld(true)};
 paint(2.16);assert.equal(throne.visible,false);
 paint(2.926);assert.equal(throne.visible,true);
 const roof=throne.children.filter(o=>o.isMesh);
 const ceiling=(p,x)=>{
  const f=course.point(p,x,1),ray=new Raycaster(f.p,f.up,0,125);
  return ray.intersectObjects(roof,false)[0]?.distance;
 };
 for(const p of [.973,.977,.981])for(const x of [-8,0,8]){
  const h=ceiling(p,x);
  assert.ok(h>21&&h<45,'solid structural vault directly over the lane');
 }
 assert.equal(ceiling(.987,0),undefined,'the road emerges into open sky');
 assert.ok(lap3Shot(course,2.977)==null,'underpass stays on the moving camera');
 const take=lap3Shot(course,2.926);
 for(const aspect of [390/720,844/390]){
  const camera=new PerspectiveCamera(60,aspect,1,1100);
  landmarkCamera(camera,take,take.t);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  for(const [name,o] of [
   ['globe',world.getWorldPosition(new Vector3())],
   ['throne',find('Throne rising like a sun').localToWorld(new Vector3(0,89,0))]
  ]){
   const p=o.project(camera);
   assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.9&&p.z>0&&p.z<1,name+' framed together');
  }
 }
 // The lens follows behind the pilot. The exit beacon must clear the
 // picture before the last frame, not bisect the intact world's silhouette.
 paint(2.993);
 const structure=throne.children.filter(o=>o!==world);
 for(const x of [-8,0,8]){
  const eye=course.at(2.993*course.length-19,x,5.4).p;
  for(const local of [[0,0,0],[-48,0,0],[48,0,0],[0,-48,0],[0,48,0]]){
   const to=world.localToWorld(new Vector3(...local)).sub(eye);
   const ray=new Raycaster(eye,to.clone().normalize(),0,to.length());
   assert.equal(ray.intersectObjects(structure,true).length,0,
    'unoccluded globe beyond the gate at lane '+x);
  }
 }
 paint(lap3Finish);assert.equal(throne.visible,true);
});
