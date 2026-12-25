// The last battle, 1.329 to 1.889: the great ones in the middle of it. What they touch, where they
// stand, what the light takes along and what it leaves behind. The two armies round them have
// their tests in vector-doom-war.test.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import {Color,DirectionalLight,FogExp2,Group,HemisphereLight,Material,Mesh,MeshBasicMaterial,PerspectiveCamera,PlaneGeometry,Quaternion,Raycaster,Scene,ShaderLib,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {endgameCues,endgamePace,endgameShot} from '../vector-tide/doom-endgame.mjs';
import {drive} from '../vector-tide/doom-drive.mjs';
import {at,arrival,hand,jolt,spread,trodden} from '../vector-tide/finale-blows.mjs';
import {along,approach,noticed,passes} from '../vector-tide/finale-flight.mjs';
import {belt} from '../vector-tide/finale-field.mjs';
import {plot,stands} from '../vector-tide/finale-ground.mjs';
import {battleLens} from '../vector-tide/finale-lens.mjs';
import {carried,throws} from '../vector-tide/finale-relay.mjs';
import {strikes,struck} from '../vector-tide/finale-storm.mjs';
import {sits} from '../vector-tide/finale-titan.mjs';
import {Race} from '../vector-tide/race.mjs';
import {pilots} from '../vector-tide/ships.mjs';
import {pickSpots,spotUniforms} from '../vector-tide/spots.mjs';
import {landmarkCamera,pilotCamera} from '../vector-tide/tour-camera.mjs';
import {Guide} from '../vector-tide/tour-guide.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import {act,pose} from '../vector-tide/war-field.mjs';
import {battleground} from '../vector-tide/war-ground.mjs';
import {raise} from '../vector-tide/war.mjs';
import {harbours,outward} from '../vector-tide/finale-harbours.mjs';
import {askew,gates,stills} from '../vector-tide/war-scenes.mjs';
import {roadClearance} from './vector-clearance.mjs';

const course=createDoomVisit(),length=course.length,ground=battleground(course),field=raise(ground,length),{clock}=field;
const [line,relay,hammer,holds,snap]=['Last stand below the mountain','Gauntlet relay across the landing','Steve catches Mjolnir','The team holds the field','Tony’s last snap'],sites=[line,relay,hammer,holds,snap],bank='Battlefield · the broken escarpment';
// When each of them is there, and where the lens rides behind the ship.
const stretches=[[line,1.329,1.395],[relay,1.381,1.509],[hammer,1.477,1.613],[holds,1.556,1.708],[snap,1.674,1.893],[bank,1.329,1.889]];
const drives=[[1.329,1.337],[1.381,1.419],[1.493,1.549],[1.606,1.619],[1.674,1.721]];

// The whole story world with a sky, a sun and a road that it can grade, as the game has them.
// Nobody looks at what is painted on the road here, so a pen that draws nothing will do.
const pen=new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>pen})};
const group=new Group(),scene=new Scene(),sky=Object.fromEntries(['topColor','midColor','sunColor','seaColor','haze'].map(id=>[id,{value:new Color(0x506070)}]));
{
 const road=new Group(),posts=new Group(),deck=new Mesh(new PlaneGeometry(),new MeshBasicMaterial());
 deck.name='Race deck';posts.name='Road markers';road.add(deck);sky.dark={value:0};
 scene.fog=new FogExp2(0x334455,.0018);scene.add(new DirectionalLight(),new HemisphereLight(),road,posts,group);
}
const draw=course.scenery({course,group,scene,sky,camera:new PerspectiveCamera(60,16/9,1,1100),random:rand(course.seed)});
const [sun,fill,practical]=['isDirectionalLight','isHemisphereLight','isPointLight'].map(kind=>scene.children.find(o=>o[kind]));
const show=(p,t=160*p)=>{draw(t,1/60,{s:p*length});group.updateMatrixWorld(true)};
const find=(name,inside)=>{const node=(inside?group.getObjectByName(inside):group).getObjectByName(name);assert.ok(node,name+' is there');return node};
const world=(node,out=new Vector3())=>node.getWorldPosition(out),apart=(a,b)=>world(a).distanceTo(world(b));
const seen=node=>{for(let o=node;o;o=o.parent)if(!o.visible)return false;return true};
// At the second `S` of the ride.
const strike=(S,t=1.7)=>show(clock.when(S),t);
// The lens of the Scenic Ride, whoever holds it at that lap.
const race=new Race(course,pilots,{laps:1,format:'tour',solo:true}),guide=new Guide(race,true);
function lens(camera,p){
 race.me.s=p*length;race.me.x=0;
 const {shot}=guide;
 if(shot.kind==='landmark')landmarkCamera(camera,shot.stop,shot.t);else pilotCamera(camera,course,race.me,shot);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 return shot.kind;
}
// What a material hands to its shader, also when somebody has added lines of their own to that.
const shaders=new Map(),texts={MeshLambertMaterial:'lambert',MeshBasicMaterial:'basic',MeshPhongMaterial:'phong'};
function read(material){
 if(!shaders.has(material)){
  const text=ShaderLib[texts[material.type]],shader={uniforms:{...material.uniforms},vertexShader:text?.vertexShader,fragmentShader:text?.fragmentShader};
  if(text&&material.onBeforeCompile!==Material.prototype.onBeforeCompile)material.onBeforeCompile(shader);
  shaders.set(material,shader.uniforms);
 }
 return shaders.get(material);
}

