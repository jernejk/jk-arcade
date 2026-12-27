// Everybody and everything beside the story road before the valley, and from the van to the
// big battle: place-*.mjs. The story distance says what happens and the clock only keeps it
// breathing, so nearly all of it can be asked without a picture.
import assert from 'node:assert/strict';
import test from 'node:test';
import {BoxGeometry,Euler,Frustum,Group,InstancedMesh,Matrix4,Mesh,PerspectiveCamera,Raycaster,ShaderLib,Vector3} from '../vector-tide/three.mjs';
import {joints} from '../vector-tide/crowd.mjs';
import {contact,gates} from '../vector-tide/doom-return.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {point} from '../vector-tide/moon-forms.mjs';
import {thin,tune} from '../vector-tide/tune.mjs';
import {Pen,folk,lapTime,seat} from '../vector-tide/place-kit.mjs';
import {Race} from '../vector-tide/race.mjs';
import {pilots} from '../vector-tide/ships.mjs';
import {pickSpots,spotUniforms} from '../vector-tide/spots.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {roadClearance} from './vector-clearance.mjs';

const c=createDoomVisit(),group=new Group(),race=new Race(c,pilots,{laps:3,format:'tour',solo:true}),guide=new Guide(race,true);
const draw=c.scenery({course:c,group,camera:new PerspectiveCamera(60,1,1,1100),random:rand(c.seed)});
const pose=(p,t=p*lapTime)=>{race.me.s=p*c.length;race.me.x=0;draw(t,1/60,{s:p*c.length});group.updateMatrixWorld(true)};
pose(0);
const layers=['Prior timeline scenery','Heist timeline scenery'].map(name=>group.getObjectByName(name));
const places=[[0,'The avenue',-.1,.105],[0,'The river',.068,.147],[0,'The hill towns',.094,.34577],[0,'The airfield',.222,.4445],[0,'The lookout',.303,.365],
 [0,'The canary',.7,.7915],[0,'Quiet city',.748,.886],[0,'Loose pages',.758,.889],[0,'Slip Nine',.88,1],
 [1,'Clockmakers’ Row',.996,1.128],[1,'Night ferries',1.01,1.2255],[1,'The return',1.22,1.269],[1,'The muster',1.269,1.329]]
 .map(([lap,name,from,to])=>({name,from,to,lap,root:layers[lap].children.find(o=>o.name===name)}));
const crowds=layers.map(layer=>layer.children.filter(o=>o.isInstancedMesh&&/^(First|Second) lap · /.test(o.name)));
const mine=[...places.map(({root})=>root),...crowds.flat()];
const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const faces=o=>(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
const span=(from,to,step)=>Array.from({length:Math.floor((to-from)/step+1e-9)+1},(_,i)=>from+i*step);
// The two stretches of the ride that these places belong to.
const early=[0,.41],late=[.72,1.329];

// Whoever is there right now: what they are, where they stand and what they are doing.
const own=new Matrix4(),people=/ people$|points-keeper$/;
function living(kind=/./){
 return crowds.flat().filter(o=>shown(o)&&kind.test(o.name)).flatMap(mesh=>Array.from({length:mesh.count},(_,k)=>{
  mesh.getMatrixAt(k,own);
  const {play}=mesh.geometry.attributes,at=new Vector3().setFromMatrixPosition(own),size=new Vector3().setFromMatrixColumn(own,1).length();
  return {label:mesh.name.replace(/^\w+ lap · /,''),at,size,matrix:own.clone(),row:play.getX(k),was:play.getY(k),blend:play.getZ(k)};
 })).filter(({size})=>size>.2);
}
// Where a joint of one of the townsfolk is. Everybody with this body has the same bones.
const {rig}=folk(),slot=Object.fromEntries(joints.map((name,i)=>[name,i]));
function bone(who,name,x=0,y=0,z=0){
 const at=row=>{const i=Math.floor(row),[a,b]=[rig.rows[i],rig.rows[i+1]??rig.rows[i]].map(m=>new Vector3(x,y,z).applyMatrix4(m[slot[name]]));return a.lerp(b,row-i)};
 const spot=at(who.row);
 return who.blend?spot.lerp(at(who.was),who.blend):spot;
}
const world=(who,...joint)=>bone(who,...joint).applyMatrix4(who.matrix);
const clipOf=row=>Object.entries(rig.clips).find(([,{start,frames,loop}])=>row>=start&&row<start+frames+(loop?0:1))?.[0];
// The lens of the scenic ride at the last pose.
function lens(aspect){
 const cam=new PerspectiveCamera(60,aspect,1,1100),shot=guide.shot;
 if(shot.kind==='landmark')landmarkCamera(cam,shot.stop,shot.t);else pilotCamera(cam,c,race.me,shot);
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 return cam;
}
const aspects={desktop:16/9,phone:390/844};
const framed=(at,cam)=>{const q=at.clone().project(cam);return Math.abs(q.x)<.97&&Math.abs(q.y)<.97&&Math.abs(q.z)<1};
// Can the rider see somebody? At least eight pixels high in a picture of 1080, and not behind
// a wall that is there right now.
const walls=[];group.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.opticalOnly&&!o.material?.transparent)walls.push(o)});
const look=new Raycaster(),eye=new Vector3(),chest=new Vector3();
function seen({matrix,size},cam,solid){
 chest.set(0,.7,0).applyMatrix4(matrix);if(!framed(chest,cam))return false;
 const far=chest.distanceTo(eye.copy(cam.position));
 if(size*1.8/far/Math.tan(cam.fov*Math.PI/360)*540<8)return false;
 look.camera=cam;look.far=far-1.5;look.set(eye,chest.sub(eye).normalize());
 return !look.intersectObjects(solid,false).length;
}

