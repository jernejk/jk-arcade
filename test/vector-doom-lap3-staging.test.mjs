import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {Race} from '../vector-tide/race.mjs';
import {pilots} from '../vector-tide/ships.mjs';
import {rand} from '../vector-tide/tracks.mjs';

test('Doom claims the recognizable summit, turns to follow the lens and brakes the real pilot',()=>{
 const c=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=c.scenery({course:c,group,camera,random:rand(c.seed)});
 const doAt=(p,x=0)=>{camera.position.copy(c.at((p-.025)*c.length,x,10).p);draw(p*170,1/60,{s:p*c.length});};
 const prior=group.getObjectByName('Thanos waiting at the summit');
 const peak=group.getObjectByName('Tony’s warning · same mountain, occupied by Doom');
 const doom=peak.getObjectByName('Doom · sovereign of the branch'),face=doom.getObjectByName('Face within the green hood');
 assert.equal(doom.position.y,41);
 assert.ok(Math.abs(prior.position.y-doom.position.y)<.2);
 doAt(1.30);assert.equal(peak.visible,false);
 doAt(2.375,0);assert.equal(peak.visible,true);
 const initial=face.rotation.y;
 doAt(2.375,-14);assert.notEqual(face.rotation.y,initial,'the mask actually follows a changing view vector');
 assert.equal(c.heroShot(c,2.382*c.length),null,'travelling camera preserves visual ground speed during the drag');

 const race=new Race(c,pilots,{format:'tour',solo:true});
 race.me.s=2.344*c.length;
 let speedy=0,slowest=Infinity;
 for(let j=0;j<4500&&race.me.s<2.423*c.length;j++){
  race.flyby(race.me,1/60,true);
  const p=race.me.s/c.length;
  if(p<2.358)speedy=Math.max(race.me.speed,speedy);
  if(p>2.373&&p<2.395)slowest=Math.min(race.me.speed,slowest);
 }
 assert.ok(speedy>40);
 assert.ok(slowest>10&&slowest<speedy/3,'the actual pilot loses at least two-thirds of cruise speed');
});

test('Doom holds the pilot through his gaze and releases it just beyond the summit',()=>{
 const c=createDoomVisit(),stops=c.lap3Stops(c);
 const mountain=stops.findIndex(stop=>stop.title==='Doom takes notice');
 const {begin,at}=stops[mountain],tower=stops[mountain+1].begin;
 for(const hz of [30,60]){
  const race=new Race(c,pilots,{format:'tour',solo:true}),pilot=race.me;
  pilot.s=begin*c.length;
  const advance=until=>{
   for(let i=0;i<30*hz&&pilot.s<until*c.length;i++)race.flyby(pilot,1/hz,true);
   assert.ok(pilot.s>=until*c.length);
   return pilot.speed;
  };
  const cruise=advance(2.358);
  assert.ok(advance(2.390)<cruise/3,'hold while Doom looks down');
  assert.ok(advance(at)<cruise*.4,'pass the summit still under the spell');
  for(let frame=0;frame<hz*2;frame++){
   const before=pilot.speed;
   race.flyby(pilot,1/hz,true);
   assert.ok(pilot.speed>=before&&pilot.speed-before<24/hz,'accelerate smoothly');
  }
  assert.ok(pilot.speed>=cruise*.95,'recover 95% of cruise within two seconds of the pass');
  assert.ok(tower*c.length-pilot.s>6*cruise,'leave six seconds of clear road before the tower');
 }
});

test('the ruined city and Stark Tower rise from deep, fixed foundations without scaling',()=>{
 const c=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=c.scenery({course:c,group,camera,random:rand(c.seed)});
 const at=p=>draw(p*170,1/60,{s:p*c.length});
 const city=group.getObjectByName('Fallen city · empty silhouettes');
 const tower=group.getObjectByName('Stark Tower · abandoned');
 for(const [mesh,start,middle,finish] of [[city,2.238,2.274,2.305],[tower,2.414,2.451,2.501]]){
  at(start);const y=mesh.position.y,base=mesh.parent.position.clone();
  assert.ok(mesh.parent.visible&&y<-40);
  at(middle);assert.ok(mesh.position.y>y&&mesh.position.y<0);
  at(finish);assert.ok(Math.abs(mesh.position.y)<1e-7);
  assert.deepEqual(mesh.parent.position,base);
  assert.ok(mesh.scale.equals(new Vector3(1,1,1)));
  at(start);assert.equal(mesh.position.y,y,'a chapter jump rewinds the physical rise deterministically');
 }
});

