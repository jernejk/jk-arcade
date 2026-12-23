// The end of the last lap: three worlds touch, a lock shuts round the road, and the Tolls
// come down. Everything here goes one way only: down, shut and out.
import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {roadClearance} from './vector-clearance.mjs';
import {clock,cost,crowds,posed,print,stage} from './vector-realm-support.mjs';
import {above,beat,lastStroke,spent,stroke} from '../vector-tide/inevitable-beat.mjs';
import {rows} from '../vector-tide/inevitable-tolls.mjs';
import {plateAt,strokes} from '../vector-tide/inevitable-plates.mjs';
import {darkAt} from '../vector-tide/realm-paper.mjs';
import {wayfarer} from '../vector-tide/inevitable-walkers.mjs';

const {abs,hypot,max,min}=Math,course=createDoomVisit(),show=stage(course),{at,find}=show;
const names=['The blackout','Contact','The lock','Under the Tolls'],roots=names.map(find);
const line=Array.from({length:course.count},(_,i)=>course.at(i*course.step).p.clone());
const toRoad=(x,z)=>line.reduce((most,p)=>min(most,hypot(p.x-x,p.z-z)),Infinity);
const spots=mesh=>Array.from({length:mesh.count},(_,i)=>[...mesh.instanceMatrix.array.subarray(i*16+12,i*16+15)]);
const dyes=(mesh,limit=.4)=>Array.from({length:mesh.count},(_,i)=>mesh.instanceColor.getX(i)).filter(v=>v>limit).length;
// The lit half of a set of copies carries the light, the other one the paint.
const shining=(root,name)=>{let n=0;root.traverseVisible(o=>{if(o.name===name&&o.material.isMeshBasicMaterial)n+=dyes(o)});return n};
const paint=(root,name)=>{let found=null;root.traverse(o=>{if(o.name===name&&o.material.isMeshLambertMaterial)found=o});return found};

test('nothing that shuts, sinks or walks comes near the road',()=>{
 const clear=roadClearance(course);let people=0;
 for(let p=2.4605;p<2.996;p+=.0023){
  at(p);
  for(const root of roots)if(root.visible){
   clear(root,false,o=>o.visible&&!o.geometry?.attributes.play);
   for(const crowd of crowds(root))people+=clear(posed(crowd));
  }
 }
 assert.ok(people>1e5,people+' triangles of people');
});

test('a jump, a pause and a replay show the same end, and so does a still',()=>{
 const poses=Array.from({length:40},(_,i)=>2.462+i*.01365),mixed=poses.map((_,i)=>(i*17+5)%40);
 for(const time of [clock,()=>0]){
  const all=()=>roots.map(print).join(),first=poses.map(p=>{at(p,time(p));return all()});
  for(const i of mixed){at(poses[i],time(poses[i]));assert.equal(all(),first[i],'again at '+poses[i])}
 }
 // Time alone moves nothing: whoever stops the ship stops the weights.
 for(const p of [2.55,2.78,2.9,2.9893]){at(p,30);const now=roots.map(print).join();at(p,51.3);assert.equal(roots.map(print).join(),now,'the clock moves something at '+p)}
});

test('the beat drops a step at a time, and a still shows whole steps only',()=>{
 let last=Infinity;
 for(let p=2.9;p<2.9999;p+=.00005){const v=above(5,p,0);assert.ok(v<=last+1e-9&&last-v<.2||last===Infinity,'a jump at '+p);last=v;assert.equal(above(0,p,0)%1,0)}
 for(let n=0;n<9;n++)for(const t of [0,9]){assert.equal(above(t,stroke(n)+1e-9,n),0);assert.equal(spent(t,stroke(n)-1e-6,stroke(n)),0);assert.equal(spent(t,stroke(n)+.002,stroke(n)),1)}
 // Never faster than one stroke in a second, at the pace of the ride.
 assert.ok(beat*170>1);assert.ok(lastStroke<2.996);
});

