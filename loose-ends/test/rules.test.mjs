// The rules, the knots, the days and the save. Node is enough for all of it.
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import test from 'node:test';
import {BODIES, GLAZES, SHELVES} from '../bodies.js';
import {FIRST_DAY, ROUND, WEEK, number, run, weekday} from '../days.js';
import {bodyOf} from '../figure.js';
import {Guide} from '../guide.js';
import {edges, read, write} from '../level.js';
import {Body, EDGE, FLAT, Knot, ROOM, STEP, WALL, back} from '../rules.js';
import {ROPES} from '../ropes.js';
import {ALONE, DONE, OPENS, RULES, STRAIGHT, WINDINGS, buttons, further, idOf, isKnot, isOpen, mend, nextKnot, totals} from '../save.js';
import {Quick, solve} from '../solver.js';
import {blend, dayFrom, dayNumber} from '../kit/store.js';
import {rate, seeded} from '../tools/players.mjs';

const read_ = name => readFile(new URL('../' + name, import.meta.url), 'utf8');
const knots = JSON.parse(await read_('knots.json')), year = JSON.parse(await read_('days.json')), THINGS = SHELVES.flatMap(s => s.things);
const bodies = new Map(THINGS.map(on => [on, bodyOf(on)])), make = level => { const body = bodies.get(level.on); return new Knot(body, read(level, body)); };
const [RIGHT, UP, FRONT, LEFT, DOWN, BEHIND] = [0, 1, 2, 3, 4, 5];

// One flat slab, seven by five, to lay cords on by hand. `t(x, z)` is a tile of its top.
const slab = new Body([[0, 0, 0, 6, 0, 4]]), t = (x, z) => slab.tiles.findIndex(o => o.n === UP && o.x === x && o.z === z);
const cord = (kind, d, ...at) => ({kind, d, path: at.map(([x, z]) => t(x, z)), thick: false, twin: -1, lock: -1});
const table = (cords, line, more = {}) => new Knot(slab, {cords, line, pegs: 2, ...more});
const names = events => events.map(e => e.type).join(' ');
const state = k => [[...k.at], [...k.alive], k.left, k.spools.map(s => s && [s.n, s.kind, ...s.on]), [...k.pegs], k.next, [...k.log]];

// ---------------------------------------------------------------- the things
test('every tile of every figure leads somewhere and back again', () => {
  for (const [on, body] of bodies) {
    body.tiles.forEach((tile, i) => {
      for (let d = 0; d < 6; d++) {
        const e = i * 6 + d, j = body.to[e];
        if (d === tile.n || d === back(tile.n)) { assert.equal(j, -1); continue; }
        assert.ok(j >= 0, `${on}: tile ${i} has no neighbour`);
        assert.equal(body.to[j * 6 + back(body.turn[e])], i, `${on}: from ${j} back to ${i}`);
        assert.ok([FLAT, EDGE, WALL].includes(body.over[e]));
      }
    });
    assert.ok(body.tiles.filter(o => !o.tight).length > 100, `${on} is too small`);
  }
  assert.deepEqual([...bodies.keys()].sort(), Object.keys(BODIES).sort(), 'every figure stands on a shelf');
});
test('what is painted on a figure is painted on a face of it', () => {
  const side = {r: RIGHT, u: UP, f: FRONT, l: LEFT, b: BEHIND};
  for (const [on, {ink, boxes}] of Object.entries(BODIES)) {
    const {cells} = bodies.get(on), solid = p => cells.has(p.map(v => Math.floor(v)).join());
    for (const b of boxes) assert.ok(b[6] in GLAZES, `${on}: no glaze ${b[6]}`);
    for (const [shape, x, y, z, s, , , glaze] of ink) {
      assert.ok(glaze in GLAZES && side[s] !== undefined && ['disc', 'box', 'ring', 'smile'].includes(shape), `${on}: ${[shape, s, glaze]}`);
      const step = STEP[side[s]], near = [-.02, .02].flatMap(a => [-.02, .02].map(b => { let n = 0; return [x, y, z].map((v, k) => step[k] ? v : v + [a, b][n++]); }));
      assert.ok(near.some(p => solid(p.map((v, k) => v - step[k] * .5)) && !solid(p.map((v, k) => v + step[k] * .5))), `${on}: ${shape} at ${[x, y, z, s]} is not on a face`);
    }
  }
});

