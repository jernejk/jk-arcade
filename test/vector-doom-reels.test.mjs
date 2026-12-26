// The recorded score of Highway to Doom follows the ride: its map tells the truth about the road, its files are there,
// and whoever sits in the front seat hears each hit when the picture shows it. How it sounds was judged by ear, not here.
import assert from 'node:assert/strict'
import {readdirSync,statSync} from 'node:fs'
import test from 'node:test'
import {createAudio} from '../vector-tide/audio.mjs'
import {drive} from '../vector-tide/doom-drive.mjs'
import {lap3Drive,lap3Finish,lap3Glide} from '../vector-tide/doom-lap3.mjs'
import {map} from '../vector-tide/doom-reels-map.mjs'
import {createReels,roadLevel,secondOf} from '../vector-tide/doom-reels.mjs'
import {soundtrack} from '../vector-tide/doom-score.mjs'
import {createNearby} from '../vector-tide/nearby.mjs'
import {doomRoute} from '../vector-tide/route-doom.mjs'
import {buildCourse,track} from '../vector-tide/tracks.mjs'
import {rate,seconds,studio} from './vector-studio.mjs'

const {length}=buildCourse({...track(...doomRoute)}),{reels,hits,beats,rests,lead,trail,poster}=map
const last=reels.at(-1),settle=()=>new Promise(setImmediate)
const lasts=name=>{const [,from,to]=[poster,...reels].find(reel=>reel[0]===name);return to-from+lead+trail}
const over=(source,time)=>source.stopped!==null&&source.stopped<=time
// Dice that fall the same way every time.
const dice=(seed=1)=>()=>(seed=seed*16807%2147483647)/2147483647

// A ride to the end. dt: how long a picture takes, helm and x: what the front seat does and where the craft is by then.
function ride({dt=()=>1/60,helm=()=>({}),x=()=>0},each){
  const a={s:0,x:0,helm:{}}
  for(let t=0,n=0;a.s/length<lap3Finish;n++){
    const step=dt(n);assert.ok(t<900,'the ride does not end')
    Object.assign(a,{helm:{steer:0,throttle:0,...helm(t)},x:x(t)})
    a.s+=drive(a,step,length,lap3Drive,lap3Glide).speed*step;t+=step
    each(a.s/length,t,n)
  }
}
// The player, and a studio that takes away what has ended. late: reels that take this many looks to arrive.
function room(t,{late={},more={}}={}){
  const ctx=Object.assign(studio(),{currentTime:5}),asked=[],failed=[]
  const load=async(_,name,signal)=>{
    asked.push(name)
    for(let i=late[name]??0;i>0;i--){await settle();if(signal.aborted)throw Object.assign(Error('gone'),{name:'AbortError'})}
    return {duration:lasts(name),name}
  }
  const player=createReels(ctx,ctx.createGain(),{load,broken:error=>failed.push(error),...more})
  t.after(()=>player.dispose())
  const go=time=>{
    ctx.currentTime=time
    for(const s of ctx.sources)if(!s.over&&over(s,time)){s.over=true;s.onended?.()}
  }
  // What sounds right now, and at which second of the score.
  const sounding=(time=ctx.currentTime)=>ctx.sources.filter(s=>s.started<=time&&!over(s,time))
  return {ctx,player,asked,failed,go,sounding}
}
// The whole ride with an orchestra: how far each hit was from the picture, and the longest silence.
async function concert(t,seat={},{stall=()=>0}={}){
  const {ctx,player,failed,go}=room(t),off=[],start=ctx.currentTime
  let here=0,lost=0,quiet=0,longest=0,seen=start
  player.prepare(0);await settle()
  const plans=[]
  ride(seat,(p,time,n)=>plans.push([p,time,n]))
  for(const [p,time,n] of plans){
    lost+=stall(n);go(start+time+lost)
    const before=here,now=ctx.currentTime;here=secondOf(p);player.follow(p)
    if(n%40===0)await settle()
    // The first note comes three hundredths of a second after the first picture.
    quiet=player.heard(now)==null&&time>.05?quiet+now-seen:0;longest=Math.max(longest,quiet);seen=now
    for(const hit of hits)if(hit>.1&&before<hit&&here>=hit){
      // The picture was there a little before this look. What was heard at that moment, or begins with it?
      const at=now-(here-hit),next=ctx.sources.at(-1),there=player.heard(at)??(Math.abs(next.started-at)<.03?hit+at-next.started:NaN)
      off.push(Math.abs(there-hit))
    }
  }
  assert.deepEqual(failed,[])
  return {ctx,player,go,off,longest,end:start+plans.at(-1)[1]+lost,turned:ctx.sources.filter(s=>s.playbackRate.moves.length).length}
}