test('a ride, a jump and a step back all find the great ones, their light and the sky in the same state',t=>{
 const plain=v=>v===null||typeof v!=='object'?v:v.isTexture?0:Array.isArray(v)?v.map(plain):ArrayBuffer.isView(v)?[...v]:v.toArray?v.toArray():0;
 // A light that is out keeps the place, the direction and the colour it had. Nobody can see that.
 const lit=(places,tints)=>places.map((v,i)=>tints[i].r+tints[i].g+tints[i].b>0?v.toArray():0),eye=new Vector3();
 // The same goes for a ring in the grass that has run out, and for the wind in which somebody
 // will come apart later on.
 const idle=(own,id)=>id==='formKey'&&!(own.formShade.value>0)||/^un(Way|Back)$/.test(id)&&own.unGone?.value===0;
 const given=(own,id,value)=>idle(own,id)?0:id==='pool'?lit(value,(own.glim??own.tint).value):id==='grassWave'?value.map(w=>w.w>0?w.toArray():0):id==='ringTone'?value.map((c,i)=>own.ring.value[i].w>0?c.toArray():0):plain(value);
 const picture=(p,t)=>{
  pickSpots(eye.copy(course.at(p*length-20,0,6).p));
  const out={sky:Object.values(sky).map(({value})=>plain(value)),fog:[...scene.fog.color.toArray(),scene.fog.density],lights:[sun,fill,practical].map(o=>o.intensity?[o.intensity,...o.color.toArray(),...(o===practical?o.position.toArray():[])]:0),
   spots:[lit(spotUniforms.shineSpot.value,spotUniforms.shineTint.value),plain(spotUniforms.shineTint.value)]};let n=0;
  for(const name of [...sites,bank])group.getObjectByName(name).traverseVisible(o=>{
   if(!seen(o))return;
   const key=n+++' '+o.name,{material:m,geometry:g}=o;out[key]=o.matrixWorld.toArray();
   if(!o.isMesh)return;
   if(m.color)out[key+' colour']=m.color.toArray();
   const own=read(m);for(const [id,{value}] of Object.entries(own))out[key+' '+id]=given(own,id,value);
   if(g.isInstancedBufferGeometry){out[key+' count']=g.instanceCount;for(const [id,a] of Object.entries(g.attributes))if(a.isInstancedBufferAttribute)out[key+' '+id]=[...a.array.subarray(0,g.instanceCount*a.itemSize)]}
  });
  return out;
 };
 // A place that has been through other frames on its way may differ in its last digits.
 const same=(a,b,what)=>{
  if(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length)for(let i=0;i<a.length;i++)same(a[i],b[i],what);
  else if(!(Math.abs(a-b)<1e-8))assert.deepEqual(a,b,what);
 };
 const alike=(p,then,what)=>{const now=picture(p);assert.deepEqual(Object.keys(now),Object.keys(then),what);for(const key of Object.keys(then))same(now[key],then[key],what+': '+key)};
 const marks=[1.34,1.3515,1.359,1.375,1.388,1.405,1.426,1.4505,1.4655,1.478,1.5276,1.561,1.5745,1.5876,1.598,1.627,1.6355,1.6485,1.6545,1.666,1.7015,1.7365,1.763,1.781,1.8075,1.826,1.843,1.8472,1.851,1.8605,1.868,1.8785,1.887,1.8905],first=new Map(),stills=new Map();let parts=0;
 for(let i=1320,j=0;i<=1895;i++){
  while(j<marks.length&&marks[j]<=i/1000){show(marks[j]);first.set(marks[j],picture(marks[j]));j++}
  show(i/1000);
 }
 for(const p of marks)parts+=Object.keys(first.get(p)).length;
 for(const p of marks)if(marks.indexOf(p)%4===1){show(p,0);stills.set(p,picture(p))}
 for(const p of [1.887,1.561,1.8472,1.8905,1.34,1.851,1.8905,1.6545,1.426,1.763,1.5876,1.3515,1.868,1.627,1.843,1.478,1.8075,1.375,1.6485]){show(p);alike(p,first.get(p),'jump to '+p)}
 for(let i=1895,j=marks.length-1;i>=1320;i-=2){
  while(j>=0&&marks[j]>=i/1000){show(marks[j]);alike(marks[j],first.get(marks[j]),'back to '+marks[j]);j--}
  show(i/1000);
 }
 // With reduced motion time stands still. Then a place has one picture as well.
 for(const [p,then] of [...stills].reverse()){show(p,0);alike(p,then,'the still of '+p)}
 t.diagnostic(parts+' places, colours and uniforms in '+marks.length+' pictures, and '+stills.size+' stills');
 assert.ok(parts>9000);
});

test('what is out of the ride costs nothing: every stand is there for its own stretch and no longer',()=>{
 for(const [name,from,to] of stretches){
  const node=find(name);
  for(const [p,there] of [[from-.0005,false],[from+.0005,true],[(from+to)/2,true],[to-.0005,true],[to+.0005,false]]){show(p);assert.equal(seen(node),there,name+' at '+p.toFixed(4))}
 }
});

test('the last battle keeps to its share of triangles',t=>{
 // It had 74,134 of them before it got its earth, its gates and its light, and may have 40,000 more.
 let solid=0,light=0;
 for(const name of [...sites,bank])find(name).traverse(o=>{
  if(!o.isMesh)return;
  const {index,attributes:{position}}=o.geometry,n=(index?.count??position.count)/3*(o.isInstancedMesh?o.count:1);
  if(o.userData.opticalOnly)light+=n;else solid+=n;
 });
 t.diagnostic(Math.round(solid)+' triangles of bodies and earth, '+Math.round(light)+' of light and air');
 assert.ok(solid+light<=74134+40000);
});