// ---------------------------------------------------------------- one cord at a time
test('a free cord goes onto a spool of its colour, and one in its way holds it', () => {
  const k = table([cord(0, RIGHT, [0, 0], [1, 0], [2, 0]), cord(1, FRONT, [4, 0], [4, 1], [4, 2])], [0, 1, 0]), events = [];
  assert.equal(k.blocker(0), 1);
  const was = state(k);
  assert.deepEqual(k.pull(0), {ok: false, why: 'blocked', by: 1, who: 0});
  assert.deepEqual(state(k), was, 'nothing has happened');
  assert.ok(k.pull(1, events).ok && k.pull(0, events).ok);
  assert.deepEqual([names(events), k.done, k.log, k.spools.map(s => s.on)], ['wind wind', true, [1, 0], [[0], [1], []]]);
  assert.deepEqual(k.pull(0), {ok: false, why: 'gone'});
});
test('three cords fill a spool, and the next one takes its colour off the pegs', () => {
  const row = z => cord(z < 3 ? 0 : 3, RIGHT, [2, z], [3, z], [4, z]), events = [];
  const k = table([row(0), row(1), row(2), row(3), row(4)], [0, 1, 2, 3]);
  k.pull(3, events);
  k.pull(4, events);
  assert.deepEqual([names(events), k.pegs], ['peg peg', [3, 4]]);
  events.length = 0;
  k.pull(0, events); k.pull(1, events); k.pull(2, events);
  assert.equal(names(events), 'wind wind wind full roll wind wind');
  assert.deepEqual([k.pegs, k.spools.map(s => [s.n, s.kind, s.on])], [[-1, -1], [[3, 3, [3, 4]], [1, 1, []], [2, 2, []]]]);
});
test('full pegs hold everything that has no spool, and nothing changes when they do', () => {
  const row = (z, kind) => cord(kind, RIGHT, [2, z], [3, z], [4, z]), k = table([row(0, 3), row(1, 3), row(2, 3), row(3, 0)], [0, 1, 2, 3]);
  k.pull(0); k.pull(1);
  const was = state(k);
  assert.deepEqual(k.pull(2), {ok: false, why: 'full'});
  assert.deepEqual(state(k), was);
  assert.deepEqual(k.moves(), [3], 'the one with a spool still goes');
  k.rewind(1);
  assert.deepEqual([k.log, k.pegs, k.left], [[0], [0, -1], 3]);
});
test('a wall stops a cord for good, a gold edge leads it on', () => {
  // A step: the back half is one higher.
  const steps = new Body([[0, 0, 0, 3, 0, 5], [0, 1, 0, 3, 1, 2]]), at = (x, y, z, n) => steps.tiles.findIndex(o => o.x === x && o.y === y && o.z === z && o.n === n), low = at(1, 0, 4, UP), high = at(1, 1, 1, UP);
  assert.deepEqual([steps.way(low, BEHIND).end, steps.way(low, BEHIND).on.length], [WALL, 1]);
  const off = steps.way(high, FRONT);
  assert.deepEqual([off.end, off.on.length], [EDGE, 1]);
  const run = edges(steps).find(r => r.both.includes(at(1, 1, 2, UP) * 6 + FRONT)), on = steps.way(high, FRONT, new Set(run.both));
  assert.equal(run.tiles.length, 4, 'a hem covers the whole edge');
  assert.deepEqual([on.end, steps.tiles[on.on[1]].n], [WALL, FRONT], 'down the step, where the lower half is in the way');
});
test('two that are tied together go together or not at all', () => {
  const a = {...cord(0, RIGHT, [2, 0], [3, 0], [4, 0]), twin: 1}, b = {...cord(1, RIGHT, [2, 1], [3, 1], [4, 1]), twin: 0}, c = cord(2, FRONT, [6, 1], [6, 2], [6, 3]), events = [];
  const k = table([a, b, c], [0, 1, 2]);
  assert.deepEqual(k.check(0), {ok: false, why: 'blocked', by: 2, who: 1});
  k.pull(2);
  assert.deepEqual([k.pull(1, events).both, names(events), k.done, k.log], [[0, 1], 'wind wind', true, [2, 1]]);
  // The first makes the room the second needs.
  const three = z => cord(0, RIGHT, [2, z], [3, z], [4, z]), d = {...three(2), twin: 3}, e = {...cord(3, RIGHT, [2, 3], [3, 3], [4, 3]), twin: 2}, last = table([three(0), three(1), d, e], [0, 1, 2, 3], {pegs: 1});
  last.pull(0); last.pull(1);
  events.length = 0;
  assert.ok(last.pull(3, events).ok);
  assert.equal(names(events), 'wind full roll wind', 'straight onto the spool that rolled in');
});
test('a lock waits for its key, and a thick cord takes two places', () => {
  const a = {...cord(0, RIGHT, [2, 0], [3, 0], [4, 0]), lock: 1}, b = cord(1, RIGHT, [2, 1], [3, 1], [4, 1]), k = table([a, b], [0, 1]);
  assert.deepEqual(k.pull(0), {ok: false, why: 'locked', by: 1, who: 0});
  assert.ok(k.free(0), 'its way out is clear all the same');
  k.pull(1);
  assert.ok(k.pull(0).ok);
  const thick = z => ({...cord(0, RIGHT, [2, z], [3, z], [4, z]), thick: true}), thin = z => cord(0, RIGHT, [2, z], [3, z], [4, z]), q = table([thick(0), thick(1), thin(2)], [0, 1, 2]), events = [];
  q.pull(0, events);
  assert.equal(q.fill(q.spools[0]), 2);
  q.pull(1, events);
  assert.equal(names(events), 'wind peg', 'no room for two on a spool of three');
  q.pull(2, events);
  assert.deepEqual([names(events), q.pegs[0]], ['wind peg wind full', 1]);
  assert.equal(ROOM, 3);
});
test('going back is the same as never having pulled', () => {
  const rnd = seeded(3);
  for (const level of knots.filter((_, i) => i % 7 === 0)) {
    const k = make(level), seen = [state(k)];
    for (let m = k.moves(); m.length; m = k.moves()) { k.pull(m[Math.floor(rnd() * m.length)]); seen.push(state(k)); }
    for (let n = seen.length - 1; n >= 0; n -= 1 + Math.floor(rnd() * 3)) { k.rewind(n); assert.deepEqual(state(k), seen[n], `${level.on}-${level.w} after ${n}`); }
  }
});