test('every place is there for its own part of the ride, and costs nothing anywhere else',()=>{
 for(const {name,root} of places)assert.ok(root,name);
 const marks=places.flatMap(({from,to})=>[from,to]).flatMap(p=>[p-1e-4,p+1e-4]).filter(p=>p>=0);
 for(const p of [...span(0,2.99,.006),...marks]){
  pose(p);
  for(const {name,from,to,lap,root} of places)assert.equal(shown(root),p>=from&&p<to&&(lap?p>=1:p<1),name+' at '+p);
  if(!places.some(({from,to})=>p>=from&&p<to))assert.equal(living().length,0,'nobody is left over at '+p);
 }
});

test('what the places keep in store stays inside the seventy thousand triangles they were given',t=>{
 // The same two poses that the budget of the whole story counts.
 pose(0);pose(.762);
 let stock=0;for(const root of mine)root.traverse(o=>{if(o.isMesh)stock+=faces(o)});
 t.diagnostic(Math.round(stock)+' triangles in store');
 assert.ok(stock>40000&&stock<=70000,'in store '+stock);
});

test('a jump, a pause and a second ride show exactly the same frame',()=>{
 const plain=v=>typeof v==='number'?v:v?.isTexture?0:Array.isArray(v)?v.map(plain):v?.toArray?v.toArray():0;
 const frame=()=>{
  const out=new Map();
  for(const root of mine.filter(shown))root.traverseVisible(o=>{
   if(!o.isMesh)return;
   const {play}=o.geometry.attributes,n=o.isInstancedMesh?o.count:0;
   out.set(root.name+' / '+o.name+' / '+out.size,[n,...o.matrixWorld.elements,...(n?o.instanceMatrix.array.slice(0,n*16):[]),...(play?play.array.slice(0,n*4):[]),
    JSON.stringify(Object.entries(o.material.uniforms??{}).map(([key,{value}])=>[key,plain(value)]))].join());
  });
  return out;
 };
 const same=(a,b,when)=>{assert.deepEqual([...b.keys()],[...a.keys()],when);for(const [name,value] of a)assert.ok(b.get(name)===value,name+' '+when)};
 const moments=[.018,.05,.0852,.1,.135,.17,.2,.23,.2795,.2905,.311,.3185,.3205,.3324,.3365,.34,.349,.372,.386,.393,.43,.72,.7712,.8325,.87,.9385,.96,.9985,1.003,1.05,1.12,1.16,1.21,1.2366,1.26,1.28,1.32];
 const first=moments.map(p=>{pose(p);return frame()});
 // Somewhere else in between, and backwards.
 for(let i=moments.length-1;i>=0;i--){
  pose(moments[(i*11+5)%moments.length]);pose(moments[i]);same(first[i],frame(),'after a jump to '+moments[i]);
  pose(moments[i]);same(first[i],frame(),'standing still at '+moments[i]);
 }
});

test('with Reduce Motion everybody still gets where they are going, at the same moment',t=>{
 let most=0,count=0,far=0;
 for(const p of [...span(...early,.0115),...span(.73,late[1],.0115)]){
  pose(p);const moving=living();pose(p,0);const still=living();
  assert.equal(still.length,moving.length,'the same people at '+p);
  for(const [i,who] of still.entries()){const d=who.at.distanceTo(moving[i].at);most=Math.max(most,d);count++;if(d>1.5)far++}
 }
 t.diagnostic(count+' people and animals compared, '+far+' of them more than a step apart, at most '+most.toFixed(2)+' m');
 // The merry-go-round and what hangs on silk go by the clock. Nobody walks by it.
 // Fewer to compare than there used to be: from the van to the return hardly anybody is left.
 assert.ok(count>3000&&far<count*.01&&most<8,far+' of '+count+' apart, by up to '+most);
});

