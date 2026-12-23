// The racer effects through the real renderer, and the race HUD on the real page.
// Supply ARCADE_MODULES as an absolute path to node_modules containing Playwright.
// ARCADE_BROWSER=webkit or chromium.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {site} from './play-site.mjs';

const dir=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium';
const options={skip:!dir?'Set ARCADE_MODULES for browser tests':false,timeout:240000};
async function launch(t){
 const browser=await createRequire(import.meta.url)(resolve(dir,'playwright'))[engine].launch({
  ...(process.env.ARCADE_BROWSER_EXECUTABLE?{executablePath:process.env.ARCADE_BROWSER_EXECUTABLE}:{}),
  ...(engine==='chromium'?process.env.ARCADE_METAL==='1'&&process.platform==='darwin'
   ?{channel:'chromium',args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']}
   :{args:['--enable-unsafe-swiftshader']}:{})
 });
 t.after(()=>browser.close());
 return {browser,base:await site(t)+'vector-tide/'};
}
function listen(p){
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 return errors;
}
// A page with nothing on it but the canvas. A grid takes its shaders along when it
// goes, and the next one builds the same ones again. Without a graphics chip that
// takes far longer than the pictures. So the first grid only steps aside.
const empty=`<canvas style="width:100vw;height:100vh"></canvas><script>
let aside;
function line(v,race){
 if(!aside&&v.crew.children.length)v.crew.remove(...aside=[...v.crew.children]);
 v.grid(race);
}
</script>`;

test('Each power-up is there to see, with and without motion, and a frozen race repeats its pixels in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({viewport:{width:480,height:300},serviceWorkers:'block'}),errors=listen(p);
 await p.route(base+'pose.html',r=>r.fulfill({contentType:'text/html',body:empty}));
 await p.goto(base+'pose.html');
 const shots=await p.evaluate(async()=>{
  const {Visuals}=await import('./render.mjs');
  const {buildCourse,tracks}=await import('./tracks.mjs');
  const {Race,items,step}=await import('./race.mjs');
  const {pilots}=await import('./ships.mjs');
  const v=new Visuals(document.querySelector('canvas')),gl=v.renderer.getContext();
  const c=buildCourse(tracks.find(t=>t.id==='valley')),shots=[];
  v.load(c);
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
  const read=()=>{
   const a=new Uint8Array(w*h*4);
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);
   if(gl.isContextLost()||gl.getError())throw Error('WebGL read failed');
   return a;
  };
  const differ=(a,b,least)=>{
   let n=0;
   for(let i=0;i<a.length;i+=4)if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>=least)n++;
   return n;
  };
  // Which draw belongs to a power-up. Without motion a Ripple is three rings.
  const mesh={comet:'Comet',veil:'Veil',pulse:'Ripple',tow:'Cords',flux:'Cords'};
  // Software rendering takes seconds for a frame of the whole city. The frames on
  // the way there are posed like all others, but only the ones we compare are drawn.
  const {renderer}=v,render=renderer.render;
  for(const [pilot,key] of Object.keys(items).entries())for(const motion of [true,false]){
   const race=new Race(c,pilots,{pilot}),{me}=race;
   line(v,race);race.time=8;race.layout.length=0;
   const rivals=race.racers.filter(a=>a!==me);
   Object.assign(me,{s:c.length*.55,x:0,speed:78,wait:0});
   const run=n=>{for(;n--;){
    for(let k=0;k<6;k++){
     race.tick({steer:0,gas:1,brake:0,drift:false});
     rivals.forEach((a,i)=>Object.assign(a,{s:me.s+[24,42,-20,-40,-60,-80,-100][i],x:i%2?-3:3,vx:0,speed:me.speed}));
     me.x=0;me.vx=0;
    }
    v.draw(6*step,'race',motion);
   }};
   renderer.render=()=>{};
   run(4);
   me.item=key;race.use(me);
   run(8);
   renderer.render=render;
   // The city's wide shadow map holds for eight frames, then catches up with the
   // camera. Ask for a new one, or that lands between two pictures now and then.
   v.shade.renew();
   v.draw(0,'race',motion);const first=read();
   v.draw(0,'race',motion);const again=read();
   const show=v.crew.getObjectByName(key==='pulse'&&!motion?'Rings':mesh[key]),drawn=show.visible;
   show.visible=false;renderer.render(v.scene,v.cam);const off=read();
   shots.push({key,motion,drawn,changed:differ(first,again,1),seen:differ(again,off,24)});
  }
  return shots;
 });
 t.diagnostic(shots.map(s=>`${s.key}${s.motion?'':' still'} ${s.seen}`).join(', ')+' of 144000 pixels');
 for(const s of shots){
  assert.equal(s.changed,0,JSON.stringify(s));
  assert.ok(s.drawn&&s.seen>700,JSON.stringify(s));
 }
 assert.deepEqual(errors,[]);
});

