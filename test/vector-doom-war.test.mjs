// The battle of the Ferrylights and the Rust Choir beside the second lap.
import assert from 'node:assert/strict';
import test from 'node:test';
import {Frustum,Group,Matrix4,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {Race} from '../vector-tide/race.mjs';
import {pilots} from '../vector-tide/ships.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {thin} from '../vector-tide/tune.mjs';
import {joints} from '../vector-tide/crowd.mjs';
import {tourPace} from '../vector-tide/route-doom.mjs';
import {battleground,groundMaterial} from '../vector-tide/war-ground.mjs';
import {raise,secondAt,war} from '../vector-tide/war.mjs';
import {Stage,act,bone,girth,looks,measure,note,pose} from '../vector-tide/war-field.mjs';
import {askew,gates,stills} from '../vector-tide/war-scenes.mjs';
import {contact,drill} from '../vector-tide/war-drill.mjs';

const c=createDoomVisit(),ground=battleground(c),field=raise(ground,c.length),{clock}=field;
// Where the lens rides behind the ship, and the takes in between.
const drives=[[1.329,1.337],[1.381,1.419],[1.493,1.549],[1.606,1.619],[1.674,1.721]];
const race=new Race(c,pilots,{laps:1,format:'tour',solo:true}),guide=new Guide(race,true);
function lens(camera,p){
 race.me.s=p*c.length;race.me.x=0;
 const {shot}=guide;
 if(shot.kind==='landmark')landmarkCamera(camera,shot.stop,shot.t);else pilotCamera(camera,c,race.me,shot);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 return shot.kind;
}
const view=new Frustum(),both=new Matrix4(),through=camera=>view.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
const on=p=>field.scenes.filter(one=>p>=one.from&&p<one.to);
const fighter=part=>part.kind==='ferry'||part.kind==='choir';

function theatre(aspect=16/9){
 const group=new Group(),camera=new PerspectiveCamera(60,aspect,1,1100),draw=c.scenery({course:c,group,camera,random:rand(c.seed)});
 const bank=group.getObjectByName('Battlefield · the broken escarpment');
 return {group,camera,bank,show(p,t=p*161){lens(camera,p);draw(t,1/60,{s:p*c.length})}};
}
// Everything that the battle hands to the graphics card for one frame.
function print(bank){
 const out={};let n=0;
 bank.traverseVisible(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,put=(key,a,count)=>{out[n+++' '+o.name+' '+key]=a.array.slice(0,count*a.itemSize)};
  if(o.isInstancedMesh){put('matrix',o.instanceMatrix,o.count);if(g.attributes.play)put('play',g.attributes.play,o.count)}
  else if(g.attributes.spot){put('spot',g.attributes.spot,g.instanceCount);put('tone',g.attributes.tone,g.instanceCount)}
 });
 return out;
}

test('the battle runs on the time of the ride itself, so every distance has one second',()=>{
 let before=-Infinity;
 for(let i=0;i<=1180;i++){
  const p=1.3+i/2000,S=clock.at(p);
  assert.ok(S>before,'time only goes forward');before=S;
  assert.ok(Math.abs(clock.when(S)-p)<1e-6);
 }
 assert.ok(Math.abs(clock.at(1.329))<1e-9,'it starts at the gate');
 // The scenic ride, frame by frame, takes as long as the clock says.
 const race=new Race(c,pilots,{laps:1,format:'tour',solo:true}),a=race.me,marks=[1.345,1.381,1.419,1.493,1.549,1.606,1.674,1.721,1.775,1.817,1.88],seen=[];
 a.s=1.3*c.length;a.speed=17;
 for(let i=0;seen.length<marks.length;i++){
  assert.ok(i<9000);
  race.flyby(a,1/60,true);
  if(a.s>=marks[seen.length]*c.length)seen.push(i/60);
 }
 for(const [i,p] of marks.entries())assert.ok(Math.abs(seen[i]-seen[0]-clock.at(p)+clock.at(marks[0]))<.6,'at '+p+' the ride is '+(seen[i]-seen[0]-clock.at(p)+clock.at(marks[0])).toFixed(2)+' s off');
});

