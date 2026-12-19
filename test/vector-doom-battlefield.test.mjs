import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {endgameShot} from '../vector-tide/doom-endgame.mjs';
import {landmarkCamera} from '../vector-tide/tour-camera.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {roadClearance} from './vector-clearance.mjs';

function stage(){
 const course=createDoomVisit(),group=new Group();
 const update=course.scenery({course,group,random:rand(course.seed)});
 const pose=p=>{update(160*p,1/60,{s:p*course.length});group.updateMatrixWorld(true)};
 const find=name=>group.getObjectByName(name);
 const world=name=>find(name).getWorldPosition(new Vector3());
 return {course,find,pose,world};
}

test('cover fire precedes a sustained block, then the fists separate on the retreat',()=>{
 const {find,pose,world}=stage();
 const gap=()=>world('Hulk knuckle').distanceTo(world('Thanos guard contact'));
 const tracer=find('Cover fire'),guard=find('Hulk stops the gauntlet');
 pose(1.628);
 assert.ok(tracer.visible&&gap()>1&&!guard.visible);
 const start=world('War Machine palm cannon'),target=world('Diving breach ship');
 const ray=tracer.localToWorld(new Vector3(0,0,1)).sub(world('Cover fire'));
 assert.ok(ray.normalize().dot(target.sub(start).normalize())>.99999);
 for(const p of [1.648,1.649,1.65,1.651,1.652]){
  pose(p);
  assert.ok(gap()<1e-5&&guard.visible&&!tracer.visible);
 }
 pose(1.665);assert.ok(gap()>3&&!guard.visible);
 pose(1.649);assert.ok(gap()<1e-5&&guard.visible,'the same contact survives a backwards seek');
});

test('the relay and incoming hammer stay inside the Director frame at both phone aspects',()=>{
 const {course,find,pose}=stage();
 const cameras=[390/844,844/390].map(aspect=>new PerspectiveCamera(60,aspect,1,1100));
 for(const [a,b,name,h] of [[1420,1492,'The stones change hands',0],[1550,1604,'Mjolnir comes to Steve',4.2]]){
  const subject=find(name);
  for(let i=a;i<=b;i++){
   const p=i/1000,shot=endgameShot(course,p);
   pose(p);
   for(const camera of cameras){
    landmarkCamera(camera,shot,shot.t);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    const v=subject.localToWorld(new Vector3(0,h,0)).project(camera);
    assert.ok(Math.abs(v.x)<.85&&Math.abs(v.y)<.82&&Math.abs(v.z)<1,name+' at '+p);
   }
  }
 }
});

test('each relief column and both banked ships clear the road during their full approach',()=>{
 const {course,find,pose,world}=stage();
 const clear=roadClearance(course.lap2Road);
 const sites=['Reinforcement ledge','The breach ships return','Gauntlet relay across the landing',
  'The team holds the field','Steve catches Mjolnir'].map(find);
 for(let i=1330;i<=1740;i++){
  pose(i/1000);
  for(const site of sites)if(site.visible)clear(site);
 }
 const vanguard='Vanguard through the breach';
 pose(1.528);const position=world(vanguard);
 pose(1.683);assert.ok(world(vanguard).distanceTo(position)>100);
 pose(1.528);assert.ok(world(vanguard).distanceTo(position)<1e-5);
});
