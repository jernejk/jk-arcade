// Sunwell: patrols and trams in the basin, the Amberline against the Raspwheels, the light that
// takes half of them, and the glass beads of the acacia. Story distance .39 to .72.
import assert from 'node:assert/strict';
import test from 'node:test';
import {setFlagsFromString} from 'node:v8';
import {runInNewContext} from 'node:vm';
import {Box3,Fog,Frustum,Group,Matrix4,OrthographicCamera,PerspectiveCamera,Raycaster,Scene,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {Race} from '../vector-tide/race.mjs';
import {pilots} from '../vector-tide/ships.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {doomMarks} from '../vector-tide/route-doom.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {thin} from '../vector-tide/tune.mjs';
import {joints} from '../vector-tide/crowd.mjs';
import {batch,dispose} from '../vector-tide/world.mjs';
import {clearSpots} from '../vector-tide/spots.mjs';
import {act,bone,pose} from '../vector-tide/war-field.mjs';
import {land,passes,raise,reach,spans,stills} from '../vector-tide/vigil-field.mjs';
import {berth,falls,towers} from '../vector-tide/vigil-landing.mjs';
import {leave,mouth} from '../vector-tide/vigil-rest.mjs';

const c=createDoomVisit(),ground=land(c),field=raise(ground,c.length),{clock}=field,[guard,landing]=field.scenes,snap=clock.at(doomMarks.snap);
const race=new Race(c,pilots,{laps:1,format:'tour',solo:true}),guide=new Guide(race,true);
function lens(camera,p){
 race.me.s=p*c.length;race.me.x=0;
 const {shot}=guide;
 if(shot.kind==='landmark')landmarkCamera(camera,shot.stop,shot.t);else pilotCamera(camera,c,race.me,shot);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 return shot.kind;
}
const view=new Frustum(),both=new Matrix4(),through=camera=>view.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
const places=['Sunwell · company','Sunwell · mouth of the mine','Sunwell · basin'],earth='Sunwell · granite and grass';
// The ground is one body of many sheets. Which of them are there at all, and which of those the
// last picture drew.
const sheets=mesh=>{const {open,starts}=mesh.userData,{start,count}=mesh.geometry.drawRange;return {open:[...open],all:starts.length-1,drawn:[starts.indexOf(start),starts.indexOf(start+count)]}};
function theatre(aspect=16/9,scene){
 const group=new Group(),camera=new PerspectiveCamera(60,aspect,1,1100),draw=c.scenery({course:c,group,camera,scene,random:rand(c.seed)});
 const find=name=>{const o=group.getObjectByName(name);assert.ok(o,'there is a '+name);return o},ours=places.map(find);
 return {group,camera,find,ours,show(p,t=p*161){lens(camera,p);draw(t,1/60,{s:p*c.length})}};
}
const shown=node=>{for(let o=node;o;o=o.parent)if(!o.visible)return false;return true};
// Everything of ours that goes to the graphics card for one frame: who stands where in which
// pose, what shines, where the light has got to.
const plain=v=>typeof v==='number'?[v]:Array.isArray(v)?v.flatMap(plain):v?.isTexture||!v?.toArray?[]:v.toArray();
// The fires and the rings that shine on the ground.
function shining({find}){const shader={uniforms:{},vertexShader:'',fragmentShader:''};find(earth).material.onBeforeCompile(shader);return shader.uniforms}
function print(stage){
 const {ours}=stage,{pool,tint,ring}=shining(stage),out={rings:plain(ring.value),lights:tint.value.map((c,i)=>c.r+c.g+c.b>0?[...plain(pool.value[i]),...plain(c)]:[])};let n=0;
 for(const root of ours){
  root.updateMatrixWorld(true);
  root.traverseVisible(o=>{
   if(!o.isMesh)return;
   const {attributes}=o.geometry,put=(key,a,count=a.count)=>{out[n+++' '+o.name+' '+key]=a.array.slice(0,count*a.itemSize)};
   out[n+++' '+o.name+' at']=o.matrixWorld.toArray();
   if(o.isInstancedMesh){put('matrix',o.instanceMatrix,o.count);if(o.instanceColor)put('color',o.instanceColor,o.count);for(const key of ['play','spent','pressure'])if(attributes[key])put(key,attributes[key],o.count)}
   else if(attributes.spot){put('spot',attributes.spot,o.geometry.instanceCount);put('tone',attributes.tone,o.geometry.instanceCount)}
   if(o.name==='Front of light')put('front',attributes.position);
   if(o.userData.open)out[n+++' '+o.name+' open']=plain(o.userData.open);
   for(const [key,{value}] of Object.entries(o.material.uniforms??{}))out[n+++' '+o.name+' '+key]=plain(value);
  });
 }
 return out;
}
// The matrices of every visible copy of the meshes with this name.
function copies({group},name){
 const list=[];group.traverse(o=>{if(o.isInstancedMesh&&o.name===name&&shown(o))for(let i=0;i<o.count;i++){const m=new Matrix4();o.getMatrixAt(i,m);list.push([o,m,i])}});
 return list;
}

test('the stand cuts straight to the ridge without a return to the road',()=>{
 for(const aspect of [16/9,390/844]){
  const camera=new PerspectiveCamera(60,aspect,1,1100);
  for(let p=.584;p<=.595;p+=.0002)assert.equal(lens(camera,p),'landmark','shot at '+p);
 }
});

test('the basin runs on the time of the ride itself, so every distance has one second',()=>{
 let before=-Infinity;
 for(let p=.39;p<.705;p+=.0005){const S=clock.at(p);assert.ok(S>before,'time only goes forward');before=S;assert.ok(Math.abs(clock.when(S)-p)<1e-6)}
 assert.ok(Math.abs(clock.at(.545))<1e-9);
 const race=new Race(c,pilots,{laps:1,format:'tour',solo:true}),a=race.me,marks=[.398,.45,.492,.53,.5615,.5935,doomMarks.snap,.638,.66,.68,.7035],seen=[];
 a.s=.39*c.length;a.speed=34;
 for(let i=0;seen.length<marks.length;i++){assert.ok(i<4000);race.flyby(a,1/60,true);if(a.s>=marks[seen.length]*c.length)seen.push(i/60)}
 for(const [i,p] of marks.entries()){const off=seen[i]-seen[0]-clock.at(p)+clock.at(marks[0]);assert.ok(Math.abs(off)<.6,'at '+p+' the ride is '+off.toFixed(2)+' s off')}
});

test('a ride, a jump and a step back all find the same people, machines and light',()=>{
 const stage=theatre(),{show}=stage,marks=[.41,.4495,.47,.4925,.5045,.5306,.5429,.56,.575,.589,.61,.6275,.6295,.6335,.64,.652,.671,.6835,.6925,.7],first=new Map();
 for(let i=390,j=0;i<=722;i++){
  while(j<marks.length&&marks[j]<=i/1000){show(marks[j]);first.set(marks[j],print(stage));j++}
  show(i/1000);
 }
 for(const p of marks)assert.ok(Object.keys(first.get(p)).length>20,'the basin is alive at '+p);
 for(const p of [.7,.41,.6295,.5306,.671,.4925,.6335,.575,.4495,.6925,.5429,.61,.6275,.47,.6835,.589,.64,.5045,.652,.56]){show(p);assert.deepEqual(print(stage),first.get(p),'jump to '+p)}
 for(let i=722,j=marks.length-1;i>=390;i-=2){
  while(j>=0&&marks[j]>=i/1000){show(marks[j]);assert.deepEqual(print(stage),first.get(marks[j]),'back to '+marks[j]);j--}
  show(i/1000);
 }
 // The basin can be made out from the cut at .32 on.
 for(const p of [.05,.315,.73,1.55]){show(p);assert.deepEqual(stage.ours.map(o=>o.visible),places.map(()=>false),'out of view it costs nothing, at '+p)}
 // Whoever jumps out of the fight leaves its light behind.
 const {tint,ring}=shining(stage),fires=()=>plain(tint.value).some(x=>x>0),rings=()=>ring.value.some(r=>r.w>0);let lit=0,rung=0;
 for(const from of [.5,.5595,.575,.6275,.65,.69])for(const way of [[.33],[.39],[.72],[.05],[1.6,.35]]){
  show(from);lit+=fires();rung+=rings();for(const p of way)show(p);
  assert.deepEqual([fires(),rings()],[false,false],`the light of ${from} is still on the ground at ${way.at(-1)}`);
 }
 assert.ok(lit>=20&&rung>=5,`there is light to leave behind: ${lit} times fires, ${rung} times rings`);
});

test('nobody slides: a foot on the ground stays where it was put',t=>{
 const world=new Matrix4(),size=new Vector3(),feet=joints.flatMap((name,i)=>/^foot[LR]$/.test(name)?[i]:[]);
 const place=(part,S)=>{
  act(part,S,S);world.compose(pose.position,pose.quaternion,size.setScalar(part.scale));
  return {at:pose.position.clone(),feet:feet.map(j=>{const p=new Vector3().applyMatrix4(new Matrix4().fromArray(bone(part,j)));return {high:p.y,p:p.applyMatrix4(world)}})};
 };
 const between=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),slides=[];let held=0,walks=0;
 // Every walk, from the first step to the last.
 for(const part of guard.parts)for(const a of part.list){
  if(!a.laps||a.span<1.4)continue;
  walks++;
  for(let S=a.at+.45;S<a.at+a.span-.25;S+=.07){
   const last=place(part,S),now=place(part,S+1/60),went=between(now.at,last.at),down=now.feet.map((f,j)=>[f,last.feet[j]]).filter(([f,g])=>f.high<.1&&g.high<.1);
   if(!down.length||went<=.02)continue;
   const slide=Math.min(...down.map(([f,g])=>between(f.p,g.p)))/went;if(slide<.3)held++;slides.push(slide);
  }
 }
 const note=`${walks} walks, ${slides.length} steps, ${(100*held/slides.length).toFixed(1)}% planted`;
 t.diagnostic(note);assert.ok(slides.length>400,note);assert.ok(held/slides.length>.9,note);
});