test('nothing solid of theirs ever reaches into the space over the road',t=>{
 // The crowds have a check of their own. Whoever is cast in one piece is bent by his shader, and
 // that he stands where he should is looked at below.
 const clear=roadClearance(course.lap2Road),solid=node=>!node.geometry?.attributes.play;let faces=0,looks=0;
 for(const [name,from,to] of stretches){
  const node=find(name),a=clock.at(from)+.02,b=clock.at(to)-.02,moments=Object.values(at).flat().flatMap(S=>[S-.05,S+.02,S+.12]).filter(S=>S>a&&S<b);
  for(let S=a;S<b;S+=.35)moments.push(S);
  for(const [i,S] of moments.entries()){strike(S);faces+=clear(node,i>0,solid);looks++}
 }
 // The bell that breaks loose comes closest, so it is followed all the way.
 const bell=['The bell that gets away','What glows in it','Its tongue'].map(name=>find(name,bank)),{free,still}=field.bell;
 for(let S=free-.3;S<still+3;S+=1/30){strike(S);for(const mesh of bell)faces+=clear(mesh);looks++}
 t.diagnostic(Math.round(faces)+' triangles in '+looks+' looks');
 let bells=0;group.traverse(o=>{if(o.name===bell[0].name)bells++});assert.equal(bells,1);
});

// --- feet -----------------------------------------------------------------------------------

const v=new Vector3();
// The sole of a foot as it is built, measured from the hip: its corners.
const corners=(x,y,z,w,l)=>[-1,1].flatMap(i=>[-1,1].map(j=>new Vector3(x+i*w,y,z+j*l)));
const boots=figure=>figure.userData.limbs?.map(({leg,side})=>({node:leg,sole:corners(side*.33,-3.1,.29,.43,.63)}))??[-1,1].map(d=>({node:figure.getObjectByName('Thanos stride '+d),sole:corners(d*.31,-3.09,.43,.53,.67)}));
// Whoever catches the hammer is cast in one piece, and his shader moves his boots.
function booted(figure){
 const mesh=figure.children.find(o=>o.isMesh),bones=read(mesh.material).pupBones.value,{position}=mesh.geometry.attributes,sole=[new Map(),new Map()];
 for(let i=0;i<position.count;i++){const p=new Vector3().fromBufferAttribute(position,i);if(p.y<.02&&p.z<3.9)sole[p.x<0?0:1].set(p.toArray().map(x=>x.toFixed(2)).join(),p)}
 return sole.map((list,i)=>({node:figure,sole:[...list.values()],bone:bones[i*3+2]}));
}
// The corners of each sole on the level earth of its stand, how high the lowest of them is, and
// where the middle is.
function soles(stand,list){
 return list.map(({node,sole,bone})=>{
  let low=Infinity,x=0,z=0;
  const all=sole.map(corner=>{v.copy(corner);if(bone)v.applyMatrix4(bone);const p=stand.worldToLocal(node.localToWorld(v.clone()));low=Math.min(low,p.y);x+=p.x/sole.length;z+=p.z/sole.length;return p});
  return {all,low,x,z};
 });
}
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// Who fights in which stand, from when until when they are looked at, and when somebody
// pushes them: then both soles plough through the earth.
const fighters=[
 [line,'Thanos descends',at.landing+.05,12.7],[line,'Captain America holds the line',2.6,12.7,[at.shield+.05,11.3]],[line,'Thor with Stormbreaker',2.6,12.7,[at.parry+.14,9.9]],
 [relay,'Valkyrie',18.45,29],[relay,'Wanda',18.45,29],[relay,'Captain Marvel',18.45,29],[relay,'Shuri',18.45,29,[at.catches[2]+.04,at.catches[2]+.54]],
 [hammer,'catch',37,46.4,[at.caught,at.caught+.45]],
 [holds,'Hulk holds the line',47.15,54.9,[at.ram+.02,49.1],[at.shove,50.12]],[holds,'Thanos held back',47.15,at.lift,[at.shove+.02,50.22]],[holds,'Rhodey · War Machine covers Hulk',47.15,54.9]
];
// Every opening that somebody comes through: whose it is, where, how big, what is seen in it,
// and which way it looks.
const doors=[...gates.map(([q,x,r],i)=>[i,field.flat(q,x,new Vector3()),r,'The other side',field.facing(q,x,askew)]),...harbours.map(h=>[h.name,field.flat(h.at,h.x,new Vector3()),h.r,h.name,outward(field,h)])];
const feetOf=(site,name)=>{const figure=find(name,site);return name==='catch'?booted(figure):boots(figure)};

test('the great ones plant their feet: a sole on the ground stays where it was put, and none goes into it',t=>{
 const beat=1/60;let deepest=0,most=0,frames=0;
 for(const [site,name,from,until,...pushed] of fighters){
  const stand=find(site),feet=feetOf(site,name);let last=null,deep=0,air=0,longest=0,when=0,slid=0;
  for(let S=from;S<=until;S+=beat,frames++){
   strike(S);const now=soles(stand,feet),low=Math.min(now[0].low,now[1].low);
   deep=Math.min(deep,low);air=low>.06?air+beat:0;if(air>longest){longest=air;when=S}
   if(last&&!pushed.some(([a,b])=>S>a&&S-beat<b)){const least=Math.min(...now.map((f,i)=>f.low<.06&&last[i].low<.06?far(f,last[i]):Infinity));if(least<Infinity)slid+=least}
   last=now;
  }
  t.diagnostic(name+': '+(-1000*deep).toFixed(0)+' mm deep, '+longest.toFixed(2)+' s in the air at '+when.toFixed(2)+', slid '+slid.toFixed(2)+' m');
  deepest=Math.min(deepest,deep);most=Math.max(most,slid);
  assert.ok(deep>-.03,`${name} sinks ${(-deep).toFixed(3)} m into the ground`);
  // One of them jumps to meet the glove. Nobody else has both feet off the ground for longer
  // than a lunge takes.
  assert.ok(longest<(name==='Captain Marvel'?at.down-at.catches[1]+.45:.1),`${name} is in the air for ${longest.toFixed(2)} s until ${when.toFixed(2)}`);
  assert.ok(slid<.25,`${name} slides ${slid.toFixed(2)} m on the ground without being pushed`);
 }
 t.diagnostic(frames+' looks at '+fighters.length+' pairs of feet: at most '+(-1000*deepest).toFixed(0)+' mm deep, '+most.toFixed(2)+' m of sliding in a whole fight');
});

