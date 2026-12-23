// The Silt Union against the undertow machines beside the second lap.
import assert from 'node:assert/strict';
import test from 'node:test';
import {setFlagsFromString} from 'node:v8';
import {runInNewContext} from 'node:vm';
import {Color,Frustum,Group,Matrix4,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {clearSpots} from '../vector-tide/spots.mjs';
import {dispose} from '../vector-tide/world.mjs';
import {Race} from '../vector-tide/race.mjs';
import {pilots} from '../vector-tide/ships.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {thin} from '../vector-tide/tune.mjs';
import {joints} from '../vector-tide/crowd.mjs';
import {tourPace} from '../vector-tide/route-doom.mjs';
import {battleground,groundMaterial,lay} from '../vector-tide/war-ground.mjs';
import {raise,secondAt,war} from '../vector-tide/war.mjs';
import {act,bone,clockwork,girth,looks,note,pose} from '../vector-tide/war-field.mjs';
import {askew,gates,stills} from '../vector-tide/war-scenes.mjs';
import {contact,drill} from '../vector-tide/war-drill.mjs';
import {harbours,outward} from '../vector-tide/finale-harbours.mjs';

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
// The war without the rest of the story, on a stage and a field of light of its own.
function alone(options={}){
 const parent=new Group(),light=groundMaterial().uniforms,stage=raise(ground,c.length);
 return {parent,light,stage,show:war({parent,ground,stage,light,course:c,...options})};
}
// Where a joint is in the pose that was just struck, worked out from the baked rows the way the
// shader of a crowd does it: both clips, and how much of the second.
const row=(rig,clip,u)=>{const k=rig.clips[clip];return k.start+k.frames*(k.loop?u-Math.floor(u):Math.max(0,Math.min(1,u)))};
const baked=(out,rig,f,j)=>{const i=Math.floor(f),w=f-i,a=rig.rows[i][j].elements,b=(rig.rows[i+1]??rig.rows[i])[j].elements;for(let k=0;k<16;k++)out[k]=a[k]+(b[k]-a[k])*w};
const two=new Float64Array(16);
function joint(out,rig,j,f=row(rig,pose.clip,pose.u),g=pose.second?row(rig,pose.second,pose.v):0,blend=pose.second?pose.blend:0){
 baked(out.elements,rig,f,j);
 if(blend){baked(two,rig,g,j);for(let k=0;k<16;k++)out.elements[k]+=(two[k]-out.elements[k])*blend}
 return out;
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
// in joint space. So every figure is posed here for real, point by point: five times a second,
// wherever one move goes over into the next, in every still, and frame by frame around the
// moment at which somebody comes closest.
test('no suit, gun pod, wing or beam ever enters the space over the road',t=>{
 const hulls=new Map(),one=new Matrix4(),place=new Matrix4(),size=new Vector3(),v=new Vector3(),d=new Vector3(),flat=new Vector3();
 const hull=part=>{
  const id=part.kind+part.look;let h=hulls.get(id);if(h)return h;
  const shape=field.shapes[part.kind],{position,rig}=shape.near.geometry.attributes,worn=(shape.looks??looks[part.kind])[part.look].wear??[],points=[];
  for(let i=0;i<position.count;i++){const wear=Math.round(rig.getW(i));if(!wear||worn.includes(wear))(points[Math.round(rig.getX(i))]??=[]).push(new Vector3().fromBufferAttribute(position,i))}
  h=points.map(list=>{const low=new Vector3(Infinity,Infinity,Infinity),high=low.clone().negate();for(const p of list){low.min(p);high.max(p)}return {list,box:Array.from({length:8},(_,i)=>new Vector3(i&1?high.x:low.x,i&2?high.y:low.y,i&4?high.z:low.z))}});
  hulls.set(id,h);return h;
 };
 let tested=0,near=Infinity;
 // How far outside the space somebody stays at that second, in metres (Infinity: well away).
 function gap(scene,part,S,t=1.7){
  if(!act(part,S,t))return Infinity;
  const {rig}=field.shapes[part.kind].near,shape=hull(part),[q,x]=field.back(pose.position.x,pose.position.z,part.flight?part.first:part.list[part.now].q,flat);
  if(Math.abs(x)>ground.edge(q)+part.reach*1.3||part.flight&&pose.position.y-field.flat(q,x,flat).y>11+part.reach)return Infinity;
  place.compose(pose.position,pose.quaternion,size.setScalar(part.scale));
  const f=row(rig,pose.clip,pose.u),g=pose.second?row(rig,pose.second,pose.v):0,blend=pose.second?pose.blend:0;
  let least=Infinity;
  for(const [j,h] of shape.entries()){
   if(!h)continue;
   joint(one,rig,j,f,g,blend).premultiply(place);tested++;
   if(!h.box.some(p=>{v.copy(p).applyMatrix4(one);return Math.abs(field.back(v.x,v.z,q,flat)[1])<ground.edge(q)+4}))continue;
   for(const p of h.list){
    v.copy(p).applyMatrix4(one);
    const [q1,x1]=field.back(v.x,v.z,q,flat),road=c.point(q1),half=road.width/2+1.38;
    d.subVectors(v,road.p);const side=Math.abs(d.dot(road.right)),up=d.dot(road.up);
    if(up<11&&up>-.5)least=Math.min(least,side-half);
    assert.ok(Math.abs(x1)>half+2||side>=half||up>=11||up<=-.5,`${scene.name}: a ${part.kind} at ${clock.when(S).toFixed(4)} holds something ${(half-side).toFixed(2)} m inside, ${up.toFixed(1)} m up (${pose.clip})`);
   }
  }
  near=Math.min(near,least);
  return least;
 }
 let turns=0,passes=0;
 for(const scene of field.scenes)for(const part of scene.parts){
  const from=clock.at(scene.from),to=clock.at(scene.to);let least=Infinity,when=0;
  for(let S=from+.2*((part.seed*7)%1);S<=to;S+=.2){const d=gap(scene,part,S);if(d<least){least=d;when=S}}
  // Where one move goes over into the next: right before, right after, and half way.
  for(const a of part.flight?part.moves:part.list)for(const S of [a.at-.004,a.at+.004,a.at+(a.mix??.4)/2,a.at+(a.mix??.4)])if(S>=from&&S<=to){turns++;const d=gap(scene,part,S);if(d<least){least=d;when=S}}
  for(const [i,[start,S]] of stills.entries())if(start<scene.to&&(stills[i+1]?.[0]??1.889)>scene.from)gap(scene,part,S,0);
  if(least<4){passes++;for(let S=Math.max(from,when-.2);S<=Math.min(to,when+.2);S+=1/60)gap(scene,part,S)}
 }
 t.diagnostic(tested+' posed joints, '+turns+' changes of a move, '+passes+' close passes frame by frame, the nearest one '+near.toFixed(2)+' m outside the space');
 assert.ok(tested>200000&&turns>20000&&passes>8);
});

// What is thrown and shot is worked out in a shader, so no scan of the scene ever sees where it is.
test('no shell, clod, shield or shard flies through the space over the road',t=>{
 const {stage,parent}=alone(),at=new Matrix4(),v=new Vector3(),d=new Vector3(),flat=new Vector3();
 let shells=0,pieces=0,near=Infinity,low=Infinity;
 // `r` is how far it reaches from its middle.
 function check(what,x,y,z,r,q){
  const [q1,x1]=stage.back(x,z,q,flat);
  if(Math.abs(x1)>40)return q1;
  const road=c.point(q1),half=road.width/2+1.38;
  d.set(x,y,z).sub(road.p);const side=Math.abs(d.dot(road.right))-r-half,up=d.dot(road.up)-r;
  if(up<11)near=Math.min(near,side);else if(side<0)low=Math.min(low,up);
  assert.ok(side>=1||up>=11,`${what} at ${q1.toFixed(4)} is ${side.toFixed(2)} m from the rail and ${up.toFixed(1)} m up`);
  return q1;
 }
 for(const scene of stage.scenes)for(const mesh of scene.effects){
  const g=mesh.geometry.attributes,middle=(scene.from+scene.to)/2;
  if(mesh.isInstancedMesh){
   const reach=[];for(let i=0;i<g.shape.count;i++){const k=g.shape.getX(i);reach[k]=Math.max(reach[k]??0,v.fromBufferAttribute(g.position,i).length())}
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,at);
    const scale=v.setFromMatrixColumn(at,0).length(),r=reach[g.kind.getX(i)]*scale,rest=g.thrown.getW(i),e=at.elements;let q=middle;pieces++;
    // The guess for the lap: `back` finds its way from any place on this stretch.
    for(let k=0;k<4;k++)q=stage.back(e[12],e[14],q,flat)[0];
    for(let s=rest;s>-.016;s-=.016){
     const a=Math.max(0,s);
     q=check('a '+['clod','shield','hat','shard'][g.kind.getX(i)]+' of '+scene.name,e[12]+g.thrown.getX(i)*(a-rest),e[13]+g.thrown.getY(i)*(a-rest)-8.5*(a*a-rest*rest),e[14]+g.thrown.getZ(i)*(a-rest),r,q);
     // Whatever is far out stays far out.
     if(s===rest&&Math.abs(stage.back(e[12],e[14],q,flat)[1])>40+Math.hypot(g.thrown.getX(i),g.thrown.getZ(i))*rest)break;
    }
   }
  }else if(/^Sparks and shells/.test(mesh.name))for(let i=0;i<mesh.geometry.instanceCount;i++){
   const kind=g.tint.getW(i);if(kind<3.5||kind>4.5)continue;
   const life=g.flow.getW(i),r=g.form.getX(i)*.5;let q=middle;shells++;
   for(let k=0;k<4;k++)q=stage.back(g.born.getX(i),g.born.getZ(i),q,flat)[0];
   for(let a=0;a<=life;a+=.016)q=check('a shell of '+scene.name,g.born.getX(i)+g.flow.getX(i)*a,g.born.getY(i)+g.flow.getY(i)*a-.5*g.form.getZ(i)*a*a,g.born.getZ(i)+g.flow.getZ(i)*a,r,q);
  }
 }
 clearSpots();dispose(parent);
 t.diagnostic(shells+' points of light behind shells and '+pieces+' thrown pieces, the nearest '+near.toFixed(2)+' m from the space over the road, the lowest over it '+low.toFixed(1)+' m up');
 assert.ok(shells>100&&pieces>800);
});

