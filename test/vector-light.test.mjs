import assert from 'node:assert/strict';
import test from 'node:test';
import {tracks} from '../vector-tide/tracks.mjs';
import {encode,roll,develop,knee} from '../vector-tide/grade.mjs';
import {looks,lookOf,eveningOf,plain,copy,blend,chapter,chapters} from '../vector-tide/looks.mjs';
import {extras,allowance,Extras} from '../vector-tide/power.mjs';
import {Visuals} from '../vector-tide/render.mjs';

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
 exposure:[.8,2],contrast:[.95,1.35],colour:[.6,1.25],edge:[0,.7],low:[.75,1.2],light:[.8,1.2]};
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

test('all 24 circuits have a look of their own, within sane bounds',()=>{
 assert.equal(tracks.length,24);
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
 assert.equal(seen.size,24,'no two look the same');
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