test('what is trodden into the earth lies under the foot that trod it',t=>{
 const stand_={line,relay,storm:hammer,field:holds};let prints=0,furrows=0,worst=0;
 for(const [id,[,plan]] of Object.entries(trodden)){
  const site=stand_[id],stand=find(site),feet=fighters.filter(([o])=>o===site).flatMap(([o,name])=>feetOf(o,name));
  const nearest=(S,x,z)=>{strike(S);return soles(stand,feet).filter(f=>f.low<.12).sort((a,b)=>far(a,{x,z})-far(b,{x,z}))[0]};
  for(const [,list] of plan)for(const one of list){
   if(one.print){
    const [S,x,z]=one.print,off=far(nearest(S+.03,x,z),{x,z});prints++;worst=Math.max(worst,off);
    assert.ok(off<.7,`the print of ${S} is ${off.toFixed(2)} m from the middle of the sole`);
   }
   if(!one.furrow)continue;
   // It grows under the sole and never runs ahead of it.
   furrows++;const [x0,z0,x1,z1]=one.furrow,l=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/l,dz=(z1-z0)/l;
   for(const u of [0,.25,.5,.75,1]){
    const S=one.when(u),x=x0+(x1-x0)*u,z=z0+(z1-z0)*u,{all}=nearest(S,x,z),on=all.map(p=>(p.x-x)*dx+(p.z-z)*dz),side=all.map(p=>(p.x-x)*dz-(p.z-z)*dx);
    assert.ok(Math.max(...on)>-.1&&Math.min(...on)<.7&&Math.max(...side)>.2&&Math.min(...side)<-.2,`the furrow at ${S.toFixed(2)} (${x.toFixed(1)}, ${z.toFixed(1)}) is under a sole`);
   }
  }
 }
 t.diagnostic(prints+' prints, at most '+worst.toFixed(2)+' m from the middle of a sole, and '+furrows+' furrows under one');
 assert.ok(prints>15&&furrows>8);
});

test('Tony turns towards the one who comes in four steps, and the last of them sits down where he stood',t=>{
 const stand=find(snap),mount=find('Tony’s approach',snap);let tony;mount.traverse(o=>{if(o.userData.legs)tony=o});
 const feet=tony.userData.legs.map(({hinge})=>({node:hinge,sole:corners(0,-3.43,-.76,.94,1.21)})),q=new Quaternion();
 const points=()=>feet.map(({node})=>{v.set(0,0,1).applyQuaternion(node.getWorldQuaternion(q)).applyQuaternion(stand.getWorldQuaternion(q).invert());return Math.atan2(v.x,v.z)});
 let last=null,deep=0,slid=0;const steps=[0,0];
 strike(71.62);const before=points();
 for(let S=71.62;S<82.1;S+=1/60){
  strike(S);const now=soles(stand,feet);
  deep=Math.min(deep,now[0].low,now[1].low);assert.ok(Math.min(now[0].low,now[1].low)<.02,'one foot is on the ground at '+S.toFixed(2));
  // What moves while it is down. A sole that is being picked up or put down turns a little.
  if(last)for(const i of [0,1]){if(now[i].low>=.02&&last[i].low<.02)steps[i]++;if(now[i].low<.02&&last[i].low<.02)slid+=far(now[i],last[i])}
  last=now;
 }
 const after=points();
 t.diagnostic(steps.join(' and ')+' steps, '+slid.toFixed(2)+' m of sliding, '+(-1000*deep).toFixed(0)+' mm deep');
 assert.deepEqual(steps,[2,2]);assert.ok(slid<.6&&deep>-.03);
 for(const i of [0,1])assert.ok(before[i]>1.2&&Math.abs(after[i]+.16)<.02,'both feet have turned with him');
 // The other one gives way in the knees. His boots stay where they were planted.
 const titan=find('Thanos after Tony’s snap',snap),ankles=[-1,1].map(d=>titan.getObjectByName('Thanos ankle '+d)),hip=titan.getObjectByName('Thanos stride 1'),high=()=>stand.worldToLocal(world(hip)).y,turned=new Quaternion();
 show(1.765);const stood=ankles.map(o=>[world(o),o.getWorldQuaternion(new Quaternion())]);
 for(let p=1.765;p<1.8695;p+=.0005){show(p);for(const [i,o] of ankles.entries()){assert.ok(world(o).distanceTo(stood[i][0])<.02,'his foot stays at '+p.toFixed(4));assert.ok(o.getWorldQuaternion(turned).angleTo(stood[i][1])<.02,'and flat on the ground')}}
 strike(82);assert.ok(high()>6);strike(sits+.6);assert.ok(high()<2.4,'he sits on the ground');
});

// --- what touches -----------------------------------------------------------------------------