test('both sides fire across the slope and the remaining close hits are answered',t=>{
 const pulses=field.scenes.flatMap(scene=>scene.events.filter(e=>e.type==='pulse'));
 for(const colour of [0,2]){
  const shots=pulses.filter(e=>e.rgb[colour]===1);
  assert.ok(shots.length>200,'sustained fire from each side');
  for(const e of shots){
   assert.ok(e.x*e.to[1]>0,'no low fire across the road');
   const speed=field.stretch(e.q,e.x,e.to[0],e.to[1])/e.span;
   assert.ok(speed>5&&speed<210,'a pulse travels at '+speed);
  }
 }
 t.diagnostic(pulses.length+' shots');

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
 assert.ok(sparks>0);
 assert.ok(met/sparks>.97,met+' of '+sparks);
 assert.ok(answered/sparks>.95,answered+' of '+sparks);
});

test('a pressure wave bends nearby figures away from it, and they stand up again',t=>{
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
 // The four gates of the relief, and the four of the other harbours higher up. The light has
 // to be wide open from `open` on, right down to the ground.
 const lights=[...gates.map(([q,x,r,begin],name)=>({name,q,x,r,yaw:field.facing(q,x,askew),open:clock.at(begin+.008)})),
  ...harbours.map(h=>({name:h.name,q:h.at,x:h.x,r:h.r,yaw:outward(field,h),open:h.opens[1]}))];
 const squads=new Map(lights.map(({name})=>[name,[]]));
 for(const one of field.scenes)for(const part of one.parts){
  if(!(part.born>-99))continue;
  assert.equal(act(part,part.born-.01,1.7),false);
  assert.ok(act(part,part.born+.01,1.7));
  const light=lights.find(o=>o.name===part.gate),gate=field.flat(light.q,light.x);
  assert.ok(Math.hypot(gate.x-pose.position.x,gate.z-pose.position.z)<70);squads.get(light.name).push(part);
 }
 for(const {name,q,x,r,yaw,open} of lights){
  const squad=squads.get(name);
  assert.ok(squad.length>8,squad.length+' come through gate '+name);
  const gate=field.flat(q,x),ahead=()=>(pose.position.x-gate.x)*Math.sin(yaw)+(pose.position.z-gate.z)*Math.cos(yaw),aside=()=>(pose.position.x-gate.x)*Math.cos(yaw)-(pose.position.z-gate.z)*Math.sin(yaw);
  for(const part of squad){
   act(part,part.born,1.7);assert.ok(ahead()<-3,'they start behind the light');
   let S=part.born;while(ahead()<0){S+=.05;assert.ok(S<part.done);act(part,S,1.7)}
   assert.ok(S>open,'gate '+name+' is open when they come through');
   assert.ok(Math.abs(aside())<r*.6,'and they come through it, not past it');
  }
 }
});

