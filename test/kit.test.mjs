// The shared kit: every copy is fresh, saves hold up, and each game's offline list is complete.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join as path} from 'node:path';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {Timeline, chase, seeded} from '../kit/motion.js';
import {best, blend, both, dayFrom, dayNumber, either, flag, gain, isDay, listOf, mapOf, marks, openStore, own, plain, union, whole} from '../kit/store.js';

const root = path(import.meta.dirname, '..'), games = readdirSync(root).filter(name => name !== 'kit' && existsSync(path(root, name, 'kit', 'sw-kit.js')));

test('every game has the current kit', () => { execFileSync(process.execPath, [path(root, 'kit/copy.mjs'), '--check'], {stdio: 'pipe'}); });
test('a game without its kit is noticed, and copying brings it', t => {
  const place = mkdtempSync(path(tmpdir(), 'kit-')), copy = (...more) => execFileSync(process.execPath, [path(place, 'kit/copy.mjs'), ...more], {stdio: 'pipe', encoding: 'utf8'});
  t.after(() => rmSync(place, {recursive: true}));
  cpSync(path(root, 'kit'), path(place, 'kit'), {recursive: true});
  mkdirSync(path(place, 'game'));
  writeFileSync(path(place, 'game/main.js'), "import {h} from './kit/page.js';");
  assert.throws(() => copy('--check'), error => /game\/kit\/page\.js is missing/.test(error.stderr));
  assert.match(copy(), /copied game\/kit\/page\.js/);
  copy('--check');
});
// The worker, with a cache, a network and a page of our own.
async function worker(files, {cached = {}} = {}) {
  const scope = 'https://play.test/game/', on = {}, asked = [], store = new Map(Object.entries(cached).map(([file, body]) => [scope + file, new Response(body)]));
  const cache = {match: async key => store.get(key.url ?? key)?.clone(), put: async (key, r) => { store.set(key.url ?? key, r); }, addAll: async () => {}, keys: async () => []};
  const self = {registration: {scope}, addEventListener: (type, run) => { on[type] = run; }, clients: {}, skipWaiting() {}};
  runInNewContext(readFileSync(path(root, 'kit/sw-kit.js'), 'utf8') + ';serveGame({name: "game", version: "1.0.0", core: ["a.js"], rest: ["song.mp3"]});', {self, URL, Set, Response, Request, Promise, caches: {open: async () => cache, match: cache.match, keys: async () => []},
    fetch: async (url, options = {}) => { asked.push([url.url ?? url, options.cache]); const file = String(url.url ?? url).slice(scope.length); return file in files ? new Response(files[file]) : new Response('', {status: 404}); }});
  const get = (file, headers = {}) => new Promise(done => { let answered = false; on.fetch({request: new Request(scope + file, {headers}), respondWith: answer => { answered = true; done(answer); }}); if (!answered) done(undefined); });
  return {get, asked, store, scope};
}
test('a file the worker is missing comes from the server, not from the browser’s own cache', async () => {
  const {get, asked, store, scope} = await worker({'song.mp3': '0123456789'}, {cached: {'a.js': 'kept'}});
  assert.equal(await (await get('a.js?v=2')).text(), 'kept');
  assert.deepEqual(asked, []);
  // Safari asks for a piece. The whole file is stored and the piece is what it gets.
  const piece = await get('song.mp3', {range: 'bytes=2-4'});
  assert.deepEqual([piece.status, piece.headers.get('content-range'), await piece.text()], [206, 'bytes 2-4/10', '234']);
  assert.deepEqual(asked, [[scope + 'song.mp3', 'no-cache']]);
  assert.equal(await store.get(scope + 'song.mp3').text(), '0123456789');
  assert.equal(await get('other.js'), undefined, 'not its business');
});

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
  for (const text of ['{"record":', '[1]', '7', 'null', '{"record":-3,"set":[]}', '{"v":{"toString":0}}', '{"v":[9]}']) assert.deepEqual(open(memory({k: text})).data, mend(null));
  const none = openStore('k', {mend, storage: {getItem() { throw Error(); }, setItem() { throw Error(); }}});
  let heard = 0;
  none.onfail = () => heard++;
  none.data.record = 4;
  none.flush();
  assert.deepEqual([none.works, heard], [false, 1]);
  // Full: it opens fine and fails with the first save.
  const full = openStore('k', {mend, storage: {getItem: () => null, setItem() { throw Error(); }}});
  assert.equal(full.works, true);
  full.data.record = 4;
  full.flush();
  assert.equal(full.works, false);
  assert.equal(openStore('k', {mend, storage: null}).works, false);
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
test('a list both may add to and take from', () => {
  assert.deepEqual(both([1, 2, 9], [1, 5], [1, 2]), [1, 9, 5]);
  assert.deepEqual(both(undefined, [3], undefined), [3]);
  const rule = {cats: both, woke: either, time: best};
  assert.deepEqual(blend({cats: [2, 9], woke: false, time: 8}, {cats: [2], woke: true, time: 5}, {cats: [2], woke: false, time: 4}, rule), {cats: [2, 9], woke: true, time: 8});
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
  // Starting over looks first, too.
  const third = memory({k: '{"v":1,"record":1}'}), last = open(third);
  last.onnewer = () => told++;
  third.setItem('k', text);
  last.reset();
  assert.deepEqual([third.getItem('k'), last.newer, told], [text, true, 2]);
});
test('a tab hears when another one saved something, and only then', () => {
  const shared = memory(), one = open(shared), two = open(shared), heard = [];
  two.onchange = () => heard.push(two.data.games);
  two.flush();
  one.data.games = 3;
  one.flush();
  two.flush();
  two.flush();
  two.data.games = 4;
  two.flush();
  assert.deepEqual(heard, [3]);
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
