// The Terrace watch: harvest on the flooded fields, the alarm, the stand on the high fields,
// the light that ends it, and the lamps that come back. Story distance .39 to .72.
import assert from 'node:assert/strict';
import test from 'node:test';
import {setFlagsFromString} from 'node:v8';
import {runInNewContext} from 'node:vm';
import {Box3,Fog,Frustum,Group,Matrix4,OrthographicCamera,PerspectiveCamera,Raycaster,Scene,Sphere,Vector3} from '../vector-tide/three.mjs';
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
import {contact} from '../vector-tide/war-drill.mjs';
import {act,bone,looks,pose} from '../vector-tide/war-field.mjs';
import {held,land,passes,raise,reach,spans,stills} from '../vector-tide/vigil-field.mjs';
import {alarm,baskets} from '../vector-tide/vigil-harvest.mjs';
import {berth,falls,towers} from '../vector-tide/vigil-landing.mjs';
import {blows} from '../vector-tide/vigil-weave.mjs';
import {leave,mouth} from '../vector-tide/vigil-rest.mjs';

const c=createDoomVisit(),ground=land(c),field=raise(ground,c.length),{clock}=field,[fight,after,evening]=field.scenes;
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
const places=['Life on the fields','The high fields','The flooded terraces','Gate of the old mine town','Ground of the fields'];
// The ground of terraces and fields is one body of many sheets. Which of them are there at all,
// and which of those the last picture drew.
const sheets=mesh=>{const {open,starts}=mesh.userData,{start,count}=mesh.geometry.drawRange;return {open:[...open],all:starts.length-1,drawn:[starts.indexOf(start),starts.indexOf(start+count)]}};
function theatre(aspect=16/9,scene){
 const group=new Group(),camera=new PerspectiveCamera(60,aspect,1,1100),draw=c.scenery({course:c,group,camera,scene,random:rand(c.seed)});
 const find=name=>{const o=group.getObjectByName(name);assert.ok(o,'there is a '+name);return o},ours=places.map(find);
 return {group,camera,find,ours,show(p,t=p*161){lens(camera,p);draw(t,1/60,{s:p*c.length})}};
}
// Everything of ours that goes to the graphics card for one frame: who stands where in which
// pose, what shines, where the light has got to.
const plain=v=>typeof v==='number'?[v]:Array.isArray(v)?v.flatMap(plain):v?.isTexture||!v?.toArray?[]:v.toArray();
// The fires and the rings that shine on the ground. Fields and flooded terraces share them.
function shining({find}){const shader={uniforms:{},vertexShader:'',fragmentShader:''};find('Fields and terraces').material.onBeforeCompile(shader);return shader.uniforms}
function print(stage){
 const {ours}=stage,{pool,tint,ring}=shining(stage),out={rings:plain(ring.value),lights:tint.value.map((c,i)=>c.r+c.g+c.b>0?[...plain(pool.value[i]),...plain(c)]:[])};let n=0;
 for(const root of ours){
  root.updateMatrixWorld(true);
  root.traverseVisible(o=>{
   if(!o.isMesh)return;
   const {attributes}=o.geometry,put=(key,a,count=a.count)=>{out[n+++' '+o.name+' '+key]=a.array.slice(0,count*a.itemSize)};
   out[n+++' '+o.name+' at']=o.matrixWorld.toArray();
   if(o.isInstancedMesh){put('matrix',o.instanceMatrix,o.count);if(o.instanceColor)put('color',o.instanceColor,o.count);if(attributes.play)put('play',attributes.play,o.count)}
   else if(attributes.spot){put('spot',attributes.spot,o.geometry.instanceCount);put('tone',attributes.tone,o.geometry.instanceCount)}
   if(o.name==='Front of light')put('front',attributes.position);
   if(o.userData.open)out[n+++' '+o.name+' open']=plain(o.userData.open);
   for(const [key,{value}] of Object.entries(o.material.uniforms??{}))out[n+++' '+o.name+' '+key]=plain(value);
  });
 }
 return out;
}
// The lights of one frame: [x, y, z, green share]. Paper is warm, a bell mouth is red.
function halos({find}){
 const mesh=find('Life on the fields').getObjectByName('Lamps and open mouths'),{spot,tone}=mesh.geometry.attributes;
 return mesh.visible&&find('Life on the fields').visible?Array.from({length:mesh.geometry.instanceCount},(_,i)=>[spot.getX(i),spot.getY(i),spot.getZ(i),tone.getY(i)/tone.getX(i)]):[];
}
const burning=({find})=>{const {instanceColor:a,count}=find('Lamps between the fields');let n=0;for(let i=0;i<count;i++)if(a.getX(i)>.9)n++;return n};

test('the stand cuts straight to the ridge without a return to the road',()=>{
 for(const aspect of [16/9,390/844]){
  const camera=new PerspectiveCamera(60,aspect,1,1100);
  for(let p=.584;p<=.595;p+=.0002)assert.equal(lens(camera,p),'landmark','shot at '+p);
 }
});

test('the fields run on the time of the ride itself, so every distance has one second',()=>{
 let before=-Infinity;
 for(let p=.39;p<.705;p+=.0005){const S=clock.at(p);assert.ok(S>before,'time only goes forward');before=S;assert.ok(Math.abs(clock.when(S)-p)<1e-6)}
 assert.ok(Math.abs(clock.at(.545))<1e-9);
 const race=new Race(c,pilots,{laps:1,format:'tour',solo:true}),a=race.me,marks=[.398,.45,.492,.53,.5615,.5935,doomMarks.snap,.638,.66,.68,.7035],seen=[];
 a.s=.39*c.length;a.speed=34;
 for(let i=0;seen.length<marks.length;i++){assert.ok(i<4000);race.flyby(a,1/60,true);if(a.s>=marks[seen.length]*c.length)seen.push(i/60)}
 for(const [i,p] of marks.entries()){const off=seen[i]-seen[0]-clock.at(p)+clock.at(marks[0]);assert.ok(Math.abs(off)<.6,'at '+p+' the ride is '+off.toFixed(2)+' s off')}
});

