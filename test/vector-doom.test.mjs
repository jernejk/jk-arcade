import assert from 'node:assert/strict';
import test from 'node:test';
import {Box3,Group,PerspectiveCamera,Raycaster,Scene,ShaderLib,Vector3} from '../vector-tide/three.mjs';
import {tracks,rand} from '../vector-tide/tracks.mjs';
import {Race} from '../vector-tide/race.mjs';
import {pilots} from '../vector-tide/ships.mjs';
import {Guide,guideRoute} from '../vector-tide/tour-guide.mjs';
import {landmarkCamera,pilotCamera,tourSpeed} from '../vector-tide/tour-camera.mjs';
import {recentCircuits} from '../vector-tide/picker.mjs';
import {storyAt} from '../vector-tide/visit.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {strips,launchAt,launchClear,launchRelease} from '../vector-tide/doom-drive.mjs';
import {doomHeroShot,doomMarks,fall} from '../vector-tide/route-doom.mjs';
import {roadClearance} from './vector-clearance.mjs';
import {weather} from '../vector-tide/doom-weather.mjs';
import {wayside} from '../vector-tide/doom-wayside.mjs';

const c=createDoomVisit();
test('Doom is a public story that never joins the circuits, cups or recent races',async()=>{
 const story=storyAt(new URL('https://example.org/vector-tide/#story-doom'));
 const loaded=await story.load();
 assert.equal(loaded.id,'doom');
 assert.equal(loaded.length,c.length);
 assert.equal(story.name,'Highway to Doom');
 assert.equal(Number(/\d+(?= chapters)/.exec(story.detail)),guideRoute(c).length,'the card counts the real chapters');
 assert.equal(tracks.length,25);
 assert.equal(tracks.at(-1).id,'dream');
 assert.ok(tracks.every(t=>t.id!=='doom'));
 assert.deepEqual(recentCircuits(['clock','doom','moon']),['clock','moon']);
});

test('story runs through three Scenic acts, with dedicated Thanos/Snap and continuous underpass',()=>{
 assert.ok(c.length>5400&&c.length<5600);
 const race=new Race(c,pilots,{laps:1,format:'tour',solo:true}),g=new Guide(race,true);
 race.me.s=0;race.me.speed=tourSpeed;
 assert.equal(race.racers.length,1);
 assert.equal(g.shot.index,0,'story opens in New York, not its closing scene');
 const states=[],scenes=[],camera=new PerspectiveCamera(60,.46,1,1100);
 for(let i=0;race.me.s<c.storyFinish*c.length;i++){
  assert.ok(i<46000);
  race.flyby(race.me,1/60,true);
  const {s}=race.me,p=s/c.length,beat=c.storyBeat(s,c.length),shot=g.shot;
  if(states.at(-1)!==beat)states.push(beat);
  if(scenes.at(-1)!==shot.index)scenes.push(shot.index);
  if(p>doomMarks.thanos-.004&&p<doomMarks.snap+.007)
   assert.equal(shot.kind,'landmark','Thanos stays in the same cinematic through the Snap');
  if(p>.638&&p<.887){
   assert.equal(shot.kind,'horizon','No cut as the vehicle passes below Wanda and Vision');
   pilotCamera(camera,c,race.me,shot);
   assert.ok(camera.position.toArray().every(Number.isFinite));
  }
 }
 assert.deepEqual(states.slice(0,15),['rise','rift','defence','titan','hold','snap','deep','after','hope','heist','recognition','battle','laststand','sacrifice','branches']);
 assert.equal(states[15],'split');
 assert.deepEqual(scenes,g.route.map((_,i)=>i));
 assert.ok(guideRoute(c).some(stop=>stop.title.includes('Thanos')));
 for(const [index,stop] of g.route.entries()){
  g.jump(index);
  assert.equal(g.shot.index,index,stop.title);
  assert.ok(Math.abs(race.me.s-stop.begin*c.length)<.02);
  assert.ok(race.me.s<c.storyFinish*c.length);
 }
});

test('the heist physically follows a separate deck and rejoins the same seams',()=>{
 for(const p of [0,.008,.303,.941,.997])assert.ok(c.point(p).p.distanceTo(c.point(p+1).p)<.0001);
 assert.ok(c.point(.1).p.distanceTo(c.point(1.1).p)>85);
 assert.ok(c.point(.6).p.distanceTo(c.point(1.6).p)>145);
 const {pose,find}=stage();
 pose(.1);assert.equal(find('Prior timeline scenery').visible,true);
 assert.equal(find('Heist timeline scenery').visible,false);
 pose(1.1);assert.equal(find('Prior timeline scenery').visible,false);
 assert.equal(find('Heist timeline scenery').visible,true);
 assert.equal(find('Tony’s warning').visible,false);
 pose(1.301);assert.equal(find('Tony’s warning').visible,true);
 pose(1.84);const glove=find('Tony’s six Stones'),hand=glove.getObjectByName('Articulated thumb'),before=hand.rotation.z;
 const distance=()=>glove.getObjectByName('Tony thumb contact').getWorldPosition(new Vector3()).distanceTo(glove.getObjectByName('Tony middle contact').getWorldPosition(new Vector3()));
 assert.ok(distance()>.15);
 pose(1.847);assert.ok(hand.rotation.z<before-.2&&distance()<.0001);
 pose(1.853);assert.ok(hand.rotation.z>-.1&&distance()>.15);
});