test('the map tells the second of every place on the road',()=>{
  let worst=0,end
  ride({},(p,t)=>{worst=Math.max(worst,Math.abs(secondOf(p)-t));end=t})
  assert.ok(worst<.025,`the score is ${(1000*worst).toFixed()} ms away from the road: cut it again`)
  // The last chord rings on behind the finish, and the last reel has it.
  assert.ok(last[2]-end>7&&last[2]-end<8)
  assert.equal(secondOf(-1),0);assert.equal(secondOf(9),map.road.at(-1))
})

test('the reels join up and the map is in order',()=>{
  assert.deepEqual(reels.map(([name])=>name),reels.map((_,i)=>String(i+1).padStart(2,'0')))
  for(const [i,[name,from,to]] of reels.entries()){
    assert.equal(from,i?reels[i-1][2]:0);assert.ok(to-from>10&&to-from<45,name)
  }
  for(const list of [hits,beats,map.road.filter((_,i)=>i%2),map.road.filter((_,i)=>!(i%2))])assert.ok(list.every((x,i)=>!i||x>list[i-1]))
  // Everything holds its breath in front of a hit, and lets go with it, or bit by bit.
  for(const [i,[from,to,level]] of rests.entries()){
    assert.ok(from<to&&level<1&&(!i||from>=rests[i-1][1]),'a rest in the wrong place at '+from)
    assert.ok(rests[i+1]?.[0]===to||hits.some(hit=>hit-to>=0&&hit-to<.06),'a rest before nothing at '+to)
  }
})

test('every reel is there, whole, and light enough for a phone',()=>{
  const folder=new URL('../vector-tide/music/doom/',import.meta.url),files=[poster,...reels].map(([name])=>name+'.mp3').sort()
  assert.deepEqual(readdirSync(folder).sort(),files)
  for(const file of files){
    const long=seconds(new URL(file,folder)),wanted=lasts(file.slice(0,2))
    assert.ok(Math.abs(long-wanted)<.02,`${file} lasts ${long.toFixed(3)} s instead of ${wanted.toFixed(3)}`)
  }
  assert.ok(files.reduce((sum,file)=>sum+statSync(new URL(file,folder)).size,0)<10.5e6)
})

test('whoever touches nothing hears the score as it was recorded',async t=>{
  const random=dice()
  for(const [name,dt] of Object.entries({
    'sixty pictures a second':()=>1/60,'thirty':()=>1/30,'a hundred and twenty':()=>1/120,'any':()=>[1/60,1/30,1/20][Math.floor(random()*3)],
  })){
    const {ctx,off,longest,turned,go,end,player}=await concert(t,{dt})
    // One reel after the other, each from its beginning, none faster or slower.
    assert.equal(ctx.sources.length,reels.length,name);assert.equal(turned,0,name)
    assert.ok(Math.max(...off)<.03,`${name}: a hit is ${Math.max(...off)} s off`);assert.equal(longest,0,name)
    for(const [i,s] of ctx.sources.entries())if(i){
      const before=ctx.sources[i-1],second=x=>x.offset-lead+reels[ctx.sources.indexOf(x)][1]-x.started
      assert.equal(s.buffer.name,reels[i][0]);assert.ok(Math.abs(second(s)-second(before))<1e-6,'a seam that can be heard')
    }
    // The finish screen comes, no picture any more, and the last chord rings to its end.
    player.finale()
    for(let more=0;more<7.5;more+=.1){go(end+more);player.watch();assert.ok(player.heard()>last[1]+more)}
  }
})

test('whoever hurries, brakes or misses a launch strip still gets every hit on time',async t=>{
  const seats={
    'misses every strip':{helm:()=>({steer:1}),x:()=>9},
    'holds W':{helm:()=>({throttle:1})},
    'holds S':{helm:()=>({throttle:-1})},
    'plays with both':{helm:t=>({throttle:Math.floor(t/6)%3-1})},
  }
  for(const [name,seat] of Object.entries(seats)){
    const {off,longest,turned,ctx}=await concert(t,seat)
    assert.ok(off.length>100);assert.ok(off.every(x=>x<.05),`${name}: ${off.filter(x=>!(x<.05)).length} hits are off`)
    // A breath in front of a hit, or between two scenes, and never a pitch that anybody would notice.
    assert.ok(longest<1.25,`${name}: ${longest.toFixed(2)} s of silence`)
    assert.ok(turned&&ctx.sources.every(s=>s.playbackRate.moves.every(([x])=>Math.abs(x-1)<.0061)),name)
  }
  // A phone that stumbles every ten seconds may miss one of them in the act.
  const {off}=await concert(t,{},{stall:n=>n%600===599?.3:0})
  assert.ok(off.filter(x=>!(x<.05)).length<=2)
})