test('every blow lands on what it is aimed at, and what is held stays in the hand',t=>{
 const notes=[],near=(S,a,b,most,what)=>{strike(S);const d=apart(a,b);notes.push(what+' '+d.toFixed(2));assert.ok(d<=most,`${what}: ${d.toFixed(2)} m at ${S.toFixed(2)}`)};
 // The axe on the bracer, the fist on the shield.
 near(at.parry,find('Stormbreaker edge'),find('Thanos forearm guard',line),1.2,'axe on the bracer');
 near(at.shield,find('Thanos fist',line),find('Shield against the descent'),1.9,'fist on the shield');
 // The hammer.
 const club=find('Mjolnir comes to Steve'),grip=find('Steve hammer grip');
 for(let S=at.caught;S<45.2;S+=.1){strike(S);assert.ok(apart(club,grip)<.02,'the hammer stays in the hand at '+S.toFixed(2))}
 // Two hands on a fist, a fist on the gauntlet, a hand on his belt.
 const fist=find('Thanos fist',holds),palms=[-1,1].map(d=>find('Hulk hand '+d)),knuckle=find('Hulk knuckle'),gauntlet=find('Thanos guard contact'),foe=find('Thanos held back');
 for(let S=at.ram;S<at.shove;S+=.05){strike(S);for(const o of palms){const d=apart(o,fist);assert.ok(d>1.2&&d<2.2,'a hand is '+d.toFixed(2)+' m from the fist at '+S.toFixed(2))}}
 for(let S=at.clash+.19;S<at.free;S+=.03){strike(S);assert.ok(apart(knuckle,gauntlet)<.05,'the gauntlet holds the fist at '+S.toFixed(2))}
 // The hand lets go of him first, when the arm is stretched out. The fist pushes to the end.
 for(let S=at.lift;S<at.free;S+=.03){strike(S);const d=world(palms[0]).distanceTo(foe.localToWorld(v.set(...belt)));assert.ok(d<(S<at.lift+.14?.05:1.8),'the hand is '+d.toFixed(2)+' m from the belt at '+S.toFixed(2))}
 // Nobody has to reach further than his legs are long.
 const steve=find('catch',hammer);let long=0;for(let S=37;S<46.4;S+=.05){strike(S);long=Math.max(long,steve.userData.stretched)}
 notes.push('his legs are stretched to '+(100*long).toFixed(0)+'%');assert.ok(long<1);
 t.diagnostic(notes.join(', '));
});

test('the glove goes from hand to hand without a jump, and never faster than it is thrown',t=>{
 const glove=find('The stones change hands'),grips=['Valkyrie relay grip -1','Wanda relay grip 1','Captain Marvel relay grip -1','Shuri relay grip 1'].map(name=>find(name,relay));
 for(const [i,[from,to]] of throws.entries())for(const [S,j] of [[from,i],[to,i+1]]){strike(S);assert.ok(apart(glove,grips[j])<.02,`the glove is in hand ${j+1} at ${S}`)}
 const beat=1/120,now=new Vector3(),was=new Vector3(),pace=new Vector3(),before=new Vector3();let fast=0,jerk=0,when=0,frames=0;
 for(let S=18.45;S<29;S+=beat,frames++){
  strike(S);const {i,u}=carried(S);world(glove,now);
  if(u===0||u===1)assert.ok(now.distanceTo(world(grips[u?i+1:i],v))<.02,'somebody holds it at '+S.toFixed(3));
  if(frames){pace.copy(now).sub(was).divideScalar(beat);fast=Math.max(fast,pace.length());if(frames>1&&pace.distanceTo(before)>jerk){jerk=pace.distanceTo(before);when=S}before.copy(pace)}
  was.copy(now);
 }
 t.diagnostic('at most '+fast.toFixed(0)+' m/s, and from one frame to the next never more than '+jerk.toFixed(1)+' m/s faster or slower (at '+when.toFixed(2)+')');
 // A catch takes the speed out of it within a few frames. It is the hardest moment of its way.
 assert.ok(fast<75&&jerk<16);
});

test('each sound of the glove begins so early that it lands with the glove',()=>{
 // In every file .63 s of flight come before the hand closes. An eye forgives a sound three hundredths of a second.
 const begins=[];for(let q=140000;q<150000;q++)if(endgameCues(q/1e5,(q+1)/1e5).includes('pass'))begins.push(clock.at((q+1)/1e5));
 assert.equal(begins.length,at.catches.length);
 for(const [i,S] of at.catches.entries())assert.ok(Math.abs(S-begins[i]-.63)<.03,`catch ${i+1} comes ${(S-begins[i]).toFixed(3)} s after its sound begins`);
});

test('whoever holds S or W hears the glove land with the picture too',t=>{
 for(const throttle of [-1,0,1]){
  const craft={s:1.36*length,x:0,helm:{steer:0,throttle}},dt=1/240,heard=[],off=[];
  for(let time=0;craft.s<1.5*length;time+=dt){
   const before=craft.s/length;craft.s+=drive(craft,dt,length).speed*dt;
   for(const key of endgameCues(before,craft.s/length)){assert.equal(key,'pass');heard.push(time+.63/endgamePace(key,craft))}
   if(clock.at(craft.s/length)>=at.catches[off.length])off.push(time-heard[off.length]);
  }
  t.diagnostic(`throttle ${throttle}: ${off.map(s=>(1000*s).toFixed(0)+' ms').join(', ')}`);
  assert.ok(off.length===3&&off.every(s=>Math.abs(s)<.03));
 }
 assert.equal(endgamePace('rally',{ride:{speed:9}}),1,'nothing else is stretched');
});

test('sparks fly where metal meets, at the second at which it does',t=>{
 // The blade is measured at its tip. Everything else is a place of its own.
 const contacts=new Map([[line,['Stormbreaker edge','Shield against the descent']],[relay,['The stones change hands','Valkyrie relay grip 1']],[hammer,['Mjolnir comes to Steve']],[holds,['Thanos guard contact','Thanos fist','Hulk knuckle']]]),tip=name=>v.set(.4,name==='Valkyrie relay grip 1'?4.75:0,0);
 const moments=[at.parry,at.shield,at.cut,...at.catches,...throws.map(([from])=>from),at.caught,at.ram,at.shove,at.clash],spot=new Vector3();let met=0,worst=0;
 for(const one of field.scenes)for(const e of one.events){
  if(e.type!=='clang'||!moments.some(S=>Math.abs(S-e.at)<.03))continue;
  ground.place(e.q,e.x,spot);spot.y+=e.h;strike(e.at);let off=Infinity,what='';
  for(const [site,names] of contacts)if(seen(find(site)))for(const name of names){const d=find(name,site).localToWorld(tip(name)).distanceTo(spot);if(d<off){off=d;what=name}}
  if(off>40)continue; // two of the crowd, somewhere else on the field
  met++;worst=Math.max(worst,off);
  assert.ok(off<4.5,`the sparks of ${e.at.toFixed(2)} fly ${off.toFixed(1)} m from “${what}”`);
 }
 t.diagnostic(met+' showers of sparks, at most '+worst.toFixed(1)+' m from the metal');assert.ok(met>=10);
});

