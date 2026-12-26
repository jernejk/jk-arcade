// The recorded score of Highway to Doom follows the ride: its map tells the truth about the road, its files are there,
// and whoever sits in the front seat hears each hit when the picture shows it. How it sounds was judged by ear, not here.
import assert from 'node:assert/strict'
import {readdirSync,statSync} from 'node:fs'
import test from 'node:test'
import {createAudio} from '../vector-tide/audio.mjs'
import {drive} from '../vector-tide/doom-drive.mjs'
import {lap3Drive,lap3Finish,lap3Glide} from '../vector-tide/doom-lap3.mjs'
import {map} from '../vector-tide/doom-reels-map.mjs'
import {createReels,fetchEarly,roadLevel,secondOf} from '../vector-tide/doom-reels.mjs'
import {soundtrack} from '../vector-tide/doom-score.mjs'
import {createNearby} from '../vector-tide/nearby.mjs'
import {doomRoute} from '../vector-tide/route-doom.mjs'
import {buildCourse,track} from '../vector-tide/tracks.mjs'
import {rate,seconds,studio} from './vector-studio.mjs'

const {length}=buildCourse({...track(...doomRoute)}),{reels,hits,beats,rests,lead,trail,poster}=map
const last=reels.at(-1),settle=()=>new Promise(setImmediate)
const lasts=name=>{const [,from,to]=[poster,...reels].find(reel=>reel[0]===name);return to-from+lead+trail}
const over=(source,time)=>source.stopped!==null&&source.stopped<=time
// Where on the road a second of the score lies.
const place=second=>{let a=0,b=lap3Finish;while(b-a>1e-7){const p=(a+b)/2;secondOf(p)<second?a=p:b=p}return b}
// What the game says when the ride is at this second and earphones play so many seconds late: where the sound has to be, and
// how much of that is only for them.
const heard=(second,ears)=>[place(second+ears),place(second+ears)-place(second)]
// Dice that fall the same way every time.
const dice=(seed=1)=>()=>(seed=seed*16807%2147483647)/2147483647