test('a ride, a jump and a step back all find everybody in the same place',()=>{
 const {bank,show}=theatre(),marks=[1.335,1.352,1.392,1.411,1.46,1.527,1.58,1.612,1.65,1.7,1.7185,1.76,1.84,1.875],first=new Map();
 for(let i=1320,j=0;i<=1895;i++){
  while(j<marks.length&&marks[j]<=i/1000){show(marks[j]);first.set(marks[j],print(bank));j++}
  show(i/1000);
 }
 for(const p of marks)assert.ok(Object.keys(first.get(p)).length>8,'the field is alive at '+p);
 for(const p of [1.84,1.392,1.7185,1.335,1.65,1.411,1.875,1.352,1.58]){show(p);assert.deepEqual(print(bank),first.get(p),'jump to '+p)}
 for(let i=1895,j=marks.length-1;i>=1320;i-=3){
  while(j>=0&&marks[j]>=i/1000){show(marks[j]);assert.deepEqual(print(bank),first.get(marks[j]),'back to '+marks[j]);j--}
  show(i/1000);
 }
 show(1.3);assert.equal(bank.visible,false,'before the gate there is no battle');
 show(1.9);assert.equal(bank.visible,false,'and none after the farewell');
});

test('nobody slides: a foot on the ground stays where it was put',t=>{
 const world=new Matrix4(),size=new Vector3(),feet=joints.flatMap((name,i)=>/^foot[LR]$/.test(name)?[i]:[]),next=rand(12);
 assert.equal(feet.length,2);
 const place=(part,S)=>{
  act(part,S,1.7);world.compose(pose.position,pose.quaternion,size.setScalar(part.scale));
  return [pose.position.clone(),...feet.map(j=>new Vector3().setFromMatrixPosition(new Matrix4().fromArray(bone(part,j)).premultiply(world)))];
 };
 let steps=0,held=0,walkers=0;const slides=[];
 for(const scene of field.scenes)for(const part of scene.parts){
  if(!fighter(part)||next()<.6)continue;
  for(const a of part.list){
   if(!a.laps||a.span<1.4||a.clip==='drag')continue;
   walkers++;
   const from=a.at+.45+(a.span-.7)*next();let last=place(part,from);
   for(let i=1;i<9;i++){
    const now=place(part,from+i/60),went=Math.hypot(now[0].x-last[0].x,now[0].z-last[0].z);
    // Runners leave the ground between two steps. Look at what touches it.
    const soles=[1,2].filter(j=>now[j].y-now[0].y<.1*part.scale&&last[j].y-last[0].y<.1*part.scale);
    if(soles.length&&went>.02){
     const slide=Math.min(...soles.map(j=>Math.hypot(now[j].x-last[j].x,now[j].z-last[j].z)))/went;
     steps++;if(slide<.3)held++;slides.push(slide);
    }
    last=now;
   }
  }
 }
 slides.sort((a,b)=>a-b);
 t.diagnostic(walkers+' walks, '+steps+' steps, '+(100*held/steps).toFixed(1)+'% planted, median slide '+(100*slides[slides.length>>1]).toFixed(1)+'%');
 assert.ok(walkers>300&&steps>2000);
 assert.ok(held/steps>.85,held+' of '+steps);
});