test('a ride, a jump and a step back all find the same people, lamps and light',()=>{
 const stage=theatre(),{show}=stage,marks=[.41,.4495,.47,.4925,.5045,.5306,.5429,.56,.575,.589,.61,.6275,.6295,.6335,.64,.652,.671,.6835,.6925,.7],first=new Map();
 for(let i=390,j=0;i<=722;i++){
  while(j<marks.length&&marks[j]<=i/1000){show(marks[j]);first.set(marks[j],print(stage));j++}
  show(i/1000);
 }
 for(const p of marks)assert.ok(Object.keys(first.get(p)).length>20,'the fields are alive at '+p);
 for(const p of [.7,.41,.6295,.5306,.671,.4925,.6335,.575,.4495,.6925,.5429,.61,.6275,.47,.6835,.589,.64,.5045,.652,.56]){show(p);assert.deepEqual(print(stage),first.get(p),'jump to '+p)}
 for(let i=722,j=marks.length-1;i>=390;i-=2){
  while(j>=0&&marks[j]>=i/1000){show(marks[j]);assert.deepEqual(print(stage),first.get(marks[j]),'back to '+marks[j]);j--}
  show(i/1000);
 }
 // The terraces can be made out from the cut at .32 on.
 for(const p of [.05,.315,.73,1.55]){show(p);assert.deepEqual(stage.ours.map(o=>o.visible),places.map(()=>false),'out of view it costs nothing, at '+p)}
 // Whoever jumps out of the fight leaves its light behind. The terraces are drawn from .32 on
 // with the same paint, and there no fire burns yet and no ring runs. Lap two draws nothing
 // of this, but one can come back from there.
 const {tint,ring}=shining(stage),fires=()=>plain(tint.value).some(x=>x>0),rings=()=>ring.value.some(r=>r.w>0);let lit=0,rung=0;
 for(const from of [.5,.5595,.575,.6275,.65,.69])for(const way of [[.33],[.39],[.72],[.05],[1.6,.35]]){
  show(from);lit+=fires();rung+=rings();for(const p of way)show(p);
  assert.deepEqual([fires(),rings()],[false,false],`the light of ${from} is still on the ground at ${way.at(-1)}`);
 }
 assert.ok(lit>=20&&rung>=5,`there is light to leave behind: ${lit} times fires, ${rung} times rings`);
});

// The ends of the legs: for people the joint itself, for a stilt or a hoof the tip of it.
const soles={terrace:joints.flatMap((name,i)=>/^foot[LR]$/.test(name)?[[i,0]]:[]),stilts:[[10,-2.16],[12,-2.16]],bellneck:[[6,-.8],[8,-.8],[10,-.8],[12,-.8]]};
soles.choir=soles.terrace;
test('nobody slides: a foot, a stilt or a hoof on the ground stays where it was put',t=>{
 const world=new Matrix4(),size=new Vector3(),notes=[];
 // Where the feet are, and how high over the plane that their owner stands on: on a slope the
 // front hooves of a long animal are on the ground and still higher than its middle.
 const place=(part,S)=>{
  act(part,S,1.7);world.compose(pose.position,pose.quaternion,size.setScalar(part.scale));
  return {at:pose.position.clone(),feet:soles[part.kind].map(([j,y])=>{const p=new Vector3(0,y,0).applyMatrix4(new Matrix4().fromArray(bone(part,j)));return {high:p.y,p:p.applyMatrix4(world)}})};
 };
 const between=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 for(const kind of ['terrace','choir','stilts','bellneck']){
  let held=0,walks=0;const slides=[];
  // Every walk, from the first step to the last.
  for(const one of field.scenes)for(const part of one.parts){
   if(part.kind!==kind||part.flight)continue;
   for(const a of part.list){
    if(!a.laps||a.span<1.4)continue;
    walks++;
    for(let S=a.at+.45;S<a.at+a.span-.25;S+=.07){
     const last=place(part,S),now=place(part,S+1/60),went=between(now.at,last.at),down=now.feet.map((f,j)=>[f,last.feet[j]]).filter(([f,g])=>f.high<.1&&g.high<.1);
     if(!down.length||went<=.02)continue;
     const slide=Math.min(...down.map(([f,g])=>between(f.p,g.p)))/went;if(slide<.3)held++;slides.push(slide);
    }
   }
  }
  slides.sort((a,b)=>a-b);
  notes.push(`${kind}: ${walks} walks, ${slides.length} steps, ${(100*held/slides.length).toFixed(1)}% planted, median slide ${(100*slides[slides.length>>1]).toFixed(1)}%`);
  assert.ok(slides.length>400,notes.at(-1));assert.ok(held/slides.length>.9,notes.at(-1));
 }
 t.diagnostic(notes.join(' · '));
});

test('everybody stands on what is drawn there, on a slope, a dyke or a step in the rock',t=>{
 const {group,find,show}=theatre(),ray=new Raycaster(),down=new Vector3(0,-1,0),from=new Vector3();
 show(.5);group.updateMatrixWorld(true);
 const solid=[];
 for(const name of places.slice(1))find(name).traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent&&!o.userData.opticalOnly)solid.push(o)});
 let seen=0;const off=[];
 for(const one of field.scenes)for(const [i,part] of one.parts.entries()){
  if(part.flight||i%(one===after?3:4))continue;
  const S=one===fight?6+(i%7):one===after?17+(i%5):-15+(i%9);
  if(!act(part,S,1.7))continue;
  // Ripe grain is drawn as high as it stands, and a wall to sit on is above the feet.
  const {x,y,z}=pose.position;ray.set(from.set(x,y+1.7,z),down);
  const [hit]=ray.intersectObjects(solid,false);
  seen++;off.push([hit?+(y-hit.point.y).toFixed(2):99,part.kind,one.name,+clock.when(S).toFixed(4)]);
 }
 const bad=off.filter(([d])=>d>.45||d<-1.6).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])),close=off.filter(([d])=>Math.abs(d)<.45).length;
 t.diagnostic(`${seen} bodies, ${close} with their feet on the drawn ground, the others in grain, on a bench or in the water`);
 assert.ok(seen>150&&close>.8*seen);assert.deepEqual(bad,[]);
});

