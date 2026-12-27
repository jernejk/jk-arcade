import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Race, plan, step, layout } from '../vector-tide/race.mjs';
import { tracks, buildCourse, reverseCourse } from '../vector-tide/tracks.mjs';
import { pilots } from '../vector-tide/ships.mjs';
import { Panels } from '../vector-tide/future-forms.mjs';
import { passport } from '../vector-tide/pip.mjs';
import { Mesh, Scene, PerspectiveCamera, PlaneGeometry, MeshBasicMaterial, Vector3 } from '../vector-tide/three.mjs';
import { tunes } from '../vector-tide/radio.mjs';
import {map as reels} from '../vector-tide/doom-reels-map.mjs';
import { sounds as story } from '../vector-tide/doom-sounds.mjs';
import { filesOf, recordedFiles } from '../vector-tide/sounds.mjs';
import { placeFiles } from '../vector-tide/nearby.mjs';
import { generate } from './vector-cache.cjs';

const root = new URL('../vector-tide/',import.meta.url);
const courses = tracks.map(buildCourse);
const routes = courses.flatMap(c => [c, reverseCourse(c)]);
const cruise = {steer:0,gas:1,brake:0,drift:false};

test('every direction follows a continuous right-handed 3D frame and the same road',()=>{
  assert.equal(new Set(pilots.map(p=>p.id)).size,8);
  assert.deepEqual(tracks.map(t=>t.id),[
    'brisbane','lagoon','maribor','frost','tokyo','forge','circuit','canyon','haven','cloud',
    'nexus','prism','celje','chermside','valley','clock','chongqing','sf','melbourne','sydney','asgard','atlantis','wakanda','moon','dream'
  ],'stored circuit numbers must never change');
  for(const c of courses){
    const reverse=reverseCourse(c);
    assert.ok(c.length>2100);
    assert.ok(c.at(-0.01).p.distanceTo(c.at(c.length-.01).p)<.001);
    assert.ok(c.at(-.1).forward.dot(c.at(.1).forward)>.999);
    for(let i=0;i<c.count;i+=2){
      const s=i*c.step;
      const a=c.at(s,5,1.2),b=reverse.at(c.length-s,-5,1.2);
      assert.ok(a.p.distanceTo(b.p)<.001);
      assert.ok(a.up.dot(b.up)>.999 && a.forward.dot(b.forward)<-.999);
      assert.ok(Math.abs(a.curve+b.curve)<1e-6);
      assert.ok(Math.abs(a.curve)*a.width/2<.55);
      assert.ok(a.forward.clone().cross(a.up).dot(a.right)>.999);
    }
  }
});

test('the planner, boost gates and rolling power-ups stay in play in both directions',()=>{
  for(const c of routes){
    const {v,line}=plan(c);
    for(let i=0;i<c.count;i++){
      const j=(i+1)%c.count;
      assert.ok(v[i]>=53 && v[i]<=94);
      assert.ok(v[i]**2-v[j]**2<=90*c.step+.01);
      assert.ok(Math.abs(line[i])<c.widths[i]/2-3);
    }
    const features=layout(c);
    for(const g of features)assert.ok(Math.abs(g.x)+g.radius<c.at(g.s).width*.5);
    assert.ok(features.filter(g=>g.type==='pad').length>=8);
  }
});

test('all racing routes finish with real steering, gains and rank ordering',()=>{
  for(const c of routes){
    const race=new Race(c,pilots,{level:1,laps:1,seed:728,assist:false});
    while(!race.done&&race.time<70)race.tick();
    assert.ok(race.done,c.id);
    assert.equal(race.me.times.length,1);
    assert.ok(race.me.finish>20);
    assert.equal(race.me.finish,race.me.times[0]);
    assert.equal(race.ladder.length,8);
    assert.ok(race.racers.some(a=>a.boosts>0));
    race.ladder.forEach((a,i)=>{
      assert.equal(a.rank,i+1);
      assert.ok(Math.abs(a.x)<c.at(a.s).width*.5);
      assert.ok(a.speed>=0 && a.speed<=121);
    });
  }
});

