// Scenery that can be heard: every place sounds from where the scenery really stands or moves, on its side of the
// road, silent from afar, and never more of it at once than a phone can carry.
import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,InstancedMesh,Matrix4,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs'
import {createAudio} from '../vector-tide/audio.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {createNearby,placeFiles,places} from '../vector-tide/nearby.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {origins,rate,served,studio} from './vector-studio.mjs'

const settle=async()=>{for(let i=0;i<20;i++)await new Promise(setImmediate)}
const files=place=>[place.file].flat()
// Where a place sounds from at this moment, heard from here.
const from=(place,t,eye={x:0,y:0,z:0})=>{const at=[0,0,0];place.where(at,t,eye);return new Vector3(...at)}
// Somebody who looks at -z, with x at their right hand.
const eye=(x,y,z)=>({x,y,z,rx:1,rz:0})
// A studio in which a sound can be told by what is in it, because a loop is a copy without a name.
function named(more={}){
  const names=[],ctx=Object.assign(studio(),more)
  ctx.decodeAudioData=(name,done)=>{
    if(!names.includes(name))names.push(name)
    const buffer=ctx.createBuffer(1,3*rate,rate)
    buffer.getChannelData(0).fill((names.indexOf(name)+1)/100)
    done(buffer)
  }
  ctx.file=source=>source.name??=names[Math.round(100*source.buffer.getChannelData(0)[rate])-1]
  return ctx
}

test('every sound of the scenery is there, says what is in it and is light to load',()=>origins(new URL('../vector-tide/nearby/',import.meta.url),placeFiles,500e3))

test('what swims, flies and trains sounds from where it is',()=>{
  const course=buildCourse(tracks.find(d=>d.id==='brisbane')),land=new Group(),camera=new PerspectiveCamera()
  const update=cities({course,group:land,camera,random:rand(course.seed)})
  const place=file=>places.brisbane.filter(p=>files(p).includes(file))
  const [early,late]=place('ferry'),[steamer]=place('steamer'),[ducks]=place('duck-1'),[birds]=place('lorikeets'),[weights]=place('weights-1')
  const spot=new Vector3(),matrix=new Matrix4()
  const mascot=land.getObjectByName('Good Lap curling Mini-Me'),boat=land.getObjectByName('River Bell')
  // The things the scenery moves along these ways, whatever they are called.
  const along=new Map([[early,null],[late,null]]),flat=v=>Math.hypot(v.x,v.z)
  for(const t of [0,7.3,31.9,64.2]){
    update(t,1/60,camera);land.updateMatrixWorld(true)
    assert.ok(flat(boat.getWorldPosition(spot).sub(from(steamer,t)))<3,'River Bell at '+t)
    for(const place of along.keys()){
      const here=new Set()
      land.traverse(o=>{if(!o.isInstancedMesh&&flat(o.getWorldPosition(spot).sub(from(place,t)))<1)here.add(o)})
      const seen=along.get(place)
      along.set(place,seen?new Set([...seen].filter(o=>here.has(o))):here)
    }
    for(const [place,name,reach] of [[ducks,'Beach patrol',6],[birds,'Sunset flight',9]]){
      let near=Infinity
      land.getObjectByName(name).traverse(o=>{
        if(!(o instanceof InstancedMesh))return
        for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);near=Math.min(near,spot.setFromMatrixPosition(matrix).applyMatrix4(o.matrixWorld).distanceTo(from(place,t)))}
      })
      assert.ok(near<reach,`${name}: ${near.toFixed(1)} m away at ${t}`)
    }
  }
  for(const [,seen] of along)assert.ok(seen.size,'no ferry goes there')
  // A dumbbell is down whenever the number of the beat changes: an elbow is stretched as far as it goes.
  assert.ok(mascot.getWorldPosition(spot).distanceTo(from(weights,0))<12)
  const elbows=mascot.children.filter(o=>o.name==='Mini-Me curl elbow and dumbbell')
  const down=t=>{update(t,1/60,camera);return Math.max(...elbows.map(e=>e.rotation.x))}
  for(let k=1;k<5;k++){
    const t=k*Math.PI/2.25
    assert.equal(Math.floor(weights.beat(t+.01))-Math.floor(weights.beat(t-.01)),1)
    assert.ok(down(t)>down(t-.2)&&down(t)>down(t+.2),'the arm is not down at '+t)
  }
})

test('it is there when it is close, gone when it is far, and on its side of the road',async t=>{
  served(t)
  const ctx=named(),nearby=createNearby(()=>.5),out=ctx.createGain()
  const garden=places.brisbane.find(p=>p.file==='garden'),at=(...where)=>{ctx.currentTime+=.05;nearby.hear(ctx,out,'brisbane',eye(...where),0)}
  // Beside a beer garden on the bank: it reaches along the river from x 21 to 209.
  at(115,8,-215);await settle();at(115,8,-215)
  const mine=()=>ctx.sources.filter(s=>ctx.file(s)==='garden'&&s.stopped===null)
  assert.equal(mine().length,1);const [source]=mine(),[low]=source.to,[volume]=low.to,[pan]=volume.to
  assert.ok(source.loop&&source.offset>0)
  assert.ok(Math.abs(volume.gain.value-garden.level)<.01,'full level close by')
  assert.ok(Math.abs(pan.pan.value)<.05,'straight ahead')
  const near=low.frequency.value
  at(115,8,-180);assert.ok(volume.gain.value<garden.level*.8);assert.ok(low.frequency.value<near)
  // At the end of it, with all of it at the left hand or the right one.
  at(250,8,-241);assert.ok(pan.pan.value<-.8);at(0,8,-241)
  const [west,east]=mine().map(s=>s.to[0].to[0].to[0].pan.value).sort((a,b)=>a-b)
  assert.ok(west<-.8&&east>.8,'one garden on each bank')
  for(let i=0;i<20;i++)at(115,8,-100)
  assert.equal(mine().length,0,'out of reach nothing runs on')
  assert.ok(source.stopped>0)
})