// --- light -------------------------------------------------------------------------------------

test('nothing in the light flashes more than three times in a second',t=>{
 // How often something gets brighter, by a tenth of its own range or more, within any second.
 const flashes=(values,beat)=>{
  const most=Math.max(...values)*.1,rises=[];let low=values[0],high=low,up=false;
  for(const [i,x] of values.entries()){
   if(up){high=Math.max(high,x);if(high-x>=most){up=false;low=x}}
   else{low=Math.min(low,x);if(x-low>=most&&x>1e-3){up=true;high=x;rises.push(i*beat)}}
  }
  return Math.max(0,...rises.map(a=>rises.filter(b=>b>=a&&b<a+1).length));
 };
 const beat=1/60,luminance=({r,g,b})=>.2126*r+.7152*g+.0722*b,lights={lightning:[],sky:[],sun:[],fill:[],lamp:[],spots:[]},eye=new Vector3();
 for(let S=clock.at(1.33);S<clock.at(1.888);S+=beat){
  const p=clock.when(S);show(p,S);pickSpots(course.at(p*length-20,0,6,eye).p??eye);
  lights.lightning.push(struck(S));lights.sky.push(luminance(sky.midColor.value)+luminance(sky.topColor.value));
  lights.sun.push(sun.intensity*luminance(sun.color));lights.fill.push(fill.intensity*luminance(fill.color));lights.lamp.push(practical.intensity*luminance(practical.color));
  lights.spots.push(spotUniforms.shineTint.value.reduce((sum,c)=>sum+luminance(c),0));
 }
 const counts=Object.entries(lights).map(([name,values])=>[name,flashes(values,beat)]);
 t.diagnostic(counts.map(([name,n])=>name+' '+n).join(', ')+' in the busiest second');
 for(const [name,n] of counts)assert.ok(n<=3,`${name} flashes ${n} times in a second`);
 assert.equal(strikes.length,3);for(let i=1;i<3;i++)assert.ok(strikes[i][0]-strikes[i-1][0]>.5,'never faster than twice a second');
});

test('the light takes the nearest first, the whole Choir is gone after it, and every Ferrylight is still there',t=>{
 for(const s of [.01,.1,.5,1,2,4,6])assert.ok(Math.abs(arrival(spread(s))-at.snap-s)<1e-9,'the front is where it says it is');
 const last=field.scenes.find(({name})=>name==='Around the finale'),enemy=new Set(['choir','clapper','cantor','rasp']),heart=plot(course,field,stands[7]).world(hand[0],0,hand[2],new Vector3()),order=[];
 for(const part of last.parts){
  if(!enemy.has(part.kind)){assert.equal(part.unmade,null,'nobody of the '+part.kind+'s comes apart');continue}
  assert.ok(part.unmade,'the light has a second for every '+part.kind);
  if(part.flight)continue;
  assert.ok(act(part,part.unmade.at-.01,1.7));order.push([Math.hypot(pose.position.x-heart.x,pose.position.z-heart.z),part.unmade.at]);
 }
 for(const [metres,S] of order)assert.ok(Math.abs(arrival(metres)-S)<.12,`somebody ${metres.toFixed(0)} m away comes apart at ${S.toFixed(2)} and not at ${arrival(metres).toFixed(2)}`);
 order.sort((a,b)=>a[0]-b[0]);
 // Nobody is left who belongs to the bells, and nobody is missing who carries a lamp.
 const live=p=>field.scenes.filter(one=>p>=one.from&&p<one.to).flatMap(one=>one.parts),gone=clock.at(1.8755),friends=last.parts.filter(part=>!enemy.has(part.kind)&&!part.flight);
 let bells=0;for(const p of [1.8756,1.88,1.885,1.8885])for(const part of live(p))if(enemy.has(part.kind)){bells++;assert.equal(act(part,clock.at(p),1.7),false,`a ${part.kind} is still there at ${p}`)}
 for(const p of [1.846,1.85,1.86,1.87,1.88,1.888])for(const part of friends)assert.ok(act(part,clock.at(p),1.7),`somebody with a lamp is missing at ${p}`);
 show(1.8755);assert.equal(seen(find('The first ash wave')),false);
 const again=friends.filter(part=>part.kind==='ferry'&&part.again<clock.at(1.8885)).length;
 t.diagnostic(order.length+' on the ground, the nearest '+order[0][0].toFixed(0)+' m away at '+order[0][1].toFixed(2)+' and the last '+order.at(-1)[0].toFixed(0)+' m at '+order.at(-1)[1].toFixed(2)+'; all gone by '+gone.toFixed(1)+', '+friends.length+' Ferrylights stand and '+again+' lamps burn again');
 assert.ok(bells>300&&friends.length>250&&again>40);
});

// --- the flight ------------------------------------------------------------------------------------

