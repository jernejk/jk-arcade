import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {roadClearance} from './vector-clearance.mjs';
import {cost,crowds,people,posed,print,stage} from './vector-realm-support.mjs';
import {officeSpan,pulls} from '../vector-tide/otherwise-office.mjs';
import {signalKeeper} from '../vector-tide/otherwise-sightings.mjs';
import {keeper,keepers,keeperWear} from '../vector-tide/otherwise-people.mjs';
import {fallen,still} from '../vector-tide/realm-kit.mjs';

const course=createDoomVisit(),show=stage(course);
const {at,group,find}=show,entrance=group.getObjectByName('Office of Otherwise'),office=find('The last shift');
const tracks=find('Twelve routes').geometry.attributes.position;

test('the office changes shifts at the cut and leaves the road clear',t=>{
 const clear=roadClearance(course);let most=0;
 for(const p of [.2,.955,1.4,1.915,2.06,2.5,2.95]){
  at(p);assert.equal(entrance.visible,false);assert.ok(!show.layer.visible||!office.visible);
 }
 for(let p=officeSpan[0]+.0005;p<2.041;p+=.0015){
  at(p);assert.equal(entrance.visible,p<1.951);
  assert.equal(show.layer.visible&&office.visible,p>=1.951);
  const room=p<1.951?entrance:office;
  clear(room,false,node=>node.visible&&!node.geometry?.attributes.play);
  for(const crew of crowds(room))clear(posed(crew));
  const {draws,shadows,triangles}=cost(room);
  assert.ok(draws<=20&&shadows<=3&&triangles<=70000,JSON.stringify({p,draws,shadows,triangles}));
  most=Math.max(most,triangles);
 }
 assert.ok(most>25000);t.diagnostic(most+' triangles at most, with every figure');
});

test('a jump, a pause and a replay show the same office, including the switch',()=>{
 const poses=[1.93,1.945,1.952,1.955,1.963,1.969,1.996,2.004,2.006,2.0125,2.0165,2.026];
 for(const quiet of [false,true]){
  const here=p=>{at(p,quiet?0:undefined);return print(p<1.951?entrance:office)};
  const first=poses.map(here);
  for(const i of [5,0,9,3,11,7,1,10,2,8,4,6]){at(2.3);assert.equal(here(poses[i]),first[i],'again at '+poses[i])}
 }
});

test('the first box still sends its lines up from the tree',()=>{
 const grow=entrance.getObjectByName('Lines of otherwise').material.uniforms.grow;
 at(pulls[0]-.001);assert.deepEqual([...grow.value.slice(0,3)],[0,0,0]);
 for(const [i,p] of pulls.entries()){
  at(p+.004);assert.ok(grow.value[i]>.1&&grow.value[i]<.5);
  at(p-.001,0);assert.equal(grow.value[i],0);
  at(p+.004,0);assert.equal(grow.value[i],1);
 }
 at(1.95,0);assert.ok(entrance.getObjectByName('Points-keepers').count>=8);
});

test('nine routes go out, then the surviving three bend into a single junction',()=>{
 const stride=tracks.count/12,ends=()=>Array.from({length:12},(_,i)=>i*stride+stride-3).filter(i=>tracks.getZ(i)>0);
 const span=()=>{const y=ends().map(j=>tracks.getY(j));return Math.max(...y)-Math.min(...y)};
 at(1.951);assert.equal(ends().length,12);
 let last=12;
 for(let p=1.951;p<1.961;p+=.0005){at(p);assert.ok(ends().length<=last);last=ends().length}
 assert.equal(last,3);assert.ok(span()>7);
 at(1.965);assert.ok(span()>3&&span()<6);
 at(1.97);assert.equal(ends().length,3);assert.ok(span()<.001);
 for(const i of ends())assert.ok(tracks.getX(i)>18);
});

test('the keeper throws their weight back twice with both wrists fixed on the same handle',()=>{
 const {rig}=signalKeeper(),handle=find('Jammed lever');
 at(1.99);const fixed=handle.matrixWorld.clone();
 let tries=0,last=false;
 for(let p=1.99;p<2.013;p+=.00025){
  at(p);assert.deepEqual(handle.matrixWorld,fixed);
  const [worker]=people(office,[rig]);assert.equal(worker.clip,'strain');
  for(const slot of [13,14]){
   const grip=handle.worldToLocal(worker.joint(slot));
   assert.ok(Math.abs(grip.x)<.015&&Math.abs(grip.y-1.18*4.05)<.015&&Math.abs(grip.z)<1.3,grip.toArray().join());
  }
  if(worker.u>.95&&!last)tries++;
  last=worker.u>.95;
 }
 assert.equal(tries,2);
});

test('without motion the diagram cuts to its settled positions and the keeper stands still',()=>{
 const rests=[1,2,4];
 for(const [p,seen] of [[.5,.5],[1,1],[1.4,1],[1.6,2],[2,2],[2.9,2],[3.1,4],[4,4],[4.5,4.5]]){assert.equal(still(0,p,rests),seen);assert.equal(still(.1,p,rests),p)}
 assert.deepEqual([-1,0,.01,2].map(x=>fallen(0,x)),[0,0,1,1]);
 assert.ok(fallen(1,-.1)===0&&fallen(1,.1)>0&&fallen(1,.1)<1&&Math.max(...Array.from({length:40},(_,i)=>fallen(1,i*.05)))>1);
 for(let p=1.951;p<2.04;p+=.0005){
  at(p,0);assert.equal(people(office,[signalKeeper().rig])[0].u,0);
  for(let j=tracks.count/12-3;j<tracks.count;j+=tracks.count/12)assert.ok(Math.abs(tracks.getX(j))>18);
 }
});

test('feet that carry somebody stay where they are',()=>{
 const {rig}=keeper(),foot={L:9,R:12};
 for(const clip of ['walk','run','ladder']){
  const c=rig.clips[clip],where=(side,i)=>new Vector3().setFromMatrixPosition(rig.rows[c.start+i%c.frames][foot[side]]);
  for(const side of ['L','R']){
   const low=Math.min(...Array.from({length:c.frames},(_,i)=>where(side,i).y)),down=i=>where(side,i).y<low+.012;
   let slip=0;
   for(let i=0;i<c.frames;i++)if(down(i)&&down(i+1))slip=Math.max(slip,Math.abs(where(side,i+1).z-where(side,i).z+c.stride/c.frames));
   assert.ok(slip<.03,clip+' '+side+' slips '+slip);
  }
 }
});

test('a borrowed keeper stands in any scene',()=>{
 const group=new Group(),shift=keepers(group,2,{name:'On loan',carry:[[keeperWear.lamp]]});
 shift.begin();shift.at.position.set(1,2,3);shift.at.scale.setScalar(2.5);
 assert.ok(shift.put(0,'signal',shift.beat('signal',1)));shift.end();
 assert.equal(shift.mesh.name,'On loan');assert.equal(shift.mesh.count,1);assert.ok(keeper().triangles<900);
});
