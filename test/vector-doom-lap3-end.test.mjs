import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,PerspectiveCamera,PointLight,Raycaster,Scene,Vector3} from '../vector-tide/three.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {landmarkCamera} from '../vector-tide/tour-camera.mjs';
import {TARGETS} from './devices.mjs';
import {drive} from '../vector-tide/doom-drive.mjs';
import {lap3Scene,lap3Drive,lap3Finish,lap3Crown,lap3EndLength,lap3EndReach,lap3EndTime,lap3Glide,lap3Escape,lap3CraftGone,
 lap3EndCuts,lap3Charge,lap3Crack,lap3Clash} from '../vector-tide/doom-lap3.mjs';

const tall=390/844,wide=844/390;
function stage(spoilers=false){
 const course=createDoomVisit(spoilers),group=new Group(),camera=new PerspectiveCamera(60,tall,1,2600);
 const light=new PointLight(),scene=new Scene();scene.add(group,light);
 const paint=lap3Scene(forms({course,group}),{course,camera,scene,spoilers});
 const pilot={s:0,x:0,ride:{gap:0}};
 // The camera the ride uses, then the scenery for the same moment.
 function at(p,{aspect=tall,motion=true,lane=0}={}){
  pilot.s=p*course.length;pilot.x=lane;camera.aspect=aspect;
  course.travelCamera(camera,course,pilot,motion?course.scenicReveals:null);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  light.intensity=0;paint(motion?1:0,p);scene.updateMatrixWorld(true);
 }
 // The Director's take of a landmark, as the tour guide plays it.
 function film(p,{aspect=tall,motion=true}={}){
  const hero=course.heroShot(course,p*course.length,motion);
  camera.aspect=aspect;
  landmarkCamera(camera,hero,motion?hero.t:.4+.2*hero.t);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  light.intensity=0;paint(motion?1:0,p);scene.updateMatrixWorld(true);
  return hero;
 }
 return {course,group,camera,light,at,film,find:name=>group.getObjectByName(name)};
}
const seen=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const crownAndAfter=e=>lap3Crown+lap3EndReach(e);

// Drive from before the crown to the end on a fixed clock, as the race does.
function ride(dt,throttle=0){
 const L=createDoomVisit().length,a={s:2.95*L,x:0,helm:{steer:0,throttle}},trail=[];
 let t=0,crown=null;
 while(a.s<lap3Finish*L){
  const {speed}=drive(a,dt,L,lap3Drive,lap3Glide),before=a.s;
  a.s+=speed*dt;t+=dt;trail.push(a.s);
  assert.ok(a.s>before,'the ride stands still or goes back at '+(before/L).toFixed(5));
  if(crown===null&&a.s>=lap3Crown*L)crown=t-(a.s-lap3Crown*L)/speed;
 }
 return {length:t-crown,trail};
}

test('the end runs 12.8 s from the crown to the page at any frame rate, throttle or not, and only forward',()=>{
 assert.equal(lap3Crown,2.973);assert.equal(lap3Finish,2.996);assert.equal(lap3EndLength,12.8);
 assert.ok(Math.abs(lap3EndReach(12.8)-(lap3Finish-lap3Crown))<1e-9);
 for(const dt of [1/24,1/30,1/60,1/120,1/144])for(const throttle of [-1,0,1]){
  const {length}=ride(dt,throttle);
  assert.ok(Math.abs(length-12.8)<.1,'crown to page '+length.toFixed(3)+' s at '+Math.round(1/dt)+' fps, throttle '+throttle);
 }
 // The clock of the end only grows.
 let last=-1;
 for(let p=lap3Crown;p<=lap3Finish;p+=.00005){const e=lap3EndTime(p);assert.ok(e>last);last=e}
 assert.ok(Math.abs(lap3EndTime(crownAndAfter(7.3))-7.3)<1e-6);
});