test('the armies know where he flies, he flies without a jerk, and his way is lit before he is there',t=>{
 const up=new Vector3(0,1,0);let off=0;
 for(let S=56.6;S<69.4;S+=.1){
  const {base,yaw,pos}=approach(course,clock.when(S)),{q,x,h}=along(S);
  off=Math.max(off,pos.applyAxisAngle(up,yaw).add(base).distanceTo(field.above(q,x,h)));
 }
 assert.ok(off<4,'the armies look '+off.toFixed(1)+' m past him');
 const mount=find('Tony’s approach',snap),now=new Vector3(),was=new Vector3(),pace=new Vector3(),before=new Vector3(),beat=1/60;let fast=0,jerk=0,frames=0;
 for(let S=56.5;S<72;S+=beat,frames++){
  strike(S);world(mount,now);
  if(frames){pace.copy(now).sub(was).divideScalar(beat);fast=Math.max(fast,pace.length());if(frames>1)jerk=Math.max(jerk,pace.distanceTo(before));before.copy(pace)}
  was.copy(now);
 }
 // He is at his fastest right after the kick.
 assert.ok(fast<165&&jerk<6,`at most ${fast.toFixed(0)} m/s, and ${jerk.toFixed(1)} m/s from one frame to the next`);
 // Between the flight and the turn his legs are exactly as they were built, from wherever one comes.
 let tony;mount.traverse(o=>{if(o.userData.legs)tony=o});
 for(const from of [1.76,1.855,1.7965])for(const p of [1.8005,1.805,1.8095]){show(from);show(p);for(const {hip,hinge} of tony.userData.legs)for(const o of [hip,hinge])assert.deepEqual(o.quaternion.toArray(),[0,0,0,1])}
 // Two rows of lamps, one after the other. Those on the ridge raise theirs when he has gone by.
 const lamps=field.scenes.find(({name})=>name==='The way to him').parts.filter(part=>part.kind==='ferry'&&part.lit>0&&Math.abs(part.x-passes(part.q).x)<12).sort((a,b)=>a.q-b.q);let early=Infinity;
 for(const [i,part] of lamps.entries()){early=Math.min(early,passes(part.q).S-part.lit);if(i>3)assert.ok(part.lit>lamps[i-4].lit-.2,'they are lit in the order in which he passes')}
 t.diagnostic('up to '+fast.toFixed(0)+' m/s, never more than '+off.toFixed(1)+' m from where they look; '+lamps.length+' lamps, each at least '+early.toFixed(2)+' s before him');
 assert.ok(lamps.length>50&&early>.6);
 // Those round the last stand hold their breath, and other battles know nothing of him.
 assert.deepEqual([1.69,1.76,1.8425].map(noticed),[0,1,0]);
 assert.ok(field.passing);assert.equal(raise(ground,length,{list:[]}).passing,null);
});

// --- the lens ------------------------------------------------------------------------------------------

test('behind the ship the lens may lean and climb, but it keeps to the road and has both in the picture',t=>{
 const camera=new PerspectiveCamera(60,1,1,1100),place=new Vector3(),was=new Vector3(),aim=new Quaternion();let widest=0,highest=0,go=0,turn=0;
 for(const aspect of [16/9,4/3,1,390/844,412/915])for(const [a,b] of drives){
  let first=true;camera.aspect=aspect;
  for(let p=a+.0003;p<b-.0001;p+=.0004){
   assert.equal(lens(camera,p),'horizon');const what=' at '+p.toFixed(4)+' on '+aspect.toFixed(2);
   for(const [point,edge,name] of [[course.at(p*length,0,1.35).p,.8,'the ship'],[course.at(p*length+100).p,1,'the road']]){point.project(camera);assert.ok(point.z<1&&Math.abs(point.x)<edge&&Math.abs(point.y)<1,name+' leaves the picture'+what)}
   // After every cut the lens of this ride starts high and settles behind the ship (\`rejoin\` in
   // doom-visit.mjs). What it is allowed to do counts from there.
   if(p<a+.0087)continue;
   const f=course.at(p*length-20);place.copy(camera.position).sub(f.p);
   widest=Math.max(widest,Math.abs(place.dot(f.right)));highest=Math.max(highest,place.dot(f.up));
   if(!first){go=Math.max(go,camera.position.distanceTo(was));turn=Math.max(turn,camera.quaternion.angleTo(aim))}
   first=false;was.copy(camera.position);aim.copy(camera.quaternion);
  }
 }
 t.diagnostic('at most '+widest.toFixed(1)+' m from the middle and '+highest.toFixed(1)+' m up; two metres of road move it '+go.toFixed(1)+' m and turn it '+(turn*180/Math.PI).toFixed(1)+'°');
 assert.ok(widest<=11.6&&highest<10);assert.ok(go<3.6&&turn<.03,'no jump within a drive');
 // A wide screen sees both sides and does not lean, and with reduced motion nobody does.
 const pilot={s:1.41*length,x:0},still=(ratio,reveals,...how)=>{camera.aspect=ratio;lens(camera,1.41);was.copy(camera.position);aim.copy(camera.quaternion);battleLens(camera,course,pilot,reveals,...how);return camera.position.equals(was)&&camera.quaternion.equals(aim)};
 assert.ok(still(16/9,{},1,0)&&still(1,{},-1,0));assert.ok(still(390/844,null,1,1)&&still(16/9,null,-1,1));assert.ok(!still(390/844,{},1,0)&&!still(16/9,{},0,1));
});

test('only riders who want it feel the blows in the lens, and never for long',t=>{
 let most=0;const jump=(a,b)=>Math.max(...['eye','look'].map(key=>Math.hypot(...a[key].map((x,i)=>x-b[key][i]))));
 for(let S=clock.at(1.3375);S<clock.at(1.888);S+=.05){
  const p=clock.when(S),still=endgameShot(course,p);if(!still)continue;
  // With less motion the lens stands with the armies, at the second of their still.
  const calm=endgameShot(course,p,false),rest=stills.findLast(([from])=>p>=from)[1];
  assert.ok(jump(calm,p<1.721?endgameShot(course,clock.when(rest)):still)<1e-6,'the lens moves at '+p);
  const d=jump(endgameShot(course,p,true),still);most=Math.max(most,d);
  if(!jolt(S).x)assert.equal(d,0);
 }
 t.diagnostic('it is thrown '+most.toFixed(2)+' m at most');assert.ok(most>.1&&most<.6);
 for(const S of [at.landing,at.shield,at.answer,at.punch,at.snap].map(S=>S+1.45))assert.deepEqual({...jolt(S)},{x:0,y:0});
});

