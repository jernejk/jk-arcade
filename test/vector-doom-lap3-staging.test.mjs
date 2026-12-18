import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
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