test('everybody stands on what is drawn there, on a slope, a bank or a step in the rock',t=>{
 const {group,find,show}=theatre(),ray=new Raycaster(),down=new Vector3(0,-1,0),from=new Vector3();
 show(.5);group.updateMatrixWorld(true);
 const solid=[],off=[];
 for(const name of places.slice(1))find(name).traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent&&!o.userData.opticalOnly)solid.push(o)});
 for(const [i,part] of guard.parts.entries())for(const S of [-15+i%9,6+i%7,snap-.2]){
  act(part,S,S);
  const {x,y,z}=pose.position;ray.set(from.set(x,y+1.7,z),down);
  const [hit]=ray.intersectObjects(solid,false);
  off.push([hit?+(y-hit.point.y).toFixed(2):99,i,+clock.when(S).toFixed(4),part.list[part.now].x.toFixed(0)]);
 }
 const bad=off.filter(([d])=>Math.abs(d)>.45);
 t.diagnostic(`${off.length} places, ${off.length-bad.length} with their feet on the drawn ground`);
 assert.ok(off.length>150);assert.deepEqual(bad,[]);
});

// A crowd mesh keeps its parts in joint space, so every figure is posed here for real.
test('nobody, no pane, no wheel and no bead ever enters the space over the road',t=>{
 const {position,rig}=field.shapes.amber.near.geometry.attributes,shape=[],one=new Matrix4(),place=new Matrix4(),size=new Vector3(),v=new Vector3(),d=new Vector3(),flat=new Vector3();
 for(let i=0;i<position.count;i++)(shape[Math.round(rig.getX(i))]??=[]).push(new Vector3().fromBufferAttribute(position,i));
 // How far a point is outside the space: metres past the rail and one more, or null above it.
 const outside=(v,q)=>{const [q1]=field.back(v.x,v.z,q,flat),road=c.point(q1);d.subVectors(v,road.p);const up=d.dot(road.up);return up<11&&up>-.5?Math.abs(d.dot(road.right))-road.width/2-1.38:null};
 let tested=0,near=Infinity;
 for(const part of guard.parts)for(let S=clock.at(guard.from)+.2*((part.seed*7)%1);S<=clock.at(guard.to);S+=.2){
  if(!act(part,S,S))continue;
  const {q}=part.list[part.now],x=field.back(pose.position.x,pose.position.z,q,flat)[1];
  if(Math.abs(x)>ground.edge(q)+part.reach*1.3)continue;
  place.compose(pose.position,pose.quaternion,size.setScalar(part.scale));
  for(const [j,list] of shape.entries()){
   if(!list)continue;
   one.fromArray(bone(part,j)).premultiply(place);tested++;
   for(const p of list){
    const free=outside(v.copy(p).applyMatrix4(one),q);
    if(free===null)continue;
    near=Math.min(near,free);assert.ok(free>=0,`somebody at ${clock.when(S).toFixed(4)} reaches ${(-free).toFixed(2)} m inside (${pose.clip})`);
   }
  }
 }
 t.diagnostic(tested+' posed joints, the nearest one '+near.toFixed(2)+' m outside the space');assert.ok(tested>20000);
 const stage=theatre();let least=Infinity,seen=0;
 for(let i=400;i<=704;i++){
  const p=i/1000;stage.show(p);
  for(const [name,q] of [['Raspwheels',p],['Sicklewing survey craft',p],['Amberline · curved panes',p],['Sunwell · floating tram',p],['Lamps of the keeping acacia',Math.min(mouth,.7)]])for(const [mesh,m] of copies(stage,name)){
   const at=mesh.geometry.attributes.position;v.setFromMatrixPosition(m);
   if(m.getMaxScaleOnAxis()<.01)continue;
   const guess=name==='Lamps of the keeping acacia'?q:nearest(v);seen++;
   if(Math.abs(field.back(v.x,v.z,guess,flat)[1])>60)continue;
   for(let j=0;j<at.count;j++){
    const free=outside(v.fromBufferAttribute(at,j).applyMatrix4(m),guess);
    if(free===null)continue;
    least=Math.min(least,free);assert.ok(free>=0,`${name} at ${p} is ${(-free).toFixed(2)} m inside`);
   }
  }
 }
 t.diagnostic(seen+' machines, panes and beads, the nearest '+least.toFixed(2)+' m outside');assert.ok(seen>5000);
});
// The lap of the road that is nearest to a place.
const road=Array.from({length:700},(_,i)=>{const q=.39+i*.0005;return [q,c.point(q).p]});
function nearest({x,z}){let best=Infinity,at=0;for(const [q,p] of road){const d=(p.x-x)**2+(p.z-z)**2;if(d<best){best=d;at=q}}return at}

