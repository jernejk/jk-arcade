// The start line: the gate, the stands with their fans, what the boards say, and
// the sparks.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from '../vector-tide/three.mjs'
import {buildCourse,reverseCourse,tracks} from '../vector-tide/tracks.mjs'
import {Race} from '../vector-tide/race.mjs'
import {pilots} from '../vector-tide/ships.mjs'
import {announce,aim,gate,pace,startLine,volley} from '../vector-tide/start-line.mjs'
import {venues,venueOf} from '../vector-tide/stands.mjs'
import {bodyOf,fanHats,fanKinds} from '../vector-tide/fans.mjs'
import {dispose} from '../vector-tide/world.mjs'
import {thin} from '../vector-tide/tune.mjs'
import {roadClearance} from './vector-clearance.mjs'
import {compiled,shaky,sound,backwards} from './vector-glsl.mjs'

const courses=tracks.map(buildCourse),byId=id=>courses.find(c=>c.id===id)
function build(course){
  const scene=new T.Scene(),group=new T.Group(),line=startLine(scene,group,course)
  scene.add(group);scene.updateMatrixWorld(true)
  return {scene,group,line,node:scene.getObjectByName('Start line')}
}
const grid=course=>new Race(course,pilots,{laps:3})

test('every circuit has a venue of its own, and nothing of it stands in the road',()=>{
  assert.deepEqual(Object.keys(venues).sort(),tracks.map(t=>t.id).sort())
  for(const course of courses){
    const {group,line,node}=build(course),clear=roadClearance(course),stands=group.children.filter(o=>o.name==='Grandstand')
    assert.equal(stands.length,venueOf(course).stands.length,course.name)
    // The boards hang on the gate, just above the highest camera.
    assert.ok(!stands.length||clear(group)>0,course.name);roadClearance(course,{top:8.45})(node)
    assert.equal(!!line.crowd,stands.length>0)
    if(!line.crowd)continue
    // The seats: finite, and nobody sits on the lap of the next.
    const {instanceMatrix,geometry}=line.crowd.mesh,spots=[]
    assert.ok(instanceMatrix.array.every(Number.isFinite)&&geometry.attributes.who.array.every(Number.isFinite),course.name)
    for(let i=0;i<instanceMatrix.count;i++)spots.push([12,13,14].map(k=>instanceMatrix.array[i*16+k]))
    assert.ok(spots.length>60&&spots.length<620,`${course.name}: ${spots.length} fans`)
    spots.sort((a,b)=>a[0]-b[0])
    for(let i=0;i<spots.length;i++)for(let j=i+1;j<spots.length&&spots[j][0]-spots[i][0]<1;j++)
      assert.ok(Math.hypot(...spots[i].map((v,k)=>v-spots[j][k]))>1,course.name)
  }
})

test('the gate leaves room for ship and camera, whichever way the race goes',()=>{
  for(const course of courses)for(const way of [course,reverseCourse(course)]){
    const posts=new T.Group();gate(posts,way);posts.updateMatrixWorld(true)
    // The painted grid lies on the road, the columns reach down beside it.
    roadClearance(way,{margin:.9,top:8.45,floor:.3})(posts)
    // Forwards or in reverse, the stands are the same buildings.
    if(way.base){
      const [a,b]=[course,way].map(c=>build(c).group.children.map(o=>o.children[0].geometry.attributes.position.array))
      assert.deepEqual(a,b,course.name)
    }
  }
})

test('the boards count the race down from its start to its end',()=>{
  const course=byId('celje'),race=grid(course),say=(view='race')=>announce(course,view,race)
  assert.equal(announce(course,'home',null).ahead.text,'VECTOR / TIDE');assert.equal(announce(course,'home',null,1).behind.text,'THREE STARS')
  assert.equal(say('grid').ahead.text,'GET READY');assert.equal(say().ahead.text,'GO!');assert.equal(say().mode,'go')
  race.time=9;assert.equal(say().ahead.text,'LAP 2');assert.equal(say().mode,'race')
  race.me.lap=1;assert.equal(say().ahead.text,'FINAL LAP')
  race.me.lap=2;assert.equal(say().ahead.text,'FINISH');assert.equal(say().mode,'last')
  race.done=true;race.me.rank=3;assert.equal(say().behind.text,'3RD');assert.equal(say().mode,'home')
  race.solo=true;assert.equal(say().behind.text,'FINISH')
  const single=new Race(course,pilots,{laps:1});single.time=9;assert.equal(announce(course,'race',single).ahead.text,'FINISH')
  assert.equal(announce(course,'tour',new Race(course,pilots,{solo:true,format:'tour'})).mode,'calm')
})