test('a lap brings every sound of the scenery, only a few at a time, and long stretches of peace',async t=>{
  const asked=served(t),ctx=named(),nearby=createNearby(),out=ctx.createGain()
  const course=buildCourse(tracks.find(d=>d.id==='brisbane')),heard=new Set(),step=.05,speed=88
  let most=0,still=0,now=0
  const lap=async motion=>{
    for(let s=0;s<course.length;s+=speed*step){
      const {p,right}=course.at(s,0,5)
      ctx.currentTime+=step;now+=step
      nearby.hear(ctx,out,'brisbane',{x:p.x,y:p.y,z:p.z,rx:right.x,rz:right.z},motion?now:0)
      if(now<.3)await settle()
      // A hit is over after its file, a loop when it is told to stop.
      let running=0
      for(const source of ctx.sources){
        source.since??=ctx.currentTime
        if(source.over)continue
        heard.add(ctx.file(source))
        if(source.stopped!==null?source.stopped>ctx.currentTime:source.loop||ctx.currentTime-source.since<3)running++
        else{source.over=true;source.onended()}
      }
      most=Math.max(most,running);if(!running)still+=step
    }
  }
  await lap(true)
  assert.deepEqual([...new Set(asked)].sort(),[...placeFiles].sort());assert.equal(asked.length,placeFiles.length,'each file is asked for once')
  // Where the ferry happens to be is luck. In one lap of four or so it is close enough to greet you.
  for(let i=0;i<12&&heard.size<placeFiles.length;i++)await lap(true)
  assert.deepEqual([...heard].sort(),[...placeFiles].sort())
  assert.ok(most<=9,most+' at once')
  assert.ok(still>5,still.toFixed(1)+' seconds of peace')
  // With motion off the weights and the ducks stand still, and make no sound.
  const count=()=>ctx.sources.filter(source=>/^(weights|duck)/.test(ctx.file(source))).length
  now=0;ctx.currentTime+=5;nearby.hear(ctx,out,'brisbane',eye(0,900,0),0)
  const until=count();await lap(false);assert.equal(count(),until)
})

test('other circuits load nothing, and a missing file is a silent place',async t=>{
  const asked=served(t,true),ctx=studio(),nearby=createNearby(),out=ctx.createGain()
  for(const {id} of tracks)if(!places[id]){ctx.currentTime+=.1;nearby.hear(ctx,out,id,eye(0,5,0),1)}
  assert.deepEqual(asked,[]);assert.equal(ctx.nodes.length,1)
  for(let i=0;i<40;i++){ctx.currentTime+=.05;nearby.hear(ctx,out,'brisbane',eye(115,8,-215-i),i/20);await settle()}
  assert.equal(asked.length,placeFiles.length);assert.equal(ctx.sources.length,0)
})

test('pause, mute, a call and the end of the ride silence it, and the next picture brings it back',async t=>{
  served(t)
  const ctx=named({state:'running',destination:{},resume:async()=>{}})
  globalThis.AudioContext=function(){return ctx};t.after(()=>{delete globalThis.AudioContext})
  const audio=createAudio(undefined,undefined,undefined,createNearby())
  const garden=()=>ctx.sources.filter(s=>s.buffer&&ctx.file(s)==='garden'),running=()=>garden().filter(s=>s.stopped===null).length
  const look=()=>{ctx.currentTime+=.05;audio.scene('brisbane',eye(115,8,-215),1)}
  audio.volumes(0,.7);look();assert.equal(garden().length,0,'not before the first tap')
  audio.unlock();look();await settle();look();assert.equal(running(),1)
  // The way to the speakers, as far as it is open at this moment: the scenery fades by itself when no picture follows.
  const level=({value,moves})=>moves.filter(([,when])=>when<=ctx.currentTime).at(-1)?.[0]??value
  const open=node=>node===ctx.destination||(!node.gain||level(node.gain)>0)&&(node.to??[]).some(open)
  assert.ok(open(garden()[0]))
  audio.pause(true);look();assert.ok(!open(garden()[0]))
  audio.pause(false);look();look();assert.equal(running(),1);assert.ok(open(garden().at(-1)))
  audio.stopEngine();assert.equal(running(),0);look();assert.equal(running(),1)
  const played=garden().length;audio.volumes(0,0);for(let i=0;i<5;i++)look();assert.equal(garden().length,played)
  audio.dispose();assert.equal(running(),0);look();assert.equal(garden().length,played)
})
