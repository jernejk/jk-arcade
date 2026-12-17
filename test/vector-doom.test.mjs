import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {Group,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {tracks,rand} from '../vector-tide/tracks.mjs';
import {Race} from '../vector-tide/race.mjs';
import {pilots} from '../vector-tide/ships.mjs';
import {Guide,guideRoute} from '../vector-tide/tour-guide.mjs';
import {pilotCamera,tourSpeed} from '../vector-tide/tour-camera.mjs';
import {recentCircuits} from '../vector-tide/picker.mjs';
import {takeDoomVisit} from '../vector-tide/visit.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {doomMarks} from '../vector-tide/route-doom.mjs';
import {roadClearance} from './vector-clearance.mjs';

const c=createDoomVisit(),url='https://example.org/vector-tide/';
test('Doom has one exact invitation and no public registry or cache entries',()=>{
 const opt='?preview=highway-to-doom#tour-doom';
 let after=null;
 assert.equal(takeDoomVisit(new URL(url+opt),s=>after=s),true);
 assert.equal(after,url);
 for(const x of ['','#tour-doom','?preview=highway-to-doom','?preview=highway-to-doom#doom',
  '?preview=highway-to-doom&x=1#tour-doom','?preview=highway-to-doom#tour-doom/foo',
  '?preview=highway-to-doom#tour-doom-reverse','?preview=highway-to-doo#tour-doom',
  '?preview=highway-to-doom&preview=highway-to-doom#tour-doom']){
  assert.equal(takeDoomVisit(new URL(url+x),assert.fail),false,x);
 }
 assert.equal(takeDoomVisit(new URL(url+opt),()=>{throw Error('legacy') }),false);
 assert.equal(tracks.length,24);
 assert.equal(tracks.at(-1).id,'moon');
 assert.ok(tracks.every(t=>t.id!=='doom'));
 assert.deepEqual(recentCircuits(['clock','doom','moon']),['clock','moon']);
 const worker=readFileSync(new URL('../vector-tide/sw.js',import.meta.url),'utf8');
 assert.doesNotMatch(worker,/(?:world-doom|route-doom|doom-characters|doom-visit)\.mjs/);
});

test('story runs one connected Scenic lap, with dedicated Thanos/Snap and continuous underpass',()=>{
 assert.ok(c.length>5400&&c.length<5600);
 const race=new Race(c,pilots,{laps:1,format:'tour',solo:true}),g=new Guide(race,true);
 race.me.s=0;race.me.speed=tourSpeed;
 assert.equal(race.racers.length,1);
 assert.equal(g.shot.index,0,'story opens in New York, not its closing scene');
 const states=[],scenes=[],camera=new PerspectiveCamera(60,.46,1,1100);
 for(let i=0;race.me.s<c.storyFinish*c.length;i++){
  assert.ok(i<10500);
  race.flyby(race.me,1/60,true);
  const {s}=race.me,p=s/c.length,beat=c.storyBeat(s,c.length),shot=g.shot;
  if(states.at(-1)!==beat)states.push(beat);
  if(scenes.at(-1)!==shot.index)scenes.push(shot.index);
  if(p>doomMarks.thanos-.004&&p<doomMarks.snap+.007)
   assert.equal(shot.kind,'landmark','Thanos stays in the same cinematic through the Snap');
  if(p>doomMarks.slab-.012&&p<doomMarks.slab+.017){
   assert.equal(shot.kind,'horizon','No cut as the vehicle passes below Wanda and Vision');
   pilotCamera(camera,c,race.me,shot);
   assert.ok(camera.position.toArray().every(Number.isFinite));
  }
 }
 assert.deepEqual(states,['rise','snap','after','hope']);
 assert.deepEqual(scenes,[0,1,2,3,4,5,6,7,8,9,10,11]);
 assert.ok(guideRoute(c).some(stop=>stop.title.includes('Thanos')));
 g.jump(0);assert.ok(race.me.s<150);g.jump(11);assert.ok(race.me.s<c.storyFinish*c.length);
});

test('scenery and sampled actors leave the track clear, and the key actors are physically present',t=>{
 const group=new Group(),context={course:c,camera:new PerspectiveCamera(),group,random:rand(c.seed)};
 const refresh=c.scenery(context),check=roadClearance(c);
 const span=c.point(doomMarks.slab);
 const slab=group.getObjectByName('Suspended slab and unbroken underpass');
 assert.ok(slab&&slab.getWorldPosition(new Vector3()).clone().sub(span.p).dot(span.up)>31);
 const titan=group.getObjectByName('Thanos · Infinity Gauntlet');
 const hand=group.getObjectByName('Six stones on a moving gold Gauntlet');
 const wanda=group.getObjectByName('Wanda before the Snap');
 const vision=group.getObjectByName('vision');
 assert.ok(titan&&hand&&wanda&&vision);
 refresh(0,0,{s:0});
 group.updateMatrixWorld(true);
 const faces=check(group);assert.ok(faces>38000&&faces<90000);
 const initial=hand.rotation.z;
 for(const p of [.18,.22,.39,.55,.59,.614,.626,.645,.67,.681,.69,.698,.704,.72,.821,.934]){
  refresh(p*161,.016,{s:p*c.length});group.updateMatrixWorld(true);
  assert.ok(check(group,true)>2000);
  if(p===.626)assert.ok(hand.rotation.z>initial+1.2);
  if(p===.681)assert.equal(wanda.visible,true);
  if(p===.704){assert.equal(wanda.visible,false);assert.equal(vision.visible,true);}
 }
 t.diagnostic(`${c.count} cross-sections, ${faces} triangles, 16 sampled animated poses`);
});