// A lamp-pole is longer than its owner is tall, and a crowd mesh keeps its parts
// in joint space. So every figure is posed here for real, point by point.
test('no pole, fork, wing or beam ever enters the space over the road',t=>{
 const hulls=new Map(),one=new Matrix4(),place=new Matrix4(),size=new Vector3(),v=new Vector3(),d=new Vector3(),flat=new Vector3(),two=new Float64Array(16);
 const hull=part=>{
  const id=part.kind+part.look;let h=hulls.get(id);if(h)return h;
  const shape=field.shapes[part.kind],{position,rig}=shape.near.geometry.attributes,worn=(shape.looks??looks[part.kind])[part.look].wear??[],points=[];
  for(let i=0;i<position.count;i++){const wear=Math.round(rig.getW(i));if(!wear||worn.includes(wear))(points[Math.round(rig.getX(i))]??=[]).push(new Vector3().fromBufferAttribute(position,i))}
  h=points.map(list=>{const low=new Vector3(Infinity,Infinity,Infinity),high=low.clone().negate();for(const p of list){low.min(p);high.max(p)}return {list,box:Array.from({length:8},(_,i)=>new Vector3(i&1?high.x:low.x,i&2?high.y:low.y,i&4?high.z:low.z))}});
  hulls.set(id,h);return h;
 };
 const row=(rig,clip,u)=>{const k=rig.clips[clip];return k.start+k.frames*(k.loop?u-Math.floor(u):Math.max(0,Math.min(1,u)))};
 const at=(out,rig,f,j)=>{const i=Math.floor(f),w=f-i,a=rig.rows[i][j].elements,b=(rig.rows[i+1]??rig.rows[i])[j].elements;for(let k=0;k<16;k++)out[k]=a[k]+(b[k]-a[k])*w};
 let tested=0,near=Infinity;
 for(const scene of field.scenes)for(const part of scene.parts){
  const {rig}=field.shapes[part.kind].near,shape=hull(part),to=clock.at(scene.to);
  for(let S=clock.at(scene.from)+.2*((part.seed*7)%1);S<=to;S+=.2){
   if(!act(part,S,1.7))continue;
   const [q,x]=field.back(pose.position.x,pose.position.z,part.flight?part.first:part.list[part.now].q,flat);
   if(Math.abs(x)>ground.edge(q)+part.reach*1.3||part.flight&&pose.position.y-field.flat(q,x,flat).y>11+part.reach)continue;
   place.compose(pose.position,pose.quaternion,size.setScalar(part.scale));
   const f=row(rig,pose.clip,pose.u),g=pose.second?row(rig,pose.second,pose.v):0,blend=pose.second?pose.blend:0;
   for(const [j,h] of shape.entries()){
    if(!h)continue;
    at(one.elements,rig,f,j);
    if(blend){at(two,rig,g,j);for(let k=0;k<16;k++)one.elements[k]+=(two[k]-one.elements[k])*blend}
    one.premultiply(place);tested++;
    if(!h.box.some(p=>{v.copy(p).applyMatrix4(one);return Math.abs(field.back(v.x,v.z,q,flat)[1])<ground.edge(q)+.3}))continue;
    for(const p of h.list){
     v.copy(p).applyMatrix4(one);
     const [q1,x1]=field.back(v.x,v.z,q,flat),road=c.point(q1),half=road.width/2+1.38;
     d.subVectors(v,road.p);const side=Math.abs(d.dot(road.right)),up=d.dot(road.up);
     if(up<11&&up>-.5)near=Math.min(near,side-half);
     assert.ok(Math.abs(x1)>half+2||side>=half||up>=11||up<=-.5,`${scene.name}: a ${part.kind} at ${clock.when(S).toFixed(4)} holds something ${(half-side).toFixed(2)} m inside, ${up.toFixed(1)} m up (${pose.clip})`);
    }
   }
  }
 }
 t.diagnostic(tested+' posed joints, the nearest one '+near.toFixed(2)+' m outside the space');
 assert.ok(tested>200000);
});

test('blows land: whoever strikes is in the middle of it and somebody answers',t=>{
 const answers=new Set(['parry','toll','drop','hurled','tumble','shove','brace','fall']);
 const doing=(part,T)=>{const {list}=part;let i=list.length-1;while(i>0&&T<list[i].at)i--;return list[i]};
 let sparks=0,met=0,answered=0;
 for(const scene of field.scenes)for(const e of scene.events){
  if(e.type!=='spark'||e.h>8||Math.abs(e.x)>72)continue;
  sparks++;
  const spot=field.flat(e.q,e.x),close=[];
  for(const part of scene.parts){
   if(part.flight||part.kind==='cantor'||!act(part,e.at,1.7))continue;
   if(Math.hypot(pose.position.x-spot.x,pose.position.z-spot.z)<13)close.push(part);
  }
  // Somebody's weapon is at its point of contact, to a twelfth of a second.
  const hits=close.filter(part=>{
   const a=doing(part,e.at+.13);
   if(!(contact[a.clip]>0)||a.clip==='parry')return false;
   const {seconds}=part.clips[a.clip],u=(e.at-a.at)*a.beat+a.u;
   return Math.abs(u%1-contact[a.clip])*seconds<.085;
  });
  if(hits.length)met++;
  if(close.some(part=>{const a=doing(part,e.at+.13);return answers.has(a.clip)&&a.at<=e.at+.13&&e.at-a.at<1.6&&hits.some(o=>o!==part&&(o.kind==='ferry')!==(part.kind==='ferry'))}))answered++;
 }
 t.diagnostic(sparks+' blows beside the road, '+met+' met their moment, '+answered+' were answered');
 assert.ok(sparks>400);
 assert.ok(met/sparks>.97,met+' of '+sparks);
 assert.ok(answered/sparks>.95,answered+' of '+sparks);
});