test('Tony’s last snap leaves scorched armour and a physical, drifting arc reactor',()=>{
 const {pose,find}=stage();
 const glove=find('Tony’s six Stones'),tony=glove.parent.parent.parent;
 const plate=tony.children.find(o=>o.geometry?.attributes.color);
 const intact=[...plate.geometry.attributes.color.array];
 const ashes=find('Thanos breaks into ash');
 const titan=find('Thanos after Tony’s snap');
 const raft=find('Proof That Tony Stark Has a Heart · floating arc reactor');
 pose(1.842);assert.equal(ashes.visible,false);
 pose(1.852);assert.ok(!ashes.visible&&titan.visible);
 pose(1.857);assert.ok(!ashes.visible&&titan.visible,'hold the Titan after the army vanishes');
 pose(1.863);assert.ok(ashes.visible&&titan.visible);
 pose(1.871);assert.ok(ashes.visible&&!titan.visible);
 pose(1.883);
 assert.ok(tony.rotation.z<-.85&&!titan.visible&&!ashes.visible);
 assert.notDeepEqual([...plate.geometry.attributes.color.array],intact);
 pose(1.897);const departure=raft.position.clone();
 assert.ok(raft.parent.visible);
 pose(1.911);assert.ok(raft.position.distanceTo(departure)>5);
 pose(1.842);
 assert.equal(raft.parent.visible,false);
 assert.deepEqual([...plate.geometry.attributes.color.array],intact);
});

test('the same Tony plants his boot, recognizes the shield and turns to act only on Lap 2',()=>{
 const {pose,find}=stage();
 const witness=find('Tony beneath the mountain'),helmet=find('Tony looks toward the fallen');
 const armor=witness.getObjectByName('warning'),glow=find('Resolve lights Tony’s arc reactor');
 const boot=()=>witness.parent.worldToLocal(armor.localToWorld(new Vector3(-2.45,3.44,7.46)));
 const transforms=()=>[...witness.position,...witness.rotation.toArray(),...helmet.rotation.toArray()];
 pose(.308);const first=transforms();
 assert.equal(glow.visible,false);
 pose(1.28);const bootBefore=boot(),firstPitch=helmet.rotation.x;
 pose(1.295);assert.ok(helmet.rotation.x>firstPitch+.64,'looks down and sees his fear made real');
 assert.ok(bootBefore.distanceTo(boot())<1e-5);
 pose(1.318);
 assert.ok(helmet.rotation.y<-1.21&&helmet.rotation.x<-.72&&witness.rotation.x>.09,'shifts his weight forward and faces the summit');
 assert.ok(bootBefore.distanceTo(boot())<1e-5);
 assert.equal(glow.visible,true);
 pose(.308);
 assert.deepEqual(transforms(),first,'replaying Lap 1 restores every original transform');
 assert.equal(glow.visible,false);
});

test('Lap 2 crosses the actual spline join without a pilot, camera, or chapter reset',()=>{
 const race=new Race(c,pilots,{laps:1,format:'tour',solo:true}),guide=new Guide(race,true);
 const a=race.me,cam=new PerspectiveCamera(60,.6,1,1100);
 a.s=c.length-.2;a.speed=34;
 const first=guide.shot;
 assert.equal(first.stop.title,'A new hope');
 assert.equal(first.kind,'horizon');
 pilotCamera(cam,c,a,first);const eye=cam.position.clone();
 race.flyby(a,1/60,true);
 assert.ok(a.s>c.length);
 const crossed=guide.shot;
 assert.equal(crossed.stop.title,'Through the gate');
 assert.equal(crossed.kind,'horizon');
 pilotCamera(cam,c,a,crossed);
 assert.ok(eye.distanceTo(cam.position)<1.5,'camera remains continuous through wrap');
 const g2=new Guide(race,false);
 g2.jump(17);
 assert.equal(g2.shot.stop.title,'The mountain');
 for(const p of [1.281,1.311,1.328]){
  a.s=p*c.length;
  const shot=g2.shot;
  assert.equal(shot.kind,'landmark');
  assert.ok(shot.t>=.4&&shot.t<=.6);
  landmarkCamera(cam,shot.stop,shot.t);
  assert.ok(cam.position.toArray().every(Number.isFinite));
 }
 assert.deepEqual(c.storyCues(.99,1.33),['arrive','restore','shadow','shell','shell','shell','shell','shell','shell','recognize']);
});

test('Loki’s gate hands off to the third lap without a teleport or camera cut',()=>{
 const race=new Race(c,pilots,{laps:1,format:'tour',solo:true}),g=new Guide(race,true);
 const a=race.me,cam=new PerspectiveCamera(60,.6,1,1100);
 a.s=2*c.length-.2;a.speed=43;
 const left=g.shot;
 assert.equal(left.stop.title,'The tree of time');assert.equal(left.kind,'horizon');
 pilotCamera(cam,c,a,left);const eye=cam.position.clone();
 race.flyby(a,1/60,true);
 assert.ok(a.s>2*c.length);
 const right=g.shot;
 assert.equal(right.stop.lap,3);assert.equal(right.kind,'horizon');
 pilotCamera(cam,c,a,right);
 assert.ok(eye.distanceTo(cam.position)<1.7,'second seam keeps the mounted camera on the same path');
 assert.ok(c.storyFinish>2.9);
});

test('Endgame takes the gauntlet across the field, returns the hammer, and exits by Loki rather than the mine',()=>{
 const {group,pose}=stage();
 const act=c.lap2Stops(c),titles=act.map(ch=>ch.title);
 assert.deepEqual(titles.slice(3),['The mountain','The line holds','Pass the gauntlet','Worthier than he knew','Hold the field','I am Iron Man','A quiet farewell','The tree of time']);
 const node=n=>group.getObjectByName(n);
 pose(.736);assert.equal(node('First-lap cavern').visible,true);
 pose(1.736);assert.equal(node('First-lap cavern').visible,false);
 pose(1.434);const a=node('The stones change hands').position.x;
 pose(1.451);const b=node('The stones change hands').position.x;
 pose(1.466);const back=node('The stones change hands').position.x;
 assert.ok(a<0&&b>0&&back<0);
 pose(1.554);const before=node('Mjolnir comes to Steve').position.clone();
 pose(1.578);assert.ok(node('Mjolnir comes to Steve').position.distanceTo(before)>22);
 pose(1.843);assert.equal(node('Thanos after Tony’s snap').visible,true);
 pose(1.873);assert.equal(node('Thanos after Tony’s snap').visible,false);
 assert.equal(node('Thanos breaks into ash').visible,true);
 pose(1.982);assert.equal(node('Loki’s branching road').visible,true);
 pose(2.001);assert.equal(node('Loki’s branching road').visible,true);
 assert.equal(node('Prior timeline scenery').visible,false,'Lap 3 skyline has no prior-lap sets behind it');
 assert.deepEqual(c.storyCues(1.33,1.999),['rally','axe','guard','pass','pass','pass','ram','spin','mjolnir','blow','strike','strike','crush','gems','ironsnap','roots']);
});