// A comb is longer than its owner is tall, and a crowd mesh keeps its parts in joint space.
// So every figure is posed here for real, point by point.
test('no comb, lance, wing, lamp or stone ever enters the space over the road',t=>{
 const hulls=new Map(),one=new Matrix4(),place=new Matrix4(),size=new Vector3(),v=new Vector3(),d=new Vector3(),flat=new Vector3(),two=new Float64Array(16);
 const hull=part=>{
  const id=part.kind+part.base;let h=hulls.get(id);if(h)return h;
  const shape=field.shapes[part.kind],{position,rig}=shape.near.geometry.attributes,worn=(shape.looks??looks[part.kind])[part.base].wear??[],points=[];
  for(let i=0;i<position.count;i++){const wear=Math.round(rig.getW(i));if(!wear||worn.includes(wear))(points[Math.round(rig.getX(i))]??=[]).push(new Vector3().fromBufferAttribute(position,i))}
  h=points.map(list=>{const low=new Vector3(Infinity,Infinity,Infinity),high=low.clone().negate();for(const p of list){low.min(p);high.max(p)}return {list,box:Array.from({length:8},(_,i)=>new Vector3(i&1?high.x:low.x,i&2?high.y:low.y,i&4?high.z:low.z))}});
  hulls.set(id,h);return h;
 };
 const row=(rig,clip,u)=>{const k=rig.clips[clip];return k.start+k.frames*(k.loop?u-Math.floor(u):Math.max(0,Math.min(1,u)))};
 const at=(out,rig,f,j)=>{const i=Math.floor(f),w=f-i,a=rig.rows[i][j].elements,b=(rig.rows[i+1]??rig.rows[i])[j].elements;for(let k=0;k<16;k++)out[k]=a[k]+(b[k]-a[k])*w};
 let tested=0,near=Infinity;
 // How far a point is outside the space: metres past the rail plus one, or null above it.
 const outside=(v,q)=>{const [q1]=field.back(v.x,v.z,q,flat),road=c.point(q1);d.subVectors(v,road.p);const up=d.dot(road.up);return up<11&&up>-.5?Math.abs(d.dot(road.right))-road.width/2-1.38:null};
 for(const scene of field.scenes)for(const part of scene.parts){
  const {rig}=field.shapes[part.kind].near,shape=hull(part),to=clock.at(scene.to);
  for(let S=clock.at(scene.from)+.2*((part.seed*7)%1);S<=to;S+=.2){
   if(!act(part,S,1.7))continue;
   const [q,x]=field.back(pose.position.x,pose.position.z,part.flight?clock.when(S):part.list[part.now].q,flat);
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
     const free=outside(v.copy(p).applyMatrix4(one),q);
     if(free===null)continue;
     near=Math.min(near,free);
     assert.ok(free>=0,`${scene.name}: a ${part.kind} at ${clock.when(S).toFixed(4)} holds something ${(-free).toFixed(2)} m inside (${pose.clip})`);
    }
   }
  }
 }
 t.diagnostic(tested+' posed joints, the nearest one '+near.toFixed(2)+' m outside the space');
 assert.ok(tested>60000);
 // Paper lamps on their threads and on their way, and what the Choir throws.
 const stage=theatre(),m4=new Matrix4(),spin=pose.quaternion.clone(),scale=new Vector3();let hanging=Infinity;
 for(let i=400;i<=704;i++){
  stage.show(i/1000);
  for(const [name,r] of [['Lamps between the fields',1.1],['Lamps of the keeping pine',1.3],['Bell stones',1.05]]){
   const mesh=stage.find(name);let parent=mesh,seen=true;while(parent){seen&&=parent.visible;parent=parent.parent}
   if(!seen||name==='Lamps between the fields'&&i%60)continue;
   for(let j=0;j<mesh.count;j++){
    mesh.getMatrixAt(j,m4);m4.decompose(v,spin,scale);
    if(scale.x<.01)continue;
    const reach=r*scale.x;v.y-=reach;const free=outside(v,name==='Lamps of the keeping pine'?Math.min(mouth,.7):i/1000);
    if(free===null)continue;
    hanging=Math.min(hanging,free-reach);
    assert.ok(free>=reach,`${name} ${j} at ${i/1000} is ${(reach-free).toFixed(2)} m inside`);
   }
  }
 }
 t.diagnostic('the nearest lamp or stone '+hanging.toFixed(2)+' m outside');
});

