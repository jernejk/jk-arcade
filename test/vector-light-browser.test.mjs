// Supply ARCADE_MODULES as an absolute path to node_modules containing Playwright.
// ARCADE_BROWSER=webkit or chromium. The game receives no special test flags.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve,extname} from 'node:path';
import {createServer} from 'node:http';

const root=new URL('../vector-tide/',import.meta.url);
const dir=process.env.ARCADE_MODULES,engine=process.env.ARCADE_BROWSER||'chromium';
const types={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css','.woff2':'font/woff2','.mp3':'audio/mpeg','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const options={skip:!dir?'Set ARCADE_MODULES for browser tests':false,timeout:240000};

// A page with nothing but a canvas, and everything it complained about.
async function pose(t,context){
 const browser=await createRequire(import.meta.url)(resolve(dir,'playwright'))[engine].launch({
  ...(process.env.ARCADE_BROWSER_EXECUTABLE?{executablePath:process.env.ARCADE_BROWSER_EXECUTABLE}:{}),
  ...(engine==='chromium'?process.env.ARCADE_METAL==='1'&&process.platform==='darwin'
   ?{channel:'chromium',args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']}
   :{args:['--enable-unsafe-swiftshader']}:{})
 });
 const server=createServer(async(req,res)=>{
  const file=req.url.replace(/^[/]jk-arcade[/]vector-tide[/]/,'');
  if(file.includes('..')||!/^[-_a-zA-Z0-9./]+$/.test(file)){res.writeHead(400).end();return}
  try{
   const bytes=await readFile(new URL(file,root));
   res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':bytes.length});
   res.end(bytes);
  }catch{res.writeHead(404).end()}
 });
 t.after(async()=>{await browser.close();server.closeAllConnections();server.close()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/jk-arcade/vector-tide/';
 const page=await browser.newPage({viewport:{width:480,height:300},serviceWorkers:'block',...context});
 const said=[];
 page.on('pageerror',e=>said.push(e.message));
 // Reading pixels back slowly is what these tests are for.
 page.on('console',m=>{if(['error','warning'].includes(m.type())&&!/ReadPixels|GPU stall/.test(m.text()))said.push(m.text())});
 await page.route(base+'pose.html',r=>r.fulfill({contentType:'text/html',
  body:'<link rel="icon" href="data:,"><style>body{margin:0}canvas{display:block;width:480px;height:300px}</style><canvas></canvas>'}));
 await page.goto(base+'pose.html');
 return {page,said};
}

// A race on a circuit, held still, and the pixels of the picture it makes.
const stage=`async function stage(id,quality='high'){
 const [{Visuals},{buildCourse,tracks},{Race},{pilots}]=await Promise.all(['render','tracks','race','ships'].map(name=>import('./'+name+'.mjs')));
 const v=new Visuals(document.querySelector('canvas')),gl=v.renderer.getContext();
 v.resize(quality);
 const course=buildCourse(tracks.find(track=>track.id===id));
 v.load(course);v.grid(new Race(course,pilots,{solo:true,format:'tour'}));
 Object.assign(v.race.me,{s:course.length*.28,speed:90,x:0});v.clock=9;
 const look=()=>{
  v.draw(0,'grid',true);
  const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
  gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  const error=gl.getError();if(error)throw Error('WebGL error '+error);
  return pixels;
 };
 // How far two pictures lie apart, on average and in the share of pixels that
 // differ in plain sight.
 const apart=(a,b)=>{
  let sum=0,seen=0;
  for(let i=0;i<a.length;i+=4){
   const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
   sum+=d;if(d>24)seen++;
  }
  return {mean:sum/(a.length/4),seen:seen/(a.length/4)};
 };
 return {v,gl,look,apart};
}`;

test('the graphics card grades every circuit with the sums the other tests check in '+engine,options,async t=>{
 const {page,said}=await pose(t);
 const worst=await page.evaluate(async()=>{
  const T=await import('./three.mjs'),{Picture}=await import('./post.mjs');
  const {develop}=await import('./grade.mjs'),{lookOf,plain,chapters}=await import('./looks.mjs'),{tracks}=await import('./tracks.mjs');
  const gpu=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true}),gl=gpu.getContext(),n=64;
  gpu.setDrawingBufferSize(n,n,1);
  const picture=new Picture(gpu,gpu.render.bind(gpu));
  picture.equip(true,false);
  // Every mixture of the channels, up to five times brighter than white.
  const colour=(x,y)=>[x/63*2.4,y/63*1.2,(x+y)%16/15*5];
  const card=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:'void main(){vec2 p=floor(gl_FragCoord.xy);gl_FragColor=vec4(p.x/63.*2.4,p.y/63.*1.2,mod(p.x+p.y,16.)/15.*5.,1.);}'}));
  card.frustumCulled=false;
  const scene=new T.Scene();scene.add(card);
  const camera=new T.PerspectiveCamera(),sun=new T.Vector3(0,1,0),pixels=new Uint8Array(n*n*4);
  const decode=c=>c.map(x=>{const v=Math.min(1,x);return (v<=.04045?v/12.92:((v+.055)/1.055)**2.4)+Math.max(0,x-1)*2.27});
  const all=[['plain',plain],...tracks.map(track=>[track.id,lookOf(track)]),...chapters.map(([at,look])=>['story '+at,look])],worst={};
  for(const [name,look] of all)for(const rush of [0,1e-4]){
   // With the lens the same picture takes one step more. It has to look the same.
   picture.lens.rush=rush;if(rush)picture.lens.forget();
   picture.grade(look);picture.draw(scene,camera,sun);
   gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
   let most=0;
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const should=develop(decode(colour(x,y)),look,Math.hypot((x+.5)/n-.5,(y+.5)/n-.5)*1.4142);
    for(let i=0;i<3;i++)most=Math.max(most,Math.abs(pixels[(y*n+x)*4+i]-Math.min(1,should[i])*255));
   }
   worst[name+(rush?' through the lens':'')]=most;
  }
  if(!picture.deep||gl.getError())throw Error('no deep buffer, or a WebGL error');
  return worst;
 });
 assert.ok(Object.keys(worst).length>50);
 for(const [name,most] of Object.entries(worst))assert.ok(most<=2,name+' is '+most.toFixed(2)+' of 255 off');
 assert.deepEqual(said,[]);
});