test('lamps, fans and sparks follow the race, and hold still with Reduce Motion',()=>{
  const course=byId('tokyo'),{line}=build(course),race=grid(course),{uniforms}=line.screen.material,{since}=line.sparks.material.uniforms
  let clock=40
  const at=(dt,view,motion=true)=>line.update(clock+=dt,motion,view,race)
  const lit=[];at(0,'grid');for(let i=0;i<32;i++){at(.1,'grid');lit.push(uniforms.armed.value)}
  assert.deepEqual([...new Set(lit)],[0,1,2,3,4,5],'one lamp after the other');assert.equal(line.sparks.visible,false)
  race.time=.4;at(.1,'race');assert.deepEqual([uniforms.go.value,uniforms.rush.value,uniforms.armed.value],[1,1,0])
  assert.ok(line.sparks.visible&&Math.abs(since.value.x-.4)<1e-9&&since.value.y<0,'fountains, no shells')
  race.time=6;at(5.6,'race');assert.equal(line.sparks.visible,false);assert.equal(uniforms.go.value,0)
  Object.assign(race.me,{lap:2,s:3*course.length-200,speed:80});at(30,'race');assert.equal(line.sparks.visible,false)
  while(race.me.s<3*course.length-60)race.tick(null,1/120)
  at(.2,'race');assert.ok(line.sparks.visible,'the last metres are lit too')
  race.done=true;race.victoryTime=1;at(.3,'finish')
  assert.ok(since.value.y===1&&uniforms.chequer.value===1);assert.ok(line.sparks.material.uniforms.burst.value.every(v=>v.length()>1))
  race.victoryTime=9;at(8,'results');assert.equal(line.sparks.visible,false,'and then it is quiet again')
  // The same places with Reduce Motion: every state is there, nothing moves.
  const still=grid(course),show=(view,time)=>{still.time=time;line.update(clock+=.7,false,view,still);return [uniforms.time.value,uniforms.armed.value,line.sparks.visible,line.crowd.mesh.material&&uniforms.sweep.value]}
  assert.deepEqual(show('grid',0),[0,5,false,-1]);assert.deepEqual(show('race',.5),[0,0,false,-1])
  still.done=true;still.victoryTime=.5;assert.deepEqual(show('finish',90),[0,0,false,-1]);assert.equal(uniforms.chequer.value,1)
})

test('nothing on the ribbons of the stands blinks more than three times a second',()=>{
  const {fragmentShader}=build(byId('celje')).line.screen.material
  for(const [name,[speed,times]] of Object.entries(pace)){
    assert.ok(speed*times<3,`${name}: ${speed*times} times a second`)
    assert.ok(fragmentShader.includes(`time*${speed.toFixed(1)})*${times.toFixed(2)}`),'the shader runs at the pace that is tested here: '+name)
  }
})

test('the last metres burn once, and whoever looks in later sees the same moment of the show',()=>{
  const course=byId('tokyo'),home=3*course.length
  // A race close to its end, and a line that watches it frame by frame.
  function ride(speed,from){
    const race=new Race(course,pilots,{laps:3,solo:true});race.time=90
    Object.assign(race.me,{lap:2,speed,s:home-from})
    return race
  }
  // Slow and getting faster, flat out, and on the brakes. The pilot steers by itself.
  for(const [speed,input] of [[24,null],[95,null],[95,{steer:0,gas:0,brake:1,drift:false}]]){
    const race=ride(speed,120),{line}=build(course),{since,burst}=line.sparks.material.uniforms,dt=1/60
    let clock=50,lit=0,was=false,seen=null,passed=null
    const watch=view=>{line.update(clock+=dt,true,view,race);if(line.sparks.visible&&!was)lit++;was=line.sparks.visible}
    while(home-race.me.s>30){
      const {s}=race.me,{time}=race
      race.tick(input&&race.me.speed>30?input:null,dt);watch('race')
      if(race.me.s>=home-75)passed??=time+dt*(home-75-s)/(race.me.s-s)
    }
    assert.equal(lit,1,'they burn before the line')
    assert.ok(Math.abs(race.homeward-passed)<1e-9,'from the moment when 75 metres are left')
    assert.ok(since.value.x===-1||Math.abs(since.value.x-(race.time-passed))<1e-9)
    const late=build(course).line;late.update(700,true,'race',race)
    assert.equal(late.sparks.material.uniforms.since.value.x,since.value.x,'the same age for whoever comes later')
    // A pause: the clock of the picture runs on, the race and its fountains wait.
    const {x}=since.value;for(let i=0;i<30;i++)watch('race')
    assert.equal(since.value.x,x)
    for(let i=0;i<600&&!race.done;i++){race.tick(null,dt);watch('race')}
    assert.ok(race.done)
    assert.deepEqual(Object.keys(race.arrival),['s','speed']);assert.ok(race.arrival.s>=home&&race.arrival.s<home+3)
    for(let t=0;t<6;t+=dt){race.cruise(dt);watch('finish');if(t>2&&!seen)seen=burst.value.map(v=>v.toArray())}
    assert.equal(lit,1,`at ${speed} m/s they burn once and go out before the shells`)
    assert.deepEqual(seen,aim(course,race.arrival).map(v=>v.toArray()),'the shells open where the ship came home')
    // Seconds later the ship is a long way down the road. The shells still are where they were.
    const after=build(course).line;after.update(900,true,'finish',race)
    assert.deepEqual(after.sparks.material.uniforms.burst.value.map(v=>v.toArray()),seen)
    assert.equal(after.sparks.material.uniforms.since.value.y,since.value.y)
  }
  // The next race starts with fountains of its own.
  const {line}=build(course),first=ride(90,76),second=ride(90,76)
  for(const race of [first,second])for(let i=0;i<9;i++)race.tick(null,1/60)
  line.update(5,true,'race',first);assert.ok(line.sparks.visible)
  first.time+=4;line.update(9,true,'race',first);assert.equal(line.sparks.visible,false)
  line.update(10,true,'race',second);assert.ok(line.sparks.visible)
})

