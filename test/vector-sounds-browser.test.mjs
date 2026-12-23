// The recorded sounds in a real browser: it can read every file and plays them through the game's own
// mixer. A race asks for them, the story keeps a sound of its own.
// Supply ARCADE_MODULES as an absolute path to node_modules containing Playwright.
// ARCADE_BROWSER=webkit or chromium.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {site} from './play-site.mjs';
import {launchOptions} from './vector-launch.mjs';
import {recordedCues,recordedFiles} from '../vector-tide/sounds.mjs';

const dir=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium';
const options={skip:!dir?'Set ARCADE_MODULES for browser tests':false,timeout:180000};
async function launch(t){
 const browser=await createRequire(import.meta.url)(resolve(dir,'playwright'))[engine].launch(launchOptions(engine));
 t.after(()=>browser.close());
 return {browser,base:await site(t)+'vector-tide/'};
}

test('every recording is heard, and the engine rises with the speed and falls silent with the race in '+engine,options,async t=>{
 const {browser,base}=await launch(t),p=await browser.newPage({serviceWorkers:'block'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route(base+'listen.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><button>Play</button>'}));
 await p.goto(base+'listen.html');
 const able=await p.evaluate(async()=>{
  if(!window.AudioContext&&!window.webkitAudioContext)return false;
  const {createAudio}=await import('./audio.mjs'),{createSounds}=await import('./sounds.mjs');
  window.sounds=createSounds();window.audio=createAudio(undefined,undefined,sounds);
  audio.volumes(0,.72);
  // Meter the final output, limiter included, in front of a silent sink.
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(out,...args){
   if(out!==this.context.destination)return connect.call(this,out,...args);
   AudioNode.prototype.connect=connect;
   const meter=this.context.createAnalyser(),mute=this.context.createGain();
   mute.gain.value=0;this.connect(meter);meter.connect(mute);mute.connect(out);
   const data=new Float32Array(meter.fftSize);
   window.rms=()=>{meter.getFloatTimeDomainData(data);return Math.sqrt(data.reduce((s,x)=>s+x*x,0)/data.length)};
   return out;
  };
  window.wait=ms=>new Promise(done=>setTimeout(done,ms));
  window.during=async(ms,each=()=>{})=>{
   let top=0;
   for(const until=performance.now()+ms;performance.now()<until;await wait(25)){each();top=Math.max(top,rms())}
   return top;
  };
  document.querySelector('button').onclick=()=>audio.unlock();
  return true;
 });
 // A WebKit build without Web Audio plays the game in silence.
 if(!able)return;
 await p.click('button');
 await p.waitForFunction(()=>sounds.running(),null,{timeout:20000});
 for(const key of Object.keys(recordedCues)){
  const heard=await p.evaluate(key=>{audio.cue(key);return during(600)},key);
  assert.ok(heard>.006,key+' is silent: '+heard);
 }
 await p.waitForFunction(()=>rms()<.0005,null,{timeout:15000});
 const drive=await p.evaluate(async()=>{
  const at=(ms,data)=>during(ms,()=>audio.update(.025,{steer:0,near:0,drift:0,crowd:0,boost:0,ship:2,...data}));
  const slow=await at(900,{speed:.1}),fast=await at(1100,{speed:1}),boost=await at(1100,{speed:1,boost:1});
  // Nobody updates the engine any more: it lets go by itself.
  await wait(1500);
  return {slow,fast,boost,after:rms()};
 });
 assert.ok(drive.slow>.001&&drive.fast>1.3*drive.slow&&drive.boost>1.3*drive.fast&&drive.after<.2*drive.slow,JSON.stringify(drive));
 await p.evaluate(()=>audio.dispose());
 assert.deepEqual(errors,[]);
});

test('a race fetches the recordings with the first tap, the story does not in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 for(const [address,action,wanted] of [['#haven','start',recordedFiles],['#story-doom','storystart',[]]]){
  const p=await browser.newPage({viewport:{width:480,height:300},serviceWorkers:'block'}),errors=[],asked=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{const name=/\/sounds\/(.+)\.mp3$/.exec(new URL(r.url()).pathname)?.[1];if(name)asked.push(name)});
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