// A ride to the end. dt: how long a picture takes, helm and x: what the front seat does and where the craft is by then.
// The game never moves on by more than an eighth of a second for one picture, as main.mjs does it.
function ride({dt=()=>1/60,helm=()=>({}),x=()=>0},each){
  const a={s:0,x:0,helm:{}}
  for(let t=0,n=0;a.s/length<lap3Finish;n++){
    const long=dt(n),step=Math.min(.125,long);assert.ok(t<1200,'the ride does not end')
    Object.assign(a,{helm:{steer:0,throttle:0,...helm(t)},x:x(t)})
    a.s+=drive(a,step,length,lap3Drive,lap3Glide).speed*step;t+=long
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
// Which hits anybody heard, and when. Every voice plays a stretch of the score, from its first second until it has faded.
function struck(ctx){
  const heard=[]
  for(const s of ctx.sources){
    if(s.loop||s.stopped!==null&&s.stopped<=s.started)continue
    const {goals}=s.to[0].gain,[,begins,soon]=goals[0],away=goals.filter(([level])=>!level).sort((a,b)=>a[1]-b[1])[0]
    const loud=t=>(1-Math.exp(-Math.max(0,t-begins)/soon))*(away&&t>away[1]?Math.exp(-(t-away[1])/away[2]):1)
    let at=s.started,second=s.offset-lead+reels.find(([name])=>name===s.buffer.name)[1],speed=s.playbackRate.given
    for(const [next,until] of [...s.playbackRate.moves,[1,Infinity]]){
      for(const hit of hits){
        const when=at+(hit-second)/speed
        // What makes it a hit are its first hundredths of a second. The player says the same of one that begins within .02 s
        // of the end.
        if(when>=at&&when<until&&(s.stopped===null||when<s.stopped)&&loud(when+.01)>Math.exp(-1.5)
          // While one reel hands over to the next, both have it.
          &&!heard.some(([h,time])=>h===hit&&Math.abs(time-when)<.001))heard.push([hit,when])
      }
      second+=speed*(until-at);at=until;speed=next
    }
  }
  return heard
}
// The whole ride with an orchestra: for each hit how far from the picture it was heard, every time it was, and the longest
// silence. stall: seconds without a picture. tick: the clock of the sound goes on in steps of so many seconds.
// Near every hit, so many seconds ahead of its picture (early), the ride can pause, or a picture can hang.
async function concert(t,seat={},{stall=()=>0,tick=0,pause=0,hang=0,early=0}={}){
  const {ctx,player,failed,go}=room(t),shown=[],pauses=[],start=ctx.currentTime
  let here=0,lost=0,quiet=0,longest=0,seen=start,next=1
  player.prepare(0);await settle()
  const plans=[]
  ride(seat,(p,time,n)=>plans.push([p,time,n]))
  for(const [p,time,n] of plans){
    lost+=stall(n)
    const before=here,now=start+time+lost;go(tick?Math.floor(now/tick)*tick:now);here=secondOf(p);player.follow(p)
    if(n%40===0)await settle()
    // The first note comes three hundredths of a second after the first picture.
    quiet=player.heard()==null&&time>.25?quiet+now-seen:0;longest=Math.max(longest,quiet)
    // The picture was there a little before this look.
    for(const hit of hits)if(before<hit&&here>=hit)shown.push([hit,now-(here-hit)/(here-before)*(now-seen)])
    seen=now
    if(!(pause||hang)||here<hits[next]-early)continue
    while(here>=hits[next]-early-.6)next++
    if(pause){player.hold();go(now+pause);player.play();pauses.push(now)}
    // No picture, but somebody asks forty times a second.
    for(let z=.025;z<hang;z+=.025){go(now+z);player.watch()}
    lost+=pause+hang;seen+=pause
  }
  assert.deepEqual(failed,[])
  // How late it is does not count the pauses.
  const ridden=time=>time-pauses.reduce((sum,from)=>sum+Math.max(0,Math.min(pause,time-from)),0)
  const heard=struck(ctx),off=shown.map(([hit,time])=>heard.filter(([h])=>h===hit).map(([,when])=>ridden(when)-ridden(time)))
  // All but the first note, which is there before the road moves, and the two that ring on behind the finish.
  assert.deepEqual(shown.map(([hit])=>hit),hits.slice(1,-2))
  return {ctx,player,go,off,longest,end:start+plans.at(-1)[1]+lost,turned:ctx.sources.filter(s=>s.playbackRate.moves.length).length}
}
// Heard once, and with the picture.
const once=(all,most=.05)=>all.filter(times=>times.length!==1||!(Math.abs(times[0])<most))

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
    assert.deepEqual(once(off,.03),[],name+': a hit is off');assert.equal(longest,0,name)
    for(const hit of hits.slice(-2))assert.equal(struck(ctx).filter(([h])=>h===hit).length,1,hit+' behind the finish')
    for(const [i,s] of ctx.sources.entries())if(i){
      const before=ctx.sources[i-1],second=x=>x.offset-lead+reels[ctx.sources.indexOf(x)][1]-x.started
      assert.equal(s.buffer.name,reels[i][0]);assert.ok(Math.abs(second(s)-second(before))<1e-6,'a seam that can be heard')
    }
    // The finish screen comes, no picture any more, and the last chord rings to its end.
    player.finale()
    for(let more=0;more<7.5;more+=.1){go(end+more);player.watch();assert.ok(player.heard()>last[1]+more)}
  }
})

