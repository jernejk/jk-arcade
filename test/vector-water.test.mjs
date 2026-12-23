import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vector-tide/three.mjs';
import {displayClock,reflectScenery,resolution} from '../vector-tide/power.mjs';
import {tracks,buildCourse,reverseCourse} from '../vector-tide/tracks.mjs';
import {guideRoute,place,tourHash,waterways} from '../vector-tide/tour-guide.mjs';
import {facetLimit,silhouettes} from '../vector-tide/mirror.mjs';
import {water} from '../vector-tide/water.mjs';

test('Saver separates display pacing from simulation time and caps the pixel budget',()=>{
 for(const hz of [60,90,120,144]){
  const tick=displayClock();
  let drawn=0,elapsed=0;
  for(let i=0;i<hz;i++){
   const dt=tick(1000*i/hz,1/hz,true);
   if(dt>=0){drawn++;elapsed+=dt}
  }
  assert.equal(drawn,30);
  assert.ok(elapsed>.96&&elapsed<=1.001);
  assert.ok(tick(8000,.1,true)>=.1);
  assert.equal(tick(8004,.004,true),-1);
  assert.equal(tick(8008,.004,false),.004);
  assert.equal(tick(8012,.004,true),.004);
 }
 for(const [w,h] of [[382,580],[951,585],[669,867],[1920,1080]]){
  const scale=resolution(w,h,3,'saver',1);
  assert.ok(scale<=1&&w*h*scale**2<=594000);
 }
});

test('Saver holds a steady cadence through fractional refresh rates, timestamp jitter and missed frames',()=>{
 for(const refresh of [59.94,60,60.06,89.91,90.09,119.88,120.12]){
  for(const jitter of [false,true]){
   const tick=displayClock(),stride=Math.round(refresh/30);
   let previous=0,last=0;
   for(let i=0;i<3600;i++){
    const sample=i*1000/refresh+(jitter?.85*Math.sin(i*.272)+.23*Math.cos(i*1.9):0);
    const now=Math.round(sample*10)/10;
    const dt=tick(now,(now-previous)/1000,true);
    assert.equal(dt>=0,i%stride===0,`${refresh} Hz, callback ${i}`);
    if(dt>=0){
     assert.ok(Math.abs(dt-(now-last)/1000)<1e-8);
     last=now;
    }
    previous=now;
   }
  }
 }
 const tick=displayClock();
 // An actual late callback draws once. The next tick mustn't immediately
 // present a second racing frame to make up for the dropped one.
 assert.equal(tick(0,0,true),0);
 assert.equal(tick(50,.05,true),.05);
 assert.equal(tick(66.7,.0167,true),-1);
 assert.ok(tick(83.3,.0166,true)>0);
});

test('Saver stays in phase across a late WebKit timestamp and its recovery',()=>{
 // Consecutive callback intervals from a 60 Hz Apple GPU run. A late
 // callback used to widen its own early-draw window and trigger a short
 // frame, followed by alternating one- and three-callback gaps.
 const gaps=[16,19,23,16,17,17,17,16,17,17,16,17,16,17,16,18,16,17,17,17,16,16,17,
  17,17,17,16,17,16,17,17,16,17,17,15,18,17,16,17,17,16,17,17,16,17,17,16];
 const tick=displayClock();
 let now=0;
 tick(0,0,true);
 for(const [i,ms] of gaps.entries()){
  now+=ms;
  assert.equal(tick(now,ms/1000,true)>=0,i%2===1,'callback '+(i+1));
 }
});

test('Saver retains the fractional remainder on uneven display divisors',()=>{
 for(const hz of [40,48,50,75,100,144,165]){
  const tick=displayClock();
  let frames=0,last=0;
  for(let i=0;i<10*hz;i++){
   if(tick(1000*i/hz,1/hz,true)<0)continue;
   if(i)assert.ok([Math.floor(hz/30),Math.ceil(hz/30)].includes(i-last));
   frames++;last=i;
  }
  assert.equal(frames,300);
 }
});

