// The recorded sounds in a real browser: it can read every file and plays them through the game's own
// mixer. A race asks for those of the race, the story for its own and for what stands beside its road.
// Supply ARCADE_MODULES as an absolute path to node_modules containing Playwright.
// ARCADE_BROWSER=webkit or chromium.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {site} from './play-site.mjs';
import {launchOptions} from './vector-launch.mjs';
import {filesOf,recordedCues,recordedFiles} from '../vector-tide/sounds.mjs';
import {sounds as story} from '../vector-tide/doom-sounds.mjs';
import {placeFiles,places} from '../vector-tide/nearby.mjs';

const dir=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium';
const options={skip:!dir?'Set ARCADE_MODULES for browser tests':false,timeout:180000};
const storyFiles=filesOf(story).filter(name=>name.startsWith('story/'));
async function launch(t){
 const browser=await createRequire(import.meta.url)(resolve(dir,'playwright'))[engine].launch(launchOptions(engine));
 t.after(()=>browser.close());
 return {browser,base:await site(t)+'vector-tide/'};
}

// A page with nothing but the game's mixer, metered in front of a silent sink. live: with the cues of the story.
async function studio(t,live=false){
 const {browser,base}=await launch(t),p=await browser.newPage({serviceWorkers:'block'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route(base+'listen.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><button>Play</button>'}));
 await p.goto(base+'listen.html');
 const able=await p.evaluate(async live=>{
  if(!window.AudioContext&&!window.webkitAudioContext)return false;
  const {createAudio}=await import('./audio.mjs'),{createSounds}=await import('./sounds.mjs');
  const {soundtrack}=live?await import('./doom-score.mjs'):{};
  // Whoever throws the dice chooses the take.
  window.dice=.5;window.sounds=createSounds(()=>dice,soundtrack?.sounds);window.audio=createAudio(undefined,soundtrack,sounds);
  audio.volumes(0,.72);
  // Meter the final output, limiter included, in front of a silent sink.
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(out,...args){
   if(out!==this.context.destination)return connect.call(this,out,...args);
   AudioNode.prototype.connect=connect;
   window.ctx=this.context;
   const meter=this.context.createAnalyser(),mute=this.context.createGain();
   mute.gain.value=0;this.connect(meter);meter.connect(mute);mute.connect(out);
   const data=new Float32Array(meter.fftSize);
   window.rms=()=>{meter.getFloatTimeDomainData(data);return Math.sqrt(data.reduce((s,x)=>s+x*x,0)/data.length)};
   return out;
  };
  const start=AudioBufferSourceNode.prototype.start;
  window.begun=[];
  AudioBufferSourceNode.prototype.start=function(...args){begun.push(this);return start.apply(this,args)};
  window.wait=ms=>new Promise(done=>setTimeout(done,ms));
  // The loudest moment, or the first one that is loud enough.
  window.during=async(ms,each=()=>{},enough=Infinity)=>{
   let top=0;
   for(const until=performance.now()+ms;performance.now()<until&&top<enough;await wait(25)){each();top=Math.max(top,rms())}
   return top;
  };
  document.querySelector('button').onclick=()=>audio.unlock();
  return true;
 },live);
 // A WebKit build without Web Audio plays the game in silence.
 if(!able)return;
 const quiet=()=>p.waitForFunction(()=>rms()<.0005,null,{timeout:15000});
 // How long each of these files is. The game gets along without one that this browser cannot read. The test does not.
 const read=async names=>Object.fromEntries(await p.evaluate(names=>Promise.all(names.map(async name=>{
  const room=new OfflineAudioContext(1,1,44100),file=await fetch('./'+name+'.mp3').then(r=>r.arrayBuffer());
  const buffer=await room.decodeAudioData(file).catch(()=>null);
  if(!buffer||buffer.duration<.05||buffer.getChannelData(0).reduce((top,x)=>Math.max(top,Math.abs(x)),0)<.03)throw new Error(name+' is empty');
  return [name.replace('sounds/',''),buffer.duration];
 })),names));
 // Every take of every cue, one at a time, in silence, and without the coded part that some of them join. Some cues are made
 // of several files that belong together: every one of them has to begin.
 const hear=async(cues,length)=>{
  await p.evaluate(()=>{window.play=sounds.cue;sounds.cue=(...a)=>{play(...a);return true}});
  for(const [key,[{takes},...others]] of Object.entries(cues))for(const [i,take] of takes.entries()){
   await quiet();
   // The same cue twice within a moment is one, and the take that has just been played is out of the draw.
   if(i)await p.waitForTimeout(200);
   const free=takes.filter((_,k)=>!i||k!==i-1),draw=(free.indexOf(take)+.5)/free.length;
   const [heard,seconds]=await p.evaluate(async([key,draw])=>{
    dice=draw;begun.length=0;audio.cue(key);
    // Something that grows takes its time. Whatever is loud enough at once is not listened to any further.
    const played=begun.map(({buffer})=>buffer.duration),top=await during(3500,undefined,.006);
    audio.leave();return [top,played];
   },[key,draw]);
   const parts=[[take],...others.map(({takes})=>takes)];
   assert.ok(seconds.length===parts.length&&parts.every((takes,n)=>takes.some(name=>Math.abs(seconds[n]-length[name])<.005)),`${key} plays ${seconds.join(' and ')} s instead of ${take}`);
   assert.ok(heard>.006,take+' is silent: '+heard);
  }
  await quiet();
 };
 await p.click('button');
 await p.evaluate(()=>sounds.load(ctx));
 return {p,errors,quiet,read,hear};
}