test('the orchestra takes the tempo of whoever hurries or brakes, and every hit is heard once and on time',async t=>{
  const throttle=x=>({helm:()=>({throttle:x})})
  const seats={
    'holds W':[throttle(1),.05],
    'holds S':[throttle(-1),.05],
    'holds S on a slow phone':[{...throttle(-1),dt:()=>1/24},.05],
    'plays with both':[{helm:t=>({throttle:Math.floor(t/6)%3-1})},.1],
    'changes their mind':[{helm:t=>({throttle:Math.floor(t/2.3)%3-1})},.1],
    'taps S':[{helm:t=>({throttle:t%7<.6?-1:0})},.1],
    // For twelve seconds the road is four times as slow as the score.
    'misses every strip':[{helm:()=>({steer:1}),x:()=>9},.15],
  }
  for(const [name,[seat,most]] of Object.entries(seats)){
    const {ctx,off,longest}=await concert(t,seat)
    assert.deepEqual(once(off,most),[],name);assert.ok(longest<.05,`${name}: ${longest.toFixed(2)} s of silence`)
    // Nothing is played faster or slower by more than anybody can tell from the pitch.
    assert.ok(ctx.sources.every(s=>s.playbackRate.moves.every(([x])=>Math.abs(x-1)<.0061)),name)
    assert.ok(ctx.sources.length<16*(ctx.currentTime-5),name+' starts too many pieces')
  }
})

test('a seam lies where the wave goes on, and nobody reads a whole reel for it',async t=>{
  // A steady tone in the place of an orchestra.
  const tone=226,sampleRate=44100,ctx=Object.assign(studio(),{currentTime:5});let most=0
  const load=async(_,name)=>{
    const buffer=ctx.createBuffer(2,Math.round(lasts(name)*sampleRate),sampleRate),copy=buffer.copyFromChannel
    for(const c of [0,1])buffer.getChannelData(c).forEach((_,i,data)=>data[i]=Math.sin(2*Math.PI*tone*i/sampleRate))
    return Object.assign(buffer,{name,
      copyFromChannel(to,...from){most=Math.max(most,to.length/sampleRate);copy(to,...from)},
      getChannelData(){throw Error('This takes a phone some hundredths of a second')}})
  }
  const player=createReels(ctx,ctx.createGain(),{load});t.after(()=>player.dispose())
  player.prepare(0);await settle()
  for(let n=0;n<600;n++){ctx.currentTime=5+n/60;player.follow(place(1+n/60*1.2))}
  const apart=ctx.sources.slice(1).map((next,i)=>{
    const old=ctx.sources[i],waves=(old.offset+next.started-old.started-next.offset)*tone
    return Math.abs(waves-Math.round(waves))
  })
  assert.ok(apart.length>50);assert.ok(Math.max(...apart)<.03,'a seam goes from one place of the wave to another: '+Math.max(...apart))
  assert.ok(most>0&&most<.06,most+' s in one piece')
})

test('pictures that all come late make a slow road, and one that comes late does not',async t=>{
  // Five pictures a second: for each of them the road moves on by an eighth of a second, and the clock by a fifth.
  const {off,longest}=await concert(t,{dt:()=>1/5})
  assert.deepEqual(once(off,.1),[]);assert.ok(longest<.25,longest.toFixed(2)+' s of silence')
  // A phone that stumbles every ten seconds may miss one of them in the act, and is together with the road again soon.
  const {off:some}=await concert(t,{},{stall:n=>n%600===599?.3:0})
  assert.ok(once(some).length<=5&&once(some,.31).length===0,JSON.stringify(once(some)))
})

test('a clock that goes in steps changes nothing for whoever touches nothing',async t=>{
  // A phone hands its sound over in blocks, and only then does its clock move: here fifty and twenty-five times a second.
  for(const tick of [1024/48000,2048/48000]){
    const {ctx,off,longest,turned}=await concert(t,{},{tick})
    assert.equal(ctx.sources.length,reels.length);assert.equal(turned,0);assert.deepEqual(once(off),[]);assert.equal(longest,0)
    const {off:slow}=await concert(t,{helm:()=>({throttle:-1})},{tick});assert.deepEqual(once(slow,.1),[])
  }
})

test('a hit next to a pause, or to a picture that hangs, is heard once',async t=>{
  const quick={dt:()=>1/30}
  for(const [name,throttle] of [['nothing',0],['W',1],['S',-1]]){
    const seat={...quick,helm:()=>({throttle})}
    for(const early of [-.03,0,.03,.06,.09]){
      const {off}=await concert(t,seat,{pause:2,early});assert.deepEqual(once(off,.11),[],`${name}, a pause ${early} s ahead`)
    }
    // The music goes on for six tenths of a second. Then it waits, and what was heard is not heard again.
    for(const early of [.05,.3,.6]){
      const {off}=await concert(t,seat,{hang:.68,early});assert.deepEqual(once(off,1),[],`${name}, a picture that hangs ${early} s ahead`)
    }
  }
})

