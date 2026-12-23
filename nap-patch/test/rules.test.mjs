// Proves the shipped quilts: one answer each, and a way to reason it out without guessing.
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import test from 'node:test';
import {CATS, FABRICS, PER_ROOM, ROOMS, dress, twistsOf} from '../cast.js';
import {blend, dayFrom, dayNumber} from '../kit/store.js';
import {FIRST_NIGHT, nightQuilt, streak, weekday} from '../nights.js';
import {hint, look, model, rate, solutions, turn} from '../rules.js';
import {RULES, arrivals, mend, roomOpen, totals} from '../save.js';
import {explain} from '../words.js';

const levels = JSON.parse(readFileSync(new URL('../levels.json', import.meta.url), 'utf8'));
const journey = ROOMS.flatMap(room => levels.journey[room.id]), all = [...journey, ...levels.daily.flat(), ...levels.candle.flat()];
const middle = list => list.map(p => p.d).sort((a, b) => a - b)[Math.floor(list.length / 2)];

test('every quilt has one answer that can be reasoned out', () => {
  assert.equal(journey.length, 120);
  assert.deepEqual(levels.daily.map(list => list.length), Array(7).fill(52));
  assert.deepEqual(levels.candle.map(list => list.length), [60, 60, 60]);
  for (const p of all) {
    const m = model(p), name = p.id ?? p.r;
    assert.equal(p.r.length, p.n ** 2, name);
    assert.ok(m.patches <= FABRICS.length, name);
    assert.ok(look(m, p.s).done, name + ': the stored answer breaks a rule');
    assert.deepEqual(solutions(p, 2), [p.s], name + ' has another answer');
    assert.ok(rate(p).solved, name + ' needs a guess');
  }
  assert.equal(new Set(all.map(p => p.r + JSON.stringify([p.bowls, p.cukes, p.boxes, p.given, p.w]))).size, all.length, 'no quilt twice');
});
test('the climb: later rooms ask more, and a twist waits for its own room', () => {
  const rooms = ROOMS.map(room => levels.journey[room.id]);
  for (const list of rooms) assert.equal(list.length, PER_ROOM);
  assert.ok(middle(rooms[0]) < 12 && middle(rooms[4]) < middle(rooms[6]) && middle(rooms[6]) >= 35 && middle(rooms[8]) >= 55);
  for (const [i, room] of ROOMS.entries()) for (const p of rooms[i]) for (const twist of twistsOf(p)) assert.ok(ROOMS.findIndex(r => r.twist === twist) <= i, `${room.id}: ${twist} comes too early`);
  assert.ok(middle(levels.daily[6]) > 2.5 * middle(levels.daily[0]), 'Sunday is the big one');
  assert.ok(levels.candle.flat().every(p => p.d < 26), 'nothing hard while the candle burns');
});
test('turning a quilt keeps its answer', () => {
  for (const p of journey.filter((_, i) => i % 9 === 0)) for (let way = 0; way < 8; way++) {
    const q = turn(p, way);
    assert.ok(look(model(q), q.s).done);
    assert.deepEqual(solutions(q, 2), [q.s]);
  }
});
test('hints alone finish any quilt, always with words', () => {
  for (const p of journey.filter((_, i) => i % 5 === 2)) {
    const m = model(p), cats = new Set(m.given), crosses = new Set(), style = dress(p, m, CATS.map(cat => cat.id));
    for (let i = 0; !look(m, cats).done; i++) {
      assert.ok(i < 200, p.id + ' never ends');
      const step = hint(p, cats, crosses);
      assert.ok(step && step.why !== 'gift', p.id + ' runs out of reasons');
      assert.ok(explain(step, m, style).length > 12 && !/undefined|NaN/.test(explain(step, m, style)), p.id + ': ' + step.why);
      // Words about how many cats still need a place have to count them.
      if (step.left) { const g = m.groups[step.group], own = g.cells.filter(c => cats.has(c) || step.why === 'starve' && c === step.shut[0]).length; if (step.why !== 'inside' && step.why !== 'chain') assert.equal(step.left, g.need - own, p.id + ' miscounts: ' + explain(step, m, style)); }
      for (const c of step.cats) { assert.ok(p.s.includes(c), p.id + ' hints at a wrong square'); cats.add(c); }
      for (const c of step.shut) { assert.ok(!p.s.includes(c), p.id + ' crosses out the answer'); crosses.add(c); }
    }
  }
  // Mistakes come first.
  const p = journey[3], wrong = [...Array(p.n ** 2).keys()].find(c => !p.s.includes(c));
  assert.deepEqual(hint(p, new Set([wrong]), new Set()).lift, [wrong]);
  assert.deepEqual(hint(p, new Set(), new Set([p.s[1]])).unpick, [p.s[1]]);
});
test('a quilt for every night, and none twice in two years', () => {
  const seen = new Set();
  for (let i = 0; i < 728; i++) {
    const day = dayFrom(dayNumber(FIRST_NIGHT) + i), p = nightQuilt(levels, day);
    assert.equal(p.id, 'night-' + day);
    assert.ok(look(model(p), p.s).done, day);
    seen.add(p.r + JSON.stringify([p.bowls, p.cukes, p.boxes]));
  }
  assert.equal(seen.size, 728);
  assert.equal(weekday('2026-12-23'), 2);
  assert.equal(streak({'2026-12-21': 1, '2026-12-22': 7}, '2026-12-23'), 2, 'today can still be sewn');
  assert.equal(streak({'2026-12-21': 1, '2026-12-23': 7}, '2026-12-23'), 1);
});
test('neighbouring patches never look alike, and the same quilt always looks the same', () => {
  const known = CATS.slice(0, 6).map(cat => cat.id);
  for (const p of journey) {
    const m = model(p), a = dress(p, m, known);
    assert.deepEqual(dress(p, m, known), a);
    assert.equal(new Set(a.cloth).size, m.patches);
    assert.ok(a.coats.every(id => known.includes(id)));
  }
});
test('the save survives anything', () => {
  for (const raw of [null, 7, 'x', [], {}, {v: 1}, {quilts: [], nights: 'no', met: {}, open: {a: 1}, set: null, room: 1e9}, {quilts: {'cupboard-1': 7, 'cupboard-99': 7, 'attic-2': 8, constructor: 3}, nights: {'2026-12-01': 3, '2026-13-01': 3}, candle: {best: -1, runs: NaN, total: Infinity}}]) {
    const save = mend(raw);
    assert.deepEqual(mend(JSON.parse(JSON.stringify(save))), save, 'mending twice changes nothing');
    assert.ok(save.met.length >= 6 && save.room >= 0 && save.room < ROOMS.length);
    totals(save);
    arrivals(save);
  }
  const mixed = mend({quilts: {'cupboard-1': 7, 'cupboard-99': 7, 'attic-2': 8}, nights: {'2026-12-01': 3, '2026-13-01': 3}});
  assert.deepEqual([mixed.quilts, mixed.nights], [{'cupboard-1': 7}, {'2026-12-01': 3}]);
  // Two tabs start from the same evening. One finishes a quilt, the other plays the candle.
  const was = {quilts: {'cupboard-1': 1}, candle: {best: 9, runs: 2, total: 20}, naps: {ginger: 4}, open: {'cupboard-2': {cats: [3], crosses: []}, 'cupboard-3': {cats: [1], crosses: []}}};
  const theirs = mend(was), mine = mend(was);
  Object.assign(theirs.quilts, {'cupboard-1': 5, 'cupboard-2': 7});
  delete theirs.open['cupboard-2'];
  theirs.naps.ginger = 6;
  Object.assign(mine.candle, {best: 14, runs: 3, total: 34});
  Object.assign(mine.naps, {ginger: 5, otter: 1});
  mine.quilts['cupboard-1'] = 3;
  const both = blend(theirs, mine, mend(was), RULES);
  assert.deepEqual([both.quilts, both.candle, both.naps, Object.keys(both.open)], [{'cupboard-1': 7, 'cupboard-2': 7}, {best: 14, runs: 3, total: 34}, {ginger: 7, otter: 1}, ['cupboard-3']]);
  assert.deepEqual(mend(both), both);
  // Eight quilts open the next room, and every cat can be earned.
  const some = many => mend({quilts: Object.fromEntries(journey.slice(0, many).map(p => [p.id, 7]))});
  assert.deepEqual([roomOpen(some(7), 1), roomOpen(some(8), 1), roomOpen(some(8), 2)], [false, true, false]);
  const rich = {...some(120), nights: Object.fromEntries(Array.from({length: 7}, (_, i) => [dayFrom(dayNumber(FIRST_NIGHT) + i), 7])), candle: {best: 60, runs: 1, total: 60}};
  assert.equal(rich.met.length + arrivals(rich).length, CATS.length);
});
test('everybody has a face, a voice and a place offline, and cats are only some of them', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8'), worker = read('sw.js'), sounds = read('sounds.js');
  assert.equal(CATS.length, 32);
  for (const key of ['id', 'name', 'line']) assert.equal(new Set(CATS.map(cat => cat[key])).size, CATS.length, 'a ' + key + ' twice');
  for (const cat of CATS) {
    assert.ok(existsSync(new URL(`../art/sleepers/${cat.id}.webp`, import.meta.url)), cat.id + ' has no picture');
    assert.ok(cat.tone.length === 3 && cat.line.length < 60, cat.id);
    assert.match(sounds, new RegExp(`\\n  ${cat.voice}: \\{files`), cat.id + ' has no voice');
  }
  // The worker keeps its own list, in the same order: the first six come with the first visit.
  assert.deepEqual([.../const COATS = \[(.*?)\]/.exec(worker)[1].matchAll(/'(\w+)'/g)].map(m => m[1]), CATS.map(cat => cat.id));
  const cats = CATS.filter(cat => cat.voice === 'meow');
  assert.ok(cats.length <= CATS.length / 4 && cats.filter(cat => cat.by === 0).length === 1);
});