test('High draws through a buffer, Low and Saver straight to the canvas, and nothing stays behind in '+engine,options,async t=>{
 const {page,said}=await pose(t);
 const seen=await page.evaluate(async stage=>{
  const {v,look,apart}=await (0,eval)('('+stage+')')('brisbane','low'),gpu=v.renderer,seen=[];
  let away=0;
  const target=gpu.setRenderTarget;
  gpu.setRenderTarget=function(to,...rest){if(to)away++;return target.call(this,to,...rest)};
  // Scenery further along brings its pictures piece by piece while the rider waits. Count
  // once that is over: from then on every change of quality has to come out even.
  for(let same=0,rounds=0,before=-1;same<2;){
   if(rounds++>20)throw Error('the number of pictures never settles');
   for(const quality of ['high','low']){v.resize(quality);look()}
   same=gpu.info.memory.textures===before?same+1:0;before=gpu.info.memory.textures;
  }
  let first;
  for(const quality of ['low','high','saver','high','low']){
   v.resize(quality);away=0;
   const pixels=look(),kept=gpu.info.memory.textures,{main}=v.picture;
   first??=pixels;
   seen.push({quality,away,kept,buffer:!!main,effects:v.extras.count,lit:pixels.some((x,i)=>i%4<3&&x>200),...apart(first,pixels)});
  }
  return seen;
 },stage);
 const [low,high,saver,again,last]=seen;
 for(const plain of [low,saver,last]){
  assert.deepEqual([plain.away,plain.buffer,plain.effects,plain.lit],[0,false,0,true],JSON.stringify(plain));
 }
 for(const rich of [high,again]){
  assert.ok(rich.away>5&&rich.buffer&&rich.effects===3&&rich.lit,JSON.stringify(rich));
  assert.ok(rich.mean>8,'and one can tell');
 }
 assert.equal(last.kept,low.kept,'every buffer is given back');
 assert.equal(again.kept,high.kept);
 assert.equal(last.mean,0,'and Low looks as it did');
 assert.deepEqual(said,[]);
});

