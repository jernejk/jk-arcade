import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {lap3Scene} from '../vector-tide/doom-lap3.mjs';

function stage(){
 const course=createDoomVisit(),group=new Group();
 const paint=lap3Scene(forms({course,group}),{course});
 return {at(p){paint(0,p);group.updateMatrixWorld(true)},find:name=>group.getObjectByName(name)};
}

test('the atlas closes across the fracture before the crust comes apart',()=>{
 const {find,at}=stage();
 at(2.12);
 const skins=[0,1,2].map(i=>find('Earth fragment '+i).children[0]);
 const corners=skins.map(skin=>{
  assert.ok(skin.material.map?.isTexture);
  assert.equal(skin.material.map,skins[0].material.map);
  const {position,uv}=skin.geometry.attributes;
  assert.equal(position.count,uv.count);
  assert.ok(uv.array.every(Number.isFinite));
  return Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i));
 });
 for(let i=0;i<3;i++){
  const j=(i+1)%3;
  const seam=corners[i].filter(v=>Math.abs(v.y)<38&&corners[j].some(w=>v.distanceTo(w)<1e-5));
  assert.ok(new Set(seam.map(v=>v.y)).size>=8);
  function gap(point){
   return skins[i].localToWorld(point.clone()).distanceTo(skins[j].localToWorld(point.clone()));
  }
  assert.ok(seam.every(v=>gap(v)<1e-5));
  at(2.179);
  assert.ok(seam.every(v=>gap(v)>10));
  at(2.12);
  assert.ok(seam.every(v=>gap(v)<1e-5));
 }
});

test('the broken flight deck pivots at the surviving brace and the train lifts with its girder',()=>{
 const {find,at}=stage();
 const deck=find('Stark Tower · empty flight deck');
 const socket=()=>deck.localToWorld(new Vector3(-6,45,1));
 const lip=()=>deck.localToWorld(new Vector3(-16,45,1));
 at(2.499);
 const attached=socket(),top=lip();
 at(2.514);
 assert.ok(attached.distanceTo(socket())<1e-5);
 assert.ok(top.distanceTo(lip())>2);

 const span=find('Westbound local · uprooted'),car=span.getObjectByName('Stranded carriage and girder');
 at(2.547);
 const ray=new Raycaster(car.localToWorld(new Vector3(0,-2.5,0)),new Vector3(0,-1,0));
 const [hit]=ray.intersectObjects(span.children.filter(o=>o.isMesh),false);
 assert.ok(hit&&Math.abs(hit.distance-.1)<1e-5);
 const home=car.matrixWorld.clone();
 at(2.595);
 assert.ok(car.position.y>50&&car.position.x<0&&Math.abs(car.rotation.y)>.25);
 at(2.547);
 assert.ok(home.equals(car.matrixWorld));
});
