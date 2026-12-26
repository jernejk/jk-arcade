// Scenery that can be heard: every place sounds from where the scenery really stands or moves, on its side of the
// road, silent from afar, and never more of it at once than a phone can carry.
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import test from 'node:test'
import {Box3,Group,InstancedMesh,Matrix4,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs'
import {createAudio} from '../vector-tide/audio.mjs'
import {cities} from '../vector-tide/cities.mjs'
import {createDoomVisit} from '../vector-tide/doom-visit.mjs'
import {createNearby,placeFiles,places} from '../vector-tide/nearby.mjs'
import {buildCourse,rand,tracks} from '../vector-tide/tracks.mjs'
import {battleground} from '../vector-tide/war-ground.mjs'
import {raise} from '../vector-tide/war.mjs'
import {named,origins,served,studio} from './vector-studio.mjs'

const settle=async()=>{for(let i=0;i<20;i++)await new Promise(setImmediate)}
const files=place=>[place.file].flat()
const all=list=>[...new Set(list.flatMap(files))].sort()
const riverlight=all(places.brisbane)
// Where a place sounds from at this moment, heard from here.
const from=(place,t,eye={x:0,y:0,z:0})=>{const at=[0,0,0];place.where(at,t,eye);return new Vector3(...at)}
// Somebody who looks at -z, with x at their right hand.
const eye=(x,y,z)=>({x,y,z,rx:1,rz:0})

test('every sound of the scenery is there, says what is in it and is light to load',()=>{
  const folder=new URL('../vector-tide/nearby/',import.meta.url),size=list=>all(list).reduce((sum,name)=>sum+statSync(new URL(name+'.mp3',folder)).size,0)
  origins(folder,placeFiles,1850e3)
  assert.ok(size(places.brisbane)<500e3)
  // The story takes eight minutes and fetches them bit by bit.
  assert.ok(size(places.doom)<1400e3)
})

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
  assert.deepEqual([...asked].sort(),riverlight,'each file is asked for once')
  // Where the ferry happens to be is luck. In one lap of four or so it is close enough to greet you.
  for(let i=0;i<12&&heard.size<riverlight.length;i++)await lap(true)
  assert.deepEqual([...heard].sort(),riverlight)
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
  assert.equal(asked.length,riverlight.length);assert.equal(ctx.sources.length,0)
})

test('a file that the network lost is asked for again, one that nobody can read is not',async t=>{
  const missing=['garden'],asked=served(t,missing),ctx=named(),nearby=createNearby(),out=ctx.createGain(),decode=ctx.decodeAudioData
  ctx.decodeAudioData=(name,done,fail)=>name==='steamer'?fail(new Error('a format of tomorrow')):decode(name,done)
  // Beside a beer garden, for so many seconds.
  const stay=async seconds=>{for(let i=0;i<seconds*20;i++){ctx.currentTime+=.05;nearby.hear(ctx,out,'brisbane',eye(115,8,-215),ctx.currentTime,ctx.currentTime*88);if(i%20===0)await settle()}}
  const times=name=>asked.filter(n=>n===name).length,playing=()=>ctx.sources.some(s=>ctx.file(s)==='garden')
  await stay(15);assert.equal(times('garden'),1,'not again and again')
  await stay(10);assert.equal(times('garden'),2)
  missing.length=0;await stay(15);assert.ok(!playing())
  await stay(10);assert.equal(times('garden'),3);assert.ok(playing())
  await stay(60);assert.equal(times('garden'),3);assert.equal(times('steamer'),1)
})

