import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {roadClearance} from './vector-clearance.mjs';
import {cost,crowds,people,posed,print,stance} from './vector-realm-support.mjs';
import {realmSpan} from '../vector-tide/realm-world.mjs';
import {body,cities} from '../vector-tide/realm-folk.mjs';
import {struck} from '../vector-tide/realm-stitchers.mjs';
import {lamps} from '../vector-tide/realm-throne.mjs';
import {places} from '../vector-tide/realm-horizon.mjs';
import {keeper} from '../vector-tide/otherwise-people.mjs';
import {armies} from '../vector-tide/war-cast.mjs';

const {abs,hypot,max,min}=Math,course=createDoomVisit(),L=course.length;
const folk=body('tidewall').rig,rigs=[folk,armies().ferry.rig,keeper().rig];
const clock=p=>(p-1.92)*170+1;
// The whole story, as the game draws it: the same lens at the same distance.
function stage(road=course,aspect=16/9){
 const group=new Group(),camera=new PerspectiveCamera(55,aspect,.5,2400),pilot={s:0,x:0};
 const draw=road.scenery({course:road,group,camera,random:rand(road.seed)}),guide=new Guide({course:road,me:pilot,format:'tour'},true),layer=group.getObjectByName('Pieces of six cities');
 return {group,camera,layer,find:name=>layer.getObjectByName(name),
  at(p,t=clock(p)){
   pilot.s=p*L;const shot=guide.shot;
   if(shot.kind==='landmark')landmarkCamera(camera,shot.stop,shot.t);else pilotCamera(camera,road,pilot,shot);
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
   draw(t,1/60,{s:pilot.s});group.updateMatrixWorld(true);
  }};
}
const show=stage();
const line=Array.from({length:course.count},(_,i)=>course.at(i*course.step).p.clone());
const spot=({elements:e})=>[e[12],e[13],e[14]];
const toRoad=(x,z)=>line.reduce((most,p)=>min(most,hypot(p.x-x,p.z-z)),Infinity);
// A spot x metres beside the line of the road, on the level, however the deck leans.
const beside=(q,x,y=0)=>{const {p,right}=course.point(q);return new Vector3(right.x,0,right.z).normalize().multiplyScalar(x).add(p).setY(p.y+y)};

test('six cities open and close by the distance alone, and everybody in them stays off the road',t=>{
 const {layer,at}=show,clear=roadClearance(course),known=new Map(),within=m=>toRoad(m.elements[12],m.elements[14])<24;
 for(const p of [.2,.955,1.5,1.93,realmSpan[0]-.001]){at(p);assert.equal(layer.visible,false,'closed at '+p)}
 // What has not moved since it was last looked at is still off the road.
 const moved=o=>{
  if(!o.visible||o.geometry?.attributes.play)return false;
  if(!o.isMesh)return true;
  const now=stance(o),same=known.get(o)===now;known.set(o,now);return !same;
 };
 let near=0;
 for(let p=realmSpan[0]+.0005;p<realmSpan[1];p+=.0055){
  at(p);assert.equal(layer.visible,true);
  clear(layer,false,moved);
  for(const crowd of crowds(layer))near+=clear(posed(crowd,rigs.find(({bones})=>bones===crowd.material.bones),within));
 }
 // The fall of the stitcher, and the last pieces coming in, once more from close by.
 for(const [from,to,name] of [[2.426,2.452,'Stitchers'],[2.75,2.848,'The world being put together']])for(let p=from;p<to;p+=.0011){at(p);clear(show.find(name),false,moved)}
 assert.ok(near>1e5);t.diagnostic(Math.round(near)+' triangles of people looked at within reach of the road');
});

