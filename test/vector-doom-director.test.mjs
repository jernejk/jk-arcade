import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {landmarkCamera} from '../vector-tide/tour-camera.mjs';
import {Guide,storyPlace} from '../vector-tide/tour-guide.mjs';
import {rand} from '../vector-tide/tracks.mjs';

const course=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera(60,1,1,1200);
const pilot={s:0,x:0},guide=new Guide({format:'tour',course,me:pilot},true);
const draw=course.scenery({course,group,camera,random:rand(course.seed)});
const find=name=>group.getObjectByName(name);
const world=o=>o.getWorldPosition(new Vector3());
const aspects=[390/844,844/390];

test('place captions follow the ride and seeking without replacing chapters',()=>{
 const titles=guide.route.map(stop=>stop.title);
 for(const [p,label,chapter=label] of [
  [.409,'The airport divide'],[.41,'The Sunwell land','The airport divide'],
  [.437,'The Sunwell land','The airport divide'],[.447,'Wakanda'],
  [2.06,'An unfamiliar branch'],[2.1,'Saltmere','An unfamiliar branch'],
  [2.16,'Earth, in pieces'],[2.2,'Cinderreach','Earth, in pieces'],
  [2.3,'What fell here'],[2.33,'Verdance','What fell here'],
  [2.4,'Doom takes notice'],[2.43,'Three plans','Doom takes notice'],
  [2.537,'A familiar tower'],[2.538,'Lights out','A familiar tower'],
  [2.63,'The lock','A familiar tower'],[2.64,'Battleworld takes shape'],
  [2.565,'Lights out','A familiar tower'],[.39,'The airport divide']
 ]){
  pilot.s=p*course.length;
  const {stop,index}=guide.shot;
  assert.equal(storyPlace(stop,p).title,label);
  assert.equal(stop.title,chapter);
  assert.equal(titles[index],chapter);
 }
 assert.deepEqual(guide.route.map(stop=>stop.title),titles);
});

function frame(p,aspect){
 pilot.s=p*course.length;
 camera.aspect=aspect;
 const shot=guide.shot;
 assert.equal(shot.kind,'landmark','Director must be on the subject at '+p);
 landmarkCamera(camera,shot.stop,shot.t);
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 draw(160*p,1/60,pilot);group.updateMatrixWorld(true);
}
function inFrame(subject,local=[0,0,0],limit=.94){
 const v=subject.localToWorld(new Vector3(...local)).project(camera);
 assert.ok(v.z<1&&v.z>0&&Math.max(Math.abs(v.x),Math.abs(v.y))<limit,
  subject.name+' cropped at '+(pilot.s/course.length)+' on aspect '+camera.aspect+': '+v.toArray());
 return v;
}

test('Director follows the shield strike, then holds the open vault and the seated crystal',()=>{
 const suit=find('Iron Man circles the HYDRA shield'),beam=find('Shield strike');
 const shield=find('HYDRA energy shield fractures'),staff=find('Loki’s scepter · the Mind Stone');
 for(const aspect of aspects){
  frame(.161,aspect);
  inFrame(suit,[0,5,0]);inFrame(beam);
  // The inward end of the ray intersects the curved shield itself.
  const hit=shield.worldToLocal(beam.localToWorld(new Vector3(0,0,-.5)));
  assert.ok(Math.abs(hit.length()-1)<1e-5);
  for(const p of [.171,.173,.175,.176]){
   frame(p,aspect);
   assert.ok(!shield.visible&&staff.visible);
   const crystal=find('Scepter crystal'),top=inFrame(crystal),base=inFrame(staff);
   assert.ok(top.y-base.y>.33);
   const ray=new Raycaster(camera.position,world(crystal).sub(camera.position).normalize());
   const visible=[];
   staff.parent.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
   const first=ray.intersectObjects(visible,false)[0]?.object;
   assert.ok(first?.parent===staff,'open gate cannot cover the crystal');
  }
 }
});

test('three separate landings leave a clear view of both captains before Thanos',()=>{
 const pods=[];
 group.traverse(o=>{if(o.name==='Descending Outrider drop capsule')pods.push(o);});
 for(const aspect of aspects){
  frame(.558,aspect);
  const x=pods.map(o=>inFrame(o,[0,19,0]).x).sort((a,b)=>a-b);
  assert.ok(x[1]-x[0]>.14&&x[2]-x[1]>.14);
  for(const p of [.582,.585,.588]){
   frame(p,aspect);
   const a=inFrame(find('Panther leading the defense'),[0,3.2,0]);
   const b=inFrame(find('Dora Milaje with spear'),[0,3.2,0]);
   assert.ok(b.x-a.x>.09);
  }
 }
});

test('Hulk borrows the later snap rig, eclipsed daylight gives way to impacts, and seeks restore both roles',()=>{
 const hulk=find('Hulk holds the line'),hand=find('Tony’s six Stones'),stones=find('Six Stones between the armours');
 const origin=[hulk.parent,hand.parent,stones.parent];
 const pads=['Tony middle contact','Tony thumb contact'].map(find);
 const compound=find('The compound'),sun=find('Daylight returns'),ship=find('A shadow across the compound');
 for(const aspect of aspects){
  frame(1.234,aspect);
  assert.ok(hulk.parent===compound&&hand.parent===hulk.userData.limbs[1].grip);
  assert.ok(stones.parent===hand);
  assert.ok(world(pads[0]).distanceTo(world(pads[1]))<1e-5);
  for(const p of [1.223,1.229,1.232,1.234,1.236,1.238]){
   frame(p,aspect);inFrame(hulk,[0,6.25,.9]);inFrame(hand);inFrame(pads[0]);
   const gems=stones.children[0],positions=gems.geometry.attributes.position;
   for(let i=0;i<6;i++){
    const point=new Vector3().fromBufferAttribute(positions,i*12+2);
    inFrame(gems,point.toArray());
    const ray=new Raycaster(camera.position,gems.localToWorld(point).sub(camera.position).normalize());
    assert.ok(ray.intersectObject(hand)[0]?.object===gems);
   }
  }
  frame(1.244,aspect);
  assert.ok(sun.visible&&find('Birds over the compound').visible);
  const eclipse=()=>new Raycaster(camera.position,world(sun).sub(camera.position).normalize()).intersectObject(ship);
  assert.equal(eclipse().length,0);inFrame(sun);
  frame(1.253,aspect);inFrame(ship);assert.ok(eclipse().length>0);
  assert.ok(find('Descending salvo 0').visible);
  frame(1.258,aspect);
  assert.ok(find('Compound strike 0').visible&&!find('Quiet extraction sled').parent.visible);
  frame(1.648,aspect);
  assert.ok(world(find('Hulk knuckle')).distanceTo(world(find('Thanos guard contact')))<.05);
  frame(1.847,aspect);
  const end=world(stones);
  assert.ok(!compound.visible&&world(hand).distanceTo(end)<1e-5);
  frame(1.234,aspect);frame(1.847,aspect);
  for(const [i,node] of [hulk,hand,stones].entries())assert.ok(node.parent===origin[i]);
  assert.ok(world(stones).distanceTo(end)<1e-5,'repeatable Tony close-up after seeking');
 }
});
