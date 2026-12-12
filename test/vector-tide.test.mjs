import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Race, plan, step, layout } from '../vector-tide/race.mjs';
import { tracks, buildCourse, reverseCourse } from '../vector-tide/tracks.mjs';
import { pilots } from '../vector-tide/ships.mjs';
import { generate } from './vector-cache.cjs';

const root = new URL('../vector-tide/',import.meta.url);
const courses = tracks.map(buildCourse);
const routes = courses.flatMap(c => [c, reverseCourse(c)]);
const cruise = {steer:0,gas:1,brake:0,drift:false};

test('every direction follows a continuous right-handed 3D frame and the same road',()=>{
  assert.equal(new Set(pilots.map(p=>p.id)).size,8);
  assert.equal(new Set(tracks.map(t=>t.id)).size,12);
  for(const c of courses){
    const reverse=reverseCourse(c);
    assert.ok(c.length>2100);
    assert.ok(c.at(-0.01).p.distanceTo(c.at(c.length-.01).p)<.001);
    assert.ok(c.at(-.1).forward.dot(c.at(.1).forward)>.999);
    for(let i=0;i<c.count;i+=2){
      const s=i*c.step;
      const a=c.at(s,5,1.2),b=reverse.at(c.length-s,-5,1.2);
      assert.ok(a.p.distanceTo(b.p)<.001);
      assert.ok(a.up.dot(b.up)>.999 && a.forward.dot(b.forward)<-.999);
      assert.ok(Math.abs(a.curve+b.curve)<1e-6);
      assert.ok(Math.abs(a.curve)*a.width/2<.55);
      assert.ok(a.forward.clone().cross(a.up).dot(a.right)>.999);
    }
  }
});

test('the planner, boost gates and rolling power-ups stay in play in both directions',()=>{
  for(const c of routes){
    const {v,line}=plan(c);
    for(let i=0;i<c.count;i++){
      const j=(i+1)%c.count;
      assert.ok(v[i]>=53 && v[i]<=94);
      assert.ok(v[i]**2-v[j]**2<=90*c.step+.01);
      assert.ok(Math.abs(line[i])<c.widths[i]/2-3);
    }
    const features=layout(c);
    for(const g of features)assert.ok(Math.abs(g.x)+g.radius<c.at(g.s).width*.5);
    assert.ok(features.filter(g=>g.type==='pad').length>=8);
  }
});

test('all 24 racing routes finish with real steering, gains and rank ordering',()=>{
  for(const c of routes){
    const race=new Race(c,pilots,{level:1,laps:1,seed:728,assist:false});
    while(!race.done&&race.time<70)race.tick();
    assert.ok(race.done,c.id);
    assert.equal(race.me.times.length,1);
    assert.ok(race.me.finish>20);
    assert.equal(race.me.finish,race.me.times[0]);
    assert.equal(race.ladder.length,8);
    assert.ok(race.racers.some(a=>a.boosts>0));
    race.ladder.forEach((a,i)=>{
      assert.equal(a.rank,i+1);
      assert.ok(Math.abs(a.x)<c.at(a.s).width*.5);
      assert.ok(a.speed>=0 && a.speed<=121);
    });
  }
});

test('riding a rail cannot win Sport by just holding gas',()=>{
  for(const c of courses){
    const race=new Race(c,pilots,{level:1,laps:1,seed:371});
    while(!race.done&&race.time<90)race.tick(cruise);
    assert.ok(race.done&&race.me.rank>4,c.id);
  }
});

test('time trial input is repeatable without rivals, random boxes or held items',()=>{
  const r1=new Race(courses[0],pilots,{solo:true,seed:5});
  const r2=new Race(courses[0],pilots,{solo:true,seed:45});
  for(let i=0;i<1600;i++){
    const input={...cruise,steer:Math.sin(i/65),drift:i>750&&i<920};
    r1.tick(input);r2.tick(input);
    if(i%50===0){
      assert.equal(r1.me.x,r2.me.x);
      assert.equal(r1.me.s,r2.me.s);
      assert.equal(r1.me.item,null);
    }
  }
  assert.equal(r1.use(),false);
  for(let i=0;i<3/step;i++)r1.tick({...cruise,gas:0,brake:1});
  assert.equal(r1.me.speed,0);
});

test('item defence, cooldowns, immunity and boost charges apply once',()=>{
  const r=new Race(courses[0],pilots);
  const a=r.me,b=r.racers[4],c=r.racers[3];
  a.item='pulse';b.item='veil';
  assert.ok(r.use(b));assert.ok(r.use());assert.equal(r.use(),false);
  assert.equal(b.stun,0);assert.ok(c.stun>0);
  a.charge=100;
  assert.ok(r.boost(a));assert.equal(r.boost(a),false);assert.equal(a.charge,50);
  for(const item of ['comet','tow','flux']){
    a.item=item;
    assert.ok(r.use());assert.equal(r.use(),false);
  }
  assert.ok(a.boost>0&&a.tow>0&&a.magnet>0);
});

test('install identity and versioned offline inventory match this folder',()=>{
  const m=JSON.parse(readFileSync(new URL('manifest.webmanifest',root),'utf8'));
  assert.equal(m.scope,'./');
  assert.equal(m.id,'./');
  assert.equal(m.orientation,'any');
  const state=generate(undefined,true);
  assert.equal(state.changed,false);assert.equal(state.music,8);
});
