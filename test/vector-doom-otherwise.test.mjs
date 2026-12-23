import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,Matrix4,PerspectiveCamera,Raycaster,Vector3} from '../vector-tide/three.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {roadClearance} from './vector-clearance.mjs';
import {changes,cost,people,posed,print} from './vector-realm-support.mjs';
import {officeSpan,pulls} from '../vector-tide/otherwise-office.mjs';
import {permit} from '../vector-tide/otherwise-permit.mjs';
import {lines} from '../vector-tide/otherwise-board.mjs';
import {keeper,keepers,keeperWear} from '../vector-tide/otherwise-people.mjs';
import {fallen,still} from '../vector-tide/realm-kit.mjs';

const course=createDoomVisit();
function stage(){
 const group=new Group(),draw=course.scenery({course,group,camera:new PerspectiveCamera(),random:rand(course.seed)});
 const office=group.getObjectByName('Office of Otherwise');
 return {group,office,find:name=>office.getObjectByName(name),
  at(p,t=(p-1.92)*170+1){draw(t,1/60,{s:p*course.length});office.updateMatrixWorld(true)}};
}

test('the Office is open only round the tree, and leaves the road free all the way through',t=>{
 const {office,at,find}=stage(),clear=roadClearance(course),crew=find('Points-keepers');
 for(const p of [.2,.955,1.4,1.915,2.06,2.5,2.95]){at(p);assert.equal(office.visible,false,'closed at '+p)}
 let most=0;
 for(let p=officeSpan[0]+.0005;p<officeSpan[1];p+=.0035){
  at(p);assert.equal(office.visible,true);
  clear(office,false,node=>node!==crew);if(crew.visible)clear(posed(crew));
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

test('without motion an act is seen at its settled moments only',()=>{
 const rests=[1,2,4];
 for(const [p,seen] of [[.5,.5],[1,1],[1.4,1],[1.6,2],[2,2],[2.9,2],[3.1,4],[4,4],[4.5,4.5]]){assert.equal(still(0,p,rests),seen,'a still at '+p);assert.equal(still(.1,p,rests),p,'the act itself at '+p)}
 assert.deepEqual([-1,0,.01,2].map(x=>fallen(0,x)),[0,0,1,1]);
 assert.ok(fallen(1,-.1)===0&&fallen(1,.1)>0&&fallen(1,.1)<1&&Math.max(...Array.from({length:40},(_,i)=>fallen(1,i*.05)))>1,'a thing that drops rings before it lies still');

 const {office,at,find}=stage(),{rig}=keeper(),{grow}=find('Lines of otherwise').material.uniforms,things=find('Things that move');
 for(let p=1.9445;p<2.0475;p+=.0005){
  at(p,0);
  // A line has been laid or it has not. Nobody runs, and nobody holds up the great seal.
  assert.ok(grow.value.slice(0,13).every(x=>x===0||x===1),'half a line at '+p.toFixed(4));
  for(const {mostly} of people(office,[rig]))assert.ok(mostly!=='run'&&mostly!=='slam','a keeper is caught in '+mostly+' at '+p.toFixed(4));
 }
 assert.ok(grow.value.slice(0,13).every(x=>x===1));
 // Arms and lights high over the road: up or down, stop or go.
 const looks=(from,to)=>Array.from({length:Math.ceil((to-from)/.0004)},(_,i)=>()=>at(from+i*.0004,0)),high=(site,y)=>v=>{site.worldToLocal(v);return v.y>y&&Math.abs(v.x)<26&&Math.abs(v.z)<4};
 const gantries=find('Yard').children.filter(o=>o.name==='Signal gantry');assert.equal(gantries.length,2);
 for(const [what,site,y,from,to] of [['box',find('Root junction'),24,1.944,1.957],['first gantry',gantries[0],20,1.989,2.003],['second gantry',gantries[1],20,2.0004,2.0145]]){
  const {most,corners}=changes(things,high(site,y),looks(from,to));
  assert.equal(most,1,'the signals over the '+what+' change '+most+' times');assert.ok(corners>=80,what+' '+corners);
 }
});

test('the night train leaves the depot once, a coach at a time, and is not seen again',()=>{
 const {at,find}=stage(),spot=new Vector3(),m=new Matrix4(),trains=[];
 find('Yard').traverse(o=>{if(o.name==='Night train'&&o.isInstancedMesh)trains.push(o)});assert.ok(trains.length>=2);
 for(const still of [false,true])for(let p=1.98;p<2.045;p+=.0007){
  if(still)at(p,0);else at(p);
  // How many coaches have come out behind the engine by now.
  const on=p>1.988&&p<2.03,out=Math.max(0,Math.min(5,Math.ceil((16+300*(p-1.99)/.038-26)/17.4)));let most=0;
  for(const mesh of trains){
   const engine=mesh.instanceMatrix.count===1;
   assert.equal(mesh.visible,on&&(engine||out>0),(engine?'the engine':'the coaches')+' at '+p.toFixed(4)+(still?' in a still':''));if(!mesh.visible)continue;
   const all=Array.from({length:mesh.count},(_,i)=>{mesh.getMatrixAt(i,m);return spot.setFromMatrixPosition(m).clone()});most=Math.max(most,all.length);
   // They run one behind the other. None waits inside another at the end of the line.
   all.forEach((a,i)=>{if(i)assert.ok(a.distanceTo(all[i-1])>12,'coach '+i+' at '+p.toFixed(4))});
  }
  if(on)assert.equal(most,Math.max(1,out),'coaches at '+p.toFixed(4));
 }
});

test('the wild branch never leaves the ball that the lens looks for',()=>{
 const {at,find}=stage(),{geometry,material}=find('A branch without a permit'),{position,data}=geometry.attributes,{center,radius}=geometry.boundingSphere,{reach,wild,open,clock}=material.uniforms,v=new Vector3();
 const ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};let far=0,looks=0;
 for(let p=1.9921;p<2.036;p+=.0013){
  at(p);looks++;
  // The same sums as in its shader.
  for(let i=0;i<position.count;i++){
   const w=data.getW(i),leaf=w<=-.5,along=leaf?-w-1:w,left=reach.value-along,k=leaf?open.value*ease(1,14,left):.22+.38*ease(0,16,left),whip=wild.value*Math.exp(-Math.max(left,0)*.09);
   v.set(position.getX(i)+data.getX(i)*k+whip*.8*Math.sin(clock.value*11-along*.33+1),position.getY(i)+data.getY(i)*k+whip*Math.sin(clock.value*13-along*.4),position.getZ(i)+data.getZ(i)*k);
   far=Math.max(far,v.distanceTo(center));
  }
 }
 assert.ok(looks>30&&far<=radius,'it reaches '+far.toFixed(2)+' m from the middle of a ball of '+radius.toFixed(2)+' m');
 assert.ok(radius<far+2.5,'a ball of '+radius.toFixed(2)+' m for '+far.toFixed(2)+' m');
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
