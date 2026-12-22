import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {lap3Scene} from '../vector-tide/doom-lap3.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';

function stage(){
 const course=createDoomVisit(),group=new Group(),me={s:0,x:0};
 const guide=new Guide({course,me,format:'tour'},true);
 const camera=new PerspectiveCamera(60,390/844,1,1100);
 const paint=lap3Scene(forms({course,group}),{course,camera});
 function pose(p){
  me.s=p*course.length;
  const shot=guide.shot;
  if(shot.kind==='landmark')landmarkCamera(camera,shot.stop,shot.t);
  else pilotCamera(camera,course,me,shot);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  paint(p*160,p);group.updateMatrixWorld(true);
 }
 const find=name=>group.getObjectByName(name);
 return {group,camera,pose,find,tile:find('Teal ridge · shared Earth crust')};
}

test('one unbroken teal silhouette recedes through the wharf, summit and tower, then returns to Doom',()=>{
 const {group,camera,pose,tile}=stage(),mesh=tile.children[0];
 const pos=mesh.geometry.attributes.position,point=new Vector3();
 const smith=group.getObjectsByProperty('name','Doom · sovereign of the branch').at(-1);
 const ray=new Raycaster(),direction=new Vector3();
 for(const aspect of [390/844,844/390]){
  camera.aspect=aspect;
  let depth=0,near=Infinity,previous=null;
  for(let i=2160;i<=2722;i++){
   pose(i/1000);
   assert.ok(tile.visible&&tile.parent.visible&&tile.children[0]===mesh);
   const centre=tile.getWorldPosition(new Vector3()).applyMatrix4(camera.matrixWorldInverse);
   // Out past the skyline and into the haze, then back for the binding.
   if(i>=2184&&i<=2546){
    assert.ok(-centre.z>=depth-1e-6,'the fragment recedes at '+i);
    depth=-centre.z;
   }
   if(i>2548&&i<=2648){
    assert.ok(-centre.z<=near+1e-6,'the fragment swings back at '+i);
    near=-centre.z;
   }
   if(i===2686)assert.ok(-centre.z<near-70,'the pull begins before the cut to the globe');
   centre.applyMatrix4(camera.projectionMatrix);
   if(previous)assert.ok(centre.distanceTo(previous)<.2,'visible jump at '+i);
   previous=centre;
   let left=1,right=-1;
   for(let j=0;j<pos.count;j++){
    const v=tile.localToWorld(point.fromBufferAttribute(pos,j));
    if(i>=2676&&i<=2690){
     direction.subVectors(v,camera.position);
     ray.far=direction.length();ray.set(camera.position,direction.normalize());
     assert.equal(ray.intersectObject(smith).length,0,'the ridge clears the hand and hood at '+i);
    }
    v.project(camera);
    assert.ok(Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z>0&&v.z<1,'inside the frame at '+i+' '+aspect);
    left=Math.min(left,v.x);right=Math.max(right,v.x);
   }
   // Behind the skyline it is a small, distant shape. Elsewhere it reads as land.
   const distant=i>=2345&&i<=2602;
   assert.ok((right-left)*(aspect<1?390:844)/2>(distant?12:26),'readable at '+i);
  }
  assert.ok(depth>650&&near<400);
  pose(2.693);
  const contact=tile.matrixWorld.clone();
  pose(2.737);pose(2.169);pose(2.693);
  assert.ok(contact.equals(tile.matrixWorld),'seeking keeps the same approach to the landing');
  assert.deepEqual(group.getObjectsByProperty('name',tile.name),[tile]);
 }
});

test('the tether catches the same ridge, both plates touch their landings and lift clear, leaving them empty',()=>{
 const {pose,tile,find}=stage();
 const threads=tile.parent.children.filter(o=>o.name==='Doom’s binding thread');
 const teal=find('Teal landing'),copper=find('Copper landing'),fork=find('Copper fork · shared Earth crust');
 const plates=[[tile,teal],[fork,copper]];
 pose(2.696);
 for(const [piece,shelf] of plates){
  const pos=piece.children[0].geometry.attributes.position;
  let bottom=new Vector3(0,Infinity,0);
  for(let j=0;j<pos.count;j++){
   const corner=shelf.worldToLocal(piece.localToWorld(new Vector3().fromBufferAttribute(pos,j)));
   if(corner.y<bottom.y)bottom=corner;
  }
  assert.ok(shelf.visible&&Math.abs(bottom.y)<1e-6&&bottom.length()<10,'touching the top face');
 }
 for(const p of [2.685,2.696,2.706,2.715]){
  pose(p);
  assert.ok(threads[2].visible);
  const knot=threads[2].localToWorld(new Vector3(0,.5,0));
  assert.ok(knot.distanceTo(tile.getWorldPosition(new Vector3()))<1e-5,'attached to the moving ridge');
 }
 // Check the rotating inner corner against the actual sloped rim.
 const ray=new Raycaster(),direction=new Vector3();
 for(const [piece,shelf] of plates){
  const geo=piece.children[0].geometry,indices=geo.index.array,pos=geo.attributes.position;
  const points=Array.from({length:pos.count},()=>new Vector3());
  for(let t=26950;t<=27350;t+=2){
   pose(t/10000);
   points.forEach((point,i)=>piece.localToWorld(point.fromBufferAttribute(pos,i)));
   for(let i=0;i<indices.length;i++){
    const a=points[indices[i]],b=points[indices[i%3===2?i-2:i+1]];
    direction.subVectors(b,a);
    ray.near=.0001;ray.far=direction.length()-.0001;ray.set(a,direction.normalize());
    assert.equal(ray.intersectObject(shelf).length,0,'no cut through '+shelf.name+' at '+t);
   }
  }
 }
 pose(2.737);
 assert.ok(threads.every(t=>!t.visible));
 const globe=find('New globe · two open crust sockets');
 for(const [piece,shelf] of plates){
  assert.ok(shelf.visible&&piece.position.distanceTo(shelf.position)>35);
  assert.ok(piece.position.distanceTo(globe.position)<30&&piece.scale.equals(globe.scale));
 }
});