test('nothing is kept that arrives when the ride is somewhere else',async t=>{
  served(t)
  const ctx=named(),nearby=createNearby(),out=ctx.createGain(),decode=ctx.decodeAudioData,quick=globalThis.fetch,decoded=[],doors=[]
  ctx.decodeAudioData=(name,done)=>{decoded.push(name);decode(name,done)}
  globalThis.fetch=async url=>{await new Promise(open=>doors.push(open));return quick(url)}
  const arrive=async()=>{for(const open of doors.splice(0))open();await settle()}
  const look=(id,s)=>{ctx.currentTime+=.1;nearby.hear(ctx,out,id,behind(s),s/34,s)}
  // A slow network, and somebody who skips from chapter to chapter.
  for(const s of [100,1500,2600,4200,5600,7400,9100,10500,11700,14000])look('doom',s)
  assert.ok(doors.length>30,doors.length+' asked for');await arrive()
  const wanted=all(places.doom.filter(p=>14000>p.from-1500&&14000<p.to+300))
  assert.ok(decoded.length&&decoded.every(name=>wanted.includes(name)),decoded.join())
  // Back at an earlier chapter, and gone to a circuit that is silent, before anything has come.
  decoded.length=0;look('doom',2600);assert.ok(doors.length);look('moon',0);await arrive();assert.deepEqual(decoded,[])
  // The same while the files are being read. Whoever comes back fetches them again.
  const slow=[];ctx.decodeAudioData=(name,done)=>slow.push(()=>decode(name,done))
  look('doom',2600);const n=doors.length;await arrive();assert.equal(slow.length,n);look('moon',0)
  for(const read of slow)read()
  await settle();look('doom',2600);assert.equal(doors.length,n)
})

test('whoever leaves the ride keeps nothing of it, and what comes too late is not even read',async t=>{
  const asked=served(t),ctx=named({state:'running',destination:{},resume:async()=>{}}),decode=ctx.decodeAudioData,quick=globalThis.fetch,decoded=[],doors=[]
  globalThis.AudioContext=function(){return ctx};t.after(()=>{delete globalThis.AudioContext})
  ctx.decodeAudioData=(name,done)=>{decoded.push(name);decode(name,done)}
  globalThis.fetch=async url=>{await new Promise(open=>doors.push(open));return quick(url)}
  const audio=createAudio(undefined,undefined,undefined,createNearby());t.after(()=>audio.dispose())
  const look=(s=0)=>{ctx.currentTime+=.05;audio.scene('brisbane',eye(115,8,-215),ctx.currentTime,s)}
  const arrive=async()=>{for(const open of doors.splice(0))open();await settle()}
  audio.volumes(0,.7);audio.unlock();look();assert.ok(doors.length>10)
  audio.leave();await arrive();assert.deepEqual(decoded,[],'back in the menu')
  // The next ride asks again, and the next chapter of the same one does not.
  look();assert.ok(doors.length>10);await arrive();const all=decoded.length;assert.ok(all>10)
  const n=asked.length;audio.leave(true);look(900);assert.equal(doors.length,0);look();await settle();assert.equal(asked.length,n)
  audio.leave();look();assert.ok(doors.length>10);audio.dispose();await arrive();assert.equal(decoded.length,all,'the game is gone')
})

test('pause, mute, a call and the end of the ride silence it, and the next picture brings it back',async t=>{
  served(t)
  const ctx=named({state:'running',destination:{},resume:async()=>{}})
  globalThis.AudioContext=function(){return ctx};t.after(()=>{delete globalThis.AudioContext})
  const audio=createAudio(undefined,undefined,undefined,createNearby());t.after(()=>audio.dispose())
  const garden=()=>ctx.sources.filter(s=>s.buffer&&ctx.file(s)==='garden'),running=()=>garden().filter(s=>s.stopped===null).length
  const call=state=>{ctx.state=state;ctx.onstatechange()}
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
  // A call takes the sound away while the ride goes on.
  call('interrupted');assert.equal(running(),0);assert.ok(!open(garden().at(-1)))
  look();assert.equal(running(),0)
  call('running');look();look();assert.equal(running(),1);assert.ok(open(garden().at(-1)))
  const played=garden().length;audio.volumes(0,0);assert.equal(running(),0);assert.ok(!open(garden().at(-1)))
  for(let i=0;i<5;i++)look();assert.equal(garden().length,played)
  audio.volumes(0,.7);look();look();assert.equal(running(),1);assert.ok(open(garden().at(-1)))
  audio.dispose();assert.equal(running(),0);look();assert.equal(garden().length,played+1)
})