test('nobody goes out while a hand of theirs is still in the picture',()=>{
 const v=new Vector3(),small=[];
 for(const [kind,r] of Object.entries(spans)){
  const {position,rig}=field.shapes[kind].near.geometry.attributes,{rows,clips}=field.rigs[kind],points=[];
  for(let i=0;i<position.count;i++)(points[Math.round(rig.getX(i))]??=[]).push(new Vector3().fromBufferAttribute(position,i));
  for(const [name,clip] of Object.entries(clips)){
   let far=0;
   for(let f=clip.start;f<=clip.start+clip.frames;f++)for(const [j,list] of points.entries())for(const p of list??[]){v.copy(p).applyMatrix4(rows[f][j]);far=Math.max(far,Math.hypot(v.x,v.y-.3*r,v.z))}
   if(far>r)small.push(`the ball of a ${kind} is ${r}, but ${name} needs ${far.toFixed(2)}`);
  }
 }
 assert.deepEqual(small,[]);
});

test('nobody appears or vanishes while the lens looks at them, except in the dust',t=>{
 let frames=0;const sudden=[];
 for(const aspect of [16/9,390/844,844/390]){
  const camera=new PerspectiveCamera(60,aspect,1,1100),was=new Map();let shot='';
  for(let S=clock.at(.401);S<clock.at(.7035);S+=1/15,frames++){
   const p=clock.when(S),now=lens(camera,p)+guide.shot.stop?.title,cut=now!==shot;shot=now;through(camera);
   for(const part of guard.parts){
    const here=act(part,S,S),last=was.get(part),dust=part.unmade&&S>=part.unmade.at+part.unmade.span;
    if(!cut&&!dust&&here!==!!last&&view.containsPoint(here?pose.position:last))sudden.push(`${here?'comes':'goes'} at ${p.toFixed(4)}, ${aspect.toFixed(2)}`);
    if(here)was.set(part,(last??new Vector3()).copy(pose.position));else was.delete(part);
   }
  }
 }
 t.diagnostic(frames+' frames');assert.deepEqual(sudden,[]);
 // Ground and buildings come with a cut of the scenic ride, however far away they are.
 const stage=theatre(),on=[],soil=stage.find(earth);let before=null,shot='',run=[0,0];
 for(let i=600;i<=1450;i++){
  const p=i/2000;stage.show(p);const now=guide.shot.kind+guide.shot.stop?.title,here=stage.ours.map(o=>o.visible),{open,all}=sheets(soil);
  if(before)for(const [j,name] of places.entries())if(here[j]&&!before[j]){on.push(name+' '+p);assert.notEqual(now,shot,name+' turns up at '+p+' in the middle of a shot')}
  // So do the sheets of the ground. Only the last one, at the foot of the mountain, comes while
  // the mountain still hides it.
  if(soil.parent.visible){if(open[1]>run[1]&&open[1]<all)assert.notEqual(now,shot,`ground up to sheet ${open[1]} turns up at ${p}`);assert.ok(open[0]>=run[0],'a sheet comes back at '+p);run=open}
  before=here;shot=now;
 }
 assert.equal(on.length,places.length,on.join(', '));assert.ok(run[0]>0&&run[1]===sheets(soil).all,'every sheet had its time: '+run);
});

