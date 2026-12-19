import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,Matrix4,PerspectiveCamera,Triangle,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {pilotCamera} from '../vector-tide/tour-camera.mjs';
import {roadClearance} from './vector-clearance.mjs';

const course=createDoomVisit();

test('the retrieval gates swing clear of both the flying load and the playable deck',()=>{
 const group=new Group(),update=course.scenery({course,group,random:rand(course.seed)});
 const pose=p=>{update(160*p,1/60,{s:p*course.length});group.updateMatrixWorld(true)};
 const find=name=>group.getObjectByName(name);
 const clear=roadClearance(course.lap2Road),sled=find('Quiet extraction sled');
 const dial=find('Rewinding transfer hand');
 pose(1.042);const early=dial.rotation.z;
 pose(1.094);assert.ok(early<-2&&dial.rotation.z===0);
 for(const side of [-1,1]){
  const latch=find('Cradle latch '+side);
  pose(1.09);assert.ok(Math.abs(latch.rotation.z)>.57);
  pose(1.102);assert.ok(Math.abs(latch.rotation.z)<.04);
 }
 // Transform the moving hinges into the moving bed frame. A world AABB
 // at the steepest bank would report a contact well out in open air.
 const load=new Box3(new Vector3(-6.36,-.15,-7.2),new Vector3(6.36,7.63,5.35));
 const triangle=new Triangle(),inv=new Matrix4(),local=new Matrix4();
 for(const [at,start,end] of [[1.152,1.119,1.137],[1.207,1.169,1.19]]){
  const gate=find('Sled clearance · '+at);
  for(let i=-5;i<=230;i++){
   const p=start+i*.0002;
   pose(p);clear(gate);
   inv.copy(sled.matrixWorld).invert();
   gate.traverse(mesh=>{
    if(!mesh.isMesh)return;
    local.multiplyMatrices(inv,mesh.matrixWorld);
    const {index,attributes:{position}}=mesh.geometry;
    const sample=(v,i)=>v.fromBufferAttribute(position,index.getX(i)).applyMatrix4(local);
    for(let j=0;j<index.count;j+=3){
     sample(triangle.a,j);sample(triangle.b,j+1);sample(triangle.c,j+2);
     assert.ok(!load.intersectsTriangle(triangle),'load meets gate at '+p);
    }
   });
  }
  pose(end);
  for(const arm of gate.children){
   assert.ok(Math.abs(arm.rotation.z)>1.4);
   const joint=arm.getWorldPosition(new Vector3());
   assert.ok(joint.distanceTo(gate.localToWorld(new Vector3(Math.sign(arm.position.x)*24,19,4.5)))<1e-5);
  }
  pose(start);
  assert.ok(gate.children.every(o=>Math.abs(o.rotation.z)<1e-6),'jumping back resets both arms');
 }
});

test('both travel laps retain the pilot and approaching turn at full steering lock',()=>{
 const pilot={s:0,x:0},guide=new Guide({format:'tour',course,me:pilot},true);
 for(const aspect of [390/844,844/390])for(const x of [-10,0,10]){
  const cam=new PerspectiveCamera(60,aspect,1,1100);
  let last;
  for(let j=10000;j<=29960;j+=4){
   const p=j/10000;
   pilot.s=p*course.length;pilot.x=x;
   const shot=guide.shot;
   if(shot.kind!=='horizon'){last=null;continue}
   pilotCamera(cam,course,pilot,shot);
   if(last)assert.ok(cam.quaternion.angleTo(last)<.075,'travel camera discontinuity at '+p);
   last=cam.quaternion.clone();
   cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   for(const [ahead,lane,height,limit] of [[0,x,1.35,.90],[28,0,1,.98]]){
    const q=course.at(pilot.s+ahead,lane,height).p.project(cam);
    assert.ok(Math.abs(q.x)<limit&&Math.abs(q.y)<limit&&Math.abs(q.z)<1,
     (ahead?'bend':'pilot')+' at '+p+' lane '+x+' aspect '+aspect);
   }
  }
 }
});