// ---------------------------------------------------------------- the 108 knots and the year
function sound(level, what) {
  const body = bodies.get(level.on), k = make(level), all = read(level, body), used = new Set();
  assert.ok(k.cords.length <= 36, what + ': a pull has to fit into one sign');
  for (const {path, d} of k.cords) {
    assert.ok(path.length >= 3 && path.length <= 6, `${what}: a cord of ${path.length}`);
    for (const p of path) { assert.ok(!used.has(p) && !body.tiles[p].tight, what + ': two cords on one tile'); used.add(p); }
    assert.ok(d >= 0 && d < 6);
  }
  // Every colour fills its spools to the last place, so nothing is left over.
  const want = new Map(), have = new Map();
  for (const kind of k.line) want.set(kind, (want.get(kind) ?? 0) + ROOM);
  k.cords.forEach((c, i) => have.set(c.kind, (have.get(c.kind) ?? 0) + k.size(i)));
  assert.deepEqual([...have].sort(), [...want].sort(), what + ': cords and spools');
  assert.ok(Math.max(...k.line) < ROPES[0].kinds.length);
  // The stored way out works, one pull at a time.
  for (const c of level.way) assert.ok(k.pull(parseInt(c, 36)).ok, `${what}: ${c}`);
  assert.ok(k.done, what + ' does not come undone');
  // The figure is free, and that is what counts. A thick cord may still hang there, with no spool that has room for two.
  if (!k.cords.some(c => c.thick)) assert.ok(k.spools.every(s => !s) && k.pegs.every(p => p < 0), what + ': something is left on the shelf');
  const again = write(level.on, body, {...all, pegs: level.pegs}, [...level.way].map(c => parseInt(c, 36)));
  for (const key of ['cords', 'line', 'pegs', 'way', 'locks']) assert.deepEqual(again[key], level[key], `${what}: ${key}`);
}
test('all 108 knots come undone, and each shelf brings the one new thing it promises', () => {
  assert.deepEqual(knots.map(l => idOf(l.on, l.w)), THINGS.flatMap(on => [0, 1, 2].map(w => idOf(on, w))));
  for (const level of knots) sound(level, idOf(level.on, level.w));
  const has = {twins: l => !!l.twins, hems: l => !!l.hems, locks: l => !!l.locks, thick: l => /[A-I]/.test(l.cords)}, only = ['', 'twins', 'hems', 'locks', 'thick'];
  SHELVES.forEach((s, n) => { for (const l of knots.filter(l => s.things.includes(l.on))) if (n < 5) assert.equal(Object.keys(has).filter(key => has[key](l)).join(), only[n], idOf(l.on, l.w)); else assert.ok(Object.keys(has).filter(key => has[key](l)).length > 1, idOf(l.on, l.w) + ' mixes them'); });
});
test('every day of the year comes undone, and nobody gets the same figure twice in twelve days', () => {
  assert.equal(year.length, ROUND);
  year.forEach((level, n) => { sound(level, 'day ' + n); assert.equal(level.w, WEEK[n % 7].w, 'day ' + n); });
  year.forEach((level, n) => assert.ok(year.slice(n + 1, n + 12).every(l => l.on !== level.on), `${level.on} is back too soon after day ${n}`));
  assert.equal(new Set(year.map(l => l.cords)).size, ROUND, 'no two are the same');
  assert.equal(new Set(year.map(l => l.on)).size, 36);
});
// Players who never tire play every knot. This is what "loose", "tight" and "knotted" mean.
test('a loose knot forgives, a tight one needs a plan, and a knotted one beats everybody who does not think far ahead', () => {
  const rnd = seeded(5), mean = list => list.reduce((a, b) => a + b, 0) / list.length;
  const rows = knots.filter(l => !['teapot-0', 'toaster-0'].includes(idOf(l.on, l.w))).map(l => { const q = new Quick(make(l)); return {l, careless: rate(q, 'careless', 60, rnd).won, tidy: rate(q, 'tidy', 60, rnd).won, clever: rate(q, 'clever', 60, rnd).won}; });
  const of = w => rows.filter(r => r.l.w === w), all = (w, who) => mean(of(w).map(r => r[who]));
  assert.ok(all(0, 'careless') < .35 && all(0, 'clever') > .93, `loose: ${all(0, 'careless')} and ${all(0, 'clever')}`);
  assert.ok(all(1, 'careless') < .06 && all(1, 'tidy') < .06 && all(1, 'clever') < .4 && all(1, 'clever') > .1, `tight: ${all(1, 'careless')}, ${all(1, 'tidy')} and ${all(1, 'clever')}`);
  assert.ok(Math.max(all(2, 'careless'), all(2, 'tidy'), all(2, 'clever')) < .012, `knotted: ${all(2, 'careless')}, ${all(2, 'tidy')} and ${all(2, 'clever')}`);
  for (const r of of(2)) assert.ok(r.careless < .1 && r.tidy < .1 && r.clever < .1, idOf(r.l.on, 2) + ' is no knot');
  // The first two are lessons: nothing can go wrong.
  for (const l of knots.filter(l => l.w === 0).slice(0, 2)) assert.equal(rate(new Quick(make(l)), 'careless', 60, rnd).won, 1, l.on);
});