test('nobody walks through a tower',t=>{
 const solid=towers.map(([q,x,h,r])=>{const p=field.flat(q,x);return {x:p.x,z:p.z,top:p.y+h,r}});let foot=Infinity;
 for(const part of guard.parts)for(let S=clock.at(guard.from);S<clock.at(guard.to);S+=.25){
  if(!act(part,S,S))continue;
  const {x,y,z}=pose.position;for(const o of solid)if(y<o.top)foot=Math.min(foot,Math.hypot(x-o.x,z-o.z)-o.r);
 }
 t.diagnostic(`people pass a tower ${foot.toFixed(1)} m away`);assert.ok(foot>0,'somebody stands '+(-foot).toFixed(1)+' m deep in a tower');
});

// From where to where, and how many figures the lens sees there at any moment: on a wide screen
// and on a phone held upright. Under the canopy the view is closed.
const stretches=[['the way down',.42,.442,8,4],['the basin',.442,.492,6,4],['the open field',.546,.584,20,12],['before the ridge',.594,.6375,12,5],['the road after',.6405,.66,8,6]];
test('from the airport to the bay there are people in the picture',t=>{
 const count=(camera,p)=>{
  lens(camera,p);through(camera);const S=clock.at(p);let n=0;
  for(const part of guard.parts)if(act(part,S,S)&&view.containsPoint(pose.position)&&pose.position.distanceTo(camera.position)<420)n++;
  return n;
 };
 const wide=new PerspectiveCamera(60,16/9,1,1100),phone=new PerspectiveCamera(60,390/844,1,1100),short=[];
 for(const [name,from,to,much,upright] of stretches){
  let a=Infinity,b=Infinity;for(let p=from;p<to;p+=.0011){a=Math.min(a,count(wide,p));b=Math.min(b,count(phone,p))}
  t.diagnostic(`${name}: at least ${a} on a wide screen, ${b} on a phone`);if(a<much||b<upright)short.push([name,a,b]);
 }
 assert.deepEqual(short,[]);
});

// --- the light -----------------------------------------------------------------------------

const alive=S=>guard.parts.filter(part=>act(part,S,S)).length;
test('half of the people we put there are left after the light',t=>{
 const before=alive(snap-.1),after=alive(clock.at(.655)),share=100*after/before;
 t.diagnostic(`${before} people before, ${after} after: ${share.toFixed(1)}% are left`);
 assert.ok(before>=100);assert.equal(before,guard.parts.length,'nobody is missing before it');
 assert.ok(share>=45&&share<=55,share.toFixed(1)+'% are left');
 assert.equal(alive(clock.at(.7)),after,'nobody goes later, and nobody comes back');
 // One here, one there, over some seconds.
 const times=guard.parts.filter(o=>o.unmade).map(o=>o.unmade).sort((a,b)=>a.at-b.at);
 assert.ok(times[0].at>=clock.at(.640)-1e-6&&times.every(o=>o.at+o.span<=clock.at(.6505)),'the wave follows the cut and clears before the next approach');
 for(let i=0;i+8<times.length;i++)assert.ok(times[i+8].at-times[i].at>.02,'they do not all go at once');
 // What the picture holds agrees with it, on every quality.
 const stage=theatre();
 for(const p of [.6275,.6295,.634,.6395,.641,.642,.645,.648]){
  stage.show(p);let whole=0,loose=0;stage.group.traverse(o=>{if(o.isInstancedMesh&&shown(o)){if(/^Amberline · (near|mid|far)$/.test(o.name))whole+=o.count;if(/^Dust of the Amberline · (near|mid|far)$/.test(o.name)&&o.geometry.attributes.play)loose+=o.count}});
  t.diagnostic(`${p}: ${whole} whole, ${loose} coming apart`);
  if(p<.640)assert.equal(loose,0);else assert.ok(whole>0&&loose>0,'some go and some stay in the picture at '+p);
 }
});

test('at least six go close to the rail, in the picture of an upright phone',t=>{
 const camera=new PerspectiveCamera(60,390/844,1,1100),seen=new Set(),flat=new Vector3(),v=new Vector3();
 for(let S=snap;S<clock.at(.651);S+=1/30){
  lens(camera,clock.when(S));through(camera);
  for(const part of guard.parts){
   if(!part.unmade)continue;const u=(S-part.unmade.at)/part.unmade.span;
   if(u<.15||u>.75||!act(part,S,S))continue;
   const [q,x]=field.back(pose.position.x,pose.position.z,part.list[part.now].q,flat);v.copy(pose.position);v.y+=part.scale*.8;
   if(Math.abs(x)-ground.edge(q)<25&&view.containsPoint(v)&&v.distanceTo(camera.position)<130)seen.add(part);
  }
 }
 t.diagnostic(seen.size+' go within 25 m of the rail and 130 m of the lens');assert.ok(seen.size>=6,String(seen.size));
});