test('the Tolls only sink, come to rest over people and high over the deck, and leave no lamp',t=>{
 const root=find('Under the Tolls'),hung=paint(root,'The Tolls'),crew=find('People under the Tolls'),lamps=()=>shining(root,'Lamps on the bank')+shining(root,'Lamps in the hand');
 const near=rows.filter(row=>!row.far).reduce((n,row)=>n+row.x.length,0);
 let last=null,lit=Infinity;const count=[];
 for(let p=2.866;p<2.9959;p+=.0004){
  at(p);const now=spots(hung).map(([,y])=>y),on=lamps();
  if(last)now.forEach((y,i)=>assert.ok(y<=last[i]+1e-3,'weight '+i+' goes up at '+p));
  assert.ok(on<=lit,'a lamp comes back at '+p.toFixed(4));last=now;lit=on;count.push(on);
 }
 const ends=spots(hung).slice(0,near);
 for(const [x,y,z] of ends){
  // The ground beside the road goes on from the edge of the deck, which leans.
  const {p,i}=line.map((p,i)=>({p,i,d:hypot(p.x-x,p.z-z)})).reduce((a,b)=>a.d<b.d?a:b),{right}=course.point(i/course.count);
  const side=Math.sign((x-p.x)*right.x+(z-p.z)*right.z),level=p.y+side*min(17,hypot(p.x-x,p.z-z))*right.y-.55;
  assert.ok(y-level>5.6,'it comes down on somebody: '+(y-level));
  if(hypot(p.x-x,p.z-z)<19)assert.ok(y-p.y>13,'too low over the deck: '+(y-p.y));
 }
 // Row by row, down to the one lamp, and then none.
 at(stroke(1)+.003);assert.equal(lamps(),1);at(lastStroke-.0002);assert.equal(lamps(),1);
 at(lastStroke+.0012);assert.equal(lamps(),0);
 assert.ok(count[0]>40&&new Set(count).size>=9,'lamps: '+[...new Set(count)].join(', '));
 // By then everybody has the one grey of the ground, and stands still.
 at(2.9971,9);const {dyeA,play}=crew.geometry.attributes,tones=new Set(Array.from({length:crew.count},(_,i)=>dyeA.getX(i).toFixed(3)));
 assert.equal(tones.size,1);assert.ok(crew.count>50);
 const step=Array.from({length:crew.count},(_,i)=>play.getX(i));at(2.9985,40);
 assert.deepEqual(Array.from({length:crew.count},(_,i)=>play.getX(i)),step,'somebody still walks');
 t.diagnostic('lamps left after each stroke: '+[...new Set(count)].join(', ')+'; '+crew.count+' people');
});

test('the lock shuts slab by slab on the beat, ahead of the rider, and leaves the assembly alone',()=>{
 const root=find('The lock');
 for(const p of [2.58,2.68,2.7,2.72,2.746,2.88]){at(p);assert.equal(root.visible,false,'the lock is in the picture at '+p)}
 for(const {n} of strokes){const lead=2+plateAt(n)-stroke(n);assert.ok(lead>.008&&lead<.03,'slab '+n+' shuts '+lead+' ahead')}
 const slabs=()=>['Saltmere','Cinderreach','Verdance'].flatMap(name=>spots(paint(root,'Slabs of '+name)));
 let before=null;
 for(let p=2.7485;p<2.871;p+=.0003){
  at(p);const now=slabs();
  if(before)now.forEach(([x,,z],i)=>assert.ok(toRoad(x,z)<=toRoad(before[i][0],before[i][2])+.3,'a slab opens at '+p));
  before=now;
 }
 for(const [x,,z] of before)assert.ok(abs(toRoad(x,z)-23.6)<1.5,'not shut: '+toRoad(x,z));
 at(2.7485);const lit=shining(root,'Lamps under the slabs');at(2.871);assert.ok(lit>20);assert.equal(shining(root,'Lamps under the slabs'),0);
});

test('the blackout comes from behind, overtakes the rider and leaves every window dark',()=>{
 const root=find('The blackout'),street=()=>shining(root,'Last occupied rooms')+shining(root,'Street lamps');
 assert.ok(darkAt(.54)>2.54,'it is behind at first');assert.ok(darkAt(.56)<2.56,'and ahead later');
 let last=Infinity;
 for(let p=2.4605;p<2.612;p+=.001){at(p);const now=street();assert.ok(now<=last,'a window comes back at '+p);last=now}
 assert.equal(last,0);at(2.5);assert.ok(street()>60);
});