// ---------------------------------------------------------------- hints
test('the quick rules and the real ones always agree', () => {
  const rnd = seeded(8);
  let looks = 0;
  for (const level of [...knots, ...year.filter((_, n) => n % 9 === 4)]) for (let n = 0; n < 2; n++) {
    const k = make(level), q = new Quick(k);
    for (;;) {
      const slow = [...new Set(k.moves().map(i => q.unit[i]))].sort((a, b) => a - b), fast = q.moves();
      assert.deepEqual(fast, slow, `${level.on}-${level.w} after ${k.log}`);
      looks++;
      if (!fast.length) break;
      const u = fast[Math.floor(rnd() * fast.length)];
      q.pull(u);
      k.pull(q.units[u][0]);
      assert.deepEqual([q.used, q.next, q.left === 0], [k.pegs.filter(p => p >= 0).length, k.next, k.done]);
    }
  }
  assert.ok(looks > 2000);
});
test('a hint is always right: that cord, or that many back', () => {
  const rnd = seeded(12);
  let backs = 0;
  for (const level of knots.filter((_, i) => i % 4 === 1)) {
    const k = make(level), guide = new Guide(k, [...level.way].map(c => parseInt(c, 36))), q = new Quick(k);
    const ask = () => { let answer = null; guide.ask(k, a => { answer = a; }); for (let n = 0; n < 4000 && !answer; n++) guide.step(5); assert.ok(answer, 'no answer for ' + idOf(level.on, level.w)); return answer; };
    // Somebody pulls at random for a while and then only does what the hint says.
    for (let n = 0; n < 7; n++) { const m = k.moves(); if (!m.length) break; k.pull(m[Math.floor(rnd() * m.length)]); }
    for (let n = 0; n < 80 && !k.done; n++) {
      const {cord: i, back: far} = ask();
      if (far) { backs++; const to = k.log.length - far; assert.ok(!solve(q.match({log: k.log.slice(0, to + 1)}), 200000).path, 'it went back too far'); k.rewind(to); } else assert.ok(k.pull(i).ok, idOf(level.on, level.w) + ': the hint cannot go');
    }
    assert.ok(k.done, idOf(level.on, level.w));
  }
  assert.ok(backs > 5, 'somebody has to be led back');
});