test('who stays turns to the gap, nobody fights any more, and the machines lie on the ground',t=>{
 const ahead=new Vector3(),was=new Vector3(),gap=new Vector3(),off=[];let kneel=0,stretch=0;
 for(const part of guard.parts){
  assert.ok(part.partner&&part.partner.partner===part,'everybody has somebody');assert.notEqual(!!part.unmade,!!part.partner.unmade,'one of the two goes');
  for(let S=clock.at(.632);S<clock.at(.7);S+=.1)if(act(part,S,S))assert.ok(!['castLight','point','run','walk'].includes(pose.clip),pose.clip+' at '+clock.when(S).toFixed(4));
  if(part.unmade)continue;
  act(part.partner,part.partner.unmade.at,part.partner.unmade.at);gap.copy(pose.position);
  act(part,clock.at(.66),clock.at(.66));kneel+=pose.clip==='kneel';stretch+=pose.clip==='reach';
  ahead.set(0,0,1).applyQuaternion(pose.quaternion).setY(0);was.subVectors(gap,pose.position).setY(0);
  off.push(ahead.angleTo(was)*180/Math.PI);
 }
 t.diagnostic(`${off.length} stay, ${kneel} kneel and ${stretch} reach out, at most ${Math.max(...off).toFixed(0)}° off the gap`);
 assert.ok(kneel>10&&stretch>10&&kneel+stretch===off.length);assert.ok(Math.max(...off)<20);
 const stage=theatre(),fire=()=>['Projector fire','Raspwheel fire','Amberline · curved panes'].map(stage.find).filter(shown).length;
 let shots=0;for(const p of [.57,.58,.6,.61,.62]){stage.show(p);shots+=fire()}
 assert.ok(shots>=10,'there is fire both ways before it');
 for(const p of [.632,.636,.64,.65,.67]){stage.show(p);assert.equal(fire(),0,'nobody fires at '+p)}
 // Down, dark and clear of everybody. The survey craft just hold their course.
 stage.show(.64);const v=new Vector3(),flat=new Vector3(),wheels=copies(stage,'Raspwheels').filter(([o])=>o.material.isMeshLambertMaterial);
 assert.ok(wheels.length>=45);let high=0,close=Infinity;
 for(const [,m] of wheels){
  v.setFromMatrixPosition(m);const [q,x]=field.back(v.x,v.z,nearest(v),flat);ground.place(q,x,flat);high=Math.max(high,v.y-flat.y);
  for(const part of guard.parts)if(act(part,clock.at(.66),0))close=Math.min(close,Math.hypot(pose.position.x-v.x,pose.position.z-v.z));
 }
 t.diagnostic(`${wheels.length} wheels lie at most ${high.toFixed(1)} m high, the nearest person is ${close.toFixed(1)} m away`);
 assert.ok(high<2,high+' m');assert.ok(close>5,close+' m');
});

test('the front of the light is where it says it is',()=>{
 for(let far=0;far<420;far+=7)assert.ok(Math.abs(reach(passes(far))-far)<.01,'the front is '+far+' m out when it says so');
});

// --- what it costs ---------------------------------------------------------------------------

test('one frame of the basin stays inside its budget of draws and triangles',t=>{
 const notes=[];
 for(const aspect of [16/9,390/844,844/390]){
  // With a scene, as in the game, whatever never moves is merged before it is drawn.
  const {group,camera,show}=theatre(aspect,new Scene());let most=0,faces=0,where=0,at=0;
  batch(group,400);
  for(let i=400;i<=720;i+=2){
   show(i/1000);group.updateMatrixWorld(true);through(camera);
   let draws=0,triangles=0;
   group.traverseVisible(o=>{
    if(o.isInstancedMesh&&/^Amberline · far$/.test(o.name))assert.ok(o.count<o.instanceMatrix.count,'somebody is turned away at '+i/1000);
    if(!o.isMesh||o.frustumCulled&&!view.intersectsObject(o))return;
    if(o.userData.starts)o.onBeforeRender(null,null,camera);
    const {index,attributes:{position},drawRange}=o.geometry;
    draws++;triangles+=Math.min(index?.count??position.count,drawRange.count)/3*(o.isInstancedMesh?o.count:o.geometry.instanceCount??1);
   });
   if(draws>most){most=draws;where=i/1000}if(triangles>faces){faces=triangles;at=i/1000}
  }
  notes.push(`${aspect.toFixed(2)}: ${most} draws at ${where}, ${Math.round(faces)} triangles at ${at}`);
  // The renderer adds the ship, its trail, the sky, the road and the marks on it: up to twenty
  // draws and 64,000 triangles. Then come the shadows near the rider and the picture itself.
  assert.ok(most<=68,most+' draws at '+where);assert.ok(faces<=198000,faces+' triangles at '+at);
 }
 t.diagnostic(notes.join(' · '));
});

test('nothing is drawn that nobody could see: no dust before it flies, nothing behind the mountain',t=>{
 const {group,find,show}=theatre(),layers=field.scenes.flatMap(one=>['Dust','Sparks and shells','Thrown earth'].map(kind=>[one,kind,group.getObjectByName(kind+' · '+one.name)]).filter(([,,mesh])=>mesh));
 assert.ok(layers.length>=3,'the scenes have their dust');
 // What flies at this second, from the numbers that go to the graphics card.
 const flying=({geometry:{attributes:{born,flow,hold,kind}}},S)=>{
  for(let i=0;i<(born??kind).count;i++){
   const at=born?born.getW(i):kind.getY(i),life=!born?Infinity:flow.getW(i)<0?hold.getX(i):flow.getW(i);
   if(S>at&&S<at+life)return true;
  }
  return false;
 };
 let on=0,idle=0;
 for(let i=402;i<704;i++){
  const p=i/1000,S=clock.at(p);show(p);
  for(const [one,,mesh] of layers){
   const live=p>=(one.early??one.from)&&p<one.to,flies=flying(mesh,S);
   assert.ok(!(live&&flies)||mesh.visible,`${mesh.name} is in the air at ${p} and nobody sees it`);
   assert.ok(live||!mesh.visible,`${mesh.name} is over at ${p}`);
   if(mesh.visible){on++;if(!flies)idle++}
  }
 }
 t.diagnostic(`${layers.length} layers, on in ${on} pictures and empty in ${idle} of them`);
 assert.ok(on>100&&idle<.04*on,idle+' of '+on+' pictures pay for empty air');
 // The city after the mine and the mountain itself: gone while they are out of sight, and
 // back before their own chapters.
 const city=['Receding Manhattan skyline · 2',...[1,2,3].map(i=>'Sinking workshop skyline · '+i)].map(find),cavern=find('First-lap cavern'),soil=find(earth);
 for(const p of [.02,.3,.405,.725,.76,.9,.97]){show(p);assert.ok(city.every(o=>o.visible),'the city stands at '+p)}
 for(const p of [.42,.5,.589,.65,.7,.715]){show(p);assert.ok(!city.some(o=>o.visible),'the mountains hide the city at '+p)}
 for(const [p,there] of [[.3,false],[.43,false],[.445,true],[.6,true],[.74,true],[.9,true]]){show(p);assert.equal(cavern.visible,there,'the mountain at '+p)}
 for(const [p,there] of [[.43,false],[.445,true],[.7,true]]){show(p);const {open,all}=sheets(soil);assert.equal(soil.parent.visible&&open[1]===all,there,'its foot at '+p)}
});

