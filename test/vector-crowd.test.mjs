import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Matrix4} from '../vector-tide/three.mjs';
import {clips,crowd,figure,joints,skeleton} from '../vector-tide/crowd.mjs';
import {streetLife} from '../vector-tide/people.mjs';
import {thin} from '../vector-tide/tune.mjs';

const rig=skeleton(),slot=Object.fromEntries(joints.map((n,i)=>[n,i]));
const at=(matrix,x=0,y=0,z=0)=>new Vector3(x,y,z).applyMatrix4(matrix);
const frames=name=>{const c=rig.clips[name];return rig.rows.slice(c.start,c.start+c.frames+1)};

test('every baked joint is a clean rotation at a finite place',()=>{
 for(const [name] of Object.entries(clips))for(const [i,row] of frames(name).entries())for(const [j,m] of row.entries()){
  assert.ok(m.elements.every(Number.isFinite),`${name} ${i} ${joints[j]}`);
  assert.ok(Math.abs(m.determinant()-1)<1e-4,`${name} ${i} ${joints[j]} keeps its size: ${m.determinant()}`);
 }
});

test('loops close, and a single action ends where it says',()=>{
 for(const [name,clip] of Object.entries(clips)){
  const rows=frames(name);
  assert.equal(rows.length,rig.clips[name].frames+1);
  if(clip.loop===false)continue;
  const last=rows.at(-2),first=rows.at(-1);
  for(const joint of ['head','itemR','itemL','footL','footR']){
   // The step across the seam is no larger than the biggest step inside the loop.
   const step=(a,b)=>at(a[slot[joint]],0,0,.5).distanceTo(at(b[slot[joint]],0,0,.5));
   let inside=0;for(let i=1;i<rows.length-1;i++)inside=Math.max(inside,step(rows[i-1],rows[i]));
   assert.ok(step(last,first)<=inside*1.6+.03,`${name} ${joint} jumps ${step(last,first).toFixed(3)} at the seam, ${inside.toFixed(3)} inside`);
  }
 }
});

test('nobody stands in the ground, and one foot is planted in every step',()=>{
 const sole=rig.size.sole;
 for(const name of Object.keys(clips)){
  if(['hover','dive','ride'].includes(name))continue;
  for(const [i,row] of frames(name).entries()){
   const soles=['footL','footR'].flatMap(j=>[at(row[slot[j]],0,-sole,-.06),at(row[slot[j]],0,-sole,.17)]).map(p=>p.y);
   assert.ok(Math.min(...soles)>-.09,`${name} ${i} sinks to ${Math.min(...soles).toFixed(3)}`);
   for(const joint of ['head','torso','foreL','foreR'])assert.ok(at(row[slot[joint]]).y>-.04,`${name} ${i} ${joint} under the ground`);
  }
 }
 // A planted foot travels back at the speed the figure moves forward.
 for(const name of ['walk','jog','run']){
  const {frames:n,stride}=rig.clips[name],rows=frames(name);
  let still=0;
  for(let i=1;i<=n;i++){
   const best=Math.min(...['footL','footR'].map(j=>{
    const a=at(rows[i-1][slot[j]]),b=at(rows[i][slot[j]]);
    return b.y<.12?Math.abs(b.z-a.z+stride/n):9;
   }));
   if(best<.02)still++;
  }
  assert.ok(still/n>(name==='walk'?.95:.55),`${name}: a foot is planted in ${still} of ${n} frames`);
 }
});

test('held items and hands never spin more than a quarter turn between frames',()=>{
 const turn=new Matrix4();
 for(const name of Object.keys(clips)){
  const rows=frames(name);
  for(let i=1;i<rows.length;i++)for(const joint of ['itemR','itemL','foreR','foreL','shinL','shinR']){
   const e=turn.copy(rows[i-1][slot[joint]]).invert().multiply(rows[i][slot[joint]]).elements;
   const angle=Math.acos(Math.max(-1,Math.min(1,(e[0]+e[5]+e[10]-1)/2)));
   assert.ok(angle<1.75,`${name} ${i} ${joint} turns ${angle.toFixed(2)} rad`);
  }
 }
});

test('a crowd draws only who was put there, wherever it is asked',()=>{
 const shape=figure(rig,part=>{
  part('torso',s=>s.block(0x334455,0,.24,0,.4,.5,.24),{dye:1});
  part('head',s=>s.block('#ffcc88',0,.12,0,.2,.24,.2));
  part('itemR',s=>s.beam(0x888888,[0,0,-.1],[0,0,.8],.05),{wear:2});
 });
 assert.equal(shape.triangles,36);
 const root=new Group(),army=crowd(root,shape,5,{name:'Test crowd',looks:[{a:0xff0000},{a:0x00ff00,wear:[2]}]});
 assert.equal(army.mesh.visible,false);assert.equal(army.mesh.count,1);
 const place=n=>{army.begin();for(let i=0;i<n;i++){army.at.position.set(i*10,2,0);army.at.scale.setScalar(3);army.put(i,'run',army.steps('run',i*7,3),'slash',.4,.5)}army.end()};
 place(3);
 assert.equal(army.mesh.count,3);assert.equal(army.mesh.visible,true);
 const first=army.mesh.instanceMatrix.array.slice(0,48),play=army.mesh.geometry.attributes.play.array.slice(0,12);
 const ball=army.mesh.boundingSphere;
 for(let i=0;i<3;i++)assert.ok(ball.center.distanceTo(new Vector3(i*10,2,0))+5.4<=ball.radius+1e-6,'bounds hold figure '+i);
 place(9);assert.equal(army.mesh.count,5,'extra figures are left out');
 place(3);
 assert.deepEqual(army.mesh.instanceMatrix.array.slice(0,48),first);assert.deepEqual(army.mesh.geometry.attributes.play.array.slice(0,12),play);
 assert.equal(play[3],0);assert.equal(play[7],2);
 army.begin();army.end();assert.equal(army.mesh.visible,false);
 assert.throws(()=>{army.begin();army.put(0,'moonwalk',0)},/moonwalk/);
});

test('the lighter quality modes thin a crowd from the back and leave a small scene whole',()=>{
 const root=new Group(),shape=figure(rig,part=>part('torso',s=>s.block(0x334455,0,.24,0,.4,.5,.24)));
 const army=crowd(root,shape,100,{name:'Thinned'}),few=crowd(root,shape,9,{name:'Whole'});
 const fill=(group,n)=>{group.begin();for(let i=0;i<n;i++){group.at.position.set(i,0,0);group.put(i,'idle',0)}group.end();return group.mesh.count};
 try{
  thin('high');assert.equal(fill(army,100),100);
  thin('low');assert.equal(fill(army,100),60);
  thin('saver');assert.equal(fill(army,100),40);assert.equal(fill(few,9),9);
 }finally{thin('auto')}
 assert.equal(fill(army,100),100);
 // Townsfolk keep somebody walking and somebody standing in every mode.
 const life=streetLife(root,{name:'Mixed',paths:[[[0,0,0],[90,0,0]]],walkers:30,spots:Array.from({length:30},(_,i)=>({at:[i,0,20]}))});
 try{
  thin('saver');life(3);
  const {count,instanceMatrix:{array}}=root.getObjectByName('Mixed'),z=Array.from({length:count},(_,i)=>array[i*16+14]);
  assert.equal(count,24);
  assert.ok(z.filter(v=>v===20).length>5&&z.filter(v=>v!==20).length>5,'both kinds are still there');
 }finally{thin('auto')}
});
