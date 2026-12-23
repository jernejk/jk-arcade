import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {endgameScene,endgameShot} from '../vector-tide/doom-endgame.mjs';
import {landmarkCamera} from '../vector-tide/tour-camera.mjs';
import {roadClearance} from './vector-clearance.mjs';

function setup(){
 const course=createDoomVisit(),group=new Group(),context={course,group};
 const update=endgameScene(forms(context),context);
 const pose=p=>{update(160*p,p);group.updateMatrixWorld(true);};
 const camera=(p,aspect)=>{
  const shot=endgameShot(course,p),cam=new PerspectiveCamera(55,aspect,1,1100);
  landmarkCamera(cam,shot,shot.t);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  return cam;
 };
 return {course,pose,camera,find:name=>group.getObjectByName(name)};
}
const aspects=[390/844,844/390];
const world=node=>node.getWorldPosition(new Vector3());

test('both helmets stay inside the upright shot through the final reach',()=>{
 const {pose,camera,find}=setup(),scene=find('Tony’s last snap');
 const heads=['Flight helmet','Thanos looks up'].map(name=>scene.getObjectByName(name));
 const point=new Vector3();
 for(let i=0;i<=34;i++){
  const p=1.828+i*.0005;
  pose(p);
  const cam=camera(p,390/844);
  for(const head of heads){
   let edge=0;
   head.traverse(o=>{
    if(!o.isMesh)return;
    const vertices=o.geometry.attributes.position;
    for(let j=0;j<vertices.count;j++){
     point.fromBufferAttribute(vertices,j).applyMatrix4(o.matrixWorld).project(cam);
     edge=Math.max(edge,Math.abs(point.x),Math.abs(point.y));
    }
   });
   assert.ok(edge>0&&edge<.99,head.name+' at '+p+' reaches '+edge);
  }
 }
});

test('Tony folds his fingers into the palm, leaving all six dorsal stones in view',()=>{
 const {pose,camera,find}=setup(),hand=find('Tony’s six Stones');
 const jewels=find('Six Stones between the armours'),gems=jewels.children[0];
 const pads=['Tony middle contact','Tony thumb contact'].map(find);
 const ray=new Raycaster(),vertices=gems.geometry.attributes.position;
 for(const p of [1.831,1.837,1.842,1.845,1.847,1.849]){
  pose(p);
  assert.ok(world(hand).distanceTo(world(jewels))<1e-5,'inlay sits on the fitted shell');
  for(const aspect of aspects){
   const cam=camera(p,aspect),centres=[];
   for(let i=0;i<6;i++){
    const point=gems.localToWorld(new Vector3().fromBufferAttribute(vertices,12*i+2));
    assert.ok(hand.worldToLocal(point.clone()).z>.5,'gem is above the back plate');
    ray.set(cam.position,point.clone().sub(cam.position).normalize());
    assert.ok(ray.intersectObjects([gems,hand],true)[0].object===gems,'finger crosses stone '+i+' at '+p);
    const projected=point.project(cam);
    assert.ok(Math.abs(projected.x)<.96&&Math.abs(projected.y)<.96);
    for(const c of centres)assert.ok(c.distanceTo(projected)>.022,'six distinct gems');
    centres.push(projected);
   }
  }
  if(p===1.847){
   assert.ok(world(pads[0]).distanceTo(world(pads[1]))<1e-5);
   for(const pad of pads)assert.ok(hand.worldToLocal(world(pad)).z<-.8,'strike is on the palm side');
  }
 }
});

test('the family stays in frame for the release and the light continues into the lake',()=>{
 const {pose,camera,find}=setup(),raft=find('Proof That Tony Stark Has a Heart · floating arc reactor');
 const people=raft.parent.children.filter(node=>node.name==='Bowed head');
 assert.equal(people.length,2);
 for(const p of [1.889,1.893,1.9,1.905]){
  pose(p);
  for(const aspect of aspects){
   const cam=camera(p,aspect);
   for(const node of [...people,raft]){
    const image=node.localToWorld(new Vector3(0,1.35,0)).project(cam);
    assert.ok(Math.abs(image.x)<.94&&Math.abs(image.y)<.94,'both heads and the reactor clear the frame at '+p);
   }
  }
 }
 const start=world(raft);
 pose(1.92);
 assert.ok(start.distanceTo(world(raft))>5);
 pose(1.905);
 assert.deepEqual(world(raft),start,'rewinding restores the wake and raft position');
});

test('the keeper holds the living branch, and the split tracks the bend clear of both shoulders',()=>{
 const {course,pose,find}=setup(),tree=find('Loki’s branching road');
 const fork=find('Loki’s upper branch'),hand=find('Loki’s fingertips');
 const strand=find('A new branch opens to the broken Earth');
 const extent=strand.material.uniforms.reach;
 const ring=(mesh,i,n)=>{
  const sum=new Vector3(),vertices=mesh.geometry.attributes.position;
  for(let j=0;j<n;j++)sum.add(new Vector3().fromBufferAttribute(vertices,i+j));
  return mesh.localToWorld(sum.divideScalar(n));
 };
 pose(1.932);assert.equal(strand.visible,false);
 pose(1.941);
 const first=extent.value;
 assert.ok(first>0&&first<.1);
 for(const p of [1.932,1.939,1.944,1.951,1.962]){
  pose(p);
  const end=ring(fork,fork.geometry.attributes.position.count-3,3);
  assert.ok(end.distanceTo(world(hand))<1e-4,'the real upper branch meets the pinch');
 }
 pose(1.989);assert.ok(extent.value>1,'the path has opened over the lane');
 const {uv}=strand.geometry.attributes,crest=[];
 for(let i=0;i<uv.count;i+=4)if(uv.getX(i)===1)crest.push(ring(strand,i,4));
 assert.equal(crest.length,2);
 assert.ok(crest[0].distanceTo(crest[1])<1e-4);
 assert.ok(crest[0].distanceTo(course.point(2,0,31.46).p)<1e-4,'the halves meet over the lap seam');
 assert.ok(roadClearance(course.lap2Road)(tree)>0);
 pose(1.941);assert.equal(extent.value,first,'the aperture resets on seeking back');
});
