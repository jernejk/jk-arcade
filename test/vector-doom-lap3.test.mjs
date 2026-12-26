import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {roadClearance} from './vector-clearance.mjs';
import {lap3Views,lap3Shot,lap3Scene,lap3Camera,lap3Drive,lap3Cues,lap3Beat,lap3Finish} from '../vector-tide/doom-lap3.mjs';

test('Branch story uses chronological single-pass chapters, real slowdowns, and distinct cues',()=>{
 const course=createDoomVisit(),views=lap3Views(course);
 assert.equal(views.length,7);
 assert.ok(views.every(({begin,at,lap},i)=>lap===3&&begin>=2&&begin<at&&at<lap3Finish&&(!i||begin>views[i-1].begin)));
 assert.equal(lap3Shot(course,1.4),null);
 assert.equal(lap3Shot(course,2.986),null,'throne crossing uses moving road camera');
 assert.ok(lap3Drive(2.385)<.48,'first pull materially slows the ship');
 assert.ok(lap3Drive(2.68)<.71&&lap3Drive(2.91)<.95,'later pulls also slow the ship');
 assert.ok(lap3Drive(2.46)>1&&lap3Drive(2.98)>1.34,'speed naturally returns');
 assert.ok(Array.from({length:1000},(_,i)=>lap3Drive(2+i/1000)).every(n=>Number.isFinite(n)&&n>0));
 assert.deepEqual([lap3Beat(2.15),lap3Beat(2.40),lap3Beat(2.95)],['split','dominion','throne']);
 assert.deepEqual(lap3Cues(2,lap3Finish),['branch','crust','break','edict','echo','ascend','crown','drawn','grip']);
 assert.deepEqual(lap3Cues(2,lap3Finish,true),['branch','fills','shot','break','edict','echo','ascend','crown','drawn','grip'],'only with spoilers there is a cannon');
});

test('Lap 3 scenery is hidden in both prior laps and leaves the physical road clear',t=>{
 const course=createDoomVisit(),group=new Group(),paint=lap3Scene(forms({course,group}));
 const check=roadClearance(course),poses=[1.22,2,2.05,2.165,2.20,2.229,2.254,2.3,2.396,2.515,2.682,2.727,2.755,2.786,2.809,2.842,2.859,2.868,2.9,2.978,lap3Finish];
 paint(0,1.22);assert.ok(group.children.every(n=>!n.visible));
 let worst=0;
 for(const p of poses){
  paint(0,p);group.updateMatrixWorld(true);worst=Math.max(worst,check(group));
 }
 // The three Earths and the dressed ramparts are most of this. The two
 // incoming Earths became whole, cut worlds the size of the first (+1726).
 assert.ok(worst>0&&worst<15000,'triangles '+worst);
 t.diagnostic(worst+' additional geometry triangles with '+poses.length+' sampled states');
 const king=group.getObjectByName('Throne rising like a sun');
 assert.ok(king&&king.parent.visible);
 paint(0,2.851);const low=king.position.y;
 paint(0,2.938);assert.ok(king.position.y>low+5,'the throne rises while approached');
});

test('landmarks compose at both phone aspects and Doom modifies the moving gaze',()=>{
 const course=createDoomVisit(),group=new Group(),paint=lap3Scene(forms({course,group}));
 const targets=['Emerald branch threshold','Earth split into drifting pieces','Fallen city · empty silhouettes',
  'Doom · sovereign of the branch','Stark Tower · abandoned','Battleworld · assembled horizon','Throne rising like a sun'];
 for(const aspect of [390/844,844/390]){
  const camera=new PerspectiveCamera(60,aspect,1,1100);
  for(const [i,view] of lap3Views(course).entries()){
   paint(1,view.preview);group.updateMatrixWorld(true);landmarkCamera(camera,view,view.t);
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
   const anchor=group.getObjectByName(targets[i]),point=new Vector3();
   point.set(i===5?-58:0,[26,2,25,19,53,55,44][i],i===5?-36:0).applyMatrix4(anchor.matrixWorld).project(camera);
   assert.ok(Math.abs(point.x)<.95&&Math.abs(point.y)<.94&&point.z>0&&point.z<1,view.title+' '+aspect+' '+point.toArray());
  }
  // Compare the chase camera the game uses with and without the pull.
  const pilot={s:2.38*course.length,x:0,speed:34},chase={kind:'horizon',reveals:[]};
  pilotCamera(camera,{...course,travelCamera(){}},pilot,chase);
  const before=camera.quaternion.clone();
  assert.equal(lap3Camera(camera.clone(),course,pilot),true);
  pilotCamera(camera,course,pilot,chase);
  assert.ok(before.angleTo(camera.quaternion)>.05,'the pull turns the lens at '+aspect);
 }
});
