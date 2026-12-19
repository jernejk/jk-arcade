import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {lap3Finish,lap3Scene} from '../vector-tide/doom-lap3.mjs';

function stage(){
 const group=new Group(),course=createDoomVisit();
 const paint=lap3Scene(forms({course,group}),{course});
 return {find:name=>group.getObjectByName(name),pose(p){
  paint(0,p);
  group.updateMatrixWorld(true);
 }};
}

test('the pedestal travels with the standing figure and the orbit expands out of the new crust',()=>{
 const {find,pose}=stage(),dais=find('Doom · lifted basalt dais');
 const belt=find('Orbital signature of the new Battleworld'),core=belt.parent;
 pose(2.649);assert.equal(dais.visible,false);
 for(const p of [2.704,2.721,2.736]){
  pose(p);
  const robe=dais.parent.getObjectByName('Doom stance').children[0];
  const hem=dais.worldToLocal(robe.localToWorld(new Vector3(0,2.7,0)));
  assert.ok(dais.visible&&Math.abs(hem.y)<.05,'hem meets the basalt');
  assert.ok(dais.getWorldPosition(new Vector3()).distanceTo(core.getWorldPosition(new Vector3()))>40);
 }
 pose(2.732);
 const early=belt.scale.x;
 assert.ok(early*42<30,'belt first appears below the crust');
 pose(2.746);assert.ok(belt.visible&&belt.scale.x===1);
 pose(2.732);assert.equal(belt.scale.x,early,'same orbit during chapter replay');
});

test('the rising throne carries both heels on the tread as the last coast surfaces',()=>{
 const {find,pose}=stage(),boots=find('Doom · boots on bronze tread');
 const banks=find('Battleworld · two citadels beyond the passage');
 const chair=boots.parent,stone=chair.children.filter(o=>o.isMesh);
 const pos=boots.children[0].geometry.attributes.position;
 const down=new Vector3(0,-1,0);
 pose(2.912);assert.equal(banks.visible,false);
 for(const p of [2.865,2.905,2.924,2.941,lap3Finish]){
  pose(p);
  const direction=down.clone().transformDirection(chair.matrixWorld);
  for(const d of [-1,1]){
   const heel=new Vector3(0,Infinity,0),v=new Vector3();
   for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);
    if(v.x*d>0&&v.y<heel.y)heel.copy(v);
   }
   const origin=boots.localToWorld(heel).addScaledVector(direction,-.1);
   const hit=new Raycaster(origin,direction,0,2).intersectObjects(stone,false)[0];
   assert.ok(hit&&Math.abs(hit.distance-.1)<.001,'heel on the actual step');
  }
 }
 assert.ok(banks.visible&&banks.position.y===0);
 pose(2.912);assert.equal(banks.visible,false);
});
