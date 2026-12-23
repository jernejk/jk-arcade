// The rules, the pieces, the days and the save. Node is enough for all of it.
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import test from 'node:test';
import {BURST, COLUMN, FLIGHT_TICKS, GEODE, MOTH, PEARL, PRISM, RAYS, ROW, SWAP_TICKS, Tray, best, replay, simple, sparklesFor} from '../rules.js';
import {COLLECTIONS, HIGH, SHAPES, WIDE, jobOf, needOf, rosette, spell, unspell} from '../pieces.js';
import {FIRST_DAY, ROUND, WEEK, daily, marksOf, number, run, weekday} from '../days.js';
import {EACH, METAL, OPENS, RULES, idOf, isOpen, isPiece, mend, packLog, totals, unpackLog} from '../save.js';
import {blend, dayFrom, dayNumber} from '../kit/store.js';
import {seeded} from '../kit/motion.js';
import {play} from '../tools/bots.mjs';

const read = name => readFile(new URL('../' + name, import.meta.url), 'utf8');
const book = JSON.parse(await read('pieces.json')), {marks} = JSON.parse(await read('days.json'));
const pieces = COLLECTIONS.flatMap((c, n) => Array.from({length: EACH}, (_, i) => ({c, n, i, id: idOf(n, i), ...book[c.id][i]})));

// A tray exactly as drawn. a to g are the seven colours, P a pearl, * a prism, o a geode and . a hole.
const LETTERS = {a: 0, b: 1, c: 2, d: 3, e: 4, f: 5, g: 6, P: PEARL, '*': PRISM, o: GEODE};
function drawn(rows, more = {}) {
  const t = new Tray({need: [40, 40, 40, 40, 40, 40, 40, 0], width: rows[0].length, height: rows.length, shape: rows.map(r => r.replace(/[^.]/g, '#')), ...more});
  rows.forEach((row, y) => [...row].forEach((letter, x) => { if (letter === '.') return; const j = t.grid[y * t.w + x] = t.jewel(LETTERS[letter]); if (letter === 'o') j.hp = 2; }));
  return t;
}
// Five colours in a pattern where nothing matches, with some cells painted over: {'3,4': 'a'}.
const field = (over, more) => drawn(Array.from({length: 8}, (_, y) => Array.from({length: 8}, (_, x) => over[x + ',' + y] ?? 'cdefg'[(x + 2 * y) % 5]).join('')), more);
const at = (x, y) => y * 8 + x;
// Steps on and collects what happened. With `until` it stops at the first event of that kind.
function watch(t, ticks, until) {
  const seen = [];
  for (let i = 0; i < ticks; i++) { t.step(); seen.push(...t.events.splice(0)); if (until && seen.some(e => e.type === until)) break; }
  return seen;
}
const rest = t => { const seen = t.events.splice(0); for (let i = 0; i < 6000 && !(t.quiet && t.still); i++) { t.step(); seen.push(...t.events.splice(0)); } assert.ok(t.quiet, 'it never comes to rest'); return seen; };
const ids = (t, cells) => cells.map(c => t.grid[c].id).sort((a, b) => a - b);
const gone = seen => [...new Set(seen.filter(e => e.type === 'set' || e.type === 'dust').map(e => e.id))].sort((a, b) => a - b);
// The jewels that went before anything new could have landed and matched.
const firstWave = t => gone(watch(t, SWAP_TICKS + 46));