test('feet stay where they are put, and nobody stops in the middle of a step',t=>{
 const dt=1/60/lapTime,running=/^(run|jog|dash|flee|scurry|lug|cradle|rush)$/,steps={walk:[0,0],run:[0,0]},frozen=[];
 for(const p of [...span(...early,.0045),...span(.75,late[1],.0045)]){
  pose(p);const before=living(people);pose(p+dt);const after=living(people);
  if(before.length!==after.length)continue;
  for(const [i,a] of before.entries()){
   const b=after[i],clip=clipOf(a.row);
   // Not while one thing becomes another, and not while somebody comes into view.
   if(a.blend||b.blend||Math.abs(a.size-b.size)>1e-6||clip!==clipOf(b.row)||!rig.clips[clip].stride)continue;
   if(Math.abs(a.row-b.row)<1e-6){frozen.push(clip+' at '+p.toFixed(4));continue}
   const count=steps[running.test(clip)?'run':'walk'];count[1]++;
   if(['footL','footR'].some(name=>{const f=world(a,name),g=world(b,name);return bone(b,name).y<.12&&Math.hypot(g.x-f.x,g.z-f.z)/b.size<.02}))count[0]++;
  }
 }
 t.diagnostic(Object.entries(steps).map(([name,[firm,all]])=>firm+' of '+all+' moments of a '+name+' have a foot planted').join(', '));
 assert.deepEqual(frozen,[]);
 // Somebody who runs is in the air for a part of every step.
 assert.ok(steps.walk[1]>800&&steps.walk[0]/steps.walk[1]>.98&&steps.run[1]>300&&steps.run[0]/steps.run[1]>.6);
});

test('nobody jumps from one pose or place to another',t=>{
 const dt=1/60/lapTime;let most=0,at='';
 for(const [from,to] of [[.055,.0985],[.182,.222],[.372,.402],[.93,.957],[1.234,1.2685]])for(let p=from;p<to;p+=dt*6){
  pose(p);const before=living(people);pose(p+dt);const after=living(people);
  if(before.length!==after.length)continue;
  for(const [i,a] of before.entries()){
   const b=after[i];if(Math.abs(a.size-b.size)>1e-6)continue;
   for(const name of ['head','itemR','itemL']){const d=world(a,name).distanceTo(world(b,name))/b.size;if(d>most){most=d;at=name+' of '+a.label+' in '+clipOf(b.row)+' at '+p.toFixed(5)}}
  }
 }
 t.diagnostic('the farthest in a sixtieth of a second is '+most.toFixed(3)+' of a body: '+at);
 assert.ok(most<.35,most+' '+at);
});

test('Fast and Saver keep the bridge pair, both crews of the yard and the couriers while thinning extras',()=>{
 const before=tune.crowd,couriers=group.getObjectByName('Couriers of Slip Nine · walls'),table=seat(c,1.2983,40.4,0,0);
 const bridge=seat(c,.0795,0,0,0),at=(x,z)=>new Vector3(x,15.8,z).applyMatrix4(bridge);

 try{
  // They come into view from .9355 on, and stand there at their full size by .94.
  thin('high');pose(.94);const handlers=living(/ people$/);assert.equal(handlers.length,6);
  assert.deepEqual(handlers.map(w=>clipOf(w.row)),['fasten','trace','trace','asleep','lookUp','weld']);
  pose(1.274);const full=living().length;
  for(const quality of ['low','saver']){
   thin(quality);
   for(const p of span(.076,.080,.0005)){
    pose(p);
    for(const point of [at(-3.4,-1),at(-1.2,-.2)])assert.ok(living(people).some(w=>w.at.distanceTo(point)<.05),quality+' bridge '+p);
   }
   pose(.94);const a=living(people);
   for(const who of handlers)assert.ok(a.some(w=>w.at.distanceTo(who.at)<.01),quality+' workshop');
   pose(.9401);const b=living(people);
   assert.equal(a.length,b.length);
   for(const who of a)assert.ok(b.some(w=>w.at.distanceTo(who.at)<.5),quality+' keeps the same people across the shot');
   for(const p of span(1.270,1.280,.001)){
    pose(p);assert.equal(couriers.count,6);
    // Two read the ground ahead on the ledge below the mountain, at every setting.
    const readers=living(people).filter(w=>clipOf(w.row)==='trace'&&w.at.distanceTo(new Vector3().setFromMatrixPosition(table))<6);
    assert.equal(readers.length,2,quality+' survey at '+p);
   }
   pose(1.274);assert.ok(living().length<full,quality+' still saves background figures');
  }
 }finally{tune.crowd=before}
});

test('the years after are nearly empty, and the return is not',t=>{
 // The people that are drawn, animals and birds aside. The keeper who writes it all down counts.
 const count=p=>{pose(p);return living(people).length},most=(from,to)=>Math.max(...span(from,to,.002).map(count));
 const [street,yard,ferry,back]=[.8,.95,1.1,1.26].map(count);
 t.diagnostic('people at .80, .95, 1.10 and 1.26: '+[street,yard,ferry,back].join(', '));
 assert.ok(street>0&&street<=3,'streets: '+street);
 assert.ok(yard>0&&yard<=7,'Slip Nine: '+yard);
 assert.ok(ferry>0&&ferry<=5,'the way back: '+ferry);
 assert.ok(back>=20&&back>=3*Math.max(street,yard,ferry),'the return: '+back);
 // And not only at those four moments.
 const quiet=[[.77,.886],[.93,.999],[1.004,1.219]].map(([from,to])=>most(from,to));
 t.diagnostic('at most '+quiet.join(', ')+' in the streets, at the yard and on the way back');
 assert.ok(quiet[0]<=8&&quiet[1]<=7&&quiet[2]<=6,'crowded: '+quiet);
 // Nobody has anything to celebrate before the light.
 const party=/^(cheer|dance|clap|wave|waveOff|toast|hug)$/;
 for(const p of span(.77,1.219,.002)){pose(p);for(const who of living(people))assert.ok(!party.test(clipOf(who.row)),clipOf(who.row)+' at '+p)}
});

