import test from 'node:test';
import assert from 'node:assert/strict';
import {Race,clamp} from '../vector-tide/race.mjs';
import {pilots} from '../vector-tide/ships.mjs';
import {buildCourse,reverseCourse,tracks} from '../vector-tide/tracks.mjs';
import {relayCities,relayKey,relayGates,Relay,medal,betterRun,validRun} from '../vector-tide/relay.mjs';
import {festivalCourse} from '../vector-tide/festival.mjs';
import {sceneAt,buildFestival,showCities,relayPreview} from '../vector-tide/festival-shows.mjs';
import {Scene} from '../vector-tide/three.mjs';
import {arches} from '../vector-tide/relay-arches.mjs';
import {cityNames,relayMenu,relayRules} from '../vector-tide/relay-ui.mjs';

const roads=relayCities.map(id=>buildCourse(tracks.find(t=>t.id===id)));

test('Light Relay · the eighth city completes the board without moving older medals',()=>{
 assert.deepEqual(cityNames.map(name=>name.toLowerCase()),relayCities);
 const all=new Map();
 const icon=()=>'',ui={btn:icon,ico:icon,icon};
 const board=()=>relayMenu(ui,{city:7,level:1,reverse:false},key=>all.get(key));
 assert.match(relayRules(),/8 cities · 120 lights/);
 for(const c of roads){
  all.set(relayKey(c.id,1,false),{hits:15,centres:10,time:60,pilot:1});
  if(c.id==='atlantis')assert.match(board(),/105 \/ 120 lights/);
 }
 assert.match(board(),/All 8 cities lit/);
});

test('Light Relay · gates and charge zones line up with the same road on reverse laps',()=>{
 const keys=new Set();
 for(const c of roads)for(const level of [0,1,2]){
  const rev=reverseCourse(c),back=relayGates(rev,level),forward=relayGates(c,level);
  assert.equal(back.length,15);
  assert.equal(forward.length,15);
  for(const [i,g] of forward.entries()){
   const other=back[14-i];
   const lane=c.at(g.s,g.x);
   assert.ok(lane.p.distanceTo(rev.at(other.s,other.x).p)<.01);
   assert.ok(Math.abs(g.x)+g.radius<lane.width/2);
   assert.ok(g.core>0&&g.core<g.radius);
   assert.ok(g.s-(forward[i-1]?.s??0)>90);
  }
  for(const reverse of [true,false])keys.add(relayKey(c.id,level,reverse));
 }
 assert.equal(keys.size,48);
});

test('Light Relay · banked crossings use the cockpit at the exact plane and count once',()=>{
 const r=new Relay(roads[0],1);
 for(const [i,v] of [1,2,0,2,2,2,0].entries()){
  const g=r.next;
  assert.equal(r.cross(g.s-1,0,g.s-.01,0),null);
  const x=g.x+[g.radius+.25,g.radius-.05,g.core-.05][v];
  assert.equal(r.cross(g.s-1,x-1,g.s+1,x+1),v);
  assert.equal(r.cross(g.s-1,x,g.s+1,x),null);
  assert.equal(r.marks.length,i+1);
 }
 assert.deepEqual([r.hits,r.centres,r.streak,r.longest],[5,4,0,3]);
});

test('Light Relay · score, then centres, then time decide a record',()=>{
 assert.deepEqual([0,5,6,10,11,14,15].map(medal),[0,0,1,1,2,2,3]);
 const r={hits:14,centres:11,time:41,pilot:3};
 assert.ok(validRun(r,pilots));
 assert.ok(betterRun(r,null));
 for(const patch of [{hits:15,centres:0,time:80},{centres:12,time:47},{time:40}]){
  assert.ok(betterRun({...r,...patch},r));
  assert.ok(!betterRun(r,{...r,...patch}));
 }
 assert.ok(!betterRun(r,r));
 for(const patch of [{hits:17},{hits:1.5},{centres:-1},{centres:15},{time:0},{time:Infinity},{pilot:pilots.length}]){
  assert.ok(!validRun({...r,...patch},pilots));
 }
});

// Exercise only ordinary throttle, brake and steering. Aim about a second
// ahead at race speed. The same driver has to work on every circuit.
function player(r){
 const a=r.me,v=a.speed,c=r.course,g=r.relay.next;
 const targetX=g&&g.s-a.s<133?g.x:0;
 const demand=clamp((targetX-a.x-.11*a.vx)*3.3,-16,16);
 const bend=c.curves[c.index(a.s+v*.135)];
 const target=r.level===2?Math.min(88,r.plan.entry[c.index(a.s+10)]):85;
 const steer=clamp((demand+bend*v*v*r.rules.inertia*(1-r.rules.assist))/(15.8+.114*v),-1,1);
 return {steer,gas:v>target?0:1,brake:v>target+2?.75:0};
}