test('nothing before the crown changes: the speed is passed through untouched',()=>{
 const L=createDoomVisit().length;
 for(let p=2.9;p<lap3Crown-.0006;p+=.0007)for(const throttle of [-1,0,1]){
  const a={s:p*L,x:0,helm:{steer:0,throttle}},b={s:p*L,x:0,helm:{steer:0,throttle}};
  assert.equal(drive(a,1/60,L,lap3Drive,lap3Glide).speed,drive(b,1/60,L,lap3Drive).speed,'at '+p.toFixed(4));
 }
 assert.equal(lap3Glide(2.97,44,1/60,L),44);
 assert.equal(lap3EndTime(2.97),0);assert.equal(lap3Escape(2.97),0);
});

test('the craft keeps going: its lead over the camera only grows and it is gone before the climb',()=>{
 let last=0;
 for(let e=.05;e<=12.8;e+=.05){
  const ahead=lap3Escape(crownAndAfter(e));
  assert.ok(ahead>last,'lead shrinks at E '+e.toFixed(2));last=ahead;
 }
 assert.ok(lap3Escape(crownAndAfter(3.2))>90,'far down the vault when the climb starts');
 assert.equal(lap3CraftGone(crownAndAfter(3)),false);assert.equal(lap3CraftGone(crownAndAfter(3.7)),true);
});

test('both versions end on his mask, half the width of an upright phone, after the climb and the push',()=>{
 for(const spoilers of [false,true]){
  const {at,camera,find,light,group}=stage(spoilers);
  const face=find(spoilers?'Throne occupant · ivory hood':'Throne occupant · green hood');
  const width=()=>{
   const l=face.localToWorld(new Vector3(-4.1,1,4.2)).project(camera),r=face.localToWorld(new Vector3(4.1,1,4.2)).project(camera);
   return Math.abs(r.x-l.x)/2;
  };
  at(crownAndAfter(12.7));
  const eyes=face.localToWorld(new Vector3(0,2.4,4.6)).project(camera);
  assert.ok(Math.abs(eyes.x)<.5&&Math.abs(eyes.y)<.6&&eyes.z<1,'eyes in the picture '+eyes.toArray());
  assert.ok(width()>.38&&width()<.66,'mask across '+width().toFixed(2)+' of the width');
  at(crownAndAfter(5));assert.ok(width()<.3,'the push comes after the climb');
  // Cold green on iron alone, or red with his court behind him.
  at(crownAndAfter(9));
  const tone=light.color;
  if(spoilers)assert.ok(tone.r>tone.g,'red light');else assert.ok(tone.g>tone.r,'green light');
  const glows=[];group.traverse(o=>{if(o.name==='Green light in the eyes'&&seen(o))glows.push(o)});
  assert.equal(glows.length,spoilers?2:1,'eyes in the dark');
 }
});

test('the camera never passes through scenery between the vault and the mask',()=>{
 for(const spoilers of [false,true])for(const aspect of [tall,wide]){
  const {at,camera,group}=stage(spoilers),from=new Vector3(),ray=new Raycaster();
  at(crownAndAfter(0),{aspect});from.copy(camera.position);
  for(let e=.04;e<=12.8;e+=.04){
   at(crownAndAfter(e),{aspect});
   const step=camera.position.clone().sub(from),far=step.length();
   if(far>1e-6){
    const solid=[];group.traverseVisible(o=>{if(o.isMesh&&!o.userData.opticalOnly&&!o.material.transparent)solid.push(o)});
    ray.set(from,step.divideScalar(far));ray.far=far;
    const [hit]=ray.intersectObjects(solid,false);
    assert.equal(hit,undefined,'through '+hit?.object.name+' at E '+e.toFixed(2)+(spoilers?' with spoilers':'')+' '+aspect.toFixed(2));
   }
   from.copy(camera.position);
  }
 }
});

test('with motion the end is one move: no cut or pop between pictures at 60 fps',t=>{
 for(const spoilers of [false,true]){
  const {at,camera}=stage(spoilers),q=camera.quaternion.clone(),from=new Vector3();
  let turn=0,step=0;
  at(crownAndAfter(0));q.copy(camera.quaternion);from.copy(camera.position);
  for(let e=1/60;e<=12.8;e+=1/60){
   at(crownAndAfter(e));
   turn=Math.max(turn,camera.quaternion.angleTo(q)*180/Math.PI);step=Math.max(step,camera.position.distanceTo(from));
   q.copy(camera.quaternion);from.copy(camera.position);
  }
  t.diagnostic((spoilers?'spoilers':'plain')+': largest turn '+turn.toFixed(2)+'°, largest step '+step.toFixed(2)+' m per picture');
  assert.ok(turn<1.2,'turn '+turn);assert.ok(step<1.5,'step '+step);
 }
});

