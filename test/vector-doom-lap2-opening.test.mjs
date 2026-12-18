import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,Matrix4,PerspectiveCamera,Raycaster,Triangle,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {roadClearance} from './vector-clearance.mjs';

const course=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera(60,1,1,1100);
const update=course.scenery({course,group,camera,random:rand(course.seed)});
const pilot={s:0,x:0},guide=new Guide({format:'tour',course,me:pilot},true);
const find=name=>group.getObjectByName(name);
const dock=find('Borrowed time · clandestine dock transfer'),cargo=find('Heist canister · loading');
const sled=find('Quiet extraction sled'),carrier=sled.parent;
const bridge=find('Cable crossings over the inlet'),gallery=find('Broken gallery on the approach');
const mountain=find('Tony’s warning'),summit=find('Thanos waiting at the summit');
const shield=mountain.getObjectByName('Broken shield omen');
function pose(p,t=p*161){
 update(t,1/60,{s:p*course.length});
 group.updateMatrixWorld(true);
}
function frame(p,x=0){
 pilot.s=p*course.length;pilot.x=x;
 const shot=guide.shot;
 if(shot.kind==='landmark')landmarkCamera(camera,shot.stop,shot.t);
 else pilotCamera(camera,course,pilot,shot);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 return shot.kind;
}
const bounds=node=>new Box3().setFromObject(node,true);
const center=node=>node.getWorldPosition(new Vector3());

test('the spreader carries the case to the cradle and retracts before launch',()=>{
 const head=find('Spreader'),lines=find('Hoist lines');
 for(const p of [1.066,1.074,1.08,1.085,1.09,1.092]){
  pose(p);
  assert.ok(center(head).distanceTo(cargo.localToWorld(new Vector3(0,6.4,0)))<1e-5);
  assert.ok(Math.abs(bounds(head).min.y-bounds(lines).min.y)<1e-5);
 }
 const ray=new Raycaster(center(cargo).add(new Vector3(0,.4,0)),new Vector3(0,-1,0));
 assert.ok(Math.abs(ray.intersectObject(sled)[0].distance-.4)<1e-5,'case actually touches the bed');
 pose(1.096);
 assert.ok(bounds(head).min.y>bounds(cargo).max.y+3);
 const close=carrier.matrixWorld.clone();
 pose(1.19);
 assert.ok(!dock.visible&&carrier.visible);
 pose(1.096,0);
 assert.ok(close.equals(carrier.matrixWorld),'seeking back with reduced motion');
});

test('the full sled clears the road, cables and broken gallery, including the descending turn',()=>{
 const clear=roadClearance(course.lap2Road);
 const hull=new Box3(new Vector3(-6.3,-.1,-7.1),new Vector3(6.3,7.6,5.3));
 const tri=new Triangle(),inv=new Matrix4(),local=new Matrix4();
 for(let i=1094;i<=1274;i++){
  const p=i/1000;
  pose(p);
  clear(carrier);
  assert.ok(sled.worldToLocal(center(cargo)).distanceTo(new Vector3(0,1.05,0))<1e-5);
  inv.copy(sled.matrixWorld).invert();
  for(const site of [bridge,gallery])for(const mesh of site.children){
   local.multiplyMatrices(inv,mesh.matrixWorld);
   const {index,attributes:{position}}=mesh.geometry;
   const vertex=(v,j)=>v.fromBufferAttribute(position,index.getX(j)).applyMatrix4(local);
   for(let j=0;j<index.count;j+=3){
    vertex(tri.a,j);vertex(tri.b,j+1);vertex(tri.c,j+2);
    if(hull.intersectsTriangle(tri))assert.fail(site.name+' clips the load at '+p);
   }
  }
 }
});

test('the continuous chase keeps the deck, pilot and transfer readable on both phone aspects',()=>{
 for(const [w,h] of [[390,844],[844,390]]){
  camera.aspect=w/h;
  for(const x of [-10,0,10]){
   let prev;
   for(let i=10200;i<12760;i+=2){
    const p=i/10000;
    assert.equal(frame(p,x),'horizon');
    if(prev)assert.ok(prev.angleTo(camera.quaternion)<.014,'camera jump at '+p);
    prev=camera.quaternion.clone();
    const ship=course.at(pilot.s,x,1.35).p.project(camera);
    const road=course.at(pilot.s+28,0,1).p.project(camera);
    assert.ok(Math.abs(ship.x)<.84&&Math.abs(ship.y)<.9&&ship.z<1,'pilot at '+p);
    assert.ok(Math.abs(road.x)<.98&&Math.abs(road.y)<.9&&road.z<1,'road at '+p);
   }
  }
  for(const p of [1.08,1.086,1.092,1.096,1.114,1.15,1.18,1.21,1.237]){
   pose(p);frame(p);
   const target=cargo.localToWorld(new Vector3(0,3.2,0));
   const ray=new Raycaster(camera.position,target.clone().sub(camera.position).normalize());
   assert.equal(ray.intersectObjects([dock,cargo,bridge,gallery])[0]?.object.parent,cargo,'occluded at '+p);
   const top=cargo.localToWorld(new Vector3(0,6.4,0)).project(camera),base=center(cargo).project(camera);
   assert.ok(Math.max(Math.abs(top.x),Math.abs(top.y),Math.abs(base.x),Math.abs(base.y))<.92);
   assert.ok((top.y-base.y)*h/2>24,'case height at '+p);
  }
 }
});

test('the shared mountain is up before the cut and Tony looks from Captain to shield to summit',()=>{
 const helmet=mountain.getObjectByName('Tony looks toward the fallen');
 const captain=mountain.getObjectByName('Captain America');
 pose(.305);const home=mountain.position.y;
 for(const [p,subject,h] of [[1.282,captain,4],[1.295,shield,0],[1.32,summit,5]]){
  pose(p);
  const eyes=helmet.localToWorld(new Vector3(0,1.2,1.54));
  const direction=subject.localToWorld(new Vector3(0,h,0)).sub(eyes).normalize();
  assert.ok(helmet.getWorldDirection(new Vector3()).dot(direction)>.91,'gaze at '+p);
 }
 for(const aspect of [390/844,844/390]){
  camera.aspect=aspect;
  for(const p of [1.275,1.276,1.295,1.32]){
   pose(p,0);frame(p);
   assert.equal(mountain.position.y,home);
   for(const part of p===1.295?[shield,helmet]:[shield,summit]){
    const v=center(part).project(camera);
    assert.ok(Math.abs(v.x)<.96&&Math.abs(v.y)<.9&&v.z<1,part.name+' at '+p);
   }
  }
 }
});