test('the note of a great bell bends the ranks away from it, and they stand up again',t=>{
 const up=new Vector3(),lean=(part,S)=>act(part,S,1.7)&&!part.list[part.now].lie?up.set(0,1,0).applyQuaternion(pose.quaternion):null;
 assert.ok(field.notes.length>=3);
 let here=0,bent=0,answered=0,most=0;
 for(const n of field.notes){
  const on=field.scenes.filter(one=>clock.at(one.from)<n.at+1&&clock.at(one.to)>n.at+note.life);
  for(const one of on)for(const part of one.parts){
   if(!fighter(part)||!act(part,n.at,1.7))continue;
   const far=Math.hypot(pose.position.x-n.x,pose.position.z-n.z);
   if(far>note.speed*note.life*.6||far<10)continue;
   const T=n.at+far/note.speed,before=lean(part,T-.4);
   if(before)assert.ok(before.y>.9999,'nobody moves before the note is there');
   const a=part.list[part.now];if(!lean(part,T+.25)||part.list[part.now]!==a||a.laps)continue;
   here++;
   const angle=Math.acos(Math.min(1,up.y))*180/Math.PI,way=up.x*(pose.position.x-n.x)+up.z*(pose.position.z-n.z);
   if(angle>4)bent++;if(pose.second==='brace'||pose.second==='ring')answered++;
   most=Math.max(most,angle);
   assert.ok(way>-1e-6,'they lean away from the bell');
   const after=lean(part,T+2.6);if(after)assert.ok(after.y>.9995,'and stand up again');
  }
 }
 t.diagnostic(here+' figures stand where a note passes, '+bent+' of them bend, by '+most.toFixed(0)+'° at most, '+answered+' brace or ring along');
 assert.ok(here>40&&bent>.8*here&&answered>10&&most<30);
});

test('the relief comes out of the light, and nobody is there before it opens',()=>{
 const squads=gates.map(()=>[]);
 for(const one of field.scenes)for(const part of one.parts){
  if(!(part.born>-99))continue;
  assert.equal(act(part,part.born-.01,1.7),false);
  assert.ok(act(part,part.born+.01,1.7));
  const i=gates.findIndex(([q,x])=>{const p=field.flat(q,x);return Math.hypot(p.x-pose.position.x,p.z-pose.position.z)<70});
  assert.ok(i>=0);squads[i].push(part);
 }
 for(const [i,[q,x,r,begin]] of gates.entries()){
  assert.ok(squads[i].length>8,squads[i].length+' come through gate '+i);
  const yaw=field.facing(q,x,askew),gate=field.flat(q,x),ahead=()=>(pose.position.x-gate.x)*Math.sin(yaw)+(pose.position.z-gate.z)*Math.cos(yaw),aside=()=>(pose.position.x-gate.x)*Math.cos(yaw)-(pose.position.z-gate.z)*Math.sin(yaw);
  for(const part of squads[i]){
   act(part,part.born,1.7);assert.ok(ahead()<-3,'they start behind the light');
   let S=part.born;while(ahead()<0){S+=.05;assert.ok(S<part.done);act(part,S,1.7)}
   // The light has to be wide open by then, right down to the ground.
   assert.ok(S>clock.at(begin+.008),'gate '+i+' is open when they come through');
   assert.ok(Math.abs(aside())<r*.6,'and they come through it, not past it');
  }
 }
});

