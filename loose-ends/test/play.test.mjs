// Plays the game in a browser with real taps, drags and keys.
// Run with ARCADE_MODULES pointing to the node_modules directory containing Playwright.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {test} from 'node:test';
import {TARGETS, serveInsets, setPose} from '../../test/devices.mjs';
import {site} from '../../test/play-site.mjs';
import {SHELVES} from '../bodies.js';
import {idOf} from '../save.js';

const directory = process.env.ARCADE_MODULES, options = {skip: !directory && 'Set ARCADE_MODULES for browser tests', timeout: 300000};
const engines = process.env.ARCADE_BROWSER ? [process.env.ARCADE_BROWSER] : ['chromium', 'webkit'];
// Drawn in software a frame can take half a second. A Mac has a graphics card for every browser.
const CHROMIUM = ['--mute-audio', '--autoplay-policy=no-user-gesture-required', ...process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--enable-unsafe-swiftshader']];
const key = 'loose-ends.v2', THINGS = SHELVES.flatMap(s => s.things), TOLD = ['learn', 'blocked', 'peg', 'full', 'tight', 'lamp', 'turn', 'twins', 'hems', 'locks', 'thick', 'locked', 'crowded', 'peek', 'spool', 'up1', 'up2'];
// Somebody who undid the first `count` figures, loosely wound and straight through, and has read every card.
const veteran = (count = 0, more = {}) => ({v: 1, done: Object.fromEntries(THINGS.slice(0, count).map(on => [idOf(on, 0), {s: 7}])), told: TOLD, ...more});

async function session(t, engine, {save, size = [402, 778], hash = '', debug = true, context: extra = {}, insets = false, now} = {}) {
  const stops = [], base = await site({after: stop => stops.push(stop)});
  const disconnect = () => { while (stops.length) stops.pop()(); };
  const browser = await createRequire(import.meta.url)(resolve(directory, 'playwright'))[engine].launch({args: engine === 'chromium' ? CHROMIUM : []});
  const context = await browser.newContext({viewport: {width: size[0], height: size[1]}, hasTouch: true, isMobile: true, ...extra}), page = await context.newPage(), errors = [];
  page.setDefaultTimeout(40000);
  // WebKit reports a sound that was still on its way when the page was left. The loader catches it.
  page.on('pageerror', e => { if (!/\/sounds\/[\w-]+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
  page.on('request', r => { if (!r.url().startsWith(base) && /^https?:/.test(r.url())) errors.push('asked for ' + r.url()); });
  t.after(async () => { await browser.close(); disconnect(); assert.deepEqual(errors, []); });
  if (insets) await serveInsets(page, base);
  if (now) await page.clock.setFixedTime(new Date(now));
  // The same baskets every time.
  await page.addInitScript(() => { let s = 7; Math.random = () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 | 0; return ((s ^ s >>> 14) >>> 0) / 4294967296; }; });
  if (save !== undefined) await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1'); } }, [key, typeof save === 'string' ? save : JSON.stringify(save)]);
  await page.goto(base + 'loose-ends/' + (debug ? '?debug' : '') + hash);
  if (debug) await ready(page);
  return {page, context, base, disconnect, errors};
}
const ready = page => page.waitForSelector('html[data-ready]');
const view = (page, name) => page.waitForFunction(name => __looseEnds.view === name && !__looseEnds.moving, name);
const calm = page => page.waitForFunction(() => __looseEnds.still);
const state = page => page.evaluate(() => { const {knot} = __looseEnds.play; return {log: [...knot.log], left: knot.left, pegs: [...knot.pegs], spools: knot.spools.map(s => s && [s.n, s.kind, ...s.on])}; });
const stored = page => page.evaluate(k => { __looseEnds.save.flush(); return JSON.parse(localStorage.getItem(k)); }, key);
const open = async (page, id) => { await page.evaluate(id => { __looseEnds.playKnot(id); }, id); await page.waitForFunction(id => __looseEnds.play.job?.id === id && __looseEnds.view === 'play' && !__looseEnds.moving, id); };
const says = (page, words) => page.waitForFunction(words => !document.querySelector('#note').hidden && document.querySelector('#note').textContent.includes(words), words);
// A cord of some kind and a spot of the page where a finger takes it. The figure is turned until there is one.
const find = (page, what) => page.evaluate(what => {
  const {play} = __looseEnds, {knot, show, stage} = play, good = i => knot.alive[i] && (typeof what === 'number' ? i === what : what === 'free' ? knot.check(i).ok : knot.check(i).why === what);
  const spot = i => { const {line, step, length} = show.tracks[i]; for (let k = 2; k < length / step - 2; k += 2) { const p = [line[k * 6], line[k * 6 + 1], line[k * 6 + 2]]; if (!play.seen(p)) continue; const [x, y] = stage.project(p); if (document.elementFromPoint(x, y)?.id === 'stage' && !play.onShelf(x, y) && play.at(x, y) === i) return [x, y]; } return null; };
  play.go = null;
  for (let turn = 0; turn < 12; turn++) { play.camera(); for (let i = 0; i < knot.cords.length; i++) if (good(i)) { const at = spot(i); if (at) { play.stale = true; return {i, at}; } } play.yaw += .55; if (turn === 6) play.pitch = .9; }
  throw Error('no cord to be seen: ' + what);
}, what);
// Undoes the knot on the table, faster than the clock on the wall. With `least` it stops at that many cords.
const undo = (page, least = 0) => page.evaluate(async least => {
  const {Quick, solve} = await import('./solver.js'), {play} = __looseEnds, {knot} = play, q = new Quick(knot).match(knot), {path} = solve(q, 400000);
  if (!path) throw Error('it cannot come undone from here');
  for (const u of path) { if (knot.left <= least) break; if (!play.pull(q.units[u][0])?.ok) throw Error('that one should go'); for (let n = 0; n < 900 && play.show.busy; n++) play.step(1 / 60); }
  return knot.log.length;
}, least);
// Pulls whatever has no spool until nothing goes any more.
const jam = page => page.evaluate(() => { const {play} = __looseEnds, {knot} = play; for (let m = knot.moves(); m.length; m = knot.moves()) { if (knot.left < 4) throw Error('it came undone by accident'); play.pull(m.find(i => !knot.spoolFor(i)) ?? m[0]); } });
// A finger the test can take away half way, as a phone does for a call or a swipe home.
const finger = (page, type, [x, y], id = 9) => page.evaluate(([type, x, y, id]) => { document.querySelector('#stage').dispatchEvent(new PointerEvent(type, {pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, isPrimary: id === 9})); }, [type, x, y, id]);
const middle = page => page.evaluate(() => { const {area} = __looseEnds.play.places; return [area.x + area.width / 2, area.y + area.height / 2]; });

for (const engine of engines) {
  test(engine + ' · the first visit shows a cord to pull, the spools fill, and the next knot follows', options, async t => {
    const {page} = await session(t, engine);
    await view(page, 'play');
    assert.equal(await page.textContent('#name'), 'Teapot');
    await says(page, 'Tap a cord');
    await page.waitForSelector('#hand:not([hidden])');
    // The hand points at a cord that goes, and a finger there pulls it.
    const at = await page.evaluate(() => { const r = document.querySelector('#hand').style; return [parseFloat(r.left), parseFloat(r.top)]; });
    await page.touchscreen.tap(...at);
    await page.waitForFunction(() => __looseEnds.play.knot.log.length === 1);
    await says(page, 'spool of its own colour');
    assert.ok((await state(page)).spools.some(s => s.length === 3), 'it went to a spool');
    await calm(page);
    await undo(page);
    await view(page, 'done');
    assert.deepEqual([await page.textContent('#done h2'), await page.locator('#score .on').count()], ['Teapot', 3]);
    const kept = await stored(page);
    assert.deepEqual([kept.done, kept.open, kept.sum.cords, kept.sum.spools], [{'teapot-0': {s: 7}}, {}, 9, 3]);
    await page.locator('#row .main').tap();
    await page.waitForFunction(() => __looseEnds.play.job.id === 'toaster-0' && __looseEnds.view === 'play' && !__looseEnds.moving);
    assert.deepEqual([await page.textContent('#name'), await page.textContent('#state'), await page.textContent('#count')], ['Toaster', 'Loose', '12cords']);
  });

  test(engine + ' · taps pull, drags turn, holding looks, two fingers bring it closer', options, async t => {
    const {page} = await session(t, engine, {save: veteran(3, {told: TOLD.filter(k => !['blocked', 'peek'].includes(k))})});
    await open(page, 'milk-1');
    await calm(page);
    const before = await state(page), look = () => page.evaluate(() => { const {yaw, pitch, zoom} = __looseEnds.play; return {yaw, pitch, zoom}; });
    // One that is held: it runs up to what is in its way and comes back.
    const held = await find(page, 'blocked');
    await page.touchscreen.tap(...held.at);
    await says(page, 'Something’s in its way');
    await calm(page);
    assert.deepEqual(await state(page), before);
    // A drag that starts on a cord turns the figure and pulls nothing.
    const free = await find(page, 'free'), was = await look();
    await page.mouse.move(...free.at);
    await page.mouse.down();
    await page.mouse.move(free.at[0] + 90, free.at[1] + 20, {steps: 6});
    await page.mouse.up();
    const now = await look();
    assert.ok(now.yaw - was.yaw > .4, 'it turns with the finger: ' + (now.yaw - was.yaw));
    assert.deepEqual(await state(page), before);
    // Resting on a cord shows its way out. Letting go pulls nothing. A mouse left on a cord would show that one's way.
    await page.mouse.move(1, 1);
    await page.waitForFunction(() => Math.abs(__looseEnds.play.spin) < .01 && __looseEnds.play.hover < 0);
    const rest = await find(page, 'free');
    await finger(page, 'pointerdown', rest.at);
    await page.waitForFunction(i => __looseEnds.play.peeking === i, rest.i);
    await says(page, 'beads show its way out');
    await finger(page, 'pointerup', rest.at);
    assert.deepEqual([await page.evaluate(() => __looseEnds.play.peeking), await state(page)], [-1, before]);
    // Taken away by the phone.
    await finger(page, 'pointerdown', rest.at);
    await finger(page, 'pointercancel', rest.at);
    assert.deepEqual([await page.evaluate(() => __looseEnds.play.fingers.size), await state(page)], [0, before]);
    // Two fingers, and the tap that ends them pulls nothing either.
    const [x, y] = await middle(page);
    await finger(page, 'pointerdown', [x - 40, y]);
    await finger(page, 'pointerdown', [x + 40, y], 10);
    await finger(page, 'pointermove', [x - 80, y]);
    await finger(page, 'pointermove', [x + 80, y], 10);
    await finger(page, 'pointerup', [x - 80, y]);
    await finger(page, 'pointerup', [x + 80, y], 10);
    assert.ok((await look()).zoom > 1.7, 'twice as far apart, twice as close');
    assert.deepEqual(await state(page), before);
    await page.evaluate(() => { __looseEnds.play.zoom = 1; });
    // And a tap pulls.
    const go = await find(page, 'free');
    await page.touchscreen.tap(...go.at);
    await page.waitForFunction(() => __looseEnds.play.knot.log.length > 0);
    assert.deepEqual((await state(page)).log, [go.i]);
    // A spool on the shelf lights up its cords.
    await calm(page);
    const spool = await page.evaluate(() => { const {play} = __looseEnds, s = play.rack.spools.find(s => s.big > .9); return play.stage.onShelf([s.x, .8 * s.big, s.z]); });
    await page.touchscreen.tap(...spool);
    assert.ok(await page.evaluate(() => __looseEnds.play.asked > 0));
  });

  test(engine + ' · keys do everything, and a mouse sees where a cord would go', options, async t => {
    const {page} = await session(t, engine, {save: veteran(3), size: [1100, 720], context: {hasTouch: false, isMobile: false}});
    await open(page, 'burger-1');
    await calm(page);
    const yaw = await page.evaluate(() => __looseEnds.play.yaw);
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(yaw => Math.abs(__looseEnds.play.yaw - yaw) > .3, yaw);
    await page.keyboard.press('n');
    const first = await page.evaluate(() => __looseEnds.play.picked);
    await page.keyboard.press('n');
    const second = await page.evaluate(() => __looseEnds.play.picked);
    assert.ok(first >= 0 && second >= 0 && first !== second);
    await page.keyboard.press('b');
    assert.equal(await page.evaluate(() => __looseEnds.play.picked), first);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => __looseEnds.play.knot.log.length === 1);
    assert.match(await page.textContent('#speak'), /cord on a (spool|peg).*\d+ left\.$/);
    await page.keyboard.press('z');
    await page.waitForFunction(() => __looseEnds.play.knot.log.length === 0);
    assert.match(await page.textContent('#speak'), /^Back\. 21 left\.$/);
    await calm(page);
    await page.keyboard.press('h');
    await page.waitForFunction(() => __looseEnds.play.hinted);
    assert.match(await page.textContent('#speak'), /^Try the .* cord\.$/);
    await page.waitForFunction(() => !__looseEnds.play.go);
    // The mouse over a cord: a pointer, and after a moment the way out.
    await page.evaluate(() => { __looseEnds.play.unhint(); });
    const over = await find(page, 'free');
    await page.mouse.move(over.at[0] + 1, over.at[1]);
    await page.mouse.move(...over.at);
    await page.waitForFunction(i => __looseEnds.play.peeking === i, over.i);
    assert.equal(await page.evaluate(() => document.querySelector('#stage').style.cursor), 'pointer');
    await page.mouse.wheel(0, -400);
    assert.ok(await page.evaluate(() => __looseEnds.play.zoom) > 1.4);
    await page.keyboard.press('Escape');
    await view(page, 'home');
    assert.deepEqual((await stored(page)).open['burger-1'].h, 1, 'a hint that was used is remembered');
    // With a button in focus the keys still pick and pull, and say which cord it is.
    await open(page, 'burger-0');
    await calm(page);
    await page.focus('#hint');
    await page.keyboard.press('n');
    assert.match(await page.textContent('#speak'), /^\S.* cord(, tied to .+)?\. (A spool is waiting|It would go on a peg)\.$/);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => __looseEnds.play.knot.log.length === 1);
    assert.deepEqual(await page.evaluate(() => [__looseEnds.play.hints, document.querySelector('#hint').classList.contains('busy')]), [0, false]);
  });

  test(engine + ' · with every peg taken there is always a way back', options, async t => {
    const {page} = await session(t, engine, {save: veteran(3)});
    await open(page, 'cake-1');
    await jam(page);
    await says(page, 'Every peg is taken');
    const stuck = await state(page);
    assert.ok(stuck.pegs.every(p => p >= 0));
    await page.locator('#note button', {hasText: 'Go back'}).tap();
    await page.waitForFunction(n => __looseEnds.play.knot.log.length === n - 1, stuck.log.length);
    await calm(page);
    // The lamp knows how far back it has to be.
    await page.tap('#hint');
    await says(page, 'can’t come undone any more');
    const far = +(await page.textContent('#note button')).match(/\d+/)[0];
    await page.locator('#note button').tap();
    await page.waitForFunction(n => __looseEnds.play.knot.log.length === n, stuck.log.length - 1 - far);
    await calm(page);
    await page.tap('#hint');
    await page.waitForFunction(() => __looseEnds.play.hinted);
    const {i} = await page.evaluate(() => __looseEnds.play.hinted);
    await calm(page);
    await page.waitForFunction(() => !__looseEnds.play.go);
    await page.touchscreen.tap(...(await find(page, i)).at);
    await page.waitForFunction(i => __looseEnds.play.knot.log.at(-1) === i || __looseEnds.play.knot.both(i).includes(__looseEnds.play.knot.log.at(-1)), i);
    await undo(page, 12);
    await calm(page);
    // Held down, the button runs back until it is let go.
    const deep = (await state(page)).log.length, button = await page.locator('#undo').boundingBox();
    await page.mouse.move(button.x + 30, button.y + 25);
    await page.mouse.down();
    await page.waitForFunction(n => __looseEnds.play.knot.log.length <= n - 4, deep);
    await page.mouse.up();
    const after = (await state(page)).log.length;
    await page.waitForTimeout(500);
    assert.equal((await state(page)).log.length, after, 'and the click at the end is not one more');
    await undo(page);
    await view(page, 'done');
    assert.deepEqual((await stored(page)).done['cake-1'], {s: 1}, 'done, with a hint and with going back');
    assert.equal(await page.locator('#score .on').count(), 1);
  });

  test(engine + ' · folding the phone keeps the finger and the knot, and everything fits on every pose', options, async t => {
    const {page} = await session(t, engine, {save: veteran(26), insets: true});
    await open(page, 'fish-1');
    await undo(page, 20);
    await calm(page);
    const pose = async name => { const target = TARGETS.find(target => target.name === name); await setPose(page, target); await page.waitForTimeout(180); }, before = await state(page);
    await pose('duo-app-folded');
    const [x, y] = await middle(page);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 30, y, {steps: 3});
    await pose('duo-app-open');
    const yaw = await page.evaluate(() => __looseEnds.play.yaw);
    await page.mouse.move(x + 70, y, {steps: 3});
    assert.ok(await page.evaluate(() => __looseEnds.play.yaw) > yaw + .1, 'the finger still turns it');
    await page.mouse.up();
    assert.deepEqual(await state(page), before);
    await page.evaluate(() => { __looseEnds.play.spin = 0; });
    for (const target of TARGETS) {
      const inset = await setPose(page, target);
      await page.waitForTimeout(140);
      await fits(page, inset, '#table', target.name + ' table');
      // Every corner of the figure and every spool is on the page and clear of the rounded corners.
      const out = await page.evaluate(([l, t, r, b]) => { const {play} = __looseEnds, {stage, rack, figure} = play, wrong = [], inside = ([x, y], what) => { if (x < l - 1 || y < t - 1 || x > innerWidth - r + 1 || y > innerHeight - b + 1) wrong.push(what + ' ' + Math.round(x) + ', ' + Math.round(y)); }; play.camera(); for (const c of figure.body.cells.values()) for (const d of [0, 1]) inside(stage.project([c.x + d, c.y + d, c.z + d]), 'a cell'); for (const s of rack.spools) if (!s.gone) inside(stage.onShelf([s.x, .5, s.z]), 'a spool'); for (let p = 0; p < 4; p++) inside(stage.onShelf([rack.pegAt(p)[0], -1.3, 1.2]), 'a hank'); return wrong; }, [inset.left, inset.top, inset.right, inset.bottom]);
      assert.deepEqual(out, [], target.name);
    }
    await pose('pro-app');
    await undo(page);
    await view(page, 'done');
    for (const target of TARGETS) { const inset = await setPose(page, target); await page.waitForTimeout(140); await fits(page, inset, '#done', target.name + ' done'); }
    await page.locator('#row .plate', {hasText: 'Shelves'}).tap();
    await view(page, 'home');
    for (const target of TARGETS) { const inset = await setPose(page, target); await page.waitForTimeout(140); await fits(page, inset, '#home', target.name + ' home'); }
  });

  test(engine + ' · every card, dialog and note fits every pose', options, async t => {
    const {page} = await session(t, engine, {save: veteran(30, {days: {'2026-12-21': {s: 7}, '2026-12-22': {s: 3}, '2026-12-26': {s: 7}}, basket: {best: 214, figures: 9, runs: 3}, trip: {seed: 'k3j9x0', n: 2, steps: 7, score: 44, log: ''}}), insets: true, now: '2026-12-26T10:00:00'});
    await view(page, 'home');
    const sheet = call => `import('./sheets.js').then(s => { s.${call}; })`, cards = {
      settings: () => document.querySelector('#gear').click(), calendar: () => document.querySelector('#today').click(), basket: () => document.querySelector('#basket').click(), figure: () => document.querySelectorAll('.fig')[14].click(),
      how: sheet('howToPlay()'), ropes: sheet('ropeRoom({data: __looseEnds.data, save: __looseEnds.save, change() {}})'), empty: sheet('basketCard({best: 0, trip: null})'), opened: sheet('opened(3)'), full: sheet('allDone()'), outdated: sheet('outdated()'), tighter: sheet('tighter(1, "duck")'), knotted: sheet('tighter(2, "bus")'),
      ...Object.fromEntries(['twins', 'hems', 'locks', 'thick'].map(id => ['twist-' + id, sheet(`twistCard('${id}')`)])),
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
    // The longest note, with its button, clear of the buttons below it.
    await open(page, 'cake-2');
    await jam(page);
    await page.waitForSelector('#note button');
    for (const target of TARGETS) {
      const inset = await setPose(page, target);
      await page.waitForTimeout(140);
      await fits(page, inset, '#table', target.name + ' note');
      const hides = await page.evaluate(() => { const n = document.querySelector('#note').getBoundingClientRect(); return ['undo', 'hint', 'leave', 'gear-play'].filter(id => { const r = document.getElementById(id).getBoundingClientRect(); return r.left < n.right && n.left < r.right && r.top < n.bottom && n.top < r.bottom; }); });
      assert.deepEqual(hides, [], target.name + ': the note covers');
    }
  });

  test(engine + ' · an unfinished knot waits exactly as it was, and starting again costs nothing', options, async t => {
    const {page} = await session(t, engine, {save: veteran(9)});
    await open(page, 'hen-1');
    await undo(page, 13);
    await calm(page);
    await page.tap('#undo');
    const left = await state(page);
    await page.tap('#leave');
    await view(page, 'home');
    assert.deepEqual([await page.textContent('#go small'), await page.textContent('#go span')], ['Carry on · Tight', 'Hen']);
    await page.reload();
    await ready(page);
    await view(page, 'home');
    await page.tap('#go');
    await view(page, 'play');
    assert.deepEqual(await state(page), left);
    assert.equal(await page.evaluate(() => __looseEnds.play.backs), 1);
    await page.tap('#gear-play');
    await page.getByRole('button', {name: 'Start this knot again'}).tap();
    await page.waitForFunction(() => __looseEnds.view === 'play' && !__looseEnds.moving && __looseEnds.play.knot.log.length === 0);
    assert.equal((await stored(page)).open['hen-1'], undefined);
    await undo(page);
    await view(page, 'done');
    assert.deepEqual((await stored(page)).done['hen-1'], {s: 7}, 'a fresh start goes straight through');
    // A worse run later takes nothing away.
    await page.keyboard.press('Escape');
    await view(page, 'home');
    await open(page, 'hen-1');
    await page.tap('#hint');
    await page.waitForFunction(() => __looseEnds.play.hinted);
    await undo(page);
    await view(page, 'done');
    assert.equal(await page.locator('#score .on').count(), 2);
    assert.deepEqual((await stored(page)).done['hen-1'], {s: 7});
  });

  test(engine + ' · leaving while the last cord is in the air still counts', options, async t => {
    const {page} = await session(t, engine, {save: veteran(1)}), last = (page, then) => page.evaluate(then => { const {play} = __looseEnds; play.pull(play.knot.moves()[0]); if (!play.show.busy) throw Error('it has landed already'); (0, eval)(then); }, then);
    await open(page, 'toaster-0');
    await undo(page, 1);
    // The page goes away…
    await last(page, 'document.documentElement.removeAttribute("data-ready"); setTimeout(() => location.reload())');
    await ready(page);
    await view(page, 'home');
    let kept = await stored(page);
    assert.deepEqual([kept.done['toaster-0'], kept.open], [{s: 7}, {}]);
    // … or somebody walks off just too early.
    await page.tap('#go');
    await view(page, 'play');
    assert.equal(await page.evaluate(() => __looseEnds.play.job.id), 'cupcake-0');
    await undo(page, 1);
    await last(page, '__looseEnds.home()');
    await view(page, 'home');
    kept = await stored(page);
    assert.deepEqual([kept.done['cupcake-0'], await page.textContent('#go span')], [{s: 7}, 'Milk carton']);
    await page.tap('#go');
    await view(page, 'play');
    assert.equal((await state(page)).left, 15);
  });

  test(engine + ' · today, a missed day, days in a row and sharing', options, async t => {
    const {page, base} = await session(t, engine, {save: veteran(3, {days: {'2026-12-24': {s: 7}, '2026-12-25': {s: 1}}}), now: '2026-12-26T10:00:00'});
    await page.evaluate(() => { const take = data => { globalThis.shared = [data.text, data.url].join(' '); return Promise.resolve(); }; Object.defineProperty(navigator, 'share', {value: take, configurable: true}); Object.defineProperty(navigator, 'clipboard', {value: {writeText: text => take({text})}, configurable: true}); });
    await view(page, 'home');
    assert.match(await page.getAttribute('#today', 'class'), /new/);
    await page.tap('#today');
    await page.waitForSelector('.today-card');
    assert.match(await page.textContent('.today-card'), /Saturday, 26 December.*Saturday snarl/);
    assert.ok(await page.locator('.month button', {hasText: /^27$/}).isDisabled(), 'tomorrow is not out yet');
    assert.ok(await page.locator('.month button', {hasText: /^20$/}).isDisabled(), 'and before the 21st there was none');
    assert.ok(await page.getByRole('button', {name: 'Earlier month'}).isDisabled());
    await page.getByRole('button', {name: 'Undo today’s knot'}).tap();
    await view(page, 'play');
    assert.deepEqual([await page.textContent('#name'), await page.textContent('#state'), await page.evaluate(() => __looseEnds.play.job.id)], ['Saturday snarl', 'Today', '2026-12-26']);
    await undo(page, 14);
    await calm(page);
    const half = await state(page);
    await page.tap('#leave');
    await view(page, 'home');
    await page.tap('#today');
    await page.locator('dialog[open]').getByRole('button', {name: 'Carry on'}).tap();
    await view(page, 'play');
    assert.deepEqual(await state(page), half);
    await undo(page);
    await view(page, 'done');
    await page.getByRole('button', {name: 'Share'}).tap();
    await page.waitForFunction(() => globalThis.shared);
    const text = await page.evaluate(() => shared);
    assert.ok(text.includes('Loose Ends · 26 December\nSaturday snarl 🟡🟡🟡') && text.includes('#day-2026-12-26'), text);
    await page.keyboard.press('Escape');
    await view(page, 'home');
    assert.ok(!/new/.test(await page.getAttribute('#today', 'class')));
    await page.tap('#today');
    await page.waitForSelector('.today-card');
    assert.match(await page.locator('dialog[open]').textContent(), /3 days undone, 3 in a row/);
    assert.equal(await page.locator('.month .made').count(), 3);
    await page.locator('.month button', {hasText: /^22$/}).tap();
    await page.waitForFunction(() => __looseEnds.play.job.id === '2026-12-22' && __looseEnds.view === 'play' && !__looseEnds.moving);
    assert.equal(await page.textContent('#state'), '22 December');
    // Somebody's link: a day that has come opens, one far ahead or long before doesn't.
    for (const [i, [hash, want]] of [['#day-2026-12-23', 'play'], ['#day-2027-05-01', 'home'], ['#day-2026-12-01', 'home'], ['#day-nonsense', 'home']].entries()) { await page.goto(base + 'loose-ends/?debug=link' + i + hash); await ready(page); await view(page, want); }
  });

  test(engine + ' · the basket: one figure after another, few steps back, the best one is kept', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(3, {basket: {best: 20, figures: 1, runs: 1}})});
    await view(page, 'home');
    assert.equal(await page.textContent('#basket small'), 'Best 20');
    await page.tap('#basket');
    await page.getByRole('button', {name: 'Off we go'}).tap();
    await view(page, 'play');
    assert.deepEqual([await page.textContent('#undo span'), await page.locator('#hint').isVisible()], ['Back · 10', false]);
    const cords = (await state(page)).left;
    await undo(page);
    await page.waitForFunction(() => __looseEnds.data.trip?.n === 1 && __looseEnds.view === 'play' && !__looseEnds.moving && __looseEnds.play.knot.left > 0);
    assert.deepEqual([await page.textContent('#undo span'), await page.textContent('#state'), (await stored(page)).trip.score], ['Back · 12', 'Basket · 2', cords]);
    await undo(page, 9);
    await calm(page);
    await page.tap('#undo');
    assert.equal(await page.textContent('#undo span'), 'Back · 11');
    const half = await state(page);
    await page.tap('#leave');
    await view(page, 'home');
    assert.equal(await page.textContent('#basket small'), 'Carry on');
    await page.reload();
    await ready(page);
    await view(page, 'home');
    await page.tap('#basket');
    assert.match(await page.locator('dialog[open]').textContent(), new RegExp(`wound up ${cords} cords so far, with 11 steps back left`));
    await page.locator('dialog[open]').getByRole('button', {name: 'Carry on'}).tap();
    await view(page, 'play');
    assert.deepEqual(await state(page), half);
    // Without a step back left, the first dead end is the last.
    await page.evaluate(() => { __looseEnds.data.trip.steps = 0; });
    await jam(page);
    await view(page, 'done');
    const score = +await page.textContent('#score'), kept = await stored(page);
    assert.equal(await page.textContent('#done h2'), score > 20 ? 'A record basket' : 'Out of steps');
    assert.deepEqual([kept.trip, kept.basket], [null, {best: Math.max(20, score), figures: 1, runs: 2}]);
    // Finished by hand, while another window has a better one.
    await page.getByRole('button', {name: 'Another basket'}).tap();
    await page.getByRole('button', {name: 'Off we go'}).tap();
    await view(page, 'play');
    const other = await context.newPage();
    await other.goto(base + 'loose-ends/?debug');
    await ready(other);
    await other.evaluate(() => { __looseEnds.data.basket.best = 5000; __looseEnds.data.basket.runs++; __looseEnds.save.flush(); });
    await other.close();
    await page.bringToFront();
    await page.waitForFunction(() => __looseEnds.data.basket.best === 5000);
    await page.tap('#gear-play');
    await page.getByRole('button', {name: 'Finish this basket'}).tap();
    await view(page, 'done');
    assert.match(await page.textContent('#done'), /Your best is 5000|Your best is 5,000/);
    assert.deepEqual((await stored(page)).basket, {best: 5000, figures: 1, runs: 4});
    await page.keyboard.press('Escape');
    await view(page, 'home');
  });

  test(engine + ' · four figures open the next shelf, three easy knots offer a tighter one, 108 are the end', options, async t => {
    const {page, base} = await session(t, engine, {save: veteran(3, {told: TOLD.filter(k => !['up1', 'twins'].includes(k))})});
    await view(page, 'home');
    assert.match(await page.locator('.shelf').nth(1).textContent(), /Finish 1 more figure on the shelf above/);
    await page.locator('.fig').nth(7).tap();
    assert.match(await page.locator('.toast').textContent(), /1 more figure from the kitchen to open this/);
    assert.equal(await page.evaluate(() => __looseEnds.view), 'home');
    await page.locator('.fig').nth(3).tap();
    await page.getByRole('heading', {name: 'Milk carton'}).waitFor();
    await page.locator('.windings button', {hasText: 'Loose'}).tap();
    await view(page, 'play');
    await undo(page);
    await view(page, 'done');
    await page.locator('#row .main').tap();
    await page.getByRole('heading', {name: 'The farm is open'}).waitFor();
    await page.getByRole('button', {name: 'Show me'}).tap();
    await view(page, 'home');
    assert.ok(await page.locator('#shelf-farm').evaluate(el => { const r = el.getBoundingClientRect(); return !el.classList.contains('shut') && r.top < innerHeight - 100 && r.bottom > 100; }), 'the farm is in view');
    // The next one that goes straight through brings the offer.
    await open(page, 'burger-0');
    await undo(page);
    await view(page, 'done');
    await page.locator('#row .main').tap();
    await page.getByRole('heading', {name: 'Too easy?'}).waitFor();
    await page.getByRole('button', {name: 'Wind it tight'}).tap();
    await page.waitForFunction(() => __looseEnds.play.job.id === 'cake-1' && __looseEnds.view === 'play' && !__looseEnds.moving);
    // A new shelf explains its one new thing.
    await page.evaluate(() => { __looseEnds.home(); });
    await view(page, 'home');
    await page.locator('#shelf-farm .fig').first().tap();
    await page.locator('.windings button', {hasText: 'Knotted'}).tap();
    await page.getByRole('heading', {name: 'Tied together'}).waitFor();
    await page.getByRole('button', {name: 'Got it'}).tap();
    await view(page, 'play');
    // The very last one.
    const all = {v: 1, told: TOLD, last: 'dino-2', done: Object.fromEntries(THINGS.flatMap(on => [0, 1, 2].map(w => [idOf(on, w), {s: 3}])).filter(([id]) => id !== 'dino-2'))};
    await page.evaluate(([k, v]) => { __looseEnds.save.flush = () => {}; localStorage.setItem(k, v); }, [key, JSON.stringify(all)]);
    await page.goto(base + 'loose-ends/?debug=2');
    await ready(page);
    await view(page, 'home');
    assert.deepEqual([await page.textContent('#go small'), await page.textContent('#go span')], ['Next · Knotted', 'Dinosaur']);
    await page.tap('#go');
    await view(page, 'play');
    await undo(page);
    await view(page, 'done');
    await page.locator('#row .main').tap();
    await page.getByRole('heading', {name: 'No loose ends'}).waitFor();
    await page.getByRole('button', {name: 'Thank you'}).tap();
    await view(page, 'home');
    assert.deepEqual([await page.textContent('#go small'), await page.textContent('#go span')], ['All undone', 'Today']);
  });

  test(engine + ' · settings stick, cords are earned, and starting over needs a second yes', options, async t => {
    const {page, base} = await session(t, engine, {save: veteran(5)});
    await view(page, 'home');
    await page.tap('#gear');
    await page.locator('.switch', {hasText: 'Music'}).tap();
    await page.locator('.switch', {hasText: 'Sounds'}).tap();
    await page.getByRole('radio', {name: 'Never'}).tap();
    await page.getByRole('button', {name: 'Cords & numbers'}).tap();
    await page.getByRole('radio', {name: /Sweet shop/}).tap();
    await page.getByRole('radio', {name: /Old jumpers/}).tap({force: true});
    assert.equal(await page.getByRole('radio', {name: /Old jumpers/}).getAttribute('aria-disabled'), 'true');
    assert.match(await page.locator('dialog[open]').textContent(), /You have 15 buttons\. 21 more for Old jumpers\./);
    await page.getByRole('button', {name: 'Close'}).tap();
    assert.deepEqual((await stored(page)).set, {sfx: false, music: false, ropes: 'sweet', shine: 'never'});
    await page.reload();
    await ready(page);
    assert.deepEqual(await page.evaluate(() => [__looseEnds.data.set, __looseEnds.play.kinds[0].name]), [{sfx: false, music: false, ropes: 'sweet', shine: 'never'}, 'pink']);
    // Other cords in the middle of a knot.
    await open(page, 'cake-0');
    await undo(page, 8);
    await calm(page);
    const half = await state(page);
    await page.tap('#gear-play');
    await page.getByRole('radio', {name: 'Always'}).tap();
    await page.getByRole('button', {name: 'Cords & numbers'}).tap();
    await page.getByRole('radio', {name: /Sail lines/}).tap();
    await page.getByRole('button', {name: 'Close'}).tap();
    await calm(page);
    assert.deepEqual([await state(page), await page.evaluate(() => [__looseEnds.play.kinds[0].name, __looseEnds.stage.gl.getError()])], [half, ['red', 0]]);
    await undo(page);
    await view(page, 'done');
    await page.keyboard.press('Escape');
    await view(page, 'home');
    await page.tap('#gear');
    const old = new URL(await page.getByRole('link', {name: 'Play version 1'}).getAttribute('href'), base + 'loose-ends/').href;
    assert.equal(old, base + 'loose-ends/v1/');
    await page.getByRole('button', {name: 'Start over'}).tap();
    await page.getByRole('button', {name: 'Keep everything'}).tap();
    assert.equal(Object.keys((await stored(page)).done).length, 6);
    await page.getByRole('button', {name: 'Start over'}).tap();
    // Read aloud, the question on top has a name of its own.
    assert.equal(await page.getByRole('dialog', {name: 'Start over?', exact: true}).count(), 1);
    await page.locator('dialog[open]', {hasText: 'can’t be undone'}).getByRole('button', {name: 'Start over'}).tap();
    await page.waitForFunction(() => globalThis.__looseEnds?.play?.job?.id === 'teapot-0' && !Object.keys(__looseEnds.data.done).length);
    await view(page, 'play');
  });

  test(engine + ' · two windows of the same shelves', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(3)});
    await open(page, 'milk-0');
    const other = await context.newPage();
    await other.goto(base + 'loose-ends/?debug');
    await ready(other);
    await open(other, 'burger-0');
    await undo(other);
    await view(other, 'done');
    await stored(other);
    await page.bringToFront();
    await page.waitForFunction(() => __looseEnds.data.done['burger-0']);
    await undo(page, 9);
    await calm(page);
    await page.tap('#leave');
    await view(page, 'home');
    assert.match(await page.textContent('#shelf-kitchen .name p'), /^4 of 6 · 12 buttons/);
    const kept = await stored(page);
    assert.deepEqual([Object.keys(kept.done).length, Object.keys(kept.open)], [4, ['milk-0']]);
    // Finished over there while this window shows the shelves.
    await other.bringToFront();
    await other.keyboard.press('Escape');
    await view(other, 'home');
    await open(other, 'milk-0');
    await undo(other);
    await view(other, 'done');
    await stored(other);
    await page.bringToFront();
    await page.waitForFunction(() => /^5 of 6/.test(document.querySelector('#shelf-kitchen .name p').textContent));
    assert.deepEqual((await stored(page)).open, {});
  });

  test(engine + ' · two windows of the same basket, and one that ends in the air', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(3, {trip: {seed: 'k3j9x0', n: 0, steps: 10, score: 0, log: ''}})});
    const other = await context.newPage(), errors = [], carryOn = async p => { await p.tap('#basket'); await p.locator('dialog[open]').getByRole('button', {name: 'Carry on'}).tap(); await view(p, 'play'); };
    other.on('pageerror', e => errors.push(e.message));
    await other.goto(base + 'loose-ends/?debug');
    await ready(other);
    await carryOn(other);
    await page.bringToFront();
    await carryOn(page);
    const cords = (await state(page)).left;
    await undo(page);
    await page.waitForFunction(() => __looseEnds.data.trip?.n === 1 && __looseEnds.view === 'play' && !__looseEnds.moving && __looseEnds.play.knot.left > 0);
    // The window behind puts its own figure away, and nothing it did is counted.
    await other.bringToFront();
    await view(other, 'home');
    assert.deepEqual((({n, score, log}) => [n, score, log])((await stored(other)).trip), [1, cords, '']);
    // Before it has drawn a single picture again, it doesn't take a cord either.
    await carryOn(other);
    assert.equal(await other.textContent('#state'), 'Basket · 2');
    const refused = await other.evaluate(() => { const {data, play} = __looseEnds, {trip} = data; data.trip = null; const r = play.pull(play.knot.moves()[0]); const left = play.knot.log.length; data.trip = trip; return [r === undefined, left]; });
    assert.deepEqual(refused, [true, 0]);
    await view(other, 'home');
    // The last cord of a figure still flies when the basket is finished: every cord counts once.
    await page.bringToFront();
    await undo(page, 3);
    const more = await page.evaluate(async () => {
      const {Quick, solve} = await import('./solver.js'), {play} = __looseEnds, {knot} = play, q = new Quick(knot).match(knot);
      for (const u of solve(q, 400000).path) play.pull(q.units[u][0]);
      document.querySelector('#gear-play').click();
      return [knot.left, knot.cords.length];
    });
    assert.equal(more[0], 0);
    await page.getByRole('button', {name: 'Finish this basket'}).tap();
    await view(page, 'done');
    assert.equal(+await page.textContent('#score'), cords + more[1]);
    await page.waitForTimeout(1500);
    assert.deepEqual([await page.evaluate(() => __looseEnds.view), (await stored(page)).basket], ['done', {best: cords + more[1], figures: 2, runs: 1}]);
    await other.close();
    assert.deepEqual(errors, []);
  });

  test(engine + ' · a card left open never costs a basket that went on elsewhere', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(3)}), other = await context.newPage(), errors = [], card = (p, name) => p.locator('dialog[open]').getByRole('button', {name, exact: true});
    other.on('pageerror', e => errors.push(e.message));
    await other.goto(base + 'loose-ends/?debug');
    await ready(other);
    // An invitation from before the other window began one: it asks again, about that one.
    await page.bringToFront();
    await page.tap('#basket');
    await card(page, 'Off we go').waitFor();
    await other.bringToFront();
    await other.tap('#basket');
    await card(other, 'Off we go').tap();
    await view(other, 'play');
    await undo(other, 5);
    const {trip} = await stored(other);
    assert.ok(trip.log.length > 2);
    await page.bringToFront();
    await page.waitForFunction(log => __looseEnds.data.trip?.log === log, trip.log);
    await card(page, 'Off we go').tap();
    await card(page, 'Carry on').tap();
    await view(page, 'play');
    assert.deepEqual((await stored(page)).trip, trip);
    // Settings left open over the last cord, while the other window puts this basket away and begins another.
    const all = await page.evaluate(async () => {
      const {Quick, solve} = await import('./solver.js'), {play} = __looseEnds, {knot} = play, q = new Quick(knot).match(knot);
      for (const u of solve(q, 400000).path) play.pull(q.units[u][0]);
      document.querySelector('#gear-play').click();
      return knot.cords.length;
    });
    await other.bringToFront();
    await view(other, 'home');
    await other.tap('#basket');
    await card(other, 'A new basket').tap();
    await view(other, 'play');
    const next = await stored(other);
    assert.deepEqual([next.trip.n, next.trip.score, next.trip.seed === trip.seed, next.basket], [0, 0, false, {best: all, figures: 1, runs: 1}]);
    await page.bringToFront();
    await page.waitForFunction(seed => __looseEnds.data.trip?.seed === seed, next.trip.seed);
    await card(page, 'Finish this basket').tap();
    await view(page, 'home');
    assert.deepEqual([(await stored(page)).trip.seed, (await stored(page)).basket.runs], [next.trip.seed, 1]);
    // Enough while the next figure is still on its way: it ends when that one has landed.
    await other.close();
    await page.tap('#basket');
    await card(page, 'Carry on').tap();
    await view(page, 'play');
    const whole = (await state(page)).left;
    await undo(page, 1);
    await page.evaluate(() => { const {play} = __looseEnds; play.pull(play.knot.moves()[0]); });
    await page.waitForFunction(() => __looseEnds.moving);
    await page.tap('#gear-play');
    await card(page, 'Finish this basket').tap();
    await view(page, 'done');
    const end = await stored(page);
    assert.deepEqual([end.trip, end.basket.runs, +await page.textContent('#score')], [null, 2, whole]);
    assert.deepEqual(errors, []);
  });

  test(engine + ' · what shines can go, what flew back stays gone, and a late hint keeps quiet', options, async t => {
    const {page} = await session(t, engine, {save: veteran(0, {open: {'cake-0': {log: '', h: 2, b: 1}}})});
    // After every cord of the way out, the tips that shine are the cords that can go.
    await open(page, 'duck-0');
    const wrong = await page.evaluate(async () => {
      const {Quick, solve} = await import('./solver.js'), {play} = __looseEnds, {knot} = play, bad = [], look = () => knot.cords.forEach((_, i) => { if (!!play.show.shiny[i] !== knot.check(i).ok) bad.push([knot.log.length, i]); });
      play.shine = 'always';
      play.shiny();
      look();
      for (const i of [9, 14]) if (play.pull(i)?.ok) look();
      const q = new Quick(knot).match(knot);
      for (const u of solve(q, 400000).path.slice(0, -1)) { play.pull(q.units[u][0]); look(); }
      return bad;
    });
    assert.deepEqual(wrong, []);
    // Off, back, and off again before it has landed: it is gone, and so is its picture.
    await open(page, 'teapot-0');
    await calm(page);
    const ghosts = await page.evaluate(async () => {
      const {play} = __looseEnds, {knot, show} = play, wait = seconds => { for (let n = 0; n < seconds * 60; n++) play.step(1 / 60); }, out = [];
      for (const i of [8, ...knot.moves()].filter(i => knot.check(i).ok).slice(0, 3)) {
        play.pull(i); wait(3); play.back(); wait(.1); play.pull(i); wait(3);
        out.push([knot.alive[i], show.there[i]]);
        play.back(); wait(3);
        out.push([knot.alive[i], show.there[i]]);
      }
      return out;
    });
    assert.deepEqual(ghosts, Array.from({length: ghosts.length / 2}, () => [[0, false], [1, true]]).flat());
    // Somebody who asks for a hint and then pulls has not been helped.
    const asked = await page.evaluate(() => { const {play} = __looseEnds, button = document.querySelector('#hint'); play.hints = 0; button.click(); const busy = button.classList.contains('busy'); play.pull(play.knot.moves()[0]); return [busy, button.classList.contains('busy'), play.waiting]; });
    assert.deepEqual(asked, [true, false, null]);
    await page.waitForTimeout(400);
    assert.deepEqual(await page.evaluate(() => [__looseEnds.play.hints, __looseEnds.play.hinted]), [0, null]);
    // Hints and steps back from before the first cord are remembered, and a knot that was saved undone starts over.
    await open(page, 'cake-0');
    assert.deepEqual(await page.evaluate(() => [__looseEnds.play.hints, __looseEnds.play.backs]), [2, 1]);
    const whole = await page.evaluate(async () => { const {Quick, solve} = await import('./solver.js'), {play, data} = __looseEnds, q = new Quick(play.knot).match(play.knot), log = solve(q, 400000).path.map(u => q.units[u][0].toString(36)).join(''); data.open['burger-0'] = {log, h: 0, b: 0}; const {knot} = play, all = knot.cords.length; return [log.length, all]; });
    assert.ok(whole[0] > 5);
    await page.evaluate(() => { const {data} = __looseEnds; data.open['cake-0'] = {...data.open['burger-0']}; delete data.open['burger-0']; });
    await page.tap('#leave');
    await view(page, 'home');
    await open(page, 'cake-0');
    assert.deepEqual(await page.evaluate(() => { const {knot} = __looseEnds.play; return [knot.log.length, knot.left === knot.cords.length, __looseEnds.play.stuckNow]; }), [0, true, false]);
  });

  test(engine + ' · the graphics card forgets everything, on the shelves and in the middle of a knot', options, async t => {
    const {page} = await session(t, engine, {save: veteran(4)});
    await view(page, 'home');
    // How many different colours the middle of the table shows: a figure has many, an empty table few.
    const colours = () => page.evaluate(async () => { const {stage, play} = __looseEnds, {gl} = stage; for (let n = 0; n < 3; n++) await new Promise(requestAnimationFrame); if (gl.isContextLost()) return 'lost'; play.stale = true; play.draw(); const {area} = play.places, k = stage.canvas ? stage.canvas.width / innerWidth : gl.drawingBufferWidth / innerWidth, w = Math.round(area.width * k * .5), h = Math.round(area.height * k * .5), px = new Uint8Array(w * h * 4); gl.readPixels(Math.round((area.x + area.width * .25) * k), Math.round(gl.drawingBufferHeight - (area.y + area.height * .75) * k), w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); const seen = new Set(); for (let i = 0; i < px.length; i += 16) seen.add(px[i] >> 4 << 8 | px[i + 1] >> 4 << 4 | px[i + 2] >> 4); return [gl.getError(), seen.size]; });
    const lose = async () => {
      if (!await page.evaluate(() => { globalThis.lost = __looseEnds.stage.gl.getExtension('WEBGL_lose_context'); return !!lost; })) return false;
      await page.evaluate(async () => { lost.loseContext(); await new Promise(done => setTimeout(done, 120)); lost.restoreContext(); });
      await page.waitForFunction(() => !__looseEnds.stage.gl.isContextLost());
      await page.waitForTimeout(500);
      return true;
    };
    if (!await lose()) return t.skip('no way to lose a context here');
    await page.tap('#go');
    await view(page, 'play');
    await calm(page);
    const whole = await colours();
    assert.ok(whole[0] === 0 && whole[1] > 60, 'a figure in its cords: ' + whole);
    await undo(page, 9);
    await calm(page);
    const [, before] = await colours();
    await lose();
    const [error, after] = await colours();
    assert.ok(error === 0 && Math.abs(after - before) < before * .15, `${before} colours before and ${after} after`);
    assert.equal((await state(page)).left, 9);
    // Once more while the glaze rises: it goes on to the top.
    await undo(page, 1);
    await page.evaluate(() => { const {play} = __looseEnds; play.pull(play.knot.moves()[0]); });
    await page.waitForFunction(() => __looseEnds.play.show.flood?.t > .2);
    await lose();
    await view(page, 'done');
    assert.ok(await page.evaluate(() => { const {show} = __looseEnds.play; return show.level > show.figure.top; }), 'glazed all over');
    await page.locator('#row .plate', {hasText: 'Shelves'}).tap();
    await view(page, 'home');
  });

  test(engine + ' · a save from a later release is left alone', options, async t => {
    const later = JSON.stringify({...veteran(6), v: 2, dreams: ['silk']}), {page} = await session(t, engine, {save: later});
    await page.getByRole('heading', {name: 'Loose Ends has moved on'}).waitFor();
    await page.keyboard.press('Escape');
    await page.evaluate(() => { document.querySelector('dialog[open]')?.close(); });
    await open(page, 'duck-0');
    await undo(page);
    await view(page, 'done');
    assert.equal(await page.evaluate(k => { __looseEnds.save.flush(); return localStorage.getItem(k); }, key), later);
  });

  test(engine + ' · a damaged save, less motion, and a knot from the start to the end', options, async t => {
    const {page} = await session(t, engine, {save: '{"v":1,"done":{"teapot-0":{"s":7},"toaster-0":7,"__proto__":7},"open":{"toaster-0":{"log":"zzzz","h":-3},"cupcake-0":{"log":5}},"days":[],"basket":"x","trip":{"seed":4},"shelf":-3,"last":"toaster-0","told":["learn","twins"],"set":{"sfx":"yes","ropes":"mud","shine":2}}', context: {reducedMotion: 'reduce'}});
    await view(page, 'home');
    assert.deepEqual(await page.evaluate(() => [__looseEnds.data.shelf, __looseEnds.data.set, Object.keys(__looseEnds.data.done)]), [0, {sfx: true, music: true, ropes: 'sail', shine: 'loose'}, ['teapot-0']]);
    // Its pulls never fitted this knot, so it starts from the beginning.
    await page.tap('#go');
    await view(page, 'play');
    assert.deepEqual([await page.evaluate(() => __looseEnds.play.job.id), (await state(page)).log], ['toaster-0', []]);
    await calm(page);
    const go = await find(page, 'free');
    await page.touchscreen.tap(...go.at);
    await page.waitForFunction(() => __looseEnds.play.knot.log.length === 1);
    await calm(page);
    await undo(page);
    await view(page, 'done');
    assert.equal(await page.evaluate(() => __looseEnds.play.drift), 0, 'it does not keep turning');
    await page.locator('#row .main').tap();
    await page.waitForFunction(() => __looseEnds.play.job.id === 'cupcake-0' && __looseEnds.view === 'play' && !__looseEnds.moving);
  });

  test(engine + ' · a browser that keeps nothing says so', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(1), insets: true});
    await context.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    await page.goto(base + 'loose-ends/?debug=2');
    await ready(page);
    assert.equal(await page.locator('.unsaved').count(), 0, 'nothing has gone wrong yet');
    await page.tap('#go');
    await view(page, 'play');
    await undo(page);
    await view(page, 'done');
    assert.match(await page.locator('.unsaved[role=alert]').textContent(), /isn’t saving your shelves/);
    for (const target of TARGETS) await fits(page, await setPose(page, target), '.unsaved', target.name + ' warning');
    await page.locator('.unsaved button').tap();
    assert.equal(await page.locator('.unsaved').count(), 0);
    await page.keyboard.press('Escape');
    await view(page, 'home');
    await page.tap('#gear');
    assert.match(await page.locator('dialog[open]').textContent(), /isn’t saving your shelves/);
  });

  test(engine + ' · knots that get lost on the way can be asked for again', options, async t => {
    const {page, context, base} = await session(t, engine, {save: veteran(3)});
    await context.route('**/days.json', route => route.abort());
    await page.tap('#today');
    assert.match(await page.locator('.toast').textContent(), /daily knots didn’t arrive/);
    await context.unroute('**/days.json');
    await page.tap('#today');
    await page.waitForSelector('.today-card');
    await context.route('**/knots.json', route => route.abort());
    await page.goto(base + 'loose-ends/?x');
    await page.getByRole('button', {name: 'Try again'}).waitFor();
    await context.unroute('**/knots.json');
    await page.getByRole('button', {name: 'Try again'}).tap();
    await ready(page);
  });

  test(engine + ' · every sound decodes, and each thing that happens has its own', options, async t => {
    const {page} = await session(t, engine, {save: veteran(20)});
    await page.tap('#go');
    await view(page, 'play');
    const missing = () => page.evaluate(() => { const {sound} = __looseEnds; return sound.ctx ? sound.files.filter(f => !sound.ready.has(f)) : ['no sound at all']; });
    for (let i = 0; i < 120 && (await missing()).length; i++) await page.waitForTimeout(250);
    assert.deepEqual(await missing(), []);
    const heard = () => page.evaluate(() => { const names = [...new Set(__looseEnds.sound.log.map(l => l[0]))]; __looseEnds.sound.log.length = 0; return names; }), need = async (...names) => { const all = await heard(); for (const n of names) assert.ok(all.includes(n), `${n} is missing from ${all}`); };
    await heard();
    const held = await find(page, 'blocked');
    await page.touchscreen.tap(...held.at);
    await page.waitForTimeout(700);
    await need('knock');
    await undo(page);
    await view(page, 'done');
    await page.waitForTimeout(1200);
    await need('slide', 'whirr', 'wound', 'full', 'roll', 'glaze', 'china', 'button');
    // Bows, locks and full pegs.
    await open(page, 'pig-1');
    await page.evaluate(() => { const {play} = __looseEnds, {knot} = play; for (let n = 0; n < 30; n++) { const i = knot.cords.findIndex((c, i) => c.twin >= 0 && knot.check(i).ok); if (i >= 0) { play.pull(i); break; } const m = knot.moves(); play.pull(m[n % m.length]); } for (let n = 0; n < 240; n++) play.step(1 / 60); });
    await need('start', 'bow', 'slide');
    await page.evaluate(() => { __looseEnds.back(); });
    await need('back');
    await jam(page);
    // A peg is heard when the cord gets there.
    await page.evaluate(() => { const {play} = __looseEnds, {knot} = play; for (let n = 0; n < 900 && play.show.busy; n++) play.step(1 / 60); play.pull(knot.cords.findIndex((c, i) => knot.check(i).why === 'full')); });
    await page.waitForTimeout(500);
    await need('peg', 'crowded');
    await open(page, 'boat-1').catch(() => {});
    await page.evaluate(() => { const {play} = __looseEnds, {knot} = play; play.pull(knot.cords.findIndex((c, i) => knot.check(i).why === 'locked')); });
    await page.waitForTimeout(500);
    await need('locked');
  });

  test(engine + ' · plays offline, the last shelf, the days and the sounds included', options, async t => {
    const {page, base, disconnect} = await session(t, engine, {save: veteran(35, {last: 'dino-0'}), debug: false});
    await ready(page);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    let list;
    new Function('importScripts', 'serveGame', await readFile(new URL('../sw.js', import.meta.url), 'utf8'))(() => {}, game => { list = [...game.core, ...game.rest]; });
    const missing = () => page.evaluate(async list => { const has = await Promise.all(list.map(file => caches.match(file))); return list.filter((_, i) => !has[i]); }, list);
    for (let i = 0; i < 160 && (await missing()).length; i++) await page.waitForTimeout(500);
    assert.deepEqual(await missing(), []);
    disconnect();
    await page.goto(base + 'loose-ends/?debug#today');
    await ready(page);
    await page.waitForSelector('.today-card');
    await page.getByRole('button', {name: 'Close'}).tap();
    await view(page, 'home');
    await page.tap('#go');
    await view(page, 'play');
    await undo(page);
    await view(page, 'done');
    assert.equal(await page.textContent('#done h2'), 'Dinosaur');
    for (let i = 0; i < 60 && await page.evaluate(() => __looseEnds.sound.files.some(f => !__looseEnds.sound.ready.has(f))); i++) await page.waitForTimeout(250);
    assert.deepEqual(await page.evaluate(() => __looseEnds.sound.files.filter(f => !__looseEnds.sound.ready.has(f))), []);
  });
}