test('a jump, a pause and a replay show the same streets, and a still is the same still again',()=>{
 // Moments of their own, and the whole way once more in even steps.
 const {group,layer,at}=show,poses=[...Array.from({length:130},(_,i)=>1.9525+i*.00803),1.985,2.0525,2.078,2.1015,2.131,2.1525,2.1993,2.2185,2.2342,2.2665,2.3,2.335,2.362,2.3985,2.4225,2.4395,2.4491,2.4712,2.5061,2.5434,2.5623,2.5851,2.612,2.652,2.71,2.7455,2.7612,2.7887,2.8139,2.8262,2.8391,2.8555,2.8812,2.9201,2.9482,2.9693,2.9751,2.9844,2.9912,2.9953];
 const r=rand(41),mixed=poses.map((p,i)=>[r(),i]).sort(([a],[b])=>a-b).map(([,i])=>i);
 const first=poses.map(p=>{at(p);return print(layer)});
 for(const i of mixed){at(poses[i]);assert.equal(print(layer),first[i],'again at '+poses[i])}
 // Reduced motion holds the clock at nought. Then the distance alone tells the story.
 const still=poses.map(p=>{at(p,0);return print(layer)});
 for(const i of mixed){at(poses[i],0);assert.equal(print(layer),still[i],'the still at '+poses[i]);assert.ok(crowds(group).length,'nobody in the still at '+poses[i])}
});

test('the cities stay within their share of draws, shadows and triangles',t=>{
 const {group,layer,at}=show;let most={draws:0,shadows:0,triangles:0},where={};
 for(let p=realmSpan[0]+.001;p<realmSpan[1];p+=.004){at(p);const now=cost(layer);for(const key in most)if(now[key]>most[key]){most[key]=now[key];where[key]=p.toFixed(3)}}
 t.diagnostic(Object.keys(most).map(key=>Math.round(most[key])+' '+key+' at '+where[key]).join(', '));
 assert.ok(most.draws<=60&&most.shadows<=12&&most.triangles<=150000,JSON.stringify(most));
 // Plain things, copies and dyed copies need a program each. A material they share is
 // looked up again at every change from one to the other, in every frame.
 const kinds=new Map(),kindOf=o=>o.isInstancedMesh?o.instanceColor?'dyed copies':'copies':'plain';
 group.traverse(o=>{
  if(!o.isMesh)return;
  if(!kinds.has(o.material))kinds.set(o.material,[kindOf(o),o.name||o.parent.name]);
  const [kind,first]=kinds.get(o.material);
  assert.equal(kindOf(o),kind,(o.name||o.parent.name)+' shares a material with '+first);
 });
});

test('the last lap has people in the picture all the way, on a wide and on a tall screen',t=>{
 for(const [name,road] of [['the story',course],['spoilers',createDoomVisit(true)]]){
  const set=road===course?show:stage(road),head=new Vector3();
  for(const aspect of [16/9,390/844]){
   const few=[];let row=0;
   for(let i=0;i<50;i++){
    const p=1.88+i*(2.9955-1.88)/49;set.camera.aspect=aspect;set.at(p);
    let seen=0;
    for(const {at} of people(set.group)){
     head.set(0,1,0).applyMatrix4(at);if(head.distanceTo(set.camera.position)>170)continue;
     head.project(set.camera);if(abs(head.x)<.97&&abs(head.y)<.97&&head.z<1)seen++;
    }
    row=seen?0:row+1;if(!seen)few.push(p.toFixed(4));
    assert.ok(row<2,name+': two frames in a row without anybody, at '+p.toFixed(4)+' '+aspect.toFixed(2));
   }
   t.diagnostic(name+' '+(aspect>1?'wide':'tall')+': '+(few.length?'nobody at '+few.join(', '):'people in every frame'));
  }
  set.camera.aspect=16/9;
 }
});

test('whoever walks, runs or climbs keeps the foot that carries them where it is',t=>{
 const {layer,at}=show,stands={walk:.6,carry:.6,push:.6,jog:.4,run:.36,lug:.4,climb:.55},yaw=m=>Math.atan2(m.elements[8],m.elements[10]),slips=[];
 const look=(p,time)=>{at(p,time);return new Map(people(layer,rigs).filter(({rig})=>rig===folk).map(one=>[one.mesh.name+one.mesh.count+'/'+one.n,one]))};
 for(let p=2.004;p<2.88;p+=.006)for(const [q,dt] of [[p,1/60],[p+.00013,0]]){
  const a=look(p,clock(p)),b=look(q,clock(p)+dt);
  for(const [key,one] of a){
   const two=b.get(key);
   if(!two||one.clip!==two.clip||!stands[one.clip]||one.blend>.02||two.blend>.02||abs(yaw(one.at)-yaw(two.at))>.002)continue;
   const went=new Vector3(...spot(one.at)).distanceTo(new Vector3(...spot(two.at)));
   if(went<.01)continue;
   for(const [slot,shift] of [[9,0],[12,.5]]){
    // The middle of the time in which this foot is down.
    const down=u=>{const f=(u+shift)%1/stands[one.clip];return f>.1&&f<.6};
    if(down(one.u)&&down(two.u))slips.push({part:one.joint(slot).distanceTo(two.joint(slot))/went,who:one.clip+' '+key+' at '+p.toFixed(3)});
   }
  }
 }
 slips.sort((a,b)=>a.part-b.part);
 const of=u=>slips[Math.floor(slips.length*u)];
 t.diagnostic(slips.length+' feet on the ground, half of them slide less than '+(of(.5).part*100).toFixed(1)+' %, nine of ten less than '+(of(.9).part*100).toFixed(1)+' % of the way');
 assert.ok(slips.length>200);assert.ok(of(.5).part<.05,'half: '+of(.5).part+' '+of(.5).who);assert.ok(of(.9).part<.4,'nine of ten: '+of(.9).part+' '+of(.9).who);
});

