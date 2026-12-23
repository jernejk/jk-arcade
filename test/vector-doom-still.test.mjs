// What a single frame of the last lap is worth. Whoever wants less motion sees settled
// moments and nobody in mid-air. Nothing is drawn without a size. A distance and a clock
// always make the same frame. The graphics card has been sent everything it draws.
import assert from 'node:assert/strict';
import test from 'node:test';
import {Group} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {roadClearance} from './vector-clearance.mjs';
import {changes,clock,crowds,people,posed,print,stage,stance} from './vector-realm-support.mjs';
import {body,troupe} from '../vector-tide/realm-folk.mjs';
import {beside} from '../vector-tide/realm-kit.mjs';
import {keeper} from '../vector-tide/otherwise-people.mjs';
import {posts} from '../vector-tide/otherwise-sightings.mjs';
import {armies} from '../vector-tide/war-cast.mjs';
import {thin,tune} from '../vector-tide/tune.mjs';

const {abs,hypot,min,max,sqrt}=Math,course=createDoomVisit(),show=stage(course);
const rigs=[body('tidewall').rig,armies().ferry.rig,keeper().rig];
const line=Array.from({length:course.count},(_,i)=>course.at(i*course.step).p.clone());
const toRoad=(x,z)=>line.reduce((most,p)=>min(most,hypot(p.x-x,p.z-z)),Infinity);
// Clips that have no ground under them, or something heavy in the air.
const air=new Set(['leap','throw','slam','heave','clamber','fall','flung','rise']);

test('without motion nobody hangs in mid-air, and an act cuts once from one settled moment to the next',t=>{
 const {group,at,find}=show;let looks=0;
 for(let p=2.0006;p<2.9955;p+=.0009){
  at(p,0);
  for(const {mostly,clip,u,second,v,blend,mesh} of people(group,rigs)){
   const who=mesh.name+' '+mostly+' at '+p.toFixed(4);looks++;
   // Both clips count, if somebody goes over from one into the other.
   for(const [name,far,share] of [[clip,u,1-blend],[second,v,blend]])if(name&&share>.02){
    assert.ok(!air.has(name)&&(name!=='stamp'||p<2.9)||far%1<=.02||far%1>=.98,who+', '+far?.toFixed(2)+' of the way through '+name);
    assert.ok(name!=='cling'||share>.98,who+' lets go of the rope');
   }
   // Nobody pulls at a tram or a rope that does not give, and nobody is halfway out
   // from under the stitcher.
   assert.ok(mostly!=='haul'||p>2.5,who);assert.ok(mostly!=='run'||mesh.name!=='Neighbours from hive',who);
  }
  // The line over the road has not been thrown, or it is tight and full of lamps.
  if(p>2.76){const {visible,count}=find('Lamps on the line');assert.ok(!visible||count===13,count+' lamps on the line at '+p.toFixed(4))}
 }
 assert.ok(looks>2e4,looks+' people looked at');
 // Where a thing stands, and what is drawn below it.
 const state=root=>{const all=[root.matrixWorld.elements.map(v=>Math.round(v*4096)).join()];root.traverseVisible(o=>{if(o.isMesh)all.push(stance(o))});return all.join()};
 for(const [name,from,to] of [
  ['The street that lets go',2.184,2.2175],['Shuttles, bars and planks',2.2166,2.2245],['Tram on the brink',2.262,2.2825],
  ['Stitcher, washing line and tram',2.3861,2.4074],['Stitcher, washing line and tram',2.4126,2.4552]]){
  const thing=find(name);let last=null,cuts=0,where=0;
  for(let p=from+.0002;p<to;p+=.0004){at(p,0);const now=state(thing);if(last!==null&&now!==last){cuts++;where=p}last=now}
  assert.equal(cuts,1,name+' changes '+cuts+' times between '+from+' and '+to);
  t.diagnostic(name+' cuts at '+where.toFixed(4)+', between '+from+' and '+to);
 }
 // The arm of a signal is up or down. It hangs high above everything else in the box.
 for(const {name,q,clear} of posts){
  const box=find('Signal box '+name).getObjectByName('Signal box'),from=2+q-clear-.002;
  const {most,corners}=changes(find('Signals further on'),v=>box.worldToLocal(v).y>12&&hypot(v.x,v.z)<20,Array.from({length:24},(_,i)=>()=>at(from+i*.0005,0)));
  assert.equal(most,1,'the signal of '+name+' changes '+most+' times');assert.ok(corners>50,name);
 }
 // The stitcher falls on Hivecourt. Its columns go on growing up, but none of them bounces.
 // Those the rider has passed are the last of the list, and are left out of it.
 const columns=find('Columns of Hivecourt'),high=()=>Array.from({length:columns.count},(_,i)=>columns.instanceMatrix.array[i*16+13]);let last=null;
 for(let p=2.4465;p<2.465;p+=.0003){at(p,0);const now=high();if(last)now.forEach((y,i)=>assert.ok(y>=last[i]-.001,'column '+i+' bounces at '+p.toFixed(4)));last=now}
});

