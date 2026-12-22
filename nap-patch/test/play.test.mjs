// Plays the game in a browser with real taps, drags and keys.
// Run with ARCADE_MODULES pointing to the node_modules directory containing Playwright.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {test} from 'node:test';
import {TARGETS, serveInsets, setPose} from '../../test/devices.mjs';
import {site} from '../../test/play-site.mjs';

const directory = process.env.ARCADE_MODULES, options = {skip: !directory && 'Set ARCADE_MODULES for browser tests', timeout: 240000};
const engines = process.env.ARCADE_BROWSER ? [process.env.ARCADE_BROWSER] : ['chromium', 'webkit'];
const levels = JSON.parse(await readFile(new URL('../levels.json', import.meta.url), 'utf8')), key = 'nap-patch.v2';
const rooms = Object.keys(levels.journey);
// A player who has sewn `count` quilts and seen every explanation.
const veteran = (count = 0, more = {}) => ({v: 2, quilts: Object.fromEntries(rooms.flatMap(id => levels.journey[id]).slice(0, count).map(q => [q.id, 7])), told: ['learn', 'drag', 'candle', 'given', 'bowls', 'cukes', 'boxes', 'twins', 'pairs'], room: Math.min(9, Math.floor(count / 12)), ...more});

async function session(t, engine, {save, size = [402, 778], hash = '', debug = true, context: extra = {}, insets = false} = {}) {
  const stops = [], base = await site({after: stop => stops.push(stop)});
  const disconnect = () => { while (stops.length) stops.pop()(); };
  const browser = await createRequire(import.meta.url)(resolve(directory, 'playwright'))[engine].launch({args: engine === 'chromium' ? ['--enable-unsafe-swiftshader', '--mute-audio'] : []});
  const context = await browser.newContext({viewport: {width: size[0], height: size[1]}, hasTouch: true, isMobile: true, ...extra}), page = await context.newPage(), errors = [];
  page.setDefaultTimeout(30000);
  page.on('pageerror', e => errors.push(e.message));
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
    assert.match(await page.textContent('#coach'), /Every patch wants one sleeping cat/);
    const single = await page.evaluate(() => __nap.play.m.groups.find(g => g.kind === 'patch' && g.cells.length === 1).cells[0]);
    await tap(page, single);
    assert.match(await page.textContent('#coach'), /Tap once more/);
    await tap(page, single);
    await page.waitForFunction(() => /is down!/.test(document.querySelector('#coach').textContent));
    assert.deepEqual((await board(page)).cats, [single]);
    await page.getByRole('button', {name: 'Got it'}).tap();
    assert.match(await page.textContent('#coach'), /Tap twice to call its cat/);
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

  test(engine + ' · tonight’s quilt, the calendar and the candle', options, async t => {
    const {page} = await session(t, engine, {save: veteran(20)});
    await view(page, 'home');
    await page.tap('#tonight');
    await page.getByRole('button', {name: 'Tuck in tonight’s cats'}).tap();
    await view(page, 'play');
    assert.equal(await page.textContent('#where-name'), 'Tonight');
    await solve(page);
    await page.waitForSelector('#done:not([hidden])');
    const day = await page.evaluate(() => __nap.play.job.day);
    assert.equal((await stored(page)).nights[day], 7);
    await page.getByRole('button', {name: 'Good night'}).tap();
    await view(page, 'home');
    // Everybody who has earned a place turns up, one card each.
    for (const met = await page.evaluate(() => __nap.data.met.length); await page.locator('dialog[open]').waitFor({timeout: 1500}).then(() => true, () => false);) {
      await page.getByRole('button', {name: 'Welcome home'}).tap();
      assert.ok(await page.evaluate(() => __nap.data.met.length) > met);
    }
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
    assert.match(await page.textContent('#done h2'), /5 cats tucked in/);
    assert.deepEqual((await stored(page)).candle, {best: 5, runs: 1, total: 5});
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

  test(engine + ' · a broken save, less motion, and settings that stick', options, async t => {
    const {page} = await session(t, engine, {save: '{"v":2,"quilts":{"cupboard-1":99,"__proto__":7},"open":{"cupboard-2":{"cats":[0,1,2,3],"crosses":"no"}},"met":["ginger","nobody"],"room":-3,"told":7,"set":{"tap":"claw","sfx":"yes"},"candle":[]}', context: {reducedMotion: 'reduce'}});
    await page.waitForFunction(() => !__nap.moving && __nap.view !== 'wait');
    await page.evaluate(() => { __nap.data.told.push('learn', 'drag'); __nap.home(); });
    await view(page, 'home');
    await page.evaluate(() => { __nap.playRoom(0, 1); });
    await page.waitForFunction(() => __nap.play.job?.id === 'cupboard-2');
    await view(page, 'play');
    assert.deepEqual((await board(page)).cats, [], 'cats that would touch are not restored');
    await page.tap('#gear-play');
    await page.locator('.switch', {hasText: 'First tap calls a cat'}).tap();
    await page.locator('.switch', {hasText: 'Grey out taken squares'}).tap();
    await page.getByRole('button', {name: 'Close'}).tap();
    const {s} = await board(page);
    await tap(page, s[0]);
    await settled(page);
    const now = await board(page);
    assert.deepEqual([now.cats, now.shut], [[s[0]], []]);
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