test('The speed smears the picture of a camera that rides along, never that of a landmark in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({viewport:{width:320,height:200},serviceWorkers:'block'}),errors=listen(p);
 await p.route(base+'pose.html',r=>r.fulfill({contentType:'text/html',body:empty}));
 await p.goto(base+'pose.html');
 const smear=await p.evaluate(async()=>{
  const {Visuals}=await import('./render.mjs');
  const {buildCourse,tracks}=await import('./tracks.mjs');
  const {Race,step}=await import('./race.mjs');
  const {pilots}=await import('./ships.mjs');
  const v=new Visuals(document.querySelector('canvas')),c=buildCourse(tracks.find(t=>t.id==='valley'));
  v.load(c);v.scenery=v.water=v.pip=null;
  const race=new Race(c,pilots,{solo:true,format:'trial'}),{me}=race,{render}=v.renderer,smear={};
  line(v,race);race.time=8;Object.assign(me,{s:c.length*.55,wait:0});
  const stop={eye:[0,40,0],end:[10,40,0],look:[60,10,0],fov:50};
  const own=[null,{kind:'chase',stop},{kind:'lead',stop,index:0,t:.5}],film=[{kind:'landmark',stop,t:.5}];
  for(const shot of [...own,...film]){
   v.renderer.render=()=>{};
   for(let i=0;i<40;i++){Object.assign(me,{boost:.9,speed:104});race.time+=step;v.draw(step,'race',true,shot)}
   v.renderer.render=render;v.draw(step,'race',true,shot);
   smear[shot?.kind??'race']=v.picture.lens.rush;
  }
  return smear;
 });
 t.diagnostic(JSON.stringify(smear));
 for(const kind of ['race','chase','lead'])assert.ok(smear[kind]>.5,JSON.stringify(smear));
 assert.equal(smear.landmark,0);
 assert.deepEqual(errors,[]);
});

test('No flame and no trail flashes more than three times in a second in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({viewport:{width:320,height:200},serviceWorkers:'block'}),errors=listen(p);
 await p.route(base+'pose.html',r=>r.fulfill({contentType:'text/html',body:empty}));
 await p.goto(base+'pose.html');
 const found=await p.evaluate(async()=>{
  const {Visuals}=await import('./render.mjs');
  const {buildCourse,tracks}=await import('./tracks.mjs');
  const {Race,step}=await import('./race.mjs');
  const {pilots}=await import('./ships.mjs');
  const v=new Visuals(document.querySelector('canvas')),gl=v.renderer.getContext(),{renderer}=v;
  const c=buildCourse(tracks.find(t=>t.id==='valley')),found=[];
  v.quality='low';v.resize('low'); // straight to the canvas, without a glow around it
  v.load(c);
  v.scenery=v.water=v.pip=null; // nobody looks at the city here
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,bytes=new Uint8Array(w*h*4),render=renderer.render;
  const linear=Float32Array.from({length:256},(_,i)=>{const s=i/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4});
  // Nothing in the picture but the flames and the trails, on black: they are the
  // only things on a layer of their own.
  const own=5;
  const film=()=>{
   const {background}=v.scene;
   v.scene.background=null;v.cam.layers.set(own);
   render.call(renderer,v.scene,v.cam);
   v.cam.layers.set(0);v.scene.background=background;
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
   if(gl.isContextLost()||gl.getError())throw Error('WebGL read failed');
   const light=new Float32Array(w*h);
   for(let i=0;i<light.length;i++)light[i]=.2126*linear[bytes[4*i]]+.7152*linear[bytes[4*i+1]]+.0722*linear[bytes[4*i+2]];
   return light;
  };
  const rate=40;
  for(const pilot of pilots.keys())for(const boost of [0,.9]){
   const race=new Race(c,pilots,{pilot,solo:true,format:'trial'}),{me}=race,frames=[];
   line(v,race);race.time=8;race.layout.length=0;
   v.crew.traverse(o=>{if(o.name==='Plasma'||o.name==='Wakes')o.layers.enable(own)});
   Object.assign(me,{s:c.length*.55,x:0,wait:0});
   renderer.render=()=>{};
   for(let i=0;i<3.2*rate;i++){
    for(let k=0;k<120/rate;k++){race.tick({steer:0,gas:1,brake:0,drift:false});Object.assign(me,{x:0,vx:0,boost,speed:boost?104:86})}
    v.draw(120/rate*step,'race',true);
    if(i>=1.2*rate)frames.push(film());
   }
   renderer.render=render;
   // A flash is a rise and a fall of a tenth of full light.
   let over=0,lit=0;
   for(let i=0;i<w*h;i++){
    const peaks=[];let extreme=frames[0][i],rising=null,top=extreme;
    for(let n=1;n<frames.length;n++){
     const s=frames[n][i];top=Math.max(top,s);
     if(rising!==false&&s>extreme||rising===false&&s<extreme)extreme=s;
     else if(rising!==false&&extreme-s>.1){if(rising)peaks.push(n);rising=false;extreme=s}
     else if(rising===false&&s-extreme>.1){rising=true;extreme=s}
     if(rising===null&&s-frames[0][i]>.1)rising=true;
    }
    if(top>.1)lit++;
    if(peaks.some(a=>peaks.filter(b=>b>=a&&b<a+rate).length>3))over++;
   }
   found.push({ship:pilots[pilot].ship,boost:boost>0,lit:100*lit/w/h,over:100*over/w/h});
  }
  return found;
 });
 t.diagnostic(found.map(f=>`${f.ship}${f.boost?' boost':''} ${f.over.toFixed(2)} of ${f.lit.toFixed(1)}`).join(', ')+' % of the picture');
 // Single pixels on a moving edge don't count, an area does. One percent is what
 // a patch of 25 by 26 points takes up here.
 for(const f of found)assert.ok(f.lit>1&&f.over<.25,JSON.stringify(f));
 assert.deepEqual(errors,[]);
});