test('a chapter begins with the hit it was cut on, and the orchestra is with the road again at once',async t=>{
  for(const hit of hits.slice(1,-3))for(const late of [0,1/60,1/8]){
    const {ctx,player,go}=room(t),from=hit>240?20:400
    player.prepare(place(from));await settle()
    const watch=async(second,time)=>{
      const start=ctx.currentTime
      for(let n=1;n<=time*60;n++){go(start+n/60);player.follow(place(second+n/60));if(n<4)await settle()}
    }
    await watch(from,.5);player.prepare(place(hit));await settle()
    const cut=ctx.currentTime
    await watch(hit+late-1/60,1.5)
    const times=struck(ctx).filter(([h,when])=>h===hit&&when>cut).map(([,when])=>when-cut)
    assert.ok(times.length===1&&times[0]<.05,`${hit}: ${times}`)
    assert.ok(Math.abs(player.heard()-(hit+late-1/60+1.5))<.012,hit+' is still behind')
  }
})

test('a chapter whose reel is still on its way begins with its hit, too, and with earphones that play late',async t=>{
  // pictures: how many of them pass until the reel is there. ears: the first picture of a chapter does not know about them.
  const reel=second=>reels.findLast(([,from])=>second>=from)[0]
  for(const hit of hits.slice(1,-3))for(const [pictures,ears] of [[0,0],[0,.25],[1,0],[1,.17],[12,0],[12,.17],[24,0],[24,.17],[30,.25]]){
    const {ctx,player,go}=room(t,{late:{[reel(hit)]:pictures}}),cut=ctx.currentTime
    for(let n=0;n<=180;n++){go(cut+n/60);player.follow(...heard(hit+n/60,n?ears:0));if(n<pictures+4||n%30===0)await settle()}
    const name=`${hit}, ${pictures} pictures, ${ears} s`,times=struck(ctx).filter(([h])=>h===hit).map(([,when])=>when-cut)
    // By then the road can be in the next reel, and that one is there.
    if(reel(hit-.005)===reel(hit+pictures/60+ears))assert.ok(times.length===1&&times[0]<pictures/60+.06,`${name}: ${times}`)
    assert.ok(Math.abs(player.heard()-(hit+3+ears))<.02,`${name}: it is ${(player.heard()-hit-3-ears).toFixed(3)} s off`)
  }
  // The score itself begins with a soft note. Nobody waits for that one: the orchestra begins where the road is.
  for(const pictures of [0,1,12,24,60])for(const ears of [0,.17]){
    const {ctx,player,go}=room(t,{late:{'01':pictures}})
    for(let n=0;n<=pictures+30;n++){go(5+n/60);player.follow(...heard(n/60,n?ears:0));await settle()}
    assert.equal(ctx.sources.length,1);assert.ok(Math.abs(player.heard()-(pictures+30)/60-ears)<.02,`${pictures} pictures, ${ears} s`)
  }
  // One that comes after a second and a half begins where the road is by then.
  const hit=hits.find(hit=>hit>62&&hit<63),{ctx,player,go}=room(t,{late:{[reel(hit)]:90}})
  for(let n=0;n<=100;n++){go(5+n/60);player.follow(place(hit+n/60));await settle()}
  assert.ok(Math.abs(player.heard()-hit-100/60)<.01);assert.ok(ctx.sources.length===1)
})

test('earphones that are put in or taken out next to a hit do not play it twice, and do not swallow it',async t=>{
  for(const [before,after] of [[.17,0],[0,.17],[.25,0],[0,.25]])for(const hit of hits.slice(1,-3).filter((_,i)=>i%4===1))for(const early of [-.12,-.03,.02,.08,.2]){
    const {ctx,player,go}=room(t),from=Math.max(.2,hit-1.6),start=ctx.currentTime,times=[]
    player.prepare(place(from));await settle()
    for(let n=0;n<(hit+1.6-from)*60;n++){
      const second=from+n/60,ears=second<hit-early?before:after
      go(start+n/60);player.follow(...heard(second,ears));if(n<3||n%20===0)await settle()
    }
    for(const [h,when] of struck(ctx))if(h>hit-1&&h<hit+1.2)times.push(h)
    assert.deepEqual(times.sort((a,b)=>a-b),hits.filter(h=>h>hit-1&&h<hit+1.2),`${hit}, ${before} to ${after} ${early} s before it`)
  }
})

