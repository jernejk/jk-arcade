import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,Line3,Matrix4,PerspectiveCamera,Triangle,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {pilotCamera} from '../vector-tide/tour-camera.mjs';
import {reach} from '../vector-tide/jets.mjs';
import {roadClearance} from './vector-clearance.mjs';

const course=createDoomVisit();

test('the retrieval gates swing clear of both the flying load and the playable deck',()=>{
 const group=new Group(),update=course.scenery({course,group,random:rand(course.seed)});
 const pose=p=>{update(160*p,1/60,{s:p*course.length});group.updateMatrixWorld(true)};
 const find=name=>group.getObjectByName(name);
 const clear=roadClearance(course.lap2Road),sled=find('Quiet extraction sled');
 const dial=find('Rewinding transfer hand');
 pose(1.042);const early=dial.rotation.z;
 pose(1.094);assert.ok(early<-2&&dial.rotation.z===0);
 for(const side of [-1,1]){
  const latch=find('Cradle latch '+side);
  pose(1.09);assert.ok(Math.abs(latch.rotation.z)>.57);
  pose(1.102);assert.ok(Math.abs(latch.rotation.z)<.04);
 }
 // Transform the moving hinges into the moving bed frame. A world AABB
 // at the steepest bank would report a contact well out in open air.
 const load=new Box3(new Vector3(-6.36,-.15,-7.2),new Vector3(6.36,7.63,5.35));
 const triangle=new Triangle(),inv=new Matrix4(),local=new Matrix4();
 for(const [at,start,end] of [[1.152,1.119,1.137],[1.207,1.169,1.19]]){
  const gate=find('Sled clearance · '+at);
  for(let i=-5;i<=230;i++){
   const p=start+i*.0002;
   pose(p);clear(gate);
   inv.copy(sled.matrixWorld).invert();
   gate.traverse(mesh=>{
    if(!mesh.isMesh)return;
    local.multiplyMatrices(inv,mesh.matrixWorld);
    const {index,attributes:{position}}=mesh.geometry;
    const sample=(v,i)=>v.fromBufferAttribute(position,index.getX(i)).applyMatrix4(local);
    for(let j=0;j<index.count;j+=3){
     sample(triangle.a,j);sample(triangle.b,j+1);sample(triangle.c,j+2);
     assert.ok(!load.intersectsTriangle(triangle),'load meets gate at '+p);
    }
   });
  }
  pose(end);
  for(const arm of gate.children){
   assert.ok(Math.abs(arm.rotation.z)>1.4);
   const joint=arm.getWorldPosition(new Vector3());
   assert.ok(joint.distanceTo(gate.localToWorld(new Vector3(Math.sign(arm.position.x)*24,19,4.5)))<1e-5);
  }
  pose(start);
  assert.ok(gate.children.every(o=>Math.abs(o.rotation.z)<1e-6),'jumping back resets both arms');
 }
});

test('both travel laps retain the pilot and approaching turn at full steering lock',()=>{
 const pilot={s:0,x:0},guide=new Guide({format:'tour',course,me:pilot},true);
 for(const aspect of [390/844,844/390])for(const x of [-10,0,10]){
  const cam=new PerspectiveCamera(60,aspect,1,1100);
  let last;
  // From the crown (2.973) the craft escapes and the end leaves the road;
  // vector-doom-lap3-end covers it.
  for(let j=10000;j<29730;j+=4){
   const p=j/10000;
   pilot.s=p*course.length;pilot.x=x;
   const shot=guide.shot;
   if(shot.kind!=='horizon'){last=null;continue}
   pilotCamera(cam,course,pilot,shot);
   if(last)assert.ok(cam.quaternion.angleTo(last)<.075,'travel camera discontinuity at '+p);
   last=cam.quaternion.clone();
   cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   for(const [ahead,lane,height,limit] of [[0,x,1.35,.90],[28,0,1,.98]]){
    const q=course.at(pilot.s+ahead,lane,height).p.project(cam);
    assert.ok(Math.abs(q.x)<limit&&Math.abs(q.y)<limit&&Math.abs(q.z)<1,
     (ahead?'bend':'pilot')+' at '+p+' lane '+x+' aspect '+aspect);
   }
  }
 }
});

