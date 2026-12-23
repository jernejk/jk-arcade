// Plays the game in a browser with real taps, drags and keys.
// Run with ARCADE_MODULES pointing to the node_modules directory containing Playwright.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {test} from 'node:test';
import {TARGETS, serveInsets, setPose} from '../../test/devices.mjs';
import {site} from '../../test/play-site.mjs';
import {arrivals, mend} from '../save.js';

const directory = process.env.ARCADE_MODULES, options = {skip: !directory && 'Set ARCADE_MODULES for browser tests', timeout: 240000};
// Drawn in software a frame can take half a second. A Mac has a graphics card for every browser.
const CHROMIUM = ['--mute-audio', ...process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--enable-unsafe-swiftshader']];
const engines = process.env.ARCADE_BROWSER ? [process.env.ARCADE_BROWSER] : ['chromium', 'webkit'];
const levels = JSON.parse(await readFile(new URL('../levels.json', import.meta.url), 'utf8')), key = 'nap-patch.v2';
const rooms = Object.keys(levels.journey);
// A player who has sewn `count` quilts, met everybody those bring and seen every explanation.
const veteran = (count = 0, more = {}) => { const data = mend({quilts: Object.fromEntries(rooms.flatMap(id => levels.journey[id]).slice(0, count).map(q => [q.id, 7]))}); return {v: 3, met: [...data.met, ...arrivals(data)], quilts: data.quilts, told: ['learn', 'drag', 'candle', 'given', 'bowls', 'cukes', 'boxes', 'twins', 'pairs'], room: Math.min(9, Math.floor(count / 12)), ...more}; };
// The fifteen somebody with forty perfect quilts had met in version 2.0, which knew cats only.
const CATS_OF_2 = ['ginger', 'smoke', 'tuxedo', 'calico', 'tabby', 'snow', 'siamese', 'tortie', 'cocoa', 'silver', 'fluff', 'marmalade', 'lilac', 'cloud', 'patchwork'];

async function session(t, engine, {save, size = [402, 778], hash = '', debug = true, context: extra = {}, insets = false} = {}) {
  const stops = [], base = await site({after: stop => stops.push(stop)});
  const disconnect = () => { while (stops.length) stops.pop()(); };
  const browser = await createRequire(import.meta.url)(resolve(directory, 'playwright'))[engine].launch({args: engine === 'chromium' ? CHROMIUM : []});
  const context = await browser.newContext({viewport: {width: size[0], height: size[1]}, hasTouch: true, isMobile: true, ...extra}), page = await context.newPage(), errors = [];
  page.setDefaultTimeout(30000);
  // WebKit reports a sound that was still on its way when the page was left. The loader catches it.
  page.on('pageerror', e => { if (!/\/sounds\/[\w-]+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
  page.on('request', r => { if (!r.url().startsWith(base) && /^https?:/.test(r.url())) errors.push('asked for ' + r.url()); });
  t.after(async () => { await browser.close(); disconnect(); assert.deepEqual(errors, []); });
  if (insets) await serveInsets(page, base);
  if (save !== undefined) await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1'); } }, [key, typeof save === 'string' ? save : JSON.stringify(save)]);
  await page.goto(base + 'nap-patch/' + (debug ? '?debug' : '') + hash);
  if (debug) await ready(page);
  return {page, context, base, disconnect, errors};
}
const ready = page => page.waitForSelector('html[data-ready]');
const view = (page, name) => page.waitForFunction(name => __nap.view === name && !__nap.moving && (name !== 'play' || __nap.play.clock.busy === false), name);
const board = page => page.evaluate(() => { const {play} = __nap; return {cats: [...play.cats], crosses: [...play.crosses].sort((a, b) => a - b), s: play.p.s, n: play.m.n, given: play.m.given, shut: [...play.shut].flatMap((v, c) => v ? [c] : []), woke: play.woke, hinted: play.hinted, over: play.over}; });
const spot = (page, c) => page.evaluate(c => __nap.spot(c), c);
const tap = async (page, c) => { await page.touchscreen.tap(...await spot(page, c)); };
const settled = page => page.waitForFunction(() => !__nap.play.lock && !__nap.play.clock.busy && __nap.scene.cats.every(cat => cat.state === 'asleep' || cat.state === 'basket'));
const stored = page => page.evaluate(k => { __nap.save.flush(); return JSON.parse(localStorage.getItem(k)); }, key);
// Cross, then cat: the two taps everybody makes.
const call = async (page, c) => { await tap(page, c); await tap(page, c); };
async function solve(page) { for (const c of await page.evaluate(() => __nap.left())) { if (!(await board(page)).crosses.includes(c)) await tap(page, c); await tap(page, c); } }
// A finger the test can take away half way, as a phone does for a call or a swipe home.
const finger = (page, type, [x, y]) => page.evaluate(([type, x, y]) => document.querySelector('#stage').dispatchEvent(new PointerEvent(type, {pointerId: 9, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, isPrimary: true})), [type, x, y]);
const waiting = page => page.evaluate(() => { const cat = __nap.scene.cats.filter(cat => cat.state === 'basket').at(-1); return [cat.x, cat.y]; });
async function drag(page, points) {
  await page.mouse.move(...points[0]);
  await page.mouse.down();
  for (const to of points.slice(1)) await page.mouse.move(...to, {steps: 8});
  await page.mouse.up();
}

for (const engine of engines) {
  test(engine + ' · the first quilt teaches, finishes with three moons and leads to the second', options, async t => {
    const {page} = await session(t, engine);
    await view(page, 'play');
    assert.match(await page.textContent('#coach'), /Every patch wants one sleeper/);
    const single = await page.evaluate(() => __nap.play.m.groups.find(g => g.kind === 'patch' && g.cells.length === 1).cells[0]);
    await tap(page, single);
    assert.match(await page.textContent('#coach'), /Tap once more/);
    await tap(page, single);
    await page.waitForFunction(() => /is down!/.test(document.querySelector('#coach').textContent));
    assert.deepEqual((await board(page)).cats, [single]);
    await page.getByRole('button', {name: 'Got it'}).tap();
    assert.match(await page.textContent('#coach'), /Tap twice to call its sleeper/);
    await solve(page);
    await page.waitForSelector('#done:not([hidden])');
    assert.equal(await page.locator('#moons i.on').count(), 3);
    assert.equal((await stored(page)).quilts['cupboard-1'], 7);
    await page.getByRole('button', {name: 'Next quilt'}).tap();
    await page.waitForFunction(() => __nap.view === 'play' && !__nap.moving && __nap.play.job.id === 'cupboard-2');
    assert.match(await page.textContent('#coach'), /Drag across squares/);
  });

  test(engine + ' · drags sew, carry and swap, and undo takes every step back', options, async t => {
    const {page} = await session(t, engine, {save: veteran(2), hash: '#cupboard-3'});
    await view(page, 'play');
    const {s, n} = await board(page), row = [...Array(n).keys()].find(y => ![...Array(n).keys()].some(x => s.includes(y * n + x) && x < 3)) ?? 0;
    await drag(page, [await spot(page, row * n), await spot(page, row * n + 2)]);
    assert.deepEqual((await board(page)).crosses, [0, 1, 2].map(x => row * n + x));
    // The same finger unpicks when it starts on a cross.
    await drag(page, [await spot(page, row * n), await spot(page, row * n + 1)]);
    assert.deepEqual((await board(page)).crosses, [row * n + 2]);
    await page.click('#undo');
    await page.click('#undo');
    assert.deepEqual((await board(page)).crosses, []);
    // Out of the basket onto a square it belongs on.
    const seat = () => page.evaluate(() => { const cat = __nap.scene.cats.find(cat => cat.state === 'basket' && !__nap.scene.cats.some(other => other !== cat && other.state === 'basket' && other.y > cat.y + 2)); return [cat.x, cat.y]; });
    const height = await page.evaluate(() => __nap.scene.cell);
    // A mouse holds the cat by its middle.
    await drag(page, [await seat(), await spot(page, s[0])]);
    await settled(page);
    assert.deepEqual((await board(page)).cats, [s[0]]);
    // Home again when it is dropped off the quilt.
    const [x, y] = await spot(page, s[0]);
    await drag(page, [[x, y], [x, y + height], [8, 60]]);
    await settled(page);
    const after = await board(page);
    assert.deepEqual(after.cats, []);
    await page.click('#undo');
    await settled(page);
    assert.deepEqual((await board(page)).cats, [s[0]]);
  });

  test(engine + ' · a drag that goes nowhere changes nothing', options, async t => {
    const {page} = await session(t, engine, {save: veteran(4), hash: '#cupboard-5'});
    await view(page, 'play');
    const {s, n} = await board(page), [a, b] = s;
    await call(page, a);
    await call(page, b);
    await settled(page);
    const steps = () => page.evaluate(() => __nap.play.past.length), now = async () => { const seen = await board(page); return {...seen, cats: seen.cats.sort((x, y) => x - y)}; }, before = await now(), depth = await steps();
    const same = async what => { await settled(page); assert.deepEqual([await now(), await steps()], [before, depth], what); assert.deepEqual(await page.evaluate(() => __nap.scene.cats.map(cat => cat.cell).filter(c => c >= 0).sort((a, b) => a - b)), [a, b], what); };
    // Onto somebody else, from the basket and from the quilt.
    await drag(page, [await waiting(page), await spot(page, a)]);
    await same('two cats never share a square');
    assert.match(await page.textContent('#tag'), /got there first/);
    await drag(page, [await spot(page, b), await spot(page, a)]);
    await same('a cat dropped on another one goes back');
    // Picked up and put down again.
    const [x, y] = await spot(page, a), far = await page.evaluate(() => __nap.scene.cell);
    await drag(page, [[x, y], [x + far, y + far], [x, y]]);
    await same('back on its own square');
    // Taken away by the phone, over a free square.
    const free = [...Array(n * n).keys()].find(c => !before.shut.includes(c) && !before.cats.includes(c));
    for (const from of [await spot(page, a), await waiting(page)]) {
      await finger(page, 'pointerdown', from);
      await finger(page, 'pointermove', [from[0] + 20, from[1] - 20]);
      await finger(page, 'pointermove', await spot(page, free));
      assert.equal(await page.evaluate(() => __nap.play.press.kind), 'carry');
      // Undo and hints wait until the cat is down.
      await page.keyboard.press('z');
      await page.keyboard.press('h');
      await finger(page, 'pointercancel', await spot(page, free));
      await same('a cancelled drag');
      assert.ok(await page.locator('#coach').isHidden());
    }
    await finger(page, 'pointerdown', await spot(page, free));
    assert.deepEqual((await board(page)).crosses, [free]);
    await finger(page, 'pointercancel', await spot(page, free));
    await same('a stitch the phone interrupted');
    // A whole line of them, too.
    const line = [...Array(n * n).keys()].filter(c => !before.shut.includes(c) && !before.cats.includes(c)), start = line.find(c => c % n < n - 1 && line.includes(c + 1));
    await finger(page, 'pointerdown', await spot(page, start));
    await finger(page, 'pointermove', await spot(page, start + 1));
    assert.deepEqual((await board(page)).crosses, [start, start + 1]);
    await finger(page, 'pointercancel', await spot(page, start + 1));
    await same('a line the phone interrupted');
    // Too close to somebody: a moon is gone, but the cat keeps the square it had.
    const near = before.shut.find(c => Math.max(Math.abs(c % n - a % n), Math.abs(Math.floor(c / n) - Math.floor(a / n))) === 1 && c !== b);
    await drag(page, [await spot(page, b), await spot(page, near)]);
    await page.waitForFunction(() => __nap.play.lock);
    const {cats, woke} = (await stored(page)).open['cupboard-5'];
    assert.deepEqual([cats.sort((x, y) => x - y), woke], [[a, b], true], 'saved before the fuss is over');
    await settled(page);
    assert.deepEqual([(await now()).cats, await steps()], [[a, b], depth]);
    await page.click('#undo');
    await settled(page);
    assert.deepEqual((await board(page)).cats, [a]);
  });

  test(engine + ' · a cat dropped on a goldfish bowl goes back, and nobody minds', options, async t => {
    const {page} = await session(t, engine, {save: veteran(24), hash: '#bay-1'});
    await view(page, 'play');
    const {s} = await board(page), bowl = await page.evaluate(() => __nap.play.p.bowls[0][0]);
    await call(page, s[0]);
    await settled(page);
    // Long enough that moving this cat for real would cost the moon.
    await page.evaluate(() => { __nap.play.time += 9; });
    const before = await board(page), depth = await page.evaluate(() => __nap.play.past.length);
    await drag(page, [await spot(page, s[0]), await spot(page, bowl)]);
    assert.match(await page.textContent('#tag'), /goldfish live there/);
    await settled(page);
    assert.deepEqual([await board(page), await page.evaluate(() => __nap.play.past.length)], [before, depth]);
    assert.equal(before.woke, false);
    await drag(page, [await waiting(page), await spot(page, bowl)]);
    await settled(page);
    assert.deepEqual(await board(page), before);
  });

  test(engine + ' · one quilt in two windows', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(48), hash: '#hallway-1'});
    await view(page, 'play');
    const {s} = await board(page), other = await context.newPage();
    await other.goto(base + 'nap-patch/?debug#hallway-1');
    await ready(other);
    await view(other, 'play');
    // Cats go to bed in the second window. The first one sees them, and its next stitch keeps them.
    for (const c of s.slice(0, 2)) await call(other, c);
    await settled(other);
    await stored(other);
    await page.bringToFront();
    await page.waitForFunction(() => __nap.play.cats.size === 2);
    await settled(page);
    const free = (await board(page)).shut.length, spare = await page.evaluate(() => { const {play} = __nap; return [...play.shut].findIndex((shut, c) => !shut && !play.cats.has(c) && !play.crosses.has(c) && !play.p.s.includes(c)); });
    assert.ok(free > 0);
    await tap(page, spare);
    const kept = (await stored(page)).open['hallway-1'];
    assert.deepEqual([kept.cats.sort((a, b) => a - b), kept.crosses], [s.slice(0, 2), [spare]]);
    // Both windows move before either has saved.
    const sorted = async p => { const {cats, crosses} = await board(p); return [cats.sort((a, b) => a - b), crosses]; };
    await other.waitForFunction(c => __nap.play.crosses.has(c), spare);
    for (const p of [page, other]) await p.evaluate(() => { __nap.save.save = () => {}; });
    await other.bringToFront();
    await call(other, s[2]);
    await page.bringToFront();
    const second = await page.evaluate(([spare, s]) => { const {play} = __nap; return [...play.shut].findIndex((shut, c) => !shut && !play.cats.has(c) && c !== spare && !s.includes(c)); }, [spare, s]);
    await tap(page, second);
    await stored(other);
    await page.waitForFunction(() => __nap.play.cats.size === 3);
    await stored(page);
    await other.waitForFunction(c => __nap.play.crosses.has(c), second);
    for (const p of [page, other]) assert.deepEqual(await sorted(p), [s.slice(0, 3), [spare, second].sort((a, b) => a - b)]);
    // A cat goes to bed over there while this window is still flying to the quilt.
    await page.evaluate(() => { __nap.home(); });
    await view(page, 'home');
    await other.bringToFront();
    await page.evaluate(() => { __nap.playRoom(4, 0); });
    await page.waitForFunction(() => __nap.moving && __nap.play.job?.id === 'hallway-1' && __nap.play.cats.size === 3);
    await call(other, s[3]);
    await stored(other);
    await page.bringToFront();
    await view(page, 'play');
    await page.waitForFunction(() => __nap.play.cats.size === 4);
    // A line the phone takes away goes, even when the other window saved something in the middle of it.
    const lined = await page.evaluate(s => { const {play} = __nap, {n} = play.m, free = c => !play.shut[c] && !play.cats.has(c) && !play.crosses.has(c) && !s.includes(c); return [...play.shut.keys()].find(c => c % n < n - 1 && free(c) && free(c + 1)); }, s);
    if (lined !== undefined) {
      const had = (await board(page)).crosses, extra = await other.evaluate(([s, lined]) => { const {play} = __nap; return [...play.shut.keys()].find(c => !play.shut[c] && !play.cats.has(c) && !play.crosses.has(c) && !s.includes(c) && c !== lined && c !== lined + 1); }, [s, lined]);
      await page.evaluate(() => { delete __nap.save.save; });
      await finger(page, 'pointerdown', await spot(page, lined));
      if (extra !== undefined) { await tap(other, extra); await stored(other); await page.waitForFunction(([id, c]) => __nap.data.open[id].crosses.includes(c), ['hallway-1', extra]); }
      await finger(page, 'pointermove', await spot(page, lined + 1));
      await finger(page, 'pointercancel', await spot(page, lined + 1));
      const want = [...had, ...extra === undefined ? [] : [extra]].sort((a, b) => a - b);
      await page.waitForFunction(want => JSON.stringify([...__nap.play.crosses].sort((a, b) => a - b)) === JSON.stringify(want), want);
      assert.deepEqual((await stored(page)).open['hallway-1'].crosses.sort((a, b) => a - b), want);
    }
    // A quilt that arrives late doesn't replace the one opened after it.
    await page.evaluate(async () => {
      const {play, scene, levels} = __nap, {loadCats} = scene, job = i => ({id: levels.journey.cupboard[i].id, p: levels.journey.cupboard[i], mode: 'room', title: 'x'});
      let let_ = null;
      scene.loadCats = () => new Promise(done => { let_ = done; });
      const slow = play.open(job(2));
      scene.loadCats = loadCats;
      await play.open(job(5));
      let_();
      await slow;
      if (play.job.id !== 'cupboard-6') throw Error(play.job.id);
    });
    // Back home, the room shows what the other window finished.
    await page.evaluate(() => { __nap.home(); });
    await view(page, 'home');
    await other.bringToFront();
    await other.evaluate(() => { delete __nap.save.save; __nap.save.save = () => setTimeout(__nap.save.flush, 50); });
    await solve(other);
    await other.waitForSelector('#done:not([hidden])');
    await page.bringToFront();
    await page.waitForFunction(() => /^1 of 12 sewn/.test(document.querySelector('#room-count').textContent));
    // The last two cats, one from each window, before either has saved. The quilt counts.
    for (const p of [page, other]) { await p.goto(base + 'nap-patch/?debug=2#hallway-2'); await ready(p); await view(p, 'play'); }
    const end = (await board(page)).s;
    for (const c of end.slice(0, -2)) await call(other, c);
    await settled(other);
    await stored(other);
    await page.waitForFunction(n => __nap.play.cats.size === n, end.length - 2);
    for (const p of [page, other]) await p.evaluate(() => { __nap.save.save = () => {}; });
    await call(other, end.at(-1));
    await page.bringToFront();
    await call(page, end.at(-2));
    await stored(other);
    await stored(page);
    // Whichever window hears of the other one first shows the end.
    await Promise.any([page, other].map(p => p.waitForSelector('#done:not([hidden])', {state: 'attached'})));
    const done = await stored(page);
    assert.deepEqual([done.quilts['hallway-2'], done.open['hallway-2']], [7, undefined]);
  });

  test(engine + ' · leaving early loses nothing and leaves nothing behind', options, async t => {
    const {page} = await session(t, engine, {save: veteran(5), hash: '#cupboard-6'});
    await view(page, 'play');
    const {s} = await board(page);
    for (const c of s.slice(0, -1)) await call(page, c);
    await settled(page);
    await call(page, s.at(-1));
    // The last cat is still in the air.
    await page.evaluate(() => { if (!__nap.scene.cats.some(cat => cat.state === 'air')) throw Error('too late'); document.querySelector('#leave').click(); });
    await view(page, 'home');
    const kept = await stored(page);
    assert.deepEqual([kept.quilts['cupboard-6'], kept.open], [7, {}]);
    await page.waitForTimeout(900);
    assert.ok(await page.locator('#done').isHidden(), 'no applause for an empty room');
    assert.deepEqual(await page.evaluate(() => [__nap.scene.lampGoal, __nap.scene.moonGoal, __nap.lullaby.on]), [1, 0, true]);
    assert.match(await page.textContent('#room-count'), /^6 of 12 sewn/);
  });

  test(engine + ' · boxes: the number that matters is on screen and in words', options, async t => {
    const {page} = await session(t, engine, {save: veteran(48), hash: '#hallway-3', insets: true});
    await view(page, 'play');
    const p = await page.evaluate(() => __nap.play.p), boxed = p.s.filter(c => p.boxes.includes(c)), open = p.s.filter(c => !p.boxes.includes(c));
    assert.equal(await page.textContent('#boxes'), 'Boxes 0 of ' + p.boxed);
    await call(page, boxed[0]);
    await settled(page);
    assert.equal(await page.textContent('#boxes'), 'Boxes 1 of ' + p.boxed);
    for (const c of boxed.slice(1)) await call(page, c);
    await settled(page);
    assert.match(await page.getAttribute('#boxes', 'class'), /full/);
    await page.keyboard.press('h');
    for (const target of TARGETS) {
      const inset = await setPose(page, target);
      await page.waitForTimeout(60);
      const r = await page.locator('#boxes').boundingBox(), size = page.viewportSize();
      assert.ok(await page.locator('#boxes').evaluate(el => el.scrollWidth <= el.clientWidth && getComputedStyle(el).fontSize >= '12'), target.name + ': the number is cut off');
      assert.ok(r.width > 80 && r.x >= inset.left && r.y >= inset.top && r.x + r.width <= size.width - inset.right && r.y + r.height <= size.height - inset.bottom, target.name);
      for (const other of ['#coach', '#where-name', '#leave', '#gear-play']) { const o = await page.locator(other).boundingBox(); assert.ok(!o || o.x >= r.x + r.width - .5 || r.x >= o.x + o.width - .5 || o.y >= r.y + r.height - .5 || r.y >= o.y + o.height - .5, `${target.name}: ${other} covers the label`); }
    }
    // With keys, the count is spoken as the cat takes its place, not a moment later.
    await page.tap('#undo');
    await settled(page);
    const last = await page.evaluate(list => list.find(c => !__nap.play.cats.has(c)), boxed);
    await page.evaluate(c => { document.activeElement.blur(); __nap.play.cursor = c; }, last);
    await page.keyboard.press('Enter');
    assert.match(await page.textContent('#speak'), /asleep, box, (\d) of \1 taken/);
    for (const c of open) await call(page, c);
    await page.waitForSelector('#done:not([hidden])');
  });

  test(engine + ' · the first lesson survives an undo and a cat in the wrong place', options, async t => {
    const {page} = await session(t, engine);
    await view(page, 'play');
    const says = async pattern => { await page.waitForFunction(pattern => new RegExp(pattern).test(document.querySelector('#coach p').textContent) && !document.querySelector('#coach').hidden, pattern.source); };
    const {s} = await board(page), single = await page.evaluate(() => __nap.play.m.groups.find(g => g.kind === 'patch' && g.cells.length === 1).cells[0]);
    await call(page, single);
    await says(/is down!/);
    await page.click('#undo');
    await says(/Tap once more/);
    await page.click('#undo');
    await says(/Tap it\./);
    await call(page, single);
    await says(/is down!/);
    await page.getByRole('button', {name: 'Got it'}).tap();
    await says(/Tap twice/);
    // A cat where the answer has none.
    await settled(page);
    const wrong = await page.evaluate(() => { const {play} = __nap; return [...play.shut].findIndex((shut, c) => !shut && !play.cats.has(c) && !play.p.s.includes(c)); });
    await call(page, wrong);
    await says(/no way to finish/);
    await settled(page);
    await tap(page, wrong);
    await says(/Tap twice/);
    await tap(page, s.find(c => c !== single));
    await page.click('#undo');
    await solve(page);
    await page.waitForSelector('#done:not([hidden])');
  });

  test(engine + ' · the graphics card forgets everything, at home and in a quilt', options, async t => {
    const {page} = await session(t, engine, {save: veteran(3)});
    await view(page, 'home');
    const lose = async () => {
      if (!await page.evaluate(() => { globalThis.lost = __nap.scene.gl.getExtension('WEBGL_lose_context'); return !!lost; })) return false;
      await page.evaluate(async () => { lost.loseContext(); await new Promise(done => setTimeout(done, 80)); lost.restoreContext(); });
      await page.waitForFunction(() => !__nap.scene.lost && __nap.scene.bed && __nap.scene.roomArt);
      await page.waitForTimeout(120);
      return true;
    };
    if (!await lose()) return t.skip('no way to lose a context here');
    await page.tap('#go');
    await view(page, 'play');
    const {s} = await board(page);
    await call(page, s[0]);
    await settled(page);
    await lose();
    assert.equal(await page.evaluate(() => __nap.scene.gl.getError()), 0);
    await call(page, s[1]);
    await settled(page);
    assert.deepEqual((await board(page)).cats, s.slice(0, 2));
  });

  test(engine + ' · a save from a later release is left alone', options, async t => {
    const later = JSON.stringify({...veteran(6), v: 4, dreams: ['fish']}), {page} = await session(t, engine, {save: later});
    await page.getByRole('heading', {name: 'Nap Patch has moved on'}).waitFor();
    await page.keyboard.press('Escape');
    await page.evaluate(() => { __nap.playRoom(0, 6); });
    await view(page, 'play');
    await call(page, (await board(page)).s[0]);
    await settled(page);
    assert.equal(await page.evaluate(k => { __nap.save.flush(); return localStorage.getItem(k); }, key), later);
  });

  test(engine + ' · crowding a cat wakes it, a grey square explains itself, and a reload keeps the quilt', options, async t => {
    const {page} = await session(t, engine, {save: veteran(3), hash: '#cupboard-4'});
    await view(page, 'play');
    const {s} = await board(page);
    await call(page, s[0]);
    await settled(page);
    const near = (await board(page)).shut.find(c => c !== s[0]);
    await tap(page, near);
    assert.match(await page.textContent('#tag'), /Too close|has this/);
    assert.deepEqual((await board(page)).cats, [s[0]]);
    const from = await page.evaluate(() => { const cat = __nap.scene.cats.find(cat => cat.state === 'basket'); return [cat.x, cat.y]; });
    await drag(page, [from, await spot(page, near)]);
    await page.waitForFunction(() => __nap.play.woke);
    await settled(page);
    const now = await board(page);
    assert.deepEqual(now.cats, [s[0]]);
    const free = [...Array(now.n ** 2).keys()].find(c => !now.shut.includes(c) && !now.cats.includes(c) && c !== s[1]);
    await tap(page, free);
    await stored(page);
    await page.reload();
    await ready(page);
    await view(page, 'play');
    const kept = await board(page);
    assert.deepEqual([kept.cats, kept.crosses, kept.woke], [[s[0]], [free], true]);
    await solve(page);
    await page.waitForSelector('#done:not([hidden])');
    // Somebody woke up, so one moon is missing.
    assert.equal(await page.locator('#moons i.on').count(), 2);
    assert.equal((await stored(page)).quilts['cupboard-4'], 5);
  });

  test(engine + ' · hints name a reason and can finish any quilt, with keys alone', options, async t => {
    const {page} = await session(t, engine, {save: veteran(60), hash: '#attic-1', size: [1280, 800], context: {hasTouch: false, isMobile: false}});
    await view(page, 'play');
    // Keys: walk to a square of the answer, cross it, then call the cat.
    const {s, n} = await board(page);
    await page.keyboard.press('ArrowDown');
    const at = await page.evaluate(() => __nap.play.cursor), [dx, dy] = [s[0] % n - at % n, Math.floor(s[0] / n) - Math.floor(at / n)];
    for (let i = 0; i < Math.abs(dx); i++) await page.keyboard.press(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    for (let i = 0; i < Math.abs(dy); i++) await page.keyboard.press(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    await page.keyboard.press(' ');
    assert.deepEqual((await board(page)).crosses, [s[0]]);
    await page.keyboard.press('Enter');
    await settled(page);
    assert.deepEqual((await board(page)).cats, [s[0]]);
    assert.match(await page.textContent('#speak'), /asleep/);
    for (let i = 0; i < 90 && !(await board(page)).over; i++) {
      await page.keyboard.press('h');
      assert.ok((await page.textContent('#coach p')).length > 10);
      await page.keyboard.press('h');
      await page.waitForFunction(() => __nap.play.over || !__nap.play.lock && !__nap.play.clock.busy);
    }
    await page.waitForSelector('#done:not([hidden])');
    assert.equal((await stored(page)).quilts['attic-1'], 3);
  });

  test(engine + ' · a browser that keeps nothing says so', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(1), insets: true});
    await context.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    await page.goto(base + 'nap-patch/?debug=2#attic-1');
    await page.waitForFunction(() => globalThis.__nap && __nap.view !== 'wait');
    await page.evaluate(() => { __nap.data.told.push('x'); __nap.save.flush(); });
    assert.match(await page.locator('.unsaved[role=alert]').textContent(), /isn’t saving your quilts/);
    for (const target of TARGETS) {
      const inset = await setPose(page, target), [l, top, r, b, w, h] = await page.evaluate(() => { const r = document.querySelector('.unsaved button').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, innerWidth, innerHeight]; });
      assert.ok(r - l >= 43.9 && b - top >= 43.9 && l >= inset.left && top >= inset.top && r <= w - inset.right && b <= h - inset.bottom, `${target.name}: ${[l, top, r, b]} of ${[w, h]}`);
    }
    await page.locator('.unsaved button').tap();
    assert.equal(await page.locator('.unsaved').count(), 0);
  });

  test(engine + ' · tonight’s quilt, the calendar and the candle', options, async t => {
    const {page} = await session(t, engine, {save: veteran(21)});
    await view(page, 'home');
    await page.tap('#tonight');
    await page.getByRole('button', {name: 'Tuck everybody in'}).tap();
    await view(page, 'play');
    assert.equal(await page.textContent('#where-name'), 'Tonight');
    await solve(page);
    await page.waitForSelector('#done:not([hidden])');
    const day = await page.evaluate(() => __nap.play.job.day);
    assert.equal((await stored(page)).nights[day], 7);
    await page.getByRole('button', {name: 'Good night'}).tap();
    await view(page, 'home');
    // The twenty-second quilt brings somebody new.
    await page.waitForSelector('dialog[open]');
    assert.match(await page.textContent('dialog[open] h2'), /Scuttle moved in/);
    await page.getByRole('button', {name: 'Welcome home'}).tap();
    await page.waitForFunction(() => !document.querySelector('dialog[open]') && __nap.data.met.includes('possum'));
    await page.tap('#tonight');
    assert.equal(await page.locator('.month .today.sewn').count(), 1);
    await page.getByRole('button', {name: 'Close'}).tap();
    await page.tap('#candle');
    await page.waitForFunction(() => __nap.candle?.running);
    const first = await page.evaluate(() => __nap.candle.left);
    await solve(page);
    await page.waitForFunction(() => __nap.candle?.quilts === 1 && __nap.candle.running);
    assert.ok(await page.evaluate(() => __nap.candle.left) > first - 12, 'a finished quilt adds wax');
    await page.evaluate(() => __nap.burn(.2));
    await page.waitForSelector('#done:not([hidden])');
    assert.match(await page.textContent('#done h2'), /5 tucked in/);
    // Out through the door while the next quilt is on its way. The candle after that starts from its own first quilt.
    await page.getByRole('button', {name: 'Another candle'}).tap();
    await page.waitForFunction(() => __nap.candle?.running && !__nap.moving);
    await solve(page);
    await page.waitForFunction(() => __nap.candle.quilts === 1 && __nap.play.clock.busy && !__nap.moving);
    await page.evaluate(() => document.querySelector('#leave').click());
    await view(page, 'home');
    await page.tap('#candle');
    await page.waitForFunction(() => __nap.candle?.running && !__nap.moving);
    const job = await page.evaluate(() => { globalThis.job = __nap.play.job; return __nap.candle.quilts; });
    await page.waitForTimeout(1600);
    assert.deepEqual([job, await page.evaluate(() => __nap.candle.quilts), await page.evaluate(() => __nap.play.job === job)], [0, 0, true]);
    await page.evaluate(() => __nap.burn(.2));
    await page.waitForSelector('#done:not([hidden])');
    assert.deepEqual((await stored(page)).candle, {best: 5, runs: 2, total: 10});
  });

  test(engine + ' · a room door, a fold in the middle of a drag, and a quilt on every pose', options, async t => {
    const {page} = await session(t, engine, {save: veteran(30), hash: '#bay-7', insets: true});
    await view(page, 'play');
    const {s} = await board(page);
    const pose = name => setPose(page, TARGETS.find(target => target.name === name));
    await pose('duo-app-folded');
    await page.waitForTimeout(150);
    const from = await page.evaluate(() => { const cat = __nap.scene.cats.find(cat => cat.state === 'basket' && cat.patch === __nap.play.m.patchOf[__nap.play.p.s[0]]); return [cat.x, cat.y]; });
    await page.mouse.move(...from);
    await page.mouse.down();
    await page.mouse.move(from[0], from[1] - 60, {steps: 5});
    await pose('duo-app-open');
    await page.waitForTimeout(150);
    await page.mouse.move(...await spot(page, s[0]), {steps: 6});
    await page.mouse.up();
    await settled(page);
    assert.deepEqual((await board(page)).cats, [s[0]], 'the cat stays in hand while the phone unfolds');
    for (const target of TARGETS) {
      const inset = await setPose(page, target);
      await page.waitForTimeout(60);
      const seen = await page.evaluate(() => ({cells: [0, __nap.play.m.size - 1].map(c => __nap.spot(c)), half: __nap.scene.cell / 2, w: innerWidth, h: innerHeight, controls: ['#leave', '#gear-play', '#undo', '#hint'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [s, r.left, r.top, r.right, r.bottom]; })}));
      const [[x0, y0], [x1, y1]] = seen.cells, {half} = seen;
      for (const [what, l, top, r, b] of [['quilt', x0 - half, y0 - half, x1 + half, y1 + half], ...seen.controls]) assert.ok(l >= inset.left - .5 && top >= inset.top - .5 && r <= seen.w - inset.right + .5 && b <= seen.h - inset.bottom + .5, `${target.name}: ${what} leaves the safe area`);
      for (const [what, l, top, r, b] of seen.controls) assert.ok(r - l >= 43.9 && b - top >= 43.9, `${target.name}: ${what} is too small`);
    }
  });

  test(engine + ' · a save from before the animals came: everybody new turns up at once, on every pose', options, async t => {
    // The ones that moved out leave no trace, and the ones that stayed are still friends.
    const old = {...veteran(40), v: 2, met: CATS_OF_2, naps: {ginger: 9, smoke: 4}};
    const {page} = await session(t, engine, {save: old, insets: true});
    await page.waitForSelector('dialog[open]');
    const first = ['koala', 'otter', 'wombat', 'ginger', 'quokka', 'corgi'], stayed = ['tuxedo', 'calico', 'siamese', 'patchwork'];
    const fresh = ['penguin', 'platypus', 'echidna', 'bunny', 'redpanda', 'possum', 'wallaby', 'duckling', 'capybara', 'lamb'];
    assert.match(await page.textContent('dialog[open] h2'), new RegExp(`^${fresh.length} new friends moved in`));
    assert.equal(await page.locator('.crowd > span').count(), fresh.length);
    for (const target of TARGETS) {
      const inset = await setPose(page, target);
      await page.waitForTimeout(80);
      const seen = await page.evaluate(() => { const box = q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }; return {card: box('dialog[open]'), button: box('dialog[open] .felt.gold'), w: innerWidth, h: innerHeight}; }), [l, top, r, b] = seen.button;
      assert.ok(l >= inset.left - .5 && r <= seen.w - inset.right + .5 && top >= inset.top && b <= seen.h - inset.bottom + .5 && b - top >= 43.9, `${target.name}: the button is not in reach ${JSON.stringify(seen)}`);
    }
    await page.getByRole('button', {name: 'Welcome home'}).tap();
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));
    const kept = await stored(page);
    assert.deepEqual([...kept.met].sort(), [...first, ...stayed, ...fresh].sort());
    assert.deepEqual(kept.naps, {ginger: 9});
    await page.waitForTimeout(400);
    assert.equal(await page.locator('dialog[open]').count(), 0, 'one card for all of them');
    // The save says it is newer now, so a window still on 2.0 stops writing instead of dropping the new ones.
    assert.equal(kept.v, 3);
    // A link to tonight's quilt or the candle comes first. The new ones wait at home.
    const linked = await session(t, engine, {save: old, hash: '#candle'});
    await view(linked.page, 'play');
    assert.equal(await linked.page.locator('dialog[open]').count(), 0);
    assert.deepEqual((await linked.page.evaluate(() => __nap.data.met)).toSorted(), [...first, ...stayed].sort());
  });

  test(engine + ' · new friends are welcomed once, in one window, and never in the middle of a quilt', options, async t => {
    const {page, context, base} = await session(t, engine, {save: {...veteran(40), v: 2, met: CATS_OF_2}, hash: '#candle'});
    await page.close();
    // Their pictures come late, so three windows are waiting for them at the same time.
    const windows = [];
    for (let i = 0; i < 3; i++) {
      const w = await context.newPage(), late = new Promise(done => { w.arrive = done; });
      await w.route(/sleepers\/(penguin|platypus|echidna|bunny|redpanda|possum)\.webp/, async route => { await late; await route.continue(); });
      await w.goto(base + 'nap-patch/?debug', {waitUntil: 'commit'});
      await ready(w);
      windows.push(w);
    }
    const [one, two, busy] = windows, cards = async () => { const all = []; for (const w of windows) all.push(await w.locator('dialog[open]').count()); return all; };
    assert.deepEqual(await cards(), [0, 0, 0]);
    await busy.evaluate(() => { __nap.playRoom(0, 0); });
    await view(busy, 'play');
    busy.arrive();
    await one.waitForTimeout(700);
    assert.deepEqual(await cards(), [0, 0, 0], 'nobody walks into a quilt');
    one.arrive();
    await one.waitForSelector('dialog[open]');
    await stored(one);
    await two.waitForFunction(() => __nap.data.met.length === 20);
    two.arrive();
    await two.waitForTimeout(700);
    assert.deepEqual(await cards(), [1, 0, 0], 'one card in one window');
    const {met} = await stored(two);
    assert.equal(met.length, 20);
    assert.equal(new Set(met).size, 20);
  });

  test(engine + ' · a broken save, less motion, and settings that stick', options, async t => {
    const {page} = await session(t, engine, {save: '{"v":2,"quilts":{"cupboard-1":99,"__proto__":7},"open":{"cupboard-2":{"cats":[0,1,2,3],"crosses":"no"}},"met":["ginger","nobody"],"room":-3,"told":7,"set":{"tap":"claw","sfx":"yes"},"candle":[]}', context: {reducedMotion: 'reduce'}});
    await page.waitForFunction(() => !__nap.moving && __nap.view !== 'wait');
    await page.evaluate(() => { __nap.data.told.push('learn', 'drag'); __nap.home(); });
    await view(page, 'home');
    await page.evaluate(() => { __nap.playRoom(0, 1); });
    await page.waitForFunction(() => __nap.play.job?.id === 'cupboard-2');
    await view(page, 'play');
    assert.deepEqual((await board(page)).cats, [0], 'cats that would touch are not restored');
    await page.tap('#gear-play');
    await page.locator('.switch', {hasText: 'First tap calls a sleeper'}).tap();
    await page.locator('.switch', {hasText: 'Grey out taken squares'}).tap();
    await page.getByRole('button', {name: 'Close'}).tap();
    const {s} = await board(page);
    await tap(page, 0);
    await settled(page);
    await tap(page, s.at(-1));
    await settled(page);
    const now = await board(page);
    assert.deepEqual([now.cats, now.shut], [[s.at(-1)], []]);
    const kept = await stored(page);
    assert.deepEqual([kept.set.tap, kept.set.dim, kept.set.sfx], ['cat', false, true]);
  });

  test(engine + ' · plays offline, a later room included', options, async t => {
    const {page, base, disconnect} = await session(t, engine, {save: veteran(72), debug: false});
    await ready(page);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    // Everything on the worker's own list is there once the background download is done.
    let list;
    new Function('importScripts', 'serveGame', await readFile(new URL('../sw.js', import.meta.url), 'utf8'))(() => {}, game => { list = [...game.core, ...game.rest]; });
    const missing = () => page.evaluate(async list => { const has = await Promise.all(list.map(file => caches.match(file))); return list.filter((_, i) => !has[i]); }, list);
    for (let i = 0; i < 120 && (await missing()).length; i++) await page.waitForTimeout(500);
    assert.deepEqual(await missing(), []);
    disconnect();
    await page.goto(base + 'nap-patch/?debug#library-1');
    await ready(page);
    await view(page, 'play');
    assert.equal((await board(page)).n, 8);
    assert.ok(await page.evaluate(() => __nap.scene.drawn.size) >= 6);
  });
}