test('every file is heard, and the engine rises with the speed and falls silent with the race in '+engine,options,async t=>{
 const room=await studio(t);if(!room)return;
 const {p,errors,quiet,read,hear}=room;
 const length=await read([...recordedFiles.map(name=>'sounds/'+name),...placeFiles.map(name=>'nearby/'+name)]);
 // The engine runs as soon as its loops are in. The other files may take a moment longer.
 assert.ok(await p.evaluate(()=>sounds.running()));
 await hear(recordedCues,length);
 // A call comes in while the fireworks go off, and the race goes on without a sound.
 const cut=await p.evaluate(async()=>{
  audio.cue('win');const before=await during(300);
  await ctx.suspend();await wait(50);
  audio.cue('boost');audio.cue('hit');await wait(150);
  audio.revive();
  for(let i=0;i<40&&ctx.state!=='running';i++)await wait(25);
  await wait(150);
  const after=await during(500);
  audio.cue('boost');
  return {before,state:ctx.state,after,next:await during(500)};
 });
 assert.ok(cut.before>.006&&cut.state==='running'&&cut.after<.001&&cut.next>.006,JSON.stringify(cut));
 await p.evaluate(()=>{sounds.cue=play});
 await quiet();
 const drive=await p.evaluate(async()=>{
  const at=(ms,data)=>during(ms,()=>audio.update(.025,{steer:0,near:0,drift:0,crowd:0,boost:0,ship:2,...data}));
  const slow=await at(900,{speed:.1}),fast=await at(1100,{speed:1}),boost=await at(1100,{speed:1,boost:1});
  // At full speed the motor comes to rest. Then every boost has to be heard over it.
  const calm=await at(4000,{speed:1})&&await at(600,{speed:1}),pushes=[];
  for(const draw of [.25,.75]){dice=draw;audio.cue('boost');pushes.push(await at(350,{speed:1,boost:1}));await at(4000,{speed:1})}
  // Nobody updates the engine any more: it lets go by itself.
  await wait(1500);
  return {slow,fast,boost,calm,pushes,after:rms()};
 });
 // The push of a boost is a cue of its own. The engine under it climbs, and must not get lost on the way.
 assert.ok(drive.slow>.001&&drive.fast>1.3*drive.slow&&drive.boost>.95*drive.fast&&drive.after<.2*drive.slow,JSON.stringify(drive));
 assert.ok(drive.pushes.every(push=>push>2*drive.calm),JSON.stringify(drive));
 await p.evaluate(()=>audio.dispose());
 assert.deepEqual(errors,[]);
});

