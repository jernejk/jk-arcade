// The sounds that are files: where they come from, which take plays when, and an engine that never hands
// the browser a bad number. How loud each one is was set with a meter and by ear, not here.
import assert from 'node:assert/strict'
import test from 'node:test'
import {createAudio} from '../vector-tide/audio.mjs'
import {drive} from '../vector-tide/doom-drive.mjs'
import {sounds as story} from '../vector-tide/doom-sounds.mjs'
import {soundtrack} from '../vector-tide/doom-score.mjs'
import {createDoomVisit} from '../vector-tide/doom-visit.mjs'
import {doomRoute,storyCues} from '../vector-tide/route-doom.mjs'
import {createSounds,filesOf,recordedCues,recordedFiles} from '../vector-tide/sounds.mjs'
import {buildCourse,reverseCourse,track,tracks} from '../vector-tide/tracks.mjs'
import {named,origins,rate,seconds,served,studio} from './vector-studio.mjs'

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

const storyFiles=filesOf(story).filter(name=>name.startsWith('story/')).map(name=>name.slice(6))

test('every sound the game plays is there, says what is in it and is light to load',()=>{
  origins(new URL('../vector-tide/sounds/',import.meta.url),recordedFiles,1150e3)
  origins(new URL('../vector-tide/story/',import.meta.url),storyFiles,1250e3)
  // Beside those the story asks only for the engine and the taps of a race.
  assert.ok(filesOf(story).every(name=>name.startsWith('story/')||recordedFiles.includes(name)))
})

test('a cue stays coded until its file has arrived, and for good when it never does',async t=>{
  const asked=served(t,['ripple','refill','tap-1','cruise']),ctx=studio(),sounds=createSounds()
  for(const key of Object.keys(recordedCues))assert.equal(sounds.cue(ctx,ctx.createGain(),key),false)
  assert.equal(sounds.engine(ctx,ctx.createGain()),null)
  assert.equal(ctx.sources.length,0)
  await Promise.all([sounds.load(ctx),sounds.load(ctx)])
  assert.deepEqual(asked.sort(),[...recordedFiles].sort(),'each file is asked for once')
  assert.equal(sounds.cue(ctx,ctx.createGain(),'pulse'),false)
  assert.equal(sounds.cue(ctx,ctx.createGain(),'shield'),true)
  // Each cue waits for its own file, but one take of two will do.
  assert.equal(sounds.cue(ctx,ctx.createGain(),'crystal1'),true)
  assert.equal(sounds.cue(ctx,ctx.createGain(),'refill'),false)
  for(let i=0;i<4;i++){assert.equal(sounds.cue(ctx,ctx.createGain(),'nav'),true);assert.equal(ctx.sources.at(-1).buffer.name,'tap-2')}
  // With one loop missing the engine would lose its voice on the way up, so the coded one keeps running.
  assert.equal(sounds.running(),false);assert.equal(sounds.engine(ctx,ctx.createGain()),null)
})

