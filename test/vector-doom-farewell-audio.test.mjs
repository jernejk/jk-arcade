import assert from 'node:assert/strict';
import test from 'node:test';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {funeralAt} from '../vector-tide/doom-funeral.mjs';

const route=createDoomVisit();
const beat=p=>'doom'+route.storyBeat(p*route.length,route.length);
const level=p=>route.soundtrack.level(beat(p),p);

test('one audible score carries the climax through the farewell and rises with the tree',()=>{
 assert.equal(beat(1.899),'doomsacrifice');
 assert.equal(beat(1.901),'doombranches');
 assert.equal(level(1.847),1,'keep the snap at its original level');
 assert.ok(level(1.894)<1&&level(1.894)>level(1.9));
 assert.ok(Math.abs(level(1.89999)-level(1.90001))<.001);
 // The old bus fell to .14 and the music player changed at 1.900.
 assert.ok(level(funeralAt)>.55&&level(funeralAt)<.65);
 assert.ok(level(1.912)<level(1.922)&&level(1.922)<.75);
 for(let i=18470;i<19460;i++){
  const p=i/10000;
  assert.ok(level(p)>=.6&&Math.abs(level(p)-level(p+.0001))<.003);
 }
 assert.equal(level(1.946),1);
 assert.deepEqual(route.storyCues(1.84,1.95),['gems','ironsnap','roots']);
});

test('the throne score resolves before the finish pause, even on a chapter seek',()=>{
 const finish=route.storyFinish;
 assert.equal(beat(finish),'doomthrone');
 assert.deepEqual(route.storyCues(2.96,finish),['crown','drawn','grip']);
 assert.equal(level(2.973),1);
 assert.ok(level(2.988)>.4&&level(2.988)<.6);
 assert.equal(level(finish),0);
 assert.equal(level(2.87),1);
 assert.equal(level(finish),0);
 assert.equal(level(0),1);
 assert.equal(route.soundtrack.level('menu',finish),1);
 assert.equal(route.soundtrack.level('doomthrone'),1);
});