test('the steamer rings once as you come by, also after a pause, and once more in the next ride',async t=>{
  served(t)
  const ctx=named({state:'running',destination:{},resume:async()=>{}})
  globalThis.AudioContext=function(){return ctx};t.after(()=>{delete globalThis.AudioContext})
  const audio=createAudio(undefined,undefined,undefined,createNearby());t.after(()=>audio.dispose())
  const rings=()=>ctx.sources.filter(s=>s.buffer&&ctx.file(s)==='ship-bell').length
  // Down the river at 88 m/s: from 190 metres away to 90.
  let clock=0,s=0
  const come=(from=190,to=90)=>{for(let away=from;away>to;away-=4.4){ctx.currentTime+=.05;clock+=.05;s+=4.4;audio.scene('brisbane',eye(91,8,away-187),clock,s)}}
  // A new ride fetches its sounds while the lights count down.
  const start=async()=>{audio.leave();clock=s=0;come(400,395);await settle()}
  audio.volumes(0,.7);audio.unlock();await start();come(190,130);assert.equal(rings(),1)
  audio.pause(true);ctx.currentTime+=9;audio.pause(false);come(130,117);assert.equal(rings(),1)
  // A call: the mixer begins a new bus, but it is still the same ride.
  for(const state of ['interrupted','running']){ctx.state=state;ctx.onstatechange()}
  come(117,90);assert.equal(rings(),1)
  // Restarted right beside it.
  await start();come(150,90);assert.equal(rings(),2)
})

// --- Highway to Doom ---
const story=createDoomVisit(),whole=3*story.length
// Behind and above the craft, where the camera flies between the big pictures.
const behind=s=>{const {p,right}=story.at(s-21,0,6);return {x:p.x,y:p.y,z:p.z,rx:right.x,rz:right.z}}