// ---------------------------------------------------------------- the days
test('a knot for every day, the same for everybody, harder towards Sunday', () => {
  assert.deepEqual([number(FIRST_DAY), WEEK[weekday(FIRST_DAY)].name], [0, 'Monday mending'], 'the pack starts on a Monday');
  assert.deepEqual([number('2026-12-23'), WEEK[weekday('2026-12-23')].name], [2, 'Midweek muddle']);
  assert.deepEqual([number('2026-12-28'), weekday('2026-12-28')], [7, 0]);
  assert.equal(number(dayFrom(dayNumber(FIRST_DAY) + ROUND)), 0, 'after 52 weeks it starts over');
  for (let n = 0; n < ROUND + 9; n++) { const day = dayFrom(dayNumber(FIRST_DAY) + n); assert.equal(number(day) % 7, weekday(day)); }
  assert.deepEqual(WEEK.map(d => d.w), [0, 0, 1, 1, 1, 2, 2]);
});
test('days in a row: today may still be open, and a gap starts over', () => {
  const days = {'2026-12-24': {}, '2026-12-25': {}, '2026-12-26': {}, '2026-12-22': {}};
  assert.deepEqual([run(days, '2026-12-26'), run(days, '2026-12-27'), run(days, '2026-12-28'), run({}, '2026-12-28')], [3, 3, 0, 0]);
});