test('the departing car and the first bank of lamps stay dim through the blackout',()=>{
 const car=show.group.getObjectByName('Westbound local · uprooted').getObjectByName('Stranded carriage and girder');
 const lights=car.children.find(o=>o.material.isMeshBasicMaterial).material;
 const lamps=find('The lock').children.find(o=>o.name==='Lamps under the slabs'&&o.material.isMeshBasicMaterial).material;
 for(const time of [clock,()=>0]){
  for(const p of [2.58,2.6,2.643]){at(p,time(p));assert.ok(lights.color.r<.05);if(p>=2.6)assert.ok(lamps.color.r<.1)}
  at(2.75,time(2.75));assert.equal(lamps.color.r,1,'the second bank still lights');
  at(2.54,time(2.54));assert.equal(lights.color.r,1,'seeking back restores power');
 }
});

test('a quay watcher stays in the upright picture as the colour drains away',()=>{
 const crew=find('The quay watchers'),{camera}=show,aspect=camera.aspect;
 const {dyeA,dyeB,dyeC}=crew.geometry.attributes;
 const grey=i=>abs(dyeA.getX(i)-dyeB.getX(i))<.001&&abs(dyeB.getX(i)-dyeC.getX(i))<.001;
 const seen=i=>{
  const v=new Vector3().fromArray(crew.instanceMatrix.array,i*16+12).applyMatrix4(crew.matrixWorld);
  v.y+=1.5;v.project(camera);return abs(v.x)<1&&abs(v.y)<1&&abs(v.z)<1;
 };
 try{
  camera.aspect=390/844;at(2.559);
  const coloured=Array.from({length:crew.count},(_,i)=>i).filter(i=>seen(i)&&!grey(i));
  at(2.565);assert.ok(coloured.some(i=>seen(i)&&grey(i)),'lost the watcher before the change');
 }finally{camera.aspect=aspect}
});

test('no fair is left: nobody cheers, no balloon, and at most half of the light of before',t=>{
 assert.deepEqual(Object.keys(wayfarer().rig.clips).sort(),['idle','walk']);
 const seen=new Set();show.layer.traverse(o=>o.name&&seen.add(o.name));
 for(const name of seen)assert.doesNotMatch(name,/balloon|patrol lights|far land|lamps on the line/i);
 // Self-lit triangles brighter than a third, the most of each stretch. What stood here
 // on 23 December had 9356, 6686 and 3058.
 const lit=()=>{let sum=0;for(const root of roots)root.traverseVisible(o=>{
  if(!o.isMesh||!o.material.isMeshBasicMaterial||o.userData.opticalOnly)return;
  const {color}=o.geometry.attributes,{index}=o.geometry,bright=(a,i)=>max(a.getX(i),a.getY(i),a.getZ(i));
  for(let n=0;n<(o.isInstancedMesh?o.count:1);n++){const tint=o.instanceColor?bright(o.instanceColor,n):1;for(let i=0;i<index.count;i+=3)if(tint*bright(color,index.getX(i))>.35)sum++}
 });return sum};
 for(const [from,to,before] of [[2.46,2.6,9356],[2.6,2.865,6686],[2.865,2.996,3058]]){
  let most=0;for(let p=from;p<to;p+=.004){at(p);most=max(most,lit())}
  t.diagnostic(from+'–'+to+': '+most+' of '+before);assert.ok(most<=before/2,most+' lit');
 }
});

test('the end of the lap stays small',t=>{
 const most={draws:0,shadows:0,triangles:0};
 for(let p=2.4605;p<2.996;p+=.002){at(p);const now=roots.filter(o=>o.visible).map(cost);for(const key in most)most[key]=max(most[key],now.reduce((sum,one)=>sum+one[key],0))}
 t.diagnostic(JSON.stringify(most));
 assert.ok(most.draws<=16&&most.shadows<=4&&most.triangles<=70000,JSON.stringify(most));
});