test('whoever stands or walks has something to stand on',t=>{
 const {group,at,camera}=show,ray=new Raycaster(),hip=new Vector3(),down=new Vector3(0,-1,0),seen=new Vector3(),lost=[];
 // Jumping, hanging and climbing people are looked at elsewhere, or have a rope.
 const busy=new Set(['leap','cling','clamber','climb','ladder','fish','sit','pump']);
 let n=0;
 for(let p=1.893;p<2.995;p+=.0075){
  at(p);
  const solid=[];
  group.traverseVisible(o=>{
   if(!o.isMesh||o.geometry.attributes.play||o.userData.opticalOnly)return;
   // What moves has moved since the last look.
   if(o.isInstancedMesh)o.boundingSphere=null;if(o.geometry.attributes.position.usage===35048)o.geometry.boundingSphere=null;
   solid.push(o);
  });
  for(const {at:m,mesh,mostly:clip} of people(group,rigs)){
   const size=hypot(m.elements[4],m.elements[5],m.elements[6]);
   if(busy.has(clip)||m.elements[5]<0)continue;
   hip.set(...spot(m));hip.y+=.42*size;seen.copy(hip).project(camera);
   if(seen.z>1||abs(seen.x)>1||hip.distanceTo(camera.position)>320)continue;
   // The bridge of Loomgate is a cloth: only the graphics card knows its shape.
   if(mesh.name==='Weavers'&&clip==='run')continue;
   n++;ray.set(hip,down);ray.far=12;
   const [hit]=ray.intersectObjects(solid,false),gap=hit?hit.distance-.42*size:12;
   // Passengers lean out of a tram that hides their feet, and one tram climbs a wall.
   // The two keepers with the permit jump off their railcar.
   if(gap>1.1&&!(hit?.object.name==='Trams, cogs and lids'&&gap<7)&&!(mesh.name==='Points-keepers'&&clip==='run'&&gap<3))lost.push(mesh.name+' '+clip+' at '+p.toFixed(4)+', '+gap.toFixed(1)+' m over '+(hit?.object.name||'nothing'));
  }
 }
 t.diagnostic(n+' people looked at');
 assert.ok(n>2000);assert.deepEqual(lost,[]);
});

test('the Ferrylights lift their lamps one after the other, and before the rider is there',()=>{
 const {at,find}=show,guard=find('Ferrylights on the quay'),crew=find('Ferrylights on the ferries'),up=mesh=>people(mesh.parent,rigs).filter(one=>one.mesh===mesh).map(({clip,u,blend})=>clip==='raise'?blend>.5&&u<.5?0:u:0);
 at(2.045);assert.deepEqual(up(guard),Array(8).fill(0));
 const when=Array(8).fill(0);
 for(let p=2.045;p<2.08;p+=.0004){at(p);up(guard).forEach((u,i)=>{if(u>.95&&!when[i])when[i]=p})}
 for(let i=1;i<8;i++)assert.ok(when[i]>when[i-1],'the lamps go up in a row');
 // Where each of them stands on the road, and the rider's distance when the lamp is up.
 at(2.06);
 people(guard.parent,rigs).filter(one=>one.mesh===guard).forEach(({at:m},i)=>{
  const [x,,z]=spot(m),q=2+line.reduce((best,p,j)=>{const d=hypot(p.x-x,p.z-z);return d<best[0]?[d,j]:best},[Infinity,0])[1]/line.length;
  assert.ok(when[i]&&when[i]<q-.0035,'lamp '+i+' is up at '+when[i]+', the rider passes at '+q);
 });
 // The crews stand on their own decks, wherever the ferries have got to.
 for(const [p,t] of [[2.06,3],[2.07,11.5],[2.08,27],[2.095,40.2]]){
  at(p,t);
  people(crew.parent,rigs).filter(one=>one.mesh===crew).forEach(({at:m},i)=>{
   const deck=find('Ferry '+(i<3?0:1)),v=deck.worldToLocal(new Vector3(...spot(m)));
   assert.ok(abs(v.y-3.4)<.01&&abs(v.x)<6.5&&abs(v.z)<1.5,'on deck: '+v.toArray());
  });
 }
});