test('a card that cannot draw into the buffer shows a plain picture, never a black one, in '+engine,options,async t=>{
 const {page,said}=await pose(t);
 const seen=await page.evaluate(async stage=>{
  const {v,gl,look,apart}=await (0,eval)('('+stage+')')('brisbane'),rich=look();
  const calm=()=>{while(gl.getError());};
  // What High is without any of its effects, and the same with a buffer that has
  // no room for more than one sample. Both are made to fail by the driver itself.
  v.extras.set(0);v.equip();v.surfaces.brief(true,false);const plain=look();
  const smooth=gl.renderbufferStorageMultisample.bind(gl),texture=gl.texImage2D.bind(gl);
  const start=()=>{v.picture.free();v.picture.samples=null;v.surfaces.brief(false,false);v.extras.set(3);v.equip();v.draw(0,'grid',true)};
  gl.renderbufferStorageMultisample=(target,samples,format,...size)=>smooth(target,format===gl.RGBA16F?999:samples,format,...size);
  start();calm();
  const rough=look(),single={samples:v.picture.main?.samples,on:v.picture.on,flat:v.device.flat,fromRich:apart(rich,rough),fromPlain:apart(plain,rough)};
  gl.texImage2D=(target,level,format,...rest)=>{if(format!==gl.RGBA16F)texture(target,level,format,...rest)};
  start();
  // The very frame that finds out has to be right already.
  const pixels=new Uint8Array(plain.length);
  gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);calm();
  const none={on:v.picture.on,flat:v.device.flat,effects:v.extras.count,first:apart(plain,pixels),next:apart(plain,look())};
  v.resize('auto');none.auto=v.extras.count;v.resize('high');none.high=v.extras.count;
  return {single,none,way:apart(rich,plain)};
 },stage);
 const {single,none,way}=seen;
 assert.ok(way.mean>8,'one can tell the two apart');
 assert.deepEqual([single.samples,single.on,!!single.flat],[0,true,false],JSON.stringify(single));
 // The effects are all there. Only the edges are rougher, and this picture is small.
 assert.ok(single.fromRich.mean<single.fromPlain.mean/4,JSON.stringify(single));
 assert.deepEqual([none.on,none.flat,none.effects,none.auto,none.high],[false,true,0,0,0]);
 assert.deepEqual([none.first.mean,none.next.mean],[0,0],JSON.stringify(none));
 assert.deepEqual(said.filter(x=>!/INVALID|WebGL|GL_|framebuffer/i.test(x)),[]);
});

test('Auto fades from the full light to the plain picture without a jump in '+engine,options,async t=>{
 const {page,said}=await pose(t);
 const steps=await page.evaluate(async stage=>{
  const {v,look,apart}=await (0,eval)('('+stage+')')('valley'),steps=[];
  let last=look();
  const full=last;
  for(const name of ['depth','shade','glow'])for(const left of [.8,.6,.4,.2,.05,0]){
   v.extras[name]=left;
   if(!left)v.equip();
   const now=look();
   steps.push({name,left,...apart(last,now)});last=now;
  }
  return {steps,all:apart(full,last),on:v.picture.on};
 },stage);
 assert.equal(steps.on,false);
 assert.ok(steps.all.mean>8,'the way is long enough to be worth fading');
 for(const step of steps.steps){
  // A fifth of an effect a step is over four times what the game takes a frame.
  assert.ok(step.mean<9&&step.seen<.06,JSON.stringify(step));
  // The last of it leaves unseen, together with its buffers.
  if(!step.left)assert.ok(step.mean<2.5&&step.seen<.015,JSON.stringify(step));
 }
 assert.deepEqual(said,[]);
});

