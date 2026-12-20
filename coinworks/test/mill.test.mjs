import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Mill, STAGES, STAMPS, UPGRADES, STEP, R, MAX_AWAY, CHARGE, MECHANIC_STAGE, compact} from '../mill.mjs';

const load = state => new Mill({version:1,state:{started:true,seed:91,...state}});
const activeCoins = m => m.coins.reduce((sum,c)=>sum+c.count,0);

test('the loaded machine waits for input and only the grinder grants gold',()=>{
  const m=new Mill();
  const before=m.snapshot(0);
  m.advance(20);
  assert.equal(m.state.gold,0);
  assert.equal(m.rate,0);
  assert.deepEqual(m.coins,before.coins);
  for(const id of [...UPGRADES,'constructor','missing']) assert.equal(m.buy(id),false);
  m.tap();
  assert.equal(m.coins.length,before.coins.length+1);
  assert.equal(m.state.gold,0);
  m.advance(.7);
  assert.ok(m.state.gold>0 && m.state.gold<13);
  m.advance(8);
  assert.equal(m.state.gold,13);
  assert.equal(m.coins.length,0);
  assert.equal(m.buy('auto'),false);
  m.advance(19);
  assert.equal(m.state.gold,13);
});

test('eight taps earn the first motor at several cadences, then idle play clears the stage',()=>{
  for (const gap of [0,.073,.21,.49,1,2]) {
    const m=new Mill();
    for(let i=0;i<8;i++){m.tap();m.advance(gap);}
    m.advance(6);
    assert.equal(m.state.collected,18);
    assert.equal(m.state.gold,20);
    assert.equal(m.buy('auto'),true);
    assert.equal(m.rate,.5);
    assert.equal(m.state.gold,0);
    assert.equal(m.state.progress,18);
    assert.equal(m.coins.length,1);
    m.advance(1.99);
    assert.equal(m.state.produced,9);
    m.advance(.01);
    assert.equal(m.state.produced,10);
    m.advance(80);
    assert.equal(m.state.stage,2);
    assert.ok(m.state.gold>20);
    assert.equal(m.state.taps,8);
  }
});

test('special colours multiply value and only manual taps charge a shower',()=>{
  const m=load({});
  for(let i=1;i<=50;i++) {
    m.tap();
    if(i===CHARGE) assert.equal(m.state.shower,10);
    m.advance(.24);
  }
  m.advance(8);
  assert.equal(m.state.produced,50);
  assert.equal(m.state.collected,70);
  assert.equal(m.state.gold,45+4*3+8+20*3);
  assert.equal(m.events.filter(e=>e.type==='shower').length,2);
  assert.ok(m.buy('multi'));
  m.tap();
  assert.equal(m.coins.length,2);
  assert.equal(m.state.taps,51);
});

test('a motor stamps a coin once per floor and never charges twice on a bounce',()=>{
  const m=load({gold:24});
  const speed=m.speed(0);
  assert.ok(m.buy('top'));
  assert.ok(m.speed(0)>speed);
  const c=m.addCoin(60,m.board.rows[0].y-R,0,320,3);
  m.tick();
  assert.equal(c.worth,6);
  c.vy=260;
  m.tick();
  assert.equal(c.worth,6);
  m.advance(8);
  assert.equal(m.state.gold,6);
  assert.equal(m.events.filter(e=>e.type==='stamp').length,1);
});

test('falling behind an extended punch waits for the next stroke and pays at the grinder',()=>{
  const m=load({});
  const shelf=m.board.rows[1];
  m.phase[1]=.21;
  const c=m.addCoin(300,shelf.y-R,0,0,1);
  c.slide=false;
  c.age=12;
  m.advance(.15);
  assert.equal(c.floor,1);
  assert.equal(c.x,300);
  assert.equal(m.state.gold,0);
  m.advance(1.4);
  assert.ok(c.x<150);
  m.advance(4);
  assert.equal(m.state.gold,1);
  assert.equal(m.state.collected,1);
});

test('star bumpers promote gold to blue and blue to red once per crossing',()=>{
  for(const [kind,expected] of [[1,3],[3,8],[8,8]]){
    const m=load({stage:3});
    const pin=m.pins[0];
    const c=m.addCoin(pin.x,pin.y-15,80,230,kind);
    m.tick();
    assert.equal(c.kind,expected);
    assert.equal(c.worth,expected);
    assert.ok(c.vy<0);
    m.tick();
    assert.equal(c.worth,expected);
    assert.equal(m.events.filter(e=>e.type==='bump').length,1);
  }
});

test('save and reload preserve the entire moving pile, next shower, motion and upgrades',()=>{
  const m=load({stage:7,stamp:3,levels:[3,1,3,2,0,1],gold:600});
  for(let i=0;i<CHARGE;i++){m.tap();m.advance(.108);}
  assert.ok(m.coins.length>5);
  assert.ok(m.state.shower>0);
  const save=JSON.parse(JSON.stringify(m.snapshot(1234)));
  const copy=new Mill(save);
  assert.deepEqual(copy.snapshot(1234),save);
  m.advance(7.7);
  copy.advance(7.7);
  assert.deepEqual(m.snapshot(2000),copy.snapshot(2000));
});