for(const motion of [true,false])test('The race HUD '+(motion?'moves only when something happens':'shows the same without moving')+' in '+engine,options,async t=>{
 const {browser,base}=await launch(t);
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block',reducedMotion:motion?'no-preference':'reduce'}),errors=listen(p);
 // Building the shaders of the first picture can take a minute without a graphics
 // chip, and no tap gets through until then.
 p.setDefaultTimeout(150000);
 // Hand the pilot an item and energy at fixed moments of the race.
 await p.addInitScript(()=>{window.moves=[];const animate=Element.prototype.animate;
  Element.prototype.animate=function(...a){window.moves.push(this.id||this.parentElement?.id||this.className?.baseVal||this.className||this.tagName);return animate.apply(this,a)}});
 await p.goto(base);
 await p.evaluate(async()=>{
  const {Race}=await import('./race.mjs'),tick=Race.prototype.tick;
  Race.prototype.tick=function(...args){
   window.race=this;
   this.layout.length=0;
   if(window.gift){const {me}=this;me.item='comet';me.held=0;me.charge=100;window.gift=false}
   return tick.apply(this,args);
  };
 });
 await p.locator('#menu [data-action=start]').tap();
 await p.locator('#hud:visible').waitFor();
 await p.waitForFunction(()=>window.race?.time>.9,null,{timeout:120000});
 const card=p.locator('#item'),moved=()=>p.evaluate(()=>window.moves.splice(0));
 assert.equal(await card.isVisible(),false);
 const start=await moved();
 assert.equal(start.includes('count'),motion,start.join());
 await p.evaluate(()=>{window.gift=true});
 await card.waitFor();
 assert.equal(await card.locator('b').textContent(),'Comet');
 assert.equal((await moved()).includes('item'),motion);
 // Without an animation the card is at rest in the very first picture of it.
 if(!motion)assert.equal(await p.evaluate(()=>document.getAnimations().filter(a=>document.querySelector('#hud').contains(a.effect.target)).length),0);
 // Once the turn is over it lies flat, inside the screen and clear of the map.
 await p.waitForFunction(()=>document.querySelector('#item').getAnimations({subtree:true}).length===0,null,{timeout:60000});
 const box=await card.evaluate(e=>{const r=e.getBoundingClientRect(),m=document.querySelector('#map').getBoundingClientRect();
  return {inside:r.left>=0&&r.right<=innerWidth,clear:r.left>=m.right||r.top>=m.bottom||r.bottom<=m.top,flat:getComputedStyle(e).transform==='none'}});
 assert.deepEqual(box,{inside:true,clear:true,flat:true});
 // What a finger wants is at least 44 px high and wide, and no text is under 11.
 assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#hud *,#pad *')].filter(e=>e.checkVisibility()).map(e=>{
  const name=e.id||e.dataset.drive||e.textContent.trim(),size=parseFloat(getComputedStyle(e).fontSize),words=[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());
  return e.matches('button')&&Math.min(e.offsetWidth,e.offsetHeight)<44?name+' '+e.offsetWidth+' × '+e.offsetHeight:words&&size<11?name+' '+size+' px':'';
 }).filter(Boolean)),[]);
 assert.deepEqual(errors,[]);
});
