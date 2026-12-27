import assert from 'node:assert/strict';
import test from 'node:test';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname,resolve} from 'node:path';
import {doomMarks,storyCues} from '../vector-tide/route-doom.mjs';
import {soundtrack} from '../vector-tide/doom-score.mjs';
import {launchOptions} from './vector-launch.mjs';

function score(at){
 const drums=[];
 for(let s=0;s<16;s++){
  soundtrack.scores.doomrift.arrange({
   s,bar:1,chord:[32,44,51,59,63],root:32,side:s%2?0:2,progress:at,
   drum:(name,volume,...args)=>drums.push({s,name,volume,args}),
   note(){},harmony(){},hook(){}
  });
 }
 const original=new Set(['0tom','6tom','10tom','3iron','13iron']);
 return drums.filter(d=>!original.has(d.s+d.name)).reduce((a,b)=>a+b.volume,0);
}

test('Wakanda percussion comes in gradually over one score clock and recedes before Thanos',()=>{
 const p=[.39,.405,.422,.446,.47,.495,.51,.548,.566,.58,.594];
 const levels=p.map(score);
 assert.equal(levels[0],0);
 assert.equal(levels[1],0);
 for(let i=2;i<=6;i++) assert.ok(levels[i]>levels[i-1]);
 assert.equal(levels[6],levels[7]);
 assert.ok(levels[7]>levels[8]&&levels[8]>levels[9]&&levels[9]>levels[10]);
 assert.equal(levels[10],0);
 assert.equal(score(1.51),0,'no Wakanda bleed into later laps');
 assert.equal(soundtrack.themes.doomdefence,'doomrift','same synth player and music clock on arrival');
 assert.ok(soundtrack.transition('doomrift','doomtitan').duration>2);
 for(const [a,b] of [['doomtitan','doomhold'],['doomhold','doomsnap'],['doomsnap','doomdeep'],['wakanda','menu']])
  assert.equal(soundtrack.transition(a,b),null,'keep all intentional silence and other routes untouched');
});

test('Thanos gets one entrance impact and a short, seekable score breath separate from his snap',()=>{
 const at=doomMarks.thanos;
 const level=p=>soundtrack.level('doomtitan',p);
 assert.equal(level(at-.012),1);
 assert.ok(level(at-.0095)<1&&level(at-.0095)>level(at-.007));
 for(const d of [-.005,-.002,0,.001])assert.ok(level(at+d)<.05,'the strike lands in silence, '+d);
 assert.ok(level(at+.004)>.35);
 assert.equal(level(at+.007),1);
 assert.equal(level(1+at),1);
 const before=soundtrack.engineLevel(at-.012);
 assert.ok(soundtrack.engineLevel(at)<before*.1,'no thruster hum under the pause');
 assert.equal(soundtrack.level('doomsnap',at),1);
 assert.deepEqual(storyCues(at-.001,at),['titanReveal']);
 assert.deepEqual(storyCues(at,at+.001),[]);
 assert.deepEqual(storyCues(doomMarks.snap-.001,doomMarks.snap),['finger']);
});

test('the Doom lap crossfades its live scores without modifying earlier silences',()=>{
 const scoreNames=['doombranches','doomsplit','doomdominion','doomthrone'];
 for(let i=1;i<scoreNames.length;i++){
  const a=scoreNames[i-1],b=scoreNames[i],t=soundtrack.transition(a,b);
  assert.ok(t.in>.5&&t.out>.5&&t.duration>=3.75,'both musical beds can breathe during '+b);
  assert.ok(soundtrack.scores[a].arrange&&soundtrack.scores[b].arrange);
 }
 assert.equal(soundtrack.transition('doomhold','doomsnap'),null);
});
const modules=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium';
const root=new URL('../vector-tide/',import.meta.url);
const path='/vector-tide/';
const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css',
 '.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};

