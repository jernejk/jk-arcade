import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4,ShaderLib,Vector3} from '../vector-tide/three.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {forms} from '../vector-tide/moon-forms.mjs';
import {joints} from '../vector-tide/crowd.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {doomMarks as m,ramp} from '../vector-tide/route-doom.mjs';
import {tourSpeed} from '../vector-tide/tour-camera.mjs';
import {wakandaInvasion} from '../vector-tide/doom-wakanda-invasion.mjs';
import {suspendedSlab,thanos} from '../vector-tide/doom-characters.mjs';
import {posed,print} from './vector-realm-support.mjs';

const course=createDoomVisit(),seconds=course.length/tourSpeed;
const group=new Group(),k=forms({group,course}),find=name=>group.getObjectByName(name);
const valley=wakandaInvasion(k),shelf=suspendedSlab(k,k.site(m.slab,0,19,true),m);
const gesture=thanos(k,k.site(m.thanos+.006,-31,7));
const file=find('Wakandan spear file'),spear=find('The captain’s spear');
const smooth=x=>ramp(x,0,1);

// Read the actual soles and shaft ends after the shader's two clips have
// been mixed. Each instance has the same corners in the same order.
function corner(name,axis,limit){
 const {index,attributes:{rig,position}}=file.geometry;
 for(let i=0;i<index.count;i++){
  const j=index.getX(i);
  if(rig.getX(j)===joints.indexOf(name)&&position.getComponent(j,axis)<limit)return i;
 }
 assert.fail('missing '+name);
}
const soles=['footL','footR'].map(name=>corner(name,1,-.069)),butt=corner('itemR',2,-1.15);
function onRidge(p){
 valley(p*seconds,p);
 file.matrixWorld.identity(); // Measure from the deck, before its turn into the valley.
 const vertices=posed(file).geometry.attributes.position;
 return (i,j)=>new Vector3().fromBufferAttribute(vertices,i*file.geometry.index.count+j);
}

test('the last metres up the ridge always have a planted boot, right through the stop',t=>{
 const last=[],lifted=new Set();
 // The deck is a flattened heptagon. Its rear corners cut into the
 // space for the outer files, especially when a boot trails behind.
 const edges=Array.from({length:7},(_,i)=>{
  const a=(i+.5)*Math.PI*2/7;
  return v=>v.x*Math.cos(a)+v.z*Math.sin(a)/.78<=20*Math.cos(Math.PI/7);
 });
 const {index,attributes:{position,rig}}=file.geometry,heels=[];
 for(let j=0;j<index.count;j++){
  const v=index.getX(j);
  if(joints[rig.getX(v)].startsWith('foot')&&position.getZ(v)<-.089)heels.push(j);
 }
 assert.ok(heels.length>=4);
 let slip=0;
 for(let n=0;n<=290;n++){
  const at=onRidge(.551+n*.0001);
  for(let i=0;i<21;i++){
   const feet=soles.map(j=>at(i,j));
   for(const j of heels){
    const heel=at(i,j);
    if(heel.y<.001)assert.ok(edges.every(inside=>inside(heel)),'guard '+i+' stepped off the ledge');
   }
   if(!n)assert.ok(feet.every(v=>v.y<.001));
   assert.ok(feet.every(v=>v.y>-.001)&&feet.some(v=>v.y<.001));
   feet.forEach((v,j)=>{if(v.y>.2)lifted.add(2*i+j)});
   if(n)slip=Math.max(slip,Math.min(...feet.map((v,j)=>v.distanceTo(last[i][j]))));
   last[i]=feet;
  }
 }
 assert.equal(lifted.size,42);
 assert.ok(slip<.001,'planted boot moved '+slip+' m');
 t.diagnostic('21 guards, largest step between planted positions '+(1000*slip).toFixed(3)+' mm');
});