test('nobody comes or goes in the middle of a picture, only with a cut or from far away',t=>{
 const step=4e-4,sudden=[];let changes=0;
 const frame=p=>{pose(p);const {kind,stop}=guide.shot;return {shot:kind+(stop?.title??''),all:living(),cams:Object.values(aspects).map(lens),solid:walls.filter(shown)}};
 // Whoever is on the way somewhere is still close by a sixtieth of a second later. A bird gets farther.
 const missing=(who,list)=>!list.some(({label,at})=>label===who.label&&at.distanceTo(who.at)<(/^birds/.test(label)?4:1));
 // The lap changes in the middle of a light, so nobody is compared across the line.
 for(const [from,to] of [[0,.4445],[.7,1],[1,late[1]]]){
  const count=p=>{pose(p);return living().length};let n=count(from);
  for(let p=from+step;p<to;p+=step){
   const was=n;n=count(p);if(n===was)continue;
   // Somebody has come or gone. In the compound everybody else is simply there again, in a
   // flash of gold, and that is the story.
   if(p>1.236&&p<1.241)continue;
   changes++;let a=frame(p-step);
   for(let i=1;i<=4;i++){
    const b=frame(p-step+i*step/4);
    if(a.shot===b.shot)for(const [one,other,what] of [[b,a,' comes at '],[a,b,' goes at ']])for(const who of one.all)
     if(missing(who,other.all)&&one.cams.some(cam=>seen(who,cam,one.solid)))sudden.push(who.label+what+p.toFixed(4));
    a=b;
   }
  }
 }
 t.diagnostic(changes+' times somebody comes into view or is left behind');
 assert.deepEqual(sudden,[]);
 assert.ok(changes>150,'looked at '+changes);
});

test('the avenue rescue stays in shot through the lift',()=>{
 for(const p of [.08,.083,.086,.0878]){
  pose(p);
  const pair=living(people).filter(who=>['getUp','helpUp'].includes(clipOf(who.row)));
  assert.equal(pair.length,2);
  for(const aspect of Object.values(aspects)){
   const cam=lens(aspect);
   for(const who of pair)assert.ok(framed(world(who,'head'),cam),clipOf(who.row)+' at '+p);
  }
 }
});

test('the portrait camera holds a rooftop reunion before the eclipse',()=>{
 for(const p of [1.2405,1.242,1.244]){
  pose(p);
  const cam=lens(aspects.phone),pad=c.point(1.244,62,25).p;
  const hugs=living(people).filter(who=>clipOf(who.row)==='hug'&&who.at.y>pad.y+12);
  assert.ok(hugs.filter(who=>framed(world(who,'head'),cam)).length>=2,'rooftop at '+p);
 }
});

test('nobody sinks into what they stand on, whatever they do',()=>{
 const sole=rig.size.sole;
 for(const [name,{start,frames}] of Object.entries(rig.clips)){
  // Whoever rides or rows has the feet on something else.
  if(['ride','row'].includes(name))continue;
  for(let row=start;row<=start+frames;row++){
   const who={row:Math.min(row,rig.rows.length-1)};
   const low=Math.min(...['footL','footR'].flatMap(foot=>[bone(who,foot,0,-sole,-.06).y,bone(who,foot,0,-sole,.17).y]));
   assert.ok(low>-.1,name+' sinks to '+low.toFixed(3));
   assert.ok(bone(who,'head').y>.05&&bone(who,'torso').y>0,name+' is under the ground');
  }
 }
});

test('the reduced airport duel holds grounded poses and the effects of the same instant',()=>{
 const find=name=>group.getObjectByName(name),guard=find('Runway · shield'),suit=find('Runway · repulsors');
 const beam=find('Palm to shield'),flare=find('Shield flare'),bounce=find('Ray off the shield');
 const wet=find('Wet concrete').material.uniforms,sparks=find('The clash · sparks').material.uniforms;
 const ropes=find('Ropes of the slow parcel · walls');
 const frame=()=>[guard.position.x,suit.position.x,beam.scale.y,bounce.scale.y,wet.clash.value,
  ...wet.blue.value.toArray(),...wet.red.value.toArray(),sparks.S.value,...ropes.instanceMatrix.array];
 pose(.377,1);assert.ok(guard.position.y>4);
 for(const [p,still,lit,reflected] of [[.399,.401,false,false],[.394,.395,true,true],[.377,.3855,false,false],
  [.391,.3882,true,false],[.3865,.3855,false,false],[.387,.3882,true,false]]){
  pose(still,1e-9);const reference=frame();
  pose(p,0);
  assert.equal(guard.position.y,0);assert.equal(suit.position.y,0);
  assert.equal(beam.visible,lit);assert.equal(flare.visible,lit);assert.equal(bounce.visible,reflected);
  if(lit)assert.ok(beam.localToWorld(new Vector3(0,1,0)).distanceTo(flare.getWorldPosition(new Vector3()))<1e-5);
  const actual=frame();
  assert.ok(reference.every((v,i)=>Math.abs(v-actual[i])<1e-5),'duel and effects at '+p);
 }
});

