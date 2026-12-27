import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,PerspectiveCamera,PointLight,Raycaster,Scene,Vector3} from '../vector-tide/three.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {lap3Scene} from '../vector-tide/doom-lap3.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {roadClearance} from './vector-clearance.mjs';

const aspects=[390/844,844/390];
const world='Battleworld · intact world behind the crown';
function stage(){
 const course=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera(60,1,1,1100);
 const pilot={s:0,x:0},guide=new Guide({course,me:pilot,format:'tour'},true);
 const light=new PointLight(),scene=new Scene();scene.add(light);
 const paint=lap3Scene(forms({course,group}),{course,camera,scene});
 function at(p,aspect=aspects[0],lane=0){
  pilot.s=p*course.length;pilot.x=lane;camera.aspect=aspect;
  const shot=guide.shot;
  if(shot.kind==='landmark')landmarkCamera(camera,shot.stop,shot.t);
  else pilotCamera(camera,course,pilot,shot);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  light.intensity=0; // world-doom resets the practical before each act
  paint(0,p);group.updateMatrixWorld(true);
 }
 return {course,camera,group,light,at,find:name=>group.getObjectByName(name)};
}
function vertices(mesh){
 const pos=mesh.geometry.attributes.position;
 return Array.from({length:pos.count},(_,i)=>mesh.localToWorld(new Vector3().fromBufferAttribute(pos,i)));
}
function framed(camera,point){
 const {x,y,z}=point.clone().project(camera);
 assert.ok(Math.abs(x)<1&&Math.abs(y)<1&&z>0&&z<1,'point in frame '+[x,y,z]);
}

test('the banked road stays clear during the bridge reveal, assembly flight and descent',()=>{
 const {course,group,at,find}=stage(),clear=roadClearance(course);
 const islands=find('Battleworld · assembled horizon'),core=find('New globe · two open crust sockets');
 const bounds=islands.children.map(o=>new Box3().setFromBufferAttribute(o.children[0].geometry.attributes.position));
 const center=new Vector3();
 for(let i=2000;i<=2996;i++){
  at(i/1000);
  clear(group,false,node=>node.visible);
  if(i<2654||i>=2798)continue;
  for(const [j,island] of islands.children.entries()){
   island.worldToLocal(core.getWorldPosition(center));
   assert.ok(bounds[j].distanceToPoint(center)>42,'clear of core and orbit at '+i);
  }
 }
 const banks=['East River · severed crossing','Last house on the ground','Battleworld · ramparts'],standing=group.children.filter(o=>banks.includes(o.name));
 assert.deepEqual([...new Set(standing.map(o=>o.name))].sort(),[...banks].sort());
 for(const bank of standing)assert.ok(new Box3().setFromObject(bank).min.y<0,bank.name+': footings extend below the waterline');
});

test('the single shield lands on the wharf and the fractured sign stays in front of the rising glass',()=>{
 const {camera,at,find}=stage(),shield=find('Fallen shield'),ledge=find('Shattered bridge landing');
 for(const p of [2.25,2.305,2.349]){
  at(p);
  const rim=vertices(shield.children.find(o=>o.isMesh)).filter(v=>Math.abs(v.y-shield.position.y)<1e-5);
  assert.equal(new Set(rim.map(v=>Math.round(v.x))).size,1);
  for(const v of rim){
   const ray=new Raycaster(v.add(new Vector3(0,.25,0)),new Vector3(0,-1,0));
   assert.ok(Math.abs(ray.intersectObject(ledge)[0].distance-.25)<1e-5);
  }
 }
 const tower=find('Stark Tower · abandoned'),sign=find('Fractured A · last current').children[0];
 for(const aspect of aspects)for(const p of [2.487,2.501,2.518,2.537]){
  at(p,aspect);
  for(const point of vertices(sign)){
   framed(camera,point);
   const delta=point.sub(camera.position);
   const ray=new Raycaster(camera.position,delta.clone().normalize(),1,delta.length()-.01);
   assert.equal(ray.intersectObject(tower).length,0,'no part of the A is buried in glass');
  }
 }
 at(2.501);const lit=sign.material.color.clone();
 at(2.533);assert.ok(sign.material.color.g<lit.g*.3);
 at(2.501);assert.ok(lit.equals(sign.material.color));
});

test('the edict travels from the animated wrist to a physical rail as the drag takes hold',()=>{
 const {at,find,group,light}=stage(),wrist=find('Doom gauntlet · edict light');
 const peak=find('Tony’s warning · same mountain, occupied by Doom');
 const lines=peak.children.filter(o=>o.name==='Edict · summit to road');
 assert.equal(lines.length,3);
 const end=(o,y)=>o.localToWorld(new Vector3(0,y,0));
 at(2.356);assert.ok(lines.every(o=>!o.visible));
 at(2.361);assert.equal(lines.filter(o=>o.visible).length,1);
 assert.ok(end(lines[0],.5).distanceTo(light.position)<1e-5);
 for(const p of [2.366,2.378,2.388]){
  at(p);assert.ok(light.intensity>0);
  let last=end(wrist,0);
  for(const line of lines){
   assert.ok(line.visible&&end(line,-.5).distanceTo(last)<1e-5);
   last=end(line,.5);
  }
  const rails=group.children.filter(o=>o.name==='Green pressure rail'&&o.visible);
  assert.ok(rails.some(o=>o.localToWorld(new Vector3(20,3.4,0)).distanceTo(last)<1e-5));
  assert.ok(last.distanceTo(light.position)<1e-5);
 }
 at(2.42);assert.ok(lines.every(o=>!o.visible));
});

test('the docked crust matches the world beyond the throne, including its full orbit on both phones',()=>{
 const {at,camera,group,find}=stage(),planet=find(world),core=find('New globe · two open crust sockets');
 at(2.745);
 const far=vertices(planet.children[0]).map(v=>planet.worldToLocal(v).multiplyScalar(30/66));
 for(const name of ['Teal ridge · shared Earth crust','Copper fork · shared Earth crust']){
  const crust=vertices(find(name).children[0]).map(v=>core.worldToLocal(v)).filter(v=>Math.abs(v.length()-30)<1e-4);
  assert.ok(crust.length>10&&crust.every(v=>far.some(q=>q.distanceTo(v)<1e-4)),name);
 }
 for(const aspect of aspects){
  // The shot opens low on the gate and climbs its face. From the top of the
  // climb to the last frame the new world stands clear of the throne.
  for(const p of [2.909,2.92,2.93]){
   at(p,aspect);
   const meshes=[];
   group.traverseVisible(o=>{if(o.isMesh)meshes.push(o)});
   const target=planet.getWorldPosition(new Vector3()).sub(camera.position);
   const ray=new Raycaster(camera.position,target.normalize());
   // Not assert.equal: a failure would print two whole scene graphs for minutes.
   assert.ok(ray.intersectObjects(meshes,false)[0].object.parent===planet,'planet clears the rising throne at '+p+' '+aspect);
  }
  // After the crown the end leaves the road for the throne; where the ship
  // was steered no longer moves the picture (vector-doom-lap3-end).
  for(const p of [2.98,2.99,2.996]){
   const seen=[-10,0,10].map(lane=>{at(p,aspect,lane);return camera.matrixWorld.clone()});
   assert.ok(seen.every(m=>m.equals(seen[1])),'the end is the same from every lane at '+p);
  }
 }
});