// ---------------------------------------------------------------- the save
test('the save survives anything', () => {
  const fresh = mend(null);
  for (const junk of [undefined, 5, 'x', [], [1, 2], {done: 4, days: 'x', open: [], sum: null, basket: 7, told: {}, set: 3, shelf: -1, trip: 5}, {done: {'teapot-0': {s: 9}, 'teapot-3': {s: 3}, 'sofa-1': {s: 3}, 'pig-1': {s: 6}, __proto__: {s: 1}}}, {shelf: 1.5}, {last: 'sofa-1'}, {trip: {seed: 'no!', n: 3}}, {set: {ropes: 'gold', sfx: 'loud', shine: 1}}, {days: {'2026-02-31': {s: 3}, yesterday: {s: 3}}}, {open: {'pig-0': {log: '!!'}, 'pig-1': {log: ''}, 'pig-2': 7}}]) assert.deepEqual(mend(junk), fresh, JSON.stringify(junk));
  const good = {v: 1, done: {'teapot-0': {s: 7}, 'dino-2': {s: 1}}, days: {'2026-12-23': {s: 5}}, open: {'pig-1': {log: '0a3', h: 1, b: 4}, '2026-12-24': {log: '7', h: 0, b: 0}}, basket: {best: 210, figures: 8, runs: 4}, trip: {seed: 'k3j9x0', n: 2, steps: 7, score: 44, log: '1'}, sum: {cords: 900, spools: 280, backs: 60}, told: ['learn', 'twins'], last: 'pig-1', shelf: 1, set: {sfx: false, music: true, ropes: 'sweet', shine: 'always'}};
  assert.deepEqual(mend(JSON.parse(JSON.stringify(good))), good);
  assert.deepEqual(mend({...good, extra: 1}), good);
  assert.deepEqual(['teapot-0', 'dino-2', 'teapot-3', 'dino', 'x-1', ''].map(isKnot), [true, true, false, false, false, false]);
  // Only text is the name of a knot, whatever it looks like as text.
  for (const last of [['teapot-0'], {toString: 0}, 0, null, true]) { const data = mend({...good, last}); assert.equal(data.last, ''); assert.ok(nextKnot(data).id); }
  // A hint before the first cord, or a way back to the start, is not forgotten. Nothing at all is not kept.
  assert.deepEqual(mend({open: {'pig-1': {log: '', h: 1, b: 0}, 'pig-0': {log: '', h: 0, b: 3}, 'pig-2': {log: '', h: 0, b: 0}}}).open, {'pig-1': {log: '', h: 1, b: 0}, 'pig-0': {log: '', h: 0, b: 3}});
});
test('a basket only goes on, whichever window saves last', () => {
  const was = {seed: 'aaaa11', n: 2, steps: 6, score: 40, log: '1'}, cord = {...was, log: '12'}, next = {...was, n: 3, steps: 8, score: 55, log: ''}, fresh = {seed: 'bbbb22', n: 0, steps: 10, score: 0, log: ''};
  assert.equal(further(next, cord, was), next, 'a cord more does not undo a whole figure');
  assert.equal(further(cord, next, was), next);
  assert.equal(further(null, cord, was), null, 'what has ended stays ended');
  assert.equal(further(cord, null, was), null);
  assert.equal(further(fresh, cord, was), fresh);
  assert.equal(further(cord, fresh, was), fresh);
  assert.equal(further(null, fresh, null), fresh);
  const later = {...was, log: '13'};
  assert.equal(further(cord, later, was), later, 'on the same figure the last one to move counts');
});
test('two windows: buttons add up, counts add up, and a finished knot stays finished', () => {
  const was = mend({done: {'teapot-0': {s: DONE}}, sum: {cords: 100, spools: 30, backs: 9}, basket: {best: 50, figures: 2, runs: 2}, open: {'pig-0': {log: '12', h: 0, b: 0}}, told: ['learn']});
  const here = structuredClone(was), there = structuredClone(was);
  here.done['teapot-0'].s |= ALONE; here.sum.cords += 60; here.basket = {best: 80, figures: 3, runs: 3}; here.told.push('peg'); here.shelf = 1;
  there.done['teapot-0'].s |= STRAIGHT; there.done['pig-0'] = {s: 3}; delete there.open['pig-0']; there.sum.cords += 70; there.basket = {best: 70, figures: 4, runs: 3}; there.told.push('full'); there.set.music = false;
  const both = mend(blend(there, here, was, RULES));
  assert.deepEqual([both.done, both.open, both.sum.cords, both.basket, both.told, both.shelf, both.set.music], [{'teapot-0': {s: 7}, 'pig-0': {s: 3}}, {}, 230, {best: 80, figures: 4, runs: 4}, ['learn', 'full', 'peg'], 1, false]);
});
test('four figures open the next shelf, and the next knot is never far', () => {
  const data = mend({}), undo = (shelf, many, w = 0) => { for (const on of SHELVES[shelf].things.slice(0, many)) data.done[idOf(on, w)] = {s: 7}; };
  assert.deepEqual([isOpen(data, 0), isOpen(data, 1), nextKnot(data)], [true, false, {id: 'teapot-0', going: false}]);
  undo(0, OPENS - 1);
  assert.ok(!isOpen(data, 1));
  data.done['cake-2'] = {s: 1};
  assert.ok(isOpen(data, 1) && !isOpen(data, 2), 'any winding counts');
  assert.deepEqual([totals(data).buttons, totals(data).figures, totals(data).knots, totals(data).shelves[0]], [10, 4, 4, {figures: 4, knots: 4, buttons: 10}]);
  // The same winding goes on along the shelves, past what is done.
  assert.equal(nextKnot(data, {after: 'cupcake-0'}).id, 'milk-0');
  assert.equal(nextKnot(data, {after: 'cake-0'}).id, 'duck-0');
  assert.equal(nextKnot(data, {after: 'tractor-1'}).id, 'teapot-1', 'from the last one round to the first');
  data.last = 'burger-0';
  data.open['burger-0'] = {log: '1', h: 0, b: 0};
  assert.deepEqual(nextKnot(data), {id: 'burger-0', going: true});
  // With every loose one done the tight ones come, and at the very end nothing does.
  SHELVES.forEach((s, n) => undo(n, 6));
  data.last = 'dino-0';
  assert.equal(nextKnot(data).id, 'teapot-1');
  SHELVES.forEach((s, n) => { undo(n, 6, 1); undo(n, 6, 2); });
  assert.equal(nextKnot(data), null);
  assert.deepEqual([totals(data).knots, totals(data).buttons], [108, 324]);
  assert.equal(WINDINGS.length, 3);
  assert.deepEqual([0, 1, 3, 5, 7].map(buttons), [0, 1, 2, 2, 3]);
});
test('six sets of cords, each colour with a weave of its own, and all of them within reach', () => {
  ROPES.forEach((r, i) => { assert.equal(r.kinds.length, 7); assert.ok(i === 0 ? r.at === 0 : r.at > ROPES[i - 1].at); assert.equal(new Set(r.kinds.map(k => k.name)).size, 7); });
  assert.ok(ROPES.at(-1).at <= 108 * 2, 'without a single daily knot');
});

