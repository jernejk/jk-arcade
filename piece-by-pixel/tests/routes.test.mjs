import test from 'node:test';
import assert from 'node:assert/strict';
import {route,restore,guide,check,shiftDate,validKey,readJournal,bottleneck} from '../js/routes.js';

test('the warning detects islands, sealed wind exits and cul-de-sacs',()=>{
  assert.deepEqual(bottleneck(route('1'),[9,5,1,2]).cells,[0,4]);
  assert.equal(bottleneck(route('2'),[13,9]).reason,'Only one way in and out');
  assert.equal(bottleneck(route('21'),[10,4,3]).reason,'No exit');
  assert.equal(bottleneck(route('2'),[13,12,8,9]),null);
});

test('every prefix of 400 journeys and 400 daily deliveries is safe',()=>{
  for (let i=0;i<400;i++) for(const key of [String(i+1),shiftDate('2026-01-01',i)]) {
    const r=route(key);
    for(let j=1;j<=r.path.length;j++) assert.equal(bottleneck(r,r.path.slice(0,j)),null,key+' step '+j);
  }
});

test('edition 1 stays stable across reloads and time zones',()=>{
  assert.deepEqual(route('1').path,[9,5,4,0,1,2,3,7,6,10,11,15,14,13,12,8]);
  assert.deepEqual(route('2026-12-12').stops,[4,7,32,33,16,5]);
  assert.equal(shiftDate('2024-03-01',-1),'2024-02-29');
  for(const k of ['0','NaN','2026-02-30','__proto__','-2','1e3']) assert.equal(validKey(k),false);
});

test('2,000 journeys and 2,000 daily maps have legal covering paths',()=>{
  const daily=new Set();
  for(let i=1;i<=2000;i++){
    for(const key of [String(i),shiftDate('2026-01-01',i)]){
      const r=route(key);
      assert.deepEqual(restore(r,r.path),r.path);
      assert.equal(new Set(r.path).size,r.n*r.n);
      assert.equal(r.stops[0],r.path[0]);
      assert.equal(r.stops.at(-1),r.path.at(-1));
      assert.equal(new Set(r.walls).size,r.walls.length);
      for (const [index, dest] of Object.entries(r.winds)) {
        assert.ok(!r.stops.includes(+index));
        assert.equal(r.path[r.path.indexOf(+index)+1],dest);
      }
      // Check adjacency independently of the generator and the move validator.
      for (let j=1;j<r.path.length;j++) {
        const a=r.path[j-1], b=r.path[j];
        assert.equal(Math.abs(a%r.n-b%r.n)+Math.abs(Math.floor(a/r.n)-Math.floor(b/r.n)),1);
      }
      assert.equal(new Set(r.stops).size,r.stops.length);
      assert.ok(r.stops.every((v,j)=>!j || r.path.indexOf(v)>r.path.indexOf(r.stops[j-1])));
      if(r.daily) daily.add(JSON.stringify([r.stops,r.walls]));
    }
  }
  assert.equal(daily.size,2000);
});

test('a damaged journal preserves valid stamps, assisted replays and recoverable moves',()=>{
  const empty={seen:false,done:{},saves:{}};
  for (const raw of [undefined,'bad','true','42','[]','{"done":false,"saves":"bad"}']) {
    assert.deepEqual(readJournal(raw),empty);
  }
  const book=readJournal(JSON.stringify({
    seen:true,done:{1:2,2:9,'2026-02-29':2,'2026-12-12':1,other:2},
    saves:{1:{trail:[9,5,98],aided:true},2:null,3:{trail:'bad'}},
  }));
  assert.deepEqual(book.done,{1:2,'2026-12-12':1});
  assert.deepEqual(Object.keys(book.saves),['1']);
  assert.equal(book.saves[1].aided,true);
  assert.deepEqual(restore(route('1'),book.saves[1].trail),[9,5]);
  assert.deepEqual(readJournal(JSON.stringify(book)),book);
});

test('illegal moves, corrupt tails, rewind hint and a guided finish',()=>{
  const r=route('1');
  assert.ok(check(r,[9],10));
  assert.ok(check(r,[9],8));
  assert.deepEqual(restore(r,[9,5,99]),[9,5]);
  const trail=[9,13];
  const h=guide(r,trail);
  assert.equal(h.rewind,true);
  assert.equal(h.cell,9);
  trail.pop();
  while(trail.length<16){
    const step=guide(r,trail);
    assert.equal(check(r,trail,step.cell),'');
    trail.push(step.cell);
  }
});

test('a legal alternate route can be resumed, guided and delivered',()=>{
  const r=route('2');
  const trail=[13,12,8,9];
  assert.notDeepEqual(r.path.slice(0,trail.length),trail);
  assert.deepEqual(restore(r,trail),trail);
  while (trail.length<r.path.length) {
    const hint=guide(r,trail);
    assert.equal(hint.rewind,false);
    assert.equal(check(r,trail,hint.cell),'');
    trail.push(hint.cell);
  }
  assert.equal(trail.at(-1),r.stops.at(-1));
});

test('fences and wind exits constrain movement even on a partial trail',()=>{
  const r=route('13');
  const wall=r.walls[0];
  const a=Math.floor(wall/64), b=wall%64;
  assert.match(check({...r,winds:{}},[a],b),/fence/);
  assert.match(check(r,[4],3),/wind/);
  assert.equal(check(r,r.path.slice(0,r.path.indexOf(4)+1),10),'');
});