test('whoever hurries and takes the earphones out hears no hit twice',async t=>{
  // At full speed the same quarter of a second is more of the road, and more of the score.
  const plans=[];ride({helm:()=>({throttle:1})},(p,time)=>plans.push([p,time]))
  for(const hit of hits.slice(1,-3).filter((_,i)=>i%5===2))for(const early of [-.12,-.03,.02,.2]){
    const near=plans.filter(([p])=>Math.abs(secondOf(p)-hit)<1.9),{ctx,player,go}=room(t),start=ctx.currentTime,times=[]
    player.prepare(near[0][0]);await settle()
    for(const [n,[p,time]] of near.entries()){
      const speed=n?(p-near[n-1][0])/(time-near[n-1][1]):0,ears=secondOf(p)<hit-early?.25*speed:0
      go(start+time-near[0][1]);player.follow(p+ears,ears);if(n<3||n%20===0)await settle()
    }
    for(const [h] of struck(ctx))if(h>hit-1&&h<hit+1.2)times.push(h)
    assert.deepEqual(times.sort((a,b)=>a-b),hits.filter(h=>h>hit-1&&h<hit+1.2),`${hit}, taken out ${early} s before it`)
  }
})

test('another chapter is there at once, or as soon as its reel has come',async t=>{
  const {ctx,player,asked,go,sounding}=room(t,{late:{12:3}})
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

test('a reel that never comes is given up after a while, and one that is refused at once',async t=>{
  const never=new Promise(()=>{}),reel=name=>({duration:lasts(name),name})
  const on=(place,{ctx,go,player})=>async time=>{
    for(let i=0;i<time*60;i++){go(ctx.currentTime+1/60);player.follow(place+=1e-5);await settle()}
  }
  for(const [name,place] of [['01',.001],['18',2.95]]){
    // The request hangs, or the decoder does.
    const all=room(t,{more:{load:(_,asked)=>asked===name?never:Promise.resolve(reel(asked))}}),ride=on(place,all)
    await ride(3.8);assert.equal(all.failed.length,0);await ride(.5);assert.equal(all.failed.length,1,name)
  }
  // Somebody else has called the request back.
  const refused=room(t,{more:{load:async()=>{throw Object.assign(Error('gone'),{name:'AbortError'})}}})
  await on(.001,refused)(.1);assert.ok(refused.failed.length)
})

test('a next reel that fails is asked for again, and the one that plays goes on',async t=>{
  let refuse=2
  const {ctx,player,failed,asked,go,sounding}=room(t,{more:{load:async(_,name)=>{
    asked.push(name);if(name==='02'&&refuse-->0)throw new TypeError('offline')
    return {duration:lasts(name),name}
  }}})
  for(let second=16;second<30;second+=1/30){go(ctx.currentTime+1/30);player.follow(place(second));if(second<16.5||!(Math.round(second*30)%30))await settle()}
  assert.deepEqual(failed,[]);assert.equal(asked.filter(name=>name==='02').length,3)
  assert.deepEqual(sounding().map(s=>s.buffer.name),['02'])
})

test('nothing that happens to the loop of the page touches the ride',async t=>{
  let fail
  const {ctx,player,failed,go,sounding}=room(t,{more:{load:(_,name,signal)=>name==='00'?new Promise((_,no)=>fail=no):Promise.resolve({duration:lasts(name),name})}})
  player.follow();await settle()
  for(let i=0;i<20;i++){go(ctx.currentTime+1/60);player.follow(i*1e-5);await settle()}
  fail(Error('late'));await settle()
  for(let i=20;i<40;i++){go(ctx.currentTime+1/60);player.follow(i*1e-5);await settle()}
  assert.deepEqual(failed,[]);assert.deepEqual(sounding().map(s=>s.buffer.name),['01'])
  // And without its reel the ride does not begin with the loop of the page.
  const other=room(t,{more:{load:(_,name)=>name==='01'?new Promise(()=>{}):Promise.resolve({duration:lasts(name),name})}})
  for(let i=0;i<5;i++){other.go(other.ctx.currentTime+.1);other.player.follow();await settle()}
  assert.equal(other.sounding().length,1);other.player.follow(0);other.go(other.ctx.currentTime+1.2);assert.deepEqual(other.sounding(),[])
})

test('whoever leafs through the chapters starts one decoder at a time, and comes back to a first reel that is whole',async t=>{
  const ctx=Object.assign(studio(),{currentTime:1}),fetched=globalThis.fetch,open=[],taken=[],failed=[]
  let send
  globalThis.fetch=async url=>({ok:true,arrayBuffer:()=>{
    const name=String(url).slice(-6,-4),bytes=Object.assign(new ArrayBuffer(8),{reel:name})
    return name==='01'&&!send?new Promise(done=>send=()=>done(bytes)):Promise.resolve(bytes)
  }})
  t.after(()=>{globalThis.fetch=fetched})
  ctx.decodeAudioData=(data,done,no)=>{
    const name=data.reel;taken.push(name)
    if(!data.byteLength)return no(Error('somebody has taken it'))
    structuredClone(data,{transfer:[data]})
    open.push(()=>done({duration:lasts(name),name}))
  }
  fetchEarly()
  const player=createReels(ctx,ctx.createGain(),{broken:error=>failed.push(error)})
  t.after(()=>player.dispose())
  const look=async p=>{ctx.currentTime+=.1;player.follow(p);for(let i=0;i<4;i++)await settle()}
  await look();for(const p of [.47,1,1.3,1.83,2.12,2.52,2.9])await look(p)
  assert.equal(open.length,1,open.length+' decoders at once')
  await look(.01);send();for(let i=0;i<8;i++){open.shift()?.();await look(.01+i*6.2e-4)}
  assert.deepEqual(failed,[]);assert.equal(taken.filter(name=>name==='01').length,1)
  assert.deepEqual(ctx.sources.filter(s=>!over(s,ctx.currentTime)).map(s=>s.buffer.name),['01'])
  assert.ok(taken.length<6,'it decodes what nobody wants any more: '+taken)
})

test('the engine and the road hold their breath with the orchestra, and nowhere else',()=>{
  for(const [i,[from,to,level]] of rests.entries()){
    const inside=place((from+to)/2),after=place(to+.03)
    // One rest may let go into another: after the snap the wind comes back before the road does.
    assert.equal(roadLevel(inside),level);assert.equal(roadLevel(after),rests[i+1]?.[0]===to?rests[i+1][2]:1);assert.equal(soundtrack.roadLevel(inside),level)
    assert.ok(soundtrack.engineLevel(inside)<=level+1e-9,'the engine goes on at '+from)
  }
  // Where the music has died away already, an engine that stops at once would be a cut. There it goes slowly.
  const [from,,level,slow]=rests.find(rest=>rest[3]),half=roadLevel(place(from+slow/2))
  assert.ok(Math.abs(half-(1+level)/2)<.01,'half way it has '+half)
  assert.equal(roadLevel(place(60)),1);assert.equal(soundtrack.roadLevel(undefined),1);assert.ok(Number.isFinite(soundtrack.engineLevel(undefined)))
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
  // From a second of the score on, at the pace of the ride.
  const look=(theme,second,times)=>wait(times,i=>audio.theme(theme,place(second+i*.025)))
  return {ctx,audio,asked,reelsOn,coded,look,wait}
}

test('the story plays its recorded score, and the slider, the pause and the finish obey',async t=>{
  const {ctx,audio,reelsOn,coded,look,wait}=game(t)
  audio.volumes(.48,0);audio.unlock()
  await look('doomrise',2);assert.deepEqual(reelsOn(),['01']);assert.equal(coded(),0,'nobody else plays')
  // The theme of another scene is no reason to change the reel.
  const {length:n}=ctx.sources
  await look('doomfracture',2.3);assert.equal(ctx.sources.length,n)
  audio.volumes(0,0);await look('doomrise',2.6);assert.deepEqual(reelsOn(),[])
  audio.volumes(.48,0);await look('doomrise',2.9);assert.deepEqual(reelsOn(),['01'])
  audio.pause(true);await wait();assert.deepEqual(reelsOn(),[])
  audio.pause(false);await look('doomrise',3.2);assert.deepEqual(reelsOn(),['01'])
  // At the finish the last chord may ring out.
  audio.pause(true,true);await wait(300);assert.deepEqual(reelsOn(),['01'])
  await wait(150);assert.deepEqual(reelsOn(),[]);assert.equal(coded(),0)
  // Unless the page goes away while it rings.
  audio.leave();audio.pause(false);await look('doomrise',10,30);assert.deepEqual(reelsOn(),['01'])
  audio.pause(true,true);await wait(20);assert.deepEqual(reelsOn(),['01'])
  // What the ride still sounds like fades slowly behind the last page, and at once with it.
  const ride=ctx.nodes.find(({gain})=>gain?.goals.at(-1)?.[2]===.6);assert.ok(ride)
  audio.pause(true);await wait(12);assert.deepEqual(reelsOn(),[])
  const [level,,soon]=ride.gain.goals.at(-1);assert.ok(!level&&soon<.02)
})

test('a hit that falls while the mixer closes for a pause is heard after it',async t=>{
  // The bus goes down at once, and the reel stops a little later.
  const {ctx,audio,wait}=game(t)
  audio.volumes(1,0);audio.unlock()
  // A pause of 75 ms is over before the reel has stopped.
  for(const hit of hits.filter(hit=>hit>5&&hit<28))for(const early of [.03,.06,.09])for(const looks of [3,40]){
    const second=i=>hit-early+(i-40)*.025
    audio.leave();audio.pause(false)
    await wait(41,i=>audio.theme('doomrise',place(second(i))))
    audio.pause(true);await wait(looks)
    const back=ctx.currentTime;audio.pause(false)
    await wait(40,i=>audio.theme('doomrise',place(second(41+i))))
    const times=struck({sources:ctx.sources.filter(s=>s.buffer?.name?.startsWith('doom/')).map(s=>({...s,buffer:{name:s.buffer.name.slice(5)}}))}).filter(([h,when])=>h===hit&&when>back).map(([,when])=>when-back)
    assert.ok(times.length===1&&Math.abs(times[0]-early)<.06,`${hit}, a pause of ${looks*25} ms ${early} s before it: ${times}`)
    ctx.sources.length=0
  }
})

test('without its reels the story has its coded score, and the next ride asks once more',async t=>{
  let offline=true
  const {ctx,audio,asked,reelsOn,coded,look}=game(t,name=>offline&&name.startsWith('doom/'))
  audio.volumes(.48,0);audio.unlock()
  await look('doomrise',2,40)
  assert.deepEqual(reelsOn(),[]);assert.ok(coded()>3,'no music at all')
  const {length:n}=asked.filter(name=>name.startsWith('doom/'))
  await look('doomrise',3,20);assert.equal(asked.filter(name=>name.startsWith('doom/')).length,n,'it asks again and again')
  // The network is back.
  offline=false;audio.leave();ctx.currentTime+=1
  await look('doomrise',2,40);assert.deepEqual(reelsOn(),['01'])
})

test('a reel that hangs in the middle of the ride leaves no hole, the coded score steps in',async t=>{
  const {ctx,audio,reelsOn,coded,look}=game(t),decode=ctx.decodeAudioData
  ctx.decodeAudioData=(name,done,fail)=>name==='doom/18'?undefined:decode(name,done,fail)
  audio.volumes(.48,0);audio.unlock()
  await look('doomthrone',462,60);assert.deepEqual(reelsOn(),[]);assert.equal(coded(),0,'it waits a moment')
  await look('doomthrone',463.5,190);assert.ok(coded()>3,'no music at all')
})
