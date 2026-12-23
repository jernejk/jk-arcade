import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,Matrix4,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {roadClearance} from './vector-clearance.mjs';
import {cost,posed,print} from './vector-realm-support.mjs';
import {officeSpan,pulls} from '../vector-tide/otherwise-office.mjs';
import {permit} from '../vector-tide/otherwise-permit.mjs';
import {lines} from '../vector-tide/otherwise-board.mjs';
import {keeper,keepers,keeperWear} from '../vector-tide/otherwise-people.mjs';

const course=createDoomVisit();
function stage(){
 const group=new Group(),draw=course.scenery({course,group,camera:new PerspectiveCamera(),random:rand(course.seed)});
 const office=group.getObjectByName('Office of Otherwise');
 return {group,office,find:name=>office.getObjectByName(name),
  at(p,t=(p-1.92)*170+1){draw(t,1/60,{s:p*course.length});office.updateMatrixWorld(true)}};
}

test('the Office is open only round the tree, and leaves the road free all the way through',t=>{
 const {office,at,find}=stage(),clear=roadClearance(course),{rig}=keeper(),crew=find('Points-keepers');
 for(const p of [.2,.955,1.4,1.915,2.06,2.5,2.95]){at(p);assert.equal(office.visible,false,'closed at '+p)}
 let most=0;
 for(let p=officeSpan[0]+.0005;p<officeSpan[1];p+=.0035){
  at(p);assert.equal(office.visible,true);
  clear(office,false,node=>node!==crew);if(crew.visible)clear(posed(crew,rig));
  most=Math.max(most,cost(office).triangles);
 }
 assert.ok(most>25000&&most<=70000,'the Office shows '+most+' triangles');
 t.diagnostic(Math.round(most)+' triangles at most, with every figure');
});

test('a jump, a pause and a replay show the same frame, and a still is a finished picture',()=>{
 const {office,at,find}=stage(),poses=[1.93,1.945,1.962,1.979,1.994,2.004,2.0125,2.0165,2.0205,2.0229,2.026,2.041];
 const first=poses.map(p=>{at(p);return print(office)});
 for(const i of [5,0,9,3,11,7,1,10,2,8,4,6]){at(2.3);at(poses[i]);assert.equal(print(office),first[i],'again at '+poses[i])}
 // Reduced motion: only the distance counts, lines are laid or not, never half.
 at(1.95,0);const still=print(office);at(2.01,0);at(1.95,0);assert.equal(print(office),still);
 const {grow}=find('Lines of otherwise').material.uniforms;
 assert.ok(grow.value.slice(0,3).every(x=>x===0||x===1));
 assert.ok(find('Points-keepers').count>=8,'the first box is staffed in a still');
});

test('the whole Office costs few draws and little light',()=>{
 const {office,at}=stage();
 for(let p=officeSpan[0]+.001;p<officeSpan[1];p+=.006){
  at(p);const {draws,shadows}=cost(office);
  assert.ok(draws<=20,draws+' draws at '+p);assert.ok(shadows<=3,shadows+' shadows at '+p);
 }
});

test('three pulls send three lines into the sky, and the board has the last word',()=>{
 const {at,find}=stage(),grown=()=>[...find('Lines of otherwise').material.uniforms.grow.value.slice(0,3)];
 at(pulls[0]-.001);assert.deepEqual(grown(),[0,0,0]);
 pulls.forEach((p,i)=>{at(p+.0141);assert.ok(grown()[i]>.99,'line '+i);at(p+.004);assert.ok(grown()[i]>.1&&grown()[i]<.5)});
 assert.deepEqual(lines.map(([,,name,remark])=>name+' · '+remark),['ELSEWHERE · ON TIME','LAST TUESDAY · DELAYED','HAPPILY EVER AFTER · SEE STAFF','THIS ROAD · FINAL CALL']);
 for(const [,,name,remark,from,to] of lines){assert.ok(name.length<20&&remark.length<=10);assert.ok(to>from&&to<1.965,'it has settled before the rider can read it')}
});

test('feet that carry somebody stay where they are',()=>{
 const {rig}=keeper(),foot={L:9,R:12};
 for(const clip of ['walk','run','ladder']){
  const c=rig.clips[clip],where=(side,i)=>new Vector3().setFromMatrixPosition(rig.rows[c.start+i%c.frames][foot[side]]);
  for(const side of ['L','R']){
   // The longest stretch in which this foot is down.
   const low=Math.min(...Array.from({length:c.frames},(_,i)=>where(side,i).y)),down=i=>where(side,i).y<low+.012;
   let slip=0;
   for(let i=0;i<c.frames;i++)if(down(i)&&down(i+1))slip=Math.max(slip,Math.abs(where(side,i+1).z-where(side,i).z+c.stride/c.frames));
   assert.ok(slip<.03,clip+' '+side+' slips '+slip);
  }
 }
});

test('the branch without a permit is caught, looked at, stamped and let go, in that order',()=>{
 const order=Object.values(permit);
 assert.ok(permit.bolt<permit.chase&&permit.corner<permit.stop&&permit.peer<permit.look&&permit.look<permit.lift&&permit.lift<permit.seal&&permit.seal<permit.free&&permit.free<permit.gone);
 // All of it plays before the picture cuts to the other camera.
 assert.ok(Math.max(...order)<2.028&&permit.seal<2.027);
 const {office,at,find}=stage(),{rig}=keeper(),crew=find('Points-keepers');
 at(permit.seal);
 // The second figure of the crew has the seal. Its rubber plate meets the paper.
 const row=Math.round(crew.geometry.attributes.play.getX(1)),hand=new Matrix4();
 crew.getMatrixAt(1,hand);hand.multiply(rig.rows[row][13]);
 const grip=new Vector3().setFromMatrixPosition(hand),plate=new Vector3(0,0,.93).applyMatrix4(hand),way=plate.clone().sub(grip);
 const ray=new Raycaster(grip,way.clone().normalize(),0,12),yard=find('Yard').children.filter(o=>o.isMesh&&o.geometry.attributes.color&&!o.isInstancedMesh);
 const [paper]=ray.intersectObjects(yard,false);
 assert.ok(paper,'there is a form in front of the seal');
 assert.ok(Math.abs(paper.distance-way.length())<.75,'seal and paper are '+(paper.distance-way.length()).toFixed(2)+' m apart');
 assert.ok(office.visible);
});

test('a borrowed keeper stands in any scene',()=>{
 const group=new Group(),shift=keepers(group,2,{name:'On loan',carry:[[keeperWear.lamp]]});
 shift.begin();shift.at.position.set(1,2,3);shift.at.scale.setScalar(2.5);
 assert.ok(shift.put(0,'signal',shift.beat('signal',1)));shift.end();
 assert.equal(shift.mesh.name,'On loan');assert.equal(shift.mesh.count,1);assert.ok(keeper().triangles<900);
});