test('bounded offline gold is independent of stage progress, auto-buy and the active pile',()=>{
  const noMotor=load({});
  assert.equal(noMotor.away(3600),0);
  const m=load({stage:7,levels:[1,2,2,1,2,3],autoBuy:true});
  m.tap();
  const coins=m.snapshot(1).coins;
  const each=4+1+2+4;
  assert.equal(m.away(-100),0);
  assert.equal(m.away(Number.NaN),0);
  assert.equal(m.away(1.75),0);
  assert.equal(m.away(.25),each);
  assert.equal(m.away(90000),each*MAX_AWAY/2);
  assert.equal(m.state.stage,7);
  assert.equal(m.state.progress,0);
  assert.deepEqual(m.state.levels,[1,2,2,1,2,3]);
  assert.deepEqual(m.coins,coins);
});

test('the mechanic respects unlock, explicit opt-in, affordability, timer and opt-out',()=>{
  const early=load({stage:MECHANIC_STAGE-1,gold:1000,autoBuy:true});
  early.setAutoBuy(true);
  early.advance(10);
  assert.equal(early.state.autoBuy,false);
  assert.equal(early.state.gold,1000);
  const m=load({stage:MECHANIC_STAGE,gold:50});
  m.advance(10);
  assert.equal(m.state.gold,50);
  m.setAutoBuy(true);
  m.advance(4-STEP);
  assert.equal(m.state.gold,50);
  m.tick();
  assert.equal(m.state.gold,30);
  assert.equal(m.rate,.5);
  m.advance(4);
  assert.equal(m.state.levels[3],1);
  const restored=new Mill(m.snapshot());
  assert.equal(restored.state.autoBuy,true);
  restored.setAutoBuy(false);
  const levels=[...restored.state.levels];
  restored.advance(90);
  assert.ok(restored.state.gold>40);
  assert.deepEqual(restored.state.levels,levels);
});

test('all six upgrades cap, show their final values and stop taking gold',()=>{
  const m=load({gold:10**11});
  for(const id of UPGRADES){
    let count=0;
    while(m.buy(id)) assert.ok(++count<30);
    assert.ok(count>=7);
    assert.equal(m.upgrade(id).price,null);
    assert.equal(m.upgrade(id).next,null);
    const balance=m.state.gold;
    assert.equal(m.buy(id),false);
    assert.equal(m.state.gold,balance);
  }
  assert.equal(m.cheapest(),null);
  assert.equal(m.rate,20);
  assert.equal(m.multi,8);
  assert.equal(compact(15000),'15K');
  assert.equal(compact(7102000),'7.1M');
});

test('invalid storage cannot load unsafe levels, dates, coins, stamps or positions',()=>{
  assert.equal(new Mill({version:9999,state:{gold:88}}).state.gold,0);
  const m=new Mill({version:1,state:{started:true,gold:-1,levels:[999,{},null,-2],stage:2,stamp:10,autoBuy:true},
    coins:[null,{x:Infinity},{x:'3',count:1}],phase:[null,1e3,-55]});
  assert.equal(m.state.stamp,1);
  assert.equal(m.state.gold,0);
  assert.equal(m.state.autoBuy,false);
  assert.deepEqual(m.state.levels,[15,0,0,0,0,0]);
  m.advance(2);
  assert.equal(m.state.produced,40);
  assert.ok(m.coins.every(c=>Number.isFinite(c.x+c.y)));
});

test('maximum load in every layout stays bounded and pays out every physical coin',()=>{
  for(const [index, board] of STAGES.entries()){
    const m=load({stage:index+1,levels:[15,20,7,20,20,20]});
    // Keep the layout under test through this whole soak.
    m.goal=1e6;
    let oldest=0;
    for(let i=0;i<120;i++){
      m.tap();m.advance(.125);
      assert.ok(m.coins.length<=108);
      oldest=Math.max(oldest,...m.coins.map(c=>c.age));
      assert.ok(m.coins.every(c=>Number.isFinite(c.x+c.y+c.worth)));
      assert.equal(m.state.collected+activeCoins(m)+m.state.shower,
        m.state.produced+Math.floor(m.state.taps/CHARGE)*10,board.name);
      m.events.length=0;
    }
    assert.ok(oldest<11.9,board.name);
    m.state.levels[0]=0;
    m.advance(10);
    assert.equal(m.coins.length,0,board.name);
    assert.equal(m.state.collected,8*120+20*15+60,board.name);
  }
});

test('from an empty wallet to all 12 stamps, hands off after Stage 3',()=>{
  const m=new Mill();
  const seen=new Set();
  let tapped=0, spent=0;
  for(let i=0;i<2400 && m.state.stage<=STAGES.length;i++){
    seen.add(m.board.name);
    if(m.state.stage<MECHANIC_STAGE) {
      m.tap();
      m.advance(.25);
      const next=m.cheapest();
      if (next?.canBuy) assert.ok(m.buy(UPGRADES[next.index]));
    } else {
      if (!tapped) {
        tapped=m.state.taps;
        assert.equal(m.state.autoBuy,false);
        m.setAutoBuy(true);
      }
      m.advance(1);
    }
    spent+=m.events.filter(e=>e.type==='upgrade').reduce((total,e)=>total+e.spec.price,0);
    assert.equal(m.state.gold+spent,m.state.earned);
    assert.equal(m.state.collected+activeCoins(m)+m.state.shower,
      10+m.state.produced+Math.floor(m.state.taps/CHARGE)*10);
    m.events.length=0;
  }
  assert.equal(seen.size,12);
  assert.equal(m.state.stage,STAMPS.length);
  assert.equal(m.state.taps,tapped);
  assert.ok(m.rate>=10);
  assert.equal(m.board.name,STAGES[0].name);
  assert.ok(m.goal>STAGES.at(-1).goal);
});