test('reduced motion: three settled pictures, cut at E 3.2 and 6.6, wherever the craft steers',()=>{
 assert.deepEqual(lap3EndCuts,[3.2,6.6]);
 for(const spoilers of [false,true]){
  const {at,camera}=stage(spoilers);
  const pose=(e,lane=0)=>{at(crownAndAfter(e),{motion:false,lane});return [camera.position.clone(),camera.quaternion.clone()]};
  const same=([a,q],[b,r])=>a.distanceTo(b)<1e-6&&q.angleTo(r)<1e-6;
  // Full lock either way, and straight on: the lens does not follow the craft once it is held.
  for(const [a,b] of [[0,3.1],[.2,1.19],[3.3,6.5],[6.7,12.7]])for(const lane of [-11,0,11])for(const other of [-11,0,11])
   assert.ok(same(pose(a,lane),pose(b,other)),`still between E ${a} in lane ${lane} and E ${b} in lane ${other}${spoilers?' with spoilers':''}`);
  assert.ok(pose(3.1)[0].distanceTo(pose(3.3)[0])>20&&pose(6.5)[0].distanceTo(pose(6.7)[0])>20,'cuts');
 }
});

test('the same place drawn twice, straight after a jump, is the same picture through the whole third lap',()=>{
 for(const spoilers of [false,true]){
  const {at,camera,group}=stage(spoilers);
  const sky=group.parent.getObjectByName('Break in the cloud');
  const picture=()=>{
   const out=[...camera.matrixWorld.elements,sky.visible,sky.material.uniforms.level.value,...sky.position.toArray(),...sky.material.uniforms.size.value.toArray()];
   group.traverseVisible(o=>{if(o.userData.dynamic)out.push(o.name,...o.matrixWorld.elements)});
   return out.map(x=>typeof x==='number'?+x.toFixed(3):x);
  };
  const places=[];
  for(let p=2;p<lap3Crown;p+=.0015)places.push(p);
  for(let e=0;e<=12.8;e+=.2)places.push(crownAndAfter(e));
  for(const p of places){
   at(p<2.5?2.865:2.05);at(p);const first=picture();
   at(p);assert.deepEqual(picture(),first,'drawn twice at '+p.toFixed(5)+(spoilers?' with spoilers':''));
  }
 }
});

test('the page comes after the last picture and not before',()=>{
 const course=createDoomVisit();
 assert.equal(course.storyFinish,lap3Finish);
 assert.ok(lap3EndTime(lap3Finish-1e-5)<12.8&&lap3EndTime(lap3Finish)>=12.8-1e-9);
 const main=readFileSync(new URL('../vector-tide/main.mjs',import.meta.url),'utf8');
 assert.match(main,/<h2>Beneath the throne<\/h2><p>The craft got away\. You did not\.<\/p>/);
 assert.match(main,/storyagain[\s\S]*atlas[\s\S]*storyexit/);
});

test('three near-equal Earths, all in an upright picture, drift together until the first one gives way',()=>{
 for(const spoilers of [false,true]){
  const {film,camera,find}=stage(spoilers);
  const worlds=['Earth split into drifting pieces','Incursion Earth 2','Incursion Earth 3'].map(find),v=new Vector3(),s=new Vector3();
  let gap=Infinity;
  for(let p=2.098;p<lap3Crack;p+=.002){
   film(p);
   const sizes=worlds.map(o=>{
    assert.ok(seen(o),o.name+' at '+p.toFixed(3));
    o.getWorldPosition(v);const r=39*o.getWorldScale(s).x/v.distanceTo(camera.position);v.project(camera);
    const half=Math.tan(camera.fov*Math.PI/360);
    assert.ok(Math.abs(v.x)+r/half/camera.aspect<1.02&&Math.abs(v.y)+r/half<1&&v.z<1,o.name+' in the picture at '+p.toFixed(3));
    return r;
   });
   assert.ok(Math.max(...sizes)<Math.min(...sizes)*1.3,'near-equal at '+p.toFixed(3));
   // Measured in Earth sizes, since all three still grow out of the haze until 2.116.
   const now=worlds[1].position.distanceTo(worlds[2].position)/worlds[1].scale.x;
   assert.ok(now<gap,'drifting together at '+p.toFixed(3));gap=now;
  }
 }
});

