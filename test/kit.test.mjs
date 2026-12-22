// The shared kit: every copy is fresh, saves hold up, and each game's offline list is complete.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join as path} from 'node:path';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {Timeline, chase, seeded} from '../kit/motion.js';
import {best, dayFrom, dayNumber, flag, gain, isDay, listOf, mapOf, marks, openStore, own, plain, union, whole} from '../kit/store.js';

const root = path(import.meta.dirname, '..'), games = readdirSync(root).filter(name => name !== 'kit' && existsSync(path(root, name, 'kit', 'sw-kit.js')));

test('every game has the current kit', () => { execFileSync(process.execPath, [path(root, 'kit/copy.mjs'), '--check'], {stdio: 'pipe'}); });

for (const game of games) test(game + ' lists every file it needs offline', () => {
  const folder = path(root, game), scripts = [];
  let list;
  runInNewContext(readFileSync(path(folder, 'sw.js'), 'utf8'), {importScripts: file => scripts.push(file), serveGame: options => { list = options; }, console});
  assert.deepEqual(scripts, ['kit/sw-kit.js']);
  assert.match(list.version, /^\d+\.\d+\.\d+$/);
  const files = [...list.core, ...list.rest ?? []];
  assert.equal(new Set(files).size, files.length, 'listed twice');
  for (const file of files) assert.ok(statSync(path(folder, file), {throwIfNoEntry: false})?.isFile(), file + ' is missing');
  // Everything the player's page can ask for is on the list.
  const have = new Set(files), skip = /^(index\.html|sw\.js|kit\/sw-kit\.js)$|\.(md|txt|test\.mjs)$/, walk = at => readdirSync(path(folder, at), {withFileTypes: true}).flatMap(item => item.isDirectory() ? ['test', 'tools', 'v1', 'node_modules'].includes(item.name) ? [] : walk(at + item.name + '/') : [at + item.name]);
  assert.deepEqual(walk('').filter(file => !skip.test(file) && !have.has(file)), [], 'not on the offline list');
  // Modules and styles only point at files that exist.
  for (const file of files.filter(name => /\.(js|css)$/.test(name))) {
    const text = readFileSync(path(folder, file), 'utf8'), here = file.split('/').slice(0, -1).join('/');
    const refs = file.endsWith('.js') ? [...text.matchAll(/^(?:import|export)[^'"]*?from '(\.[^']+)'/gm)] : [...text.matchAll(/url\(([^)'"]+)\)/g)];
    for (const [, ref] of refs) assert.ok(existsSync(path(folder, here, ref)), `${file} asks for ${ref}`);
  }
});

const memory = (start = {}) => { const items = new Map(Object.entries(start)); return {getItem: k => items.get(k) ?? null, setItem: (k, v) => items.set(k, v), removeItem: k => items.delete(k)}; };
const mend = raw => { const s = plain(raw), set = plain(s.set); return {v: 1, record: whole(s.record, 0, 99), games: whole(s.games, 0, 999), moons: mapOf(s.moons, k => k.length < 9, v => v), met: listOf(s.met, v => typeof v === 'string'), open: mapOf(s.open, k => k.length < 9, v => v), set: {sfx: flag(set.sfx, true), music: flag(set.music, true)}}; };
const rules = {record: best, games: gain, moons: {'*': marks}, met: union, open: {'*': own}}, open = storage => openStore('k', {mend, rules, version: 1, storage}), stored = storage => JSON.parse(storage.getItem('k'));
test('a damaged save starts fresh, and one that cannot be kept is no reason to stop', () => {
  for (const text of ['{"record":', '[1]', '7', 'null', '{"record":-3,"set":[]}']) assert.deepEqual(open(memory({k: text})).data, mend(null));
  const none = openStore('k', {mend, storage: {getItem() { throw Error(); }, setItem() { throw Error(); }}});
  none.data.record = 4;
  none.flush();
  assert.equal(none.works, false);
});
test('two tabs: each one only writes what it changed', () => {
  const shared = memory({k: JSON.stringify({v: 1, record: 3, games: 10, moons: {a: 1}, met: ['x'], open: {one: [1], two: [2]}, set: {sfx: true, music: true}})}), one = open(shared), two = open(shared), {set} = two.data;
  Object.assign(one.data, {record: 9, games: 12, met: ['x', 'y']});
  one.data.moons.a = 3;
  one.data.moons.b = 7;
  delete one.data.open.one;
  one.data.open.two = [2, 5];
  one.data.set.music = false;
  one.flush();
  // The other tab did nothing at all. Closing it must not bring the past back.
  const after = shared.getItem('k');
  two.flush();
  assert.equal(shared.getItem('k'), after);
  assert.deepEqual(two.data, one.data, 'it reads the news instead');
  assert.equal(two.data.set, set, 'and settings that are on screen stay connected');
  // Now both move on before either looks.
  one.data.games++;
  one.data.open.two = [2, 5, 6];
  one.flush();
  Object.assign(two.data, {record: 7, games: two.data.games + 2});
  two.data.moons.a |= 4;
  two.data.met.push('z');
  two.data.open.three = [3];
  two.data.set.sfx = false;
  two.flush();
  assert.deepEqual(stored(shared), {v: 1, record: 9, games: 15, moons: {a: 7, b: 7}, met: ['x', 'y', 'z'], open: {two: [2, 5, 6], three: [3]}, set: {sfx: false, music: false}});
});
test('starting over holds, even with the game open twice', () => {
  const shared = memory({k: JSON.stringify({v: 1, record: 30, games: 5, moons: {a: 7}})}), one = open(shared), two = open(shared);
  one.reset();
  assert.deepEqual([one.data, shared.getItem('k')], [mend(null), null]);
  two.data.games++;
  two.data.moons.b = 1;
  two.flush();
  assert.deepEqual(stored(shared), {...mend(null), games: 1, moons: {b: 1}}, 'only the new game counts');
});
test('a save from a later release is read, never written', () => {
  const text = JSON.stringify({v: 2, record: 50, extra: 'kept'}), shared = memory({k: text}), old = open(shared);
  assert.deepEqual([old.newer, old.data.record], [true, 50]);
  old.data.record = 60;
  old.flush();
  old.reset();
  assert.equal(shared.getItem('k'), text);
  // The same when it turns up while the old page is open.
  const later = memory({k: '{"v":1,"record":1}'}), page = open(later);
  let told = 0;
  page.onnewer = () => told++;
  later.setItem('k', text);
  page.data.record = 70;
  page.flush();
  page.flush();
  assert.deepEqual([later.getItem('k'), told], [text, 1]);
});
test('days survive the trip to a number and back', () => {
  for (const day of ['2026-12-01', '2026-12-31', '2027-02-28', '2028-02-29']) assert.equal(dayFrom(dayNumber(day)), day);
  assert.equal(dayNumber('2027-01-01') - dayNumber('2026-12-31'), 1);
  assert.deepEqual(['2026-02-30', '26-01-01', 7, null].map(isDay), [false, false, false, false]);
});
test('motion is steady: the same seed, any frame rate', () => {
  assert.deepEqual(Array.from({length: 5}, seeded('a')), Array.from({length: 5}, seeded('a')));
  let slow = 0, fast = 0;
  for (let i = 0; i < 30; i++) slow = chase(slow, 1, 5, 1 / 30);
  for (let i = 0; i < 120; i++) fast = chase(fast, 1, 5, 1 / 120);
  assert.ok(Math.abs(slow - fast) < 1e-9);
  const clock = new Timeline(), seen = [];
  clock.after(.5, () => seen.push('late'));
  clock.after(.1, () => seen.push('early'));
  for (let i = 0; i < 40; i++) clock.step(.02);
  assert.deepEqual([seen, clock.busy], [['early', 'late'], false]);
});