test('relay, hammer and snap play as connected actions, not disconnected prop motion',()=>{
 const {pose,find}=stage();
 const position=name=>{
  const owner=name==='Steve hammer grip'?'Steve catches Mjolnir':name.endsWith(' contact')?'Tony’s six Stones':null;
  return (owner?find(owner).getObjectByName(name):find(name)).getWorldPosition(new Vector3());
 };
 const distance=(a,b)=>position(a).distanceTo(position(b));
 const glove='The stones change hands';
 for(const [p,who,side] of [[1.430,'Valkyrie',-1],[1.449,'Wanda',1],[1.467,'Captain Marvel',-1],[1.484,'Shuri',1]]){
  pose(p);assert.ok(distance(glove,who+' relay grip '+side)<1e-5,who+' visibly holds it');
 }
 pose(1.44);assert.ok(distance(glove,'Wanda relay grip 1')>10);
 pose(1.561);assert.ok(distance('Mjolnir comes to Steve','Steve hammer grip')>15);
 pose(1.576);assert.ok(distance('Mjolnir comes to Steve','Steve hammer grip')<1e-5, 'Hammer grip and handle meet');
 assert.equal(find('Lightning answers Mjolnir').visible,false);
 const catchHeight=position('Steve hammer grip').y;
 pose(1.592);
 assert.ok(distance('Mjolnir comes to Steve','Steve hammer grip')<1e-5, 'Hammer grip and handle meet');
 assert.ok(position('Steve hammer grip').y>catchHeight+1,'The grip visibly rises after catching the hammer');
 assert.equal(find('Lightning answers Mjolnir').visible,true);
 pose(1.83);const raised=position('Tony glove mount');
 assert.equal(find('Arc of Tony’s snap').visible,false);
 pose(1.847);assert.ok(raised.distanceTo(position('Tony glove mount'))>.3);
 assert.ok(distance('Tony thumb contact','Tony middle contact')<1e-5);
 assert.equal(find('Arc of Tony’s snap').visible,true);
 pose(1.864);assert.equal(find('Arc of Tony’s snap').visible,false);
 assert.equal(find('Thanos after Tony’s snap').visible,true);
 pose(1.871);assert.equal(find('Thanos after Tony’s snap').visible,false);
 assert.equal(find('Thanos breaks into ash').visible,true);
});

test('reduced-motion Director keeps the story moving without the full camera sweep',()=>{
 const race=new Race(c,pilots,{laps:1,format:'tour',solo:true});
 const reduced=new Guide(race,false),full=new Guide(race,true);
 const cam=new PerspectiveCamera(60,.46,1,1100);
 for(const [start,end] of [[.072,.09],[.187,.21],[.498,.513],[.601,.631],[.897,.922]]){
  const pose=(guide,p)=>{
   race.me.s=p*c.length;
   const shot=guide.shot;
   assert.equal(shot.kind,'landmark');
   landmarkCamera(cam,shot.stop,shot.t);
   return cam.position.clone();
  };
  const quiet=pose(reduced,start).distanceTo(pose(reduced,end));
  const normal=pose(full,start).distanceTo(pose(full,end));
  assert.ok(quiet>.2,'quiet shot does not turn into a still frame at '+start);
  assert.ok(quiet<normal*.5,'reduced mode keeps a much smaller camera move at '+start);
 }
 for(const p of [.64,.67,.71,.754,.772,.83]){
  race.me.s=p*c.length;
  assert.equal(reduced.shot.kind,'horizon','preserves the continuous underpass');
  assert.equal(reduced.shot.reveals,null,'preserves reduced decorative motion');
 }
});

test('Reduced motion holds the lens through the downbeat that punches it in full motion',()=>{
 const race=new Race(c,pilots,{laps:1,format:'tour',solo:true});
 const lens=(motion,p)=>{race.me.s=p*c.length;const {fov,portraitFov}=new Guide(race,motion).shot.stop;return [fov,portraitFov]};
 const at=doomMarks.thanos;
 assert.deepEqual(lens(false,at+.0006),lens(false,at-.001));
 assert.ok(lens(true,at-.001)[1]-lens(true,at+.0006)[1]>3,'the full-motion beat is still there');
});

