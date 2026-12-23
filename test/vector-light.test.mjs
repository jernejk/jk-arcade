import assert from 'node:assert/strict';
import test from 'node:test';
import {tracks} from '../vector-tide/tracks.mjs';
import {encode,roll,develop,knee} from '../vector-tide/grade.mjs';
import {looks,lookOf,eveningOf,plain,copy,blend,chapter,chapters} from '../vector-tide/looks.mjs';
import {extras,allowance,Extras} from '../vector-tide/power.mjs';
import {Visuals} from '../vector-tide/render.mjs';
import {Picture,samplesOf} from '../vector-tide/post.mjs';
import {Shade} from '../vector-tide/shade.mjs';
import {deckWet} from '../vector-tide/light.mjs';
import {PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';

const top=c=>Math.max(...c),luminance=c=>c[0]*.2126+c[1]*.7152+c[2]*.0722;

test('the shoulder leaves the picture alone up to its knee and never lets a lamp pass white',()=>{
 for(const c of [[0,0,0],[.18,.18,.18],[.7,.02,.4],[knee,knee,0]])assert.deepEqual(roll(c),c);
 let last=0;
 for(let v=0;v<40;v+=.05){
  const grey=roll([v,v,v]);
  assert.ok(grey[0]>=last&&grey[0]<=1,'brighter stays brighter at '+v);
  last=grey[0];
 }
 // A neon tube: the red one stays red when it burns, and turns pale only when it
 // is many times brighter than white.
 const spread=c=>1-Math.min(...c)/top(c);
 const tube=[1,.12,.3],times=k=>roll(tube.map(x=>x*k));
 assert.ok(spread(times(2))>.75,'a lamp keeps its hue');
 assert.ok(spread(times(8))<spread(times(2))-.2,'a glaring one whitens at its core');
 for(const k of [1,2,4,8,16]){
  const [r,g,b]=times(k);
  assert.ok(r>=b&&b>=g,'the order of the channels never turns');
 }
});

test('a picture at rest looks as it was painted',()=>{
 for(const c of [[0,0,0],[.004,.2,.5],[.18,.18,.18],[.05,.6,.78]]){
  const now=develop(c,plain,1);
  c.forEach((x,i)=>assert.ok(Math.abs(now[i]-encode(x))<1e-9));
 }
 // White gives up a little room to what is brighter than white, and stays white.
 const white=develop([1,1,1],plain);
 assert.ok(white[0]>.96&&white[0]===white[1]&&white[1]===white[2]);
});

// What a look may ask for. Beyond these the picture burns out, drowns or turns grey.
const ranges={heat:[1,3],disc:[1,6],spill:[0,.5],deck:[0,1],high:[15,75],turn:[-180,180],sun:[-.2,.8],sky:[-.4,.4],shade:[0,1],
 tint:[.3,1],road:[.8,2.2],contact:[0,1],haze:[0,3],glare:[0,2],shafts:[0,1],wet:[0,1],pools:[0,1],
 exposure:[.8,2],contrast:[.95,1.35],colour:[.6,1.35],edge:[0,.7],low:[.75,1.2],light:[.8,1.2]};
function sane(look,name){
 assert.deepEqual(Object.keys(look).sort(),Object.keys(ranges).sort(),name);
 for(const [key,[min,max]] of Object.entries(ranges)){
  const values=[look[key]].flat();
  assert.equal(values.length,Array.isArray(plain[key])?3:1,name+' '+key);
  for(const value of values)assert.ok(value>=min&&value<=max,`${name} ${key} ${value}`);
 }
}
// A grade may bend the greys, but it never turns them round, crushes the shade
// of the road or takes the white away. The screen cuts off what is above white.
const shown=(v,look)=>luminance(develop([v,v,v],look).map(x=>Math.min(1,x)));
function readable(look,name){
 let last=0;
 for(let v=0;v<=5;v+=1/64){
  const l=shown(v,look);
  assert.ok(l>last-.001,name+' at '+v);
  last=l;
 }
 assert.ok(shown(0,look)<.03,name+' has a black');
 assert.ok(shown(1,look)>.88,name+' has a white: '+shown(1,look));
 assert.ok(shown(.03,look)>.1,name+' keeps the road apart from black');
}

test('all 25 circuits have a look of their own, within sane bounds',()=>{
 assert.equal(tracks.length,25);
 assert.deepEqual(Object.keys(looks).sort(),tracks.map(t=>t.id).sort());
 const seen=new Set();
 for(const course of tracks){
  const look=lookOf(course);
  sane(look,course.id);readable(look,course.id);
  seen.add(JSON.stringify(look));
  assert.equal(look.heat>1&&look.shade>0&&look.spill>0,true,course.id+' gets lamps, a glow and shadows');
  const evening=eveningOf(course);
  if(evening){sane(evening,course.id+' in the evening');readable(evening,course.id+' in the evening')}
 }
 assert.equal(seen.size,25,'no two look the same');
 // A course that is not in the table, such as a guest's own, is lit as well.
 sane(lookOf({id:'someone-elses',night:true}),'unknown night');
 sane(lookOf({id:'someone-elses'}),'unknown day');
});

test('a look is a copy: what one race writes into it never reaches the next',()=>{
 const [first]=tracks,before=JSON.stringify(lookOf(first)),look=lookOf(first);
 blend(look,plain,look,0);look.low[0]=5;
 assert.equal(JSON.stringify(lookOf(first)),before);
 const own=copy(plain);own.tint[1]=0;
 assert.equal(plain.tint[1],1);
});

test('the light of the story glides from chapter to chapter without a jump',()=>{
 assert.equal(chapters[0][0],0);assert.equal(chapters.at(-1)[0],3);
 for(let i=1;i<chapters.length;i++)assert.ok(chapters[i][0]>chapters[i-1][0],'chapter '+i);
 for(const [at,look] of chapters){sane(look,'story '+at);readable(look,'story '+at)}
 const look=copy(plain),numbers=Object.keys(plain).filter(key=>typeof plain[key]==='number');
 let last=null;
 // About a metre of road per step.
 for(let p=0;p<=3;p+=.0002){
  chapter(look,p);
  const now=numbers.map(key=>look[key]).concat(look.low,look.light,look.tint,look.road);
  assert.ok(now.every(Number.isFinite));
  if(last)now.forEach((x,i)=>assert.ok(Math.abs(x-last[i])<.05,`${numbers[i]||'a tint'} jumps at ${p}`));
  last=now;
 }
 assert.ok(Object.is(chapter(look,99),look),'and it stays at the last one');
});

test('each quality and each device starts with what it can carry',()=>{
 assert.deepEqual(extras,['depth','shade','glow']);
 assert.equal(allowance('high'),3);
 assert.equal(allowance('high',{touch:true,software:true}),3,'who asks for it gets it');
 assert.equal(allowance('auto'),3);
 assert.equal(allowance('auto',{touch:true}),2,'no contact shading, shafts or reflections');
 for(const quality of ['low','saver'])assert.equal(allowance(quality,{touch:true}),0);
 assert.equal(allowance('auto',{software:true}),0);
 assert.equal(allowance('auto',{software:true,touch:true}),0);
 for(const quality of ['high','auto'])assert.equal(allowance(quality,{flat:true}),0,'nobody gets a black screen');
 const touch=new Extras(2);
 assert.deepEqual([touch.depth,touch.shade,touch.glow],[0,1,1]);
});

// The real adapt() on a renderer that only takes notes.
function device(count,quality='auto'){
 const notes=[],vis=Object.create(Visuals.prototype);
 return Object.assign(vis,{notes,quality,pixel:1,slow:0,device:{touch:count<3},extras:new Extras(count),
  equip(){notes.push('equip')},resize(){notes.push('pixel '+this.pixel.toFixed(2))}});
}
function drive(vis,dt,seconds,watch=()=>{}){
 for(let t=0;t<seconds;t+=dt){
  vis.adapt(dt);
  if(vis.extras.fade(dt))vis.equip();
  watch(vis);
 }
}

test('Auto fades out one effect after the other and only then makes the picture smaller',()=>{
 const vis=device(3),order=[],dt=1/30;
 let last={depth:1,shade:1,glow:1};
 drive(vis,dt,30,({extras:now,pixel})=>{
  for(const [i,name] of extras.entries()){
   const step=last[name]-now[name];
   assert.ok(step>=0&&step<=dt/.7+1e-9,name+' never pops');
   if(step&&!now[name]){
    order.push(name);
    for(const later of extras.slice(i+1))assert.equal(now[later],1,later+' waits for '+name);
   }
  }
  if(now.glow)assert.equal(pixel,1,'the picture keeps its size while an effect is left');
  last={depth:now.depth,shade:now.shade,glow:now.glow};
 });
 assert.deepEqual(order,['depth','shade','glow']);
 assert.deepEqual(vis.notes,['equip','equip','equip','pixel 0.84','pixel 0.71','pixel 0.59']);
 // A touch screen starts one step further on.
 const phone=device(2);
 drive(phone,dt,30);
 assert.deepEqual(phone.notes,['equip','equip','pixel 0.84','pixel 0.71','pixel 0.59']);
});

test('a device that keeps up keeps everything, and High is never touched',()=>{
 const smooth=device(3);
 drive(smooth,1/60,60);
 // One slow second, as when another program starts, is forgiven.
 drive(smooth,1/30,.6);drive(smooth,1/60,20);
 assert.deepEqual([smooth.extras.count,smooth.pixel,smooth.notes.length],[3,1,0]);
 for(const quality of ['high','low','saver']){
  const fixed=device(3,quality);
  drive(fixed,1/20,20);
  assert.deepEqual([fixed.extras.count,fixed.pixel],[3,1],quality);
 }
});

test('the next circuit tries one effect more than the last one could carry',()=>{
 const vis=device(3);
 drive(vis,1/30,30);
 assert.equal(vis.extras.count,0);assert.ok(vis.pixel<.6);
 for(const count of [1,2,3,3]){
  vis.resetBudget();
  assert.equal(vis.extras.count,count);
  assert.equal(vis.extras.fading,false,'behind the cut nothing has to fade');
  assert.equal(vis.pixel,1);
 }
 const phone=device(2);
 phone.resetBudget();
 assert.equal(phone.extras.count,2,'never more than it started with');
});

// A graphics card that only answers questions. `refuses` says which buffers it
// cannot draw into, by their samples and by the side that is asked.
function card({colour=[8,4,2],depth=[4,2],refuses=()=>false}={}){
 const gl={RENDERBUFFER:1,FRAMEBUFFER:2,SAMPLES:3,RGBA16F:4,RGBA8:5,DEPTH_COMPONENT24:6,FRAMEBUFFER_COMPLETE:7,lost:false,
  isContextLost:()=>gl.lost,
  getInternalformatParameter:(where,format)=>gl.lost?null:Int32Array.from(format===gl.DEPTH_COMPONENT24?depth:format===gl.RGBA16F?colour:[16]),
  checkFramebufferStatus:()=>gl.lost||refuses(bound.samples,side)?0:7};
 let bound=null,side='draw';
 const gpu={asked:0,extensions:{has:()=>true},capabilities:{maxSamples:16},shadowMap:{render(){}},
  getContext:()=>gl,getRenderTarget:()=>bound,getDrawingBufferSize:size=>size.set(...gpu.size),size:[640,360],
  setRenderTarget(target){bound=target;side='draw';gpu.asked++},
  properties:{get:()=>({__webglFramebuffer:'read'})},state:{bindFramebuffer(where,which){side=which}}};
 return gpu;
}

test('the picture asks for the samples of this very format, not for the general limit of the card',()=>{
 for(const [colour,depth,samples] of [[[8,4,2],[4,2],4],[[2],[8,4],2],[[8,4],[2,1],2],[[],[4],0],[[4],[],0]])
  assert.equal(samplesOf(card({colour,depth})),samples,`${colour} for colour, ${depth} for depth`);
});

test('a card that refuses the buffer gets one without smoothing, then a plain picture, and never a black one',()=>{
 const fits=what=>{const gpu=card(what),picture=new Picture(gpu,()=>{});picture.equip(true,true);return [picture.fit(),picture.main?.samples,picture,gpu]};
 assert.deepEqual(fits({}).slice(0,2),[true,4]);
 for(const side of ['draw','read'])
  assert.deepEqual(fits({refuses:(samples,asked)=>samples>0&&asked===side}).slice(0,2),[true,0],'smooth ones fail on the side to '+side);
 const [good,,picture,gpu]=fits({refuses:()=>true});
 assert.equal(good,false);
 assert.deepEqual([picture.main,picture.corner,picture.bloom.steps.length],[null,null,0],'nothing stays behind');
 assert.equal(gpu.getRenderTarget(),null,'and the canvas is what one draws to');
 // The renderer then goes on as on Low, whether one asked for High or left it to Auto.
 for(const quality of ['high','auto']){
  const vis=device(3,quality),done=[];
  Object.assign(vis,{picture,along:7,idle:2,scene:'scene',shine:s=>done.push('light at '+s),raise(){done.push('sun')},
   surfaces:{brief:(on,calm)=>done.push(`brief ${on}, calm ${calm}`),update:(...what)=>done.push('materials '+what.join())},
   renderer:{render:(scene,camera)=>done.push(scene+' by '+camera)}});
  vis.finish('camera');
  assert.deepEqual(done,['brief true, calm false','light at 7','sun','materials 2,0,camera','scene by camera']);
  assert.deepEqual([vis.extras.count,vis.extras.glow,allowance(quality,vis.device)],[0,0,0]);
 }
});

test('Auto prepares the brief materials while it can still wait, and takes them when no effect is left',()=>{
 const vis=device(3),done=[];
 let left=3,ready=false;
 Object.assign(vis,{picture:{lost:false},cam:'cam',scene:'scene',
  surfaces:{prepare(compile){compile('mesh '+left);return --left>0},brief:(on,calm)=>done.push(`brief ${on}, calm ${calm}`)},
  renderer:{compile:(...what)=>done.push(what.join()),info:{programs:[{isReady:()=>true},{isReady:()=>ready}]}}});
 const now=()=>{vis.simplify();return done.splice(0)};
 assert.deepEqual(now(),[],'a device that keeps up never gets them');
 vis.extras.shed();
 for(const name of ['mesh 3','mesh 2','mesh 1'])assert.deepEqual(now(),[name+',cam,scene'],'a few a frame, from the first effect on');
 left=1;now();left=1;
 vis.extras.shed();vis.extras.shed();
 assert.deepEqual(now(),['mesh 1,cam,scene'],'the glow still fades');
 while(vis.extras.fading)vis.extras.fade(.1);
 left=1;assert.deepEqual(now(),['mesh 1,cam,scene'],'a program is not ready yet');
 ready=true;left=1;
 assert.deepEqual(now(),['mesh 1,cam,scene','brief true, calm false']);
 // Whoever chooses a quality by hand gets that one and nothing else.
 for(const quality of ['high','low','saver']){vis.quality=quality;assert.deepEqual(now(),[],quality)}
 vis.quality='auto';vis.picture.lost=true;assert.deepEqual(now(),[],'not while the card is away');
});

test('a fresh budget brings the full materials back with the first effect',()=>{
 const vis=device(3),done=[];
 vis.extras.set(0);vis.surfaces={brief:(...what)=>done.push(what.join())};
 vis.resetBudget();vis.resetBudget();
 assert.deepEqual([vis.extras.count,done],[2,['false','false']]);
 const weak=device(0);
 weak.device.software=true;weak.surfaces=vis.surfaces;done.length=0;weak.resetBudget();
 assert.deepEqual([weak.extras.count,done],[0,['true']],'but not where there is no effect at all');
});

test('a buffer is built once per size, and anew after the graphics context was lost',()=>{
 const gpu=card(),picture=new Picture(gpu,()=>{}),gl=gpu.getContext();
 picture.equip(true,false);picture.fit();
 const {main}=picture,asked=gpu.asked;
 for(let i=0;i<5;i++)assert.ok(picture.fit());
 assert.ok(picture.main===main&&gpu.asked===asked,'a frame asks the card nothing');
 gpu.size=[320,180];picture.fit();
 assert.deepEqual([picture.main.width,picture.main.height,picture.main.samples],[320,180,4]);
 // A context that is gone refuses everything. That says nothing about the card.
 // The news of it may come a frame late.
 gl.lost=true;gpu.size=[640,360];
 assert.ok(picture.fit());
 picture.lose();
 assert.equal(picture.main,null);
 const vis=device(3,'high');
 Object.assign(vis,{picture});
 vis.finish('camera');picture.rehearse('scene','camera');
 assert.deepEqual([picture.main,vis.extras.count],[null,3],'nothing is drawn, built or given up meanwhile');
 gl.lost=false;picture.restore();
 assert.ok(picture.fit()&&picture.main.samples===4);
});

// Shadow maps on a card like that. True when the wide one is drawn with this frame.
function shadows(){
 const gpu=card(),shade=new Shade(gpu),camera=new PerspectiveCamera(),sun=new Vector3(1,2,1),area=reach=>({centre:new Vector3(),reach});
 return {gpu,shade,fresh(){shade.aim(camera,sun,area(40),area(200),64);return shade.far.age===0}};
}
test('the wide shadows are drawn anew after a lost context and for every still picture',()=>{
 const {gpu,shade,fresh}=shadows();
 assert.deepEqual(Array.from({length:10},fresh),[true,false,false,false,false,false,false,false,true,false],'every eighth frame of a race');
 gpu.shadowMap={render(){}};
 assert.equal(fresh(),true,'a new shadow renderer has drawn nothing yet');
 assert.equal(fresh(),false);
 // The real finish(): the first picture of a moment, then a photo of the same one.
 const vis=device(3),renewed=[];
 Object.assign(vis,{seen:lookOf(tracks[0]),scene:{fog:{color:{}}},sky:{uniforms:{sunColor:{}}},sun:{},still:false,glass(){},
  picture:{fit:()=>true,breathe(){},grade(){}},shade:{renew:()=>renewed.push(1),aim(){},with(){}}});
 const camera={updateMatrixWorld(){}};
 vis.finish(camera);assert.equal(renewed.length,0,'a race has no time for that');
 vis.finish(camera);assert.equal(renewed.length,1,'a photo has');
 vis.still=false;vis.finish(camera);assert.equal(renewed.length,1);
 assert.equal(fresh(),false);shade.renew();assert.equal(fresh(),true);
});

test('a road that began with a mirror stays dry without it, one that never had any gets its sheen',()=>{
 const course=tracks.find(track=>track.id==='valley');
 const road=(count,deep=true)=>{
  const uniform=()=>({value:0}),vis=device(count);
  return Object.assign(vis,{course,look:lookOf(course),faded:copy(plain),evening:null,picture:{deep},sky:{uniforms:{heat:uniform(),below:uniform()}}});
 };
 const wet=vis=>{vis.shine(0);return deckWet[0]};
 const desk=road(3);
 assert.ok(wet(desk)>.5);
 for(let last=1;desk.extras.count;desk.extras.shed())for(let i=0;i<30;i++){
  const now=wet(desk);
  assert.ok(now>0&&now<=last,'it only ever dries');last=now;
  desk.extras.fade(1/30);
 }
 assert.ok(wet(desk)>0&&wet(desk)<1e-5);
 desk.extras.set(0);assert.equal(wet(desk),0,'the next circuit may start with the sheen');
 for(const plain of [road(2),road(1),road(0),road(3,false)])assert.equal(wet(plain),0);
});

test('another circuit lets go of the crew of the last one, and with it of the whole old scene',()=>{
 const vis=Object.create(Visuals.prototype),crew={clear(){},traverse(){}};
 let lamps=4;
 Object.assign(vis,{crew,hero:{},objects:[{}],ghost:{},pickups(){},shipRehearsal(){},fx:Object.assign(()=>{},{free(){lamps=0}}),race:{},showID:3});
 vis.clear();
 assert.equal(lamps,0,'its lamps know the ships as well');
 assert.deepEqual([vis.hero,vis.objects,vis.ghost,vis.pickups,vis.shipRehearsal,vis.fx,vis.race,vis.showID],[null,[],null,null,null,null,null,-1]);
});
