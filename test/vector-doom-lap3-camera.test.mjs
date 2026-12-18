import test from 'node:test';
import assert from 'node:assert/strict';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {pilotCamera} from '../vector-tide/tour-camera.mjs';
import {PerspectiveCamera} from '../vector-tide/three.mjs';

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