test('Wakanda Scenic without its orchestra keeps playing through the real mixer, and its clock never starts again',
 {skip:!modules?'Set ARCADE_MODULES for browser tests':false,timeout:75000},async t=>{
 const server=createServer(async(req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost');
  const file=pathname.slice(path.length)||'index.html';
  if(!pathname.startsWith(path)||!/^\w[\w./-]*$/.test(file)||file.includes('..'))return res.writeHead(404).end();
  try{
   const bytes=await readFile(new URL(file,root));
   res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});
   res.end(bytes);
  }catch{res.writeHead(404).end();}
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 t.after(()=>{server.closeAllConnections();server.close();});
 const browser=createRequire(import.meta.url)(resolve(modules,process.env.ARCADE_BROWSER_MODULE||'playwright'))[engine];
 const b=await browser.launch(launchOptions(engine));
 try {
  const p=await b.newPage({viewport:{width:390,height:650},hasTouch:true,serviceWorkers:'block'});
  const recordings=[],errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/music/*.mp3',r=>{recordings.push(r.request().url());return r.abort()});
  // The reels of the orchestra cannot be had, so the coded score steps in.
  await p.route('**/music/doom/*.mp3',r=>r.abort());
  await p.addInitScript(()=>{
   localStorage.setItem('vt-v1-setup',JSON.stringify({sfx:0,music:.48}));
   const connect=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(out,...args){
    if(out!==this.context.destination)return connect.call(this,out,...args);
    AudioNode.prototype.connect=connect;
    const meter=this.context.createAnalyser(),mute=this.context.createGain();
    mute.gain.value=0;
    this.connect(meter);meter.connect(mute);mute.connect(out);
    const data=new Float32Array(meter.fftSize);
    window.rms=()=>{
     meter.getFloatTimeDomainData(data);
     return Math.sqrt(data.reduce((sum,value)=>sum+value*value,0)/data.length);
    };
    return out;
   };
  });
  await p.goto('http://127.0.0.1:'+server.address().port+path+'?preview=highway-to-doom#tour-doom');
  await p.locator('[data-action=storystart]').waitFor();
  await p.evaluate(async()=>{
   const {soundtrack}=await import('./doom-score.mjs');
   const {Race}=await import('./race.mjs');
   window.mixPose=.442;
   window.steps=[];
   for(const id of ['doomrift','doomdefence','doomtitan']){
    const arrange=soundtrack.scores[id].arrange;
    soundtrack.scores[id].arrange=a=>{
     const drum=a.drum;
     let power=0;
     a.drum=(instrument,gain,...args)=>{power+=gain;drum(instrument,gain,...args)};
     arrange(a);
     steps.push({id,bar:a.bar,s:a.s,progress:a.progress,power});
    };
   }
   const original=Race.prototype.flyby;
   Race.prototype.flyby=function(a,dt,touring){
    const result=original.call(this,a,dt,touring);
    if(touring&&this.course.id==='doom')a.s=this.course.length*window.mixPose;
    return result;
   };
  });
  await p.locator('[data-action=storystart]').tap();
  await p.waitForFunction(()=>window.rms?.()>.001&&steps.filter(s=>s.id==='doomrift'&&Math.abs(s.progress-.442)<1e-8).length>6);
  await p.evaluate(()=>window.mixPose=.45);
  await p.waitForFunction(()=>window.rms?.()>.001&&steps.some(s=>Math.abs(s.progress-.45)<1e-8));
  const crossing=await p.evaluate(()=>{const i=steps.findIndex(s=>Math.abs(s.progress-.45)<1e-8);return steps.slice(i-1,i+1)});
  assert.equal(crossing.length,2);
  assert.ok(crossing.every(s=>s.id==='doomrift'));
  assert.equal(crossing[1].bar*16+crossing[1].s,crossing[0].bar*16+crossing[0].s+1);
  await p.evaluate(()=>window.mixPose=.51);
  await p.waitForFunction(()=>window.rms?.()>.001&&steps.some(s=>Math.abs(s.progress-.51)<1e-8&&s.power>.32));
  await p.evaluate(()=>window.mixPose=.596);
  await p.waitForFunction(()=>window.rms?.()>.001&&steps.some(s=>s.id==='doomtitan'));
  const full=await p.evaluate(()=>window.rms());
  await p.evaluate(()=>window.mixPose=.604);
  await p.waitForFunction(limit=>window.rms?.()<limit,full*.16);
  await p.evaluate(()=>window.mixPose=.61);
  await p.waitForFunction(()=>window.rms?.()>.001);
  await p.locator('#pause').tap();
  await p.waitForFunction(()=>window.rms?.()<.0001);
  assert.deepEqual(recordings,[],'original synthesized mix needs no music downloads');
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
});
