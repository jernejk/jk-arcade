// The sounds that are files: where they come from, which take plays when, and an engine that never hands
// the browser a bad number. How loud each one is was set with a meter and by ear, not here.
import assert from 'node:assert/strict'
import test from 'node:test'
import {createAudio} from '../vector-tide/audio.mjs'
import {sounds as story} from '../vector-tide/doom-sounds.mjs'
import {soundtrack} from '../vector-tide/doom-score.mjs'
import {createSounds,filesOf,recordedCues,recordedFiles} from '../vector-tide/sounds.mjs'
import {named,origins,rate,served,studio} from './vector-studio.mjs'

const cycle=(...values)=>{let i=0;return()=>values[i++%values.length]}
const loops=['idle','cruise','fast','top','motor','thrust','air','slide','stands']
// The mixer of the game in such a studio. It closes with the test, also when that one fails: node waits for its clock.
function mixer(t,sounds,more,live){
  const ctx=Object.assign(studio(),{state:'running',destination:{},currentTime:1,resume:async()=>{},...more})
  globalThis.AudioContext=function(){return ctx}
  const audio=createAudio(undefined,live,sounds)
  t.after(()=>{audio.dispose();delete globalThis.AudioContext})
  audio.volumes(0,.7)
  // Whether there is a way from here to the speakers that is not shut at this moment.
  const level=({value,moves})=>moves.filter(([,when])=>when<=ctx.currentTime).at(-1)?.[0]??value
  const open=node=>node===ctx.destination||(!node.gain||level(node.gain)>0)&&(node.to??[]).some(open)
  return {ctx,audio,open}
}

const storyFiles=filesOf(story.cues).filter(name=>name.startsWith('story/')).map(name=>name.slice(6))

test('every sound the game plays is there, says what is in it and is light to load',()=>{
  origins(new URL('../vector-tide/sounds/',import.meta.url),recordedFiles,1150e3)
  origins(new URL('../vector-tide/story/',import.meta.url),storyFiles,900e3)
  // Beside those the story asks only for the engine and the taps of a race.
  assert.ok(filesOf(story.cues).every(name=>name.startsWith('story/')||recordedFiles.includes(name)))
})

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
  const {ctx,audio}=mixer(t);audio.unlock()
  // A launch strip and the end of a slide have no file at all.
  assert.ok(!('pad' in recordedCues)&&!('drift' in recordedCues))
  for(const key of [...Object.keys(recordedCues),'pad','drift']){
    ctx.currentTime+=3
    const before=ctx.sources.length;audio.cue(key)
    assert.equal(ctx.sources.length>before,key!=='passed',key)
  }
})

test('a pause silences the race, and its menu still answers',async t=>{
  served(t)
  const sounds=createSounds(),{ctx,audio,open}=mixer(t,sounds)
  audio.unlock();await sounds.load(ctx);assert.ok(sounds.running())
  audio.cue('bump');const race=ctx.sources.at(-1);assert.ok(open(race))
  audio.pause(true);assert.ok(!open(race))
  ctx.currentTime+=1
  const before=ctx.sources.length;audio.cue('bump');assert.equal(ctx.sources.length,before)
  for(const [key,file] of [['nav',/^tap-/],['select',/^choose$/]]){
    audio.cue(key);const source=ctx.sources.at(-1)
    assert.match(source.buffer.name,file);assert.ok(open(source),key)
  }
  assert.equal(ctx.sources.length,before+2)
})

test('nothing of a race is heard in the next one, only the tap that starts it',async t=>{
  served(t)
  for(const recorded of [true,false]){
    const sounds=recorded?createSounds():null,{ctx,audio,open}=mixer(t,sounds)
    audio.leave();audio.unlock();if(recorded){await sounds.load(ctx);assert.ok(sounds.running())}
    const race=()=>{
      const before=ctx.sources.length
      for(const key of ['go','win','overtake','scrape','boost','hit','bump','shield'])audio.cue(key)
      audio.update(.05,{speed:.5,boost:.5,drift:.5,near:.5,crowd:.5})
      ctx.currentTime+=.02
      const mine=ctx.sources.slice(before)
      assert.ok(mine.filter(open).length>=17,'eight cues and nine loops')
      return mine
    }
    const music=ctx.nodes.find(({gain,to})=>gain&&to.some(({kind})=>kind==='limiter')).gain
    // Restart from the menu of a paused race, then leave one that is still going on.
    for(const paused of [true,false]){
      const last=race();assert.ok(music.moves.some(([level,when])=>level===.34&&when<ctx.currentTime))
      audio.pause(paused);audio.cue('select');const taps=ctx.sources.filter(source=>!last.includes(source)).slice(-1)
      ctx.currentTime+=.02;audio.leave();audio.pause(false)
      assert.ok(taps.length&&taps.every(open),'the tap was cut off')
      assert.deepEqual(music.moves.at(-1),[1,ctx.currentTime],'the music stays low')
      if(recorded){
        assert.ok(last.every(({stopped})=>stopped!==null&&stopped<ctx.currentTime+.2),'they run on in silence')
        assert.equal(taps[0].stopped,null)
      }
      // Neither at once nor a little later, when the tail of a coded fanfare would come.
      for(const later of [0,.1,.5,.9]){ctx.currentTime+=later;assert.ok(!last.some(open),'the last race goes on')}
    }
    race()
  }
})

