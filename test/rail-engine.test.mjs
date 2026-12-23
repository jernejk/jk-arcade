import test from 'node:test';
import assert from 'node:assert/strict';
import Rail from '../rail-engine.js';

const day = '2026-12-12';
const journals = [
  {history:{[day]:{best:0},4:{best:321},'2026-12-13':{best:13},'2024-02-30':{best:6},'2024-19-90':{best:16}}},
  {days:{[day]:{m:6,s:2}}},
  {done:{[day]:2,'2026-12-11':0}},
  {games:{[day]:{best:43},'2026-12-11':{best:0}}},
];
const trip=(id,car=0)=>({id,car,path:Rail.plan(id).guide});
const finish=(s,id,car=0)=>assert.equal(Rail.finish(s,trip(id,car),day,0),true);

test('bank each actual result once, including zero-point tides and ticket upgrades',()=>{
  const s=Rail.fresh(), original=JSON.stringify(journals);
  for(let i=0;i<4;i++) {
    assert.equal(Rail.collect(s,journals.slice(0,i+1),day),[1,1,2,2][i]);
    assert.equal(Rail.collect(s,journals.slice(0,i+1),day),0);
    assert.equal(Rail.account(s).available[i+1],true);
  }
  assert.deepEqual(s.stamps,{[day]:15});
  assert.equal(Rail.account(s).fuel,6);
  assert.equal(Rail.collect(s,journals,'2027-04-01'),1);
  assert.equal(Rail.collect(s,[],day),0);
  assert.equal(Rail.account(s).fuel,7);
  assert.equal(JSON.stringify(journals),original);
  assert.deepEqual(Rail.unpack(Rail.pack(s)),s);
});

test('a daily picture in the first Jewel Swap still earns the stamp, once',()=>{
  const first=Rail.sources.length-1,old=Array(first+1).fill(null),s=Rail.fresh();
  assert.deepEqual([Rail.sources[first].key,Rail.sources[first].stop],['jewel-swap:v3',1]);
  old[first]={daily:{[day]:{moves:6,stars:3},'2026-12-11':{moves:0,stars:3}}};
  assert.equal(Rail.stamp(old,1,day),'Sorted · ★★★');
  assert.equal(Rail.stamp(old,1,'2026-12-11'),false);
  assert.equal(Rail.collect(s,old,day),1);
  assert.deepEqual(s.stamps,{[day]:2});
  // The new edition's result for the same day changes the words, not the bank.
  old[1]=journals[1];
  assert.equal(Rail.stamp(old,1,day),'Made · ★★');
  assert.equal(Rail.collect(s,old,day),0);
  assert.equal(Rail.stamp([],1,day),false);
});

test('1,200 reproducible boards, all carriage effects, three stars and useful hints',()=>{
  const first=JSON.stringify(Rail.plan(0));
  const fingerprints=new Set();
  let water=0,locks=0,fixed=0;
  for(let n=0;n<1200;n++) {
    const id=n<120 ? n : Rail.total+Rail.random(n*72309)(Rail.limit);
    const b=Rail.plan(id),path=b.guide;
    if(id<Rail.total) fingerprints.add(JSON.stringify([b.start,b.end,b.rocks,b.stars,b.gift]));
    assert.ok(path.length>6);
    assert.equal(b.start%6,0);
    assert.equal(b.end%6,5);
    assert.equal(Rail.rating(b,path),3);
    for(let car=0;car<Rail.cars.length;car++) {
      assert.ok(Rail.validPath(b,path,car),'id '+id+' car '+car);
      assert.ok(Rail.left(b,path,car)>=0);
    }
    assert.ok(!Rail.validPath(b,[b.start,b.end],0));
    assert.ok(!Rail.validPath(b,[b.start,path[1],b.start],0));
    if(b.water.length) water++;
    if(b.lock>=0) locks++;
    if(Object.keys(b.fixed).length) fixed++;
    if(n>=100) continue;
    const car=n%Rail.cars.length;
    const current=[b.start];
    for(let j=0;j<60 && Rail.rating(b,current)<3;j++) {
      const i=Rail.suggest(b,current,car);
      assert.ok(Number.isInteger(i));
      if(current.includes(i)) current.splice(current.indexOf(i)+1);
      else current.push(i);
      assert.ok(Rail.validPath(b,current,car));
    }
    assert.equal(Rail.rating(b,current),3);
  }
  assert.equal(JSON.stringify(Rail.plan(0)),first);
  assert.equal(fingerprints.size,42);
  assert.ok(water>1000 && locks>450 && fixed>700);
});

test('hints keep the longest winnable stretch on dead ends with every carriage',()=>{
  for(let id=0;id<480;id++) {
    const b=Rail.plan(id);
    for(let car=0;car<Rail.cars.length;car++) {
      const random=Rail.random(1234+car*479+id),path=[b.start];
      for(;;) {
        const options=Rail.neighbours[path.at(-1)].filter(i=>!Rail.blocked(b,path,i,car));
        if(!options.length) break;
        path.push(options[random(options.length)]);
      }
      if(Rail.rating(b,path)===3) continue;
      const keep=path.indexOf(Rail.suggest(b,path,car))+1;
      assert.ok(keep>0 && keep<path.length);
      assert.ok(Rail.solve(b,path.slice(0,keep),car));
      assert.equal(Rail.solve(b,path.slice(0,keep+1),car),null);
    }
  }
});