test('riding a rail cannot win Normal by just holding gas',()=>{
  for(const c of courses){
    const race=new Race(c,pilots,{level:1,laps:1,seed:371});
    while(!race.done&&race.time<90)race.tick(cruise);
    assert.ok(race.done&&race.me.rank>4,c.id);
  }
});

test('Hard warns before the apex, loses grip with excess entry speed and punishes rail impacts',()=>{
 // Polar Echo has an isolated tight turn with a long approach.
 const c=courses.find(c=>c.id==='frost');
 const races=[0,1,2].map(level=>new Race(c,pilots,{level}));
 const hard=races[2];
 const apex=hard.plan.limits.indexOf(Math.min(...hard.plan.limits));
 const s=apex*c.step;
 const entry=hard.plan.limits[apex];
 const notices=[];
 for(let back=190;back>=0;back--){
  Object.assign(hard.me,{s:s-back,speed:84});
  const call=hard.corner();
  if(call)notices.push(call);
 }
 assert.ok(notices.length);
 assert.equal(notices[0].brake,false);
 const last=notices.at(-1);
 assert.equal(last.brake,true);
 assert.equal(last.right,c.curves[apex]>0);
 assert.ok(Math.abs(last.speed-entry*3.6)<=2.5);
 for(const race of races){
  const a=race.me;
  Object.assign(a,{speed:94,s,x:0});
  race.update(a,cruise,step);
  assert.equal(a.slip>0,race===hard);
  if(race!==hard)assert.equal(race.corner(),null);
  Object.assign(a,{s,speed:entry-5,slip:0});
  race.update(a,cruise,step);
  assert.equal(a.slip,0);
  Object.assign(a,{s:0,x:c.widths[0]/2-1.49,vx:18,speed:85,boost:1});
  race.update(a,cruise,step);
  assert.equal(a.crashes,1);
 }
 assert.ok(races[0].me.speed>races[1].me.speed && races[1].me.speed>hard.me.speed);
 assert.equal(hard.me.boost,0);
});

test('Hard warns about overspeed from the paired Riverlight pads, even in a fast bend',()=>{
 const race=new Race(courses[0],pilots,{level:2});
 const a=race.me;
 Object.assign(a,{s:389.2237,x:6.02165,speed:84});
 let warning;
 for(let frame=0;frame<360&&a.s<510;frame++){
  const cue=race.corner();
  if(cue?.brake&&!a.slip)warning=cue;
  race.update(a,cruise,step);
 }
 assert.ok(warning?.speed>79*3.6);
 assert.ok(a.slip>0);
});

test('Second Hand City enters and leaves the future once per lap in either direction',()=>{
 for(const c of routes.filter(c=>c.id==='clock')){
  const gates=[];
  const race=new Race(c,pilots,{laps:2,level:2,callback:key=>{
   if(key==='past'||key==='future')gates.push(key);
  }});
  while(!race.done&&race.time<150)race.tick();
  assert.deepEqual(gates,['future','past','future','past']);
 }
});

test('every world has its own station and a single persistent Pip stamp',()=>{
 const memory=new Map();
 const make=()=>passport(id=>memory.get(id),(id,value)=>{memory.set(id,value);return true},{icon:()=>'',btn:k=>k});
 const book=make();
 assert.equal(new Set(tracks.map(c=>tunes[c.id]).filter(Boolean)).size,tracks.length);
 for(const [i,c] of tracks.entries()){
  assert.match(book.start(i),/Find Pip/);
  const vis={scene:new Scene(),cam:new PerspectiveCamera(60,1,1,1000),course:c,
   pip:{center:new Vector3(0,0,-200),radius:3.22},w:720,h:720};
  assert.equal(book.stamp(vis),true);
  assert.equal(book.stamp(vis),false);
  assert.equal(book.next(),i===tracks.length-1?-1:i+1);
 }
 assert.equal(memory.size,tracks.length);
 assert.match(make().album(),/All aboard/);
});