test('the stitcher stands until they pull, falls away from the road and stays down',t=>{
 const {at,find}=show,head=find('Stitcher'),v=new Vector3(),place=beside(struck.q,struck.x);
 const now=p=>{at(p);head.getWorldPosition(v);return {high:v.y,far:hypot(v.x-place.x,v.z-place.z),road:toRoad(v.x,v.z)}};
 const stands=now(2.42);let last=now(2.4328);
 assert.ok(stands.far>30,'its head is nowhere near the place yet');
 // Once it goes it only goes one way: down, and away from the road.
 for(let p=2.4328;p<struck.when;p+=.0005){const next=now(p);assert.ok(next.high<=last.high+.4&&next.road>=last.road-.4,'at '+p.toFixed(4));last=next}
 const lies=now(struck.when+.006);
 assert.ok(lies.high<stands.high-25&&lies.road>stands.road+25,'it lies '+(stands.high-lies.high).toFixed(1)+' m lower');
 assert.ok(lies.far<16,'its head is '+lies.far.toFixed(1)+' m from where Hivecourt jumps');
 for(const p of [2.458,2.466,2.474,2.48])assert.ok(abs(now(p).high-lies.high)<.6,'it stays down at '+p);
 // Nobody who pulled is anywhere near the place.
 at(struck.when+.002);
 for(const {at:m,mesh} of people(show.layer,rigs)){const [x,,z]=spot(m);assert.ok(hypot(x-v.x,z-v.z)>14,mesh.name+' under the head')}
 t.diagnostic('the head goes from '+stands.high.toFixed(1)+' m to '+lies.high.toFixed(1)+' m, '+stands.road.toFixed(0)+' and then '+lies.road.toFixed(0)+' m beside the road');
});

test('the pieces of the world come in without a jump, land once and lie still',t=>{
 const {at,find}=show,sets=cities.map(city=>find('A piece of '+city)),now=()=>sets.flatMap(mesh=>Array.from({length:mesh.count},(_,i)=>{const m=mesh.instanceMatrix.array;return [m[i*16+12],m[i*16+13],m[i*16+14]]}));
 let last=null,most=0,where=0;
 for(let p=2.7485;p<2.8655;p+=.0001){
  at(p,30);const here=now();
  if(last){assert.equal(here.length,last.length);here.forEach((v,i)=>{const d=hypot(v[0]-last[i][0],v[1]-last[i][1],v[2]-last[i][2]);if(d>most){most=d;where=p}})}
  last=here;
 }
 t.diagnostic(last.length+' pieces, the longest way in half a metre of road is '+most.toFixed(2)+' m, at '+where.toFixed(4));
 assert.ok(most<1.4,most+' m at '+where);
 // Once everything has landed nothing moves any more, whatever the clock says.
 at(2.8645,30);const a=now();at(2.8652,47);const b=now();
 assert.ok(a.every((v,i)=>hypot(v[0]-b[i][0],v[1]-b[i][1],v[2]-b[i][2])<.02),'still moving');
 at(2.95,3);const c=now();at(2.994,50);const d=now();
 assert.equal(c.length,19);assert.deepEqual(c,d,'the far land is joined for good');
});