// ---------------------------------------------------------------- what ships
test('the worker keeps every file the game needs, and every sound has a source', async () => {
  let list;
  // Runs sw.js with stand-ins, just to read its two lists.
  new Function('importScripts', 'serveGame', await read_('sw.js'))(() => {}, given => { list = given; });
  const files = [...list.core, ...list.rest], here = async (folder, pattern) => (await readdir(new URL('../' + folder, import.meta.url))).filter(f => pattern.test(f)).map(f => folder.replace('./', '') + f);
  assert.equal(new Set(files).size, files.length, 'nothing twice');
  const needed = [...await here('./', /\.(js|css|json|webmanifest)$/), ...await here('kit/', /\.js$/), ...await here('sounds/', /\.mp3$/), ...await here('art/', /\.(png|webp)$/), ...await here('fonts/', /\.woff2$/)].filter(f => !['sw.js', 'kit/sw-kit.js'].includes(f));
  assert.deepEqual(files.slice().sort(), needed.sort());
  const player = await read_('sounds.js'), sources = await read_('sounds/SOURCES.md');
  for (const f of files.filter(f => f.endsWith('.mp3'))) assert.ok(player.includes(`'${f.slice(7, -4).replace(/-\d+$/, '')}'`), f + ' is never played');
  assert.ok((sources.match(/freesound\.org\/s\/\d+/g) ?? []).length > 60);
  assert.match(sources, /CC0/);
});