test('three strikes travel from the captain out to both ends of the files at most three times a second',()=>{
 const hits=Array.from({length:22},()=>[]),raised=[];
 for(let n=0;n<=500;n++){
  const p=.579+n*.00002,at=onRidge(p);
  for(let i=0;i<22;i++){
   const h=i?at(i-1,butt).y:spear.parent.position.y+spear.position.y*spear.parent.scale.y;
   assert.ok(h>-.015,'spear '+i+' below the ridge at '+p);
   if(h>.5)raised[i]=true;
   if(raised[i]&&h<.018){hits[i].push(p);raised[i]=false}
  }
 }
 for(const times of hits){
  assert.equal(times.length,3);
  for(let i=1;i<3;i++)assert.ok((times[i]-times[i-1])*seconds>=1/3);
 }
 for(let i=0;i<3;i++){
  assert.ok(hits[0][i]<hits[4][i]&&hits[4][i]<hits[11][i]&&hits[11][i]<hits[18][i]);
  for(const centre of [4,11,18])for(const side of [-1,1])for(let j=0;j<3;j++)
   assert.ok(hits[centre+j*side][i]<hits[centre+(j+1)*side][i]);
 }
});

test('five guards step out of the breach at full size, even after visiting a later gate',()=>{
 const group=new Group(),draw=course.scenery({course,group,random:rand(course.seed)});
 const line=group.getObjectByName('Vanguard through the breach');
 function pose(p,t=p*seconds){
  draw(t,1/60,{s:p*course.length});
  line.updateWorldMatrix(true,false);
  return print(line);
 }
 pose(1.391);
 assert.ok(line.visible&&line.count===5);
 const matrices=()=>Array.from({length:5},(_,i)=>{const at=new Matrix4();line.getMatrixAt(i,at);return at.premultiply(line.matrixWorld)});
 const start=matrices();
 for(const p of [1.393,1.395,1.397,1.399])pose(p);
 const ride=pose(1.4);
 matrices().forEach((at,i)=>{
  assert.equal(at.getMaxScaleOnAxis(),start[i].getMaxScaleOnAxis());
  assert.ok(new Vector3().setFromMatrixPosition(at).distanceTo(new Vector3().setFromMatrixPosition(start[i]))>2);
 });
 pose(1.683);
 assert.equal(pose(1.4),ride);
 assert.equal(pose(1.4,0),pose(1.4,0));
});

test('the breath stops before contact and the stones give a single flare',()=>{
 const titan=find('Thanos · Infinity Gauntlet'),arcs=find('Light between the stones');
 const pose=(dt,t=1)=>gesture(m.snap+dt,m,smooth,t);
 pose(-.023);
 assert.ok(!arcs.visible&&titan.scale.y>1);
 pose(-.012);
 assert.ok(arcs.visible&&arcs.geometry.instanceCount===6);
 const power=()=>arcs.geometry.attributes.to.getW(0),held=power();
 pose(-.002);
 assert.equal(titan.scale.y,1);
 assert.equal(power(),held);
 pose(0,4);
 assert.equal(titan.scale.y,1);
 assert.ok(power()>held&&find('Finger strike').visible);
 pose(.0013);
 assert.equal(arcs.visible,false);
 pose(0,0);
 assert.ok(!arcs.visible&&!find('Finger strike').visible);
 pose(-.015,0);
 assert.ok(!arcs.visible&&titan.scale.y===1);
});

test('a ride, a jump back and two reduced-motion frames agree on each pose',()=>{
 const wanda=find('Wanda before the Snap'),dust=wanda.getObjectByName('Flakes');
 const shader={...ShaderLib.lambert,uniforms:{}};
 find('Loose hair').children[0].material.onBeforeCompile(shader);
 const {swayTime,swayPower,unGone}=shader.uniforms;
 function pose(p,t=p*seconds){
  valley(t,p);shelf(p,smooth,t);gesture(p,m,smooth,t);
  group.updateMatrixWorld(true);
  return [print(group),swayTime.value,swayPower.value,unGone.value,dust.visible];
 }
 for(const p of [.572,.584,.611,.624,.626,.672,.685,.69,.704]){
  for(let i=20;i>0;i--)pose(p-i*.0003);
  const ride=pose(p);
  pose(.74);
  assert.deepEqual(pose(p),ride);
  const still=pose(p,0);
  assert.deepEqual(pose(p,0),still);
  assert.equal(swayPower.value,0);
  assert.equal(dust.visible,false);
  assert.equal(wanda.scale.y,1);
  assert.equal(find('vision').scale.y,1);
 }
});