test('the shield clears the banked deck throughout the landing',()=>{
 const clear=roadClearance(c,{floor:0,margin:0}),shield=group.getObjectByName('Runway · shield');
 const parts=[],waist=new Vector3(0,6.4,0),v=new Vector3(),turn=new Euler();
 // The shield follows the whole arm. Put its triangles where fxPlace puts them, including
 // the bend at the waist and the drop at the hips. The carved figure alone stays clear.
 shield.traverse(o=>{
  if(!o.geometry?.attributes.joint)return;
  const {position,joint}=o.geometry.attributes,index=o.geometry.index.array,faces=[];
  for(let i=0;i<index.length;i+=3){
   const face=index.subarray(i,i+3);
   if(face.every(j=>joint.getZ(j)===1))faces.push(...face);
  }
  if(!faces.length)return;
  const mesh=new Mesh(o.geometry.clone().setIndex(faces)),shader={...ShaderLib.lambert,uniforms:{}};
  mesh.name=shield.name;
  o.material.onBeforeCompile(shader);
  parts.push({mesh,o,position,uniforms:shader.uniforms});
 });
 assert.ok(parts.length);
 for(const p of span(.3806,.3834,.0001))for(const t of [0,Math.PI/2.2,3*Math.PI/2.2]){
  pose(p,t);
  for(const {mesh,o,position,uniforms:{fxLean,fxArm,fxHip}} of parts){
   turn.set(...fxLean.value.toArray(),'YXZ');
   mesh.matrixWorld.copy(o.matrixWorld);
   const xyz=mesh.geometry.attributes.position;
   for(const j of mesh.geometry.index.array){
    v.fromBufferAttribute(position,j).add(fxArm.value).sub(waist).applyEuler(turn).add(waist).add(fxHip.value);
    xyz.setXYZ(j,v.x,v.y,v.z);
   }
   assert.ok(clear(mesh)>0);
  }
 }
});

test('everything beside the road leaves the road free, and so does everybody',t=>{
 const checks=[roadClearance(c),roadClearance(c.lap2Road)];
 // A person, an animal or a bird as a box, wherever the crowd has put one.
 const holder=new Group(),box=new BoxGeometry(.7,1.8,.6).translate(0,.9,0),wing=new BoxGeometry(.6,.3,.4).translate(0,.15,0);
 const crowd=[box,wing].map((shape,i)=>{const mesh=new InstancedMesh(shape,undefined,400);mesh.name=i?'a bird':'somebody';holder.add(mesh);return mesh});
 const still=/ · (walls|lights|cloth|signs|dust|sparks)$/;
 let moments=0;
 for(const {from,to,lap,root} of places){
  pose((Math.max(lap,from)+to)/2);checks[lap](root);
  for(const p of span(Math.max(lap,from),to-1e-5,.0047)){
   pose(p);
   checks[lap](root,true,o=>o.isInstancedMesh||o.parent!==root||!still.test(o.name));
   const all=living(),bird=all.filter(({label})=>/^birds/.test(label)),others=all.filter(({label})=>!/^birds/.test(label));
   for(const [mesh,list] of [[crowd[0],others],[crowd[1],bird]]){mesh.count=list.length;for(const [i,{matrix}] of list.entries())mesh.setMatrixAt(i,matrix)}
   checks[lap](holder);moments++;
  }
 }
 t.diagnostic(moments+' moments checked');
});

