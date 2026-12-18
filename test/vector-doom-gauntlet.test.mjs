import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {doomMarks} from '../vector-tide/route-doom.mjs';
import {rand} from '../vector-tide/tracks.mjs';

test('the Snap bends five attached gauntlet digits inward, without broken lateral joints',()=>{
 const visit=createDoomVisit(),scene=new Group();
 const pose=visit.scenery({course:visit,group:scene,random:rand(visit.seed)});
 const hand=scene.getObjectByName('Six stones on a moving gold Gauntlet');
 const axis=new Vector3(0,1,0);
 const handPosition=name=>hand.worldToLocal(hand.getObjectByName(name).getWorldPosition(new Vector3()));
 const tips=['Pinky','Ring','Middle','Index','Thumb'];
 const expected=[[1.27,1.12],[1.55,1.27],[1.83,1.58],[1.72,1.43],[2.04,1.83]];
 function sample(p){
  pose(p*161,1/60,{s:p*visit.length});scene.updateMatrixWorld(true);
  return tips.map((name,i)=>{
   const root=hand.getObjectByName(name),joint=hand.getObjectByName(name+' tip');
   const start=handPosition(name),knuckle=handPosition(name+' tip'),end=handPosition(name+' contact');
   const first=knuckle.clone().sub(start),second=end.clone().sub(knuckle);
   assert.ok(Math.abs(first.length()-expected[i][0])<1e-6,name+' proximal length');
   assert.ok(Math.abs(second.length()-expected[i][1])<1e-6,name+' distal length');
   assert.ok(first.clone().normalize().dot(axis.clone().applyQuaternion(root.quaternion))>.99999,name+' armor wraps the hinge');
   assert.ok(second.clone().normalize().dot(axis.clone().applyQuaternion(joint.quaternion))>.99999,name+' tip aligns with its bone');
   assert.ok(first.normalize().dot(second.normalize())>.15,name+' does not fold backward');
   return end;
  });
 }
 const open=sample(.609);
 for(let i=1;i<open.length;i++)assert.ok(open[i].x-open[i-1].x>.8,'spread digits read individually');
 for(let i=0;i<80;i++)sample(.609+i*.024/79);
 const closed=sample(doomMarks.snap);
 assert.ok(closed[2].distanceTo(closed[4])<1e-6);
 assert.ok(closed[2].distanceTo(handPosition('Snap contact'))<1e-6);
 assert.ok(closed[3].distanceTo(closed[2])>2,'index bends out of the striking pair');
 const release=sample(.627);
 assert.ok(release[2].distanceTo(release[4])>2);
 assert.equal(hand.children.find(node=>node.isPoints).geometry.attributes.position.count,6);
});