test('along the road of the story every sound belongs to something that is there at that moment',()=>{
  const land=new Group(),camera=new PerspectiveCamera(),box=new Box3(),part=new Box3()
  const draw=story.scenery({course:story,group:land,camera,random:rand(story.seed)})
  const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true}
  // Which sound, what makes it, and how many metres the ride has come. If it moves: how near to its middle the sound has to be.
  // The canary is one of many birds in a pool without names. The grain that it will find hangs under it from the start, unseen.
  const things=[
    ['crowd','Assembly steps',120],['el-train','Westbound local',250,6],['el-train','Eastbound express',250,6],['run','First lap · people',460],
    ['sky-beast','Leviathan',430,8],['sky-beast','Leviathan',560,8],['stay-cables','East River gateway',640],['dome','HYDRA energy shield fractures',900],
    ['earth-tears','Sokovia · a city torn from its foundations',1120],['belfry','Bell',1250],['mountain','Fallen Avengers on the crest',1650],
    ['armour-1','Boot jets',2071],['armour-2','Runway · shield',2166],['gliders','River patrol',2578,8],['gliders','River patrol',2700,8],
    ['falls','River terraces',2800],['copper-ribs','Shield station',2950],['landing','Descending Outrider drop capsule',3040,5],
    ['landing','Descending Outrider drop capsule',3100,5],['mine','Mine frame',3950],['canary-1','A grain of gold',3980,8,'unseen'],['canary-1','A grain of gold',4040,8,'unseen'],
    ['dead-street','Quiet city · walls',4450],['el-train','Westbound local',4300,6],['el-train','Westbound local',4390,6],['el-train','Westbound local',4480,6],
    ['stay-cables','East River gateway',4780],['great-clock','Quantum clock',4960],['river-yard','Slip Nine · lights',5350],
    ['clock-row','Clockmakers’ Row · walls',5700],['great-clock','The great wheel',5750],['hoist','Travelling hoist',6000],
    ['ship-bell','Ferry bell',6266],['river-yard','Ferry bell',6300],['reunion','Back at the windows',6781],
    ['mountain','Tony looks toward the fallen',7100],['convoy','Haulers · walls',7200],
    ['shield-wall','Captain America holds the line',7430],['storm','Clouds that turn above him',8600],['lightning','Lightning answers Mjolnir',8658],
    ['lightning-far','Lightning answers Mjolnir',8690],['shield-wall','Hulk holds the line',8990],
    ['flyer','Tony’s approach',9170,5],['flyer','Tony’s approach',9240,5],['flyer','Tony’s approach',9548,5],['flyer','Tony’s approach',9680,5],
    ['lake','Round the lake',10400],['light-tree','Loki’s upper branch',10700],['bead-curtain','A curtain of branching light',11196],
    ['worlds','Earth split into drifting pieces',11800],['groan-1','Recessed steel arrestor gates',12990],
    ['lights-out','Stark Tower · abandoned',13646],['track-tears-1','Westbound local · uprooted',14052],['track-tears-1','Westbound local · uprooted',14160],
    ['strain','Recessed steel arrestor gates',14590],['masonry','Battleworld · assembly',14800],['groan-1','Recessed steel arrestor gates',15899],
    ['stone-vault','Throne rising like a sun',15900],
  ]
  // The same sound comes from several places: every one of them has to belong to something, not only one of them.
  const placed=new Set()
  const where=(file,s,t)=>places.doom.filter(p=>files(p).includes(file)&&s>=p.from&&s<=p.to).map(place=>{const at=[0,0,0];place.where(at,t,behind(s),s);return [place,new Vector3(...at)]})
  for(const [file,name,s,middle,unseen] of things){
    const t=s/34;draw(t,1/60,{s,touring:true,position:story.at(s,0,4).p});land.updateMatrixWorld(true)
    const points=where(file,s,t).map(point=>[...point,Infinity])
    land.traverse(thing=>{
      if(thing.name!==name)return
      box.makeEmpty()
      thing.traverse(o=>{
        if(!o.geometry||!unseen&&!shown(o))return
        if(o.isInstancedMesh){o.computeBoundingBox();part.copy(o.boundingBox)}else{o.geometry.boundingBox||o.geometry.computeBoundingBox();part.copy(o.geometry.boundingBox)}
        box.union(part.applyMatrix4(o.matrixWorld))
      })
      if(!box.isEmpty())for(const point of points)point[2]=Math.min(point[2],middle?box.getCenter(new Vector3()).distanceTo(point[1]):box.distanceToPoint(point[1]))
    })
    const off=Math.min(...points.map(p=>p[2]))
    assert.ok(off<(middle??10),`${file} is ${off.toFixed(1)} m away from ${name} at ${s} m`)
    for(const [place,,d] of points)if(d<(middle??10))placed.add(place)
  }
  // The armies and the fires on the field are drawn without names. The scenes of the battle say where they are, and when.
  const field=raise(battleground(story),story.length),ground=new Vector3(),flat=(q,x,p)=>{field.flat(q,x,ground);return Math.hypot(ground.x-p.x,ground.z-p.z)}
  const fires=field.scenes.flatMap(scene=>scene.events.filter(e=>e.type==='fire'))
  for(const place of places.doom.filter(p=>/^(battle|grass-fire)/.test(p.file))){
    const fire=place.file==='grass-fire',off=[]
    for(let s=place.from+60;s<=place.to;s+=60){
      const q=s/story.length,second=field.clock.at(q),here=field.scenes.filter(scene=>q>=scene.from&&q<scene.to),at=[0,0,0]
      place.where(at,s/34,behind(s),s);const point=new Vector3(...at)
      off.push(Math.min(...fire?fires.map(e=>flat(e.q,e.x,point)):here.flatMap(scene=>scene.parts.filter(part=>!part.flight)).map(part=>{const {q,x}=part.locate(second);return flat(q,x,point)})))
    }
    // Between two scenes there is a moment without anybody close by.
    if(fire)assert.ok(Math.max(...off)<3,`a fire is ${Math.max(...off).toFixed()} m away`)
    else assert.ok(Math.max(...off)<200&&off.filter(d=>d>90).length<=4,place.file+' without an army: '+off.map(d=>d.toFixed()))
    placed.add(place)
  }
  assert.deepEqual(places.doom.filter(place=>!placed.has(place)).map(place=>`${place.file} ${place.from}–${place.to}`),[])
})