test('nobody goes out while a wing or a pole of theirs is still in the picture',()=>{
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

test('nobody appears or vanishes while the lens looks at them, and nothing shoots off',t=>{
 let frames=0;const sudden=[];
 for(const aspect of [16/9,390/844,844/390]){
  const camera=new PerspectiveCamera(60,aspect,1,1100),was=new Map();let shot='';
  for(let S=clock.at(.401);S<clock.at(.7035);S+=1/15,frames++){
   const p=clock.when(S),now=lens(camera,p)+guide.shot.stop?.title,cut=now!==shot;shot=now;through(camera);
   for(const one of field.scenes)for(const part of one.parts){
    const here=p>=(one.early??one.from)&&p<one.to&&act(part,S,1.7),last=was.get(part);
    if(!cut&&here!==!!last&&view.containsPoint(here?pose.position:last))sudden.push(`${here?'comes':'goes'}: a ${part.kind} of ${one.name} at ${p.toFixed(4)}, ${aspect.toFixed(2)}`);
    if(here)was.set(part,(last??new Vector3()).copy(pose.position));else was.delete(part);
   }
  }
 }
 assert.deepEqual(sudden,[]);
 // The rider does 34 metres a second. A crane may overtake them, but not like a shot.
 let fastest=0;const last=new Vector3();
 for(const one of field.scenes)for(const part of one.parts)if(part.flight)for(let S=part.at;S<=part.until;S+=.25){
  act(part,S,1.7);if(S>part.at)fastest=Math.max(fastest,pose.position.distanceTo(last)*4);last.copy(pose.position);
 }
 t.diagnostic(frames+' frames, the fastest wing does '+fastest.toFixed(0)+' m/s');
 assert.ok(fastest<65,fastest+' m/s');
 // Ground and buildings come with a cut of the scenic ride, however far away they are.
 const stage=theatre(),on=[],soil=stage.find('Fields and terraces');let before=null,shot='',run=[0,0];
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

// A way with a sharp corner lays its rider flat on their side, and a wait with a short last step
// whips them round on the spot. Both happened, and so did a flock that flew through a tower.
test('riders keep their hooves under them, nobody whips round, and nothing goes through a tower',t=>{
 const up=new Vector3(),ahead=new Vector3(),was=new Vector3(),flat=new Vector3(),wide={bellneck:4.5,crane:4,lampkite:7.5};
 const solid=towers.map(([q,x,h,r])=>{const p=field.flat(q,x);return {x:p.x,z:p.z,top:p.y+h,r}});
 let lean=0,spin=0,close=Infinity,foot=Infinity;
 for(const one of field.scenes)for(const part of one.parts){
  const {flight}=part,step=flight?1/30:.25,to=Math.min(flight?part.until:Infinity,clock.at(one.to));let first=true;
  for(let S=Math.max(flight?part.at:-Infinity,clock.at(one.early??one.from));S<to;S+=step){
   if(!act(part,S,1.7))continue;
   const {x,y,z}=pose.position;
   // The crown of a tower is a third wider than its foot.
   for(const o of solid)if(y<o.top){const d=Math.hypot(x-o.x,z-o.z)-o.r;if(flight)close=Math.min(close,d-.3*o.r-wide[part.kind]);else foot=Math.min(foot,d)}
   if(!flight)continue;
   if(part.kind==='bellneck'){const [q,w]=field.back(x,z,clock.when(S),flat);lean=Math.max(lean,up.set(0,1,0).applyQuaternion(pose.quaternion).angleTo(ground.place(q,w,flat))*180/Math.PI)}
   ahead.set(0,0,1).applyQuaternion(pose.quaternion).setY(0);
   if(!first)spin=Math.max(spin,ahead.angleTo(was)*180/Math.PI/step);
   was.copy(ahead);first=false;
  }
 }
 t.diagnostic(`riders lean ${lean.toFixed(0)}° at most, the sharpest turn is ${spin.toFixed(0)}° a second, wings and hooves pass a tower ${close.toFixed(1)} m away, people ${foot.toFixed(1)} m`);
 assert.ok(lean<25,'a rider leans '+lean.toFixed(0)+'°');assert.ok(spin<120,spin.toFixed(0)+'° a second');
 assert.ok(close>0,'something flies '+(-close).toFixed(1)+' m deep through a tower');assert.ok(foot>0,'somebody stands '+(-foot).toFixed(1)+' m deep in a tower');
});

// From where to where, and how many figures the lens sees there on a wide screen: within 75
// metres (on average), within 200 and beyond (at any moment), and all together on a phone
// held upright. Under the canopy and in the bay the view is closed, and from the ridge nobody
// is that near.
const stretches=[['the way down',.42,.442,4,12,80,60],['the terraces',.442,.492,7,15,20,30],['the alarm',.492,.517,3,12,14,25],['under the canopy',.517,.545,4,0,0,0],
 ['the high fields open',.546,.589,.8,0,110,60],['before the ridge',.594,.6375,0,55,30,55],['the road after',.6405,.668,9,25,7,25],['the bay',.668,.693,4,5,0,0]];
test('from the first field to the shelf there is life close by, further on and far away',t=>{
 const count=(camera,p)=>{
  lens(camera,p);through(camera);const S=clock.at(p),n=[0,0,0];
  for(const one of on(p))for(const part of one.parts){
   if(!act(part,S,1.7)||!view.containsPoint(pose.position))continue;
   const d=pose.position.distanceTo(camera.position);n[d<75?0:d<200?1:2]++;
  }
  return n;
 };
 const wide=new PerspectiveCamera(60,16/9,1,1100),phone=new PerspectiveCamera(60,390/844,1,1100);
 for(const [name,from,to,near,middle,far,upright] of stretches){
  let sum=0,frames=0,least=[Infinity,Infinity,Infinity];
  for(let p=from;p<to;p+=.0011,frames++){
   const n=count(wide,p),all=count(phone,p).reduce((a,b)=>a+b,0);
   sum+=n[0];least=[Math.min(least[0],n[1]),Math.min(least[1],n[2]),Math.min(least[2],all)];
  }
  const note=`${name}: ${(sum/frames).toFixed(1)} near, at least ${least[0]} further on and ${least[1]} far away, ${least[2]} on a phone`;
  t.diagnostic(note);
  assert.ok(sum/frames>=near&&least[0]>=middle&&least[1]>=far&&least[2]>=upright,note);
 }
});

test('one frame of the fields stays inside its budget of draws and triangles',t=>{
 const notes=[],ball=new Sphere(),herds=[['crane','Cranes'],['bellneck','Bellnecks'],['stilts','Stilt walkers'],['lampkite','Lampkites']];
 for(const aspect of [16/9,390/844,844/390]){
  // With a scene, as in the game, whatever never moves is merged before it is drawn.
  const {group,camera,show,find}=theatre(aspect,new Scene());let most=0,faces=0,where=0,at=0;
  batch(group,400);
  for(let i=400;i<=720;i+=2){
   show(i/1000);group.updateMatrixWorld(true);through(camera);
   // There is a body for every animal in the picture, so none of them blinks out.
   for(const [kind,name] of herds){
    let n=0;
    for(const one of on(i/1000))for(const part of one.parts){
     if(part.kind!==kind||!act(part,clock.at(i/1000),1.7))continue;
     ball.center.copy(pose.position);ball.center.y+=part.reach*.3;ball.radius=part.reach;
     if(view.intersectsSphere(ball))n++;
    }
    assert.ok(n<=find(name).instanceMatrix.count,`${n} ${name} are in view at ${i/1000}`);
   }
   let draws=0,triangles=0;
   group.traverseVisible(o=>{
    if(o.isInstancedMesh&&/ · far$/.test(o.name))assert.ok(o.count<o.instanceMatrix.count,'somebody is turned away at '+i/1000);
    if(!o.isMesh||o.frustumCulled&&!view.intersectsObject(o))return;
    if(o.userData.starts)o.onBeforeRender(null,null,camera);
    const {index,attributes:{position},drawRange}=o.geometry;
    draws++;triangles+=Math.min(index?.count??position.count,drawRange.count)/3*(o.isInstancedMesh?o.count:o.geometry.instanceCount??1);
   });
   if(draws>most){most=draws;where=i/1000}if(triangles>faces){faces=triangles;at=i/1000}
  }
  notes.push(`${aspect.toFixed(2)}: ${most} draws at ${where}, ${Math.round(faces)} triangles at ${at}`);
  // The renderer adds the ship, its trail, the sky, the road and the marks on it: up to twenty
  // draws and 64,000 triangles. Then come the shadows near the rider with up to 41 draws and the
  // 17 of the picture itself. All of it together may be 130 draws, and what the lens sees may be
  // 260,000 triangles.
  assert.ok(most<=68,most+' draws at '+where);assert.ok(faces<=198000,faces+' triangles at '+at);
 }
 t.diagnostic(notes.join(' · '));
});

test('nothing is drawn that nobody could see: no dust before it flies, nothing behind the mountain',t=>{
 const {group,find,show}=theatre(),layers=field.scenes.flatMap(one=>['Dust','Sparks and shells','Thrown earth'].map(kind=>[one,kind,group.getObjectByName(kind+' · '+one.name)]).filter(([,,mesh])=>mesh));
 assert.ok(layers.length>=7,'the scenes have their dust');
 // What flies at this second, from the numbers that go to the graphics card.
 const flying=({geometry:{attributes:{born,flow,hold,kind}}},S)=>{
  for(let i=0;i<(born??kind).count;i++){
   const at=born?born.getW(i):kind.getY(i),life=!born?Infinity:flow.getW(i)<0?hold.getX(i):flow.getW(i);
   if(S>at&&S<at+life)return true;
  }
  return false;
 };
 let shown=0,idle=0;
 for(let i=402;i<704;i++){
  const p=i/1000,S=clock.at(p);show(p);
  for(const [one,kind,mesh] of layers){
   const live=p>=(one.early??one.from)&&p<one.to,flies=flying(mesh,S);
   assert.ok(!(live&&flies)||mesh.visible,`${mesh.name} is in the air at ${p} and nobody sees it`);
   assert.ok(live||!mesh.visible,`${mesh.name} is over at ${p}`);
   // The dust of the stand carries the light of the walking belfry.
   if(mesh.visible&&!(kind==='Dust'&&one.bells.length)){shown++;if(!flies)idle++}
  }
 }
 t.diagnostic(`${layers.length} layers, on in ${shown} pictures and empty in ${idle} of them`);
 assert.ok(shown>300&&idle<.04*shown,idle+' of '+shown+' pictures pay for empty air');
 // The city after the mine and the mountain itself: gone while they are out of sight, and
 // back before their own chapters.
 const city=['Receding Manhattan skyline · 2',...[1,2,3].map(i=>'Sinking workshop skyline · '+i)].map(find),cavern=find('First-lap cavern'),soil=find('Fields and terraces');
 for(const p of [.02,.3,.405,.725,.76,.9,.97]){show(p);assert.ok(city.every(o=>o.visible),'the city stands at '+p)}
 for(const p of [.42,.5,.589,.65,.7,.715]){show(p);assert.ok(!city.some(o=>o.visible),'the mountains hide the city at '+p)}
 for(const [p,there] of [[.3,false],[.43,false],[.445,true],[.6,true],[.74,true],[.9,true]]){show(p);assert.equal(cavern.visible,there,'the mountain at '+p)}
 for(const [p,there] of [[.43,false],[.445,true],[.7,true]]){show(p);const {open,all}=sheets(soil);assert.equal(soil.parent.visible&&open[1]===all,there,'its foot at '+p)}
});

// The ground is one body for all pictures, and each of them draws only its own run of sheets:
// the lens, and the sun for its two shadow maps.
test('every picture draws all the ground that it can see, and little that it cannot',t=>{
 const {camera,find,show}=theatre(),soil=find('Fields and terraces'),panes=find('Lights on the fields'),v=new Vector3(),notes=[];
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
 assert.ok(pictures>400&&drawn/whole<.6,notes.join());
});

test('the fields keep a resident budget of their own',t=>{
 const {ours}=theatre(),seen=new Set(),count={};
 for(const root of ours)root.traverse(o=>{
  if(!o.isMesh||seen.has(o.geometry))return;
  seen.add(o.geometry);count[root.name]=(count[root.name]??0)+(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
 });
 const all=Object.values(count).reduce((a,b)=>a+b,0);
 t.diagnostic(all+' triangles, a crowd counted once per body: '+places.map((name,i)=>count[ours[i].name]+' '+name).join(', '));
 assert.ok(all<=46000,all+' triangles');
});

test('the alarm runs up the valley ahead of the rider, and nobody runs before it',t=>{
 const camera=new PerspectiveCamera(60,16/9,1,1100);let seen=0;
 for(const [i,[q,x,at]] of baskets.entries()){
  assert.ok(!i||at>baskets[i-1][2]+.3,'one after the other');
  assert.ok(clock.at(q)-at>2,'basket '+i+' burns '+(clock.at(q)-at).toFixed(1)+' s before the rider is there');
  const fire=field.above(q,x,11);let here=false;
  for(let S=at;S<at+2.5&&!here;S+=.1){lens(camera,clock.when(S));here=through(camera).containsPoint(fire)}
  seen+=here;
 }
 let runs=0;
 for(const part of evening.parts){
  if(part.flight||part.kind==='stilts')continue;
  for(const a of part.list)if(a.clip==='storm'){runs++;assert.ok(a.at>=baskets[0][2]-.01,'a '+part.kind+' runs at '+a.at.toFixed(2))}
  const looks=part.list.find(a=>a.clip==='gaze'&&a.at>-90);
  if(looks&&looks.q<.52)assert.ok(looks.at>=alarm(looks.q)-.01,'somebody looks up before they can know');
 }
 t.diagnostic(seen+' of '+baskets.length+' baskets catch fire in the picture, '+runs+' people run');
 assert.ok(seen>=4&&runs>=25);
});

test('four stones hit the woven shield from outside, over the rider, and roll into the fields',t=>{
 const stage=theatre(),seenBy=node=>{for(let o=node;o;o=o.parent)if(!o.visible)return false;return true},mesh=stage.find('Bell stones'),m4=new Matrix4(),v=new Vector3(),d=new Vector3(),flat=new Vector3(),notes=[];
 for(const [i,[q,at,,size]] of blows.entries()){
  let least=Infinity,seen=0,looks=0;
  for(let S=at-1.65;S<at+4;S+=.05){
   stage.show(clock.when(S));const {there}=mesh.userData,n=there.indexOf(i);
   assert.equal(there.length,seenBy(mesh)?mesh.count:0,'the list names who is there, and nobody else');
   if(n<0)continue;
   looks++;mesh.getMatrixAt(n,m4);v.setFromMatrixPosition(m4);
   const [q1]=field.back(v.x,v.z,q,flat),road=c.point(q1);d.subVectors(v,road.p);
   const a=d.dot(road.right)/23,b=(d.dot(road.up)-17)/14,out=b>0?Math.hypot(a,b):Math.abs(a);
   least=Math.min(least,out);
   if(Math.abs(S-at)<.3&&through(stage.camera).containsPoint(v))seen++;
  }
  const [,x]=field.back(v.x,v.z,q,flat);
  ground.place(q+.0012,x,flat);
  notes.push(`${least.toFixed(3)} of the arc, ${seen} of 12 frames in view, ends ${Math.abs(x).toFixed(0)} m out, ${(v.y-flat.y).toFixed(1)} m high`);
  assert.ok(looks>60,'stone '+i+' is there for '+looks+' looks');assert.ok(least>1,'stone '+i+' comes through the shield: '+least);
  assert.ok(Math.abs(x)>30&&Math.abs(v.y-flat.y)<1.5*size+.6,'stone '+i+' ends on the ground: '+notes.at(-1));
  assert.ok(seen>=6,'the rider sees stone '+i+' hit: '+notes.at(-1));
 }
 t.diagnostic(notes.join(' · '));
 // Whoever goes back to before the first of them finds none.
 stage.show(clock.when(blows[0][1]-5));assert.equal(mesh.userData.there.length,0);
});

test('a figure made of one piece never reaches out of the ball that decides whether it is drawn',t=>{
 const stage=theatre(),hands=[],v=new Vector3();let looks=0,most=0;
 stage.group.traverse(o=>{if(o.isSkinnedMesh&&/Gauntlet|Panther|Dora|Outrider/.test(o.name))hands.push(o)});
 assert.ok(hands.length>=6);
 for(let p=.47;p<.64;p+=.0045){
  stage.show(p);stage.group.updateMatrixWorld(true);
  for(const o of hands){
   let seen=true;for(let k=o;k;k=k.parent)seen&&=k.visible;if(!seen)continue;
   o.skeleton.update();looks++;
   for(let i=0;i<o.geometry.attributes.position.count;i+=3){const far=o.getVertexPosition(i,v).distanceTo(o.boundingSphere.center)/o.boundingSphere.radius;most=Math.max(most,far);assert.ok(far<1,`${o.name} reaches ${far.toFixed(2)} times as far at ${p.toFixed(4)}`)}
  }
 }
 t.diagnostic(looks+' looks, at most '+(100*most).toFixed(0)+'% of the way to its edge');assert.ok(looks>30&&most>.8);
});

// The ships were here before the fields, and they go by the distance. What the ground does has
// to fit them, so their hulls are measured here.
test('where a ship comes down the field breaks open in that second, and nothing of ours stands in it',t=>{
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
  assert.ok(measure(ship,f,f.hit-.0008).foot>0,'ship '+i+' is still in the air');assert.ok(!crater.visible||!open(),'and the field is whole');
  assert.ok(measure(ship,f,f.hit+.0008).foot<0,'ship '+i+' has met the field');show(f.hit+.004);assert.ok(crater.visible&&open()>.6&&high()>.6,'and earth flies');
  const {at,foot,wide}=measure(ship,f,f.rest+.0065),here=field.flat(f.q,f.x);
  notes.push(`ship ${i+1} stands ${(-foot).toFixed(0)} m deep, ${wide.toFixed(1)} m wide, ${Math.hypot(at.x-here.x,at.z-here.z).toFixed(1)} m from its mark`);
  assert.ok(Math.hypot(at.x-here.x,at.z-here.z)<1.5&&wide<=f.wide+.1&&wide>f.wide-1.5,notes.at(-1));
  assert.ok(open()>.99&&open()<1.01&&!high(),'the splinters are down again');
  // Walls, posts, trees: whatever is merged into the ground or stands on it.
  const found=new Set();
  group.traverseVisible(m=>{
   if(!m.isMesh||m.isInstancedMesh||m.userData.opticalOnly||m.geometry.isInstancedBufferGeometry||m===crater||inside(m,/capsule/))return;
   const {position}=m.geometry.attributes;
   for(let j=0;j<position.count;j++){v.fromBufferAttribute(position,j).applyMatrix4(m.matrixWorld);if(Math.hypot(v.x-here.x,v.z-here.z)>f.wide+1)continue;const [q,x]=field.back(v.x,v.z,f.q,flat);ground.place(q,x,g);if(v.y-g.y>.6&&v.y-g.y<60)found.add(m.name||m.parent.name)}
  });
  assert.deepEqual([...found],[],'something stands where ship '+(i+1)+' comes down');
  for(const part of fight.parts)for(let S=clock.at(f.hit)-1;S<15.5;S+=.5)if(!part.flight&&act(part,S,1.7))assert.ok(Math.hypot(pose.position.x-here.x,pose.position.z-here.z)>f.wide+5,`a ${part.kind} at ship ${i+1}`);
 }
 const soft=measure(ships[0],berth,berth.hit);assert.ok(Math.abs(soft.foot-2.7)<2,'the third stands on its platform');
 // Nobody of ours is in the rock of the old platforms.
 const ray=new Raycaster(),down=new Vector3(0,-1,0);let tested=0;
 show(.59);group.updateMatrixWorld(true);
 for(const part of fight.parts)for(let S=1.5;S<15.5;S+=1){
  if(part.flight||!act(part,S,1.7))continue;
  const {x,y,z}=pose.position;tested++;ray.set(v.set(x,y+14,z),down);
  const hit=ray.intersectObjects(old,false).find(h=>h.point.y>y+.35&&h.point.y<y+7);
  assert.ok(!hit,`a ${part.kind} (${pose.clip}) is ${(hit?.point.y-y).toFixed(1)} m deep in a platform`);
 }
 t.diagnostic(notes.join(' · ')+' · '+tested+' places beside the old platforms are free');
 // Whoever has asked for less motion sees the broken ground, and no frozen dust.
 const early=falls[0].hit+.004,dust=find('Dust · The landing');
 show(early,0);assert.ok(crater.visible&&grow.x>.6&&!burst.x&&!dust.visible);
 show(early);assert.ok(burst.x>.6&&dust.visible);
});

test('the light puts out every lamp and every bell mouth, one after the other, on every replay',t=>{
 const stage=theatre(),{show}=stage,snap=clock.at(doomMarks.snap),total=stage.find('Lamps between the fields').count,p=s=>clock.when(snap+s);
 for(let far=0;far<420;far+=7)assert.ok(Math.abs(reach(passes(far))-far)<.01,'the front is '+far+' m out when it says so');
 const ride=()=>{
  const seen=[];
  for(let s=-.4;clock.when(snap+s)<.6425;s+=.1){show(p(s));const all=halos(stage);seen.push([s,burning(stage),all.filter(h=>h[3]>.5).length,all.filter(h=>h[3]<=.5).length])}
  return seen;
 };
 const first=ride();
 // Before it, nearly all burn. A few further up are lit later for the first time.
 assert.ok(first[0][1]>.55*total&&first[0][2]>60&&first[0][3]>25,'lamps and mouths burn when it begins: '+first[0]);
 for(const [i,now] of first.entries())if(i&&now[0]>0)assert.ok(now[1]<=first[i-1][1],'no lamp comes back while the light runs');
 const half=first.find(([,n])=>n<=first[0][1]/2)[0],dark=first.find(([,n,a,b])=>!n&&!a&&!b)?.[0];
 t.diagnostic(`${first[0].slice(1)} lamps on posts, lamps and mouths at the pinch, half of the posts are out after ${half.toFixed(1)} s, all of it after ${dark?.toFixed(1)} s`);
 assert.ok(half>.6&&dark>half+.2&&dark<2.6,'it takes its time');
 assert.ok(first.filter(([s])=>s>dark).every(([,n,a,b])=>!n&&!a&&!b),'and then it stays dark');
 assert.ok(first.at(-1)[0]-dark>.3,'and the ride has time to see that, from '+p(dark).toFixed(4));
 // The first light is struck in front of the rider, and after that there are more and more.
 let before=0;const back=[];
 for(const q of [.6445,.648,.653,.659,.665,.672]){
  show(q);const all=halos(stage),paper=all.filter(h=>h[3]>.5).length+burning(stage);back.push(paper);
  assert.ok(paper>before,'more lights at '+q);before=paper;
  assert.equal(all.length-all.filter(h=>h[3]>.5).length,0,'no bell sounds again');
 }
 t.diagnostic('lights on the way to the mountain: '+back.join(', '));
 assert.deepEqual(ride(),first,'the same the second time');
 show(.62);assert.ok(burning(stage)>.55*total,'and before it they burn again');
});

test('the lamps of the pine rise one by one, one stays, and none crosses the two on the shelf',t=>{
 const notes=[];
 for(const aspect of [16/9,390/844]){
  const stage=theatre(aspect),mesh=stage.find('Lamps of the keeping pine'),threads=stage.find('Threads of the keeping pine'),n=threads.count,m4=new Matrix4(),v=new Vector3(),box=new Box3(),one=new Vector3();
  const at=()=>Array.from({length:n},(_,i)=>{mesh.getMatrixAt(i,m4);return new Vector3().setFromMatrixPosition(m4)}),tone=mesh.instanceColor;
  stage.show(clock.when(leave[0]-.3));const home=at();for(let i=0;i<n;i++)assert.ok(tone.getX(i)>.9,'all of them burn before it begins');
  const pair=['Wanda before the Snap','vision'].map(stage.find);let gone=0,last=0,close=Infinity;
  for(let S=leave[0]-3;S<clock.at(.6975);S+=.1){
   stage.show(clock.when(S));stage.group.updateMatrixWorld(true);
   const now=at();gone=now.filter((p,i)=>p.y-home[i].y>2).length;
   assert.ok(gone>=last,'none comes back');assert.ok(gone-last<=7,'never many at once');last=gone;
   // Seen through the lens, a lamp in front of the two keeps clear of them.
   for(const who of pair){
    let here=who.visible,o=who;while(o){here&&=o.visible;o=o.parent}
    if(!here)continue;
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

// The clips that strike, and where in its swing the flail of a stilt walker lands.
const strikes=['spear','reap','beacon','fell','prod','whirl','slam','shove'],sweep={sweep:1.24*.9/2.5};
test('with reduced motion every beat is one composed picture that does not move',t=>{
 const stage=theatre(),{show,camera}=stage,notes=[];
 for(const [i,[from,S]] of stills.entries()){
  const to=stills[i+1]?.[0]??.7035,middle=(from+to)/2;
  show(middle,0);const first=print(stage);show(middle,0);assert.deepEqual(print(stage),first);
  const lights=halos(stage).length+burning(stage);
  through(camera);let crowd=0;
  for(const one of on(middle))for(const part of one.parts)if(act(part,S,held)&&view.containsPoint(pose.position)&&pose.position.distanceTo(camera.position)<420)crowd++;
  // Beside the road nobody is caught at the moment of a blow, and no star of one hangs in the air.
  let calm=Infinity,star=Infinity;
  for(const one of field.scenes)if((one.early??one.from)<to&&one.to>from){
   for(const part of one.parts){
    if(part.flight||!act(part,S,held))continue;
    const a=part.list[part.now],point=part.kind==='stilts'?sweep[pose.clip]:strikes.includes(pose.clip)?contact[pose.clip]:undefined;
    if(point===undefined||Math.abs(a.x)>75)continue;
    let off=(pose.u-point)*(1/a.beat);if(a.mode!==1)off-=Math.round(pose.u-point)/a.beat;
    calm=Math.min(calm,Math.abs(off));
   }
   for(const e of one.events)if(['spark','glint','burst','shell'].includes(e.type)&&Math.abs(e.x)<75&&S>=e.at+(e.span??0))star=Math.min(star,S-e.at-(e.span??0));
  }
  assert.ok(calm>=.25&&star>=.25,`in the still from ${from} a blow lands ${calm.toFixed(2)} s away, and a star is ${star.toFixed(2)} s old`);
  notes.push(`${from}: ${crowd} figures, ${lights} lights`+(calm<9?`, the nearest blow ${calm.toFixed(2)} s away`:''));
  assert.ok(crowd>=20,crowd+' figures in the still from '+from);
  // Dark after the light, and bright again when the lamps are back.
  assert.equal(lights===0,from===doomMarks.snap,'lights in the still from '+from+': '+lights);
 }
 t.diagnostic(notes.join(' · '));
 show(.45,3);const moving=print(stage);show(.45,3.4);assert.notDeepEqual(print(stage),moving,'the wall clock alone moves them otherwise');
});

test('the falling water of the bay fades into the sky of this ride and of no other',()=>{
 const ride=color=>{const scene=new Scene();scene.fog=new Fog(color,1,900);return {scene,...theatre(16/9,scene)}},a=ride(0x3a4a6c),b=ride(0x8c5a44);
 a.show(.69);b.show(.69);a.show(.692);
 for(const {scene,find} of [a,b])for(const name of ['Spring of the old steps','Water on the wheel'])assert.equal(find(name).material.uniforms.haze.value.getHex(),scene.fog.color.getHex(),name);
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
 for(const part of fight.parts)act(part,5.3,1.7);
 for(let i=0;i<6;i++){await new Promise(done=>setTimeout(done,20));gc()}
 const left=kept.filter(([,ref])=>ref.deref()).map(([name])=>name);
 t.diagnostic(kept.length+' meshes let go of');
 for(const name of places)assert.ok(kept.some(([mesh])=>mesh.startsWith(name+' · ')),'something of '+name+' was there');
 assert.ok(kept.length>40);assert.deepEqual(left,[]);
});

test('the lighter quality modes leave people out whole, with their lamp',t=>{
 const stage=theatre(),{show,find}=stage,counts={},m4=new Matrix4(),v=new Vector3();
 try{
  for(const mode of ['high','low','saver']){
   thin(mode);counts[mode]=0;
   for(const p of [.449,.5,.575,.61,.65,.672,.69]){
    show(p);
    const bodies=[],hung=[];
    find('Life on the fields').traverseVisible(o=>{if(o.isInstancedMesh&&o.geometry.attributes.play&&o.name!=='')for(let i=0;i<o.count;i++){const e=o.instanceMatrix.array,k=i*16;bodies.push([e[k+12],e[k+13],e[k+14],Math.hypot(e[k],e[k+1],e[k+2])])}});
    for(const name of ['Lamps between the fields','Lamps of the keeping pine']){const mesh=find(name);for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,m4);v.setFromMatrixPosition(m4);hung.push(v.toArray())}}
    counts[mode]+=bodies.length;
    for(const [x,y,z] of halos(stage))assert.ok(hung.some(b=>Math.hypot(b[0]-x,b[1]-y,b[2]-z)<.2)||bodies.some(b=>Math.hypot(b[0]-x,b[1]-y,b[2]-z)<b[3]*(b[3]<2.5?30:4.6)),mode+' leaves a lamp in the air at '+p);
   }
  }
 }finally{thin('auto')}
 t.diagnostic(JSON.stringify(counts));
 assert.ok(counts.high>counts.low&&counts.low>counts.saver&&counts.saver>counts.high*.35,JSON.stringify(counts));
});

test('the ranks have elbow room, and nobody runs through anybody for long',t=>{
 const lying=new Set(['drop','hurled','fall','flung','rise','lend','drag']);let figures=0,inside=0;const worst=new Map();
 for(let S=clock.at(.4);S<clock.at(.7);S+=.4){
  const p=clock.when(S),here=[];
  for(const one of on(p))for(const part of one.parts){
   if(part.kind!=='terrace'&&part.kind!=='choir'||!act(part,S,1.7)||lying.has(pose.clip))continue;
   const a=part.list[part.now],ahead=(a.q-p)*c.length;
   if(Math.abs(a.x)<60&&ahead<130&&ahead>-30)here.push([pose.position.x,pose.position.z,part]);
  }
  here.sort((a,b)=>a[0]-b[0]);figures+=here.length;
  for(let i=0;i<here.length;i++)for(let j=i+1;j<here.length&&here[j][0]-here[i][0]<1.3;j++)if(Math.hypot(here[i][0]-here[j][0],here[i][1]-here[j][1])<1.3){inside+=2;const key=p.toFixed(3);worst.set(key,(worst.get(key)??0)+1)}
 }
 t.diagnostic(figures+' figures near the rider, '+(100*inside/figures).toFixed(2)+'% within 1.3 m of another, most at '+[...worst].sort((a,b)=>b[1]-a[1]).slice(0,4).join(' '));
 assert.ok(figures>2000);assert.ok(inside/figures<.03,(100*inside/figures).toFixed(2)+'% stand inside somebody else');
});
