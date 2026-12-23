import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {rand} from '../vector-tide/tracks.mjs';

test('Wakanda’s distant pods drop into the valley before its defense line gives way to the Snap',()=>{
 const course=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=course.scenery({course,group,camera,random:rand(course.seed)});
 const pose=p=>draw(p*190,1/60,{s:p*course.length});
 const find=name=>{const hits=[];group.traverse(o=>{if(o.name===name)hits.push(o)});return hits};
 const pods=find('Descending Outrider drop capsule'),ranks=find('Wakandan spear file');
 const heroes=[...find('Panther leading the defense'),...find('Dora Milaje with spear')];
 assert.equal(pods.length,3);
 assert.equal(ranks.length,1);
 assert.ok(ranks[0].isInstancedMesh);
 assert.equal(heroes.length,2);
 pose(.50);assert.ok(pods.every(p=>!p.parent.visible)&&heroes.every(h=>!h.parent.visible));
 pose(.548);
 const high=pods.map(p=>p.position.y);
 assert.ok(high.every(y=>y>30)&&pods.every(p=>p.parent.visible));
 pose(.567);
 assert.ok(pods.every((p,i)=>p.position.y<high[i]));
 pose(.59);
 assert.equal(ranks[0].count,3*7);
 assert.ok(ranks[0].geometry.index.count/3<=290);
 assert.ok(pods.every(p=>p.position.y===0));
 assert.ok(heroes.every(h=>h.visible&&h.parent.visible)&&ranks.every(r=>r.parent.visible));
 assert.ok(find('Six-limbed Outrider').some(h=>h.visible));
 // The line holds until the Snap, then goes inside its white flash.
 pose(.626);
 assert.ok(pods.every(p=>p.parent.visible)&&ranks.every(r=>r.parent.visible));
 pose(.63);
 assert.ok(pods.every(p=>!p.parent.visible)&&ranks.every(r=>!r.parent.visible)&&heroes.every(h=>!h.parent.visible));
 pose(.548);assert.deepEqual(pods.map(p=>p.position.y),high,'chapter seeking restores the approach');
});