test('the places take few draws, on a desktop and on an upright phone',t=>{
 const view=new Frustum(),full=new Matrix4();
 for(const [name,aspect] of Object.entries(aspects)){
  let most=0,at=0;
  for(const p of [...span(...early,.004),...span(...late,.004)]){
   pose(p);const cam=lens(aspect);view.setFromProjectionMatrix(full.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   let n=0;for(const root of mine.filter(shown))root.traverseVisible(o=>{if(o.isMesh&&(!o.frustumCulled||view.intersectsObject(o)))n++});
   if(n>most){most=n;at=p}
  }
  t.diagnostic(name+': at most '+most+' draws, at '+at.toFixed(3));
  assert.ok(most<=60,name+' takes '+most+' draws at '+at);
 }
});

test('the busy avenues, the flight from the mine and the reunion stay inhabited',t=>{
 for(const [from,to] of [early,late]){
  const empty={desktop:[],phone:[]};
  let samples=0;
  for(let i=0;i<60;i++){
   const p=from+(i+.5)*(to-from)/60;
   if(p>=.765&&p<1.235)continue; // The missing are meant to be missing.
   pose(p);samples++;
   const all=living(),solid=walls.filter(shown);
   for(const [name,aspect] of Object.entries(aspects)){const cam=lens(aspect);if(!all.some(who=>seen(who,cam,solid)))empty[name].push(i)}
  }
  t.diagnostic(from+'–'+to+': '+Object.entries(empty).map(([name,list])=>list.length+' empty frames of '+samples+' on the '+name).join(', '));
  for(const [name,list] of Object.entries(empty))for(let i=1;i<list.length;i++)assert.ok(list[i]-list[i-1]>1,name+' frames '+list[i-1]+' and '+list[i]+' of '+from+'–'+to+' are empty');
 }
});

test('nothing of the Row stands before the six stones or the big reversing clock',t=>{
 const ray=new Raycaster(),clock=group.getObjectByName('Borrowed time · dock escapement'),wharf=c.point(1.036);
 pose(1.01);
 // Six ports in two rows on the front of the first wharf: the middle and the four corners of each.
 const stones=[-54,-45,-36].flatMap(x=>[7,-2].flatMap(h=>[[0,0],[4,0],[-4,0],[0,4],[0,-4]].map(([a,b])=>point(wharf,x+a,h+b,34.4))));
 const front=new Raycaster(),coast=group.getObjectByName('Tide doors along the cut');
 for(let i=0;i<stones.length;i+=5){
  front.set(stones[i].clone().addScaledVector(wharf.forward,-3),wharf.forward);front.far=4;
  assert.ok(front.intersectObject(coast,true).length,'there is a port behind stone '+i/5);
 }
 const dial=Array.from({length:13},(_,i)=>i?new Vector3(Math.sin(i*Math.PI/6)*13,Math.cos(i*Math.PI/6)*13,1).applyMatrix4(clock.matrixWorld):clock.getWorldPosition(new Vector3()));
 // The lowest tip of one stone hangs six metres under the road and is behind the quay.
 const looks=[0,0];
 for(const [k,[marks,from,to]] of [[stones,1.009,1.028],[dial,1.012,1.053]].entries())for(const p of span(from,to,.0025)){
  pose(p);const things=[];places[8].root.traverseVisible(o=>{if(o.isMesh&&!o.userData.opticalOnly)things.push(o)});
  for(const aspect of Object.values(aspects)){
   const cam=lens(aspect);ray.camera=cam;
   for(const [i,mark] of marks.entries()){
    if(!framed(mark,cam)||!k&&i===29)continue;
    ray.far=mark.distanceTo(cam.position)-1;ray.set(cam.position,mark.clone().sub(cam.position).normalize());looks[k]++;
    const hit=ray.intersectObjects(things,false)[0];
    assert.ok(!hit,(hit?.object.name??'')+' hides '+(k?'the clock':'stone '+i/5)+' at '+p);
   }
  }
 }
 t.diagnostic(looks[0]+' looks at the six stones, '+looks[1]+' at the clock');
 assert.ok(Math.min(...looks)>60);
});

test('one points-keeper is on watch at eight places, and never two in one picture',t=>{
 const posts=[[.033,.101],[.148,.2215],[.249,.3245],[.32,.386],[.75,.812],[.947,1],[1.094,1.1465],[1.22,1.269]],step=.002,metres=5453*step/34;
 const inView=(who,cam)=>framed(world(who,'head'),cam);
 const long=posts.map(([from,to])=>span(from+1e-4,to-1e-4,step).reduce((sum,p)=>{pose(p);const list=living(/points-keeper/);return Object.values(aspects).map((aspect,i)=>sum[i]+(list.some(who=>inView(who,lens(aspect)))?metres:0))},[0,0]));
 t.diagnostic('seconds in the picture, desktop and phone: '+long.map(pair=>pair.map(v=>v.toFixed(1)).join('/')).join(', '));
 for(const [i,[wide,tall]] of long.entries())assert.ok(wide>1.5&&tall>1.5,'post '+(i+1)+' can be seen: '+wide+' and '+tall+' s');
 for(const p of [...span(...early,.004),...span(...late,.004)]){
  pose(p);const list=living(/points-keeper/);
  for(const aspect of Object.values(aspects))assert.ok(list.filter(who=>inView(who,lens(aspect))).length<2,'two of them at '+p);
 }
});

test('the old yard stays dark and only the gates light in sequence',()=>{
 for(let i=1;i<=3;i++){
  const panes=group.getObjectByName('Windows of the yard · '+i);
  assert.ok(panes);
  assert.equal(panes.geometry.attributes.room,undefined,'no workers in the windows');
  const {color}=panes.geometry.attributes;
  for(let j=0;j<color.count;j++)assert.ok(color.getX(j)<.06&&color.getY(j)<.1&&color.getZ(j)<.15);
 }
 const stands=[.958,.968,.983,.993];
 for(const [i,on] of gates.entries()){assert.ok(on>(gates[i-1]??contact),'gate '+i+' waits for its turn');assert.ok(on+.0045<stands[i],'gate '+i+' is lit in time')}
 // Every corner of those lights knows its moment. None of them is on before the gates wake.
 const {room}=group.getObjectByName('Lights of the four gates').geometry.attributes;
 for(let i=0;i<room.count;i++)assert.ok(room.getW(i)>contact,'dark until the plug is in');
});

test('the pen fills a face with any number of corners',()=>{
 for(const n of [3,4,5,6,7,8,11]){
  const pen=new Pen(),r=2;
  pen.face(0x808080,...Array.from({length:n},(_,i)=>[r*Math.cos(i*2*Math.PI/n),r*Math.sin(i*2*Math.PI/n),0]));
  const {positions,indices}=pen.lit,at=i=>new Vector3().fromArray(positions,indices[i]*3);
  let area=0;for(let i=0;i<indices.length;i+=3)area+=at(i+1).sub(at(i)).cross(at(i+2).sub(at(i))).length()/2;
  assert.ok(Math.abs(area-n/2*r*r*Math.sin(2*Math.PI/n))<1e-6,n+' corners cover '+area);
 }
});

test('no two colours share a plane, where the picture would flicker between them',t=>{
 // What stands still belongs together. Whatever moves is looked at by itself.
 const solid=o=>o.isMesh&&!o.material.transparent,sets=places.flatMap(({name,root})=>{
  const own=new Map(),add=(key,...list)=>own.set(key,[...own.get(key)??[],...list.filter(solid)]);
  for(const o of root.children)if(o.isMesh)add(o.isInstancedMesh?o.name.replace(/ · \w+$/,''):name,o);else add(o.name,...o.children);
  return [...own].map(([key,list])=>[key,list,key===name?2.4:.5]);
 });
 const [e,f,q]=[0,1,2].map(()=>new Vector3()),spots=[],shared=[];let count=0;
 for(let i=1;i<5;i++)for(let j=1;j<6-i;j++)spots.push([i/6,j/6,1-(i+j)/6]);
 const mix=(corners,by,out)=>{out.set(0,0,0);for(let i=0;i<3;i++)out.addScaledVector(corners[i],by[i]);return out};
 // How much of each corner there is at a spot. Inside the face it is some of all three.
 const shares=({p,n,twice},at)=>p.map((_,i)=>e.subVectors(p[(i+1)%3],at).cross(f.subVectors(p[(i+2)%3],at)).dot(n)/twice);
 for(const [name,meshes,size] of sets){
  const all=[],cells=new Map(),done=new Set();
  for(const mesh of meshes){
   const {index,attributes:{position,color}}=mesh.geometry;
   for(let i=0;i<(index??position).count;i+=3){
    const read=from=>[0,1,2].map(k=>new Vector3().fromBufferAttribute(from,index?index.getX(i+k):i+k));
    const p=read(position),n=e.subVectors(p[1],p[0]).cross(f.subVectors(p[2],p[0])).clone(),twice=n.length();if(twice<.008)continue;
    const id=all.push({mesh,p,n:n.divideScalar(twice),twice,tones:color&&read(color)})-1;
    const [lo,hi]=[Math.min,Math.max].map((pick,k)=>['x','y','z'].map(axis=>Math.floor((pick(...p.map(v=>v[axis]))+(k?.01:-.01))/size)));
    for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const key=[x,y,z].join();if(cells.has(key))cells.get(key).push(id);else cells.set(key,[id])}
   }
  }
  count+=all.length;
  for(const ids of cells.values())for(let k=1;k<ids.length;k++)for(let l=0;l<k;l++){
   const a=all[ids[k]],b=all[ids[l]],key=ids[k]*1e6+ids[l];
   if(a.n.dot(b.n)<.99995||Math.abs(e.subVectors(b.p[0],a.p[0]).dot(a.n))>.05||done.has(key))continue;
   done.add(key);const [big,small]=a.twice>b.twice?[a,b]:[b,a];
   if(spots.some(by=>{
    mix(small.p,by,q);const over=shares(big,q);
    if(Math.min(...over)<0||Math.abs(e.subVectors(q,big.p[0]).dot(big.n))>.004)return false;
    return big.mesh!==small.mesh||!big.tones||mix(big.tones,over,e).distanceTo(mix(small.tones,by,f))>.015;
   }))shared.push(name+' at '+mix(small.p,[1/3,1/3,1/3],q).toArray().map(v=>v.toFixed(2)).join());
  }
 }
 t.diagnostic(count+' faces of '+sets.length+' things compared');
 assert.deepEqual(shared,[]);
 assert.ok(count>20000,'looked at '+count);
});

