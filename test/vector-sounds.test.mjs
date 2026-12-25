// The sounds that are files: where they come from, which take plays when, and an engine that never hands
// the browser a bad number. How loud each one is was set with a meter and by ear, not here.
import assert from 'node:assert/strict'
import test from 'node:test'
import {createAudio} from '../vector-tide/audio.mjs'
import {createSounds,recordedCues,recordedFiles} from '../vector-tide/sounds.mjs'
import {origins,rate,served,studio} from './vector-studio.mjs'

const cycle=(...values)=>{let i=0;return()=>values[i++%values.length]}

test('every sound the game plays is there, says what is in it and is light to load',()=>origins(new URL('../vector-tide/sounds/',import.meta.url),recordedFiles,1150e3))

test('a cue stays coded until its file has arrived, and for good when it never does',async t=>{
  const asked=served(t,['ripple','crystals','boost-1','cruise']),ctx=studio(),sounds=createSounds()
  for(const key of Object.keys(recordedCues))assert.equal(sounds.cue(ctx,ctx.createGain(),key),false)
  assert.equal(sounds.engine(ctx,ctx.createGain()),null)
  assert.equal(ctx.sources.length,0)
  await Promise.all([sounds.load(ctx),sounds.load(ctx)])
  assert.deepEqual(asked.sort(),[...recordedFiles].sort(),'each file is asked for once')
  assert.equal(sounds.cue(ctx,ctx.createGain(),'pulse'),false)
  assert.equal(sounds.cue(ctx,ctx.createGain(),'shield'),true)
  // Each crystal waits for its own file, but one take of two will do.
  assert.equal(sounds.cue(ctx,ctx.createGain(),'crystal1'),true)
  assert.equal(sounds.cue(ctx,ctx.createGain(),'crystal3'),false)
  for(let i=0;i<4;i++){assert.equal(sounds.cue(ctx,ctx.createGain(),'boost'),true);assert.equal(ctx.sources.at(-1).buffer.name,'boost-2')}
  // With one loop missing the engine would lose its voice on the way up, so the coded one keeps running.
  assert.equal(sounds.running(),false);assert.equal(sounds.engine(ctx,ctx.createGain()),null)
})

test('nothing breaks without a network',async t=>{
  served(t,true)
  const ctx=studio(),sounds=createSounds()
  await sounds.load(ctx)
  for(const key of [...Object.keys(recordedCues),'gate','toString'])assert.equal(sounds.cue(ctx,ctx.createGain(),key),false)
  assert.equal(sounds.engine(ctx,ctx.createGain()),null)
})

test('hits come in different takes, never the same one twice running',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds()
  await sounds.load(ctx)
  for(const key of ['bump','scrape','overtake','boost','blocked','ring','nav']){
    const takes=recordedCues[key][0].takes,heard=[]
    for(let i=0;i<80;i++){
      assert.equal(sounds.cue(ctx,ctx.createGain(),key),true)
      const source=ctx.sources.at(-1)
      heard.push(source.buffer.name);source.onended()
    }
    assert.ok(takes.length>1);assert.deepEqual([...new Set(heard)].sort(),[...takes].sort())
    assert.ok(heard.every((name,i)=>name!==heard[i-1]),key+' repeats itself')
  }
})

test('what rings keeps its note, the crystals climb, and two files play along with their coded cue',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds()
  await sounds.load(ctx)
  const plays=key=>{const n=ctx.sources.length,took=sounds.cue(ctx,ctx.createGain(),key);return [took,ctx.sources.slice(n).map(s=>s.buffer.name)]}
  assert.deepEqual(plays('finish'),[false,['cheer']])
  assert.deepEqual(plays('pickup'),[false,['item']])
  assert.deepEqual(plays('win'),[true,['win']])
  assert.deepEqual(plays('hit'),[true,['zapped']])
  // The silence an encoder leaves in front of a hit is skipped.
  assert.ok(Math.abs(ctx.sources.at(-1).offset-.1)<.01)
  for(let i=0;i<8;i++)for(const key of ['select','count','go','lap','lastlap','ready','win','past','future','postmark']){
    plays(key);const source=ctx.sources.at(-1)
    assert.equal(source.playbackRate.value,1,key);source.onended()
  }
  // The second is three semitones higher. The third, two more, is in a file of its own: with it all three ring.
  const steps=['crystal1','crystal2','crystal3'].map(key=>{
    const [,files]=plays(key);return [...files,Math.round(12*Math.log2(ctx.sources.at(-1).playbackRate.value)*1000)/1000]
  })
  assert.deepEqual(steps,[['crystal',0],['crystal',3],['crystals',0]])
})

