// Plays the game in a browser with real drags, taps and keys.
// Run with ARCADE_MODULES pointing to the node_modules directory containing Playwright.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {test} from 'node:test';
import {TARGETS, serveInsets, setPose} from '../../test/devices.mjs';
import {site} from '../../test/play-site.mjs';
import {daily} from '../days.js';
import {COLLECTIONS} from '../pieces.js';
import {idOf} from '../save.js';

const directory = process.env.ARCADE_MODULES, options = {skip: !directory && 'Set ARCADE_MODULES for browser tests', timeout: 300000};
const engines = process.env.ARCADE_BROWSER ? [process.env.ARCADE_BROWSER] : ['chromium', 'webkit'];
const key = 'jewel-swap.v2', TOLD = ['learn', 'match', 'no', 'colour', 'flare', 'burst', 'moth', 'prism', 'marks', 'rush', ...COLLECTIONS.map(c => c.id)];
// Somebody who made the first `count` pieces with two sparkles each and has read every card.
const veteran = (count = 0, more = {}) => ({v: 1, made: Object.fromEntries(Array.from({length: count}, (_, n) => [idOf(Math.floor(n / 12), n % 12), {m: 20, s: 2}])), told: TOLD, room: Math.min(9, Math.floor(count / 12)), ...more});