test('earphones that play late are noticed, a loudspeaker and small changes are not',async t=>{
  const {ctx,audio}=mixer(t,createSounds())
  const says=value=>{ctx.outputLatency=value;ctx.currentTime+=1.1;return audio.late()}
  assert.equal(audio.late(),0,'nothing is known before the first tap')
  await audio.unlock()
  for(const [value,late] of [[undefined,0],[NaN,0],[.012,0],[.045,0],[.2,.17],[.195,.17],[.215,.17],[.9,.25],[.02,0]])
    assert.ok(Math.abs(says(value)-late)<1e-9,`${value} s: ${audio.late()}`)
  ctx.outputLatency=.2
  assert.equal(audio.late(),0,'it is asked once a second')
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
  for(const key of ['bump','scrape','overtake','blocked','ring','nav']){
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

test('what rings keeps its note, the crystals climb, and four cues play along with their coded version',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds()
  await sounds.load(ctx)
  const plays=key=>{const n=ctx.sources.length,took=sounds.cue(ctx,ctx.createGain(),key);return [took,ctx.sources.slice(n).map(s=>s.buffer.name)]}
  assert.deepEqual(plays('finish'),[false,['cheer']])
  assert.deepEqual(plays('pickup'),[false,['item']])
  assert.deepEqual(plays('go'),[false,['go']])
  assert.deepEqual(plays('postmark'),[false,['cheer','fireworks']])
  const [crowd,sky]=ctx.sources.slice(-2).map(source=>source.started);assert.ok(Math.abs(sky-crowd-.6)<1e-9)
  assert.deepEqual(plays('win'),[true,['win']])
  assert.deepEqual(plays('hit'),[true,['zapped']])
  // The silence an encoder leaves in front of a hit is skipped.
  assert.ok(Math.abs(ctx.sources.at(-1).offset-.1)<.01)
  for(let i=0;i<8;i++)for(const key of ['count','go','lastlap','ready','win','past','future','crystal3']){
    plays(key);const source=ctx.sources.at(-1)
    assert.equal(source.playbackRate.value,1,key);source.onended()
  }
  // The second is three semitones higher. The third is a file of its own, in which all of them ring.
  const steps=['crystal1','crystal2'].map(key=>{
    const [,files]=plays(key);return [...files,Math.round(12*Math.log2(ctx.sources.at(-1).playbackRate.value)*1000)/1000]
  })
  assert.deepEqual(steps,[['crystal',0],['crystal',3]])
  assert.deepEqual(plays('crystal3'),[true,['crystals']])
})

test('every cue has a coded version for the time before its file is there; only being overtaken stays silent',t=>{
  const {ctx,audio}=mixer(t);audio.unlock()
  // A lap, a missed ring and a choice in a menu have no file at all.
  const coded=['lap','miss','select']
  assert.ok(coded.every(key=>!(key in recordedCues)))
  for(const key of [...Object.keys(recordedCues),...coded]){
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
  audio.cue('nav');assert.match(ctx.sources.at(-1).buffer.name,/^tap-/)
  audio.cue('select');const taps=ctx.sources.slice(before)
  assert.ok(taps.length>1&&taps.every(open))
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
      const last=race();assert.ok(music.moves.some(([level,when])=>level===(recorded?.26:.34)&&when<ctx.currentTime))
      audio.pause(paused);audio.cue('nav');const taps=ctx.sources.filter(source=>!last.includes(source)).slice(-1)
      ctx.currentTime+=.02;audio.leave();audio.pause(false)
      assert.ok(taps.length&&taps.every(open),'the tap was cut off')
      assert.deepEqual(music.moves.at(-1),[1,ctx.currentTime],'the music stays low')
      if(recorded){
        // Files stop now. The coded horn of the start is as short as it is.
        assert.ok(last.every(({buffer,stopped})=>stopped!==null&&stopped<ctx.currentTime+(buffer?.name?.2:1)),'they run on in silence')
        assert.equal(taps[0].stopped,null)
      }
      // Neither at once nor a little later, when the tail of a coded fanfare would come.
      for(const later of [0,.1,.5,.9]){ctx.currentTime+=later;assert.ok(!last.some(open),'the last race goes on')}
    }
    race()
  }
})

test('a slide that ends on a launch strip is one push, and so is a boost on top of one',t=>{
  const {ctx,audio}=mixer(t);audio.unlock()
  const push=(...keys)=>{const before=ctx.sources.length;for(const key of keys)audio.cue(key);return ctx.sources.length-before}
  const one=push('drift');assert.ok(one)
  for(const both of [['drift','pad'],['pad','drift'],['pad','boost'],['boost','drift'],['drift','comet']]){ctx.currentTime+=1;assert.equal(push(...both),one)}
  ctx.currentTime+=.2;assert.equal(push('pad'),one)
})

test('without effects nothing is fetched, until somebody wants to hear them',async t=>{
  const asked=served(t)
  for(const [set,files] of [[undefined,recordedFiles],[story,filesOf(story)]]){
    asked.length=0
    const {ctx,audio}=mixer(t,createSounds(undefined,set));audio.volumes(0,0)
    audio.unlock();audio.cue('nav');audio.update(.05,{speed:.5});assert.deepEqual(asked,[])
    audio.volumes(.5,0);assert.deepEqual(asked,[])
    audio.volumes(.5,.4);audio.volumes(.5,.6);audio.unlock()
    assert.deepEqual([...asked].sort(),files.map(name=>name.split('/').pop()).sort(),'each file is asked for once')
    assert.equal(ctx.sources.length,0)
  }
})

test('while a race stands still so do its sounds, and they go on from there',async t=>{
  served(t)
  const sounds=createSounds(),{ctx,audio,open}=mixer(t,sounds)
  audio.unlock();await sounds.load(ctx)
  audio.cue('win');audio.cue('bump')
  const race=ctx.sources.slice(-2),rates=race.map(source=>source.playbackRate.value)
  audio.pause(true);audio.cue('nav');const tap=ctx.sources.at(-1),{value}=tap.playbackRate
  assert.deepEqual(race.map(source=>source.playbackRate.value),[0,0]);assert.ok(value>.9&&open(tap))
  ctx.currentTime+=20;audio.pause(false)
  assert.deepEqual(race.map(source=>source.playbackRate.value),rates);assert.ok(race.every(open))
  assert.ok(race.every(source=>source.stopped===null))
  // Whoever leaves a race that stands still ends them.
  audio.pause(true);audio.leave();assert.ok(race.every(source=>source.stopped!==null))
})

test('the last sound of the story fades behind the last page, a pause cuts it at once',async t=>{
  served(t)
  for(const gently of [true,false]){
    const sounds=createSounds(undefined,story),{ctx,audio,open}=mixer(t,sounds,{},soundtrack),fades=[]
    audio.unlock();await sounds.load(ctx)
    audio.cue('crown');const crown=ctx.sources.at(-1),bus=crown.to[0].to[0]
    const ask=bus.gain.setTargetAtTime;bus.gain.setTargetAtTime=(x,when,time)=>{fades.push([x,time]);ask(x,when,time)}
    audio.pause(true,gently)
    const [level,time]=fades.at(-1);assert.equal(level,0);assert.ok(gently?time>.4&&time<1:time<.02,time+' s')
    assert.equal(crown.playbackRate.value,gently?1:0)
    // Watch again: nothing of it is heard any more.
    audio.leave();audio.pause(false);ctx.currentTime+=.1;assert.ok(!open(crown));assert.ok(crown.stopped!==null)
    delete globalThis.AudioContext
  }
})

test('two recordings that are louder than the others are turned down to them',t=>{
  const made=[],{ctx,audio}=mixer(t,undefined,{createMediaElementSource:el=>Object.assign(ctx.createGain(),{el})})
  globalThis.Audio=function(){const el={paused:true,play(){el.paused=false},pause(){el.paused=true},load(){},removeAttribute(){}};made.push(el);return el}
  t.after(()=>{delete globalThis.Audio})
  audio.volumes(.65,.8);audio.unlock()
  const level=id=>{
    audio.theme(id)
    const el=made.at(-1);assert.ok(el.src.endsWith(`/${id}.mp3`),el.src)
    el.onplaying()
    return ctx.nodes.find(node=>node.el===el).to[0].gain.value
  }
  const usual=level('brisbane')
  for(const id of ['sydney','tokyo','menu'])assert.equal(level(id),usual,id)
  // Measured with ffmpeg's ebur128: these two -15.0 and -14.0 LUFS, the others -18.1 to -18.5.
  for(const [id,more] of [['haven',3.2],['sf',4.2]])assert.ok(Math.abs(20*Math.log10(usual/level(id))-more)<.05,id)
})

test('a crowded moment has a limit, and frees its places again',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds(),race=ctx.createGain(),menu=ctx.createGain()
  await sounds.load(ctx)
  for(let i=0;i<40;i++)assert.equal(sounds.cue(ctx,race,'bump'),true,'too many sounds must not bring the coded ones back')
  assert.equal(ctx.sources.length,12)
  for(const source of ctx.sources.slice(0,5))source.onended()
  for(let i=0;i<9;i++)sounds.cue(ctx,race,'shield')
  assert.equal(ctx.sources.length,17)
  // The music steps back for these, so they are heard in any case.
  for(const [i,key] of ['go','lastlap','finish','win'].entries()){sounds.cue(ctx,race,key);assert.equal(ctx.sources.length,18+i,key+' is lost in the crowd')}
  // A race that stands still holds on to its twelve. Its menu is heard all the same.
  sounds.halt(ctx,race,true)
  sounds.cue(ctx,menu,'nav')
  assert.match(ctx.sources.at(-1).buffer.name??'',/tap/)
  assert.equal(ctx.sources.length,22)
})