// The last step after that. There the materials change to their brief version, which
// was made ready on the way, so that nobody waits for a program in the middle of a race.
test('with no effect left Auto takes the brief materials, ready made and hardly seen, in '+engine,options,async t=>{
 const {page,said}=await pose(t);
 const seen=await page.evaluate(async stage=>{
  const {v,look,apart}=await (0,eval)('('+stage+')')('valley'),{programs}=v.renderer.info,wait=ms=>new Promise(done=>setTimeout(done,ms));
  // Here a processor that paints by itself counts as a graphics card. What the grid prepares
  // for the race has a test of its own, and would be counted here as well.
  v.backstage.step=()=>false;
  Object.assign(v.device,{software:false,touch:false});v.resize('auto');look();
  const {brief}=v.surfaces;let changed=null;
  v.surfaces.brief=(on,calm)=>{changed??={on,calm,programs:programs.length};brief(on,calm)};
  const start={programs:programs.length,effects:v.extras.count};
  for(let i=0;i<5;i++)look();
  start.idle=programs.length-start.programs;
  while(v.extras.shed());
  while(v.extras.fading)if(v.extras.fade(.1))v.equip();
  let last=look(),frames=1;
  for(;!changed&&frames<900;frames++){await wait(8);const now=look();if(changed)return {start,changed,frames,after:programs.length,step:apart(last,now),next:apart(now,look())};last=now}
  return {start,changed,frames};
 },stage);
 assert.equal(seen.start.effects,3);assert.equal(seen.start.idle,0,'a device that keeps up never makes them');
 assert.deepEqual([seen.changed?.on,seen.changed?.calm],[true,false],JSON.stringify(seen));
 assert.ok(seen.changed.programs>seen.start.programs,'the brief ones were made on the way');
 assert.equal(seen.after,seen.changed.programs,'and none in that very frame');
 assert.ok(seen.step.mean<3&&seen.step.seen<.03,JSON.stringify(seen));
 assert.equal(seen.next.mean,0);
 assert.deepEqual(said,[]);
});

test('High moves on after a visit to Low in '+engine,options,async t=>{
 const {page,said}=await pose(t);
 const seen=await page.evaluate(async stage=>{
  const {v,look,apart}=await (0,eval)('('+stage+')')('circuit');
  const at=clock=>{v.clock=clock;return look()};
  at(9);const later=at(14.3),still=at(9);
  v.resize('low');const low=at(9);
  v.resize('high');at(9);
  return {moves:apart(still,later),away:apart(still,low),back:apart(later,at(14.3)),first:apart(still,at(9))};
 },stage);
 assert.ok(seen.moves.mean>1,'something moves in these five seconds '+JSON.stringify(seen));
 assert.ok(seen.away.mean>5,'and Low looks different');
 for(const picture of [seen.back,seen.first])assert.ok(picture.mean<.3&&picture.seen<.002,JSON.stringify(seen));
 assert.deepEqual(said,[]);
});

test('a lost graphics context comes back with the same light in '+engine,options,async t=>{
 const {page,said}=await pose(t);
 const back=await page.evaluate(async stage=>{
  const {v,gl,look,apart}=await (0,eval)('('+stage+')')('valley'),canvas=v.canvas;
  const before=look(),lose=gl.getExtension('WEBGL_lose_context');
  if(!lose)return null;
  const event=name=>new Promise(done=>canvas.addEventListener(name,done,{once:true}));
  const lost=event('webglcontextlost');lose.loseContext();await lost;
  // A frame that is due while the context is gone must not throw.
  v.draw(0,'grid',true);
  await new Promise(done=>setTimeout(done,60));
  const restored=event('webglcontextrestored');lose.restoreContext();await restored;
  v.water?.invalidate();
  // The game repaints once and then stands still until somebody goes on.
  return [apart(before,look()),apart(before,look())];
 },stage);
 if(!back){t.skip('This browser cannot lose a context on purpose');return}
 for(const picture of back)assert.ok(picture.mean<.6&&picture.seen<.004,JSON.stringify(back));
 assert.deepEqual(said.filter(x=>!/context lost|context restored|CONTEXT_LOST/i.test(x)),[]);
});

