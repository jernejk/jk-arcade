import test from 'node:test';
import assert from 'node:assert/strict';
import { table, start, launch, kick, choose, step, preview, stars, catcher, finish, readBook, total } from '../src/trials.js';

function settle(run) {
  let steps = 0;
  while (run.ball) {
    step(run);
    assert.ok(++steps <= 840);
  }
}

test('all six tables can be crowned using the starting coin and keyboard increments', () => {
  const routes = [
    [78,192,78,42,192,42],
    [114,48,48,228,228,228],
    [156,66,234,114,234,234],
    [324,174,300,306,300,306],
    [216,120,120,126,126,126],
    [318,282,204,300,204,300],
  ];
  const book = readBook();
  routes.forEach((route,id) => {
    const run = start(table(id));
    for(const x of route) {
      if (run.shots === 3) {
        assert.equal(run.phase,'draft');
        launch(run);
        assert.equal(run.shots,3);
        choose(run,'net');
        assert.equal(catcher(run).width,112);
      }
      run.aim = x;
      launch(run);
      settle(run);
      assert.equal(new Set(run.hits).size,run.hits.length);
    }
    assert.equal(run.phase,'done');
    assert.ok(stars(run).every(Boolean));
    assert.equal(finish(book,run).gained,7);
    assert.equal(finish(book,run).gained,0);
    launch(run);
    assert.equal(run.shots,6);
  });
  assert.equal(total(book),18);
  assert.deepEqual(readBook(JSON.stringify(book)),book);
});

test('wind and each coin use the exact preview path without mutating the run', () => {
  for(let die=0;die<4;die++) {
    const run = start(table(5),die);
    const before = structuredClone(run);
    const dots = preview(run);
    assert.deepEqual(run,before);
    launch(run);
    for(let i=0;i<112 && run.ball;i++) {
      step(run);
      if(run.ball && i%5===0) assert.deepEqual(dots.shift(),[run.ball.x,run.ball.y]);
    }
    assert.equal(dots.length,0);
  }
});

test('kicks steer once per coin until the halfway boost', () => {
  const r = start(table(0),2);
  for (let n=1;n<=6;n++) {
    choose(r,'kick');
    launch(r);
    assert.equal(r.kicks,n<=3?1:2);
    kick(r,-1);
    assert.equal(r.ball.vx,-405);
    kick(r,1);
    assert.equal(r.ball.vx,n<=3?-405:405);
    assert.equal(r.kicks,0);
    settle(r);
  }
});

test('stars accumulate across attempts but crowns require one perfect run', () => {
  const r = start(table(0));
  const book = readBook('broken');
  assert.equal(finish(book,r),undefined);
  Object.assign(r,{phase:'done', score:5000});
  finish(book,r);
  Object.assign(r,{score:200,lit:[0,2,8],catches:1});
  finish(book,r);
  assert.deepEqual(book.records[0],{best:5000,mask:7,perfect:false});
  assert.equal(total(book),3);
  assert.equal(total(readBook('{"records":[{"mask":-1}]}')),0);
});

test('UTC daily is repeatable, separate and resets on the next date', () => {
  const book = readBook();
  for (const day of ['2026-12-12','2026-12-12','2026-12-13']) {
    const board = table(0,day);
    assert.deepEqual(board,table(0,day));
    assert.notDeepEqual(board,table(0,'2026-01-04'));
    const r = start(board,3);
    assert.equal(r.die,0);
    Object.assign(r,{phase:'done',score:day.endsWith('12')?9000:600});
    finish(book,r);
  }
  assert.equal(book.days,2);
  assert.equal(book.daily.best,600);
  assert.equal(total(book),0);
});

test('bad collection fields cannot prevent the campaign menu from loading', () => {
  const book = readBook('{"date":{"toString":0},"die":{"toString":0},"records":[{"mask":5}]}');
  assert.equal(book.date,'');
  assert.equal(book.die,0);
  assert.equal(total(book),2);
});

test('daily seed is stable and adjacent dates vary the base table', () => {
  const b = table(0,'2026-12-12');
  assert.deepEqual([b.id,b.wind,...b.pegs.map(p=>p.x)],
    [0,-16,85,183,281,62,129,220,305,83,170,261,72,138,210,305,93,173,283]);
  for (let month=0;month<24;month++) {
    const ids = new Set();
    for (let d=1;d<=28;d++) ids.add(table(0,new Date(Date.UTC(2026,month,d)).toISOString().slice(0,10)).id);
    assert.ok(ids.size>=4);
  }
});

test('two years of daily mints can be crowned with the Sun coin, arrow aim and timed drops', () => {
  for (let day=1;day<=730;day++) {
    const date = new Date(Date.UTC(2026,0,day)).toISOString().slice(0,10);
    const board = table(0,date);
    // Flight paths are independent of the cup. Scout each keyboard position once.
    const shots = [];
    for (let aim=30;aim<=330;aim+=6) {
      const probe = start(board);
      probe.aim = aim;
      launch(probe);
      const ball = probe.ball;
      settle(probe);
      shots.push({aim,ball,seals:probe.lit,points:probe.score-200*probe.lit.length-300*probe.catches});
    }
    const run = start(board);
    for (let j=0;j<6;j++) {
      if (j===3) choose(run,'net');
      const reach = catcher(run).width/2;
      const catchable = s => s.ball.y>=458 && Math.abs(s.ball.x-180)<116+reach-.5;
      // Prioritise fresh seals, then the catch quota, then points.
      const rank = s => s.seals.filter(i=>!run.lit.includes(i)).length*5000 + s.points +
        (catchable(s) ? (run.catches<board.catches ? 2500 : 300) : 0);
      const shot = shots.reduce((best,s)=>rank(s)>rank(best) ? s : best);
      if (catchable(shot)) {
        for (let wait=0;wait<550;wait++) {
          const cup = catcher({...run,clock:run.clock+shot.ball.age/120});
          if (Math.abs(cup.x-shot.ball.x)<=reach) break;
          step(run);
        }
      }
      run.aim = shot.aim;
      launch(run);
      settle(run);
    }
    assert.ok(stars(run).every(Boolean),date);
  }
});