// A ride along the road. each: what to look at after every step, with the metres and the files that just began.
// The clock of the scenery goes on whatever the ride does; trip is the number of the ride.
async function ride(ctx,asked,from,to,each,nearby,out,trip=0){
  const step=.1,speed=34;let n=asked.length
  for(let s=from;s<to;s+=speed*step){
    const before=ctx.sources.length
    ctx.currentTime+=step
    nearby.hear(ctx,out,'doom',behind(s),ctx.currentTime,s,trip)
    if(asked.length!==n){n=asked.length;await settle()}
    let running=0
    for(const source of ctx.sources){
      if(source.over)continue
      source.since??=ctx.currentTime
      if(source.stopped!==null?source.stopped>ctx.currentTime:source.loop||ctx.currentTime-source.since<4)running++
      else{source.over=true;source.onended()}
    }
    each(s,ctx.sources.slice(before).map(ctx.file),running)
  }
}

test('the story brings each of its sounds, a little ahead of time and few at once, and is silent where the story is',async t=>{
  const asked=served(t),ctx=named(),nearby=createNearby(),out=ctx.createGain(),heard=new Set(),fetched=[],hits=[]
  // How bright a sound may be, behind the orchestra.
  const bright=file=>Math.max(...places.doom.filter(place=>files(place).includes(file)).map(({dark=Infinity})=>dark))
  let most=0,still=0,dimmed=0
  await ride(ctx,asked,0,whole,(s,begun,running)=>{
    for(const source of ctx.sources)if(!source.over){
      const {value}=source.to[0].frequency,limit=bright(ctx.file(source))
      assert.ok(value<=limit,`${ctx.file(source)} is too bright at ${Math.round(s)} m: ${value}`);if(value===limit)dimmed++
    }
    while(fetched.length<asked.length)fetched.push([asked[fetched.length],s])
    for(const file of begun){heard.add(file);if(/^(dome|belfry|armour|canary|ship-bell|lightning|flyer|groan|lights-out|track-tears)/.test(file))hits.push([file,s])}
    most=Math.max(most,running)
    if(!running)still+=.1
    // Before the snap everything holds its breath, and in the ash nothing sounds. Then his last stand and the farewell, and the very end.
    if(s>3270&&s<3816||s>9900&&s<10310||s>16290)assert.equal(running,0,'something sounds at '+Math.round(s))
  },nearby,out)
  assert.deepEqual([...heard].sort(),all(places.doom))
  assert.ok(most<=9,most+' at once')
  assert.ok(still>60,still.toFixed()+' seconds of peace');assert.ok(dimmed>500,'the limits do nothing: '+dimmed)
  for(const [file,s] of fetched){
    const next=Math.min(...places.doom.filter(p=>files(p).includes(file)&&p.to>s).map(p=>p.from))
    assert.ok(next-s<1200,file+' is fetched too early')
    assert.ok(s<4||next-s>900,file+' is fetched too late')
  }
  // What happens once happens once, at its metre, and takes are played in their order.
  assert.deepEqual(hits.map(([file])=>file),['dome','belfry','belfry','belfry','armour-1','armour-2','canary-1','canary-2','canary-3','ship-bell','lightning','lightning-far','lightning-far','flyer','flyer',
    'groan-1','groan-2','groan-3','lights-out','track-tears-1','track-tears-2','groan-2','groan-3','groan-1'])
  for(const [i,metres] of [886,1260.7,1327.7,1394.3,2071,2166,3980,4012,4040,6266,8658,8681,8707,9112,9548,12884,12966,13056,13646,14052,14160,15766,15862,15968].entries())
    assert.ok(hits[i][1]>=metres&&hits[i][1]<metres+4,hits[i].join(' at '))
  // Whoever starts again fetches the beginning again: it was let go to make room.
  const n=asked.length;await ride(ctx,asked,0,40,()=>{},nearby,out)
  assert.deepEqual([...new Set(asked.slice(n))].sort(),all(places.doom.filter(p=>p.from<1100)))
})