test('race reflections are opt-in and adaptive views shed them under load',()=>{
 const landmark={kind:'landmark'};
 for(const mode of ['low','saver']){
  for(const view of ['atlas','tour','race','photo'])assert.equal(reflectScenery(mode,1,view,landmark),false);
 }
 assert.equal(reflectScenery('auto',1,'tour',landmark),true);
 assert.equal(reflectScenery('auto',1,'tour',{kind:'wing'}),false);
 assert.equal(reflectScenery('auto',.75,'tour',landmark),false);
 assert.equal(reflectScenery('auto',1,'race'),false);
 assert.equal(reflectScenery('high',1,'race'),true);
});

test('river discovery and stop URLs work on both directions of every route',()=>{
 assert.equal(waterways.length,23);
 // No two buttons in the list may read the same.
 const names=waterways.map(({index,stop})=>place(tracks[index])+' · '+stop.title);
 assert.deepEqual(names.filter((name,i)=>names.indexOf(name)!==i),[]);
 const links=new Set();
 for(const [index,def] of tracks.entries()){
  const base=buildCourse(def);
  for(const c of [base,reverseCourse(base)]){
   const route=guideRoute(c);
   for(const s of route){
    const url=tourHash(c,s);
    assert.match(url,/^#tour-[a-z0-9-]+\/[a-z0-9-]+$/);
    assert.ok(!links.has(url),url);
    links.add(url);
   }
   for(const entry of waterways.filter(w=>w.index===index)){
    const s=route.find(x=>x.title===entry.stop.title);
    assert.ok(s?.hint&&s.eye.every(Number.isFinite)&&s.end.every(Number.isFinite));
   }
  }
 }
 assert.ok(links.has('#tour-maribor-reverse/drava-regatta'));
 assert.ok(links.has('#tour-tokyo/carp-in-the-wind'));
});

test('the skyline stays within the facet limit even with tied ranks',()=>{
 const group=new T.Group(),geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([0,2,0,0,40,0,40,2,0],3));
 geo.setAttribute('color',new T.Float32BufferAttribute([1,1.106,-.2,0,1,0,0,0,1],3));
 geo.setIndex(new T.BufferAttribute(Uint16Array.from({length:facetLimit*3},(_,i)=>i%3),1));
 group.add(new T.Mesh(geo,new T.MeshBasicMaterial()));
 const out=silhouettes(group,buildCourse(tracks[0]));
 assert.equal(out.attributes.position.count,facetLimit*3);
 assert.equal(out.attributes.color.count,facetLimit*3);
 assert.equal(out.attributes.color.normalized,true);
 assert.deepEqual([...out.attributes.color.array.slice(-9,-6)],[255,255,0]);
 assert.ok(out.attributes.position.array.every(Number.isFinite));
});

test('one tiny mirror per camera update, no extra draw for unchanged or low-power views',()=>{
 const group=new T.Group(),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,1,1100);
 const time={value:0},clear=new T.Color(0xff8844),original={},sky={uniforms:{time}};
 let count=0,target=original,alpha=.8,released=0;
 const renderer={
  getRenderTarget:()=>target,setRenderTarget:v=>{target=v},
  getClearAlpha:()=>alpha,getClearColor:c=>c.copy(clear),
  setClearColor:(color,a)=>{clear.set(color);alpha=a},
  render(){
   assert.deepEqual([target.width,target.height,target.samples],[256,160,0]);
   if(!count++)target.addEventListener('dispose',()=>released++);
  }
 };
 const lake=water(scene,group,buildCourse(tracks[0]),sky,renderer);
 const draw=(quality='auto',view='atlas')=>lake.update(camera,quality,1,view);
 draw('auto','race');assert.equal(count,0);
 draw();draw();time.value=.025;draw();assert.equal(count,1);
 camera.position.x+=20;draw();assert.equal(count,2);
 camera.aspect=2;camera.updateProjectionMatrix();draw();assert.equal(count,3);
 time.value=.15;draw();assert.equal(count,4);
 lake.invalidate();draw();assert.equal(count,5);
 assert.equal(target,original);assert.equal(alpha,.8);assert.equal(clear.getHex(),0xff8844);
 draw('saver');assert.equal(released,1);assert.equal(count,5);
 assert.equal(scene.getObjectByName('Waterline').material.uniforms.mirrorMap.value,null);
 lake.dispose();
});