test('nothing is drawn without a size, whether the rider moves or not',t=>{
 const {scene,at}=show;let copies=0;
 for(const still of [false,true])for(let p=0;p<2.996;p+=.0041){
  at(p,still?0:clock(p)+400);
  scene.traverseVisible(o=>{
   if(!o.isInstancedMesh)return;
   const e=o.instanceMatrix.array;copies+=o.count;
   // What has reached the new world is part of it, and is not drawn a second time.
   if(o.name==='Ground on its way to the new world')assert.ok(o.count<=.8*e.length/16,o.count+' of '+e.length/16+' pieces on their way at '+p.toFixed(4));
   for(let i=0;i<o.count;i++){
    const k=i*16,least=sqrt(min(e[k]**2+e[k+1]**2+e[k+2]**2,e[k+4]**2+e[k+5]**2+e[k+6]**2,e[k+8]**2+e[k+9]**2+e[k+10]**2));
    // Light falls along a normal, and what is flat in every direction has none.
    assert.ok(least>1e-5&&Number.isFinite(e[k+12]+e[k+13]+e[k+14]+e[k]+e[k+5]+e[k+10]),(o.name||o.parent.name)+' '+i+' of '+o.count+' at '+p.toFixed(4)+(still?', still':'')+': '+least);
   }
  });
 }
 t.diagnostic(copies+' copies looked at');
});

test('the graphics card has been sent all of what it draws, and hardly anything twice',t=>{
 const {scene,layer,at}=show,card=new Map();let sent=0;
 // What Three.js does with a list: all of it at first sight, then only the rows it is
 // told about, if the list says that it has changed.
 const upload=list=>{
  const has=card.get(list);
  if(!has){card.set(list,{rows:list.array.slice(),version:list.version});sent+=list.array.length*4;return}
  if(has.version===list.version)return;
  has.version=list.version;
  for(const {start,count} of list.updateRanges.length?list.updateRanges:[{start:0,count:list.array.length}]){has.rows.set(list.array.subarray(start,start+count),start);sent+=count*4}
  list.clearUpdateRanges();
 };
 const draw=root=>{
  root.traverseVisible(o=>{
   if(!o.isInstancedMesh||o.geometry.attributes.play)return;
   for(const list of [o.instanceMatrix,o.instanceColor])if(list){
    upload(list);
    const {rows}=card.get(list);
    for(let i=0,n=o.count*list.itemSize;i<n;i++)if(rows[i]!==list.array[i])assert.fail(o.name+' is drawn with an old row '+Math.floor(i/list.itemSize)+' of '+o.count);
   }
  });
 };
 const ride=(root,from,to,step)=>{for(let p=from;p<to;p+=step){at(p);draw(root)}};
 // Along the whole way, back and forth, and with long pauses in between.
 ride(scene,1.96,2.86,.0023);for(const p of [2.47,2.12,2.79,2.35,2.52,2.05,2.6,2.44,2.83,2.3]){at(p);draw(scene);ride(scene,p,p+.004,.0007)}
 // Things may move for a long time before anybody draws them again.
 for(let p=2.37;p<2.48;p+=.0006)at(p);draw(scene);
 const costs={};
 for(const p of [2.1,2.2,2.3,2.4,2.47,2.5,2.58,2.8]){ride(layer,p,p+.001,.0001);sent=0;ride(layer,p+.001,p+.002,.0001);costs[p]=Math.round(sent/10)}
 t.diagnostic('bytes in a frame of the tour: '+Object.entries(costs).map(([p,n])=>n+' at '+p).join(', '));
 // At 2.4 the whole of Hivecourt is growing.
 assert.ok(max(...Object.values(costs))<1e5&&costs[2.47]<5e4,JSON.stringify(costs));
});