test('the birds that show the way through the light are the same ones on the other side',()=>{
 pose(1-1e-6);const before=living(/ birds$/);pose(1+1e-6);const after=living(/ birds$/);
 const through=before.filter(({at})=>after.some(who=>who.at.distanceTo(at)<.05)).length;
 assert.ok(through>=10,through+' of them come through');
});

test('the canary sits on the shoulder of the giant, however he moves, and leaves with the light',()=>{
 const ray=new Raycaster(),down=new Vector3(0,-1,0),giant=group.getObjectByName('Hulk holds the line');
 for(const p of span(1.2285,1.2345,.001)){
  pose(p);const [bird]=living(/ birds$/);assert.ok(bird,'it is there at '+p);
  ray.set(bird.at.clone().add(new Vector3(0,1.4,0)),down);ray.far=6;
  const hit=ray.intersectObject(giant,true).find(({object})=>shown(object));
  assert.ok(hit&&Math.abs(hit.distance-1.4)<.12,'its feet are on him at '+p+': '+(hit?(hit.distance-1.4).toFixed(2):'nothing there'));
 }
 pose(1.2345);const {at}=living(/ birds$/)[0];pose(1.2375);assert.ok(living(/ birds$/)[0].at.distanceTo(at)>6,'up and away');
});

test('every kite hangs on a string that ends in a hand, and the one that breaks loose is gone',()=>{
 const strings=group.getObjectByName('Strings of the kites · lights'),kites=group.getObjectByName('Kites · walls'),stands=[.2655,.2705,.2755,.2808,.2848,.2893,.325,.325];
 const ends=k=>{strings.getMatrixAt(k,own);return [-.5,.5].map(z=>new Vector3(0,0,z).applyMatrix4(own))};
 // The one that breaks loose, on the sixth string, is the last of the fleet.
 const tails=group.getObjectByName('Tails of the kites · walls'),row=[0,1,2,3,4,7,5,6];
 const big=i=>{kites.getMatrixAt(row[i],own);return row[i]<kites.count?new Vector3().setFromMatrixColumn(own,0).length():0};
 const flies=i=>{kites.getMatrixAt(row[i],own);return new Vector3().setFromMatrixPosition(own)};
 let held=0;
 for(const p of span(.232,.2845,.0006)){
  pose(p);
  const fists=living(/ people$/).map(who=>world(who,'itemR'));
  for(const [i,at] of stands.entries()){
   // The hands are there as soon as the rider is near enough to see them.
   if(big(i)<.1||i===5&&p>.2785||at-p>.045)continue;
   const tip=Math.min(...ends(i*4+3).flatMap(end=>fists.map(fist=>fist.distanceTo(end))));
   assert.ok(tip<.02,'string '+i+' ends '+tip.toFixed(2)+' m from a hand at '+p);held++;
  }
 }
 assert.ok(held>250,'looked at '+held);
 pose(.278);
 for(const i of stands.keys()){assert.ok(big(i)>.5);const up=flies(i);assert.ok(Math.min(...ends(i*4).map(end=>end.distanceTo(up)))<.02,'string '+i+' starts at its kite')}
 pose(.2848);assert.ok(big(5)<1e-6,'the sky has it');assert.deepEqual([kites.count,tails.count],[7,35]);
 for(const i of stands.keys())if(i!==5)assert.ok(big(i)>.5,'kite '+i+' stays');
 for(const p of [.2851,.305,.319]){
  pose(p);assert.ok(!shown(kites)&&!shown(tails)&&!shown(strings),'the warning has a clear sky');
 }
});

