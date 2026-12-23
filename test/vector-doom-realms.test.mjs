import assert from 'node:assert/strict';
import test from 'node:test';
import {Raycaster,Vector3} from '../vector-tide/three.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {roadClearance} from './vector-clearance.mjs';
import {clock,cost,crowds,people,posed,print,stage,stance} from './vector-realm-support.mjs';
import {realmSpan} from '../vector-tide/realm-world.mjs';
import {body,cities} from '../vector-tide/realm-folk.mjs';
import {lamps} from '../vector-tide/realm-throne.mjs';
import {away,bodyAt,skyOpen,skySpan,worlds} from '../vector-tide/converge-sky.mjs';
import {lampAt,stretches} from '../vector-tide/converge-ground.mjs';
import {damAt,gateAt,planSpan,slackAt} from '../vector-tide/converge-plans.mjs';
import {signalKeeper} from '../vector-tide/otherwise-sightings.mjs';
import {armies} from '../vector-tide/war-cast.mjs';

const {abs,hypot,max,min}=Math,course=createDoomVisit();
const folk=body('tidewall').rig,rigs=[folk,armies().ferry.rig,signalKeeper().rig];
const show=stage(course);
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
  for(const crowd of crowds(layer))near+=clear(posed(crowd,within));
 }
 // The gate of the refuge, and the last pieces coming in, once more from close by.
 for(const [from,to,name] of [[2.4,2.452,'Three plans'],[2.75,2.848,'The world being put together']])for(let p=from;p<to;p+=.0011){at(p);clear(show.find(name),false,moved)}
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
 for(const i of mixed){at(poses[i],0);assert.equal(print(layer),still[i],'the still at '+poses[i]);if(poses[i]>planSpan[1])assert.ok(crowds(group).length,'nobody in the still at '+poses[i])}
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

test('beside the three worlds there are few people, quiet ones, and nothing is lit for a feast',t=>{
 const {at,find,layer}=show,quiet=new Set(['watch','walk','strain']),counts=[];
 for(let p=realmSpan[0]+.001;p<2.4155;p+=.004){
  at(p);const here=people(layer,rigs).filter(({mesh})=>mesh.name!=='Neighbours');counts.push(here.length);
  assert.ok(here.length<=22,here.length+' people at '+p.toFixed(3));
  layer.traverseVisible(o=>assert.ok(!/balloon|bunting|market|washing/i.test(o.name),o.name+' at '+p.toFixed(3)));
  for(const {mostly,mesh} of here)assert.ok(quiet.has(mostly),mesh.name+' '+mostly+' at '+p.toFixed(3));
 }
 for(const [name,p] of [['saltmere',2.09],['cinderreach',2.205],['verdance',2.33]]){at(p);assert.ok(people(layer,rigs).length>=5,'nobody is left in '+name)}
 // No balloon, no lantern and no window with somebody at home on any of the three grounds.
 for(const name of Object.keys(stretches)){
  let lit=0;find('Ground of '+name).traverse(o=>{if(o.isMesh&&!o.material.isMeshLambertMaterial)lit+=o.geometry.index.count/3});
  assert.ok(lit<=(name==='cinderreach'?40:0),name+' shows '+lit+' faces that shine');
 }
 t.diagnostic('at most '+max(...counts)+' people in one place');
});