test('with reduced motion the great ones, the gates and the armies stand at one second, and nobody hangs in the air',t=>{
 // It is a second of the ride in full motion, so what it shows is a picture that belongs together.
 const named=[[line,'Thanos descends'],[line,'Captain America holds the line'],[line,'Thor with Stormbreaker'],[relay,'Valkyrie'],[relay,'Wanda'],[relay,'Captain Marvel'],[relay,'Shuri'],[relay,'The stones change hands'],[hammer,'catch'],[hammer,'Mjolnir comes to Steve'],[holds,'Hulk holds the line'],[holds,'Thanos held back'],[holds,'Rhodey · War Machine covers Hulk']];
 let looks=0,most=0,low=0,through=0;
 for(const [i,[from,S]] of stills.entries()){
  const to=stills[i+1]?.[0]??1.889;
  // Whoever leaps, and whoever is thrown over a shoulder, is on the ground before or after it.
  assert.ok(!(from<1.381&&S>at.leap&&S<at.landing)&&!(S>at.lift&&S<at.fall+.1),'somebody hangs in the air at '+S);
  for(const p of [from+.0002,(from+to)/2,to-.0002]){
   show(p,0);const here=named.filter(([site,name])=>seen(find(name,site))),places=here.map(([site,name])=>world(find(name,site)));
   for(const [site,name,a,b] of fighters)if(S>a&&S<b&&seen(find(name,site))){
    const under=Math.min(...soles(find(site),feetOf(site,name)).map(foot=>foot.low));low=Math.max(low,Math.abs(under));looks++;
    assert.ok(Math.abs(under)<.12,`${name} stands ${under.toFixed(2)} m above the ground at ${p.toFixed(4)}`);
   }
   // Whoever has just stepped over the sill of a gate has it wide open behind them.
   for(const [gate,place,r,node,yaw] of doors){
    const out=()=>(pose.position.x-place.x)*Math.sin(yaw)+(pose.position.z-place.z)*Math.cos(yaw);
    const near=field.scenes.filter(one=>p>=one.from&&p<one.to).flatMap(one=>one.parts).filter(part=>part.gate===gate&&S>part.born&&act(part,S,0)&&out()>0&&out()<9);
    if(!near.length)continue;
    through+=near.length;const light=find(node);
    assert.ok(seen(light)&&light.material.uniforms.open.value>.9&&Math.hypot(world(light).x-place.x,world(light).z-place.z)<2,`${near.length} come through “${gate}” at ${p.toFixed(4)}, and it is shut`);
   }
   strike(S);
   for(const [n,[site,name]] of here.entries()){const node=find(name,site);if(!seen(node))continue;const d=world(node).distanceTo(places[n]);most=Math.max(most,d);assert.ok(d<.15,`${name} stands ${d.toFixed(2)} m from where they are at second ${S}`)}
  }
 }
 t.diagnostic(looks+' looks at feet, at most '+low.toFixed(2)+' m off the ground; '+through+' just through an open gate; nobody more than '+most.toFixed(2)+' m from the picture in full motion');
 assert.ok(looks>40&&through>10);
});

test('the ground hides nobody’s face while the lens is there to look at it',t=>{
 const camera=new PerspectiveCamera(60,1,1,1100),ray=new Raycaster(),head=new Vector3(),look=new Vector3(),earth=find(bank).children.filter(o=>/^Battlefield ground/.test(o.name)),titan=[0,6.4,1.2];
 assert.ok(earth.length>4);
 // Who the take is about, and where their eyes are.
 const faces=[
  [1.3385,1.3805,line,'Captain America holds the line',[0,6.2,.4]],[1.3385,1.3805,line,'Thor with Stormbreaker',[0,6.2,.4]],[clock.when(at.landing),1.3805,line,'Thanos descends',titan],
  [1.42,1.433,relay,'Valkyrie',[0,6.2,.4]],[1.445,1.452,relay,'Wanda',[0,6.2,.4]],[1.463,1.47,relay,'Captain Marvel',[0,6.2,.4]],[1.481,1.487,relay,'Shuri',[0,6.2,.4]],
  [1.56,1.6055,hammer,'catch',[0,12.6,1.2]],[1.62,1.6735,holds,'Hulk holds the line',[0,6.2,.4]],[1.62,1.6735,holds,'Thanos held back',titan],[1.82,1.868,snap,'Thanos looks up',[0,.9,1.25]]
 ];
 let looks=0,hidden=0;const notes=[];
 for(const aspect of [16/9,390/844])for(const [a,b,site,name,[x,y,z]] of faces){
  const node=find(name,site);let n=0,lost=0;camera.aspect=aspect;
  for(let p=a;p<b;p+=.001,n++){
   show(p,1.7);if(!seen(node))continue;
   assert.equal(lens(camera,p),'landmark');node.localToWorld(head.set(x,y,z));look.copy(head).sub(camera.position);
   ray.set(camera.position,look.clone().normalize());ray.near=.5;ray.far=look.length()-1;
   if(ray.intersectObjects(earth,false).length)lost++;
  }
  looks+=n;hidden+=lost;if(lost)notes.push(name+' '+lost+' of '+n+' on '+aspect.toFixed(2));
  assert.ok(lost<=.04*n,`the ground hides ${name} in ${lost} of ${n} pictures on ${aspect.toFixed(2)}`);
 }
 t.diagnostic(hidden+' of '+looks+' looks are blocked'+(notes.length?': '+notes.join(', '):''));
});

test('two battles on one page keep their own clock for what is trodden into the earth',()=>{
 const other=new Group(),move=course.scenery({course,group:other,camera:new PerspectiveCamera(60,16/9,1,1100),random:rand(course.seed)}),second=root=>read(root.getObjectByName('Earth broken on the line').material).earthSecond.value;
 show(1.64);const mine=second(group);move(1.7,1/60,{s:1.34*length});
 assert.equal(second(group),mine);assert.ok(Math.abs(second(other)-clock.at(1.34))<1e-9);
});