test('a hidden traveller cannot be stamped by tapping the building in front',()=>{
 const scene=new Scene(),cam=new PerspectiveCamera(60,1,1,1000);
 const wall=new Mesh(new PlaneGeometry(30,30),new MeshBasicMaterial());
 wall.position.z=-100;scene.add(wall);scene.updateMatrixWorld();
 const vis={scene,cam,course:courses[0],pip:{center:new Vector3(0,0,-200),radius:3.22},w:720,h:720};
 let writes=0;
 const album=passport(()=>null,()=>{writes++;return true},{});
 const tap={clientX:360,clientY:360};
 assert.equal(album.onTour(vis,tap),undefined);
 assert.equal(album.stamp(vis,tap),false);
 assert.equal(album.stamp(vis),false); // keyboard / gamepad
 wall.visible=false;
 vis.pip.center.x=300;
 assert.equal(album.stamp(vis),false);
 vis.pip.center.x=0;
 assert.equal(album.stamp(vis,{clientX:10,clientY:10}),false);
 assert.equal(writes,0);
 assert.equal(album.tally(),'0 / 25');
 assert.match(album.onTour(vis,tap),/1 \/ 25/);
 assert.equal(album.stamp(vis),false);
 assert.equal(writes,1);
 assert.equal(album.onTour(vis,tap),undefined);
});

test('time trial input is repeatable without rivals, random boxes or held items',()=>{
  const r1=new Race(courses[0],pilots,{solo:true,level:0,seed:5});
  const r2=new Race(courses[0],pilots,{solo:true,level:2,seed:45});
  for(let i=0;i<1600;i++){
    const input={...cruise,steer:Math.sin(i/65),drift:i>750&&i<920};
    r1.tick(input);r2.tick(input);
    if(i%50===0){
      assert.equal(r1.me.x,r2.me.x);
      assert.equal(r1.me.s,r2.me.s);
      assert.equal(r1.me.item,null);
    }
  }
  assert.equal(r1.use(),false);
  for(let i=0;i<3/step;i++)r1.tick({...cruise,gas:0,brake:1});
  assert.equal(r1.me.speed,0);
});

test('item defence, cooldowns, immunity and boost charges apply once',()=>{
  const r=new Race(courses[0],pilots);
  const a=r.me,b=r.racers[4],c=r.racers[3];
  a.item='pulse';b.item='veil';
  assert.ok(r.use(b));assert.ok(r.use());assert.equal(r.use(),false);
  assert.equal(b.stun,0);assert.ok(c.stun>0);
  a.charge=100;
  assert.ok(r.boost(a));assert.equal(r.boost(a),false);assert.equal(a.charge,50);
  for(const item of ['comet','tow','flux']){
    a.item=item;
    assert.ok(r.use());assert.equal(r.use(),false);
  }
  assert.ok(a.boost>0&&a.tow>0&&a.magnet>0);
});

test('spending boost during a Comet preserves the longer remaining duration',()=>{
  const r=new Race(courses[0],pilots);
  const a=r.me;
  a.item='comet';
  assert.ok(r.use());
  const duration=a.boost;
  assert.ok(r.boost(a));
  assert.equal(a.boost,duration);
  assert.equal(a.charge,0);
  a.boost=.2;a.cooldown=0;a.charge=50;
  assert.ok(r.boost(a));
  assert.equal(a.boost,1.18);
});

test('thin nonplanar panels share the same triangles and opposite normals',()=>{
  const panel=new Panels();
  panel.sheet([0xff0000,0x00ff00,0x0000ff,0xffffff],[0,0,0],[0,1,1],[1,1,0],[1,0,0]);
  const g=panel.geometry();
  const {position,color,normal}=g.attributes;
  for(let i=0;i<6;i+=3){
    for(let j=0;j<3;j++){
      const front=g.index.getX(i+j),back=g.index.getX(i+6+(3-j)%3);
      for(const axis of ['getX','getY','getZ']){
        assert.equal(position[axis](front),position[axis](back));
        assert.equal(color[axis](front),color[axis](back));
        assert.ok(Math.abs(normal[axis](front)+normal[axis](back))<1e-6);
      }
    }
  }
});