// The title of a circuit in a small picture, for what depends on programs, not on pixels.
// `rest` leaves it up until everything behind it is ready. The hidden pictures in there are
// real. The visible ones in between would only take time. `late` drives a lap with every
// power-up, and says what was still built for it. Without a `rest` before that, a player who
// starts at once has only the lights on the grid: `hold` says for how many frames they burn.
const title=`async function title(){
 const [{Visuals},{buildCourse,tracks},{Race,items},{pilots}]=await Promise.all(['render','tracks','race','ships'].map(name=>import('./'+name+'.mjs')));
 const canvas=document.querySelector('canvas');canvas.style.width='240px';canvas.style.height='150px';
 const v=new Visuals(canvas),{renderer,backstage}=v,{render}=renderer,gl=renderer.getContext();
 // Here a processor that paints by itself counts as a graphics card.
 v.device.software=false;
 let course,at;
 const show=(id,quality)=>{
  v.resize(quality);course=buildCourse(tracks.find(track=>track.id===id));
  v.load(course);v.showroom(0);at=v.clock+2;
 };
 const look=()=>{
  v.clock=at;v.draw(0,'home',true);
  const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
  gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  const error=gl.getError();if(error)throw Error('WebGL error '+error);
  return pixels;
 };
 const apart=(a,b)=>{let sum=0;for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-b[i]);return sum/a.length};
 const rest=async(most=4000)=>{
  renderer.render=()=>{};
  let frames=0;
  for(;frames<most&&!(backstage.dressed&&backstage.fielded);frames++){v.draw(1/30,'home',true);await new Promise(done=>setTimeout(done))}
  renderer.render=render;
  return frames;
 };
 const late=async(places,options={},hold=1)=>{
  const known=new Set(renderer.info.programs),race=new Race(course,pilots,{pilot:0,...options}),size=known.size,built=[];
  const check=when=>{
   for(const program of renderer.info.programs)if(!known.has(program)){
    known.add(program);let who='the finished picture';
    v.scene.traverse(o=>{for(const m of [o.material,o.customDepthMaterial].flat())if(m&&[...renderer.properties.get(m).programs?.values()??[]].includes(program))who=(o.name||o.parent?.name||o.type)+(m===o.customDepthMaterial?', its shadow':'')});
    built.push(when+': '+who);
   }
  };
  // Against the clock you race your fastest ghost, here just ahead of you.
  v.grid(race,options.solo?Array.from({length:900},(_,i)=>[9+i*3,2]):null);
  for(let i=0;i<hold;i++){v.draw(1/60,'grid',true);if(hold>1)await new Promise(done=>setTimeout(done))}
  check('grid');
  for(let k=0;k<places;k++){
   race.time=5+k;
   race.racers.forEach((a,i)=>Object.assign(a,{s:course.length*k/places+(i?6+5*i:0),x:i%2?2.6:-2.6,speed:80,boost:k%3?0:.6}));
   race.me.x=0;race.me.item=Object.keys(items)[k%5];race.use(race.me);
   v.draw(1/60,'race',true);check('place '+k);
  }
  return {known:size,built};
 };
 return {v,gl,canvas,show,look,apart,rest,late};
}`;

test('what a race needs is built while the title is up, and nobody sees it happen, in '+engine,options,async t=>{
 const {page,said}=await pose(t);
 const seen=await page.evaluate(async title=>{
  const {show,look,apart,rest,late}=await (0,eval)('('+title+')')(),seen=[];
  for(const [id,quality] of [['valley','high'],['cloud','high'],['lagoon','low']]){
   show(id,quality);
   const before=look(),frames=await rest(),after=look();
   seen.push({id,quality,frames,title:apart(before,after),...await late(12)});
  }
  return seen;
 },title);
 t.diagnostic(seen.map(s=>s.id+' '+s.quality+' '+s.known+' programs in '+s.frames+' frames').join(', '));
 for(const s of seen){
  assert.deepEqual(s.built,[],s.id+' on '+s.quality);
  assert.ok(s.frames>1&&s.frames<4000&&s.known>20&&s.title<.3,JSON.stringify(s));
 }
 // The field is there from the first circuit on. Low wears other materials.
 assert.ok(seen[1].frames<seen[0].frames/2,JSON.stringify(seen));
 assert.deepEqual(said,[]);
});