// The ground is one body for all pictures, and each of them draws only its own run of sheets:
// the lens, and the sun for its two shadow maps.
test('every picture draws all the ground that it can see, and little that it cannot',t=>{
 const {camera,find,show}=theatre(),soil=find(earth),panes=find('Sunwell · seams'),v=new Vector3(),notes=[];
 const sun=new OrthographicCamera(-40,40,40,-40,1,400);let whole=0,drawn=0,pictures=0;
 const look=(mesh,eye,how,p)=>{
  through(eye);how(mesh,eye);const {starts,open}=mesh.userData,{start,count}=mesh.geometry.drawRange,{position}=mesh.geometry.attributes;
  // Not one corner of an open sheet lies in the picture and outside the run.
  for(let i=starts[open[0]];i<starts[open[1]];i++)if((i<start||i>=start+count)&&view.containsPoint(v.fromBufferAttribute(position,i)))assert.fail(`${mesh.name}: a corner in the picture at ${p} is not drawn`);
  whole+=starts.at(-1);drawn+=count;pictures++;
 };
 for(let i=322;i<=704;i+=3){
  const p=i/1000;show(p);
  for(const mesh of [soil,panes]){
   if(!mesh.visible)continue;
   look(mesh,camera,(m,eye)=>m.onBeforeRender(null,null,eye),p);
   const f=c.point(p+.005);sun.position.copy(f.p).add(v.set(90,150,60));sun.lookAt(f.p);sun.updateMatrixWorld();
   look(mesh,sun,(m,eye)=>m.onBeforeShadow(null,m,camera,eye),p);
  }
 }
 notes.push(`${pictures} pictures draw ${(100*drawn/whole).toFixed(0)}% of the ground on average`);t.diagnostic(notes.join());
 assert.ok(pictures>250&&drawn/whole<.6,notes.join());
});