test('every cue has a coded version for the time before its file is there; only being overtaken stays silent',t=>{
  const ctx=Object.assign(studio(),{state:'running',destination:{},resume:async()=>{}})
  globalThis.AudioContext=function(){return ctx};t.after(()=>{delete globalThis.AudioContext})
  const audio=createAudio();audio.volumes(0,.7);audio.unlock()
  // A launch strip and the end of a slide have no file at all.
  assert.ok(!('pad' in recordedCues)&&!('drift' in recordedCues))
  for(const key of [...Object.keys(recordedCues),'pad','drift']){
    ctx.currentTime+=3
    const before=ctx.sources.length;audio.cue(key)
    assert.equal(ctx.sources.length>before,key!=='passed',key)
  }
  audio.dispose()
})

test('a pause silences the race, and its menu still answers',async t=>{
  served(t)
  const ctx=Object.assign(studio(),{state:'running',destination:{},resume:async()=>{}})
  globalThis.AudioContext=function(){return ctx};t.after(()=>{delete globalThis.AudioContext})
  const sounds=createSounds(),audio=createAudio(undefined,undefined,sounds)
  audio.volumes(0,.7);audio.unlock()
  while(!sounds.running())await new Promise(setImmediate)
  // The way of a sound to the speakers, as far as it is open.
  const open=node=>node===ctx.destination||(!node.gain||node.gain.value>0)&&(node.to??[]).some(open)
  audio.cue('bump');const race=ctx.sources.at(-1);assert.ok(open(race))
  audio.pause(true);assert.ok(!open(race))
  ctx.currentTime+=1
  const before=ctx.sources.length;audio.cue('bump');assert.equal(ctx.sources.length,before)
  for(const [key,file] of [['nav',/^tap-/],['select',/^choose$/]]){
    audio.cue(key);const source=ctx.sources.at(-1)
    assert.match(source.buffer.name,file);assert.ok(open(source),key)
  }
  assert.equal(ctx.sources.length,before+2)
  audio.dispose()
})

test('a crowded moment has a limit, and frees its places again',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds()
  await sounds.load(ctx)
  for(let i=0;i<40;i++)assert.equal(sounds.cue(ctx,ctx.createGain(),'bump'),true,'too many sounds must not bring the coded ones back')
  assert.equal(ctx.sources.length,12)
  for(const source of ctx.sources.slice(0,5))source.onended()
  for(let i=0;i<9;i++)sounds.cue(ctx,ctx.createGain(),'shield')
  assert.equal(ctx.sources.length,17)
})

test('whoever I pass stays on their side',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds(()=>.5)
  await sounds.load(ctx)
  for(const side of [-1,.6]){
    sounds.cue(ctx,ctx.createGain(),'overtake',side)
    const pan=ctx.nodes.filter(n=>n.kind==='pan').at(-1).pan
    assert.ok(pan.moves.length===3&&pan.moves.every(([x])=>Math.sign(x)===Math.sign(side)&&Math.abs(x)<=1))
  }
})

test('the engine follows the craft and survives whatever the race reports',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds(cycle(.1,.7,.4,.9,.2))
  await sounds.load(ctx)
  assert.equal(sounds.running(),true)
  const pitches=[]
  for(let ship=0;ship<8;ship++){
    const from=ctx.sources.length,out=ctx.createGain(),engine=sounds.engine(ctx,out,ship),mine=ctx.sources.slice(from)
    assert.equal(engine.ship,ship)
    assert.ok(mine.length>=5&&mine.every(s=>s.loop&&s.started!=null))
    // The motor is the voice of the speed: its note must rise with it, by more than an octave.
    const loop=name=>mine[recordedFiles.indexOf(name)],motor=loop('motor').playbackRate
    let time=1,last=0
    const drive=(data,seconds=.05)=>{time+=seconds;engine.update(time,seconds,data)}
    drive({speed:0});const idle=motor.value
    for(let speed=.1;speed<=1.001;speed+=.1){drive({speed},1);assert.ok(motor.value>last);last=motor.value}
    assert.ok(last>2*idle,`pilot ${ship}: from ${idle} to ${last}`)
    drive({speed:1,boost:1},1);assert.ok(motor.value>last)
    pitches.push(last)
    for(const odd of [{},{speed:NaN,boost:undefined,steer:-7,near:Infinity,drift:-1,crowd:'no'},{speed:9,boost:9,steer:9,near:9,drift:9,crowd:9}])drive(odd)
    // Two frames within one twentieth of a second are one update.
    const moves=motor.moves.length;engine.update(time+.01,.01,{speed:1});assert.equal(motor.moves.length,moves)
    assert.equal(engine.stale(time+.5),false);assert.equal(engine.stale(time+1),true)
    engine.stop(time);assert.ok(mine.every(s=>s.stopped>time))
  }
  assert.equal(new Set(pitches.map(p=>p.toFixed(3))).size,8,'every ship has a voice of its own')
})

