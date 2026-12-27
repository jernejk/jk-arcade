// What is heard of the weapons, the planets and the end comes when the picture shows it. A sound needs a moment from its
// beginning to its hit, so each begins as much earlier. How they sound was judged by ear, not here.
import assert from 'node:assert/strict';
import test from 'node:test';
import {drive} from '../vector-tide/doom-drive.mjs';
import {lap3Drive,lap3Finish} from '../vector-tide/doom-lap3.mjs';
import {lap3Crown,lap3EndTime,lap3Glide} from '../vector-tide/doom-lap3-end.mjs';
import {lap3Charge,lap3Clash,lap3Crack} from '../vector-tide/doom-lap3-worlds.mjs';
import {handWake,stoneWake} from '../vector-tide/doom-power.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {at} from '../vector-tide/finale-blows.mjs';

const visits={plain:createDoomVisit(),spoilers:createDoomVisit(true)},{length}=visits.plain;
// A ride at its own pace: when each cue comes, and the second of every place on the road.
function ride(course,helm={steer:0,throttle:0}){
 const a={s:0,x:0,helm},dt=1/240,cues=[],road=[[0,0]];
 for(let t=0;a.s/length<lap3Finish;){
  const before=a.s/length;
  a.s+=drive(a,dt,length,lap3Drive,lap3Glide).speed*dt;t+=dt;
  const p=a.s/length;road.push([p,t]);
  for(const key of course.storyCues(before,p,a))cues.push({key,p,t});
 }
 const second=p=>{let i=0,j=road.length-1;while(j-i>1){const m=(i+j)>>1;road[m][0]<p?i=m:j=m}return road[i][1]+(p-road[i][0])/(road[j][0]-road[i][0])*(road[j][1]-road[i][1])};
 return {cues,second};
}
const {cues,second}=ride(visits.plain),spoilt=ride(visits.spoilers);
const when=(key,n=0,from=cues)=>from.filter(cue=>cue.key===key)[n].t;
// The clock of the battle: seconds since the line held.
const battle=S=>second(1.329)+S;

// key, which one, how long until its hit, and the second at which the picture shows it.
const lands=[
 ['restore',0,.045,second(1.234),'the snap that brings everybody back'],
 ...[0,1,2,3,4,5].map(i=>['shell',i,.06,second(1.255+i*.0021),`shot ${i+1} hits the ground`]),
 ['axe',0,.74,battle(at.parry),'the arc jumps into the axe'],
 ['ram',0,.03,246.78,'the giant hits the ship'],
 ['guard',0,.01,battle(at.shield),'the axe meets the shield'],
 ['blow',0,.03,battle(at.ram),'he runs into him'],
 ['strike',0,.05,battle(at.shove),'the stone strikes'],
 ['strike',1,.05,battle(at.clash),'and strikes again'],
 ['crush',0,.03,battle(at.punch),'the giant hits the ship'],
 ['stones',0,0,second(stoneWake[0]),'the first stone lights up'],
 ['stones',0,5*.11,second(stoneWake[5]),'and the last'],
 ['gems',0,0,second(handWake[0]),'the first stone in the last hand'],
 ['gems',0,5*.24,second(handWake[5]),'and the last'],
 ['crust',0,.04,second(lap3Crack),'a world cracks'],
 ['break',0,.3,second(lap3Clash),'and what is left collides'],
 ['crown',0,.13,second(lap3Crown),'something holds the camera'],
];

test('each blow, each stone and each world is heard when it is seen',()=>{
 for(const [key,n,hit,seen,what] of lands)assert.ok(Math.abs(when(key,n)+hit-seen)<.035,`${what}: ${(1000*(when(key,n)+hit-seen)).toFixed()} ms`);
 // The palm pushes exactly when the two sides meet.
 assert.ok(Math.abs(when('palm')+.29-when('clash'))<.035);
});

test('with earphones that play late each moment sets out earlier, and is heard once',()=>{
 // They are put in at two minutes, and the loudspeaker is back at six.
 const course=visits.plain,a={s:0,x:0,helm:{steer:0,throttle:0}},dt=1/60,late=t=>t>120&&t<360?.17:0,heard=[];
 for(let t=0;a.s/length<lap3Finish;){
  const before=a.s/length;
  a.s+=drive(a,dt,length,lap3Drive,lap3Glide).speed*dt;t+=dt;
  const p=a.s/length;
  for(const key of course.heard(before,p,late(t)*(p-before)/dt,a))heard.push({key,t});
 }
 assert.deepEqual(heard.map(cue=>cue.key),cues.map(cue=>cue.key));
 for(const [i,{key,t}] of heard.entries())assert.ok(Math.abs(t+late(t)-cues[i].t)<.04,`${key}: ${(t+late(t)-cues[i].t).toFixed(3)} s`);
 // A chapter begins where it begins, wherever the ears were before, also when somebody goes back to it at once.
 for(const key of ['guard','breach','breach','grip','restore']){
  const p=cues.find(cue=>cue.key===key).p-1e-4;
  assert.ok(course.heard(p,p+1e-5,.002,a).includes(key),key);
  assert.ok(!course.heard(p+1e-5,p+2e-4,.002,a).includes(key),key+' is heard twice');
 }
});

test('the fist closes with the last bar of the orchestra, long after the camera was drawn back',()=>{
 const {p}=cues.find(cue=>cue.key==='drawn'),grip=cues.find(cue=>cue.key==='grip');
 assert.ok(Math.abs(lap3EndTime(p)-3.2)<.04);
 assert.ok(Math.abs(lap3EndTime(grip.p)+.86-6.4)<.05);
});

test('the cannon is only there with spoilers, fills in the five steps of its lights, and hits the first world',()=>{
 assert.ok(!cues.some(({key})=>key==='fills'||key==='shot'));
 assert.ok(!spoilt.cues.some(({key})=>key==='crust'));
 const fills=when('fills',0,spoilt.cues),shot=when('shot',0,spoilt.cues);
 assert.ok(Math.abs(fills-second(lap3Charge))<.02);
 for(let i=0;i<5;i++)assert.ok(Math.abs(fills+i*.768-second(lap3Charge+i*.0058))<.09,'lock '+(i+1));
 assert.ok(shot-fills>3.88,'the last hum has ended');
 assert.ok(Math.abs(shot+.03-second(lap3Crack-.0004))<.02);
 // Everything else is the same story.
 const same=list=>list.filter(({key})=>!['fills','shot','crust'].includes(key)).map(({key})=>key);
 assert.deepEqual(same(spoilt.cues),same(cues));
});

test('the end keeps its own time, whoever drives',()=>{
 for(const throttle of [-1,1]){
  const {cues}=ride(visits.plain,{steer:0,throttle});
  assert.ok(Math.abs(when('grip',0,cues)-when('drawn',0,cues)-(when('grip')-when('drawn')))<.02);
 }
});