// ---------------------------------------------------------------- matching
test('three in a line go home, and a swap that lines up nothing is refused', () => {
  const t = field({'2,3': 'a', '3,3': 'a', '4,2': 'a'}), three = [t.grid[at(2, 3)].id, t.grid[at(3, 3)].id, t.grid[at(4, 2)].id];
  assert.equal(t.swap(at(0, 0), at(1, 0)), 'no');
  assert.equal(t.swap(at(0, 0), at(2, 0)), 'busy', 'only neighbours swap');
  assert.equal(t.swap(at(7, 0), at(0, 1)), 'busy', 'the end of a row is no neighbour of the next one');
  assert.deepEqual([t.moves, t.events.map(e => e.type)], [0, ['no']]);
  t.events.length = 0;
  assert.equal(t.swap(at(4, 2), at(4, 3)), 'yes');
  assert.deepEqual([t.moves, firstWave(t), t.need[0], t.set], [1, three.sort((a, b) => a - b), 37, 3]);
});
test('each shape leaves the right special where the finger ended', () => {
  const cases = [
    ['four with a finger going down', {'2,3': 'a', '3,3': 'a', '5,3': 'a', '4,2': 'a'}, [4, 2], [4, 3], COLUMN],
    ['four with a finger going across', {'3,1': 'a', '3,2': 'a', '3,4': 'a', '4,3': 'a'}, [4, 3], [3, 3], ROW],
    ['a corner', {'1,3': 'a', '2,3': 'a', '3,4': 'a', '3,5': 'a', '4,3': 'a'}, [4, 3], [3, 3], BURST],
    ['a T', {'2,3': 'a', '4,3': 'a', '3,4': 'a', '3,5': 'a', '3,2': 'a'}, [3, 2], [3, 3], BURST],
    ['a square', {'2,2': 'a', '3,2': 'a', '2,3': 'a', '4,3': 'a'}, [4, 3], [3, 3], MOTH],
    ['five', {'1,3': 'a', '2,3': 'a', '4,3': 'a', '5,3': 'a', '3,2': 'a'}, [3, 2], [3, 3], RAYS],
  ];
  for (const [what, over, from, to, fx] of cases) {
    const t = field(over), {id} = t.grid[at(...from)];
    assert.equal(t.swap(at(...from), at(...to)), 'yes', what);
    const made = watch(t, 60, 'made').find(e => e.type === 'made');
    assert.deepEqual([made?.fx, made?.cell, made?.id], [fx, at(...to), id], what);
    if (fx === RAYS) assert.equal(t.kindAt(made.cell) < 0 && made.kind, PRISM);
  }
});
test('a special that is matched takes what it promises', () => {
  const across = Array.from({length: 8}, (_, x) => at(x, 3)), down = Array.from({length: 8}, (_, y) => at(3, y)), near = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (Math.abs(x - 3) + Math.abs(y - 3) <= 2) near.push(at(x, y));
  for (const [fx, cells] of [[ROW, across], [COLUMN, [...down, at(2, 3), at(4, 3)]], [BURST, near]]) {
    // The swap brings the third jewel to (4, 3), so the cells are read after it.
    const t = field({'2,3': 'a', '3,3': 'a', '4,2': 'a'});
    t.grid[at(3, 3)].fx = fx;
    t.swap(at(4, 2), at(4, 3));
    const want = ids(t, cells);
    assert.deepEqual(firstWave(t), want, 'special ' + fx);
  }
});
test('a moth flies to a jewel that is needed and takes its neighbours along', () => {
  // Only sapphires are wanted, and there is one far corner full of them.
  const t = field({'2,3': 'a', '3,3': 'a', '4,2': 'a', '6,6': 'e', '6,5': 'c', '7,6': 'e'}, {need: [3, 0, 0, 0, 30, 0, 0, 0]});
  t.grid[at(3, 3)].fx = MOTH;
  t.swap(at(4, 2), at(4, 3));
  const off = watch(t, 40, 'moth').at(-1);
  assert.equal(off.cell, at(3, 3));
  assert.equal(t.grid[off.to].kind, 4, 'it lands on a sapphire');
  const seen = watch(t, FLIGHT_TICKS + 2, 'sting');
  assert.equal(seen.at(-1).cell, off.to);
});
test('two specials together do more than each alone', () => {
  const pair = (one, two, more = {}) => {
    const t = field(more), a = t.grid[at(3, 3)], b = t.grid[at(4, 3)];
    for (const [j, fx] of [[a, one], [b, two]]) { j.fx = fx; if (fx === RAYS) j.kind = PRISM; }
    assert.equal(t.swap(at(3, 3), at(4, 3)), 'yes');
    return t;
  };
  const cells = keep => Array.from({length: 64}, (_, i) => i).filter(i => keep(i % 8, i >> 3));
  let t = pair(ROW, ROW), want = ids(t, cells((x, y) => x === 4 || y === 3));
  assert.deepEqual(firstWave(t), want, 'two flares make a cross');
  t = pair(BURST, COLUMN); want = ids(t, cells((x, y) => Math.abs(x - 4) < 2 || Math.abs(y - 3) < 2));
  assert.deepEqual(firstWave(t), want, 'a flare and a burst make a thick cross');
  t = pair(BURST, BURST); want = ids(t, cells((x, y) => Math.abs(x - 4) + Math.abs(y - 3) < 5));
  assert.deepEqual(firstWave(t), want, 'two bursts reach twice as far');
  t = pair(MOTH, MOTH);
  assert.equal(watch(t, 60).filter(e => e.type === 'moth').length, 3, 'two moths bring a third');
  t = pair(MOTH, BURST);
  let seen = watch(t, SWAP_TICKS + FLIGHT_TICKS + 8);
  assert.deepEqual(seen.filter(e => ['moth', 'sting', 'fire'].includes(e.type)).map(e => [e.type, e.carry ?? e.fx]), [['moth', BURST], ['sting', BURST], ['fire', BURST]], 'a moth carries a burst');
  t = pair(RAYS, RAYS); want = ids(t, cells(() => true));
  assert.deepEqual(gone(watch(t, SWAP_TICKS + 70)).filter(id => want.includes(id)), want, 'two prisms take the whole tray');
  t = pair(RAYS, ROW); const {kind} = t.grid[at(3, 3)], same = cells((x, y) => t.grid[at(x, y)].kind === kind);
  seen = watch(t, SWAP_TICKS + 20);
  assert.deepEqual([seen.find(e => e.type === 'rays').cells.length, seen.find(e => e.type === 'rays').fx], [same.length - 1, ROW]);
  assert.ok(gone(rest(t)).length > 40, 'a prism turns a colour into flares');
});
test('a prism takes every jewel of the colour it is swapped with, but not a pearl', () => {
  const t = field({'3,3': '*', '5,5': 'P'}, {need: [9, 9, 9, 9, 9, 9, 9, 9]}), {kind} = t.grid[at(4, 3)];
  const all = ids(t, t.grid.map((_, i) => i).filter(i => t.grid[i].kind === kind || i === at(3, 3)));
  t.swap(at(3, 3), at(4, 3));
  assert.deepEqual(firstWave(t), all);
  const p = field({'3,3': '*', '4,3': 'P'}, {need: [9, 9, 9, 9, 9, 9, 9, 9]});
  assert.equal(p.swap(at(3, 3), at(4, 3)), 'no');
});