test('a slide that ends on a launch strip is one push',t=>{
  const {ctx,audio}=mixer(t);audio.unlock()
  const push=(...keys)=>{const before=ctx.sources.length;for(const key of keys)audio.cue(key);return ctx.sources.length-before}
  const one=push('drift');assert.ok(one)
  for(const both of [['drift','pad'],['pad','drift']]){ctx.currentTime+=1;assert.equal(push(...both),one)}
  ctx.currentTime+=.2;assert.equal(push('pad'),one)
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
  const ctx=named(),sounds=createSounds(cycle(.1,.7,.4,.9,.2))
  await sounds.load(ctx)
  assert.equal(sounds.running(),true)
  const pitches=[]
  for(let ship=0;ship<8;ship++){
    const from=ctx.sources.length,out=ctx.createGain(),engine=sounds.engine(ctx,out,ship),mine=ctx.sources.slice(from)
    assert.equal(engine.ship,ship)
    assert.deepEqual(mine.map(ctx.file).sort(),[...loops].sort());assert.ok(mine.every(s=>s.loop&&s.started!=null))
    // The motor is the voice of the speed: its note must rise with it, by more than an octave.
    const motor=mine.find(s=>ctx.file(s)==='motor').playbackRate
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
  const ctx=named(),sounds=createSounds()
  await sounds.load(ctx)
  const engine=sounds.engine(ctx,ctx.createGain()),loud=name=>ctx.sources.find(s=>ctx.file(s)===name).to[0].gain.value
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
    const sounds=recorded?createSounds():null
    const {ctx,audio}=mixer(t,sounds,{state:'suspended',asked:0,resume:async()=>{ctx.asked++}})
    const turn=state=>{ctx.state=state;ctx.onstatechange()}
    // Whether there is a way from here to the speakers.
    const heard=({to})=>to.some(next=>next===ctx.destination||next.to&&heard(next))
    audio.revive()
    assert.equal(ctx.onstatechange,undefined,'a touch alone does not start it')
    audio.unlock();assert.equal(ctx.asked,1);turn('running')
    if(recorded){await sounds.load(ctx);assert.ok(sounds.running())}
    const race=()=>{
      for(const key of ['boost','hit','overtake','bump','scrape','shield','gate','pulse','go'])audio.cue(key)
      audio.update(.05,{speed:1,boost:1})
      ctx.currentTime+=.5
    }
    race();audio.cue('select')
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
    ctx.currentTime+=1;race();audio.cue('select')
    const after=ctx.sources.slice(before.length)
    assert.ok(after.length>=before.length&&after.every(heard),`${after.length} new sounds find a place, as many as the ${before.length} before`)
    // A tap in a menu may come first. It is the one that starts the clock.
    turn('suspended');audio.cue('nav')
    const tap=ctx.sources.slice(before.length+after.length);turn('running');assert.ok(tap.length&&tap.every(heard))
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

test('every moment of the story has a file, one stays coded, and all of them are heard without their files too',async t=>{
  const moments=Object.keys(soundtrack.cues)
  assert.deepEqual(moments.filter(key=>!(key in story.cues)),['echo'])
  assert.deepEqual(Object.keys(story.cues).filter(key=>!moments.includes(key)),['nav','select'])
  for(const missing of [true,[]]){
    served(t,missing)
    const sounds=createSounds(undefined,story),{ctx,audio,open}=mixer(t,sounds,{},soundtrack)
    audio.unlock();await sounds.load(ctx)
    for(const key of moments){
      ctx.currentTime+=6;const before=ctx.sources.length;audio.cue(key)
      const mine=ctx.sources.slice(before);assert.ok(mine.length&&mine.every(open),key+' is silent')
      // It is the file or the coded version, never both.
      const files=mine.filter(source=>source.buffer?.name)
      if(missing===true||key==='echo')assert.equal(files.length,0,key)
      else{
        assert.equal(mine.length,1,key);assert.ok(story.cues[key][0].takes.includes('story/'+files[0].buffer.name),key)
        // Only the pushes of the road differ from one time to the next.
        assert.equal(files[0].playbackRate.value===1,!story.cues[key][0].semi,key)
      }
      for(const source of mine)source.onended?.()
    }
    // What happens in one chapter does not go on in the next.
    audio.cue('crown');const last=ctx.sources.at(-1);ctx.currentTime+=.02;audio.leave();ctx.currentTime+=.02
    assert.ok(!open(last))
    delete globalThis.AudioContext
  }
})

test('in the story the engine only hums',async t=>{
  served(t)
  const loud=async set=>{
    const ctx=studio(),sounds=createSounds(()=>.5,set),out=ctx.createGain()
    await sounds.load(ctx)
    sounds.engine(ctx,out,2).update(1,.05,{speed:.6})
    // The bus of the engine: it is told how loud to be, and to fade when nobody asks any more.
    return ctx.nodes.find(node=>node.to.includes(out)).gain.moves.at(-2)[0]
  }
  const race=await loud(),hum=await loud(story)
  assert.ok(race>0&&Math.abs(hum/race-story.hum)<1e-9&&story.hum<.5,`${hum} against ${race}`)
})
