import test from 'node:test';
import assert from 'node:assert/strict';
import {tracks, buildCourse, reverseCourse} from '../vector-tide/tracks.mjs';
import {PerspectiveCamera, Vector3} from '../vector-tide/three.mjs';
import {Race} from '../vector-tide/race.mjs';
import {pilots} from '../vector-tide/ships.mjs';
import {bridgeShow, shows} from '../vector-tide/bridge-shows.mjs';
import {Guide, destinations, guideRoute, isBridge, storyTransition, upcoming, behind} from '../vector-tide/tour-guide.mjs';
import {pilotCamera, landmarkCamera, shotAt} from '../vector-tide/tour-camera.mjs';

const courses=tracks.map(buildCourse);
const both=courses.flatMap(c=>[c, reverseCourse(c)]);

test('director covers all destinations, including reversed sights and every camera cut',()=>{
 assert.deepEqual([...destinations].sort((a,b)=>a-b),tracks.map((_,i)=>i));
 const angles=new Set();
 for(const c of both){
  // Fractional steps through zero must always address a real camera frame.
  for(const s of [-Number.EPSILON,Number.EPSILON])
   assert.ok(c.at(s).p.distanceTo(c.at(0).p)<1e-9);
  const route=guideRoute(c);
  assert.ok(route.length>=4);
  const race=new Race(c,pilots,{format:'tour',solo:true});
  const guide=new Guide(race,true);
  const cam=new PerspectiveCamera(50,.56,1,1100);
  for(const [i,stop] of route.entries()){
   assert.ok(stop.title&&stop.hint);
   guide.jump(i);
   assert.equal(guide.shot.index,i);
   assert.equal(guide.shot.kind,'landmark');
   for(const t of [0,.5,1]){
    landmarkCamera(cam,stop,t);
    cam.updateMatrixWorld();cam.updateProjectionMatrix();
    const aim=new Vector3(...stop.look);if(stop.lookEnd)aim.lerp(new Vector3(...stop.lookEnd),t*t*(3-2*t));
    const q=aim.project(cam);
    assert.ok(Math.abs(q.x)<.001&&Math.abs(q.y)<.001&&Math.abs(q.z)<1,stop.title);
   }
  }
  for(const s of [-10,0,10,c.length+10]){
   pilotCamera(cam,c,{s,x:0},{kind:'crane',index:0,t:1});
   const frame=c.at(s);
   assert.ok(cam.position.clone().sub(frame.p).dot(frame.up)<7.5);
  }
  const shots=new Set();
  for(let s=-25;s<c.length+26;s+=4){
   const shot=shotAt(route,c.length,s);
   assert.ok(shot.t>=0&&shot.t<=1&&shot.progress>=0&&shot.progress<=1);
   if(shot.kind==='landmark'){shots.add(shot.stop.title);continue}
   angles.add(shot.kind);
   for(const x of [-1.45,1.45]){
    pilotCamera(cam,c,{s,x},shot);
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    const f=c.at(s,x,1.5),p=f.p.clone().project(cam);
    assert.ok(Math.abs(p.x)<.6&&Math.abs(p.y)<.6&&Math.abs(p.z)<1,c.name+' '+shot.kind);
    const height=cam.position.clone().sub(f.p).dot(f.up)+1.5;
    assert.ok(height>1&&height<11);
   }
  }
  assert.equal(shots.size,route.length);
  assert.equal(shotAt(route,c.length,0,0,false).kind,'chase');
  const held=shotAt(route,c.length,0,2,false);assert.equal(held.t,held.stop.still??.5);
 }
 assert.equal(angles.size,6);
});

test('a tour with less motion never talks about a place that is out of the picture',()=>{
 for(const c of both){
  const route=guideRoute(c),named=new Set();
  for(let s=0;s<c.length;s+=5){
   const shot=shotAt(route,c.length,s,0,false),next=upcoming(route,shot,s,c.length),place=route[(next??shot).index];
   named.add(place.title);
   if(next){assert.equal(next.hint,'Coming up');assert.equal(next.title,place.title)}
   // How far the ship is past the place that the caption names.
   const past=((s-place.s+c.length/2)%c.length+c.length)%c.length-c.length/2;
   assert.ok(past<=behind+1e-6||route.length<2,c.name+' '+place.title+' is '+past.toFixed(0)+' m behind');
  }
  assert.equal(named.size,new Set(route.map(stop=>stop.title)).size,c.name);
  assert.equal(upcoming(route,shotAt(route,c.length,200),200,c.length),null,'the director keeps his own captions');
 }
});

test('Story Bridge rotates on visits, holds through timing lines and restores across launches',()=>{
 for(const c of both){
  const stop=guideRoute(c).find(isBridge);
  let persisted;
  const save=i=>persisted=i;
  const bridge=bridgeShow(c,null,save);
  if(!stop){assert.equal(bridge,null);continue}
  // A far-side start must display the same theme as the route preview.
  const set=new Set();
  if(c.id==='valley'&&!c.reverse){
   assert.equal(bridge.update(0),false);
   assert.equal(persisted,undefined);
   bridge.update(.65*c.length);
   assert.equal(bridge.theme,shows[0]);
  }
  for(let lap=0;lap<shows.length;lap++){
   const s=stop.s+lap*c.length;
   assert.ok(bridge.update(s));
   const show=bridge.theme;
   assert.equal(show,shows[lap]);
   assert.equal(shows[persisted],show);
   assert.ok(bridge.update(s+.1));
   assert.equal(bridge.theme,show);
   assert.ok(!bridge.update(s+c.length*.46));
   set.add(show.name);
  }
  assert.equal(set.size,shows.length);
  assert.equal(persisted,shows.length-1);
  const another=bridgeShow(c,persisted,save);
  another.update(stop.s);
  assert.equal(another.theme,shows[0]);
  const selected=another.next();another.update(stop.s);
  assert.equal(another.theme,selected);
 }
});

test('post-finish camera controls and skipped stops cannot alter a race result',()=>{
 for(const c of both){
  const r=new Race(c,pilots,{laps:1});
  r.me.s=c.length-.02;r.me.speed=85;
  r.tick();
  assert.ok(r.done);
  const snapshot=()=>[r.time,...r.ladder.map(a=>[a.id,a.times.slice(),a.rank,a.lap,a.finish,a.gap,a.pickups,a.charge])];
  const saved=snapshot();
  const guide=new Guide(r,true);
  for(let i=-1;i<=guide.route.length;i++){
   guide.jump(i);
   const s=r.me.s;
   for(let j=0;j<20;j++)r.cruise(.1,true);
   assert.ok(r.me.s>s+50);
   guide.cycle();
  }
  assert.deepEqual(snapshot(),saved);
 }
});


test('story transitions briefly orient the viewer without labelling every shot',()=>{
 const cue=(title,progress)=>storyTransition({stop:{title},progress});
 assert.match(cue('Tony’s warning',0),/Flashback/);
 assert.equal(cue('Tony’s warning',.43),'');
 assert.match(cue('The city falls',0),/Back at the city in the air/);
 assert.match(cue('Five years later',.15),/Back in New York/);
 assert.match(cue('A new hope',.1),/time heist/);
 assert.equal(cue('Wakanda',.1),'');
});
