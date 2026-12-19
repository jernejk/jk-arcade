import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Group,PointLight,Scene,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {lap3Scene} from '../vector-tide/doom-lap3.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {roadClearance} from './vector-clearance.mjs';

function stage(){
 const course=createDoomVisit(),group=new Group(),scene=new Scene(),practical=new PointLight();
 scene.add(group,practical);
 const paint=lap3Scene(forms({course,group}),{course,scene});
 const pose=p=>{practical.intensity=0;paint(1,p);scene.updateMatrixWorld(true)};
 const find=name=>group.getObjectByName(name);
 return {course,group,scene,practical,pose,find};
}
const center=o=>o.getWorldPosition(new Vector3());
const visible=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};

test('the same copper fork leaves Earth, clears the racing surface and lights the wharf',()=>{
 const {course,group,scene,practical,pose,find}=stage(),check=roadClearance(course);
 const earth=find('Earth split into drifting pieces'),fork=find('Copper fork · shared Earth crust');
 const landing=find('Copper impact · shield landing');
 pose(2.135);const attached=center(fork).distanceTo(center(earth));
 pose(2.165);assert.ok(center(fork).distanceTo(center(earth))>attached+9);
 pose(2.1845);assert.ok(visible(fork)&&practical.intensity>100);
 pose(2.222);const deck=course.at(2.222*course.length).p;
 assert.ok(center(fork).y>deck.y+11);
 assert.ok(Math.hypot(center(fork).x-deck.x,center(fork).z-deck.z)<5);
 check(fork);
 for(let i=22600;i<=22720;i+=5){
  pose(i/10000);if(visible(fork))check(fork);
 }
 pose(2.305);
 assert.ok(visible(fork)&&landing.children.some(visible));
 assert.ok(Math.abs(new Box3().setFromObject(fork,true).min.y-center(landing).y-.025)<.005,'the lowest rendered vertex rests on the wharf');
 const landed=landing.worldToLocal(center(fork));
 pose(2.315);assert.ok(visible(fork)&&landing.worldToLocal(center(fork)).distanceTo(landed)<1e-6);
 pose(2.305);check(fork);
 assert.ok(practical.intensity>100&&practical.position.distanceTo(center(landing))<25);
 assert.equal(scene.children.filter(n=>n.isPointLight).length,1);
 pose(2.135);assert.ok(Math.abs(center(fork).distanceTo(center(earth))-attached)<1e-6);
});

test('the same strands pull two islands together and end at the enthroned gauntlet',()=>{
 const {course,group,pose,find}=stage(),check=roadClearance(course);
 const a=find('Assembling horizon island 0'),b=find('Assembling horizon island 2');
 const threads=[];group.traverse(o=>{if(o.name==='Doom’s binding thread')threads.push(o)});
 const goalie=find('Throne occupant · resting gauntlet');
 pose(2.770);assert.ok(visible(a)&&visible(b)&&threads.every(visible));
 const first=center(a).distanceTo(center(b));
 pose(2.830);assert.ok(center(a).distanceTo(center(b))<first-12);
 pose(2.853);assert.ok(center(a).distanceTo(center(b))<first-30&&threads.every(visible));
 for(let i=2770;i<=2864;i+=4){
  pose(i/1000);for(const isle of [a,b])if(visible(isle))check(isle);
 }
 pose(2.901);
 assert.ok(!visible(a)&&!visible(b)&&threads.every(visible));
 const hand=goalie.localToWorld(new Vector3(0,10.6,4.2));
 for(const i of [2,5]){
  const end=threads[i].localToWorld(new Vector3(0,.5,0));
  assert.ok(hand.distanceTo(end)<.025);
 }
 // At the crest the midpoint bows below the arm. By the seal, all
 // three segments should be taut without releasing the moving wrist.
 for(const [p,lo,hi] of [[2.865,4,9],[2.915,2,4.5],[2.946,0,.2]]){
  pose(p);
  for(const i of [0,3]){
   const start=threads[i].localToWorld(new Vector3(0,-.5,0));
   const knot=threads[i+1].localToWorld(new Vector3(0,.5,0));
   const end=threads[i+2].localToWorld(new Vector3(0,.5,0));
   const sag=start.lerp(end,2/3).y-knot.y;
   assert.ok(sag>=lo&&sag<hi,'thread height at '+p);
   assert.ok(end.distanceTo(goalie.localToWorld(new Vector3(0,10.6,4.2)))<.025);
  }
 }
 pose(2.953);assert.ok(threads.every(x=>!visible(x)));
});