async function session(t, engine, {save, size = [402, 778], hash = '', debug = true, context: extra = {}, insets = false, now} = {}) {
  const stops = [], base = await site({after: stop => stops.push(stop)});
  const disconnect = () => { while (stops.length) stops.pop()(); };
  const browser = await createRequire(import.meta.url)(resolve(directory, 'playwright'))[engine].launch({args: engine === 'chromium' ? ['--enable-unsafe-swiftshader', '--mute-audio'] : []});
  const context = await browser.newContext({viewport: {width: size[0], height: size[1]}, hasTouch: true, isMobile: true, ...extra}), page = await context.newPage(), errors = [];
  page.setDefaultTimeout(40000);
  // WebKit reports a sound that was still on its way when the page was left. The loader catches it.
  page.on('pageerror', e => { if (!/\/sounds\/[\w-]+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
  page.on('request', r => { if (!r.url().startsWith(base) && /^https?:/.test(r.url())) errors.push('asked for ' + r.url()); });
  t.after(async () => { await browser.close(); disconnect(); assert.deepEqual(errors, []); });
  if (insets) await serveInsets(page, base);
  if (now) await page.clock.setFixedTime(new Date(now));
  // The same trays every time.
  await page.addInitScript(() => { let s = 7; Math.random = () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 | 0; return ((s ^ s >>> 14) >>> 0) / 4294967296; }; });
  if (save !== undefined) await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1'); } }, [key, typeof save === 'string' ? save : JSON.stringify(save)]);
  await page.goto(base + 'jewel-swap/' + (debug ? '?debug' : '') + hash);
  if (debug) await ready(page);
  return {page, context, base, disconnect, errors};
}
const ready = page => page.waitForSelector('html[data-ready]');
const view = (page, name) => page.waitForFunction(name => __jewel.view === name && !__jewel.moving, name);
const calm = page => page.waitForFunction(() => { const {tray, show} = __jewel.play; return tray.quiet && tray.still && !show.busy; });
const state = page => page.evaluate(() => { const {tray, log} = __jewel.play; return {moves: tray.moves, need: tray.need, way: tray.way, grid: tray.grid.map(j => j && [j.id, j.kind, j.fx, j.frost, j.hp, j.mood]), swaps: log.length}; });
const spot = (page, cell) => page.evaluate(cell => __jewel.show.middle(cell), cell);
const stored = page => page.evaluate(k => { __jewel.save.flush(); return JSON.parse(localStorage.getItem(k)); }, key);
// Two neighbours that match, or two that don't.
const pair = (page, good = true) => page.evaluate(good => { const {tray} = __jewel.play; if (good) return __jewel.best(tray); for (let i = 9; i < 54; i++) if (i % 8 < 6 && tray.free(i) && tray.free(i + 1) && !tray.would(i, i + 1)) return [i, i + 1]; }, good);
// A finger the test can take away half way, as a phone does for a call or a swipe home.
const finger = (page, type, [x, y], id = 9) => page.evaluate(([type, x, y, id]) => { document.querySelector('#stage').dispatchEvent(new PointerEvent(type, {pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, isPrimary: true})); }, [type, x, y, id]);
const between = ([ax, ay], [bx, by], t) => [ax + (bx - ax) * t, ay + (by - ay) * t];
async function drag(page, a, b) {
  const from = await spot(page, a), to = await spot(page, b);
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(...to, {steps: 6});
  await page.mouse.up();
}
// Plays on until the last jewel is set but still in the air, and then does something at once.
const almost = (page, then) => page.evaluate(then => { const {play} = __jewel; for (let i = 0; i < 60 * 900 && !play.tray.over; i++) { if (play.tray.quiet && play.tray.still) __jewel.auto(); play.step(1 / 60); } if (play.finished) throw Error('it has landed already'); (0, eval)(then); return play.tray.moves; }, then);
// Makes the piece on the bench with good swaps, faster than the clock on the wall.
const make = (page, least = 0) => page.evaluate(least => { const {play} = __jewel; for (let i = 0; i < 60 * 900 && !play.finished && play.tray.left > least; i++) { if (play.tray.quiet && play.tray.still && !play.tray.over) __jewel.auto(); play.step(1 / 60); } return play.tray.moves; }, least);
const says = (page, words) => page.waitForFunction(words => !document.querySelector('#note').hidden && document.querySelector('#note').textContent.includes(words), words);

test('the pieces of a day are the same in every browser', options, async t => {
  const want = Array.from({length: 420}, (_, n) => daily(n).options.need.join()).join(';');
  for (const engine of engines) {
    const {page} = await session(t, engine, {save: veteran(1)});
    assert.equal(await page.evaluate(async () => { const {daily} = await import('./days.js'); return Array.from({length: 420}, (_, n) => daily(n).options.need.join()).join(';'); }), want, engine);
  }
});

for (const engine of engines) {
  test(engine + ' · the first visit shows one swap, fills the brooch and leads to the next piece', options, async t => {
    const {page} = await session(t, engine);
    await view(page, 'bench');
    assert.match(await page.textContent('#note'), /Drag a jewel onto its neighbour/);
    await page.waitForSelector('#hand:not([hidden])');
    const [a, b] = await page.evaluate(async () => (await import('./rules.js')).simple(__jewel.play.tray));
    await drag(page, a, b);
    await says(page, 'flies to the brooch');
    assert.ok(await page.locator('#hand').isHidden());
    await calm(page);
    const {moves, need} = await state(page);
    assert.equal(moves, 1);
    assert.ok(need.reduce((x, y) => x + y) <= 58);
    await make(page);
    await view(page, 'done');
    assert.equal(await page.textContent('#done h2'), 'Daisy');
    assert.equal(await page.locator('#score i.on').count(), (await stored(page)).made['garden-1'].s);
    assert.deepEqual((await stored(page)).open, {});
    await page.locator('#row .brass').tap();
    await page.waitForFunction(() => __jewel.play.job.id === 'garden-2' && __jewel.view === 'bench' && !__jewel.moving);
    assert.equal(await page.textContent('#name'), 'Tulip');
    assert.deepEqual(Object.keys((await stored(page)).made), ['garden-1']);
  });

  test(engine + ' · dragging, flicking, tapping and keys all swap, and a wrong swap swings back', options, async t => {
    const {page} = await session(t, engine, {save: veteran(52, {told: TOLD.filter(k => k !== 'no')}), hash: '#aviary-5'});
    await view(page, 'bench');
    await calm(page);
    const before = await state(page), [c, d] = await pair(page, false), back = () => page.waitForFunction(() => [...__jewel.show.looks.values()].every(l => Math.abs(l.ox) + Math.abs(l.oy) < .01 && !l.up));
    await drag(page, c, d);
    await says(page, 'swing back');
    await back();
    assert.deepEqual(await state(page), before);
    // Taken away by the phone half way, over a swap that would have been fine.
    const [e, f] = await pair(page), from = await spot(page, e), to = await spot(page, f);
    await finger(page, 'pointerdown', from);
    await finger(page, 'pointermove', between(from, to, .3));
    await finger(page, 'pointermove', between(from, to, .55));
    assert.equal(await page.evaluate(() => __jewel.play.fingers.size), 1);
    await finger(page, 'pointercancel', between(from, to, .55));
    await back();
    assert.deepEqual(await state(page), before);
    // Off the jewel and back again before letting go.
    await finger(page, 'pointerdown', from);
    await finger(page, 'pointermove', between(from, to, .5));
    await page.waitForTimeout(80);
    await finger(page, 'pointermove', between(from, to, .05));
    await page.waitForTimeout(180);
    await finger(page, 'pointermove', from);
    await finger(page, 'pointerup', from);
    await back();
    assert.deepEqual(await state(page), before);
    const moved = async (n, how) => { await page.waitForFunction(n => __jewel.play.tray.moves === n, n); await calm(page); assert.equal((await state(page)).swaps, n, how); };
    await drag(page, e, f);
    await moved(1, 'a drag');
    // A quick flick that covers a fifth of a cell.
    const [g, h] = await pair(page), start = await spot(page, g), end = between(start, await spot(page, h), .2);
    await page.evaluate(([[x, y], [u, v]]) => { const send = (type, clientX, clientY) => document.querySelector('#stage').dispatchEvent(new PointerEvent(type, {pointerId: 4, pointerType: 'touch', clientX, clientY, bubbles: true, isPrimary: true})); send('pointerdown', x, y); send('pointermove', (x + u) / 2, (y + v) / 2); send('pointermove', u, v); send('pointerup', u, v); }, [start, end]);
    await moved(2, 'a flick');
    const [i, j] = await pair(page);
    await page.touchscreen.tap(...await spot(page, i));
    assert.equal(await page.evaluate(() => __jewel.play.picked), i);
    await page.touchscreen.tap(...await spot(page, j));
    await moved(3, 'two taps');
    // Keys: the first press shows where you are.
    await page.keyboard.press('ArrowRight');
    const cursor = await page.evaluate(() => __jewel.play.cursor);
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(() => __jewel.play.cursor), cursor + 1);
    assert.match(await page.textContent('#speak'), /^Row 4, column 5: /);
    const [k, l] = await pair(page);
    await page.evaluate(k => { __jewel.play.cursor = k; }, k);
    await page.keyboard.press(' ');
    assert.match(await page.textContent('#speak'), /picked up$/);
    await page.keyboard.press({1: 'ArrowRight', '-1': 'ArrowLeft', 8: 'ArrowDown', '-8': 'ArrowUp'}[l - k]);
    await moved(4, 'keys');
    await page.keyboard.press('h');
    await page.waitForFunction(() => __jewel.show.hint);
    assert.match(await page.textContent('#speak'), /^Hint: row/);
    await page.keyboard.press('Escape');
    await view(page, 'home');
  });

  test(engine + ' · a swap asked for too early waits for the jewels to land', options, async t => {
    const {page} = await session(t, engine, {save: veteran(4), hash: '#garden-5'});
    await view(page, 'bench');
    await calm(page);
    const answers = await page.evaluate(() => {
      const {play} = __jewel, {tray} = play, at = (x, y) => y * 8 + x, [a, b, ...others] = [...tray.kinds, ...[0, 1, 2, 3, 4, 5, 6].filter(k => !tray.kinds.includes(k))], paint = {[at(2, 3)]: a, [at(3, 3)]: a, [at(4, 2)]: a, [at(4, 3)]: b, [at(5, 0)]: b, [at(5, 1)]: b};
      tray.grid.forEach((j, i) => Object.assign(j, {kind: paint[i] ?? others[(i % 8 + 2 * (i >> 3)) % 5], fx: 0}));
      // The jewel that comes up from (4, 3) is needed again at once, one place to the right.
      return [play.ask(at(4, 2), at(4, 3)), play.ask(at(4, 2), at(5, 2)), !!play.wish, tray.moves];
    });
    assert.deepEqual(answers, ['yes', 'busy', true, 1]);
    await page.waitForFunction(() => __jewel.play.tray.moves === 2);
    assert.equal((await state(page)).swaps, 2);
  });

  test(engine + ' · folding the phone keeps the jewel in hand, and everything fits on every pose', options, async t => {
    const {page} = await session(t, engine, {save: veteran(26), hash: '#sea-3', insets: true});
    await view(page, 'bench');
    await calm(page);
    const pose = async name => { const target = TARGETS.find(target => target.name === name); await setPose(page, target); await page.waitForTimeout(180); };
    await pose('duo-app-folded');
    const [a, b] = await pair(page), from = await spot(page, a), half = between(from, await spot(page, b), .45);
    await page.mouse.move(...from);
    await page.mouse.down();
    await page.mouse.move(...half, {steps: 4});
    await pose('duo-app-open');
    assert.deepEqual(await page.evaluate(() => [__jewel.play.fingers.size, __jewel.play.tray.moves]), [1, 0]);
    const held = await page.evaluate(() => { const [f] = __jewel.play.fingers.values(); return f.far; });
    assert.ok(Math.abs(held - .45) < .12, 'as far out as before: ' + held);
    await page.mouse.move(half[0] + (from[0] - half[0]) * -2, half[1] + (from[1] - half[1]) * -2, {steps: 4});
    await page.mouse.up();
    await page.waitForFunction(() => __jewel.play.tray.moves === 1);
    await calm(page);
    for (const target of TARGETS) {
      const inset = await setPose(page, target);
      await page.waitForTimeout(140);
      await fits(page, inset, '#bench', target.name + ' bench');
      const cells = await page.evaluate(() => { const {show} = __jewel, {tray} = __jewel.play, open = tray.open.flatMap((o, i) => o ? [show.middle(i)] : []), half = show.cell / 2; return {left: Math.min(...open.map(p => p[0])) - half, top: Math.min(...open.map(p => p[1])) - half, right: Math.max(...open.map(p => p[0])) + half, bottom: Math.max(...open.map(p => p[1])) + half, w: innerWidth, h: innerHeight}; });
      assert.ok(cells.left >= inset.left && cells.top >= inset.top && cells.right <= cells.w - inset.right && cells.bottom <= cells.h - inset.bottom, target.name + ': the tray leaves the safe area');
    }
    await pose('pro-app');
    await make(page);
    await view(page, 'done');
    for (const target of TARGETS) { const inset = await setPose(page, target); await page.waitForTimeout(140); await fits(page, inset, '#done', target.name + ' done'); }
    await page.locator('#row .plate', {hasText: 'Cabinet'}).tap();
    await view(page, 'home');
    for (const target of TARGETS) { const inset = await setPose(page, target); await page.waitForTimeout(140); await fits(page, inset, '#home', target.name + ' home'); }
  });

  test(engine + ' · every card and dialog fits every pose', options, async t => {
    const {page} = await session(t, engine, {save: veteran(40, {days: {'2026-12-20': {m: 24, s: 3}, '2026-12-21': {m: 30, s: 1}, '2026-12-23': {m: 22, s: 3}}, rush: {best: 214, runs: 3}}), insets: true, now: '2026-12-23T10:00:00'});
    await view(page, 'home');
    const cards = {
      settings: () => document.querySelector('#gear').click(), workshop: () => document.querySelector('#shop').click(), calendar: () => document.querySelector('#today').click(),
      how: () => import('./sheets.js').then(s => { s.howToPlay(); }), rush: () => import('./sheets.js').then(s => { s.rushCard(214); }), full: () => import('./sheets.js').then(s => { s.allDone(); }), outdated: () => import('./sheets.js').then(s => { s.outdated(); }),
      ...Object.fromEntries(['orchard', 'toybox', 'forest', 'masquerade'].map(id => ['twist-' + id, `import('./sheets.js').then(s => { s.twistCard('${id}'); })`])),
      opened: () => import('./sheets.js').then(s => { s.opened(__jewel.COLLECTIONS[5]); }),
    };
    for (const [name, open] of Object.entries(cards)) {
      await page.evaluate(open);
      await page.waitForSelector('dialog[open]');
      for (const target of TARGETS) {
        const inset = await setPose(page, target);
        await page.waitForTimeout(40);
        await fits(page, inset, 'dialog[open]', target.name + ' ' + name);
      }
      await page.evaluate(() => document.querySelector('dialog[open]').close());
      await page.waitForSelector('dialog[open]', {state: 'detached'});
    }
  });

  test(engine + ' · an unfinished piece waits, half made, exactly as it was', options, async t => {
    const {page, base} = await session(t, engine, {save: veteran(55), hash: '#aviary-8'});
    await view(page, 'bench');
    await calm(page);
    for (let n = 0; n < 5; n++) { await page.evaluate(() => __jewel.auto()); await calm(page); }
    const left = await state(page);
    await page.tap('#leave');
    await view(page, 'home');
    assert.equal(await page.textContent('#go small'), 'Carry on');
    const kept = (await stored(page)).open['aviary-8'];
    assert.equal(kept.log.length, 20);
    await page.reload();
    await ready(page);
    await page.tap('#go');
    await view(page, 'bench');
    assert.deepEqual(await state(page), left);
    // Reloading in the middle of a cascade is fine too: the swap was kept the moment it was made.
    await page.evaluate(() => { __jewel.auto(); __jewel.save.flush(); });
    await page.goto(base + 'jewel-swap/?debug=2#aviary-8');
    await ready(page);
    await view(page, 'bench');
    assert.equal((await state(page)).moves, 6);
    await page.tap('#gear-play');
    await page.getByRole('button', {name: 'Start this piece again'}).tap();
    await view(page, 'bench');
    assert.deepEqual([(await state(page)).moves, (await stored(page)).open['aviary-8']], [0, undefined]);
    // Better marks stay, worse ones don't replace them.
    await page.evaluate(() => { __jewel.data.made['aviary-8'] = {m: 3, s: 3}; });
    await make(page);
    await view(page, 'done');
    assert.deepEqual((await stored(page)).made['aviary-8'], {m: 3, s: 3});
    const again = page.getByRole('button', {name: 'Again'});
    if (await again.count()) { await again.tap(); await view(page, 'bench'); assert.equal((await state(page)).moves, 0); }
  });

  test(engine + ' · leaving while the last jewels are in the air still finishes the piece', options, async t => {
    const {page} = await session(t, engine, {save: veteran(1), hash: '#garden-2'});
    await view(page, 'bench');
    // The page goes away…
    const moves = await almost(page, 'document.documentElement.removeAttribute("data-ready"); setTimeout(() => location.reload())');
    await ready(page);
    await view(page, 'done');
    assert.equal(await page.textContent('#done h2'), 'Tulip');
    const {made, open} = await stored(page);
    assert.deepEqual([made['garden-2'].m, open], [moves, {}]);
    // … or somebody walks off just too early.
    await page.locator('#row .brass').tap();
    await page.waitForFunction(() => __jewel.play.job.id === 'garden-3' && __jewel.view === 'bench' && !__jewel.moving);
    await almost(page, '__jewel.home()');
    await view(page, 'home');
    assert.equal((await stored(page)).made['garden-3'], undefined);
    await page.tap('#go');
    await view(page, 'done');
    assert.ok((await stored(page)).made['garden-3']);
  });

  test(engine + ' · today, a missed day, days in a row and sharing', options, async t => {
    const {page, base} = await session(t, engine, {save: veteran(3, {days: {'2026-12-21': {m: 24, s: 3}, '2026-12-22': {m: 30, s: 1}}}), now: '2026-12-23T10:00:00'});
    await page.evaluate(() => { const take = data => { globalThis.shared = [data.text, data.url].join(' '); return Promise.resolve(); }; Object.defineProperty(navigator, 'share', {value: take, configurable: true}); Object.defineProperty(navigator, 'clipboard', {value: {writeText: text => take({text})}, configurable: true}); });
    await view(page, 'home');
    assert.match(await page.getAttribute('#today', 'class'), /new/);
    await page.tap('#today');
    assert.match(await page.textContent('.today-card'), /Wednesday, 23 December.*Pearls/);
    assert.ok(await page.locator('.month button', {hasText: /^24$/}).isDisabled(), 'tomorrow is not out yet');
    assert.ok(await page.getByRole('button', {name: 'Earlier month'}).isDisabled(), 'the first pieces came in December');
    await page.getByRole('button', {name: 'Make today’s piece'}).tap();
    await view(page, 'bench');
    assert.deepEqual([await page.textContent('#name'), await page.evaluate(() => __jewel.play.job.id)], ['Pearls', '2026-12-23']);
    await make(page, 95);
    await calm(page);
    await page.tap('#leave');
    await view(page, 'home');
    await page.tap('#today');
    await page.getByRole('button', {name: 'Carry on'}).tap();
    await view(page, 'bench');
    assert.ok((await state(page)).moves > 3);
    await make(page);
    await view(page, 'done');
    await page.getByRole('button', {name: 'Share'}).tap();
    const {m, s} = (await stored(page)).days['2026-12-23'];
    const text = await page.evaluate(() => shared);
    assert.ok(text.includes('Jewel Swap · 23 December') && text.includes('💎'.repeat(s)) && text.includes(m + ' moves') && text.includes('#day-2026-12-23'), text);
    // Escape goes back to the cabinet, whatever else the card offers.
    await page.evaluate(() => { shared = ''; });
    await page.keyboard.press('Escape');
    await view(page, 'home');
    assert.equal(await page.evaluate(() => shared), '');
    assert.ok(!/new/.test(await page.getAttribute('#today', 'class')));
    await page.tap('#today');
    assert.match(await page.locator('dialog[open]').textContent(), /3 days made, 3 in a row/);
    assert.equal(await page.locator('.month .made').count(), 3);
    await page.locator('.month button', {hasText: /^1$/}).tap();
    await view(page, 'bench');
    assert.deepEqual([await page.textContent('#name'), await page.evaluate(() => __jewel.play.job.id)], ['1 December', '2026-12-01']);
    // Somebody's link: a day that has come opens, one far ahead doesn't.
    for (const [hash, want] of [['#day-2026-12-05', 'bench'], ['#day-2027-05-01', 'home'], ['#day-nonsense', 'home']]) { await page.goto(base + 'jewel-swap/?debug=' + hash.length + hash); await ready(page); await view(page, want); }
  });

  test(engine + ' · closing time: pieces buy seconds, the best day is kept, leaving counts for nothing', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(3, {told: TOLD.filter(k => k !== 'rush'), rush: {best: 20, runs: 1}})});
    await view(page, 'home');
    await page.tap('#rush');
    await page.getByRole('button', {name: 'Open up'}).tap();
    await page.waitForFunction(() => __jewel.rush?.running);
    assert.match(await page.textContent('#clock b'), /^\d+ s · 0 set$/);
    const first = await page.evaluate(() => __jewel.play.tray.total.reduce((a, b) => a + b));
    await make(page);
    await page.waitForFunction(() => __jewel.rush.pieces === 1 && __jewel.rush.running && !__jewel.moving);
    assert.ok(await page.evaluate(() => __jewel.rush.left) > 90, 'a finished piece buys twelve seconds');
    // The last jewels are in the air when the time runs out: they still count, and buy more time.
    await almost(page, '__jewel.rush.left = .001');
    await page.waitForFunction(() => __jewel.rush?.pieces === 2 && __jewel.rush.running && !__jewel.moving);
    const more = await page.evaluate(() => __jewel.rush.left);
    assert.ok(more > 4 && more <= 12, more + ' seconds');
    // A finger that is half way when it shuts can't swap any more.
    await calm(page);
    const [a, b] = await pair(page), from = await spot(page, a), to = await spot(page, b);
    await finger(page, 'pointerdown', from);
    await finger(page, 'pointermove', between(from, to, .3));
    await page.evaluate(() => { __jewel.rush.left = .001; });
    await page.waitForFunction(() => !__jewel.play.on);
    await finger(page, 'pointermove', between(from, to, .9));
    await finger(page, 'pointerup', to);
    assert.deepEqual([(await state(page)).moves, await page.evaluate(() => __jewel.play.fingers.size)], [0, 0]);
    await view(page, 'done');
    assert.equal(await page.textContent('#done h2'), 'A record day');
    const kept = (await stored(page)).rush;
    assert.ok(kept.best >= first && kept.runs === 2, JSON.stringify(kept));
    assert.equal(+await page.textContent('#score'), kept.best);
    await page.getByRole('button', {name: 'Open again'}).tap();
    await page.waitForFunction(() => __jewel.rush?.running && __jewel.rush.pieces === 0);
    await page.tap('#leave');
    await view(page, 'home');
    await page.waitForTimeout(400);
    assert.deepEqual([(await stored(page)).rush, await page.evaluate(() => __jewel.rush)], [kept, null]);
    assert.equal(await page.textContent('#rush small'), 'Best ' + kept.best);
    // Another window has a better day while this one is open.
    await page.tap('#rush');
    await page.waitForFunction(() => __jewel.rush?.running);
    const other = await context.newPage();
    await other.goto(base + 'jewel-swap/?debug');
    await ready(other);
    await other.evaluate(() => { __jewel.data.rush.best = 5000; __jewel.data.rush.runs++; __jewel.save.flush(); });
    await other.close();
    await page.bringToFront();
    await page.waitForFunction(() => __jewel.data.rush.best === 5000);
    await page.evaluate(() => { __jewel.rush.left = .001; });
    await view(page, 'done');
    assert.match(await page.textContent('#done'), /Your best is 5000/);
    assert.deepEqual((await stored(page)).rush, {best: 5000, runs: kept.runs + 2});
    await page.keyboard.press('Escape');
    await view(page, 'home');
    // Or it does while this shop is just closing.
    await page.tap('#rush');
    await page.waitForFunction(() => __jewel.rush?.running);
    await page.evaluate(k => new Promise(done => {
      __jewel.rush.left = .001;
      const look = () => {
        if (__jewel.rush) { requestAnimationFrame(look); return; }
        const theirs = JSON.parse(localStorage.getItem(k));
        theirs.rush.best = 9000;
        localStorage.setItem(k, JSON.stringify(theirs));
        dispatchEvent(new StorageEvent('storage', {key: k}));
        done();
      };
      look();
    }), key);
    await view(page, 'done');
    assert.deepEqual((await stored(page)).rush, {best: 9000, runs: kept.runs + 3});
    await page.keyboard.press('Escape');
    await view(page, 'home');
    // The clock stands still under a dialog.
    await page.tap('#rush');
    await page.waitForFunction(() => __jewel.rush?.running);
    await page.tap('#gear-play');
    const still = await page.evaluate(() => __jewel.rush.left);
    await page.waitForTimeout(700);
    assert.ok(Math.abs(await page.evaluate(() => __jewel.rush.left) - still) < .1);
    assert.equal(await page.getByRole('button', {name: 'Start this piece again'}).count(), 0);
  });

  test(engine + ' · eight pieces open the next case, twelve light the first one up, 120 fill the cabinet', options, async t => {
    const {page, base} = await session(t, engine, {save: veteran(7, {told: TOLD.filter(k => k !== 'wings')})});
    await view(page, 'home');
    await page.tap('#room-next');
    await view(page, 'home');
    assert.deepEqual([await page.textContent('#room-name'), await page.textContent('#room-count'), await page.textContent('#go span'), await page.locator('#go').isDisabled()], ['Wings', 'Make 1 more in the Garden to open this', 'Locked', true]);
    await page.locator('#holes button').nth(4).tap();
    await page.waitForTimeout(500);
    assert.equal(await page.evaluate(() => __jewel.view), 'home');
    await page.keyboard.press('PageUp');
    await view(page, 'home');
    await page.locator('#holes button').nth(7).tap();
    await view(page, 'bench');
    assert.equal(await page.textContent('#name'), 'Poppy');
    await make(page);
    await view(page, 'done');
    await page.locator('#row .plate', {hasText: 'Cabinet'}).tap();
    await page.getByRole('heading', {name: 'Wings is open'}).waitFor();
    await page.getByRole('button', {name: 'Show me'}).tap();
    await view(page, 'home');
    assert.equal(await page.textContent('#room-name'), 'Wings');
    await page.tap('#go');
    await page.getByRole('heading', {name: 'Wings'}).waitFor();
    await page.getByRole('button', {name: 'Right'}).tap();
    await view(page, 'bench');
    // The last one of a case, then the last one of all.
    for (const [count, hash, title] of [[11, '#garden-12', null], [119, '#legends-12', 'The cabinet is full']]) {
      await page.evaluate(([k, v]) => { __jewel.save.flush = () => {}; localStorage.setItem(k, v); }, [key, JSON.stringify(veteran(count, {told: TOLD}))]);
      await page.goto(base + 'jewel-swap/?debug=' + count + hash);
      await ready(page);
      await view(page, 'bench');
      await make(page);
      await view(page, 'done');
      await page.locator('#row .plate', {hasText: 'Cabinet'}).tap();
      if (title) { await page.getByRole('heading', {name: title}).waitFor(); await page.getByRole('button', {name: 'Thank you'}).tap(); }
      await view(page, 'home');
      assert.match(await page.textContent('#room-count'), /^12 of 12 made/);
    }
    await page.tap('#go');
    await view(page, 'home');
  });

  test(engine + ' · settings stick, gold is earned, and starting over needs a second yes', options, async t => {
    const {page, base} = await session(t, engine, {save: veteran(12, {room: 0})});
    await view(page, 'home');
    await page.tap('#gear');
    await page.locator('.switch', {hasText: 'Music'}).tap();
    await page.locator('.switch', {hasText: 'Sounds'}).tap();
    await page.getByRole('button', {name: 'Close'}).tap();
    await page.tap('#shop');
    await page.getByRole('radio', {name: 'Rose gold'}).tap();
    await page.getByRole('radio', {name: 'Silver'}).tap({force: true});
    assert.equal(await page.getByRole('radio', {name: 'Silver'}).getAttribute('aria-disabled'), 'true');
    await page.getByRole('button', {name: 'Close'}).tap();
    assert.deepEqual((await stored(page)).set, {sfx: false, music: false, metal: 'rose'});
    await page.reload();
    await ready(page);
    assert.deepEqual(await page.evaluate(() => __jewel.data.set), {sfx: false, music: false, metal: 'rose'});
    await page.tap('#gear');
    const old = new URL(await page.getByRole('link', {name: 'Play version 1'}).getAttribute('href'), base + 'jewel-swap/').href;
    assert.equal(old, base + 'jewel-swap/v1/');
    await page.getByRole('button', {name: 'Start over'}).tap();
    await page.getByRole('button', {name: 'Keep everything'}).tap();
    assert.equal(Object.keys((await stored(page)).made).length, 12);
    await page.getByRole('button', {name: 'Start over'}).tap();
    await page.locator('dialog[open]', {hasText: 'can’t be undone'}).getByRole('button', {name: 'Start over'}).tap();
    await page.waitForFunction(() => globalThis.__jewel?.play.job?.id === 'garden-1' && !Object.keys(__jewel.data.made).length);
    await view(page, 'bench');
  });

  test(engine + ' · two windows of the same cabinet', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(3), hash: '#garden-4'});
    await view(page, 'bench');
    const other = await context.newPage();
    await other.goto(base + 'jewel-swap/?debug#garden-5');
    await ready(other);
    await view(other, 'bench');
    await make(other);
    await view(other, 'done');
    await stored(other);
    await page.bringToFront();
    await page.waitForFunction(() => __jewel.data.made['garden-5']);
    await page.evaluate(() => { __jewel.auto(); });
    await calm(page);
    await page.tap('#leave');
    await view(page, 'home');
    assert.match(await page.textContent('#room-count'), /^4 of 12 made/);
    const kept = await stored(page);
    assert.deepEqual([Object.keys(kept.made).length, Object.keys(kept.open)], [4, ['garden-4']]);
    // Finished over there while this window shows the cabinet.
    await other.bringToFront();
    await other.evaluate(() => { __jewel.home(); });
    await view(other, 'home');
    await other.evaluate(() => { __jewel.playPiece(0, 3); });
    await view(other, 'bench');
    await make(other);
    await view(other, 'done');
    await stored(other);
    await page.bringToFront();
    await page.waitForFunction(() => /^5 of 12 made/.test(document.querySelector('#room-count').textContent));
    assert.deepEqual((await stored(page)).open, {});
  });

  test(engine + ' · the graphics card forgets everything, in the cabinet and on the bench', options, async t => {
    const {page} = await session(t, engine, {save: veteran(3)});
    await view(page, 'home');
    const lit = () => page.evaluate(async () => { const {scene} = __jewel, {gl} = scene; await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); return gl.isContextLost() ? 'lost' : gl.getError(); });
    const lose = async () => {
      if (!await page.evaluate(() => { globalThis.lost = __jewel.scene.gl.getExtension('WEBGL_lose_context'); return !!lost; })) return false;
      await page.evaluate(async () => { lost.loseContext(); await new Promise(done => setTimeout(done, 120)); lost.restoreContext(); });
      await page.waitForFunction(() => !__jewel.scene.gl.isContextLost());
      await page.waitForTimeout(500);
      return true;
    };
    if (!await lose()) return t.skip('no way to lose a context here');
    assert.equal(await lit(), 0);
    await page.tap('#go');
    await view(page, 'bench');
    await calm(page);
    await page.evaluate(() => __jewel.auto());
    await calm(page);
    await lose();
    assert.equal(await lit(), 0);
    assert.equal((await state(page)).moves, 1);
    await make(page);
    await view(page, 'done');
    await page.locator('#row .plate', {hasText: 'Cabinet'}).tap();
    await view(page, 'home');
    assert.equal(await lit(), 0);
    // Without a picture the shop's clock waits.
    await page.tap('#rush');
    await page.waitForFunction(() => __jewel.rush?.running);
    const [was, now] = await page.evaluate(async () => { const wait = ms => new Promise(done => setTimeout(done, ms)); lost.loseContext(); await wait(150); const was = __jewel.rush.left; await wait(700); return [was, __jewel.rush.left]; });
    assert.equal(now, was);
    await page.evaluate(() => lost.restoreContext());
    await page.waitForFunction(was => __jewel.rush.left < was - .1, was);
  });

  test(engine + ' · a save from a later release is left alone', options, async t => {
    const later = JSON.stringify({...veteran(6), v: 2, dreams: ['opal']}), {page} = await session(t, engine, {save: later});
    await page.getByRole('heading', {name: 'Jewel Swap has moved on'}).waitFor();
    await page.keyboard.press('Escape');
    await page.evaluate(() => { document.querySelector('dialog[open]')?.close(); __jewel.playPiece(0, 6); });
    await view(page, 'bench');
    await make(page);
    await view(page, 'done');
    assert.equal(await page.evaluate(k => { __jewel.save.flush(); return localStorage.getItem(k); }, key), later);
  });

  test(engine + ' · a damaged save, less motion, and a piece from the start to the end', options, async t => {
    const {page} = await session(t, engine, {save: '{"v":1,"made":{"garden-1":{"m":9,"s":2},"garden-2":7,"__proto__":7},"open":{"garden-2":{"r":3,"log":"AAAAzzzz","f":[1,2,3,4,5,6,7,8]},"garden-3":{"log":5}},"days":[],"rush":"x","room":-3,"told":["learn","marks"],"set":{"sfx":"yes","metal":"mud"}}', context: {reducedMotion: 'reduce'}});
    await view(page, 'home');
    assert.deepEqual(await page.evaluate(() => [__jewel.data.room, __jewel.data.set, Object.keys(__jewel.data.made)]), [0, {sfx: true, music: true, metal: 'gold'}, ['garden-1']]);
    // Its swaps never fitted this piece, so it starts from the beginning.
    await page.tap('#go');
    await view(page, 'bench');
    assert.deepEqual([await page.evaluate(() => __jewel.play.job.id), (await state(page)).moves], ['garden-2', 0]);
    await calm(page);
    const [a, b] = await pair(page);
    await drag(page, a, b);
    await page.waitForFunction(() => __jewel.play.tray.moves === 1);
    await make(page);
    await view(page, 'done');
    await page.locator('#row .brass').tap();
    await page.waitForFunction(() => __jewel.play.job.id === 'garden-3' && __jewel.view === 'bench' && !__jewel.moving);
  });

  test(engine + ' · without motion the next tray of a rush fades in, and H says its hint every time', options, async t => {
    const {page} = await session(t, engine, {save: veteran(3), context: {reducedMotion: 'reduce'}, hash: '#rush'});
    await page.waitForFunction(() => __jewel.rush?.running);
    await page.evaluate(() => { const {show} = __jewel; globalThis.moved = []; const look = () => { if (show.away > .001 || show.path) moved.push(show.away); requestAnimationFrame(look); }; look(); });
    await make(page);
    await page.waitForFunction(() => __jewel.rush?.pieces === 1 && __jewel.rush.running && !__jewel.moving);
    assert.deepEqual(await page.evaluate(() => [moved, __jewel.show.fade, __jewel.show.solid]), [[], 1, 1]);
    await page.tap('#leave');
    await view(page, 'home');
    await page.tap('#go');
    await view(page, 'bench');
    await calm(page);
    await page.evaluate(() => { const el = document.querySelector('#speak'); el.textContent = ''; globalThis.heard = []; new MutationObserver(() => heard.push(el.textContent.trim())).observe(el, {childList: true, characterData: true, subtree: true}); });
    for (let n = 1; n < 4; n++) { await page.keyboard.press('h'); await page.waitForFunction(n => heard.length === n, n); }
    const said = await page.evaluate(() => heard);
    assert.match(said[0], /^Hint: row \d, column \d, swap it (down|to the right)\.$/);
    assert.equal(new Set(said).size, 1);
  });

  test(engine + ' · the countdown to the next tip shows on every phone', options, async t => {
    const {page} = await session(t, engine, {save: veteran(60), hash: '#toybox-1', insets: true});
    await view(page, 'bench');
    for (const target of TARGETS) {
      const inset = await setPose(page, target);
      for (let way = 0; way < 4; way++) {
        const [x0, y0, x1, y1, w, h] = await page.evaluate(async way => { __jewel.play.tray.way = way; for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame); __jewel.show.countdown = null; while (!__jewel.show.countdown) await new Promise(requestAnimationFrame); return [...__jewel.show.countdown, innerWidth, innerHeight]; }, way);
        assert.ok(x0 >= inset.left && y0 >= Math.min(8, inset.top) && x1 <= w - inset.right && y1 <= h - Math.min(8, inset.bottom) && Math.min(x0, y0) >= 0, `${target.name}, way ${way}: ${[x0, y0, x1, y1, w, h].map(Math.round)}`);
      }
    }
  });

  test(engine + ' · a browser that keeps nothing says so, and old addresses still lead somewhere', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(1), insets: true});
    await page.goto(base + 'jewel-swap/classic.html?x=1#home');
    await page.waitForFunction(() => location.pathname.endsWith('/jewel-swap/v1/index.html') && location.search === '?x=1' && document.readyState === 'complete');
    await context.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    await page.goto(base + 'jewel-swap/?debug');
    await ready(page);
    assert.equal(await page.locator('.unsaved').count(), 0, 'nothing has gone wrong yet');
    await page.tap('#go');
    await view(page, 'bench');
    await make(page);
    await view(page, 'done');
    assert.match(await page.locator('.unsaved[role=alert]').textContent(), /isn’t saving your pieces/);
    for (const target of TARGETS) await fits(page, await setPose(page, target), '.unsaved', target.name + ' warning');
    await page.locator('.unsaved button').tap();
    assert.equal(await page.locator('.unsaved').count(), 0);
    await page.keyboard.press('Escape');
    await view(page, 'home');
    await page.tap('#gear');
    assert.match(await page.locator('dialog[open]').textContent(), /isn’t saving your pieces/);
  });

  test(engine + ' · a drawing that never arrives leaves plain gold, not a closed shop', options, async t => {
    const {page, context} = await session(t, engine, {save: veteran(20)}), missing = '**/art/gold/{wings,sea}.webp';
    await context.route(missing, route => route.abort());
    await page.reload();
    await ready(page);
    await view(page, 'home');
    await page.waitForFunction(() => { const {casts, index} = __jewel.cabinet; return index === 1 && Array.from({length: 12}, (_, i) => casts.get(12 + i)).every(cast => cast?.plain); });
    await page.locator('#go').tap();
    await view(page, 'bench');
    await make(page, 60);
    // The line is back: the next look at the case has the real ones.
    await context.unroute(missing);
    await page.evaluate(() => __jewel.home());
    await view(page, 'home');
    await page.waitForFunction(() => { const {casts} = __jewel.cabinet; return Array.from({length: 12}, (_, i) => casts.get(12 + i)).every(cast => cast && !cast.plain); });
  });
  test(engine + ' · plays offline, the last case and its sounds included', options, async t => {
    const {page, base, disconnect} = await session(t, engine, {save: veteran(114), debug: false});
    await ready(page);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    let list;
    new Function('importScripts', 'serveGame', await readFile(new URL('../sw.js', import.meta.url), 'utf8'))(() => {}, game => { list = [...game.core, ...game.rest]; });
    const missing = () => page.evaluate(async list => { const has = await Promise.all(list.map(file => caches.match(file))); return list.filter((_, i) => !has[i]); }, list);
    for (let i = 0; i < 160 && (await missing()).length; i++) await page.waitForTimeout(500);
    assert.deepEqual(await missing(), []);
    disconnect();
    await page.goto(base + 'jewel-swap/?debug#legends-7');
    await ready(page);
    await view(page, 'bench');
    await make(page);
    await view(page, 'done');
    assert.equal(await page.textContent('#done h2'), 'Pegasus');
  });
}