test('each heist stop releases one stone into the moving case, with Space last at Camp Lehigh',()=>{
 const group=new Group(),update=course.scenery({course,group,random:rand(course.seed)});
 const pilot={s:0,x:0},guide=new Guide({format:'tour',course,me:pilot},true);
 const camera=new PerspectiveCamera(60,1,1,1100);
 const find=name=>group.getObjectByName(name),center=o=>o.getWorldPosition(new Vector3());
 const cargo=find('Heist canister · loading'),jets=find('Sled lift jets');
 const pose=p=>{
  pilot.s=p*course.length;update(160*p,1/60,{s:pilot.s});
  group.updateMatrixWorld(true);
 };
 const stops=[
  ['Stark Tower','Mind',0xffe561,1.116],
  ['Sanctum','Time',0x4eff9f,1.131],
  ['Asgard','Reality',0xff464e,1.152],
  ['Morag','Power',0xc473ff,1.166],
  ['Vormir','Soul',0xff9838,1.180],
  ['Camp Lehigh','Space',0x42afff,1.198]
 ];
 // Bound each jewel by a sphere and test the actual moving triangles,
 // including the retracting gates and the plumes below the lower row.
 const obstacles=[],plumes=[];
 for(const name of ['Quiet extraction sled','Cable crossings over the inlet',
  'Sled clearance · 1.152','Sled clearance · 1.207']){
  find(name).traverse(o=>{if(o.isMesh)(o.geometry.attributes.along?plumes:obstacles).push(o)});
 }
 assert.equal(plumes.length,1,'the sled brings its plasma');
 const tri=new Triangle(),nearest=new Vector3(),flame=new Line3();
 function checkClearance(v,r,p){
  // A plume is a line with a width. Its corners exist only in the shader, which
  // makes the flame wider as the mesh stretches it.
  for(const mesh of plumes){
   const {from,along,shape}=mesh.geometry.attributes;
   for(let i=0;i<from.count;i++){
    flame.start.fromBufferAttribute(from,i);
    flame.end.fromBufferAttribute(along,i).add(flame.start);
    const plain=flame.distance();
    flame.applyMatrix4(mesh.matrixWorld);
    const wide=shape.getX(i)*flame.distance()/plain;
    for(let u=0;u<=1;u+=.05)
     if(flame.at(u,nearest).distanceTo(v)<r+wide*reach(u))assert.fail('stone crosses a plume at '+p);
   }
  }
  for(const mesh of obstacles){
   const {index,attributes:{position}}=mesh.geometry;
   const sample=(point,j)=>point.fromBufferAttribute(position,index.getX(j)).applyMatrix4(mesh.matrixWorld);
   for(let i=0;i<index.count;i+=3){
    sample(tri.a,i);sample(tri.b,i+1);sample(tri.c,i+2);
    if(tri.closestPointToPoint(v,nearest).distanceTo(v)<r)assert.fail('stone crosses '+mesh.parent.name+' at '+p);
   }
  }
 }
 const sockets=stops.map(([,name])=>find(name+' socket'));
 const lit=()=>sockets.map(o=>o.visible);
 const expect=n=>assert.deepEqual(lit(),stops.map((_,i)=>i<n));
 pose(1.094);expect(0);
 for(const [i,[location,name,color,start]] of stops.entries()){
  const gem=find(name+' stone'),lamp=sockets[i];
  assert.equal(gem.parent.name,'Time Heist · '+location);
  assert.ok(lamp.parent===cargo);
  assert.equal(lamp.material.color.getHex(),color);
  const tint=gem.children[0].geometry.attributes.color;
  assert.ok(lamp.material.color.toArray().every((v,j)=>Math.abs(tint.array[j]-v)<1e-5));
  pose(start-.002);expect(i);
  const from=center(gem);
  pose(start);assert.ok(center(gem).distanceTo(from)<1e-5);
  assert.ok(gem.visible&&gem.parent.visible);
  // Sample the physical transfer in both phone orientations. The gem
  // has to leave its stop and get behind the skids before it docks.
  for(let j=0;j<100;j++){
   const p=start+.0001*j;
   pose(p);expect(i);
   const v=center(gem);
   checkClearance(v,gem.scale.x,p);
   if(j===60){
    assert.ok(v.distanceTo(from)>20);
    assert.ok(cargo.worldToLocal(v.clone()).z>7,'stone approaches the rear of the case');
   }
   for(const aspect of [390/844,844/390]){
    camera.aspect=aspect;
    pilotCamera(camera,course,pilot,guide.shot);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    for(const target of [v.clone(),center(lamp)]){
     target.project(camera);
     assert.ok(Math.abs(target.x)<.94&&Math.abs(target.y)<.89&&Math.abs(target.z)<1,name+' outside frame at '+p);
    }
   }
  }
  assert.ok(center(gem).distanceTo(center(lamp))<.03,'contact at '+location);
  pose(start+.0101);expect(i+1);
  assert.ok(!gem.visible&&lamp.scale.x>1.2);
 }
 const range=p=>{
  pose(p);expect(6);
  return center(cargo).distanceTo(course.at(pilot.s,0,1.35).p);
 };
 const first=range(1.2085),thrust=jets.scale.z;
 assert.ok(range(1.219)>first+18&&jets.scale.z>thrust*2);
 pose(1.245);assert.ok(!cargo.parent.visible,'carrier clears the restoration scene');
 pose(1.136);expect(1);
 assert.ok(find('Time stone').visible&&find('Time trail').visible);
 pose(1.094);expect(0);
});