// ---------------------------------------------------------------- what makes a tray odd
test('a frozen jewel holds still, thaws at the first match and goes at the second', () => {
  const t = field({'2,3': 'a', '3,3': 'a', '4,2': 'a'}), cold = t.grid[at(3, 3)];
  cold.frost = 1;
  assert.equal(t.swap(at(3, 3), at(3, 2)), 'busy');
  t.swap(at(4, 2), at(4, 3));
  const seen = watch(t, SWAP_TICKS + 24);
  assert.deepEqual([seen.filter(e => e.type === 'thaw').map(e => e.id), cold.frost, t.grid[at(3, 3)], gone(seen).length], [[cold.id], 0, cold, 2]);
});
test('a geode opens at the second match beside it and gives three of what is needed most', () => {
  const t = field({'2,3': 'a', '3,3': 'a', '4,2': 'a', '3,4': 'o'}, {need: [5, 5, 5, 5, 5, 40, 5, 0]});
  t.swap(at(4, 2), at(4, 3));
  let seen = watch(t, SWAP_TICKS + 6);
  assert.deepEqual(seen.filter(e => e.type === 'crack').map(e => e.open), [false]);
  t.grid[at(3, 4)].hp = 1;
  const next = field({'2,3': 'a', '3,3': 'a', '4,2': 'a', '3,4': 'o'}, {need: [5, 5, 5, 5, 5, 40, 5, 0]});
  next.grid[at(3, 4)].hp = 1;
  next.swap(at(4, 2), at(4, 3));
  seen = watch(next, SWAP_TICKS + 24);
  const stone = seen.find(e => e.type === 'crack');
  assert.ok(stone.open);
  assert.deepEqual(seen.filter(e => e.type === 'set' && e.id === stone.id).map(e => e.kind), [5, 5, 5]);
});
test('pearls leave at the rim the tray is tipped to', () => {
  for (const way of [0, 1, 2, 3]) {
    const t = field({'4,4': 'P'}, {need: [9, 9, 9, 9, 9, 9, 9, 1]}), rim = [at(4, 7), at(0, 4), at(4, 0), at(7, 4)][way];
    // Put it on the last place of its lane.
    [t.grid[rim], t.grid[at(4, 4)]] = [t.grid[at(4, 4)], t.grid[rim]];
    t.pearls = 1;
    t.way = way;
    const seen = watch(t, 14);
    assert.deepEqual(seen.filter(e => e.type === 'set').map(e => [e.kind, e.cell]), [[PEARL, rim]], 'way ' + way);
  }
});
test('the tray tips every so many moves, a quarter turn at a time', () => {
  const t = new Tray({need: [90, 90, 90, 90, 90, 90, 0, 0], seed: 3, tips: 3}), ways = [];
  rest(t);
  for (let move = 1; move <= 12; move++) { t.swap(...t.swaps(1)[0]); for (const e of rest(t)) if (e.type === 'tip') ways.push([move, e.way]); }
  assert.deepEqual(ways, [[3, 1], [6, 2], [9, 3], [12, 0]]);
});
test('chameleons take the next colour that is still needed, once it is clear what the swap matched', () => {
  const t = field({'2,3': 'a', '3,3': 'a', '4,2': 'a', '7,7': 'c'}, {need: [40, 0, 40, 0, 40, 40, 40, 0]}), odd = t.grid[at(7, 7)];
  odd.mood = true;
  t.swap(at(4, 2), at(4, 3));
  assert.deepEqual(watch(t, SWAP_TICKS - 1).filter(e => e.type === 'mood'), []);
  assert.equal(odd.kind, 2);
  assert.deepEqual(watch(t, 1).map(e => e.type), ['match', 'mood']);
  assert.equal(odd.kind, 4, 'emeralds are not needed, so sapphire comes next');
  // The colour you see is the one that counts: this one lines up with two rubies as a ruby.
  const u = field({'2,3': 'a', '3,3': 'a', '4,2': 'a', '4,4': 'a'}), mood = u.grid[at(3, 3)];
  mood.mood = true;
  u.swap(at(4, 2), at(4, 3));
  assert.ok(gone(watch(u, SWAP_TICKS + 30)).includes(mood.id));
});
test('whatever else goes on in the tray, a swap that is taken makes its match', () => {
  // Quick fingers: a new swap every few steps, while other swaps, beams, moths and falling jewels are at work.
  const random = seeded(5);
  let swaps = 0, crowded = 0;
  for (let n = 0; n < 60; n++) {
    const {c, i, id, set} = pieces[n * 2 + 1], t = new Tray(jobOf(c, i, unspell(set), id + '.1')), due = [];
    for (let step = 0; step < 1500 && !t.over; step++) {
      t.step();
      const seen = t.events.splice(0);
      for (const {a, b, at} of due) if (at === t.tick) assert.ok(seen.some(e => e.type === 'match' && (e.cells.includes(a) || e.cells.includes(b))), `${id}: ${a} and ${b} matched nothing`);
      if (random() > .3) continue;
      const [a, b] = random.pick(t.swaps()) ?? [];
      if (a === undefined) continue;
      const one = t.grid[a], two = t.grid[b], pair = one.kind === PRISM || two.kind === PRISM || one.fx && two.fx, busy = !t.quiet;
      if (t.swap(a, b) === 'yes' && !pair) { swaps++; crowded += busy; due.push({a, b, at: t.tick + SWAP_TICKS}); }
    }
  }
  assert.ok(swaps > 2000 && crowded > 1800, `${swaps} swaps, ${crowded} of them in a crowd`);
});
test('two swaps never count on the same jewel', () => {
  // The second swap would take a jewel out of the line the first one is about to make.
  const t = new Tray(jobOf(COLLECTIONS[0], 0, unspell(book.garden[0].set), 'garden-1.398'));
  t.step();
  assert.equal(t.swap(9, 17), 'yes');
  watch(t, 5);
  assert.equal(t.swap(32, 33), 'busy');
  assert.equal(t.moves, 1);
  const seen = watch(t, SWAP_TICKS);
  assert.deepEqual(seen.filter(e => e.type === 'match').map(e => e.cells.sort((a, b) => a - b)), [[17, 25, 33]]);
});
test('a beam that waits for one swap does not wait for the others', () => {
  // The frozen jewel at 26 is part of a match on its way when the beam comes down. The match thaws it, and the beam
  // has to take it right then: a tick later it falls, and the beam would hit its empty place.
  for (const more of [false, true]) {
    const t = drawn(['defcdefg', 'fccefgde', 'defgaefg', 'fgaafgde', 'dbbgdefg', 'fgdbfgde', 'defgdaag', 'fgdefgda'], {need: [40, 40, 40, 40, 40, 40, 40, 0]}), cold = t.grid[26], swaps = [[0, 43, 35], [15, 3, 11], [21, 20, 28]];
    cold.frost = 1;
    t.grid[10].fx = COLUMN;
    if (more) swaps.push([26, 63, 55]);
    const seen = [];
    while (t.tick < 50) { for (const [when, a, b] of swaps) if (when === t.tick) assert.equal(t.swap(a, b), 'yes'); seen.push(...watch(t, 1)); }
    assert.ok(seen.some(e => e.type === 'thaw' && e.id === cold.id), 'the match thaws it');
    assert.ok(gone(seen).includes(cold.id), 'and the beam takes it, ' + (more ? 'with' : 'without') + ' a fourth swap');
  }
});
test('without a swap left the tray is stirred, and it costs nothing', () => {
  const t = drawn(['abcdefga', 'cdefgabc', 'efgabcde', 'gabcdefg', 'bcdefgab', 'defgabcd', 'fgabcdef', 'abcdefga']);
  assert.equal(t.swaps().length, 0, 'nothing to swap to begin with');
  const seen = rest(t);
  assert.equal(seen.filter(e => e.type === 'stir').length, 1);
  assert.ok(t.swaps().length > 0);
  assert.equal(t.moves, 0);
});
test('a finished colour leaves the tray and never comes back', () => {
  const t = field({'2,3': 'a', '3,3': 'a', '4,2': 'a'}, {need: [3, 0, 60, 60, 60, 60, 60, 0]});
  t.grid[at(0, 7)].kind = 0;
  t.grid[at(7, 7)].kind = 0;
  t.swap(at(4, 2), at(4, 3));
  const seen = rest(t);
  assert.deepEqual(seen.filter(e => e.type === 'colour').map(e => [e.kind, e.last]), [[0, false]]);
  assert.ok(seen.some(e => e.type === 'dust' && e.kind === 0), 'what is left of it goes too');
  assert.ok(!t.kinds.includes(0) && !t.grid.some(j => j?.kind === 0));
});

