import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Triangle,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {rand} from '../vector-tide/tracks.mjs';

test('the dissolving mine silhouettes are pigment on the actual cavern facets',()=>{
 const course=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 course.scenery({course,group,camera,random:rand(course.seed)});
 const walls=group.getObjectByName('Cavern walls');
 const art=walls.children.filter(o=>o.name.startsWith('Cave painting · '));
 assert.deepEqual(art.map(o=>o.name.split(' · ')[1]),['Shield bearer','Winged defender','Archer']);
 const rock=walls.children.find(o=>o.geometry&&o.material.isMeshLambertMaterial).geometry;
 const points=rock.attributes.position,ids=rock.index;
 const vec=(list,i)=>new Vector3().fromBufferAttribute(list,i);
 const facets=[];
 for(let i=0;i<ids.count;i+=3)facets.push(new Triangle(...[0,1,2].map(j=>vec(points,ids.getX(i+j)))));
 let total=0;
 for(const frame of art){
  assert.equal(frame.children.length,1,'one pigment batch per silhouette');
  const geo=frame.children[0].geometry;
  total+=geo.index.count/3;
  const at=geo.attributes.position,nearest=new Vector3();
  for(let i=0;i<at.count;i+=3){
   const target=vec(at,i);
   assert.ok(facets.some(t=>t.closestPointToPoint(target,nearest).distanceToSquared(target)<.065**2),
    'paint stays within centimetres of the rock and cannot read as a floating actor');
  }
 }
 assert.ok(total<450,'the murals stay below the triangle allowance');
});
