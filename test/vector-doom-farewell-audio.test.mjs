import assert from 'node:assert/strict';
import test from 'node:test';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {funeralAt} from '../vector-tide/doom-funeral.mjs';

const route=createDoomVisit();
const beat=p=>'doom'+route.storyBeat(p*route.length,route.length);
const level=p=>route.soundtrack.level(beat(p),p);

test('the farewell stays quiet across the change of players and rises with the tree',()=>{
 assert.equal(beat(1.899),'doomsacrifice');
 assert.equal(beat(1.901),'doombranches');
 assert.equal(level(1.847),1,'keep the snap at its original level');
 assert.ok(level(1.894)<1&&level(1.894)>level(1.9));
 assert.ok(Math.abs(level(1.89999)-level(1.90001))<.001);
 assert.ok(level(funeralAt)>0&&level(funeralAt)<.2);
 assert.ok(level(1.912)<.2&&level(1.922)>.5&&level(1.922)<.7);
 assert.equal(level(1.945),1);
 assert.deepEqual(route.storyCues(1.84,1.95),['ironsnap','roots']);
});

test('the throne score resolves before the finish pause, even on a chapter seek',()=>{
 const finish=route.storyFinish;
 assert.equal(beat(finish),'doomthrone');
 assert.deepEqual(route.storyCues(2.96,finish),['crown']);
 assert.equal(level(2.973),1);
 assert.ok(level(2.988)>.4&&level(2.988)<.6);
 assert.equal(level(finish),0);
 assert.equal(level(2.87),1);
 assert.equal(level(finish),0);
 assert.equal(level(0),1);
 assert.equal(route.soundtrack.level('menu',finish),1);
 assert.equal(route.soundtrack.level('doomthrone'),1);
});
