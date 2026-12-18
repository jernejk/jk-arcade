import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {rand} from '../vector-tide/tracks.mjs';

test('the original workshop skyline sinks progressively before the timeline switch',()=>{
 const course=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=course.scenery({course,group,camera,random:rand(course.seed)});
 const pose=p=>draw(p*170,1/60,{s:p*course.length});
 const yard=Array.from({length:3},(_,i)=>group.getObjectByName('Sinking workshop skyline · '+(i+1)));
 const city=Array.from({length:2},(_,i)=>group.getObjectByName('Receding Manhattan skyline · '+(i+1)));
 const prior=group.getObjectByName('Prior timeline scenery');
 pose(.971);
 assert.ok(prior.visible&&[...yard,...city].every(g=>g.visible&&g.position.y===0));
 pose(.985);
 const relative=yard.map(g=>g.position.y);
 assert.ok(relative.every(y=>y<0));
 assert.ok(relative[0]<relative[1]&&relative[1]<relative[2],'near and far banks break from the horizon in stages');
 pose(.992);
 assert.ok(city[0].position.y<city[1].position.y&&city[1].position.y<0,'the farther Manhattan sightlines sink in distinct stages');
 pose(.999);
 assert.ok(prior.visible&&[...yard,...city].every(g=>!g.visible&&g.position.y<=-180));
 pose(1);
 assert.equal(prior.visible,false,'old timeline is only removed after its remaining street has sunk');
 pose(.971);
 assert.ok(prior.visible&&[...yard,...city].every(g=>g.visible&&g.position.y===0),'chapter rewinds reconstruct the unbroken skyline');
});