test('Light Relay · gold is attainable in all 48 layouts and throttle alone earns no medals',()=>{
 for(const c of roads)for(const path of [c,reverseCourse(c)])for(const level of [0,1,2])for(const idle of [false,true]){
  const course=festivalCourse(path),calls=[];
  const callback=(key,value)=>{if(key==='gate')calls.push(value)};
  const r=new Race(course,pilots,{level,solo:true,laps:1,format:'relay',callback});
  assert.equal(r.racers.length,1);
  assert.equal(r.layout.length,0);
  assert.equal(r.boxes,false);
  for(let i=0;i<12000&&!r.done;i++)r.tick(idle?{steer:0,gas:1,brake:0}:player(r));
  assert.ok(r.done);
  assert.equal(calls.length,15);
  assert.deepEqual(calls,r.relay.marks);
  const finish={...r.me};
  assert.equal(r.relay.clips.length,15);
  for(const [i,clip] of r.relay.clips.entries()){
   assert.ok(clip.length<=27);
   const {gate,pilot,mark}=r.relay.review(i,1);
   assert.equal(pilot.s,gate.s);
   const error=Math.abs(pilot.x-gate.x);
   assert.equal(mark,error<=gate.core?2:error<=gate.radius?1:0);
   const frame=r.relay.review(i,.5).pilot;
   assert.ok(frame.time<=pilot.time&&frame.time>=clip[0].time);
   assert.ok(frame.s>=clip[0].s&&frame.s<=pilot.s);
  }
  assert.deepEqual(r.me,finish);
  assert.equal(medal(r.relay.hits),idle?0:3,[c.id,level,!!path.reverse,idle].join('/'));
  if(!idle){
   assert.ok(r.relay.centres>=13);
   assert.equal(r.me.crashes,0);
  }
  const time=r.me.finish;
  r.cruise(.1,true);
  assert.deepEqual(r.relay.marks,calls);
  assert.equal(r.me.finish,time);
 }
});

test('Light Relay · night rigs leave ordinary circuits alone, run in Saver and keep a static pose',()=>{
 const titles=new Set();
 for(const [i,c] of roads.entries()){
  const fog=c.fog,night=festivalCourse(c),scene=new Scene();
  const update=buildFestival(scene,night);
  assert.ok(!c.festival&&night.festival&&night.night);
  assert.equal(festivalCourse(night),night);
  assert.equal(night.at,c.at);
  assert.equal(c.fog,fog);
  assert.equal(festivalCourse(reverseCourse(c)).base,night);
  const r=new Race(night,pilots,{level:1,solo:true,laps:1,format:'relay'});
  const gates=arches(scene,r);
  const matrices=()=>{
   scene.updateMatrixWorld(true);
   const all=[];
   scene.traverseVisible(obj=>{
    assert.ok(obj.matrixWorld.elements.every(Number.isFinite));
    if(obj.geometry)all.push(...obj.matrixWorld.elements);
   });
   assert.ok(all.length>0);
   return all;
  };
  if(!showCities.includes(c.id)){
   const preview=relayPreview(i,3,true);
   assert.equal(preview.city,i);
   assert.equal(preview.t,.5);
   assert.ok(preview.stop.eye.every(Number.isFinite));
   const render=(t,motion,saver)=>{
    update(t,{motion,charge:.6,saver,show:false});
    gates(t,0,motion);
    return matrices();
   };
   for(const saver of [true,false]){
    assert.notDeepEqual(render(1,true,saver),render(3,true,saver));
    assert.deepEqual(render(1,false,saver),render(3,false,saver));
   }
   continue;
  }
  for(let k=0;k<4;k++){
   const t=i*24+k*6;
   const shot=sceneAt(t,true);
   assert.deepEqual([shot.city,shot.index,shot.t],[i,k,0]);
   assert.equal(sceneAt(t+5.99,false).t,.5);
   assert.ok(shot.stop.title&&shot.stop.hint);
   titles.add(shot.stop.title);
   for(const motion of [false,true]){
    const render=dt=>{
     update(k*6+dt,{motion,charge:1,saver:!motion,show:true});
     gates(dt,0,motion);
     return matrices();
    };
    if(motion)assert.notDeepEqual(render(1),render(3.5));
    else assert.deepEqual(render(1),render(3.5));
   }
  }
 }
 assert.equal(titles.size,12);
});