test('what a skipped chapter would have brought is not made up for',async t=>{
  const asked=served(t),ctx=named(),nearby=createNearby(),out=ctx.createGain(),bolts=[]
  const look=(s,begun)=>{for(const file of begun)if(file.startsWith('lightning'))bolts.push(Math.round(s))}
  await ride(ctx,asked,8560,8640,look,nearby,out)
  await ride(ctx,asked,8720,8760,look,nearby,out)
  await ride(ctx,asked,8610,8640,look,nearby,out);assert.deepEqual(bolts,[])
  await ride(ctx,asked,8640,8675,look,nearby,out);assert.equal(bolts.length,1)
  // The next chapter may be only fifty metres away. For the mixer it is another ride.
  await ride(ctx,asked,8725,8760,look,nearby,ctx.createGain(),1);assert.equal(bolts.length,1)
})

test('a pause swallows nothing, and a call brings nothing after it',async t=>{
  const asked=served(t),ctx=named(),nearby=createNearby(),out=ctx.createGain(),bolts=[]
  const look=(s,begun)=>{for(const file of begun)if(file.startsWith('lightning'))bolts.push(file)}
  // The lightning strikes at 8658, 8681 and 8707. A pause a moment before the first…
  await ride(ctx,asked,8600,8657,look,nearby,out);assert.deepEqual(bolts,[])
  nearby.hush(ctx);ctx.currentTime+=30
  await ride(ctx,asked,8658.5,8670,look,nearby,out);assert.deepEqual(bolts,['lightning'])
  // …and no sound for two seconds, while the ride goes on past the second.
  nearby.hush(ctx);ctx.currentTime+=1.5
  await ride(ctx,asked,8705,8706.5,look,nearby,out);assert.deepEqual(bolts,['lightning'])
  await ride(ctx,asked,8707.5,8712,look,nearby,out);assert.deepEqual(bolts,['lightning','lightning-far'])
  // A pause, and in it a call or another setting for motion: the clock of the scenery is anywhere, and the bus is new.
  bolts.length=0;await ride(ctx,asked,8600,8657,look,nearby,out,1);assert.deepEqual(bolts,[])
  nearby.hush(ctx);ctx.currentTime+=400
  const next=ctx.createGain();await ride(ctx,asked,8658.5,8670,look,nearby,next,1);assert.deepEqual(bolts,['lightning'])
  assert.ok(ctx.nodes.some(node=>node.kind==='gain'&&node.to.includes(next)),'it plays on the new bus')
  // With motion off the clock of the scenery stands still, and only the metres tell that the ride went on in silence.
  const still=s=>{const n=ctx.sources.length;ctx.currentTime+=.1;nearby.hear(ctx,out,'doom',behind(s),0,s);return ctx.sources.slice(n).map(ctx.file).filter(file=>file.startsWith('lightning'))}
  assert.deepEqual([8600,8640,8720,8723].flatMap(still),[])
  assert.deepEqual([8640,8656,8659].flatMap(still),['lightning'])
})

test('a new score and a rest of the engine leave the scenery of the story alone, the end of the ride does not',async t=>{
  served(t)
  const ctx=named({state:'running',destination:{},resume:async()=>{}})
  globalThis.AudioContext=function(){return ctx};t.after(()=>{delete globalThis.AudioContext})
  const audio=createAudio(undefined,{scores:{doomrift:{}},cues:{}},undefined,createNearby());t.after(()=>audio.dispose())
  const crowd=()=>ctx.sources.filter(s=>s.buffer&&ctx.file(s)==='crowd'&&s.stopped===null).length
  const look=()=>{ctx.currentTime+=.05;audio.scene('doom',{x:29,y:52,z:-110,rx:1,rz:0},1,120)}
  audio.volumes(0,.7);audio.unlock();look();await settle();look();assert.equal(crowd(),1)
  audio.theme('doomrift',.1);assert.equal(crowd(),1)
  audio.stopEngine(true);assert.equal(crowd(),1)
  audio.stopEngine();assert.equal(crowd(),0)
})