test('every drive has a fight beside the road and one on the hills, on a wide screen and on a phone',t=>{
 const still=new Set(['stand','ready','lock','still','loom','held','rest','mute','parked','locked']),notes=[];
 for(const aspect of [16/9,390/844]){
  const camera=new PerspectiveCamera(60,aspect,1,1100),wide=aspect>1,screen=wide?'':' on a phone';let leastNear=Infinity,leastFar=Infinity;
  for(const [a,b] of drives){
   let moving=0,frames=0;
   for(let p=a+.001;p<b;p+=.003,frames++){
    assert.equal(lens(camera,p),'horizon');through(camera);
    let near=0,far=0;
    for(const one of on(p))for(const part of one.parts){
     if(!act(part,clock.at(p),1.7)||!view.containsPoint(pose.position))continue;
     const d=pose.position.distanceTo(camera.position);
     if(d<110){near++;if(!still.has(pose.clip))moving++}else if(d<700)far++;
    }
    assert.ok(near>=(wide?12:1),near+' figures near the road at '+p.toFixed(4)+screen);
    assert.ok(far>=(wide?45:35),far+' figures in the distance at '+p.toFixed(4)+screen);
    leastNear=Math.min(leastNear,near);leastFar=Math.min(leastFar,far);
   }
   // For a moment after the belfry falls they all stand and look, so this is
   // counted over the whole drive.
   assert.ok(moving/frames>=(wide?20:3),(moving/frames).toFixed(1)+' of them move between '+a+' and '+b+screen);
  }
  notes.push((wide?'wide':'phone')+': at least '+leastNear+' near and '+leastFar+' far');
 }
 t.diagnostic(notes.join(' · '));
});

test('an upright screen has people close to the lens where a wide one would cut them in half',()=>{
 const close=aspect=>{
  const {bank,camera,show}=theatre(aspect);let n=0;show(1.645);
  bank.traverseVisible(o=>{
   if(!o.isInstancedMesh||!o.geometry.attributes.play)return;
   for(let i=0,e=o.instanceMatrix.array;i<o.count;i++)if(Math.hypot(e[i*16+12]-camera.position.x,e[i*16+14]-camera.position.z)<34)n++;
  });
  return n;
 };
 assert.equal(close(16/9),0);assert.equal(close(1),0);assert.equal(close(390/844),5);
});

test('nobody goes out while a wing or a pole of theirs is still in the picture',()=>{
 const v=new Vector3();
 for(const [kind,r] of Object.entries(girth)){
  const {position,rig}=field.shapes[kind].near.geometry.attributes,{rows,clips}=field.rigs[kind],points=[];
  for(let i=0;i<position.count;i++)(points[Math.round(rig.getX(i))]??=[]).push(new Vector3().fromBufferAttribute(position,i));
  for(const [name,clip] of Object.entries(clips)){
   let far=0;
   for(let f=clip.start;f<=clip.start+clip.frames;f++)for(const [j,list] of points.entries())for(const p of list??[]){v.copy(p).applyMatrix4(rows[f][j]);far=Math.max(far,Math.hypot(v.x,v.y-.3*r,v.z))}
   assert.ok(far<=r,`the ball of a ${kind} is ${r}, but ${name} needs ${far.toFixed(2)}`);
  }
 }
});

test('one frame of the battle stays inside its budget of draws and triangles',t=>{
 const {group,camera,show}=theatre();
 let most=0,faces=0,where=0;
 for(let i=1329;i<=1889;i+=4){
  show(i/1000);group.updateMatrixWorld(true);through(camera);
  let draws=0,triangles=0;
  group.traverseVisible(o=>{
   if(o.isInstancedMesh&&/ · far$/.test(o.name))assert.ok(o.count<o.instanceMatrix.count,'somebody is turned away at '+i/1000);
   if(!o.isMesh||o.frustumCulled&&!view.intersectsObject(o))return;
   const {index,attributes:{position}}=o.geometry;
   draws++;triangles+=(index?.count??position.count)/3*(o.isInstancedMesh?o.count:o.geometry.instanceCount??1);
  });
  if(draws>most){most=draws;where=i/1000}
  faces=Math.max(faces,triangles);
 }
 t.diagnostic('at most '+most+' draws, at '+where+', and '+Math.round(faces)+' triangles with every spark and lamp');
 assert.ok(most<=130,most+' draws at '+where);
 assert.ok(faces<=260000,faces+' triangles');
});