test('the basin keeps a resident budget of its own',t=>{
 const {ours}=theatre(),seen=new Set(),count={};
 for(const root of ours)root.traverse(o=>{
  if(!o.isMesh||seen.has(o.geometry))return;
  seen.add(o.geometry);count[root.name]=(count[root.name]??0)+(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
 });
 const all=Object.values(count).reduce((a,b)=>a+b,0);
 t.diagnostic(all+' triangles, a crowd counted once per body: '+places.map((name,i)=>count[ours[i].name]+' '+name).join(', '));
 assert.ok(all<=46000,all+' triangles');
});

test('a figure made of one piece never reaches out of the ball that decides whether it is drawn',t=>{
 const stage=theatre(),hands=[],v=new Vector3();let looks=0,most=0;
 stage.group.traverse(o=>{if(o.isSkinnedMesh&&/Gauntlet|Panther|Dora|Outrider/.test(o.name))hands.push(o)});
 assert.ok(hands.length>=6);
 for(let p=.47;p<.64;p+=.0045){
  stage.show(p);stage.group.updateMatrixWorld(true);
  for(const o of hands){
   if(!shown(o))continue;
   o.skeleton.update();looks++;
   for(let i=0;i<o.geometry.attributes.position.count;i+=3){const far=o.getVertexPosition(i,v).distanceTo(o.boundingSphere.center)/o.boundingSphere.radius;most=Math.max(most,far);assert.ok(far<1,`${o.name} reaches ${far.toFixed(2)} times as far at ${p.toFixed(4)}`)}
  }
 }
 t.diagnostic(looks+' looks, at most '+(100*most).toFixed(0)+'% of the way to its edge');assert.ok(looks>30&&most>.8);
});

// The ships were here before the basin, and they go by the distance. What the ground does has
// to fit them, so their hulls are measured here.
test('where a ship comes down the ground breaks open in that second, and nothing of ours stands in it',t=>{
 const stage=theatre(),{group,show,find}=stage,ships=[],old=[],v=new Vector3(),g=new Vector3(),flat=new Vector3(),notes=[];
 const inside=(o,names)=>{while(o){if(names.test(o.name))return true;o=o.parent}return false};
 group.traverse(o=>{if(o.name==='Descending Outrider drop capsule')ships.push(o);if(o.isMesh&&inside(o,/capsule clearing|defense line|^Thanos/))old.push(o)});
 assert.equal(ships.length,3);
 // A hull is part of one body with the clearing it comes down on. Its own corners are those that
 // hang on the ship or on something in it.
 const hulls=ships.map(ship=>old.filter(m=>m.isSkinnedMesh).flatMap(m=>{
  const {bones}=m.skeleton,{skinIndex}=m.geometry.attributes,list=[],own=bones.map(b=>{for(let o=b;o;o=o.parent)if(o===ship)return true;return false});
  for(let i=0;i<skinIndex.count;i++)if(own[skinIndex.getX(i)])list.push(i);
  return list.length?[[m,list]]:[];
 }));
 for(const [i,parts] of hulls.entries())assert.ok(parts.reduce((n,[,list])=>n+list.length,0)>100,'ship '+i+' has a hull');
 const measure=(ship,f,p)=>{
  show(p);group.updateMatrixWorld(true);
  const at=new Vector3().setFromMatrixPosition(ship.matrixWorld),[q,x]=field.back(at.x,at.z,f.q,flat);ground.place(q,x,g);let foot=Infinity,wide=0;
  for(const [m,list] of hulls[ships.indexOf(ship)])for(const i of list){
   m.applyBoneTransform(i,v.fromBufferAttribute(m.geometry.attributes.position,i));v.applyMatrix4(m.matrixWorld);foot=Math.min(foot,v.y-g.y);if(Math.abs(v.y-g.y)<45)wide=Math.max(wide,Math.hypot(v.x-at.x,v.z-at.z));
  }
  return {at,foot,wide};
 };
 const crater=find('Broken ground under the ships'),[grow,burst]=crater.userData.open;
 for(const [i,f] of falls.entries()){
  const ship=ships[i+1],open=()=>i?grow.y:grow.x,high=()=>i?burst.z:burst.x;
  assert.ok(measure(ship,f,f.hit-.0008).foot>0,'ship '+i+' is still in the air');assert.ok(!crater.visible||!open(),'and the ground is whole');
  assert.ok(measure(ship,f,f.hit+.0008).foot<0,'ship '+i+' has met the ground');show(f.hit+.004);assert.ok(crater.visible&&open()>.6&&high()>.6,'and earth flies');
  const {at,foot,wide}=measure(ship,f,f.rest+.0065),here=field.flat(f.q,f.x);
  notes.push(`ship ${i+1} stands ${(-foot).toFixed(0)} m deep, ${wide.toFixed(1)} m wide, ${Math.hypot(at.x-here.x,at.z-here.z).toFixed(1)} m from its mark`);
  assert.ok(Math.hypot(at.x-here.x,at.z-here.z)<1.5&&wide<=f.wide+.1&&wide>f.wide-1.5,notes.at(-1));
  assert.ok(open()>.99&&open()<1.01&&!high(),'the splinters are down again');
  // Rocks, walls, trees: whatever is merged into the ground or stands on it.
  const found=new Set();
  group.traverseVisible(m=>{
   if(!m.isMesh||m.isInstancedMesh||m.userData.opticalOnly||m.geometry.isInstancedBufferGeometry||m===crater||inside(m,/capsule/))return;
   const {position}=m.geometry.attributes;
   for(let j=0;j<position.count;j++){v.fromBufferAttribute(position,j).applyMatrix4(m.matrixWorld);if(Math.hypot(v.x-here.x,v.z-here.z)>f.wide+1)continue;const [q,x]=field.back(v.x,v.z,f.q,flat);ground.place(q,x,g);if(v.y-g.y>.6&&v.y-g.y<60)found.add(m.name||m.parent.name)}
  });
  assert.deepEqual([...found],[],'something stands where ship '+(i+1)+' comes down');
  for(const part of guard.parts)for(let S=clock.at(f.hit)-1;S<15.5;S+=.5)if(act(part,S,S))assert.ok(Math.hypot(pose.position.x-here.x,pose.position.z-here.z)>f.wide+2,'somebody is '+Math.hypot(pose.position.x-here.x,pose.position.z-here.z).toFixed(1)+' m from the middle of ship '+(i+1));
 }
 const soft=measure(ships[0],berth,berth.hit);assert.ok(Math.abs(soft.foot-2.7)<2,'the third stands on its platform');
 // Nobody of ours is in the rock of the old platforms.
 const ray=new Raycaster(),down=new Vector3(0,-1,0);let tested=0;
 show(.59);group.updateMatrixWorld(true);
 for(const part of guard.parts)for(let S=1.5;S<15.5;S+=1){
  if(!act(part,S,S))continue;
  const {x,y,z}=pose.position;tested++;ray.set(v.set(x,y+14,z),down);
  const hit=ray.intersectObjects(old,false).find(h=>h.point.y>y+.35&&h.point.y<y+7);
  assert.ok(!hit,`somebody (${pose.clip}) is ${(hit?.point.y-y).toFixed(1)} m deep in a platform`);
 }
 t.diagnostic(notes.join(' · ')+' · '+tested+' places beside the old platforms are free');
 // Whoever has asked for less motion sees the broken ground, and no frozen dust.
 const early=falls[0].hit+.004,dust=find('Dust · The landing');
 show(early,0);assert.ok(crater.visible&&grow.x>.6&&!burst.x&&!dust.visible);
 show(early);assert.ok(burst.x>.6&&dust.visible);
});

test('the beads of the acacia rise one by one, one stays, and none crosses the two on the shelf',t=>{
 const notes=[];
 for(const aspect of [16/9,390/844]){
  const stage=theatre(aspect),mesh=stage.find('Lamps of the keeping acacia'),threads=stage.find('Threads of the keeping acacia'),n=threads.count,m4=new Matrix4(),v=new Vector3(),box=new Box3(),one=new Vector3();
  const at=()=>Array.from({length:n},(_,i)=>{mesh.getMatrixAt(i,m4);return new Vector3().setFromMatrixPosition(m4)}),tone=mesh.instanceColor;
  stage.show(clock.when(leave[0]-.3));const home=at();for(let i=0;i<n;i++)assert.ok(tone.getX(i)>.9,'all of them burn before it begins');
  const pair=['Wanda before the Snap','vision'].map(stage.find);let gone=0,last=0,close=Infinity;
  for(let S=leave[0]-3;S<clock.at(.6975);S+=.1){
   stage.show(clock.when(S));stage.group.updateMatrixWorld(true);
   const now=at();gone=now.filter((p,i)=>p.y-home[i].y>2).length;
   assert.ok(gone>=last,'none comes back');assert.ok(gone-last<=7,'never many at once');last=gone;
   // Seen through the lens, a bead in front of the two keeps clear of them.
   for(const who of pair){
    if(!shown(who))continue;
    box.setFromObject(who);if(box.isEmpty())continue;box.getCenter(v);const deep=v.distanceTo(stage.camera.position);v.project(stage.camera);
    if(v.z>1)continue;
    const mine=v.clone();
    for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,m4);one.setFromMatrixPosition(m4);if(one.distanceTo(stage.camera.position)>deep)continue;
     one.project(stage.camera);if(one.z>1)continue;
     // In widths of the picture's height.
     close=Math.min(close,Math.hypot((one.x-mine.x)*aspect,one.y-mine.y)/2);
    }
   }
  }
  notes.push(`${aspect.toFixed(2)}: ${gone} of ${n} rise, the nearest one in front of them passes ${(100*close).toFixed(1)}% of the picture away`);
  assert.equal(n-gone,1,(n-gone)+' stay');
 }
 t.diagnostic(notes.join(' · '));
});