test('a distance and a clock make one frame, also for somebody who has just arrived',()=>{
 // This stage has been ridden up and down in all the other tests. That one is new.
 const {layer,at}=show,fresh=stage(course);
 for(const [p,near,t] of [[2.501,.0002,7],[2.2105,-.0003,3],[2.2741,.0004,12.5],[2.3366,-.0002,21],[2.4205,.0003,30],[2.5833,-.0004,44],[2.7912,.0002,52],[2.8302,.0003,61],[2.9702,-.0002,75]]){
  at(p+near/170,t+near);at(p,t);fresh.at(p,t);
  assert.equal(print(layer),print(fresh.layer),'at '+p);
 }
 // The frames of the road are kept, and two distances a hair apart share one. Which of
 // them was asked for first makes no difference, nor does it how many there have been.
 for(const q of [.5012,.2283,.9741]){
  const one=beside(course),two=beside(course);one.at(q+4.4e-8,0);
  assert.deepEqual(one.at(q,3,1),two.at(q,3,1),'beside the road at '+q);
  const kept=one.at(q,3,1);for(let i=0;i<12000;i++)one.at(q+i*1e-6,0);
  assert.deepEqual(one.at(q,3,1),kept);
 }
});

test('whoever leaps, throws or climbs aboard keeps clear of the road all the way',t=>{
 const {layer,at}=show,clear=roadClearance(course);let near=0,busy=0;
 for(const [from,to] of [[2.184,2.2245],[2.262,2.2825],[2.312,2.3394],[2.3855,2.4552],[2.8091,2.8352]])for(let p=from;p<to;p+=.0004){
  at(p);
  const doing=new Map();
  for(const {mesh,n,mostly} of people(layer,rigs))if(air.has(mostly)||mostly==='cling'||mostly==='run'||mostly==='stagger'){doing.has(mesh)||doing.set(mesh,new Set());doing.get(mesh).add(n)}
  for(const [mesh,who] of doing){busy+=who.size;near+=clear(posed(mesh,(m,n)=>who.has(n)&&toRoad(m.elements[12],m.elements[14])<24))}
 }
 t.diagnostic(busy+' people on the move, '+Math.round(near)+' triangles of them within reach of the road');
 assert.ok(near>1e5);
});

test('a slow machine leaves some of a crowd out, but never whoever the story is about',()=>{
 const drawn=(quality,first)=>{
  const group=new Group(),crew=troupe(group,'kettle',{name:'Thirty',seed:3});
  for(let i=0;i<30;i++)crew.stand(group,[i*3,0,0],0,(t,p,act,one)=>act.do('wave',one.phase),{first:i<first});
  crew.build();thin(quality);group.updateMatrixWorld(true);crew.update(1,0);
  // The first of them come first, so they are the ones who stay.
  const there=new Set(people(group,rigs).map(({at})=>Math.round(at.elements[12]/3)));
  for(let i=0;i<first;i++)assert.ok(there.has(i),'number '+i+' is missing on '+quality);
  return crowds(group)[0].count;
 };
 try{
  assert.deepEqual([drawn('high',20),drawn('low',20),drawn('saver',20),drawn('low',0),drawn('saver',0)],[30,20,20,18,12]);
 }finally{thin('high')}
 assert.equal(tune.crowd,1);
});