test('with reduced motion every beat is one composed picture that does not move',()=>{
 const {bank,show,camera}=theatre();
 for(const [i,[from,S]] of stills.entries()){
  const to=stills[i+1]?.[0]??1.889,middle=(from+to)/2;
  assert.equal(secondAt(field,0,from+1e-6),S);assert.equal(secondAt(field,0,to-1e-6),S,'one picture until '+to);
  // The picture is one that a rider in full motion sees around here too.
  assert.ok(Math.abs(S-clock.at(middle))<9,'the still from '+from+' belongs to this part of the ride');
  // Around the lens nothing changes between two frames at rest.
  show(middle,0);const first=print(bank);show(middle,0);assert.deepEqual(print(bank),first);
  through(camera);
  let crowd=0;
  for(const one of on(middle))for(const part of one.parts)if(act(part,S,0)&&view.containsPoint(pose.position)&&pose.position.distanceTo(camera.position)<420)crowd++;
  assert.ok(crowd>=25,crowd+' figures in the still from '+from);
 }
 // The wall clock alone would have moved them.
 show(1.45,3);const moving=print(bank);show(1.45,3.4);assert.notDeepEqual(print(bank),moving);
});

test('the lighter quality modes leave people out whole, with their lamp and with their opponent',()=>{
 const {bank,show}=theatre(),counts={};
 const parts=field.scenes.flatMap(one=>one.parts);
 for(const part of parts){
  if(part.mate)assert.equal(part.rank,part.mate.rank,'a pair stays together');
  if(part.list&&part.list.some(a=>Math.abs(a.x)<40))assert.equal(part.rank,0,'whoever comes near the road is always there');
 }
 assert.ok(parts.filter(part=>part.rank>.4).length>500,'there is a crowd to thin');
 try{
  for(const mode of ['high','low','saver']){
   thin(mode);counts[mode]=0;
   for(const p of [1.392,1.51,1.612,1.65,1.7,1.87]){
    show(p);
    const bodies=[],lamps=bank.getObjectByName('Lamps and open mouths'),{spot}=lamps.geometry.attributes;
    bank.traverseVisible(o=>{if(o.isInstancedMesh&&o.geometry.attributes.play&&o.name!=='')for(let i=0;i<o.count;i++){const e=o.instanceMatrix.array,k=i*16;bodies.push([e[k+12],e[k+13],e[k+14],Math.hypot(e[k],e[k+1],e[k+2])])}});
    counts[mode]+=bodies.length;
    for(let i=0;i<lamps.geometry.instanceCount;i++){
     const x=spot.getX(i),y=spot.getY(i),z=spot.getZ(i);
     assert.ok(bodies.some(b=>Math.hypot(b[0]-x,b[1]-y,b[2]-z)<b[3]*(b[3]<2.5?30:4.6)),mode+' leaves a lamp in the air at '+p);
    }
   }
  }
 }finally{thin('auto')}
 assert.ok(counts.high>counts.low&&counts.low>counts.saver&&counts.saver>counts.high*.35,JSON.stringify(counts));
});

test('the ranks have elbow room, and nobody runs through anybody for long',t=>{
 const lying=new Set(['drop','hurled','fall','flung','rise','lend','drag']);let figures=0,inside=0;
 for(let S=.2;S<91;S+=.5){
  const p=clock.when(S),here=[];
  for(const one of on(p))for(const part of one.parts){
   if(!fighter(part)||!act(part,S,1.7)||lying.has(pose.clip))continue;
   const a=part.list[part.now],ahead=(a.q-p)*c.length;
   if(Math.abs(a.x)<60&&ahead<130&&ahead>-30)here.push([pose.position.x,pose.position.z]);
  }
  here.sort((a,b)=>a[0]-b[0]);figures+=here.length;
  for(let i=0;i<here.length;i++)for(let j=i+1;j<here.length&&here[j][0]-here[i][0]<1.3;j++)if(Math.hypot(here[i][0]-here[j][0],here[i][1]-here[j][1])<1.3)inside+=2;
 }
 t.diagnostic(figures+' figures near the rider, '+(100*inside/figures).toFixed(2)+'% within 1.3 m of another');
 assert.ok(figures>6000);
 assert.ok(inside/figures<.03,(100*inside/figures).toFixed(2)+'% stand inside somebody else');
});