// ---------------------------------------------------------------- whole games
// Plays a piece with the best swap `skill` of the time, checks every step, and keeps the swaps.
function game(options, skill, seed = 'x') {
  const t = new Tray(options), random = seeded('test' + seed), log = [], events = [], sockets = new Set(), total = t.left;
  for (let ticks = 0, due = 0; !t.over; ticks++) {
    assert.ok(ticks < 60 * 600 && t.moves < 250, 'it ends');
    if (t.quiet && t.still) {
      for (const lane of t.lanes[t.way]) assert.notEqual(t.grid[lane.at(-1).cell]?.kind, PEARL, 'a pearl lies at the rim');
      const all = t.swaps(), pick = random() < skill ? best(t) : random.pick(all);
      assert.ok(pick, 'there is always a swap');
      if (t.swap(...pick) === 'yes') { log.push([t.tick, ...pick]); due = t.tick + SWAP_TICKS; }
    }
    t.step();
    if (t.tick === due) assert.ok(t.events.some(e => e.type === 'match' || e.type === 'together'), 'a swap that was allowed does something');
    for (const e of t.events.splice(0)) {
      events.push(e);
      if (e.type === 'set') { const socket = e.kind + '.' + e.n; assert.ok(!sockets.has(socket) && e.n < t.total[e.kind], 'socket ' + socket + ' is filled twice'); sockets.add(socket); }
    }
    assert.equal(t.need.reduce((a, b) => a + b, 0) + t.set, total);
    t.grid.forEach((j, i) => { if (j && !t.open[i]) assert.fail('a jewel in a hole'); });
    if (!t.pouring) assert.ok(t.grid.filter(j => j?.kind === PEARL).length <= 3 + (t.total[PEARL] - t.need[PEARL] < 0), 'too many pearls');
  }
  assert.deepEqual([sockets.size, t.left], [total, 0]);
  return {t, log, events};
}
test('the same swaps give the same game, and an unfinished piece plays back to where it was', () => {
  for (const [n, i] of [[0, 0], [2, 3], [5, 9], [8, 11], [9, 11]]) {
    const {c, set, name} = pieces.find(p => p.n === n && p.i === i), options = jobOf(c, i, unspell(set), 'same'), first = game(options, .6);
    const t = new Tray(options), events = [];
    for (const [tick, a, b] of first.log) { while (t.tick < tick) { t.step(); events.push(...t.events.splice(0)); } assert.equal(t.swap(a, b), 'yes'); }
    while (!t.over) { t.step(); events.push(...t.events.splice(0)); }
    assert.deepEqual(events.map(e => JSON.stringify(e)), first.events.map(e => JSON.stringify(e)), name);
    // Half way, through the four signs a swap is saved as.
    const half = first.log.slice(0, first.log.length >> 1), back = replay(options, unpackLog(packLog(half))), live = new Tray(options);
    for (const [tick, a, b] of half) { while (live.tick < tick) live.step(); live.swap(a, b); }
    while (!(live.quiet && live.still)) live.step();
    const seen = tray => JSON.stringify([tray.tick, tray.moves, tray.need, tray.way, tray.untilTip, tray.grid]);
    assert.equal(seen(back), seen(live), name + ' comes back as it was');
    const end = replay(options, first.log);
    assert.deepEqual([end.over, end.left, end.moves], [true, 0, first.log.length], 'left while the last jewels were in the air: it is finished');
    assert.equal(replay(options, [[0, 0, 63]]), null, 'nor has a swap that never was');
  }
});
test('all 120 pieces can be finished, by a sharp player and by one who just swaps', () => {
  for (const {c, i, set, id} of pieces) for (const skill of [1, .2]) {
    try { game(jobOf(c, i, unspell(set), 'end' + skill), skill); } catch (error) { error.message = `${id} at ${skill}: ${error.message}`; throw error; }
  }
});
test('and so can a week of days in every season', () => {
  for (let n = 0; n < ROUND; n += 5) { const {options} = daily(n); game(options, .7); }
});
test('three sparkles are there for a sharp player and one is there for everybody', () => {
  assert.deepEqual([1, 9, 10, 12, 13, 99].map(m => sparklesFor(m, [9, 12])), [3, 3, 2, 2, 1, 1]);
  for (const {id, par} of pieces) assert.ok(par.length === 2 && par[0] >= 5 && par[1] >= par[0] + 3 && par[1] < 63, id + ': ' + par);
  // Most sharp games of a piece reach its best mark. Seeds the marks were not measured with.
  let good = 0, games = 0;
  for (const {c, i, set, par} of pieces.filter(p => p.i % 4 === 1)) for (let g = 0; g < 4; g++) { games++; good += play(jobOf(c, i, unspell(set)), 'fair' + g, 1) <= par[0]; }
  assert.ok(good / games > .5, `${good} of ${games}`);
});
test('the first swap of the first piece is an easy one', () => {
  const {c, set} = pieces[0], t = new Tray(jobOf(c, 0, unspell(set), 'garden-1.398')), [a, b] = simple(t);
  t.swap(a, b);
  const match = rest(t).find(e => e.type === 'match');
  assert.equal(match.cells.length, 3);
  for (const cell of [a, b]) assert.ok(cell % 8 > 1 && cell % 8 < 6 && cell >> 3 > 1 && cell >> 3 < 6, 'in the middle');
});