test('behind the gate the lamps come out one after the other, the patrol gives up, and the last lamp is the last',t=>{
 const {at,find,layer}=show,beams=find('Patrol lights'),glow=find('Lamps in many hands');
 const lifted=()=>people(layer,rigs).filter(({mesh,clip,u})=>mesh.name.startsWith('Neighbours')&&clip==='raise'&&u>.6).length;
 const widest=()=>{const {at:size}=glow.geometry.attributes;return Math.max(...Array.from({length:glow.geometry.instanceCount},(_,i)=>size.getW(i)))};
 let before=0;const rows=[];
 for(let p=2.962;p<2.9961;p+=.0006){
  at(p);const n=lifted();
  if(p<lamps[0]-.002)assert.equal(n,0,'somebody was early at '+p);
  assert.ok(n>=before,'a lamp went down again at '+p.toFixed(4)+': '+before+' → '+n);before=n;rows.push(n);
 }
 assert.ok(before>=45,before+' lamps');
 at(2.957);assert.ok(beams.visible&&beams.geometry.instanceCount>=3,'the patrol is searching');
 at(2.9875);assert.ok(!beams.visible,'the patrol has given up');
 at(lamps[1]-.0046);const usual=widest();at(lamps[1]);assert.ok(widest()>usual*2&&lamps[1]<2.996,'the last lamp is larger than all others, and before the line');
 t.diagnostic('lamps in the air: '+rows.filter((_,i)=>i%6===0).join(', ')+' … '+before);
});

test('the other cities are seen far off, all in two draws, and none stands behind itself',()=>{
 const {at,find,camera}=show,root=find('Cities on the horizon'),seen=o=>o.visible&&(!o.parent||seen(o.parent));
 at(2.3);assert.deepEqual([seen(root),cost(root).draws],[true,2]);
 for(const p of [1.95,2.645,2.7,2.97]){at(p);assert.equal(seen(root),false,'gone at '+p)}
 assert.deepEqual([...new Set(places.map(([city])=>city))].sort(),[...cities].sort());
 for(const [city,q,x] of places){const {x:X,z:Z}=beside(q,x),far=toRoad(X,Z);assert.ok(far>200,city+' at '+q+' is '+far.toFixed(0)+' m from the road')}
 // Through the lens of the game, all the way through each of the six.
 const inside={tidewall:[1.955,2.125],loomgate:[2.03,2.235],kettle:[2.19,2.35],hive:[2.325,2.465],paper:[2.42,2.555],under:[2.54,2.625]};
 for(const [city,[from,to]] of Object.entries(inside))for(let p=from;p<=to;p+=.005){
  at(p);
  for(const [name,q,x,y] of places)if(name===city){
   const v=beside(q,x,y+20),far=v.distanceTo(camera.position),{x:X,y:Y,z:Z}=v.project(camera);
   // Past 850 metres the haze has it.
   assert.ok(abs(X)>1||abs(Y)>1||Z>1||far>850,city+' at '+q+' stands behind itself at '+p.toFixed(3)+', '+far.toFixed(0)+' m away');
  }
 }
});

test('round the lake people come down one after the other, and their lamps lie on the water',()=>{
 const {group,at}=show,lake=group.getObjectByName('Round the lake'),folkThere=()=>people(lake,rigs),up=()=>folkThere().filter(({clip,u})=>clip==='raise'&&u>.6).length;
 at(1.8935);assert.ok(folkThere().length>=12);assert.equal(up(),0);
 let last=0;for(let p=1.894;p<1.921;p+=.0015){at(p);const n=up();assert.ok(n>=last,'a lamp went down at '+p);last=n}
 assert.ok(last>=12,last+' lamps round the lake');
 // The tree of time waits for the cut. A tall screen sees far above the lake.
 const tree=group.getObjectByName('Loki’s branching road');
 for(const p of [1.9105,1.9135,1.9205]){at(p);assert.equal(tree.visible,false,'the tree is over the lake at '+p)}
 at(1.9221);assert.equal(tree.visible,true);
 // The lake lies on the way of the second lap, which has a road of its own.
 const clear=roadClearance(course.lap2Road);
 for(const p of [1.891,1.899,1.907,1.916]){at(p);clear(lake,false,o=>o.visible&&!o.geometry?.attributes.play);for(const crowd of crowds(lake))clear(posed(crowd,folk))}
 const first=[1.895,1.904,1.917].map(p=>{at(p);return print(lake)});at(2.4);
 for(const [i,p] of [[2,1.917],[0,1.895],[1,1.904]]){at(p);assert.equal(print(lake),first[i],'again at '+p)}
});
