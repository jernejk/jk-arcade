import assert from 'node:assert/strict';
import test from 'node:test';
import {Group} from '../vector-tide/three.mjs';
import {batch} from '../vector-tide/world.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {cavern} from '../vector-tide/doom-cavern.mjs';
import {doomMarks} from '../vector-tide/route-doom.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';

test('the cave keeps its wall figures and roof crests through batching, then fades to black',()=>{
 const group=new Group(),course=createDoomVisit(),context={course,group};
 const pose=cavern(forms(context),context,doomMarks);
 batch(group);
 const murals=group.getObjectByName('Cavern walls').children.filter(o=>o.name.startsWith('Cave painting'));
 assert.equal(murals.length,3);
 let walls=0,roof=0;
 for(const frame of murals){
  assert.equal(frame.children.length,1,'one draw per subject after batching');
  const {geometry,material}=frame.children[0];
  assert.ok(material.transparent&&!material.depthWrite&&material.polygonOffset);
  const uv=geometry.attributes.uv;
  assert.equal(uv.count,geometry.attributes.position.count);
  // Each full UV tile starts at the corner of exactly one quad, even
  // where the UV direction reverses across the two tunnel walls.
  let figures=0,crests=0;
  for(let j=0;j<uv.count;j++){
   const u=uv.getX(j)*3,v=uv.getY(j)*2;
   if(Math.abs(u-Math.round(u))<1e-6&&v===2)figures++;
   if(Math.abs(u-Math.round(u))<1e-6&&v===0)crests++;
  }
  assert.ok(figures>=4&&crests>=2,'each subject has wall figures and a matching ceiling emblem');
  walls+=figures/2;roof+=crests/2;
 }
 assert.equal(walls,10);assert.equal(roof,5);
 const level=(p,t=1)=>{
  pose(t,p);
  const alpha=murals[0].children[0].material.opacity;
  for(const frame of murals){
   assert.equal(frame.visible,alpha>0);
   assert.equal(frame.children[0].material.opacity,alpha);
  }
  return alpha;
 };
 assert.equal(level(.69),0,'the vigil stays dark');
 let previous=level(.718);
 assert.ok(previous>.9);
 for(let j=1;j<=180;j++){
  const next=level(.718+.0001*j);
  assert.ok(next<=previous&&previous-next<.01,'gradual fade from the remaining light');
  previous=next;
 }
 for(const p of [.736,.739,.742,.752,.76,.81])assert.equal(level(p),0,'no lingering pigment at '+p);
 const restored=level(.728,0);
 assert.ok(restored>.2&&restored<.6);
 level(.698);
 assert.equal(level(.728),restored,'seeking and reduced motion use the same fade');
});