// ---------------------------------------------------------------- the pieces
test('every piece is drawn the way its collection asks for', () => {
  assert.deepEqual(Object.keys(book), COLLECTIONS.map(c => c.id));
  assert.equal(new Set(pieces.map(p => p.name)).size, 120, 'no name twice');
  for (const {c, i, id, name, set} of pieces) {
    const stones = unspell(set), want = c.twist(i), need = needOf(stones), kinds = need.slice(0, 7).filter(Boolean).length;
    assert.equal(name, c.pieces[i], id);
    assert.equal(kinds, want.colours, id + ' colours');
    // The Eclipse is mostly dark, so it is the one small piece among the big ones.
    assert.ok(Math.abs(stones.length / want.stones - 1) < (id === 'sky-8' ? .31 : .15), `${id} has ${stones.length} stones, not ${want.stones}`);
    assert.ok(need.slice(0, 7).every(n => !n || n >= 3), id + ' has a colour nobody can match: ' + need);
    assert.ok(want.pearls ? Math.abs(need[PEARL] - want.pearls) < 5 && need[PEARL] : !need[PEARL], id + ' pearls ' + need[PEARL]);
    for (const s of stones) assert.ok(s.x - s.r > -4 && s.y - s.r > -4 && s.x + s.r < WIDE + 4 && s.y + s.r < HIGH + 4 && s.r >= 4, `${id}: a stone at ${s.x}, ${s.y}`);
    let tight = 9;
    for (let a = 0; a < stones.length; a++) for (let b = a + 1; b < stones.length; b++) tight = Math.min(tight, Math.hypot(stones[a].x - stones[b].x, stones[a].y - stones[b].y) / (stones[a].r + stones[b].r));
    // A stone may tuck under its neighbour, but never out of sight.
    assert.ok(tight > .54, `${id}: two stones share a place (${tight.toFixed(2)})`);
    assert.equal(spell(unspell(set)).length, set.length);
  }
});
test('the climb: more stones, more colours, and one new thing at a time', () => {
  const sizes = COLLECTIONS.map(c => [c.twist(0).stones, c.twist(EACH - 1).stones]);
  sizes.forEach(([from, to], n) => { assert.ok(to > from); if (n) assert.ok(from > sizes[n - 1][0] - 4 && to >= sizes[n - 1][1]); });
  const news = c => Object.keys(c.twist(EACH - 1)).filter(k => !['colours', 'stones'].includes(k) && c.twist(EACH - 1)[k]);
  assert.deepEqual(COLLECTIONS.slice(0, 9).map(news), [[], ['shape'], ['pearls'], ['frost'], [], ['tips'], ['pearls', 'shape'], ['geodes'], ['moods']]);
  // One line under the name has to fit the smallest phone.
  for (const c of COLLECTIONS) assert.ok(c.line.length <= 40, c.line);
  for (const [name, rows] of Object.entries(SHAPES)) { assert.ok(rows.length === 8 && rows.every(r => /^[.#]{8}$/.test(r)), name); assert.ok(rows.join('').replaceAll('.', '').length > 43, name); assert.ok(rows.every(r => r === [...r].reverse().join('')) , name + ' is lopsided'); }
});

// ---------------------------------------------------------------- the days
test('a new piece every day, the same for everybody, with a twist for each weekday', () => {
  assert.equal(number(FIRST_DAY), 0);
  assert.equal(number('2026-12-23'), 22);
  assert.equal(WEEK[weekday('2026-12-23')].name, 'Pearls', 'a Wednesday');
  assert.equal(number('2028-01-25'), 0, 'after sixty weeks the round starts over');
  const seen = new Set();
  for (let n = 0; n < ROUND; n++) {
    const {week, stones, options} = daily(n), key = spell(stones), [three, two] = marksOf(marks, n);
    assert.ok(!seen.has(key), 'day ' + n + ' looks like another one');
    seen.add(key);
    assert.equal(week, WEEK[(n + 1) % 7]);
    assert.equal(options.need.slice(0, 7).filter(Boolean).length, week.make.colours, 'day ' + n);
    assert.ok(options.need.slice(0, 7).every(v => !v || v >= 3), 'day ' + n + ': ' + options.need);
    assert.ok(Math.abs(stones.length / week.make.stones - 1) < .25, `day ${n}: ${stones.length} stones`);
    assert.ok(three >= 8 && two >= three + 3 && two < 63, `day ${n}: ${three} and ${two}`);
  }
  assert.equal(marks.length, ROUND * 2);
  assert.deepEqual(daily(77), daily(77));
  assert.ok(rosette('rush1', {colours: 5, stones: 44}).length > 30);
});
test('days in a row: today may still be open, and a gap starts over', () => {
  const days = {'2026-12-20': {}, '2026-12-21': {}, '2026-12-22': {}, '2026-12-18': {}};
  assert.deepEqual([run(days, '2026-12-22'), run(days, '2026-12-23'), run(days, '2026-12-24'), run({}, '2026-12-24')], [3, 3, 0, 0]);
});

// ---------------------------------------------------------------- the save
test('the save survives anything', () => {
  const fresh = mend(null);
  for (const junk of [undefined, 5, 'x', [], [1, 2], {made: 4, days: 'x', open: [], sum: null, rush: 7, told: {}, set: 3, room: -1}, {made: {'garden-1': {m: -4, s: 9}, 'garden-13': {m: 5, s: 3}, 'castle-1': {m: 5, s: 3}, __proto__: {m: 1, s: 1}}}, {room: 1.5}, {room: 99}, {set: {metal: 'wood', sfx: 'loud'}}, {days: {'2026-02-31': {m: 9, s: 3}, yesterday: {m: 9, s: 3}}}, {open: {'garden-2': {r: 3, log: '!!', f: [1]}, 'garden-3': {r: 3, log: 'AAAA', f: [1, 2]}}}]) assert.deepEqual(mend(junk), fresh, JSON.stringify(junk));
  const good = {v: 1, made: {'garden-1': {m: 7, s: 3}, 'legends-12': {m: 44, s: 1}}, days: {'2026-12-23': {m: 20, s: 2}}, open: {'garden-2': {r: 12, log: 'AABA', f: [1, 0, 2, 0, 0, 0, 0, 0]}}, rush: {best: 210, runs: 4}, sum: {jewels: 900, chain: 14, specials: 60}, told: ['learn', 'wings'], room: 3, set: {sfx: false, music: true, metal: 'rose'}};
  assert.deepEqual(mend(JSON.parse(JSON.stringify(good))), good);
  assert.deepEqual(mend({...good, extra: 1}), good);
  // Every piece may be half made, and a long summer of days too.
  const half = {r: 1, log: 'AABA', f: [0, 0, 0, 0, 0, 0, 0, 0]}, many = Object.fromEntries([...pieces.map(p => p.id), ...Array.from({length: 200}, (_, i) => dayFrom(dayNumber(FIRST_DAY) + i))].map(id => [id, half]));
  assert.equal(Object.keys(mend({open: many}).open).length, 320);
});
test('swaps are kept as four signs each', () => {
  const random = seeded('log'), log = [];
  for (let i = 0, tick = 0; i < 300; i++) { const a = random.int(64), way = random.pick([1, -1, 8, -8]); tick += random.int(900); log.push([tick, a, a + way]); }
  const text = packLog(log);
  assert.equal(text.length, 1200);
  assert.match(text, /^[\w-]+$/);
  assert.deepEqual(unpackLog(text), log);
  assert.deepEqual([unpackLog('AA!A'), unpackLog('AAAZ'), unpackLog('')], [[], [], []]);
});
test('two windows: the better result stays, counts add up, a finished piece stays finished', () => {
  const was = mend({made: {'garden-1': {m: 9, s: 2}}, sum: {jewels: 100, chain: 5, specials: 3}, rush: {best: 50, runs: 2}, open: {'garden-2': {r: 1, log: 'AABA', f: [0, 0, 0, 0, 0, 0, 0, 0]}}, told: ['learn']});
  const here = structuredClone(was), there = structuredClone(was);
  here.made['garden-1'] = {m: 7, s: 3}; here.sum.jewels += 60; here.sum.chain = 9; here.rush = {best: 80, runs: 3}; here.told.push('match'); here.room = 1;
  there.made['garden-1'] = {m: 8, s: 2}; there.made['garden-2'] = {m: 11, s: 1}; delete there.open['garden-2']; there.sum.jewels += 70; there.rush = {best: 70, runs: 3}; there.told.push('flare'); there.set.music = false;
  const both = mend(blend(there, here, was, RULES));
  assert.deepEqual([both.made, both.open, both.sum, both.rush, both.told, both.room, both.set.music], [{'garden-1': {m: 7, s: 3}, 'garden-2': {m: 11, s: 1}}, {}, {jewels: 230, chain: 9, specials: 3}, {best: 80, runs: 4}, ['learn', 'flare', 'match'], 1, false]);
});
test('eight pieces open the next case, and sparkles open the metals', () => {
  const data = mend({}), make = (c, many) => { for (let i = 0; i < many; i++) data.made[idOf(c, i)] = {m: 9, s: 2}; };
  assert.deepEqual([isOpen(data, 0), isOpen(data, 1)], [true, false]);
  make(0, OPENS - 1);
  assert.ok(!isOpen(data, 1));
  make(0, OPENS);
  assert.ok(isOpen(data, 1) && !isOpen(data, 2));
  data.days['2026-12-23'] = {m: 9, s: 3};
  assert.deepEqual([totals(data).sparkles, totals(data).made, totals(data).days, totals(data).rooms[0]], [19, 8, 1, {made: 8, sparkles: 16}]);
  METAL.forEach((m, i) => assert.ok(i === 0 ? m.at === 0 : m.at > METAL[i - 1].at));
  assert.ok(METAL.at(-1).at <= 120 * 3 - 40, 'the last metal is within reach without a single daily');
  assert.deepEqual(['garden-1', 'legends-12', 'garden-0', 'garden-13', 'x-1', ''].map(isPiece), [true, true, false, false, false, false]);
});

// ---------------------------------------------------------------- what ships
test('the worker keeps every file the game needs, and every sound has a source', async () => {
  let list;
  // Runs sw.js with stand-ins, just to read its two lists.
  new Function('importScripts', 'serveGame', await read('sw.js'))(() => {}, given => { list = given; });
  const files = [...list.core, ...list.rest], here = async (folder, pattern) => (await readdir(new URL('../' + folder, import.meta.url))).filter(f => pattern.test(f)).map(f => folder.replace('./', '') + f);
  assert.equal(new Set(files).size, files.length, 'nothing twice');
  const needed = ['classic.html', 'mothlight.html', ...await here('./', /\.(js|css|json|webmanifest)$/), ...await here('kit/', /\.js$/), ...await here('sounds/', /\.mp3$/), ...await here('art/', /\.png$/), ...await here('art/gold/', /\.webp$/), ...await here('fonts/', /\.woff2$/)].filter(f => !['sw.js', 'kit/sw-kit.js'].includes(f));
  assert.deepEqual(files.slice().sort(), needed.sort());
  const sources = await read('sounds/SOURCES.md');
  assert.ok((sources.match(/freesound\.org\/s\/\d+/g) ?? []).length > 40);
  assert.match(sources, /CC0/);
});