// Everything visible in `scope` lies in the safe area, buttons are big enough and words are readable and whole.
async function fits(page, inset, scope, what) {
  const wrong = await page.evaluate(([inset, scope]) => {
    const wrong = [], root = document.querySelector(scope), name = el => el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.className?.baseVal === undefined && el.className ? '.' + el.className.split(' ').join('.') : '') + ` "${el.textContent.trim().slice(0, 24)}"`;
    const seen = el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return el.checkVisibility({opacityProperty: true, visibilityProperty: true}) && r.width > 1 && r.height > 1 && s.clipPath === 'none' && !el.closest('.sr'); };
    // A sheet may scroll. What counts then is its own window.
    const roll = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 1) return p; return null; };
    const area = {left: inset.left - .6, top: inset.top - .6, right: innerWidth - inset.right + .6, bottom: innerHeight - inset.bottom + .6}, out = r => r.left < area.left || r.top < area.top || r.right > area.right || r.bottom > area.bottom;
    for (const el of root.querySelectorAll('*')) {
      if (!seen(el)) continue;
      const r = el.getBoundingClientRect(), s = getComputedStyle(el), words = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()), scroller = roll(el);
      if (el.matches('button, a, .switch')) {
        if (r.width < 43.9 || r.height < 43.9) wrong.push(`${name(el)} is ${r.width.toFixed(0)} by ${r.height.toFixed(0)}`);
      }
      if ((words || el.matches('button, a')) && !el.matches('#floats *')) {
        if (scroller ? r.left < area.left || r.right > area.right : out(r)) wrong.push(`${name(el)} leaves the safe area: ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
      }
      if (words) {
        if (parseFloat(s.fontSize) < 11) wrong.push(`${name(el)} is ${s.fontSize}`);
        if (el.scrollWidth > el.clientWidth + 1 && s.display !== 'inline' && s.overflow !== 'visible') wrong.push(name(el) + ' is cut off');
      }
    }
    // The main button of a card shows without scrolling, or at least a part of it does.
    if (root.matches('dialog')) { const main = root.querySelector('.brass'), r = main?.getBoundingClientRect(); if (r && r.top > area.bottom - 14) wrong.push('the main button is out of sight'); const box = root.getBoundingClientRect(); if (out(box) && getComputedStyle(root).backgroundColor !== 'rgba(0, 0, 0, 0)') wrong.push('the sheet leaves the safe area'); }
    return wrong;
  }, [inset, scope]);
  assert.deepEqual(wrong, [], what);
}