test('the slopes are active on every drive and leave the foreground clear for rescues',t=>{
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
     if(d<110)near++;else if(d<700)far++;
     if(d<420&&!still.has(pose.clip))moving++;
    }
    assert.ok(far+near>=(wide?57:36),'a shooting group or aircraft in frame at '+p.toFixed(4)+screen);
    assert.ok(far>=(wide?45:35),far+' figures in the distance at '+p.toFixed(4)+screen);
    leastNear=Math.min(leastNear,near);leastFar=Math.min(leastFar,far);
   }
   assert.ok(moving/frames>=(wide?20:3),(moving/frames).toFixed(1)+' of them move between '+a+' and '+b+screen);
  }
  notes.push((wide?'wide':'phone')+': at least '+leastNear+' near and '+leastFar+' far');
 }
 t.diagnostic(notes.join(' · '));
});

test('no bystanders crowd the field close-up on either phone or desktop',()=>{
 const close=aspect=>{
  const {bank,camera,show}=theatre(aspect);let n=0;show(1.645);
  bank.traverseVisible(o=>{
   if(!o.isInstancedMesh||!o.geometry.attributes.play)return;
   for(let i=0,e=o.instanceMatrix.array;i<o.count;i++)if(Math.hypot(e[i*16+12]-camera.position.x,e[i*16+14]-camera.position.z)<34)n++;
  });
  return n;
 };
 assert.equal(close(16/9),0);assert.equal(close(1),0);assert.equal(close(390/844),0);
});