test('there are several real first routes and a detour is optional',()=>{
  const b=Rail.plan(0);
  const express=[18,19,13,14,15,9,10,11];
  assert.ok(Rail.validPath(b,express,0));
  assert.equal(Rail.rating(b,express),1);
  assert.equal(Rail.rating(b,b.guide),3);
  assert.ok(Rail.left(b,express,0)>Rail.left(b,b.guide,0));
  const rewind=Rail.suggest(b,express,0);
  assert.equal(rewind,13);
  assert.ok(Rail.solve(b,express.slice(0,3),0));
  assert.equal(Rail.solve(b,express.slice(0,4),0),null);
  assert.equal(Rail.suggest(b,[18,19,25],0),19);
  const s=Rail.fresh();
  finish(s,0);
  assert.ok(Rail.finish(s,{...trip(0),path:express},day,3));
  assert.deepEqual(s.lines[0].path,b.guide);
  assert.equal(s.lines[0].season,0);
});

test('campaign can be completed entirely offline, with no stamps and no negative balance',()=>{
  const s=Rail.fresh();
  assert.equal(Rail.canBuild(s,3),false);
  for(let i=0;i<7;i++) for(const step of [0,2,1]) finish(s,i*6+step);
  assert.equal(Rail.account(s).posted,21);
  assert.ok(Rail.account(s).available[7]);
  assert.equal(Rail.finish(s,trip(3),day,1),false);
  for(let i=0;i<7;i++) for(const step of [4,3,5]) {
    const id=i*6+step;
    while(!Rail.canBuild(s,id)) {
      const n=s.excursions;
      assert.ok(n<98);
      finish(s,Rail.total+n);
      assert.ok(!Rail.finish(s,trip(Rail.total+n),day,1));
    }
    finish(s,id,7);
    finish(s,id);
    assert.equal(Rail.account(s).fuel,0);
  }
  assert.equal(s.excursions,98);
  assert.equal(Rail.account(s).posted,42);
  assert.deepEqual(Rail.unpack(Rail.pack(s)),s);
});

test('seeded calendars, gaps, journal retries, restores and branching choices reach all 42 lines',t=>{
  let maxDays=0;
  for(let seed=1;seed<=40;seed++) {
    const rng=Rail.random(seed*8701);
    let s=Rail.fresh();
    const daily=[{history:{}},{days:{}},{done:{}},{games:{}}];
    let i=0;
    while(Rail.account(s).posted<42 && i<180) {
      const day=new Date(Date.UTC(2026,10,1+i++)).toISOString().slice(0,10);
      if(!rng(4)) continue;
      const num=1+rng(4);
      const first=rng(4);
      for(let j=0;j<num;j++) {
        const k=(first+j)%4,book=Rail.stops[k].book;
        daily[k][book][day]=journals[k][book]['2026-12-12'];
      }
      assert.equal(Rail.collect(s,daily,day),num+Math.max(0,num-2));
      assert.equal(Rail.collect(s,daily,day),0);
      for(let turn=0;turn<1+rng(4);turn++) {
        const opts=Array.from({length:42},(_,j)=>j).filter(id=>!s.lines[id] && Rail.canBuild(s,id));
        if(!opts.length) break;
        const id=opts[rng(opts.length)];
        const car=Rail.account(s).available.map((b,i)=>b?i:0)[rng(8)];
        s.draft={id,car,path:Rail.plan(id).guide.slice(0,3)};s.car=car;
        s=Rail.unpack(Rail.pack(s));
        assert.ok(Rail.finish(s,trip(id,car),day,rng(4)));
        const balance=Rail.account(s).fuel;
        assert.ok(balance>=0);
        finish(s,id,car);
        assert.equal(Rail.account(s).fuel,balance);
      }
    }
    maxDays=Math.max(i,maxDays);
    assert.equal(Rail.account(s).posted,42);
    assert.ok(Rail.account(s).available.every(Boolean));
    assert.deepEqual(Rail.unpack(Rail.pack(s)),s);
  }
  t.diagnostic('40 completed calendars · max '+maxDays+' days including skipped dates');
});

test('strict backup schema rejects altered, unsafe or impossible state before applying anything',()=>{
  const s=Rail.fresh();finish(s,0);s.draft={id:1,path:[Rail.plan(1).start],car:0};
  const raw=Rail.pack(s);
  for(const invalid of [null, '', 'null', '[]', '{', raw.slice(0,-1),raw.replace('"game":','"bad":'),
    raw.replace('2026-12-12','2026-12-11'),'x'.repeat(Rail.maxFile+1),raw.replace('"version":1','"version":2'),
    raw.replace('"lines":{','"lines":{"__proto__":{"polluted":1},')]) assert.throws(()=>Rail.unpack(invalid));
  const bad=[
    x=>x.lines[0].path.push(44), x=>x.lines[0].path.reverse(), x=>x.lines[0].path.pop(),
    x=>x.lines[0].car=4,x=>x.lines[0].season=4,x=>x.lines[0].day='2024-02-31',
    x=>x.lines[3]=x.lines[0],x=>x.lines.constructor={},x=>x.stamps[day]=16,x=>x.stamps[day]=0,
    x=>x.stamps['<img onerror=confirm(1)>']=1,x=>x.last=42,x=>x.car='0',x=>x.excursions=-1,
    x=>x.excursions=1e30,x=>x.excursions=1.1,x=>x.draft.id=3,x=>x.draft.path=[0,0],x=>x.draft.path=null,
    x=>x.version=2,x=>x.tideline='fake',x=>x.lines[0].html='<img>',x=>x.draft.car=7,
  ];
  for(const change of bad) {
    const next=structuredClone(s);
    change(next);
    assert.throws(()=>Rail.pack(next),String(change));
  }
  assert.equal(({}).polluted,undefined);
  assert.deepEqual(Rail.unpack(raw),s);
});
