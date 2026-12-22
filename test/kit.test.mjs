// The shared kit: every copy is fresh, saves hold up, and each game's offline list is complete.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {join as path} from 'node:path';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {Timeline, chase, seeded} from '../kit/motion.js';
import {dayFrom, dayNumber, isDay, openStore, plain, whole} from '../kit/store.js';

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
const mend = raw => ({best: whole(plain(raw).best, 0, 99)});
test('a damaged save starts fresh, and two tabs keep the best of both', () => {
  assert.equal(openStore('k', {mend, storage: memory({k: '{"best":'})}).data.best, 0);
  assert.equal(openStore('k', {mend, storage: memory({k: '[1]'})}).data.best, 0);
  const shared = memory({k: '{"best":3}'}), join = (a, b) => ({best: Math.max(a.best, b.best)}), one = openStore('k', {mend, join, storage: shared}), two = openStore('k', {mend, join, storage: shared});
  one.data.best = 9;
  one.flush();
  two.data.best = 5;
  two.flush();
  assert.equal(JSON.parse(shared.getItem('k')).best, 9);
  // No storage at all, as in some private windows.
  const none = openStore('k', {mend, storage: {getItem() { throw Error(); }, setItem() { throw Error(); }}});
  none.flush();
  assert.equal(none.works, false);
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