test('every moment of the story is heard in '+engine,options,async t=>{
 const room=await studio(t,true);if(!room)return;
 const {p,errors,read,hear}=room,{nav,select,...moments}=story.cues;
 await hear(moments,await read(storyFiles));
 await p.evaluate(()=>audio.dispose());
 assert.deepEqual(errors,[]);
});

test('a race that starts again starts in silence in '+engine,options,async t=>{
 const {browser,base}=await launch(t),p=await browser.newPage({viewport:{width:480,height:300},serviceWorkers:'block'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const {start,stop}=window.AudioBufferSourceNode?.prototype??{};
  window.started=[];window.tones=[];
  if(!start)return;
  // A tap is made by code. Every tone knows from the start when it ends: one that is told to end sooner was cut off.
  const tone={start:OscillatorNode.prototype.start,stop:OscillatorNode.prototype.stop};
  OscillatorNode.prototype.start=function(...args){tones.push(this);return tone.start.apply(this,args)};
  OscillatorNode.prototype.stop=function(when=0){this.cut=when<this.until;this.until=when;return tone.stop.call(this,when)};
  AudioBufferSourceNode.prototype.start=function(...args){started.push(this);return start.apply(this,args)};
  AudioBufferSourceNode.prototype.stop=function(...args){this.cut=true;return stop.apply(this,args)};
 });
 await p.goto(base+'#haven');
 if(!await p.evaluate(()=>!!window.AudioContext))return;
 await p.locator('[data-action=start]:visible').first().click({timeout:90000});
 const seconds=await p.evaluate(async()=>{
  const file=await fetch('./sounds/go.mp3').then(r=>r.arrayBuffer());
  return (await new OfflineAudioContext(1,1,44100).decodeAudioData(file)).duration;
 });
 await p.waitForFunction(seconds=>window.go=started.find(({loop,buffer})=>!loop&&Math.abs(buffer.duration-seconds)<.005),seconds,{timeout:60000});
 const again=await p.evaluate(async()=>{
  const before=tones.length,tap=action=>document.querySelector('[data-action='+action+']').click();
  document.getElementById('pause').click();tap('retry');await new Promise(done=>setTimeout(done,150));tap('again');
  return {cut:!!go.cut,taps:tones.slice(before).filter(({until})=>until).map(tone=>tone.cut)};
 });
 // Two taps, two tones each.
 assert.deepEqual(again,{cut:true,taps:Array(4).fill(false)},'GO goes on, or a tap was cut off');
 // The next countdown has a GO of its own.
 await p.waitForFunction(()=>started.some(source=>source!==go&&source.buffer.duration===go.buffer.duration),null,{timeout:30000});
 assert.deepEqual(errors,[]);
});

test('a race fetches the sounds with the first tap, Riverlight those of its scenery too, and the story its own with its first kilometre in '+engine,options,async t=>{
 const {browser,base}=await launch(t),beside=list=>[...new Set(list.flatMap(place=>[place.file].flat()))];
 const riverlight=[...recordedFiles,...beside(places.brisbane)],opening=beside(places.doom.filter(({from})=>from<1100));
 for(const [address,action,wanted] of [['#haven','start',recordedFiles],['#brisbane','start',riverlight],['#story-doom','storystart',[...filesOf(story),...opening]]]){
  const p=await browser.newPage({viewport:{width:480,height:300},serviceWorkers:'block'}),errors=[],asked=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{const name=/\/(?:sounds\/|nearby\/|(?=story\/))([^/]+|story\/[^/]+)\.mp3$/.exec(new URL(r.url()).pathname)?.[1];if(name)asked.push(name)});
  await p.goto(base+address);
  const button=p.locator('[data-action='+action+']:visible').first();
  await button.waitFor({timeout:90000});
  assert.deepEqual(asked,[],'nothing is loaded before anybody plays');
  await button.click();
  await button.waitFor({state:'hidden',timeout:60000});
  await p.waitForTimeout(1500);
  assert.deepEqual(asked.sort(),[...wanted].sort());
  assert.deepEqual(errors,[]);
  await p.close();
 }
});