function nearbyPair(lapsApart,gap){
  const race=new Race(courses[0],pilots,{level:2,laps:4,assist:false});
  const a=race.me,b=race.racers[0];
  race.racers=[a,b];race.ladder=race.racers.slice();
  race.time=4;
  for(const [racer,lap,offset] of [[a,1,0],[b,1+lapsApart,gap]]){
    Object.assign(racer,{lap,s:lap*race.course.length+100+offset,x:0,speed:50,charge:0});
  }
  return {race,a,b};
}

test('contact follows physical distance even when race order is a lap or two apart',()=>{
  for(const offset of [-1,1,2]){
    const {race,a,b}=nearbyPair(offset,3);
    a.speed=75;
    race.tick(cruise);
    assert.ok(a.impact>0&&b.impact>0);
    assert.ok(a.speed<72&&b.speed>51,'the physically trailing racer nudges the one ahead');
    assert.equal(race.ladder[0],offset>0?b:a);
    assert.equal(a.lap,1);assert.equal(b.lap,1+offset);
  }
  const {race,a,b}=nearbyPair(-1,8);
  race.tick(cruise);
  assert.equal(a.impact+b.impact,0);
});

test('traffic, drafting and items use signed road distance across laps',()=>{
  for(const offset of [-1,0,1,2]){
    const {race,a,b}=nearbyPair(offset,15);
    a.tow=1;a.speed=a.top+14;
    const speed=a.speed;
    race.update(a,cruise,step);
    assert.ok(a.draft>0&&a.speed>speed,'draft and Tractor pull toward a racer ahead');
    a.item='pulse';race.use();
    assert.ok(b.stun>0,'Ripple reaches adjacent traffic');

    const behind=nearbyPair(offset,-15);
    behind.a.tow=1;behind.a.speed=speed;
    behind.race.update(behind.a,cruise,step);
    assert.ok(!behind.a.draft&&behind.a.speed<speed,'no towing or drafting backwards');
    const close=nearbyPair(offset,2);
    close.b.x=3;
    const avoidRight=close.race.think(close.a,step).steer;
    close.b.x=-3;
    assert.ok(avoidRight<close.race.think(close.a,step).steer,'AI steers away from nearby rivals');
  }
  const {race,a,b}=nearbyPair(1,55);
  a.item='pulse';race.use();
  assert.equal(b.stun,0);
});

test('Pure and Duel give neither side item boxes, and the duel ace is stable',()=>{
  for(const c of routes){
    for(const format of ['pure','duel']){
      const r=new Race(c,pilots,{format,laps:2});
      assert.equal(r.racers.length,format==='duel'?2:8);
      assert.equal(r.layout.some(g=>g.type==='box'),false);
      assert.ok(r.layout.some(g=>g.type==='spark')&&r.layout.some(g=>g.type==='pad'));
      for(const a of r.racers)assert.equal(r.use(a),false);
      if(format==='duel'){
        const rival=r.racers.find(a=>a!==r.me);
        assert.equal(rival.s,r.me.s);
        assert.notEqual(rival.x,r.me.x);
        assert.equal(rival.id,new Race(c,pilots,{format,seed:981}).racers[0].id);
        assert.notEqual(rival.id,new Race(c,pilots,{format,pilot:rival.id}).racers[0].id);
      }
    }
  }
});

