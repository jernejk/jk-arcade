import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {endgameShot} from '../vector-tide/doom-endgame.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {roadClearance} from './vector-clearance.mjs';

function stage(){
 const course=createDoomVisit(),group=new Group();
 const update=course.scenery({course,group,random:rand(course.seed)});
 const pose=p=>{update(160*p,1/60,{s:p*course.length});group.updateMatrixWorld(true);};
 const find=name=>group.getObjectByName(name);
 const cameras=[390/844,844/390].map(aspect=>new PerspectiveCamera(60,aspect,1,1100));
 return {course,pose,find,cameras};
}

test('Scott connects after the block, then releases the same portal rig on a reverse seek',()=>{
 const {course,pose,find,cameras}=stage(),whale=find('Leviathan'),gate=find('Manhattan sky portal');
 const hand=find('Ant-Man knuckles'),flash=find('Leviathan impact'),giant=find('Ant-Man braces the rear line');
 const before=['Hulk holds the line','Thanos held back','Rhodey · War Machine covers Hulk'].map(find);
 const fist=()=>hand.getWorldPosition(new Vector3());
 const jaw=()=>whale.localToWorld(new Vector3(-3,-6.8,15));
 const ray=new Raycaster();
 pose(.078);
 const original=whale.matrixWorld.clone(),wing=find('Swept fins').matrixWorld.clone();
 pose(1.649);
 assert.ok(find('Hulk stops the gauntlet').visible&&!flash.visible);
 pose(1.658);
 const loaded=fist();
 assert.ok(loaded.distanceTo(jaw())>30);
 for(const p of [1.664,1.6645,1.665]){
  pose(p);
  assert.equal(whale.parent,find('Leviathan over the rear line'));
  assert.ok(whale.visible&&flash.visible&&!find('Hulk stops the gauntlet').visible);
  assert.ok(fist().distanceTo(jaw())<1e-5&&fist().distanceTo(loaded)>10);
  const shot=endgameShot(course,p);
  for(const camera of cameras){
   landmarkCamera(camera,shot,shot.t);
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
   for(const point of [fist(),giant.localToWorld(new Vector3(0,6.36,.97)),whale.getWorldPosition(new Vector3())]){
    const v=point.clone().project(camera);
    assert.ok(Math.abs(v.x)<.89&&Math.abs(v.y)<.92&&Math.abs(v.z)<1);
    ray.set(camera.position,point.sub(camera.position).normalize());
    assert.equal(ray.intersectObjects(before,true).length,0,'foreground stays below the punch');
   }
  }
 }
 const hit=jaw();
 pose(1.669);
 assert.ok(jaw().y>hit.y+12&&!flash.visible);
 pose(1.664);
 assert.ok(jaw().distanceTo(hit)<1e-5);
 pose(.078);
 assert.equal(whale.parent,gate);
 assert.deepEqual(whale.matrixWorld,original);
 assert.deepEqual(find('Swept fins').matrixWorld,wing);
 pose(.052);
 assert.ok(!whale.visible);
});

test('both distant passes clear the road, relief portal and hammer approach',()=>{
 const {course,pose,find,cameras}=stage();
 const formation=find('Leviathans over the relief columns'),ray=new Raycaster();
 const clear=roadClearance(course.lap2Road);
 const portal=find('Reinforcement portal'),hammer=find('Mjolnir comes to Steve');
 assert.equal(formation.children.length,2);
 for(const p of [1.396,1.525]){
  pose(p);
  assert.ok(formation.visible&&formation.children.every(ship=>ship.scale.x>.7));
 }
 for(let i=1358;i<=1606;i++){
  const p=i/1000;
  pose(p);
  if(p>=1.549)assert.ok(!formation.visible,'clear the catch and lightning');
  if(!formation.visible)continue;
  clear(formation);
  // The chase camera cranes back on to the ship after the cut at 1.381.
  // Judge the silhouettes once it has settled.
  if(p<1.39||p>1.419&&p<1.493)continue;
  const targets=[portal.getWorldPosition(new Vector3()),portal.localToWorld(new Vector3(0,12,0))];
  if(p>1.493)targets.push(hammer.localToWorld(new Vector3(0,4.2,0)));
  for(const camera of cameras){
   pilotCamera(camera,course,{s:p*course.length,x:0,speed:34},{kind:'horizon',reveals:[]});
   for(const target of targets){
    ray.set(camera.position,target.clone().sub(camera.position).normalize());
    assert.equal(ray.intersectObject(formation,true).length,0,'separate silhouettes at '+p);
   }
  }
 }
});