test('another chapter is there at once, or as soon as its reel has come',async t=>{
  const {ctx,player,asked,go,sounding}=room(t,{late:{12:3}})
  const place=second=>{let a=0,b=lap3Finish;while(b-a>1e-7){const p=(a+b)/2;secondOf(p)<second?a=p:b=p}return b}
  // A look every sixtieth of a second for so long, from there on.
  const watch=async(second,time)=>{
    const from=ctx.currentTime
    for(let t=0;t<time;t+=1/60){go(from+t);player.follow(place(second+t));if(t<.2)await settle()}
  }
  await watch(10,2)
  assert.deepEqual(sounding().map(s=>s.buffer.name),['01']);assert.deepEqual(asked,['01','02'])
  // The next one is in memory already, and what played before makes room.
  await watch(30,1)
  assert.deepEqual(sounding().map(s=>s.buffer.name),['02']);assert.ok(Math.abs(player.heard()-31)<.05)
  await watch(300,.02)
  assert.equal(player.heard(ctx.currentTime+.1),undefined);assert.deepEqual(asked.slice(-2),['12','13'])
  await watch(300.02,1)
  assert.deepEqual(sounding().map(s=>s.buffer.name),['12']);assert.ok(Math.abs(player.heard()-301)<.05)
  // Back to the start: the first reel is fetched again, because only two of them stay.
  await watch(0,1)
  assert.deepEqual(sounding().map(s=>s.buffer.name),['01']);assert.deepEqual(asked.slice(-2),['01','02'])
})

test('a pause, a muted ride and a picture that hangs leave no music behind',async t=>{
  const {ctx,player,go,sounding}=room(t)
  let time=0
  const look=async(times=60)=>{for(let i=0;i<times;i++){time+=1/60;go(ctx.currentTime+1/60);player.follow(secondOf(0)+time*.0062);if(i<20)await settle()}}
  await look();assert.equal(sounding().length,1)
  player.hold();go(ctx.currentTime+.2);assert.equal(sounding().length,0)
  await look(3);assert.equal(sounding().length,0,'nobody has asked for it')
  player.play();await look(10);assert.equal(sounding().length,1)
  assert.ok(Math.abs(player.heard()-secondOf(time*.0062))<.05,'it goes on where the road is')
  // A call, another app: no picture for a while.
  go(ctx.currentTime+.3);player.watch();assert.equal(sounding().length,1)
  go(ctx.currentTime+.5);player.watch();go(ctx.currentTime+.2);assert.equal(sounding().length,0)
  await look(10);assert.equal(sounding().length,1)
  player.dispose();await look(10);assert.equal(ctx.sources.filter(s=>s.stopped===null).length,0)
})

test('the page before the ride has its own loop, and the first picture ends it',async t=>{
  const {ctx,player,asked,go,sounding}=room(t)
  for(let i=0;i<30;i++){go(ctx.currentTime+.1);player.follow();await settle()}
  const [loop]=sounding()
  assert.deepEqual(asked.sort(),['00','01','02']);assert.equal(ctx.sources.length,1);assert.equal(loop.buffer.name,'00')
  assert.ok(loop.loop&&Math.abs(loop.loopEnd-loop.loopStart-(poster[2]-poster[1]))<1e-9&&loop.loopEnd<loop.buffer.duration-.5)
  for(let i=0;i<60;i++){go(ctx.currentTime+1/60);player.follow(i*.0001);await settle()}
  go(ctx.currentTime+1);assert.deepEqual(sounding().map(s=>s.buffer.name),['01'])
  // Back on the page it begins again.
  player.follow();await settle();player.follow();go(ctx.currentTime+1.5)
  assert.deepEqual(sounding().map(s=>s.buffer.name),['00'])
})