test('scenery and sampled actors leave the track clear, and the key actors are physically present',t=>{
 const group=new Group(),context={course:c,camera:new PerspectiveCamera(),group,random:rand(c.seed)};
 const refresh=c.scenery(context),check=roadClearance(c);
 const span=c.point(doomMarks.slab);
 const slab=group.getObjectByName('Suspended slab and unbroken underpass');
 assert.ok(slab.getWorldPosition(new Vector3()).distanceTo(span.p.clone().addScaledVector(span.up,19))<1e-5);
 const titan=group.getObjectByName('Thanos · Infinity Gauntlet');
 const hand=group.getObjectByName('Six stones on a moving gold Gauntlet');
 const wanda=group.getObjectByName('Wanda before the Snap');
 const vision=group.getObjectByName('vision');
 assert.ok(titan&&hand&&wanda&&vision);
 refresh(0,0,{s:0});
 const initial=hand.rotation.z;
 // Sweep the entire road with both leaves open. They intentionally close
 // across the lane 71 m ahead of the pilot. Test that interval separately.
 const cabin=group.getObjectByName('Scott’s van · rear exit');
 const doors=cabin.children.filter(o=>o.userData.door);
 assert.equal(doors.length,2);
 refresh(122,.016,{s:.762*c.length});
 group.updateMatrixWorld(true);
 const detour=group.getObjectByName('Heist timeline scenery'),onlyOriginal=node=>node!==detour;
 const trunk=check(group,false,onlyOriginal);
 const altCheck=roadClearance(c.lap2Road);
 const faces=trunk+altCheck(detour);
 // This is the resident allocation across hidden and visible scenes, not
 // the per-frame draw limit checked below. Shared actors count once even
 // when they cross between two non-overlapping scenes.
 const residentGeometryBudget=520000;
 assert.ok(faces>0&&faces<=residentGeometryBudget,'all three authored acts stay inside the resident geometry budget: '+faces);

 for(const door of doors)door.removeFromParent();
 const poses=[.019,.068,.09,.18,.22,.39,.55,.59,.614,.626,.629,.645,.67,.681,.69,.698,.704,.71,.715,.72,.728,.737,.749,.753,.762,.765,.77,.821,.906,.915,.934,.956,.976];
 for(const p of poses){
  if(p===.762)cabin.add(...doors);
  refresh(p*161,.016,{s:p*c.length});group.updateMatrixWorld(true);
  assert.ok(check(group,true,onlyOriginal)>2000);
  if(p===.626)assert.ok(hand.rotation.z>initial+1.2);
  if(p===.681)assert.equal(wanda.visible,true);
  if(p===.704){assert.equal(wanda.visible,false);assert.equal(vision.visible,true);}
 }
 for(const p of [1.02,1.106,1.206,1.305,1.351,1.366,1.444,1.454,1.47,1.484,1.57,1.58,1.64,1.691,1.733,1.764,1.788,1.804,1.808,1.818,1.847,1.875,1.942,1.997,2.015]){
  refresh(p*161,.016,{s:p*c.length});group.updateMatrixWorld(true);
  assert.ok(altCheck(detour,true)>1000);
 }
 t.diagnostic(`${c.count} cross-sections per road, ${faces} triangles, ${poses.length} sampled animated poses`);

});