test('all three Earths are whole in the Director’s picture, with air round them, on every target phone until T1 and at T2',t=>{
 // Every corner of every textured face, as the lens projects it. Afterwards pieces may leave.
 const air=.95,v=new Vector3();
 for(const spoilers of [false,true]){
  const {film,camera,find}=stage(spoilers);
  const worlds=['Earth split into drifting pieces','Incursion Earth 2','Incursion Earth 3'].map(find);
  for(const {name,width,height} of TARGETS)for(const motion of [true,false]){
   let worst=0,where='';
   for(let j=0;;j++){
    const p=Math.min(2.098+j*.0005,lap3Clash);
    film(p,{aspect:width/height,motion});
    worlds.forEach((world,i)=>{
     // With spoilers the old Earth bursts at T1.
     if(!i&&spoilers&&p>=lap3Crack)return;
     world.traverseVisible(o=>{
      if(!o.material?.map)return;
      const a=o.geometry.attributes.position;
      for(let k=0;k<a.count;k++){
       v.fromBufferAttribute(a,k).applyMatrix4(o.matrixWorld).project(camera);
       const out=Math.max(Math.abs(v.x),Math.abs(v.y));
       if(out>worst){worst=out;where=`${world.name} at ${p.toFixed(4)} (${v.x.toFixed(3)}, ${v.y.toFixed(3)})`}
      }
     });
    });
    if(p===lap3Clash)break;
   }
   assert.ok(worst<=air,`${name}${motion?'':' with reduced motion'}${spoilers?' with spoilers':''}: ${where}`);
   if(name==='pro-app'||name==='pro-landscape')t.diagnostic(`${name}${motion?'':', reduced motion'}${spoilers?', spoilers':''}: furthest corner at ${worst.toFixed(3)}`);
  }
 }
});

test('T1 and T2 land on the frame: the first Earth gives way at 2.1430, the rest touch at 2.1640',()=>{
 const frame=1/60*(lap3Clash-lap3Crack)/2.7; // one picture at 60 fps, in laps
 assert.equal(lap3Crack,2.143);assert.equal(lap3Clash,2.164);assert.equal(lap3Charge,2.112);
 for(const spoilers of [false,true]){
  const {at,find}=stage(spoilers);
  const plates=[0,1,2].map(j=>find('Earth fragment '+j)),b=find('Incursion Earth 2'),c=find('Incursion Earth 3');
  const spread=()=>Math.max(...plates.map(o=>o.position.length()));
  at(lap3Crack-frame*.5);assert.equal(spread(),0,'whole just before T1');
  at(lap3Crack+frame);assert.ok(spread()>.05,'gives way in the first picture after T1');
  const apart=()=>b.position.distanceTo(c.position)/b.scale.x;
  at(lap3Clash-frame*.5);assert.ok(apart()>78,'not yet touching '+apart());
  at(lap3Clash);assert.ok(Math.abs(apart()-78)<.05,'touching at T2 '+apart());
  at(lap3Clash+.02);
  assert.ok([b,c].every(o=>o.children.some(w=>w.position.length()>10)),'torn apart after T2');
 }
});