test('the engine and the road hold their breath with the orchestra, and nowhere else',()=>{
  const at=second=>{let a=0,b=lap3Finish;while(b-a>1e-7){const p=(a+b)/2;secondOf(p)<second?a=p:b=p}return b}
  for(const [i,[from,to,level]] of rests.entries()){
    const inside=at((from+to)/2),after=at(to+.03)
    // One rest may let go into another: after the snap the wind comes back before the road does.
    assert.equal(roadLevel(inside),level);assert.equal(roadLevel(after),rests[i+1]?.[0]===to?rests[i+1][2]:1);assert.equal(soundtrack.roadLevel(inside),level)
    assert.ok(soundtrack.engineLevel(inside)<=level+1e-9,'the engine goes on at '+from)
  }
  // Where the music has died away already, an engine that stops at once would be a cut. There it goes slowly.
  const [from,,level,slow]=rests.find(rest=>rest[3]),half=roadLevel(at(from+slow/2))
  assert.ok(Math.abs(half-(1+level)/2)<.01,'half way it has '+half)
  assert.equal(roadLevel(at(60)),1);assert.equal(soundtrack.roadLevel(undefined),1);assert.ok(Number.isFinite(soundtrack.engineLevel(undefined)))
})

// The game's own mixer with the story, in a studio. offline: these files never arrive.
function game(t,offline=()=>false){
  const ctx=Object.assign(studio(),{state:'running',destination:{},currentTime:1,resume:async()=>{}}),asked=[],fetched=globalThis.fetch
  ctx.decodeAudioData=(name,done)=>{
    const buffer=ctx.createBuffer(1,Math.round(rate*(name.startsWith('doom/')?lasts(name.slice(5)):3)),rate)
    buffer.name=name;done(buffer)
  }
  globalThis.fetch=async url=>{
    const name=String(url).split('/').slice(-2).join('/').replace('.mp3','');asked.push(name)
    if(offline(name))throw new TypeError('offline')
    return {ok:true,arrayBuffer:async()=>name}
  }
  globalThis.AudioContext=function(){return ctx}
  const audio=createAudio(undefined,soundtrack,undefined,createNearby())
  t.after(()=>{audio.dispose();globalThis.fetch=fetched;delete globalThis.AudioContext})
  const reelsOn=()=>ctx.sources.filter(s=>s.buffer?.name?.startsWith('doom/')&&!over(s,ctx.currentTime)).map(s=>s.buffer.name.slice(5))
  const coded=()=>ctx.sources.filter(s=>s.kind==='source'&&!('buffer' in s)).length
  t.mock.timers.enable({apis:['setInterval']})
  const wait=async(times=12,each=()=>{})=>{for(let i=0;i<times;i++){ctx.currentTime+=.025;t.mock.timers.tick(25);each(i);await settle()}}
  const look=(theme,p,times)=>wait(times,i=>audio.theme(theme,p+i*1e-5))
  return {ctx,audio,asked,reelsOn,coded,look,wait}
}

test('the story plays its recorded score, and the slider, the pause and the finish obey',async t=>{
  const {ctx,audio,reelsOn,coded,look,wait}=game(t)
  audio.volumes(.48,0);audio.unlock()
  await look('doomrise',.01);assert.deepEqual(reelsOn(),['01']);assert.equal(coded(),0,'nobody else plays')
  // The theme of another scene is no reason to change the reel.
  const {length:n}=ctx.sources
  await look('doomfracture',.0102);assert.equal(ctx.sources.length,n)
  audio.volumes(0,0);await look('doomrise',.0104);assert.deepEqual(reelsOn(),[])
  audio.volumes(.48,0);await look('doomrise',.0106);assert.deepEqual(reelsOn(),['01'])
  audio.pause(true);await wait();assert.deepEqual(reelsOn(),[])
  audio.pause(false);await look('doomrise',.0108);assert.deepEqual(reelsOn(),['01'])
  // At the finish the last chord may ring out.
  audio.pause(true,true);await wait(300);assert.deepEqual(reelsOn(),['01'])
  await wait(150);assert.deepEqual(reelsOn(),[]);assert.equal(coded(),0)
})

test('without its reels the story has its coded score, and the next ride asks once more',async t=>{
  let offline=true
  const {ctx,audio,asked,reelsOn,coded,look}=game(t,name=>offline&&name.startsWith('doom/'))
  audio.volumes(.48,0);audio.unlock()
  await look('doomrise',.01,40)
  assert.deepEqual(reelsOn(),[]);assert.ok(coded()>3,'no music at all')
  const {length:n}=asked.filter(name=>name.startsWith('doom/'))
  await look('doomrise',.02,20);assert.equal(asked.filter(name=>name.startsWith('doom/')).length,n,'it asks again and again')
  // The network is back.
  offline=false;audio.leave();ctx.currentTime+=1
  await look('doomrise',.01,40);assert.deepEqual(reelsOn(),['01'])
})