test('the third lap uses exactly the original fallen heroes and visibly marks real braking territory',()=>{
 const c=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=c.scenery({course:c,group,camera,random:rand(c.seed)});
 const at=p=>draw(p*170,1/60,{s:p*c.length});
 const heroes=group.getObjectByName('Fallen Avengers on the crest');
 const peak=group.getObjectByName('Tony’s warning · same mountain, occupied by Doom');
 const memorial=group.getObjectByName('Tony’s warning');
 const bodies=heroes.children.filter(x=>!x.isMesh);
 at(.308);
 assert.equal(heroes.parent,memorial);
 const old=bodies.map(o=>o.getWorldPosition(new Vector3()).toArray());
 at(2.375);
 assert.equal(heroes.parent,peak);
 assert.ok(bodies.every(o=>o.parent===heroes));
 assert.ok(peak.visible&&heroes.visible);
 const bands=group.children.filter(o=>o.name==='On-track pressure band');
 assert.ok(bands.some(x=>x.visible&&x.userData.jaws.visible),'braking displays its active red jaws while the ship slows');
 at(2.352);
 assert.ok(bands.some(x=>x.visible));
 assert.ok(bands.every(x=>!x.userData.jaws.visible),'anticipation shows cold steel, not an early accelerator glow');
 at(2.43);assert.ok(!bands.some(x=>x.visible));
 at(.308);
 assert.equal(heroes.parent,memorial);
 assert.deepEqual(bodies.map(o=>o.getWorldPosition(new Vector3()).toArray()),old);
 assert.ok(!bands.some(x=>x.visible));
});

test('Doom flies to the assembly without teleporting, and stops outside the new globe',()=>{
 const c=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=c.scenery({course:c,group,camera,random:rand(c.seed)});
 const at=p=>{draw(p*170,1/60,{s:p*c.length});group.updateMatrixWorld(true);};
 const earth=group.getObjectByName('Earth split into drifting pieces');
 at(2.09);const high=earth.position.y;
 at(2.16);assert.ok(earth.position.y<high-100);
 const doom=group.children.filter(x=>x.name==='Doom · sovereign of the branch').at(-1);
 const globe=group.getObjectByName('New globe · two open crust sockets');
 at(2.655);const first=doom.position.clone();
 const pit=globe.parent.position.y;
 let prev=first;
 for(let i=2660;i<=2724;i+=2){
  at(i/1000);
  assert.ok(prev.distanceTo(doom.position)<27,'translation remains bounded through the old teleport cue');
  assert.ok(new Box3().setFromObject(doom).distanceToPoint(globe.getWorldPosition(new Vector3()))>35,
   'actor envelope remains beyond the 30m planet, including while binding');
  prev=doom.position.clone();
 }
 assert.ok(prev.distanceTo(first)>180);
 assert.ok(globe.parent.position.y>pit+92,'the new globe rises in from below');
 assert.ok(doom.visible);
 at(2.655);assert.deepEqual(doom.position.toArray(),first.toArray());
});

test('the existing copper shard and city island carry the sightline across both quiet stretches',()=>{
 const c=createDoomVisit(),group=new Group(),camera=new PerspectiveCamera();
 const draw=c.scenery({course:c,group,camera,random:rand(c.seed)});
 const at=p=>{draw(p*170,1/60,{s:p*c.length});group.updateMatrixWorld(true)};
 const shard=group.getObjectByName('Copper fork · shared Earth crust');
 const island=group.getObjectByName('Assembling horizon island 0');
 const effective=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
 const center=o=>new Box3().setFromObject(o).getCenter(new Vector3());
 const a=()=>center(shard),b=()=>center(island);
 at(2.17);
 assert.ok(effective(shard));
 const earthOrigin=a();
 at(2.232);
 assert.ok(effective(shard));
 const mid=a();
 assert.ok(mid.distanceTo(earthOrigin)>100);
 at(2.305);assert.equal(effective(shard),true);
 at(2.359);assert.equal(effective(shard),false);
 at(2.378);
 assert.equal(effective(shard),false);
 assert.equal(effective(island),false);
 for(const p of [2.775,2.801,2.839]){
  at(p);assert.ok(effective(island));
  assert.ok(b().y>c.at(p*c.length).p.y+15);
 }
 at(2.877);assert.equal(effective(island),false);
 at(2.232);assert.deepEqual(a().toArray(),mid.toArray());
});