test('with reduced motion every beat is one composed picture that does not move',t=>{
 const stage=theatre(),{show,camera}=stage,notes=[];
 for(const [i,[from,S]] of stills.entries()){
  const to=stills[i+1]?.[0]??.7035,middle=(from+to)/2;
  show(middle,0);const first=print(stage);show(from+.8*(to-from),0);show(middle,0);assert.deepEqual(print(stage),first);
  let flakes=0;stage.group.traverse(o=>{if(shown(o)&&o.isMesh&&/^Dust of the Amberline.*flakes$/.test(o.name))flakes++});
  through(camera);const crowd=guard.parts.filter(part=>act(part,S,S)&&view.containsPoint(pose.position)&&pose.position.distanceTo(camera.position)<420).length;
  notes.push(`${from}: ${crowd} figures`);assert.equal(flakes,0,'flakes hang in the still from '+from);
  assert.ok(crowd>=(from===.6835?1:5),crowd+' figures in the still from '+from);
 }
 t.diagnostic(notes.join(' · '));
 // Somebody is coming apart in this second, so a moving ride has flakes there.
 const some=t=>{let n=0;show(.6405,t);stage.group.traverse(o=>{if(shown(o)&&/^Dust of the Amberline.*flakes$/.test(o.name))n++});return n};
 assert.ok(some(3)>0);assert.equal(some(0),0);
});

test('a projector fires from the hand that is drawn',()=>{
 const stage=theatre(),v=new Vector3(),m=new Matrix4(),size=new Vector3(),beam=stage.find('Projector fire');let shots=0;
 for(let p=.56;p<.625;p+=.0011){
  stage.show(p,1000*p);const S=clock.at(p);if(!shown(beam))continue;
  const list=beam.geometry.attributes,from=list.from??list.start;assert.ok(from,Object.keys(list).join());
  const hands=field.sentries.filter(part=>act(part,S,S)).map(part=>{act(part,S,S);return new Vector3(0,.02,.32).applyMatrix4(new Matrix4().fromArray(bone(part,13))).applyMatrix4(m.compose(pose.position,pose.quaternion,size.setScalar(part.scale)))});
  for(let i=0;i<(beam.isInstancedMesh?beam.count:beam.geometry.instanceCount);i++){v.fromBufferAttribute(from,i);shots++;assert.ok(Math.min(...hands.map(h=>h.distanceTo(v)))<.02,'a beam starts beside the hand at '+p)}
 }
 assert.ok(shots>60,shots+' beams');
});

test('the falling water of the bay fades into the sky of this ride and of no other',()=>{
 const ride=color=>{const scene=new Scene();scene.fog=new Fog(color,1,900);return {scene,...theatre(16/9,scene)}},a=ride(0x3a4a6c),b=ride(0x8c5a44);
 a.show(.69);b.show(.69);a.show(.692);
 for(const {scene,find} of [a,b])for(const name of ['Spring of the old steps'])assert.equal(find(name).material.uniforms.haze.value.getHex(),scene.fog.color.getHex(),name);
});

// The renderer lets go of its scene when the ride is over. One mesh or stage that a module still
// holds would keep all of it in memory, through its parents.
test('nothing of ours stays in memory when the ride is over',async t=>{
 setFlagsFromString('--expose-gc');const gc=runInNewContext('gc');
 const ride=()=>{
  const scene=new Scene(),stage=theatre(16/9,scene),kept=[];scene.add(stage.group);
  for(const p of [.45,.52,.575,.61,.65,.69])stage.show(p);
  for(const root of stage.ours)root.traverse(o=>{if(o.isMesh)kept.push([root.name+' · '+o.name,new WeakRef(o)])});
  dispose(scene);scene.clear();clearSpots();
  return kept;
 };
 const kept=ride();
 // The last stage that was asked for a pose stays with war-field.mjs until another one is asked.
 for(const part of guard.parts)act(part,5.3,1.7);
 for(let i=0;i<6;i++){await new Promise(done=>setTimeout(done,20));gc()}
 const left=kept.filter(([,ref])=>ref.deref()).map(([name])=>name);
 t.diagnostic(kept.length+' meshes let go of');
 for(const name of places)assert.ok(kept.some(([mesh])=>mesh.startsWith(name+' · ')),'something of '+name+' was there');
 assert.ok(kept.length>25);assert.deepEqual(left,[]);
});

test('the lighter quality modes leave people out whole',t=>{
 const stage=theatre(),counts={};
 try{
  for(const mode of ['high','low','saver']){
   thin(mode);counts[mode]=0;
   for(const p of [.449,.5,.575,.61,.64,.65,.672]){stage.show(p);for(const level of ['near','mid','far'])counts[mode]+=copies(stage,'Amberline · '+level).length}
  }
 }finally{thin('auto')}
 t.diagnostic(JSON.stringify(counts));
 assert.ok(counts.high>counts.low&&counts.low>counts.saver&&counts.saver>counts.high*.35,JSON.stringify(counts));
});

test('everybody has elbow room',t=>{
 let figures=0,inside=0;const worst=new Map();
 for(let S=clock.at(.402);S<clock.at(.7);S+=.4){
  const p=clock.when(S),here=[];
  for(const part of guard.parts){
   if(!act(part,S,S))continue;
   const a=part.list[part.now],ahead=(a.q-p)*c.length;
   if(Math.abs(a.x)<60&&ahead<130&&ahead>-30)here.push([pose.position.x,pose.position.z]);
  }
  figures+=here.length;
  for(let i=0;i<here.length;i++)for(let j=i+1;j<here.length;j++)if(Math.hypot(here[i][0]-here[j][0],here[i][1]-here[j][1])<1.3){inside+=2;const key=p.toFixed(3);worst.set(key,(worst.get(key)??0)+1)}
 }
 t.diagnostic(figures+' figures near the rider, '+(100*inside/figures).toFixed(2)+'% within 1.3 m of another, most at '+[...worst].sort((a,b)=>b[1]-a[1]).slice(0,4).join(' '));
 assert.ok(figures>800);assert.ok(inside/figures<.03,(100*inside/figures).toFixed(2)+'% stand inside somebody else');
});