test('the afternoon papers drift in gusts, freeze in reduced motion and return exactly on seek',()=>{
 const pages=group.getObjectByName('Windblown notices · walls');
 const sample=(t,p=.794)=>{pose(p,t);return [...pages.instanceMatrix.array]};
 const rest=sample(0),wind=sample(7);
 assert.ok(pages.count>=30);
 assert.notDeepEqual(wind,rest);
 assert.notDeepEqual(wind,sample(7.1));
 assert.deepEqual(sample(0,.838),rest);
 assert.deepEqual(sample(7),wind);
});

test('only the keeper descends on silk and the sky clears for the duel',()=>{
 const silk=group.getObjectByName('Parcels on silk · walls');
 assert.equal(silk.instanceMatrix.count,1);
 pose(.35);assert.ok(shown(silk));
 for(const p of [.3861,.391,.4013,.414]){pose(p);assert.ok(!shown(silk))}
});

test('no light of the places flashes faster than three times a second',t=>{
 // What the rider sees of all lamps that move, twenty times a second.
 const rate=20,luma=({r,g,b})=>.3*r+.59*g+.11*b;let worst=0,where=0;
 for(const [from,to] of [early,late]){
  const curve=[],n=Math.floor((to-from)*lapTime*rate);
  for(let i=0;i<n;i++){pose(from+i/rate/lapTime);pickSpots(lens(aspects.desktop).position);curve.push(spotUniforms.shineTint.value.reduce((sum,tint)=>sum+luma(tint),0))}
  // A flash is a climb by a fifth of the brightest there is, after a fall of the same size.
  const step=.2*Math.max(...curve),flashes=[];
  let low=curve[0],high=curve[0],up=false;
  for(const [i,v] of curve.entries()){
   if(up){high=Math.max(high,v);if(v<high-step){up=false;low=v}}
   else{low=Math.min(low,v);if(v>low+step){up=true;high=v;flashes.push(i)}}
  }
  for(const i of flashes){const near=flashes.filter(j=>j>=i&&j<i+rate).length;if(near>worst){worst=near;where=from+i/rate/lapTime}}
 }
 t.diagnostic('at most '+worst+' in one second, at '+where.toFixed(4));
 assert.ok(worst<=3,worst+' flashes within a second at '+where);
});