test('a cue runs as quickly as the picture it belongs to',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds(()=>.5),out=ctx.createGain()
  await sounds.load(ctx)
  for(const pace of [1,1.21,.79])sounds.cue(ctx,out,'shield',0,pace)
  assert.deepEqual(ctx.sources.map(s=>s.playbackRate.value),[1,1.21,.79])
  sounds.halt(ctx,out,true);sounds.halt(ctx,out,false)
  assert.deepEqual(ctx.sources.map(s=>s.playbackRate.value),[1,1.21,.79],'and goes on like that after a pause')
})

test('what has not begun yet waits for the end of a pause, and for nothing once the race is left',async t=>{
  served(t)
  const ctx=studio(),sounds=createSounds(),out=ctx.createGain(),rockets=()=>ctx.sources.filter(s=>s.buffer.name==='fireworks'&&(s.stopped===null||s.stopped>s.started))
  await sounds.load(ctx)
  // A stamp in the album: the crowd at once, the fireworks a little later.
  sounds.cue(ctx,out,'postmark');ctx.currentTime+=.2
  sounds.halt(ctx,out,true);assert.equal(rockets().length,0)
  ctx.currentTime+=30;sounds.halt(ctx,out,false)
  assert.equal(rockets().length,1);assert.ok(Math.abs(rockets()[0].started-ctx.currentTime-.404)<1e-9)
  ctx.currentTime+=1;sounds.halt(ctx,out,true);sounds.halt(ctx,out,false);assert.equal(rockets().length,1,'they go off once')
  sounds.cue(ctx,out,'postmark');sounds.halt(ctx,out,true);sounds.hush(ctx,out);sounds.halt(ctx,out,false)
  assert.equal(rockets().length,1)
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

test('every moment of the story has a file, and all of them are heard without their files too',async t=>{
  const moments=Object.keys(soundtrack.cues)
  assert.deepEqual(moments.filter(key=>!(key in story.cues)),[])
  assert.deepEqual(Object.keys(story.cues).filter(key=>!moments.includes(key)),['nav'])
  for(const missing of [true,[]]){
    served(t,missing)
    const sounds=createSounds(undefined,story),{ctx,audio,open}=mixer(t,sounds,{},soundtrack)
    audio.unlock();await sounds.load(ctx)
    for(const key of moments){
      ctx.currentTime+=6;const before=ctx.sources.length;audio.cue(key)
      const mine=ctx.sources.slice(before);assert.ok(mine.length&&mine.every(open),key+' is silent')
      // It is the file or the coded version, never both.
      const files=mine.filter(source=>source.buffer?.name)
      if(missing===true)assert.equal(files.length,0,key)
      else{
        assert.equal(mine.length,story.cues[key].length,key)
        for(const [i,{takes,semi}] of story.cues[key].entries()){
          assert.ok(takes.includes('story/'+files[i].buffer.name),key)
          // Only the pushes of the road differ from one time to the next.
          assert.equal(files[i].playbackRate.value===1,!semi,key)
        }
      }
      for(const source of mine)source.onended?.()
    }
    // What happens in one chapter does not go on in the next.
    audio.cue('crown');const last=ctx.sources.at(-1);ctx.currentTime+=.02;audio.leave();ctx.currentTime+=.02
    assert.ok(!open(last))
    delete globalThis.AudioContext
  }
})

test('the six stones have gathered power before he snaps, also for somebody in a hurry',()=>{
  const {length}=buildCourse({...track(...doomRoute)}),step=1/240,file=new URL('../vector-tide/story/stones-gather.mp3',import.meta.url)
  // Relaxed, and with W held all the time.
  const [calm,hurry]=[0,1].map(throttle=>{
    const craft={s:.55*length,x:0,helm:{steer:0,throttle}},at={}
    for(let t=0;at.finger===undefined;t+=step){
      const before=craft.s/length;craft.s+=drive(craft,step,length).speed*step
      for(const key of storyCues(before,craft.s/length,craft))at[key]=t
    }
    return at.finger-at.charge
  })
  assert.ok(hurry<calm-.2,`${hurry} and ${calm} s`)
  assert.ok(seconds(file)<hurry,`${seconds(file)} s of power in ${hurry} s`)
})

test('in the story the engine only hums, with its files and without them, and needs no more of them than it uses',async t=>{
  const loud=async(set,missing)=>{
    served(t,missing)
    const sounds=createSounds(()=>.5,set),{ctx,audio}=mixer(t,sounds)
    audio.unlock();await sounds.load(ctx)
    const before=ctx.nodes.length;audio.update(.05,{speed:.6,ship:2})
    // The first thing an engine makes is its bus: it is told how loud to be, and to fade when nobody asks any more.
    const mine=ctx.nodes.slice(before),level=mine[0].gain.moves.at(-2)[0]
    delete globalThis.AudioContext
    return [level,mine.filter(node=>node.kind==='source').length]
  }
  // A race cannot do without the sound of a slide or its stands. Here nobody slides, and nobody stands.
  const [race,turning]=await loud(),[hum,quiet]=await loud(story,['slide','stands'])
  // 2 dB more than the loops were mixed at: less went under in the music, much more would drown it.
  assert.ok(Math.abs(20*Math.log10(race)-2)<.05,`${race}`)
  assert.ok(Math.abs(hum-story.hum)<1e-9&&hum<.3*race,`${hum} against ${race}`)
  assert.equal(turning,9);assert.equal(quiet,7)
  assert.ok(!filesOf(story).some(name=>/^(slide|stands)$/.test(name)))
  // Coded, it is two oscillators and a noise.
  const [plain,three]=await loud(undefined,['slide']),[low,few]=await loud(story,['idle'])
  assert.ok(Math.abs(low/plain-hum/race)<1e-9,`${low} against ${plain}`);assert.deepEqual([three,few],[3,3])
})

test('a race keeps less than half of the wind, the story all of it',async t=>{
  const wind=async set=>{
    served(t)
    const ctx=named(),sounds=createSounds(undefined,set)
    await sounds.load(ctx)
    sounds.engine(ctx,ctx.createGain()).update(1,.05,{speed:.8,boost:.5})
    return ctx.sources.find(s=>ctx.file(s)==='air').to[0].to[0].gain.value
  }
  const race=await wind(),whole=await wind(story)
  assert.ok(whole>.1&&race>.3*whole&&race<.5*whole,`${race} of ${whole}`)
})

test('a course says how many hands clap at its line: none in the story, and every circuit keeps its crowd',()=>{
  for(const spoilers of [false,true])assert.equal(createDoomVisit(spoilers).cheer,0)
  for(const def of tracks)assert.ok((def.cheer??1)>0,def.id)
  // What a circuit says about its crowd is still there once it is built, in both directions.
  const quiet=buildCourse({...tracks[0],cheer:.25})
  assert.equal(quiet.cheer,.25);assert.equal(reverseCourse(quiet).cheer,.25)
})

test('behind the line the craft lets the crowd have the word, and comes back for whoever goes on watching',async t=>{
  served(t)
  const sounds=createSounds(()=>.5),{ctx,audio}=mixer(t,sounds)
  audio.unlock();await sounds.load(ctx)
  let bus,stands
  // How loud the craft is told to be, and how loud the stands come out behind it.
  const heard=()=>{
    ctx.currentTime+=.05
    const before=ctx.nodes.length;audio.update(.05,{speed:.6,crowd:1})
    const fresh=ctx.nodes.slice(before)
    if(fresh.length){bus=fresh[0];stands=fresh.find(n=>n.kind==='gain'&&n!==bus&&n.to[0]===bus)}
    const level=bus.gain.goals.at(-2)[0]
    return [level,level*stands.gain.goals.at(-1)[0]]
  }
  const near=([craft,people],share,why)=>{
    assert.ok(Math.abs(craft-share*race)<1e-9,`${why}: the craft at ${craft}`)
    assert.ok(Math.abs(people-fans)<1e-9,`${why}: the stands at ${people}`)
  }
  const [race,fans]=heard();assert.ok(race>1&&fans>.2)
  for(const key of ['win','finish']){
    audio.cue(key);near(heard(),.5,'over the line')
    ctx.currentTime+=3.5;near(heard(),.5,'as long as the place is shown')
    ctx.currentTime+=1.4;const half=heard()[0];assert.ok(half>.6*race&&half<.9*race,`on its way back: ${half}`)
    ctx.currentTime+=1.2;near(heard(),1,'back again')
    audio.cue(key);near(heard(),.5,'once more')
    audio.leave();near(heard(),1,'the next race')
    // Another app for seven seconds, and the sound goes on where it was.
    ctx.currentTime+=5;audio.cue(key);near(heard(),.5,'over the line');audio.pause(true);ctx.currentTime+=7;audio.pause(false)
    near(heard(),.5,'after the pause');ctx.currentTime+=3.3;near(heard(),.5,'as long as without it')
    ctx.currentTime+=2.6;near(heard(),1,'and then it is back')
    audio.leave()
  }
})

test('the fanfare of a win is played in the key of the music it is won over, and gets the room it needs',async t=>{
  served(t)
  const sounds=createSounds(()=>.5),{ctx,audio}=mixer(t,sounds)
  audio.unlock();await sounds.load(ctx)
  // How many semitones above its file a cue sounds while this music plays, and how far the music steps back for how long.
  const heard=(tune,key)=>{
    audio.theme(tune);ctx.currentTime+=5
    const gains=ctx.nodes.filter(node=>node.gain?.goals),before=gains.map(node=>node.gain.goals.length)
    audio.cue(key)
    const [away,back]=gains.flatMap((node,i)=>node.gain.goals.length===before[i]+2&&node.gain.goals.at(-1)[0]===1?[node.gain.goals.slice(-2)]:[])[0]
    return [Math.round(12*Math.log2(ctx.sources.at(-1).playbackRate.value)*1000)/1000,away[0],Math.round((back[1]-ctx.currentTime)*100)/100]
  }
  assert.deepEqual(heard('brisbane','win'),[-2,.26,2.2])
  assert.deepEqual(heard('sydney','win'),[0,.26,2.2])
  assert.deepEqual(heard('dream','win'),[-2,.26,2.2],'a circuit that borrows its music has its key as well')
  // The bell of the last lap keeps its note everywhere.
  assert.equal(heard('brisbane','lastlap')[0],0)
  // While the race stands still the fanfare does, too, and it finds the rest of its room when it goes on.
  const duck=ctx.nodes.find(node=>node.to[0]?.kind==='limiter').gain
  duck.cancelScheduledValues=now=>{const kept=duck.goals.filter(([,when])=>when<now);duck.goals.splice(0,Infinity,...kept)}
  const left=()=>duck.goals.slice(-2).map(([level,when])=>[level,Math.round((when-ctx.currentTime)*100)/100])
  audio.theme('sydney');ctx.currentTime+=5;audio.cue('win');ctx.currentTime+=.5
  audio.pause(true);assert.deepEqual(left().at(-1),[.26,0],'the music comes back while the fanfare waits')
  ctx.currentTime+=7;audio.pause(false);assert.deepEqual(left(),[[.26,0],[1,1.7]])
  // A pause after it changes nothing, and what a call cuts off needs no room any more.
  ctx.currentTime+=3;const {length}=duck.goals;audio.pause(true);ctx.currentTime+=7;audio.pause(false);assert.equal(duck.goals.length,length)
  audio.cue('win');ctx.currentTime+=.5;ctx.state='interrupted';ctx.onstatechange();assert.deepEqual(left().at(-1),[1,0])
})

test('the orchestra steps back while a beam presses on the shield: after its own blow, for as long as the ride takes',async t=>{
  served(t)
  const sounds=createSounds(()=>.5,story),{ctx,audio}=mixer(t,sounds,undefined,soundtrack)
  audio.unlock();await sounds.load(ctx)
  const duck=ctx.nodes.find(node=>node.to[0]?.kind==='limiter').gain
  const steps=(key,pace)=>{
    ctx.currentTime+=5;const before=duck.goals.length;audio.cue(key,0,pace)
    return duck.goals.slice(before).map(([level,when])=>[level,Math.round((when-ctx.currentTime)*100)/100])
  }
  assert.deepEqual(steps('clash',1),[[.6,.17],[1,1.5]])
  assert.deepEqual(steps('clash',.5),[[.6,.34],[1,3]],'a slow driver sees them stand there for longer')
  assert.deepEqual(steps('palm',1),[],'nothing else asks for it')
  // Without the sound there is nothing to step back for.
  audio.volumes(.7,0);assert.deepEqual(steps('clash',1),[])
})
