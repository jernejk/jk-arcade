import test from 'node:test';
import assert from 'node:assert/strict';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {pilotCamera} from '../vector-tide/tour-camera.mjs';
import {PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';

test('Lap 3 portrait gaze and lens move continuously inside the Doom and Battleworld travel shots',()=>{
 const course=createDoomVisit(),pilot={s:0,x:0};
 const guide=new Guide({format:'tour',course,me:pilot},true);
 const cam=new PerspectiveCamera(70,390/650,1,1100);
 // 0.30m samples represent ordinary render increments during the strong
 // slowdowns. Sample only the moving takes, not editorial cuts.
 const cases=[
  ['Doom pulls at right steering',2.41401,2.436,8,.36,.075],
  ['Battleworld from the centre',2.635,2.6869,0,.23,.075],
  ['Battleworld at right steering',2.635,2.6869,10,.25,.075],
 ];
 for(const [label,start,end,x,maxAngle,maxFov] of cases){
  let prev=null,angle=0,fov=0;
  pilot.x=x;
  for(let s=course.length*start;s<course.length*end;s+=.30){
   pilot.s=s;
   const shot=guide.shot;
   assert.equal(shot.kind,'horizon',label);
   pilotCamera(cam,course,pilot,shot);
   if(prev){
    angle=Math.max(angle,cam.quaternion.angleTo(prev.q)*180/Math.PI);
    fov=Math.max(fov,Math.abs(cam.fov-prev.fov));
   }
   prev={q:cam.quaternion.clone(),fov:cam.fov};
  }
  assert.ok(angle>.035&&angle<maxAngle,label+' max turn: '+angle+'°');
  assert.ok(fov>.008&&fov<maxFov,label+' max lens change: '+fov+'°');
 }
});

test('the final moving frame reveals a whole distant Battleworld without losing the road',()=>{
 const course=createDoomVisit(),pilot={s:0,x:0};
 const guide=new Guide({format:'tour',course,me:pilot},true),site=course.point(.977);
 const centre=new Vector3(45,179,-228).applyQuaternion(site.q).add(site.p);
 // Sample the geometric sphere, not just its centre: a centred globe can
 // still lose a limb in narrow portrait or after steering towards the rail.
 const sphere=[];
 for(let i=0;i<=16;i++)for(let j=0;j<36;j++){
  const lat=Math.PI*(i/16-.5),lon=2*Math.PI*j/36;
  sphere.push(new Vector3(66*Math.cos(lat)*Math.sin(lon),66*Math.sin(lat),
   66*Math.cos(lat)*Math.cos(lon)).add(centre));
 }
 for(const aspect of [390/844,844/390])for(const lane of [-8,0,8]){
  const cam=new PerspectiveCamera(70,aspect,1,1100);pilot.x=lane;
  let previous=null;
  for(let s=2.981*course.length;s<2.996*course.length;s+=.55){
   pilot.s=s;pilotCamera(cam,course,pilot,guide.shot);
   if(previous)assert.ok(cam.quaternion.angleTo(previous)<Math.PI/180,
    'smooth gaze under steering: '+s/course.length+' '+aspect+' '+lane);
   previous=cam.quaternion.clone();
  }
  for(const p of [2.993,2.9945,2.996]){
   pilot.s=p*course.length;pilotCamera(cam,course,pilot,guide.shot);
   cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   for(const point of sphere){
    const q=point.clone().project(cam);
    assert.ok(Math.abs(q.x)<1&&Math.abs(q.y)<.92&&q.z>0&&q.z<1,
     'complete planet at '+p+' '+aspect+' '+lane+' '+q.toArray());
   }
   for(const [ahead,x,h] of [[0,lane,1.35],[28,0,1]]){
    const q=course.at(pilot.s+ahead,x,h).p.project(cam);
    assert.ok(Math.abs(q.x)<.94&&Math.abs(q.y)<.92&&q.z>0&&q.z<1,
     'ship and road at '+p+' '+aspect+' '+lane+' '+q.toArray());
   }
  }
 }
});