test('shells burst slowly enough for every eye, high above the road ahead of the camera',()=>{
  for(const [start] of volley)assert.ok(volley.filter(([s])=>s>=start&&s<start+1).length<=3,'three a second at most')
  for(const course of courses)for(const way of [course,reverseCourse(course)])for(const speed of [40,105]){
    // Let the race itself fly the ship home.
    const race=new Race(way,pilots,{laps:3,solo:true}),{me}=race
    Object.assign(me,{s:3*way.length,speed});race.done=true;race.victoryTime=0
    const spots=aim(way,me);assert.equal(spots.length,volley.length)
    spots.forEach((p,i)=>{
      while(race.victoryTime<volley[i][0]+.35)race.cruise(1/60)
      const here=way.at(me.s).p,away=Math.hypot(p.x-here.x,p.z-here.z)
      assert.ok(Math.abs(away-volley[i][3])<75,`${way.name}: ${away} m away, not ${volley[i][3]}`);assert.ok(p.y-here.y>10,`${way.name}: ${p.y-here.y} m up`)
    })
  }
})

test('every kind of fan can be dressed, thins out evenly, and is freed with the circuit',()=>{
  for(const kind of fanKinds)for(const held of ['none','flag','stick','lantern']){
    const {attributes:{position,limb,color},index}=bodyOf(kind,held,{hat:'cap'})
    assert.ok(position.array.every(Number.isFinite)&&color.array.every(Number.isFinite)&&limb.count===position.count)
    assert.ok(index.count/3<260,`${kind} with ${held}: ${index.count/3} triangles`)
  }
  for(const hat of fanHats)assert.ok(bodyOf('people','none',{hat}).index.count>300)
  const {scene,line}=build(byId('moon')),{mesh}=line.crowd,all=mesh.instanceMatrix.count
  line.update(1,true,'home',null);assert.equal(mesh.count,all)
  try{thin('saver');line.update(1,true,'home',null);assert.ok(mesh.count<all*.7&&mesh.count>all*.2)}finally{thin('auto')}
  assert.ok(!mesh.castShadow&&mesh.customDepthMaterial,'a stand full of shadows is no shadow at all')
  const freed=new Set(),note=o=>o.addEventListener('dispose',()=>freed.add(o)),{words}=line.screen.material
  note(words);note(mesh.geometry);note(line.sparks.geometry);dispose(scene)
  assert.equal(freed.size,3,'the picture on the boards goes too')
})

test('the shaders of the start line are sound',()=>{
  const {line}=build(byId('moon')),{vertexShader,fragmentShader}=compiled(line.crowd.mesh.material,'lambert')
  for(const text of [line.screen.material.vertexShader,line.screen.material.fragmentShader,line.sparks.material.vertexShader,line.sparks.material.fragmentShader,vertexShader,fragmentShader]){
    sound(text,'start line')
    for(const row of text.split('\n')){assert.deepEqual(backwards(row),[]);assert.deepEqual(shaky(row),[])}
  }
  assert.ok(vertexShader.includes('fan();')&&vertexShader.includes('vec3 transformed=fanSpot;')&&vertexShader.includes('vec3 objectNormal=fanFace;')&&fragmentShader.includes('fanGlow,vBare)'),'every part found its place')
  for(const {material} of [line.screen,line.sparks])for(const text of [material.vertexShader,material.fragmentShader])
    for(const [,names] of text.matchAll(/uniform\s+\w+\s+([^;]+);/g))for(const name of names.split(','))assert.ok(name.replace(/\[.*/,'') in material.uniforms,name+' is never handed over')
})
