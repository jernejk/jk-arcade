import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../vector-tide/three.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {endgameScene} from '../vector-tide/doom-endgame.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {timelineGrowth} from '../vector-tide/doom-loki-tree.mjs';

test('the emerald sky grows before the branch and recedes continuously into Lap 3',()=>{
 assert.equal(timelineGrowth(1.90),0);
 assert.equal(timelineGrowth(1.959),1);
 assert.equal(timelineGrowth(2.0),1);
 assert.equal(timelineGrowth(2.043),0);
 for(const [from,to,dir] of [[1.912,1.958,1],[2.001,2.042,-1]]){
  let previous=timelineGrowth(from);
  for(let p=from+.0004;p<=to;p+=.0004){
   const next=timelineGrowth(p),delta=(next-previous)*dir;
   assert.ok(delta>0&&delta<.02,'smooth dependency on road position');
   previous=next;
  }
 }
});

test('the actual Loki actor emerges, holds a readable pose and recedes after the pilot',()=>{
 const group=new Group(),course=createDoomVisit(),context={course,group};
 const update=endgameScene(forms(context),context);
 const keeper=group.getObjectByName('Loki tending the branches');
 assert.ok(keeper);
 const observe=p=>{
  update(1,p);
  const materials=[];
  keeper.traverse(o=>{if(o.isMesh)materials.push(o.material.opacity);});
  return {visible:keeper.visible,y:keeper.position.y,materials};
 };
 assert.equal(observe(1.91).visible,false);
 const first=observe(1.926),full=observe(1.949),through=observe(1.989);
 assert.equal(first.visible,true);
 assert.ok(first.y<full.y-8&&full.y===34,'the keeper rises into the tree');
 assert.ok(first.materials.every(n=>n>0&&n<.5));
 assert.ok(full.materials.every(n=>n===1));
 assert.ok(through.materials.every(n=>n>0&&n<.5));
 assert.equal(observe(1.996).visible,false);
 assert.deepEqual(observe(1.926),first,'chapter seeking does not leave stale opacity or transforms');
});