test('a time trial, a duel and a start without waiting are ready when the lights go out, in '+engine,options,async t=>{
 const {page,said}=await pose(t);
 const seen=await page.evaluate(async title=>{
  const {show,look,rest,late}=await (0,eval)('('+title+')')(),seen={},trial={solo:true,laps:1};
  // Nobody has seen the title for longer than one frame.
  show('valley','high');look();seen.race=await late(12,{},110);
  show('cloud','high');look();seen.trial=await late(12,trial,110);
  show('lagoon','high');look();await rest();
  seen.duel=await late(12,{format:'duel',laps:2});seen.ghost=await late(12,trial,60);
  return seen;
 },title);
 t.diagnostic(Object.entries(seen).map(([name,s])=>name+': '+s.known+' programs, '+s.built.length+' more on the grid').join(', '));
 for(const [name,s] of Object.entries(seen))assert.deepEqual(s.built.filter(what=>!what.startsWith('grid')),[],name);
 assert.ok(seen.race.built.length>20,'nothing was there when that race began');
 assert.deepEqual(seen.duel.built,[]);
 assert.deepEqual(said,[]);
});

test('a context that is lost in the middle of all that begins again, in '+engine,options,async t=>{
 const {page,said}=await pose(t);
 const seen=await page.evaluate(async title=>{
  const {v,gl,canvas,show,look,apart,rest,late}=await (0,eval)('('+title+')')(),lose=gl.getExtension('WEBGL_lose_context');
  if(!lose)return null;
  show('valley','high');
  const before=look();await rest(60);
  const under={way:!!v.backstage.task,held:v.backstage.held.size};
  const event=name=>new Promise(done=>canvas.addEventListener(name,done,{once:true}));
  const lost=event('webglcontextlost');lose.loseContext();await lost;
  v.draw(1/30,'home',true);
  await new Promise(done=>setTimeout(done,60));
  const restored=event('webglcontextrestored');lose.restoreContext();await restored;
  v.water?.invalidate();
  const back=apart(before,look()),frames=await rest(),after=apart(before,look());
  return {under,back,frames,after,...await late(6)};
 },title);
 if(!seen){t.skip('This browser cannot lose a context on purpose');return}
 assert.ok(seen.under.way,'it was under way '+JSON.stringify(seen));
 assert.ok(seen.back<.6&&seen.after<.6&&seen.frames<4000,JSON.stringify(seen));
 assert.deepEqual(seen.built,[]);
 // As the race begins, Three lets go of the title's ship, of which the old context knew too.
 assert.deepEqual(said.filter(x=>!/context lost|context restored|CONTEXT_LOST|not belong to this context/i.test(x)),[]);
});

test('a phone starts without the costliest effects, a desk with all of them in '+engine,options,async t=>{
 const starts=[];
 for(const context of [{},{hasTouch:true,isMobile:true,deviceScaleFactor:2}]){
  const {page,said}=await pose(t,context);
  starts.push(await page.evaluate(async()=>{
   const {Visuals}=await import('./render.mjs'),v=new Visuals(document.querySelector('canvas'));
   const {device,extras}=v;
   return {...device,auto:extras.count,looksIn:v.picture.looksIn,on:v.picture.on,high:(v.resize('high'),v.extras.count)};
  }));
  assert.deepEqual(said,[]);
 }
 const [desk,phone]=starts;
 // Without a graphics card the processor paints, and Auto spares it everything.
 const plain=desk.software;
 assert.deepEqual([desk.touch,desk.auto,desk.looksIn,desk.on,desk.high],[false,plain?0:3,!plain,!plain,3]);
 assert.deepEqual([phone.touch,phone.auto,phone.looksIn,phone.on,phone.high],[true,plain?0:2,false,!plain,3]);
});