test('nobody goes out while a wing or a pod of theirs is still in the picture',()=>{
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
 assert.ok(most<=120,most+' draws at '+where);
 assert.ok(faces<=251000,faces+' triangles');
});

test('there is room for every lamp and every shadow that somebody asks for, on any screen',t=>{
 const most={};
 for(const aspect of [21/9,844/390,16/9,390/844]){
  const {bank,show}=theatre(aspect),pools=['Lamps and open mouths','Shade under the armies','Lamplight on the ground'].map(name=>bank.getObjectByName(name));
  for(const still of [false,true])for(let p=1.5305;p<1.86;p+=.0035){
   show(p,still?0:p*161);
   for(const {name,visible,userData:{asked},geometry} of pools)if(visible){
    most[name]=Math.max(most[name]??0,asked);
    assert.equal(geometry.instanceCount,asked,`${name}: ${asked} are asked for at ${p.toFixed(4)} on ${aspect.toFixed(2)}`);
   }
  }
 }
 t.diagnostic(Object.entries(most).map(([name,n])=>name+' '+n).join(', '));
 assert.equal(Object.keys(most).length,3);
 assert.ok(most['Lamps and open mouths']>400&&most['Shade under the armies']>400);
 // Only the crews still have suit lights. The machine gun strips are high.
 assert.ok(most['Lamplight on the ground']>0);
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

test('the crews have elbow room, and nobody runs through anybody for long',t=>{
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

test('in a still nobody whom the rider can see is caught in the middle of a blow',t=>{
 // Whoever strikes, and whoever takes it on the shield, up to 62 m from the lens. Further away
 // they are smaller than a finger's breadth on any screen.
 const blows=new Set(['spear','reap','beacon','shove','parry','fell','prod','whirl','slam']),head=new Vector3();let quiet=Infinity,looks=0;
 for(const [i,[from,S]] of stills.entries()){
  const to=stills[i+1]?.[0]??1.889,striking=field.scenes.filter(one=>one.from<to&&one.to>from).flatMap(one=>one.parts.map(part=>[one,part])).filter(([,part])=>!part.flight&&act(part,S,0)&&blows.has(pose.clip)).map(([one,part])=>{
   act(part,S,0);const {seconds,loop}=part.clips[pose.clip],off=Math.abs((loop?pose.u-Math.floor(pose.u):pose.u)-contact[pose.clip])*seconds;
   return {one,clip:pose.clip,off,at:pose.position.clone().setY(pose.position.y+1.5*part.scale)};
  });
  for(const aspect of [16/9,390/844,844/390]){
   const camera=new PerspectiveCamera(60,aspect,1,1100);
   for(let p=from+1e-5;p<to;p+=.0005){
    lens(camera,p);through(camera);
    for(const {one,clip,off,at} of striking){
     if(p<one.from||p>=one.to||one.tall&&aspect>.75)continue;
     const near=head.copy(at).distanceTo(camera.position);if(near>62||!view.containsPoint(head))continue;
     looks++;quiet=Math.min(quiet,off);
     assert.ok(off>.065,`at ${p.toFixed(4)} somebody ${near.toFixed(0)} m from the lens stands in “${clip}”, ${off.toFixed(3)} s from the blow (${one.name})`);
    }
   }
  }
 }
 t.diagnostic(looks+' looks at somebody with a weapon up: the closest any of them comes to a blow is '+quiet.toFixed(3)+' s');assert.ok(looks>500);
});

test('the turbine light and both ends of the tow line follow every joint during a change of pose',t=>{
 const {stage,parent,show}=alone({far:null}),{clock}=stage,world=new Matrix4(),size=new Vector3(),one=new Matrix4(),links=parent.getObjectByName('Chains on the cantor'),link=new Vector3();
 const held=({part,name,x,y,z},S,out)=>{
  const {rig}=stage.shapes[part.kind].near;act(part,S,10);
  return out.set(x,y,z).applyMatrix4(joint(one,rig,rig.names.indexOf(name))).applyMatrix4(world.compose(pose.position,pose.quaternion,size.setScalar(part.scale)));
 };
 // Twice during every change of a move, and at the second at which it was found.
 const changes=(part,from,to)=>[clock.at(1.4677783),...part.list.slice(1).flatMap(a=>[a.at+a.mix*.2,a.at+a.mix*.5])].filter(S=>S>from&&S<to);
 let lights=0,ends=0,worst=0;const spot=new Vector3(),other=new Vector3();
 for(const scene of stage.scenes){
  for(const bell of scene.bells){

   const from=clock.at(scene.from)+.01,to=Math.min(clock.at(scene.to),bell.part.dark+1.5),every=[];
   for(let S=from;S<to;S+=.16)every.push(S);
   for(const S of [...changes(bell.part,from,to),...every]){
    const p=clock.when(S);show(10,p);if(bell.loose)bell.loose.mouth(clock.at(p),10,spot);else held(bell,clock.at(p),spot);lights++;
    const off=spot.distanceTo(bell.beam.position);worst=Math.max(worst,off);
    assert.ok(off<.01,`a light is ${off.toFixed(2)} m off its bell at ${p.toFixed(7)}`);
   }
  }
  for(const chain of scene.chains)for(const S of [...changes(chain.from.part,chain.at+chain.throw,chain.until),...changes(chain.to.part,chain.at+chain.throw,chain.until),...Array.from({length:40},(_,i)=>chain.at+chain.throw+(chain.until-chain.at-chain.throw)*i/40)]){
   const p=clock.when(S),T=clock.at(p);show(10,p);held(chain.from,T,spot);held(chain.to,T,other);
   for(const w of [.5/chain.links,1-.5/chain.links]){
    // What the slack takes off a link is worked out as the game does it.
    const want=spot.clone().lerp(other,w);want.y-=chain.slack(T)*4*w*(1-w);let off=Infinity;
    for(let i=0;i<links.count;i++){links.getMatrixAt(i,one);off=Math.min(off,link.setFromMatrixPosition(one).distanceTo(want))}
    ends++;worst=Math.max(worst,off);
    assert.ok(off<.01,`the end of a chain is ${off.toFixed(2)} m off at ${p.toFixed(7)}`);
   }
  }
 }
 clearSpots();dispose(parent);
 t.diagnostic(lights+' looks at a light and '+ends+' at the end of a chain, at most '+worst.toFixed(4)+' m off');
 assert.ok(lights>30&&ends>8);
});

test('whoever leaves the battle leaves no light behind on the ground',()=>{
 const {light,stage,parent,show}=alone(),bright=()=>light.tint.value.reduce((sum,{r,g,b})=>sum+r+g+b,0),rings=()=>light.ring.value.reduce((sum,{w})=>sum+w,0);
 for(const p of [1.58,...stage.notes.map(n=>stage.clock.when(n.at+1))]){
  show(8,p);assert.ok(bright()+rings()>.2,'something burns at '+p);
  show(8,1.3);assert.equal(bright(),0,'the fires of '+p+' are out');assert.equal(rings(),0,'and so is the ring of a bell');
 }
 show(8,stage.clock.when(stage.notes[0].at+1));assert.ok(rings()>0);
 clearSpots();dispose(parent);
});

test('two battles on one page never touch what the other one shows',()=>{
 // Everything that a shader of this battle reads, down to the earth that is thrown.
 const read=({parent})=>{
  const out={};let n=0;
  parent.traverse(o=>{
   if(!o.material)return;
   const shader={uniforms:{...o.material.uniforms},vertexShader:'',fragmentShader:''};
   if(/^Thrown/.test(o.name))o.material.onBeforeCompile(shader);
   for(const [key,{value}] of Object.entries(shader.uniforms))out[o.name+' '+n+' '+key]=value?.toArray?.()??(Array.isArray(value)?value.map(v=>v.toArray()):value);
   n++;
  });
  return out;
 };
 const one=alone({sky:{haze:{value:new Color(.3,.2,.4)}}}),other=alone({sky:{haze:{value:new Color(.1,.6,.2)}},night:()=>.25});
 one.show(3,1.6305);const first=read(one);
 assert.ok(Object.keys(first).some(key=>/^Thrown.* S$/.test(key)),'the thrown earth has a clock');
 other.show(48,1.34);assert.deepEqual(read(one),first,'the first one has not ticked, so nothing in it has changed');
 assert.notDeepEqual(read(other),first);
 one.show(3,1.6305);assert.deepEqual(read(one),first);
 clearSpots();dispose(one.parent);dispose(other.parent);
});

test('a battle that is over can leave the memory',async()=>{
 setFlagsFromString('--expose_gc');const gc=runInNewContext('gc');
 // In functions of their own, so that nothing in here holds on to them.
 const fight=()=>{
  const {stage,parent,show}=alone();
  // While the note of a bell runs through the ranks.
  show(3,stage.clock.when(stage.notes[0].at+1));show(3,1.3);clearSpots();dispose(parent);
  return [new WeakRef(stage),new WeakRef(parent)];
 };
 const story=()=>{
  const {group,bank,show}=theatre();
  for(const p of [1.35,1.4,1.45,1.58,1.65,1.7,1.85,1.875])show(p);
  clearSpots();dispose(group);
  return [new WeakRef(bank),new WeakRef(group)];
 };
 for(const [name,leave] of Object.entries({fight,story})){
  const left=leave();
  for(let i=0;i<12&&left.some(one=>one.deref());i++){await new Promise(done=>setTimeout(done,10));gc()}
  assert.deepEqual(left.map(one=>!!one.deref()),[false,false],'the '+name+' is still held by something');
 }
});

test('a clock runs from its first lap to its last, however long or short it is',()=>{
 for(const [from,to] of [[.48,.60004],[.5,.50003],[.2,.20005],[.48,.6],[1.29,1.95]]){
  const time=clockwork(c.length,{pace:()=>25,from,to,start:from}),all=(to-from)*c.length/25;
  assert.equal(time.at(from),0);assert.ok(Math.abs(time.at(to)-all)<1e-9,`${from}–${to} lasts ${time.at(to)} s instead of ${all}`);
  assert.equal(time.when(time.at(to)),to,'the last second is at the last lap');assert.equal(time.when(all+9),to);assert.equal(time.when(-9),from);
  for(const w of [.1,.5,.9])assert.ok(Math.abs(time.when(time.at(from+(to-from)*w))-(from+(to-from)*w))<1e-12);
 }
 // The seconds of this battle, as they were when its blows were set down.
 for(const [p,S] of [[1.3,-9.302595912296823],[1.381,12.756379409440736],[1.45,22.868053620581072],[1.55,37.21870067221678],[1.606,45.25506302113277],[1.7046,58.568127220634004],[1.775,65.94741031402066],[1.847,80.62946481000523],[1.889,91.53188109209566]])
  assert.ok(Math.abs(clock.at(p)-S)<1e-9,p+' is at '+clock.at(p)+' and not at '+S);
});

// This is also the example to copy for a fight on another stretch of the story. It
// brings a field, a clock, a list of scenes and a few stills of its own. Any other
// ground will do as well, if it has what `battleground` returns: `rows`, `step` and
// `length`, and `heading`, `edge` and `place`, which answers from drawn triangles.
test('the armies fight on any other ground, on a clock of its own, and this battle never notices',t=>{
 const here=theatre();here.show(1.65);const before=print(here.bank);
 const laps=[.48,.6],time=clockwork(c.length,{pace:tourPace,from:laps[0],to:laps[1],start:laps[0]}),S=time.at(.53);
 assert.ok(Math.abs(time.at(laps[0]))<1e-9&&Math.abs(time.when(S)-.53)<1e-6);
 const list=[['Elsewhere',{from:.5,to:.56},s=>{
  const d=drill(s),line=d.wall({at:[.534,-30],face:0,n:9,seed:2});
  d.charge(line,{crash:i=>S+.06*i,shove:S+1.4,seed:3});
  d.bout({at:[.531,26],face:90,from:S-6,until:S+6,seed:1});
  d.storm(d.mob({at:[.545,60],face:180,count:24,seed:4}),{at:S-4,to:[.533,44],seed:5});
  d.wagon(3,{path:[[.52,-40],[.528,-42]],at:S-8,lock:S-1,seed:6});
  s.fly('rasp',0,4,[[S-4,.55,80,40],[S,.532,10,16],[S+4,.52,-80,40]],[[0,'glide']]).shadow=true;
  s.event('ring',S,.545,-90,{h:14});s.event('fire',S-20,.532,38,{until:S+20,size:1.2});
 }]],stills=[[.5,S-2],[.52,S]];
 const land=new Group(),kit={node(parent,x,y,z,name){const g=new Group();g.name=name;parent.add(g);return g}};
 let stage;
 const {ground:field,light}=lay(kit,c,land,'Another field',{laps,pieces:16,rough:.4,crest:()=>30,dips:[[.545,1,30,60,20,-1]],
  level:{0:-.6,21:-.6,26:-.5,33:0,42:1,54:2,70:3,92:5,118:9,150:14,188:20},
  paint:{mud:0x3c4a2e,ash:0x5a6a3c,shade:0x26321f,slope:0x44562f,rock:0x5d6248,rim:0x8a8a5c,lit:0xc9b46a}},
  (store,ground)=>{stage=raise(ground,c.length,{list,clock:time,stills})});
 let sheets=0;land.traverse(o=>{sheets+=!!o.isMesh});
 assert.ok(sheets>=4&&sheets<=8&&field.laps===laps);
 assert.equal(secondAt(stage,0,.51),S-2);assert.equal(secondAt(stage,0,.55),S);assert.equal(secondAt(stage,1,.55),time.at(.55));
 const {parts}=stage.scenes[0],root=new Group(),show=war({parent:root,ground:field,light,course:c,stage,night:()=>0,far:null});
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