test('the item is held until used, or fired once after an opted-in delay',()=>{
  for(const autoUse of [false,true]){
    const log=[];
    const r=new Race(courses[0],pilots,{autoUse,callback:(key,v)=>log.push([key,v])});
    const a=r.me,boxes=r.layout.filter(g=>g.type==='box');
    const take=g=>{a.s=g.s;a.x=g.x;r.tick(cruise)};
    r.getItem=()=> 'comet';
    take(boxes[0]);
    assert.equal(a.lastPickup.key,'comet');
    assert.equal(a.lastPickup.g,boxes[0]);
    take(boxes[3]);
    assert.equal(a.pickups,1);
    assert.equal(log.filter(e=>e[0]==='held').length,1);
    for(let i=0;i<92;i++)r.tick(cruise);
    assert.equal(a.item,'comet');
    for(let i=0;i<18;i++)r.tick(cruise);
    assert.equal(a.item,autoUse?null:'comet');
    if(!autoUse)assert.ok(r.use());
    assert.equal(a.lastUse.key,'comet');
    assert.ok(a.boost>1.8);
    assert.equal(r.use(),false);
    assert.equal(log.filter(e=>e[0]==='use').length,1);
  }
});

test('every item has a sound of its own, and so has losing a place',()=>{
  const log=[],r=new Race(courses[0],pilots,{callback:key=>log.push(key)}),me=r.me;
  for(const [item,sound] of [['comet','comet'],['veil','shield'],['pulse','pulse'],['tow','slip'],['flux','refill']]){
    log.length=0;me.item=item;
    assert.ok(r.use());
    assert.deepEqual(log,[sound,'use'],item);
  }
  while(r.time<4)r.tick(cruise);
  // Everybody else falls back, one of them comes through, and they swap places a few more times.
  const rivals=r.racers.filter(a=>a!==me),[rival]=rivals;
  const order=ahead=>{rivals.forEach((a,i)=>{a.s=me.s-60-20*i});rival.s=me.s+(ahead?30:-30);r.tick(cruise)};
  for(let i=0;i<60;i++)order(false);
  log.length=0;
  order(true);
  assert.deepEqual([me.rank,log.filter(key=>key==='passed').length],[2,1]);
  for(let i=0;i<10;i++)order(i%2===0);
  assert.equal(log.filter(key=>key==='passed').length,1,'side by side it is told once');
  for(let i=0;i<200;i++)order(false);
  order(true);
  assert.equal(log.filter(key=>key==='passed').length,2);
});

test('post-finish autopilot keeps moving through bends without changing the result',()=>{
  for(const c of routes){
    const r=new Race(c,pilots,{laps:1});
    const a=r.me;
    a.s=c.length-.1;a.speed=96;
    r.tick(cruise);
    assert.ok(r.done);
    const frozen=()=>[r.time,...r.ladder.map(b=>[b.id,b.rank,b.finish,b.gap,b.times.slice(),b.charge,b.boosts,b.crashes,b.pickups])];
    const line=frozen(),start=a.s;
    for(let i=0;i<480;i++){
      r.cruise(.125);
      assert.ok(Math.abs(a.x)<c.at(a.s).width/2-1);
    }
    assert.ok(a.s>start+2000);
    assert.deepEqual(frozen(),line);
  }
});

test('Celje crests above the school, dips, climbs again and drops into town',()=>{
  const c=courses.find(t=>t.id==='celje');
  const y=t=>c.point(t).p.y;
  assert.ok(y(.204)>y(.12)+60);
  assert.ok(y(.25)<y(.204)-17);
  assert.ok(y(.274)>y(.25)+9);
  assert.ok(y(.274)>y(.37)+65);
  const r=new Race(c,pilots,{format:'tour',solo:true});
  for(let i=0;i<720;i++)r.flyby(r.me,.125);
  assert.ok(r.me.s>c.length&&r.me.finish===null&&!r.done);
  assert.deepEqual(r.layout,[]);
});

test('install identity and versioned offline inventory match this folder',()=>{
  const m=JSON.parse(readFileSync(new URL('manifest.webmanifest',root),'utf8'));
  assert.equal(m.scope,'./');
  assert.equal(m.id,'./');
  assert.equal(m.orientation,'any');
  const state=generate(undefined,true);
  assert.equal(state.changed,false);
  assert.equal(state.music,26+[reels.poster,...reels.reels].length+new Set([...recordedFiles,...filesOf(story)]).size+placeFiles.length,'26 pieces of music, the reels of the story, the sounds of a race and of the story, and what stands beside the road');
});