test('from the paper towns on there are people in the picture all the way, on a wide and on a tall screen',t=>{
 for(const [name,road] of [['the story',course],['spoilers',createDoomVisit(true)]]){
  const set=road===course?show:stage(road),head=new Vector3();
  for(const aspect of [16/9,390/844]){
   const few=[];let row=0;
   for(let i=0;i<24;i++){
    const p=2.4725+i*(2.9955-2.4725)/23;set.camera.aspect=aspect;set.at(p);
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
 for(let p=2.004;p<2.88;p+=p<planSpan[1]?.002:.006)for(const [q,dt] of [[p,1/60],[p+.00013,0]]){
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
 // The quiet ones of the first half, and everybody behind them.
 for(const [name,half,most,mine] of [['the last to leave',.05,.4,true],['the others',.15,.4,false]]){
  const list=slips.filter(({who})=>who.includes('The last to leave')===mine).sort((a,b)=>a.part-b.part),of=u=>list[Math.floor(list.length*u)];
  t.diagnostic(name+': '+list.length+' feet on the ground, half of them slide less than '+(of(.5).part*100).toFixed(1)+' %, nine of ten less than '+(of(.9).part*100).toFixed(1)+' % of the way');
  assert.ok(list.length>120);assert.ok(of(.5).part<half,'half: '+of(.5).part+' '+of(.5).who);assert.ok(of(.9).part<most,'nine of ten: '+of(.9).part+' '+of(.9).who);
 }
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

test('three worlds come nearer, are largest over their own ground, and leave the sky to the older shot',t=>{
 const {at,find,camera}=show,root=find('Three worlds over the road'),mesh=find('Saltmere, Cinderreach and Verdance'),size=(i,p)=>bodyAt(i,p)[2],v=new Vector3();
 assert.equal(worlds.length,3);at(2.1);assert.equal(cost(root).draws,2,'the bodies and what they lose');
 for(const [from,to] of [[skySpan[0],2.1435],[2.4157,skySpan[1]-.0005]])for(let i=0;i<3;i++){
  let last=0;for(let p=from;p<=to;p+=.001){const now=size(i,p);assert.ok(now>=last-1e-9,worlds[i]+' goes away again at '+p.toFixed(3));last=now}
  assert.ok(last>size(i,from)*1.1,worlds[i]+' comes nearer');
 }
 for(const [i,p] of [[0,2.12],[1,2.225],[2,2.345]])for(let j=0;j<3;j++)assert.ok(i===j||size(i,p)>size(j,p)*1.2,worlds[i]+' is the large one at '+p);
 for(let p=2.1445;p<2.187;p+=.004){at(p);assert.equal(skyOpen(p),false);assert.equal(root.visible,false,'over the older shot at '+p.toFixed(3))}
 for(const p of [2.03,2.4725]){at(p);assert.equal(root.visible,false,'at '+p)}
 // Through the lens of the game: how often the middle of at least one of them is in the picture.
 for(const aspect of [16/9,390/844]){
  camera.aspect=aspect;let seen=0,looks=0;const none=[];
  for(let p=2.04;p<2.472;p+=.004){
   if(!skyOpen(p))continue;
   at(p);looks++;
   const here=mesh.material.uniforms.place.value.some(m=>{v.setFromMatrixPosition(m).project(camera);return abs(v.x)<1&&abs(v.y)<1&&v.z<1});
   if(here)seen++;else none.push(p.toFixed(3));
  }
  t.diagnostic((aspect>1?'wide':'tall')+': a world in '+seen+' of '+looks+' pictures; none at '+none.join(' '));
  assert.ok(seen>looks*.6,seen+' of '+looks);
 }
 camera.aspect=16/9;
});

test('the lighthouse goes out before the rider is there',()=>{
 const {at,find}=show,glow=find('Lamps in many hands'),power=()=>glow.visible?max(0,...Array.from({length:glow.geometry.instanceCount},(_,i)=>glow.geometry.attributes.tint.getW(i))):0;
 at(2.085);assert.ok(power()>1);
 for(let p=2.1105;p<2.4;p+=.004){at(p);assert.ok(power()<.001,'a lamp shines at '+p.toFixed(3))}
 assert.ok(2.1105<2+lampAt[0]);
});

test('three plans fail, one after the other, and none of them is ever finished',t=>{
 const {at,find,layer}=show,leaf=find('The gate itself'),{dam,slack,come}=find('A dam of light, and tugs on a chain').material.uniforms;let most=0;
 for(let p=planSpan[0];p<planSpan[1];p+=.0002)most=max(most,damAt(p));
 assert.ok(most>.8&&most<.95,'the dam gets '+most+' of the way');
 assert.equal(damAt(2.4338),0);assert.ok(gateAt(2.4335)<1&&gateAt(2.4371)===1&&2.4371<2.4415,'the gate is shut before the rider passes');assert.ok(slackAt(2.4544)===0&&slackAt(2.4626)===1);
 // Six people were on their way. When it is shut they stand in front of it.
 const door=new Vector3();at(2.4385);leaf.getWorldPosition(door);
 const near=people(layer,rigs).filter(({mesh})=>mesh.name==='The last to leave').map(({at:m})=>hypot(m.elements[12]-door.x,m.elements[14]-door.z)).filter(far=>far<90);
 t.diagnostic(near.length+' people outside, '+near.map(x=>x.toFixed(0)).join(', ')+' m from the gate');
 assert.ok(near.length>=6&&min(...near)>4);
 // With less motion each of them cuts from one settled moment to the next.
 for(const [name,read,changes] of [['the dam',()=>dam.value,2],['the gate',()=>leaf.scale.y,1],['the chain comes',()=>come.value,1],['the chain hangs',()=>slack.value,1]]){
  let last=null,cuts=0;for(let p=2.4158;p<planSpan[1];p+=.0004){at(p,0);const now=read();if(last!==null&&now!==last)cuts++;last=now}
  assert.equal(cuts,changes,name+' changes '+cuts+' times');
 }
});

test('the pieces of the world come in without a jump, land once and lie still',t=>{
 const {at,find}=show,sets=cities.map(city=>find('A piece of '+city)),all=()=>sets.flatMap(mesh=>Array.from({length:mesh.count},(_,i)=>[...mesh.instanceMatrix.array.subarray(i*16,i*16+16)])),now=()=>all().map(m=>m.slice(12,15));
 let last=null,most=0,where=0;
 for(let p=2.7485;p<2.8655;p+=.0001){
  at(p,30);const here=now();
  if(last){assert.equal(here.length,last.length);here.forEach((v,i)=>{const d=hypot(v[0]-last[i][0],v[1]-last[i][1],v[2]-last[i][2]);if(d>most){most=d;where=p}})}
  last=here;
 }
 t.diagnostic(last.length+' pieces, the longest way in half a metre of road is '+most.toFixed(2)+' m, at '+where.toFixed(4));
 assert.ok(most<1.4,most+' m at '+where);
 // Whatever has landed does not move any more, does not turn and does not rock, also
 // what a crane has set down. At the end that is every piece.
 at(2.8645,30);const home=all();let landed=0;
 for(const p of [2.79,2.8005,2.809,2.815,2.8222,2.83,2.837,2.8645]){
  at(p,30);const a=all();at(p,47);const b=all();landed=0;
  a.forEach((m,i)=>{if(m.every((v,j)=>abs(v-home[i][j])<.02)){landed++;assert.ok(m.every((v,j)=>abs(v-b[i][j])<1e-4),'piece '+i+' still moves at '+p)}});
  t.diagnostic(landed+' of '+a.length+' have landed at '+p);
 }
 assert.equal(landed,home.length);
 at(2.95,3);const c=now();at(2.994,50);const d=now();
 assert.equal(c.length,19);assert.deepEqual(c,d,'the far land is joined for good');
});

test('behind the gate the lamps come out one after the other, the patrol gives up, and the last lamp is the last',t=>{
 const {at,find,layer}=show,beams=find('Patrol lights');
 const lifted=()=>people(layer,rigs).filter(({mesh,clip,u})=>mesh.name.startsWith('Neighbours')&&clip==='raise'&&u>.6).length;
 let before=0;const rows=[];
 for(let p=2.962;p<2.9961;p+=.0006){
  at(p);const n=lifted();
  if(p<lamps[0]-.002)assert.equal(n,0,'somebody was early at '+p);
  assert.ok(n>=before,'a lamp went down again at '+p.toFixed(4)+': '+before+' → '+n);before=n;rows.push(n);
 }
 assert.ok(before>=45,before+' lamps');
 at(2.957);assert.ok(beams.visible&&beams.geometry.instanceCount>=3,'the patrol is searching');
 at(2.9875);assert.ok(!beams.visible,'the patrol has given up');
 t.diagnostic('lamps in the air: '+rows.filter((_,i)=>i%6===0).join(', ')+' … '+before);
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
 for(const p of [1.891,1.899,1.907,1.916]){at(p);clear(lake,false,o=>o.visible&&!o.geometry?.attributes.play);for(const crowd of crowds(lake))clear(posed(crowd))}
 const first=[1.895,1.904,1.917].map(p=>{at(p);return print(lake)});at(2.4);
 for(const [i,p] of [[2,1.917],[0,1.895],[1,1.904]]){at(p);assert.equal(print(lake),first[i],'again at '+p)}
});