test('visible geometry keeps a separate budget from all hidden, resident acts',()=>{
 const {group,pose}=stage();
 let peak=0;
 for(let i=0;i<=Math.floor(c.storyFinish*1000);i++){
  pose(i/1000);
  let visible=0;
  group.traverseVisible(o=>{
   if(!o.isMesh||o.userData.opticalOnly)return;
   const g=o.geometry;
   visible+=(g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
  });
  peak=Math.max(peak,visible);
 }
 // Crowds count at the size they are drawn. Saver and Low thin them out.
 assert.ok(peak>0&&peak<=260000,'visible geometry peak '+peak);
});

// Both layers hang on the scene, beside the story's own group, so the tests
// above never see them. Particles, smoke and torn sky have no solid surface.
test('weather and wayside stay off the road and inside a budget of their own',t=>{
 const scene=new Scene(),steps=[weather({scene,course:c}),wayside({scene,course:c})];
 // The travelling lens stops at 11.6 m from the centre line, below 10 m.
 const clear=roadClearance(c,{reach:11.6,top:10});
 const solid=scene.children.filter(o=>o.isInstancedMesh&&!o.material.transparent);
 assert.deepEqual([...new Set(solid.map(o=>o.name.split(' · ')[0]))].sort(),
  ['Approach needles','Broken gantry','Ground on its way to the new world','Street lamps']);
 const faces=(o,n)=>(o.geometry.index?.count??o.geometry.attributes.position.count)/3*n;
 let peak=0,at=0;
 for(let i=1300;i<=2996;i++){
  const p=i/1000;
  for(const step of steps)step(p*161,p);
  scene.updateMatrixWorld(true);
  let drawn=0;
  for(const o of scene.children)if(o.isMesh&&o.visible)drawn+=faces(o,o.isInstancedMesh?o.count:1);
  if(drawn>peak){peak=drawn;at=p}
  if(i%4===0)for(const o of solid)if(o.visible)clear(o);
 }
 assert.ok(peak>2000&&peak<=9000,'peak '+peak+' at '+at);
 t.diagnostic('weather and wayside peak at '+Math.round(peak)+' triangles, at '+at);
});

test('each cue belongs to one forward interval, including a slow or dropped frame across contact',()=>{
 const cues=[];
 for(let i=0;i<1000;i++)cues.push(...c.storyCues(i/1000,(i+1)/1000));
 assert.deepEqual(cues,['breach','uplift','fracture','enginesOut','townFalls','townLands','dustWave','palm','clash','push','canopy','titanReveal','charge','stones','finger','embers',
   'rock','crack','rock','glint','latch','launch','air','turn','push','launch','leap','leap','through']);
 assert.deepEqual(c.storyCues(.61,.627),['charge','stones','finger']);
 assert.deepEqual(c.storyCues(.626,.626),[]);
 assert.deepEqual(c.storyCues(.63,.61),[]);
 assert.deepEqual(c.storyCues(.625,.626),['finger']);
 assert.deepEqual(c.storyCues(.626,.63),[]);
 for(const key of cues)assert.equal(typeof c.soundtrack.cues[key],'function');
});

function stage(){
 const group=new Group(),camera=new PerspectiveCamera(60,1,1,1100);
 const draw=c.scenery({course:c,group,camera,random:rand(c.seed)});
 const pose=(p,t=p*161)=>{
  draw(t,1/60,{s:p*c.length});
  group.updateMatrixWorld(true);
 };
 pose(0);
 const find=name=>group.getObjectByName(name);
 return {group,camera,find,pose,position:name=>find(name).getWorldPosition(new Vector3())};
}

test('both visits share the skyline, the town rises, and the airport beam lands on the shield',()=>{
 const {find,pose,position}=stage();
 const before=find('Manhattan cross-town junction'),after=find('Manhattan cross-town junction · silent');
 for(const name of ['Spire','Flight deck']){
  assert.deepEqual(before.getObjectByName(name).position,after.getObjectByName(name).position);
 }
 assert.ok(before.getObjectByName('Westbound local')&&after.getObjectByName('Westbound local'));
 assert.ok(before.getObjectByName('Eastbound express')&&!after.getObjectByName('Eastbound express'));
 pose(.964);
 assert.equal(find('The six').visible,false,'the time jump must persist on the home straight');
 assert.equal(find('Manhattan sky portal').visible,false);
 pose(.024);
 assert.ok(find('The six').visible&&find('Manhattan sky portal').visible);
 const city=find('Sokovia · a city torn from its foundations');
 const y=city.position.y;
 pose(.215);
 assert.equal(city.position.y-y,67);
 for(const p of [.388,.392,.396]){
  pose(p);
  const beam=find('Palm to shield');
  assert.ok(beam.visible&&find('Shield flare').visible);
  assert.ok(beam.localToWorld(new Vector3(0,1,0)).distanceTo(position('Shield flare'))<1e-5);
 }
});

test('the Leviathan waits behind the Manhattan breach and comes through it',()=>{
 const {find,pose}=stage();
 const rift=find('Manhattan sky portal'),ship=find('Leviathan');
 const throat=-14;
 for(const p of [0,.033,.058]){
  pose(p);
  assert.ok(rift.visible&&!ship.visible,'the reveal belongs to the breach, not a parked ship');
  assert.ok(ship.position.z+16<throat,'even the nose starts behind the throat');
 }
 pose(.059);
 assert.ok(ship.visible&&ship.position.z+16<throat,'mesh starts animating fully covered');
 pose(.078);
 assert.ok(ship.position.z+15>0,'nose advances through the mouth during the shot');
 pose(.105);
 assert.equal(ship.position.z,77,'keeps the original exit position');
 pose(.05);
 assert.equal(ship.visible,false,'rewind restores the empty breach');
});

test('banked canopy posts, rib ends and the actual glass vertices share their sockets',()=>{
 const {find}=stage(),stations=find('Prior timeline scenery').children.filter(g=>g.name==='Shield station');
 const panel=find('Woven shield').children[0],skin=panel.geometry.attributes.position;
 const points=Array.from({length:skin.count},(_,i)=>panel.localToWorld(new Vector3().fromBufferAttribute(skin,i)));
 assert.equal(stations.length,7);
 for(const station of stations){
  const posts=station.children.filter(o=>o.name==='Shield post');
  const rib=station.getObjectByName('Shield rib'),vertices=rib.geometry.attributes.position;
  assert.equal(posts.length,2);
  for(let i=0;i<vertices.count;i+=6){
   const centre=new Vector3();
   for(let j=0;j<6;j++)centre.add(new Vector3().fromBufferAttribute(vertices,i+j));
   rib.localToWorld(centre.multiplyScalar(1/6));
   assert.ok(points.some(p=>centre.distanceTo(p)<.0002),'rib to pane');
   if(i===0||i===vertices.count-6){
    const post=posts[i?1:0];
    assert.ok(post.localToWorld(new Vector3(0,.5,0)).distanceTo(centre)<.00001,'post to rib');
   }
  }
 }
});

test('fingers meet at the pulse, release, and the embrace dissolves reversibly around Vision',()=>{
 const {find,position,pose}=stage(),wave=find('Snap wave');
 const gap=()=>position('Thumb contact').distanceTo(position('Middle contact'));
 pose(.613);
 assert.ok(gap()>3&&!wave.visible);
 pose(doomMarks.snap);
 assert.ok(gap()<1e-6&&wave.visible);
 assert.ok(position('Thumb contact').distanceTo(position('Snap wave'))<1e-6);
 const radius=wave.scale.x;
 pose(.627);
 assert.ok(gap()>2&&wave.scale.x>radius);
 pose(.635);
 assert.equal(wave.visible,false);
 pose(.675);
 const head=position('Vision, resting');
 const flakes=find('Wanda cradles Vision').getObjectByName('Flakes');
 const shader={...ShaderLib.lambert,uniforms:{}};
 find('Loose hair').children[0].material.onBeforeCompile(shader);
 const {unGone,swayPower}=shader.uniforms;
 assert.equal(unGone.value,0);
 assert.ok(swayPower.value>0&&!flakes.visible);
 pose(.686);
 const progress=unGone.value;
 assert.ok(progress>0&&progress<1&&flakes.visible);
 assert.ok(find('Wanda before the Snap').visible);
 pose(.701);
 assert.ok(!flakes.visible&&unGone.value>1);
 assert.equal(find('Wanda before the Snap').visible,false);
 assert.ok(find('vision').visible&&position('Vision, resting').y<head.y-2);
 pose(.686);
 assert.ok(flakes.visible&&unGone.value===progress);
 pose(.675);
 assert.ok(!flakes.visible&&unGone.value===0);
 assert.ok(find('Wanda before the Snap').visible&&position('Vision, resting').distanceTo(head)<1e-6);
});

test('all 14 chapters clear the Director camera on both phone aspects, with six legible stones and a continuous descent',t=>{
 const {pose,group,camera,find,position}=stage();
 const lights=find('Six stones on a moving gold Gauntlet').children.find(o=>o.isPoints);
 const {position:gems,color}=lights.geometry.attributes;
 const vertex=(attr,i)=>new Vector3().fromBufferAttribute(attr,i);
 assert.equal(gems.count,6);
 assert.equal(new Set(Array.from({length:6},(_,i)=>vertex(color,i).toArray().join())).size,6);
 const ray=new Raycaster();
 function clear(eye,direction,distance,at){
  ray.set(eye,direction);
  ray.far=distance;
  const objects=[];group.traverseVisible(o=>{if(o.isMesh)objects.push(o);});
  const hit=ray.intersectObjects(objects,false)[0];
  if(hit)assert.fail('camera obstruction at '+at+' by '+(hit.object.name||hit.object.parent.name));
 }
 for(const [width,height] of [[390,844],[844,390]]){
  const race=new Race(c,pilots,{laps:1,format:'tour',solo:true});
  const guide=new Guide(race,true),seen=new Set();
  camera.aspect=width/height;
  let previous,minimum=Infinity,top,under,cut=-1;
  for(let i=0;i<=996;i++){
   const p=i/1000;
   race.me.s=p*c.length;
   race.me.x=0;
   pose(p);
   const shot=guide.shot,close=shot.kind==='landmark';
   seen.add(shot.index);
   if(close)landmarkCamera(camera,shot.stop,shot.t);
   else pilotCamera(camera,c,race.me,shot);
   camera.updateMatrixWorld();
   camera.updateProjectionMatrix();
   clear(camera.position,camera.getWorldDirection(new Vector3()),close?11:5,p);
   if(previous&&previous.close!==close)cut=p;
   // The picture cuts from the vision to the town that falls, and from the stand to the ridge, at the change of chapter.
   if(i===309||i===589){
    assert.ok(previous.close&&close);
    assert.equal(shot.index,previous.index+1);
   }else if(previous&&previous.close===close){
    const step=camera.position.clone().sub(previous.eye),distance=step.length();
    // For a moment after a cut the lens cranes back on to the ship, so it
    // covers a little more ground than the ship does.
    assert.ok(distance<(p-cut<.009?10:8),'unexpected cut at '+p);
    if(distance)clear(previous.eye,step.normalize(),distance,p);
   }
   previous={close,index:shot.index,eye:camera.position.clone()};
   if(!close){
    const ship=c.at(race.me.s,0,1.35).p.project(camera);
    assert.ok(Math.abs(ship.x)<.9&&Math.abs(ship.y)<.89&&ship.z<1,'lost pilot at '+p);
    if(i>=675&&i<=686)for(const name of ['The last look','Vision, resting']){
     const head=position(name).project(camera);
     assert.ok(Math.abs(head.x)<.9&&head.y<.96&&head.y>ship.y&&head.z<1,name+' at '+p);
    }
   }
   if(i===641)top=camera.position.y;
   if(i===698)under=camera.position.y;
   if(i>=622&&i<=626){
    const seenGems=[];
    for(let j=0;j<6;j++){
     const at=lights.localToWorld(vertex(gems,j)).project(camera);
     assert.ok(Math.abs(at.x)<.96&&Math.abs(at.y)<.96&&at.z<1,'cropped gem '+j);
     const pixel=new Vector3(at.x*width/2,at.y*height/2,0);
     for(const other of seenGems)minimum=Math.min(minimum,pixel.distanceTo(other));
     seenGems.push(pixel);
    }
   }
  }
  assert.equal(seen.size,14);
  assert.ok(minimum>8,'stones run together');
  assert.ok(under<top-10,'camera must follow the descent');
  t.diagnostic(width+'×'+height+' · 997 poses · minimum gem spacing '+minimum.toFixed(1)+' px · descent '+(top-under).toFixed(1)+' m');
 }
});

test('the town that rose goes out engine by engine, falls back into its hole and lies still before the airport',()=>{
 const {find,pose,position,camera}=stage(),{cut,out,dead,land,back}=fall;
 const name='Sokovia · a city torn from its foundations',high=()=>position(name).y;
 const engines=['Lift engines','Main lift engine'].map(find),lamps=find(name).children.find(o=>o.material?.isMeshBasicMaterial).material;
 assert.ok(doomMarks.warning<cut&&cut<out&&out<dead&&dead<land&&land<back&&back<.387,'after the vision, and all of it before the airport');
 // The picture comes back to a town that hangs there in full light.
 pose(cut);const top=high();
 assert.ok(engines.every(o=>o.visible)&&lamps.color.r>.95);
 // Its sixteen small engines go out one by one, and then the big one.
 const burning=p=>{pose(p);const {shape}=find('Lift engines').geometry.attributes,{spent}=find('Lift engines').material.uniforms;return find('Lift engines').visible?Array.from({length:shape.count},(_,i)=>shape.getZ(i)).filter(at=>at>spent.value).length:0};
 const left=Array.from({length:29},(_,i)=>burning(out+(dead-out)*i/28));
 assert.equal(left[0],16);assert.equal(left.at(-1),0);
 assert.ok(left.every((n,i)=>!i||n<=left[i-1]&&left[i-1]-n<=2),'never many at once: '+left);
 pose(dead);
 assert.ok(engines.every(o=>!o.visible)&&lamps.color.r<.1,'no fire and no light is left');
 // It has hardly begun to sink by then. From there on it only falls, faster and faster, and tips to the side that went out first.
 assert.ok(top-high()<9);
 const fell=[];let was=high();
 for(let i=1;i<=40;i++){pose(dead+(land-dead)*i/40);fell.push(was-high());was=high()}
 assert.ok(fell.every((d,i)=>d>0&&(!i||d>=fell[i-1]-1e-6)),'it never stops on its way: '+fell.map(d=>d.toFixed(2)));
 assert.ok(top-was>95,'all the way down, '+(top-was));
 assert.ok(find(name).rotation.x>.15,'with one edge first');
 // It slams flat, rocks a little, and then nothing of it ever moves again.
 pose(land+.02);const rest=find(name).matrixWorld.clone();
 assert.ok(find(name).rotation.x<.1);
 for(const p of [back,.36,.4,.44]){pose(p);assert.ok(find(name).matrixWorld.elements.every((v,i)=>Math.abs(v-rest.elements[i])<.02),'still at '+p)}
 // One can see it all the time, on every screen, and most of it.
 for(const aspect of [390/844,1,844/390]){
  camera.aspect=aspect;
  for(let p=cut;p<land;p+=.0005){
   pose(p);landmarkCamera(camera,doomHeroShot(c,p*c.length),doomHeroShot(c,p*c.length).t);camera.updateProjectionMatrix();camera.updateMatrixWorld();
   const at=position(name).project(camera);
   assert.ok(Math.abs(at.x)<.6&&Math.abs(at.y)<.85&&at.z<1,'the town is in the picture at '+p.toFixed(4)+' '+at.toArray().map(v=>v.toFixed(2)));
  }
 }
 // The ground shakes when it lands, but not for somebody who asked for less motion.
 const lens=(p,motion)=>{const {look,fov}=doomHeroShot(c,p*c.length,motion);return [...look,fov]},apart=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
 assert.ok(apart(lens(land+.0007,true),lens(land+.0007,false))>.8);
 for(let p=land;p<back-.001;p+=.0005)assert.ok(apart(lens(p,false),lens(p+.0005,false))<.4,'a held lens at '+p);
 assert.deepEqual(lens(land-.001,true),lens(land-.001,false));
});

test('the covered descent stays sealed until the van opens, and both doors clear the approaching ship and camera',t=>{
 const {camera,find,pose}=stage();
 const cabin=find('Scott’s van · rear exit');
 const doors=cabin.children.filter(o=>o.userData.door);
 const shell=[find('Cavern walls'),cabin],ray=new Raycaster();
 const race=new Race(c,pilots,{format:'tour',solo:true});
 const g=new Guide(race,true);
 let rays=0,near=Infinity,lens=Infinity;
 for(const aspect of [390/844,844/390]){
  camera.aspect=aspect;
  for(const x of [-10,0,10]){
   race.me.x=x;
   race.me.ride=null;
   for(const p of [.704,.708,.714,.72,.725,.73,.734,.74,.744,.747,.749,.751]){
    pose(p);
    race.me.s=p*c.length;
    for(let mode=0;mode<6;mode++){
     g.mode=mode;
     assert.equal(g.shot.kind,'horizon','camera switch escaped the cavern');
    }
    pilotCamera(camera,c,race.me,g.shot);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    for(let i=-5;i<=5;i++)for(let j=-4;j<=4;j++){
     ray.setFromCamera({x:i/5,y:j/4},camera);
     assert.ok(ray.intersectObjects(shell,true).some(h=>h.object.isMesh),'sky leak at '+p);
     rays++;
    }
   }
   for(let i=0;i<=100;i++){
    const p=.749+i*.00025;
    race.me.s=p*c.length;
    pose(p);
    const ship=c.at(race.me.s,x,1.35).p;
    for(const door of doors){
     const bounds=new Box3().setFromObject(door,true);
     near=Math.min(near,bounds.distanceToPoint(ship));
     for(const gap of [0,4,9]){
      race.me.ride={gap};
      pilotCamera(camera,c,race.me,g.shot);
      lens=Math.min(lens,bounds.distanceToPoint(camera.position));
     }
    }
   }
  }
 }
 assert.ok(near>3&&lens>3,'swept rear door clearance');
 t.diagnostic(rays+' closed sightlines, nearest door bound '+near.toFixed(2)+' m to pilot centre, '+lens.toFixed(2)+' m to lens');
});

test('isolation for the van boost and one progressive machine launch never exceed 4×',t=>{
 const c1=createDoomVisit(),race=new Race(c1,pilots,{format:'tour',solo:true});
 const g=new Guide(race,true);
 assert.ok(tracks.every(track=>!track.tourDrive),'no new driving logic on any public course');
 const a=race.me;
 a.s=0;a.speed=34;
 const entries=[],gaps=[0,0,0,0,0],max=[0,0,0,0,0];
 let atPortal=0;
 let previous=0,previousSpeed=0;
 for(let i=0;a.s<(launchRelease+.015)*c1.length;i++){
  assert.ok(i<10500);
  const s=a.s;
  race.flyby(a,1/60,true);
  const {grade,gap,factor,base}=a.ride;
  assert.ok(Math.abs((a.s-s)*60-base*factor)<1e-6);
  assert.ok(factor>=1&&factor<=4);
  assert.ok(gap>=0&&gap<14);
  if(s<=doomMarks.end*c1.length&&a.s>doomMarks.end*c1.length)atPortal=factor;
  if(grade&&!previous)entries.push(grade);
  const p=s/c1.length;
  if(!grade&&previous&&p<launchAt)assert.equal(factor,1);
  if(p>=launchAt&&p<=launchClear)assert.ok(a.speed>=previousSpeed-1e-6,'no inter-strip loss of speed');
  if(p>.997&&p<launchClear)assert.equal(factor,4,'sustain the peak until the pilot and camera clear the gate');
  if(p>launchRelease)assert.equal(factor,1,'return to ordinary Lap 2 cruise after clearing the gate');
  previous=grade;previousSpeed=a.speed;
  gaps[grade]=Math.max(gap,gaps[grade]);
  if(grade||factor===1&&p<launchAt)max[grade]=Math.max(max[grade],a.speed);
 }
 assert.deepEqual(entries,[1,2,1,2,3,3,4]);
 assert.equal(atPortal,4,'full 4× on crossing the membrane');
 for(const [i,v] of [34,43.18,68,102,136].entries())assert.ok(Math.abs(max[i]-v)<.01);
 assert.ok(gaps[1]>0&&gaps[2]>gaps[1]&&gaps[4]>gaps[1]);
 assert.ok(a.ride.gap<7);
 for(const {at,attack} of strips){
  a.s=at*c1.length+.01;a.x=9.75;a.ride=null;
  race.flyby(a,1/60,true);
  a.x=0;a.s=at*c1.length+attack+1;
  race.flyby(a,1/60,true);
  assert.equal(a.ride.factor,1,'returning to the pad after a miss');
  g.jump(9);
  assert.equal(a.ride,null);
  assert.equal(a.speed,tourSpeed);
 }
 t.diagnostic('Peak speed '+max.map(n=>n.toFixed(2)).join(' / ')+' m/s, chase gaps '+gaps.slice(1).map(n=>n.toFixed(2)).join(' / ')+' m');
});

test('steering and the four acceleration grades retain the road and ship at both phone aspects',()=>{
 const cam=new PerspectiveCamera(60,1,1,1100);
 for(const aspect of [390/844,844/390])for(const steer of [-1,-.62,.62,1]){
  cam.aspect=aspect;
  const race=new Race(c,pilots,{format:'tour',solo:true});
  const g=new Guide(race,true);
  race.me.helm={steer,throttle:steer};
  let furthest=0;
  for(let i=0;race.me.s<c.storyFinish*c.length;i++){
   assert.ok(i<27000);
   race.flyby(race.me,1/30,true);
   const {s,x}=race.me,shot=g.shot;
   // After the crown the craft escapes from the camera on purpose (vector-doom-lap3-end).
   if(shot.kind!=='horizon'||s>=2.973*c.length)continue;
   pilotCamera(cam,c,race.me,shot);
   cam.updateMatrixWorld();cam.updateProjectionMatrix();
   const ship=c.at(s,x,1.35).p.project(cam);
   assert.ok(Math.abs(ship.x)<.84&&Math.abs(ship.y)<.9&&ship.z<1,'steering lost ship at '+s);
   furthest=Math.max(furthest,x*steer);
  }
  assert.ok(furthest>4);
 }
});

test('controller feedback increases with grade and missing or denied actuators are safe',async()=>{
 const {rumble}=await import('../vector-tide/doom-drive.mjs');
 const pulses=[];
 const pad={connected:true,vibrationActuator:{playEffect(kind,values){
  pulses.push([kind,values]);
  return Promise.resolve();
 }}};
 for(const grade of [1,2,3,4]){
  rumble(grade,[null,{...pad,connected:false},pad]);
  rumble(grade,[]);
  rumble(grade,[{vibrationActuator:{playEffect(){throw Error('disabled')}}}]);
  rumble(grade,[{vibrationActuator:{playEffect(){return Promise.reject(Error('disconnected'))}}}]);
 }
 assert.deepEqual(pulses.map(([kind])=>kind),Array(4).fill('dual-rumble'));
 for(const field of ['weakMagnitude','strongMagnitude','duration']){
  const [a,b,c,d]=pulses.map(([,effect])=>effect[field]);
  assert.ok(0<a&&a<b&&b<c&&c<d);
  assert.ok(d<=(field==='duration'?200:1));
 }
});

test('the time machine opens a depth-tested optical membrane on the physical 4x crossing',()=>{
 const group=new Group(),scenery=c.scenery({course:c,camera:new PerspectiveCamera(),group,random:rand(c.seed)});
 const skin=group.getObjectByName('See-through quantum membrane'),u=skin.material.uniforms;
 assert.ok(skin.userData.opticalOnly&&skin.material.transparent);
 assert.equal(skin.material.depthWrite,false);
 assert.equal(skin.material.depthTest,true);
 scenery(0,0,{s:0});
 assert.equal(skin.visible,true,'warm shader with zero opacity');
 assert.equal(u.wake.value,0);
 scenery(1,.016,{s:.91*c.length});
 assert.equal(skin.visible,false);
 scenery(1,.016,{s:.974*c.length});
 assert.ok(skin.visible&&u.wake.value>.8);
 scenery(0,0,{s:doomMarks.end*c.length});
 assert.equal(u.motion.value,0);
 assert.equal(u.wake.value,1);
 group.updateMatrixWorld(true);
 const axis=new Vector3(0,0,1).applyQuaternion(skin.getWorldQuaternion(skin.quaternion.clone()));
 const center=skin.getWorldPosition(new Vector3());
 const distance=p=>axis.dot(c.point(p).p.sub(center));
 assert.ok(distance(doomMarks.end-.001)*distance(doomMarks.end+.001)<0,'ship physically crosses the same plane');
});

test('the boost shader warms invisibly, sleeps between strips and has a stable reduced cue',async()=>{
 const {forms}=await import('../vector-tide/moon-forms.mjs');
 const {effects}=await import('../vector-tide/doom-effects.mjs');
 const context={course:c,group:new Group(),scene:new Group(),random:rand(c.seed)};
 const step=effects(forms(context),context);
 const layer=context.scene.getObjectByName('Speed at the edges'),u=layer.material.uniforms;
 step(0,0);
 assert.equal(layer.visible,true);
 assert.equal(u.strength.value,0);
 step(1,.01);
 assert.equal(layer.visible,false);
 for(const {at,grade} of strips){
  step(2,at,{grade,power:1});
  assert.equal(layer.visible,true);
  assert.equal(u.grade.value,grade);
  assert.equal(u.strength.value,1);
  assert.equal(u.still.value,0);
  step(0,at,{grade,power:1});
  assert.equal(u.grade.value,grade);
  assert.equal(u.still.value,1);
  assert.ok(u.strength.value>0&&u.strength.value<.5);
  step(3,at+.03,{grade:0,power:0});
  assert.equal(layer.visible,false);
 }
});

test('Strucker’s shield fails before the scepter appears and before the floating city shot',()=>{
 const {pose,find}=stage();
 const fort=find('Strucker’s HYDRA fortress');
 const suit=find('Iron Man circles the HYDRA shield');
 const stone=find('Loki’s scepter · the Mind Stone');
 const shield=find('HYDRA energy shield fractures');
 pose(.155);const start=suit.position.clone();
 assert.ok(fort.visible&&!stone.visible);
 assert.equal(shield.material.uniforms.shatter.value,0);
 pose(.167);
 assert.ok(suit.position.distanceTo(start)>10);
 assert.ok(shield.material.uniforms.shatter.value>0&&shield.material.uniforms.shatter.value<1);
 pose(.173);assert.ok(stone.visible);
 assert.equal(shield.material.uniforms.shatter.value,1);
 pose(.207);assert.equal(fort.visible,false);
});