test('which Earth is lost: with spoilers the old one bursts at T1 and its fire goes out; without, all three meet',()=>{
 for(const spoilers of [false,true]){
  const {at,find,group}=stage(spoilers);
  const plates=[0,1,2].map(j=>find('Earth fragment '+j));
  const gun=find('Tollmaw · siege cannon of the branch'),beam=find('Tollmaw · beam');
  assert.equal(!!gun,spoilers);assert.equal(!!beam,spoilers);
  at(2.162);
  if(spoilers){
   assert.equal(plates.filter(seen).length,2,'one plate of the old Earth blown away, a hole remains');
   assert.ok(plates[0].children[1].material.color.r<.2,'the fire inside has gone out');
  }else assert.equal(plates.filter(seen).length,3);
  if(spoilers){
   // Five steps of charge from 2.112, then the shot that lands at T1.
   at(lap3Charge-.001);assert.equal(seen(beam),false);
   at(lap3Crack-.0002);assert.ok(seen(beam)&&beam.scale.y>0,'in flight');
   at(lap3Crack+.0001);assert.ok(seen(beam),'it has arrived');
   at(lap3Crack+.01);assert.equal(seen(beam),false);
  }
  // Reduced motion: settled, the same picture throughout each state.
  const still=p=>{at(p,{motion:false});return plates.filter(seen).map(o=>o.position.clone()).concat(find('Incursion Earth 3').position.clone())};
  const same=(x,y)=>x.every((v,i)=>v.distanceTo(y[i])<1e-6);
  assert.ok(same(still(2.150),still(2.160)),'settled between T1 and T2');
  assert.ok(!same(still(2.142),still(2.144))&&!same(still(2.163),still(2.165)),'cuts at T1 and T2');
  let rocks=0;find('Earth crust, shells and rocks').traverse(o=>{if(o.isMesh)rocks++});assert.equal(rocks,2,'all crust and rocks in two draws');
 }
});

test('reduced motion: the take holds three settled pictures of the Earths, cut at T1 and T2',()=>{
 for(const spoilers of [false,true]){
  const {at,find,group}=stage(spoilers);
  const old=find('Earth split into drifting pieces'),b=find('Incursion Earth 2'),c=find('Incursion Earth 3');
  const plates=[0,1,2].map(j=>find('Earth fragment '+j));
  // Where every part of the three is, as the picture shows it.
  const picture=p=>{
   at(p,{motion:false});
   const out=[];
   for(const root of [old,find('Three Earths · the stage')])root.traverse(o=>{if(o.name.startsWith('Earth')||o.name.startsWith('Incursion'))out.push(o.name,seen(o),...o.matrixWorld.elements.map(x=>+x.toFixed(4)))});
   return out;
  };
  const apart=()=>b.position.distanceTo(c.position)/b.scale.x;
  for(const [from,to,name] of [[2.098,lap3Crack,'three whole'],[lap3Crack,lap3Clash,'one broken, the two others close'],[lap3Clash,2.1839,'the two touching, broken open']]){
   const first=picture(from);
   for(let p=from;p<to;p+=.0005)assert.deepEqual(picture(p),first,`${name}: the same picture at ${p.toFixed(4)}${spoilers?' with spoilers':''}`);
   assert.deepEqual(picture(to-1e-6),first,`${name}: until the cut${spoilers?' with spoilers':''}`);
  }
  // What each picture shows.
  at(2.1,{motion:false});const far=apart();
  assert.ok(plates.every(o=>seen(o)&&o.position.length()===0)&&b.children.every(w=>w.position.length()===0),'three whole');
  at(2.15,{motion:false});
  assert.ok(spoilers?plates.filter(seen).length===2:plates.some(o=>o.position.length()>.05),'one broken');
  assert.ok(apart()<far&&apart()>78,'the other two closer, not yet touching: '+apart().toFixed(2));
  at(2.17,{motion:false});
  assert.ok(Math.abs(apart()-78)<.05,'touching at T2 and after: '+apart().toFixed(2));
  assert.ok([b,c].every(o=>o.children.some(w=>w.position.length()>2)),'broken open');
 }
});

test('the three Earths stay inside their budget',t=>{
 for(const spoilers of [false,true]){
  const {at,find}=stage(spoilers),roots=[find('Earth split into drifting pieces'),find('Three Earths · the stage')];
  let most=0,tris=0;
  for(let p=2.09;p<2.19;p+=.001){
   at(p);let draws=0,n=0;
   for(const root of roots)root.traverseVisible(o=>{if(o.isMesh){draws++;n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3}});
   most=Math.max(most,draws);tris=Math.max(tris,n);
  }
  t.diagnostic((spoilers?'spoilers: ':'plain: ')+most+' draws, '+tris+' triangles');
  // The old Earth with its two low incursions drew 18 times.
  assert.ok(most<=18+8,'draws '+most);assert.ok(tris<6000,'triangles '+tris);
 }
});