test('the motor sings while the craft gains speed, and lets the ear rest at a steady one',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds()
  await sounds.load(ctx)
  const engine=sounds.engine(ctx,ctx.createGain()),loud=name=>ctx.sources[recordedFiles.indexOf(name)].to[0].gain.value
  let time=1
  const drive=(seconds,speed,more)=>{for(let t=0;t<seconds;t+=.05){time+=.05;engine.update(time,.05,{speed:speed(t),...more})}}
  drive(4,t=>.2+.2*t)
  const work=[loud('motor'),loud('top')]
  drive(12,()=>1)
  const rest=[loud('motor'),loud('top')]
  assert.ok(rest[0]<work[0]*.5&&rest[1]<work[1]*.05,`${work} then ${rest}`)
  // A boost brings it back at once, with a roar under it.
  drive(.1,()=>1,{boost:1});assert.ok(loud('top')>work[1]*.8&&loud('thrust')>.1)
})

test('a call that comes in cuts everything off, and nothing of it is heard when the sound returns',async t=>{
  served(t)
  for(const recorded of [true,false]){
    const ctx=Object.assign(studio(),{state:'suspended',destination:{},asked:0,resume:async()=>{ctx.asked++}})
    const turn=state=>{ctx.state=state;ctx.onstatechange()}
    // Whether there is a way from here to the speakers.
    const heard=({to})=>to.some(next=>next===ctx.destination||next.to&&heard(next))
    globalThis.AudioContext=function(){return ctx};t.after(()=>{delete globalThis.AudioContext})
    const sounds=recorded?createSounds():null,audio=createAudio(undefined,undefined,sounds)
    audio.volumes(0,.7);audio.revive()
    assert.equal(ctx.onstatechange,undefined,'a touch alone does not start it')
    audio.unlock();assert.equal(ctx.asked,1);turn('running')
    while(recorded&&!sounds.running())await new Promise(setImmediate)
    const race=()=>{
      for(const key of ['boost','hit','overtake','bump','scrape','shield','gate','pulse','go'])audio.cue(key)
      audio.update(.05,{speed:1,boost:1})
      ctx.currentTime+=.5
    }
    race()
    const before=[...ctx.sources]
    assert.ok(before.length>8&&before.every(heard),before.length+' sounds')
    // The race goes on in silence. Its clock does, but not that of the sound.
    turn('interrupted')
    const {currentTime}=ctx
    for(let i=0;i<20;i++){race();ctx.currentTime=currentTime}
    assert.equal(ctx.sources.length,before.length,'nothing waits for the sound to come back')
    assert.equal(ctx.asked,1);audio.revive();assert.equal(ctx.asked,2,'the next touch asks for it')
    turn('running');audio.revive();assert.equal(ctx.asked,2)
    assert.ok(!before.some(heard),'what was cut off stays silent')
    ctx.currentTime+=1;race()
    const after=ctx.sources.slice(before.length)
    assert.ok(after.length>=before.length&&after.every(heard),`${after.length} new sounds find a place, as many as the ${before.length} before`)
    // A tap in a menu may come first. It is the one that starts the clock.
    turn('suspended');audio.cue('nav');assert.ok(ctx.sources.length>before.length+after.length)
    audio.dispose()
  }
})

test('a loop comes round without a gap, a bump or a click',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds()
  await sounds.load(ctx)
  const engine=sounds.engine(ctx,ctx.createGain(),0),{buffer}=ctx.sources[0],data=buffer.getChannelData(0)
  assert.ok(buffer.duration>4&&buffer.duration<6)
  let step=0,whole=0
  for(let i=1;i<data.length;i++){step=Math.max(step,Math.abs(data[i]-data[i-1]));whole+=data[i]**2/data.length}
  assert.ok(Math.abs(data[0]-data.at(-1))<=step*1.02,'a click where the loop closes')
  // Where the end lies over the beginning, the hum is as loud as everywhere else.
  for(let i=0;i<data.length-rate/20;i+=rate/20){
    let sum=0
    for(let k=0;k<rate/20;k++)sum+=data[i+k]**2/(rate/20)
    assert.ok(Math.abs(10*Math.log10(sum/whole))<1.2,`${(10*Math.log10(sum/whole)).toFixed(1)} dB at ${(i/rate).toFixed(2)} s`)
  }
  engine.stop(1)
})
