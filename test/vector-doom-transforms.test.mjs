import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {skipHiddenStoryTransforms} from '../vector-tide/render.mjs';
import {rand} from '../vector-tide/tracks.mjs';

test('skip invisible story actors without changing visible transforms when a chapter jumps or rewinds',()=>{
 const course=createDoomVisit();
 const setup=()=>{
  const group=new Group(),camera=new PerspectiveCamera();
  const draw=course.scenery({course,group,camera,random:rand(course.seed)});
  return {group,draw};
 };
 const base=setup(),fast=setup();
 skipHiddenStoryTransforms(fast.group);
 let optimized=false;
 const pose=(stage,p,t)=>{
  stage.draw(t,1/60,{s:p*course.length});
  stage.group.updateMatrixWorld();
  const world=[];
  stage.group.traverseVisible(o=>{
   if(o.isMesh||o.isPoints)world.push([o.name,...o.matrixWorld.elements]);
  });
  return world;
 };
 for(const p of [.024,.2,.305,.388,.511,.62,.626,.68,.706,.716,.755,.800,.942,.983,1.079,1.21,1.36,.618,.024]){
  assert.deepEqual(pose(fast,p,p*181),pose(base,p,p*181),'active world transforms at '+p);
 }
 const scratch=new Group(),actor=new Group(),part=new Group();
 scratch.add(actor);actor.add(part);actor.userData.dynamic=true;
 const stock=part.updateMatrix;
 part.updateMatrix=function(){optimized=true;stock.call(this);};
 skipHiddenStoryTransforms(scratch);
 actor.visible=false;actor.position.x=4;part.position.x=2;
 scratch.updateMatrixWorld();
 assert.equal(optimized,false);
 assert.equal(part.getWorldPosition(new Vector3()).x,6,'explicit hidden pose lookup still works');
 actor.visible=true;actor.position.x=8;scratch.updateMatrixWorld();
 assert.equal(part.matrixWorld.elements[12],10,'reactivated branch catches up');
});