// Everything visible in `scope` lies in the safe area, buttons are big enough and words are readable and whole.
async function fits(page, inset, scope, what) {
  // Cards and buttons pop in. Measure them once they have arrived.
  await page.evaluate(scope => Promise.all(document.querySelector(scope).getAnimations({subtree: true}).filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))), scope);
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
      if (words || el.matches('button, a')) {
        if (scroller ? r.left < area.left || r.right > area.right : out(r)) wrong.push(`${name(el)} leaves the safe area: ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
      }
      if (words) {
        if (parseFloat(s.fontSize) < 11) wrong.push(`${name(el)} is ${s.fontSize}`);
        if (el.scrollWidth > el.clientWidth + 1 && s.display !== 'inline' && s.overflow !== 'visible') wrong.push(name(el) + ' is cut off');
        const up = el.closest('button'), b = up?.getBoundingClientRect();
        if (b && (r.left < b.left - 1 || r.right > b.right + 1)) wrong.push(name(el) + ' is wider than its button');
      }
    }
    // The main button of a card shows without scrolling, or at least a part of it does.
    if (root.matches('dialog')) { const main = root.querySelector('.plate.main'), r = main?.getBoundingClientRect(); if (r && r.top > area.bottom - 14) wrong.push('the main button is out of sight'); const box = root.firstElementChild.getBoundingClientRect(); if (out(box)) wrong.push('the sheet leaves the safe area: ' + [box.left, box.top, box.right, box.bottom].map(Math.round)); }
    return wrong;
  }, [inset, scope]);
  assert.deepEqual(wrong, [], what);
}