// This is also the example to copy for a fight on another stretch of the story.
// It takes three things from outside: a ground, a clock and a scene.
const mix=(a,b,w)=>a+(b-a)*w;
// The ground says where the road runs and how high the field lies beside it. Its
// `place` writes the point into `out` and returns the slope there.
function meadow(from,to,n=120){
 const step=(to-from)/n,level=new Vector3(0,1,0);
 const rows=Array.from({length:n+1},(_,i)=>{const q=from+i*step,f=c.point(q),k=Math.hypot(f.forward.x,f.forward.z);return {q,x:f.p.x,y:f.p.y,z:f.p.z,rx:-f.forward.z/k,rz:f.forward.x/k,edge:f.width/2+1.9}});
 const at=q=>{const f=Math.max(0,Math.min(n-1e-4,(q-from)/step)),i=Math.floor(f);return [rows[i],rows[i+1],f-i]};
 return {rows,step,length:c.length,
  heading(q){const [a,b,w]=at(q);return Math.atan2(mix(a.rz,b.rz,w),-mix(a.rx,b.rx,w))},
  edge(q){const [a,b,w]=at(q);return mix(a.edge,b.edge,w)},
  place(q,x,out){const [a,b,w]=at(q);out.set(mix(a.x,b.x,w)+mix(a.rx,b.rx,w)*x,mix(a.y,b.y,w)-.6,mix(a.z,b.z,w)+mix(a.rz,b.rz,w)*x);return level}};
}
// The clock counts the seconds of the ride from the start of this stretch.
function seconds(from,to,pace,n=2000){
 const step=(to-from)/n,table=[0];for(let i=0;i<n;i++)table.push(table[i]+step*c.length/pace(from+(i+.5)*step));
 return {at(p){const f=Math.max(0,Math.min(n-1e-6,(p-from)/step)),i=Math.floor(f);return mix(table[i],table[i+1],f-i)},
  when(S){let i=0;while(i<n-1&&table[i+1]<=S)i++;return from+step*(i+Math.min(1,(S-table[i])/(table[i+1]-table[i])))}};
}
test('the armies fight on any other ground, on a clock of its own, and this battle never notices',t=>{
 const here=theatre();here.show(1.65);const before=print(here.bank);
 const field=meadow(.48,.6),stage=new Stage(field,c.length);
 stage.clock=seconds(.48,.6,tourPace); // before the first `play`
 const S=stage.clock.at(.53);
 stage.play('Elsewhere',{from:.5,to:.56},s=>{
  const d=drill(s),line=d.wall({at:[.534,-30],face:0,n:9,seed:2});
  d.charge(line,{crash:i=>S+.06*i,shove:S+1.4,seed:3});
  d.bout({at:[.531,26],face:90,from:S-6,until:S+6,seed:1});
  d.storm(d.mob({at:[.545,60],face:180,count:24,seed:4}),{at:S-4,to:[.533,44],seed:5});
  d.wagon(3,{path:[[.52,-40],[.528,-42]],at:S-8,lock:S-1,seed:6});
  s.fly('rasp',0,4,[[S-4,.55,80,40],[S,.532,10,16],[S+4,.52,-80,40]],[[0,'glide']]).shadow=true;
  s.event('ring',S,.545,-90,{h:14});s.event('fire',S-20,.532,38,{until:S+20,size:1.2});
 });
 const {parts}=stage.scenes[0];for(const part of parts)measure(part);
 const root=new Group(),show=war({parent:root,ground:field,light:groundMaterial().uniforms,course:c,stage});
 show(1.7,.53);const first=print(root);
 let draws=0,triangles=0;
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  const {index,attributes:{position}}=o.geometry,n=o.isInstancedMesh?o.count:o.geometry.instanceCount??1;
  if(n){draws++;triangles+=(index?.count??position.count)/3*n}
 });
 t.diagnostic(parts.length+' bodies and machines, '+draws+' draws, '+Math.round(triangles)+' triangles');
 assert.ok(parts.length>50&&draws<=14&&triangles<40000);
 for(const part of parts)if(!part.flight)for(const a of part.list)assert.ok(Math.abs(a.x)>field.edge(a.q)&&Math.abs(a.x+a.dx*(a.n||1))>field.edge(a.q+a.dq*(a.n||1)),'nobody steps on the road');
 show(1.7,.55);assert.notDeepEqual(print(root),first,'it moves with the ride');
 show(1.7,.53);assert.deepEqual(print(root),first,'and one distance is one picture');
 show(1.7,.47);let left=0;root.traverseVisible(o=>{if(o.isMesh)left++});assert.equal(left,0,'outside its scene nothing is drawn');
 here.show(1.65);assert.deepEqual(print(here.bank),before);
});
