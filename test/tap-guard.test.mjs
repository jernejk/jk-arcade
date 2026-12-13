// Static checks always run. Browser checks need ARCADE_MODULES (node_modules with Playwright);
// ARCADE_BROWSER=webkit or chromium (default). Playwright can't reproduce Safari's zoom gesture,
// so these prove the mechanism: away from controls the later quick tap's touchend is cancelled
// and its click still arrives; on or near a control every tap stays native.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {site} from './play-site.mjs';

const require = createRequire(import.meta.url);
const {pages, snippet, apply} = require('./tap-guard.cjs');
const root = new URL('../', import.meta.url);
const dir = process.env.ARCADE_MODULES, engine = process.env.ARCADE_BROWSER || 'chromium';
const options = {skip: !dir ? 'Set ARCADE_MODULES for browser tests' : false, timeout: 300000};
// The guard's own list of controls it never cancels a tap near.
const control = readFileSync(new URL('tap-guard.js', root), 'utf8').match(/const control = ([\s\S]+?);\r?\n/)[1]
  .split('+').map(part => part.trim().slice(1, -1)).join('');

test('every game page carries one current copy of the tap guard', () => {
  for (const page of pages) {
    const html = readFileSync(new URL(page, root), 'utf8');
    assert.equal(apply(html), html, page + ' is stale: run node test/tap-guard.cjs');
    assert.equal(html.split('data-jk-tap-guard').length, 2, page + ' should hold exactly one guard');
  }
});

test('every game the launcher hosts is covered', () => {
  for (const game of JSON.parse(readFileSync(new URL('games.json', root), 'utf8'))) {
    if (/^https?:/.test(game.url)) continue;
    const entry = game.url.split('#')[0].replace(/\/$/, '/index.html');
    assert.ok(pages.includes(entry), game.id + ': add ' + entry + ' to test/tap-guard.cjs');
  }
});

async function browser(t) {
  const pw = createRequire(import.meta.url)(resolve(dir, 'playwright'));
  const b = await pw[engine].launch(engine === 'chromium' ? {args: ['--enable-unsafe-swiftshader']} : {});
  t.after(() => b.close());
  return b;
}
const phone = {isMobile: true, hasTouch: true, viewport: {width: 390, height: 844}, serviceWorkers: 'block'};
// Records every touchend (time, cancelled) after the guard's listener, and every click (target
// id, trusted) before any of the page's own listeners can stop it.
const record = () => {
  window.log = [];
  addEventListener('touchend', e => log.push(['end', e.timeStamp, e.defaultPrevented]), {passive: true});
  addEventListener('click', e => log.push(['click', e.target.id || e.target.className || e.target.tagName, e.isTrusted]),
    {passive: true, capture: true});
};
const take = p => p.evaluate(() => log.splice(0));
// For each touchend: did it follow the previous one within the guard's 500 ms, and was it cancelled?
const ends = log => log.filter(([kind]) => kind === 'end').map(([, at, cancelled], i, all) =>
  [i > 0 && at - all[i - 1][1] <= 500, cancelled]);
const clicks = log => log.filter(([kind]) => kind === 'click').map(([, id]) => id);
const centre = async (p, selector) => {
  const box = await p.locator(selector).boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};

test('quick taps are cancelled only away from controls, and keep their clicks, in ' + engine, options, async t => {
  const b = await browser(t);
  const p = await b.newPage(phone);
  await p.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'
    + snippet() + '</head><body style="margin:0">'
    + '<button id="add" style="display:block;width:240px;height:90px">0</button>'
    + '<canvas id="board" width="240" height="240" style="display:block"></canvas>'
    + '<input id="name" style="display:block;font-size:16px;height:60px;width:240px">'
    + '<div id="row" style="height:80px;padding:10px"><button id="edge" style="width:60px;height:60px">0</button></div>'
    + '<div id="pad" style="position:relative;height:120px"><button id="round" style="position:absolute;left:100px;top:30px;'
    + 'width:48px;height:48px;padding:0;border:0;border-radius:50%">0</button>'
    + '<button id="square" style="position:absolute;left:250px;top:30px;width:48px;height:48px">0</button></div>'
    + '<script>for(const el of [add,edge,round,square,board])el.onclick=()=>el.dataset.n=(+el.dataset.n||0)+1</script>'
    + '</body></html>');
  await p.evaluate(record);
  const counts = () => p.evaluate(() => Object.fromEntries([add, edge, round, square, board].map(el => [el.id, +el.dataset.n || 0])));
  const taps = async (points, gap = 0) => {
    for (const [i, [x, y]] of points.entries()) {
      if (i && gap) await p.waitForTimeout(gap);
      await p.touchscreen.tap(x, y);
    }
    await p.waitForTimeout(600);
    return take(p);
  };
  // Retries slow attempts; check(log, delta) sees only the attempt whose taps all came quickly.
  const quick = async (points, check) => {
    for (let attempt = 0; attempt < 4; attempt++) {
      const before = await counts();
      const log = await taps(points);
      const after = await counts();
      const delta = Object.fromEntries(Object.keys(after).map(id => [id, after[id] - before[id]]));
      if (ends(log).length === points.length && ends(log).slice(1).every(([soon]) => soon)) return check(log, delta);
    }
    t.skip('taps never came within 500 ms of each other');
  };

  const board = await centre(p, '#board');
  await quick([board, board, board], (log, delta) => {
    assert.deepEqual(ends(log), [[false, false], [true, true], [true, true]]);
    assert.deepEqual(clicks(log), ['board', 'board', 'board']);
    assert.deepEqual(delta, {add: 0, edge: 0, round: 0, square: 0, board: 3});
  });

  const add = await centre(p, '#add');
  await quick([add, add], (log, delta) => {
    assert.deepEqual(ends(log), [[false, false], [true, false]]);
    assert.deepEqual(delta, {add: 2, edge: 0, round: 0, square: 0, board: 0});
  });

  // One pixel past the button: the browser moves both taps onto it, so they stay native.
  const box = await p.locator('#edge').boundingBox();
  const beside = [Math.round(box.x + box.width) + 1, Math.round(box.y + box.height / 2)];
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, beside), 'row');
  await quick([beside, beside], (log, delta) => {
    assert.deepEqual(ends(log), [[false, false], [true, false]]);
    assert.deepEqual(delta, {add: 0, edge: 2, round: 0, square: 0, board: 0});
  });

  // Off a lone button's corner: 20 px right of and 8 px above it is 21.5 px away, so the tap stays
  // native and the browser decides; both taps go the same way.
  const square = await p.locator('#square').boundingBox();
  const corner = [Math.round(square.x + square.width) + 20, Math.round(square.y) - 8];
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, corner), 'pad');
  await quick([corner, corner], (log, delta) => {
    assert.deepEqual(ends(log), [[false, false], [true, false]]);
    assert.ok(delta.square === 0 || delta.square === 2, 'square ' + delta.square);
  });
  // Diagonally off a round button: its box's corner misses the circle, so the centre counts.
  const disc = await p.locator('#round').boundingBox();
  const [cx, cy] = [disc.x + disc.width / 2, disc.y + disc.height / 2];
  const diagonal = [Math.round(cx + 31), Math.round(cy + 31)];
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, diagonal), 'pad');
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id,
    [Math.floor(disc.x + disc.width) - 1, Math.floor(disc.y + disc.height) - 1]), 'pad', 'box corner outside the circle');
  await quick([diagonal, diagonal], (log, delta) => {
    assert.deepEqual(ends(log), [[false, false], [true, false]]);
    assert.ok(delta.round === 0 || delta.round === 2, 'round ' + delta.round);
  });

  await quick([await centre(p, '#name'), await centre(p, '#name')],
    log => assert.deepEqual(ends(log), [[false, false], [true, false]]));

  // Slow taps and far-apart taps are single taps.
  assert.deepEqual(ends(await taps([board, board], 700)), [[false, false], [false, false]]);
  await quick([add, board], (log, delta) => {
    assert.deepEqual(ends(log), [[false, false], [true, false]]);
    assert.deepEqual(delta, {add: 1, edge: 0, round: 0, square: 0, board: 1});
  });

  // A drag is not a tap, even when it ends where it began: it neither gets cancelled straight
  // after a tap nor makes the tap straight after it a quick repeat.
  const cdp = engine === 'chromium' && await p.context().newCDPSession(p);
  if (cdp) {
    const [bx, by] = board;
    const touch = (type, dx) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x: bx + dx, y: by}]});
    const drag = async () => { await touch('touchStart', 0); await touch('touchMove', 30); await touch('touchMove', 60);
      await touch('touchMove', 30); await touch('touchMove', 0); await touch('touchEnd', 0); };
    await p.waitForTimeout(600); await take(p);
    await p.touchscreen.tap(bx, by); await drag();
    assert.deepEqual(ends(await take(p)).map(([, cancelled]) => cancelled), [false, false], 'tap then drag');
    await p.waitForTimeout(600); await take(p);
    await drag(); await p.touchscreen.tap(bx, by);
    assert.deepEqual(ends(await take(p)).map(([, cancelled]) => cancelled), [false, false], 'drag then tap');
  }
  // The same with cancelable events in both engines (real drag ends often aren't, which would hide
  // a broken touchmove check): prime with a tap, wander out and back, release, tap again.
  const wander = distance => p.evaluate(([x, y, distance]) => {
    const fire = (type, dx, touching) => {
      const point = {clientX: x + dx, clientY: y, screenX: x + dx, screenY: y};
      const e = new Event(type, {bubbles: true, cancelable: true});
      Object.defineProperties(e, {touches: {value: touching ? [point] : []}, changedTouches: {value: [point]}});
      board.dispatchEvent(e);
      return e.defaultPrevented;
    };
    const tap = () => { fire('touchstart', 0, true); return fire('touchend', 0, false); };
    const first = tap();
    fire('touchstart', 0, true); fire('touchmove', distance, true);
    const back = fire('touchend', 0, false);
    return [first, back, tap()];
  }, [...board, distance]);
  await p.waitForTimeout(600);
  assert.deepEqual(await wander(13), [false, false, false], 'a 13 px wander is a drag');
  await p.waitForTimeout(600);
  assert.deepEqual(await wander(12), [false, true, true], 'a 12 px wander is still a tap');
  await take(p);
  assert.equal(await p.evaluate(() => visualViewport.scale), 1);
});

test('taps beside a box-less link or a partly covered button stay native, in ' + engine, options, async t => {
  const b = await browser(t);
  const p = await b.newPage(phone);
  // The link has no box of its own (display: contents); the button's top 45 px sit under a fixed overlay.
  await p.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'
    + snippet() + '</head><body style="margin:0;height:800px">'
    + '<a id="link" href="#chip" style="display:contents"><span id="chip" style="position:absolute;left:100px;top:100px;'
    + 'width:60px;height:60px;background:#ddd"></span></a>'
    + '<button id="part" style="position:absolute;left:100px;top:300px;width:60px;height:60px">0</button>'
    + '<div id="cover" style="position:fixed;left:90px;top:290px;width:80px;height:55px;background:#0002"></div>'
    + '</body></html>');
  await p.evaluate(record);
  const pair = async point => {
    for (let attempt = 0; attempt < 4; attempt++) {
      await p.waitForTimeout(600);
      await take(p);
      await p.touchscreen.tap(...point);
      await p.touchscreen.tap(...point);
      await p.waitForTimeout(500);
      const log = await take(p);
      if (ends(log)[1]?.[0]) return log;
    }
    t.skip('taps never came within 500 ms of each other');
  };
  assert.equal(await p.evaluate(() => document.getElementById('link').getBoundingClientRect().width), 0);
  // One pixel right of the chip, and of the button's exposed strip.
  const beside = [161, 125], strip = [161, 344];
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).tagName, beside), 'BODY');
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, [130, 340]), 'cover');
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, [130, 352]), 'part');
  for (const [point, target] of [[beside, 'chip'], [strip, null]]) {
    const log = await pair(point);
    if (!log) return;
    assert.deepEqual(ends(log), [[false, false], [true, false]], 'at ' + point);
    const got = log.filter(([kind]) => kind === 'click').map(([, id, trusted]) => [id, trusted]);
    assert.equal(got.length, 2, 'two clicks at ' + point);
    assert.ok(got.every(([, trusted]) => trusted), 'native clicks at ' + point);
    assert.deepEqual(got[0], got[1], 'both taps at ' + point + ' land alike');
    if (target) assert.equal(got[0][0], target);
  }
});

test('only what shows within 24 px counts: a thin strip, a round edge off the ring, content spilling from a flat box, a corner a hair inside, not just beyond, in ' + engine, options, async t => {
  const b = await browser(t);
  const p = await b.newPage(phone);
  // strip: an overlay hides the middle of a button, leaving its top 6 px; the tap is 1 px right of it.
  // linked: the same with a link that has no box of its own (display: contents) around the square.
  // disc: a round button whose edge is 23.3 px away along a line between the ring's directions,
  // where only the point 24 px towards its centre reaches it.
  // far: a button whose top row sits under an overlay, so its nearest pixel that shows is 24.4 px away.
  // flat: a link whose only box is 0 px tall, with a 6 px strip spilling out of it.
  // nook, notch: a corner 23.9955 px away (above-left of one box, below-right of another), where
  // any fixed step into the box would carry the probe past 24 px; beyond: one 24.0099 px away.
  await p.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'
    + snippet() + '</head><body id="page" style="margin:0;height:800px">'
    + '<button id="strip" style="position:absolute;left:100px;top:100px;width:60px;height:60px">0</button>'
    + '<div id="veil" style="position:absolute;left:90px;top:106px;width:80px;height:20px;background:#0002"></div>'
    + '<a id="linked" href="#square" style="display:contents"><span id="square" style="position:absolute;left:100px;'
    + 'top:200px;width:60px;height:60px;background:#ddd"></span></a>'
    + '<div id="shade" style="position:absolute;left:90px;top:206px;width:80px;height:20px;background:#0002"></div>'
    + '<button id="disc" style="position:absolute;left:178px;top:578px;width:44px;height:44px;padding:0;border:0;'
    + 'border-radius:50%;background:#89c"></button>'
    + '<button id="far" style="position:absolute;left:100px;top:350px;width:60px;height:60px;border-radius:0">0</button>'
    + '<div id="lid" style="position:absolute;left:90px;top:340px;width:80px;height:11px;background:#0002"></div>'
    + '<a id="flat" href="#ribbon" style="display:contents"><span id="sill" style="position:absolute;left:31px;top:501px;'
    + 'width:44px;height:0"><span id="ribbon" style="display:block;width:44px;height:6px;background:#ddd"></span></span></a>'
    + '<button id="nook" style="position:absolute;left:310px;top:121.8125px;width:44px;height:44px;border:0;padding:0"></button>'
    + '<button id="notch" style="position:absolute;left:246px;top:234.1875px;width:44px;height:44px;border:0;padding:0"></button>'
    + '<button id="beyond" style="position:absolute;left:310px;top:421.828125px;width:44px;height:44px;border:0;padding:0"></button>'
    + '</body></html>');
  await p.evaluate(record);
  const pair = async point => {
    for (let attempt = 0; attempt < 4; attempt++) {
      await p.waitForTimeout(600);
      await take(p);
      await p.touchscreen.tap(...point);
      await p.touchscreen.tap(...point);
      await p.waitForTimeout(500);
      const log = await take(p);
      if (ends(log)[1]?.[0]) return log;
    }
    t.skip('taps never came within 500 ms of each other');
  };
  // Ids the guard's own ring samples see from a point, and whether an id shows anywhere within r px.
  const ringIds = point => p.evaluate(([x, y]) => {
    const ids = [document.elementFromPoint(x, y)?.id];
    for (const r of [12, 24]) for (let i = 0; i < 8; i++) {
      ids.push(document.elementFromPoint(x + r * Math.cos(i * Math.PI / 4), y + r * Math.sin(i * Math.PI / 4))?.id);
    }
    return ids;
  }, point);
  const showsWithin = (point, id, r) => p.evaluate(([x, y, id, r]) => {
    for (let dx = -r; dx <= r; dx += 0.5) for (let dy = -r; dy <= r; dy += 0.5) {
      if (Math.hypot(dx, dy) <= r && document.elementFromPoint(x + dx, y + dy)?.id === id) return true;
    }
    return false;
  }, [...point, id, r]);
  const native = async point => {
    const log = await pair(point);
    if (!log) return;
    assert.deepEqual(ends(log), [[false, false], [true, false]], 'at ' + point);
    // Native, so the browser decides: WebKit moves a tap onto a nearby button or sends no click to
    // bare page space. Either way both taps go the same way and no click is the guard's.
    const got = log.filter(([kind]) => kind === 'click').map(([, id, trusted]) => [id, trusted]);
    assert.ok(got.length === 0 || got.length === 2, got.length + ' clicks at ' + point);
    assert.ok(got.every(([, trusted]) => trusted), 'native clicks at ' + point);
    if (got.length) assert.deepEqual(got[0], got[1], 'both taps at ' + point + ' land alike');
  };

  const strip = [161, 106];
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, strip), 'veil');
  assert.equal(await p.evaluate(() => document.elementFromPoint(130, 103).id), 'strip');
  assert.ok(!(await ringIds(strip)).includes('strip'), 'no ring sample reaches the strip');
  await native(strip);

  const linked = [161, 206];
  assert.equal(await p.evaluate(() => document.getElementById('linked').getBoundingClientRect().width), 0);
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, linked), 'shade');
  assert.equal(await p.evaluate(() => document.elementFromPoint(130, 203).id), 'square');
  assert.ok(!(await ringIds(linked)).includes('square'), 'no ring sample reaches the linked square');
  await native(linked);

  const disc = [242, 617];
  assert.equal(Math.round(Math.hypot(242 - 200, 617 - 600) - 22), 23);
  assert.ok(!(await ringIds(disc)).includes('disc'), 'no ring sample reaches the disc');
  await native(disc);

  const flat = [30, 500];
  assert.equal(await p.evaluate(() => document.getElementById('sill').getBoundingClientRect().height), 0);
  assert.equal(await p.evaluate(() => document.elementFromPoint(50, 504).id), 'ribbon');
  assert.ok(!(await ringIds(flat)).includes('ribbon'), 'no ring sample reaches the ribbon');
  await native(flat);

  // The distance from a tap to a box, as laid out.
  const gap = (point, id) => p.evaluate(([x, y, id]) => {
    const r = document.getElementById(id).getBoundingClientRect();
    return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
  }, [...point, id]);
  for (const [point, id] of [[[300, 100], 'nook'], [[300, 300], 'notch']]) {
    const d = await gap(point, id);
    assert.ok(d > 23.995 && d < 23.996, id + ' is ' + d + ' px away');
    assert.ok(!(await ringIds(point)).includes(id), 'no ring sample reaches ' + id);
    await native(point);
  }
  const guarded = async point => {
    const log = await pair(point);
    if (!log) return;
    assert.deepEqual(ends(log), [[false, false], [true, true]], 'at ' + point);
    // The cancelled tap's click is the guard's own (WebKit sends no native click to bare page space).
    assert.equal(log.filter(([kind, , trusted]) => kind === 'click' && !trusted).length, 1, 'at ' + point);
  };
  const beyond = [300, 400];
  const d = await gap(beyond, 'beyond');
  assert.ok(d > 24.009 && d < 24.011, 'beyond is ' + d + ' px away');
  await guarded(beyond);

  const far = [180, 337];
  assert.ok(!(await showsWithin(far, 'far', 24)), 'no pixel of #far within 24 px');
  assert.ok(await showsWithin(far, 'far', 25), 'but within 25 px');
  await guarded(far);
});

test('Block Loop Shooter board space stays guarded by a curved rail, but not beside a block within reach, in ' + engine, options, async t => {
  const p = await gamePage(t, await browser(t), 'block-loop-shooter/');
  await p.locator('#rails').waitFor();
  await p.waitForTimeout(1500);
  // The nearest rail group's box is 16 px away here, but its nearest pixel is about 49 px away.
  const point = [30, 198];
  assert.ok(await p.evaluate(([x, y]) => !!document.elementFromPoint(x, y).closest('#rails'), point));
  await quickPair(t, p, point, point, log => assert.deepEqual(ends(log), [[false, false], [true, true]]));
  // But a block whose corner shows just inside 24 px (23.96 px) keeps a tap beside it native,
  // though stepping half a pixel into its box would land 24.4 px away.
  const edge = [9, 300];
  const reach = await p.evaluate(([x, y]) => {
    let best = Infinity;
    for (let dx = -24; dx <= 24; dx += 0.25) for (let dy = -24; dy <= 24; dy += 0.25) {
      const d = Math.hypot(dx, dy);
      if (d <= 24 && d < best && document.elementFromPoint(x + dx, y + dy)?.closest('#b0-0')) best = d;
    }
    return best;
  }, edge);
  assert.ok(reach > 23 && reach <= 24, '#b0-0 shows ' + reach + ' px away');
  await quickPair(t, p, edge, edge, log => assert.deepEqual(ends(log), [[false, false], [true, false]]));
});

async function gamePage(t, b, path) {
  const ctx = await b.newContext(phone);
  t.after(() => ctx.close());
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, [], path));
  // After the guard's own listeners, which the page adds while parsing <head>.
  await p.addInitScript(`addEventListener('DOMContentLoaded', ${record})`);
  await p.goto((await site(t)) + path, {waitUntil: 'load'});
  return p;
}
// Taps a pair of points until both land within 500 ms of each other (software WebGL can hold
// one back), then runs check(log, state) with state from prepare() just before that pair.
// A page that never gives a quick pair is reported as skipped.
async function quickPair(t, p, a, b, check, {prepare = async () => {}, attempts = 4} = {}) {
  for (let attempt = 0; attempt < attempts; attempt++) {
    await p.waitForTimeout(600);
    await take(p);
    const state = await prepare();
    await p.touchscreen.tap(...a);
    await p.touchscreen.tap(...b);
    await p.waitForTimeout(400);
    const log = await take(p);
    if (ends(log)[1]?.[0]) return check(log, state);
  }
  t.skip('too busy for two quick taps');
}

// A point with no control within 30 px, so the guard must act there, or undefined.
// The guard's own rule with 30 px for margin (and denser rings): no reachable control shows near.
const openPoint = tappable => {
  const at = (x, y) => document.elementFromPoint(x, y);
  const ring = [[0, 0]];
  for (let r = 6; r <= 30; r += 6) for (let i = 0; i < 16; i++) ring.push([r * Math.cos(i * Math.PI / 8), r * Math.sin(i * Math.PI / 8)]);
  const grid = [];
  for (let i = -15; i <= 15; i++) for (let j = -15; j <= 15; j++) if (Math.hypot(i, j) <= 15) grid.push([2 * i, 2 * j]);
  const boxes = el => {
    const r = el.getBoundingClientRect();
    if ((r.width && r.height) || !el.children.length) return [r];
    const all = [...el.children].flatMap(boxes).filter(b => b.width && b.height);
    return all.length ? all : [r];
  };
  const controls = [...document.querySelectorAll(tappable)].flatMap(el => boxes(el).map(r => [el, r]));
  const shows = (el, r, x, y) => x > r.left && x < r.right && y > r.top && y < r.bottom && el.contains(at(x, y));
  const near = (x, y) => ring.some(([dx, dy]) => at(x + dx, y + dy)?.closest(tappable)) || controls.some(([el, r]) => {
    const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
    if (d > 30) return false;
    const e = Math.min(0.5, (30 - d) / 2, r.width / 2, r.height / 2);
    const nx = Math.min(Math.max(x, r.left + e), r.right - e), ny = Math.min(Math.max(y, r.top + e), r.bottom - e);
    const cx = r.left + r.width / 2 - x, cy = r.top + r.height / 2 - y, k = Math.min(1, 30 / Math.hypot(cx, cy));
    return shows(el, r, nx, ny) || shows(el, r, x + cx * k, y + cy * k) || grid.some(([dx, dy]) => shows(el, r, x + dx, y + dy));
  });
  for (let y = 40; y < innerHeight - 40; y += 20) for (let x = 40; x < innerWidth - 40; x += 20) {
    if (at(x, y) && !near(x, y)) return [x, y];
  }
};

test('every game page guards a quick double tap away from its controls in ' + engine, options, async t => {
  const b = await browser(t);
  for (const page of pages) {
    await t.test(page, async t => {
      const p = await gamePage(t, b, page);
      assert.equal(await p.evaluate(() => window.jkTapGuard), 2);
      await p.waitForTimeout(1500); // splash screens and intros settle
      // Look for the open point again before every pair: the first tap may change the screen.
      const seen = {open: 0, missing: 0, slow: 0};
      for (let attempt = 0; attempt < 5; attempt++) {
        await p.waitForTimeout(600);
        await take(p);
        const point = await p.evaluate(openPoint, control);
        if (!point) continue;
        seen.open++;
        await p.touchscreen.tap(...point);
        await p.touchscreen.tap(...point);
        await p.waitForTimeout(400);
        const log = await take(p);
        if (ends(log).length < 2) { seen.missing++; continue; } // a tapped element left the page mid-touch
        if (!ends(log)[1][0]) { seen.slow++; continue; }
        assert.deepEqual(ends(log), [[false, false], [true, true]], 'at ' + point);
        // The guard's own click stands in for the cancelled tap's (WebKit, like iOS, sends none
        // for a tap on an element without a click handler, so the first tap may have no click).
        const second = log.findLastIndex(([kind]) => kind === 'end');
        const replays = log.filter(([kind, , trusted]) => kind === 'click' && !trusted);
        assert.equal(replays.length, 1, 'one click from the guard at ' + point);
        assert.deepEqual(log.slice(second).filter(([kind]) => kind === 'click'), [], 'no native click after the cancelled tap');
        return;
      }
      t.skip(seen.open ? `no quick pair: ${seen.slow} slow, ${seen.missing} missing a touchend` : 'no open area on this screen');
    });
  }
});

test('a quick double tap turns a Piece by Pixel tray piece twice in ' + engine, options, async t => {
  const p = await gamePage(t, await browser(t), 'piece-by-pixel/#gull-harbor@hard');
  const slot = p.locator('.slot').first();
  await slot.waitFor();
  await p.waitForTimeout(800);
  const turn = async () => {
    const n = await slot.evaluate(el => Number(el.dataset.turn));
    assert.ok(Number.isInteger(n) && n >= 0 && n < 4, 'turn ' + n);
    return n;
  };
  const point = await centre(p, '.slot >> nth=0');
  await quickPair(t, p, point, point, async (log, before) => {
    assert.deepEqual(ends(log), [[false, false], [true, true]]);
    assert.equal(await turn(), (before + 2) % 4);
  }, {prepare: turn});
});

async function tallywell(t, b) {
  const p = await gamePage(t, b, 'tallywell/');
  const wells = p.locator('.well');
  await wells.nth(6).waitFor();
  // Each click a well receives: [well index, trusted].
  await p.evaluate(() => document.querySelectorAll('.well').forEach((w, i) =>
    w.addEventListener('click', e => log.push(['well', i, e.isTrusted]))));
  // One pixel past a well's right edge: the raw point is the grid, and the browser moves the tap onto the well.
  const beside = async n => {
    const box = await wells.nth(n).boundingBox();
    const point = [Math.round(box.x + box.width) + 1, Math.round(box.y + box.height / 2)];
    assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, point), 'wells', 'grid at ' + point);
    return point;
  };
  const hits = log => log.filter(([kind]) => kind === 'well').map(([, i, trusted]) => [i, trusted]);
  const well = n => wells.nth(n).evaluate(el => ({state: el.dataset.state, full: el.dataset.full, pressed: el.getAttribute('aria-pressed')}));
  return {p, beside, hits, well};
}

test('quick taps beside a Tallywell well stay native and reach it in ' + engine, options, async t => {
  const {p, beside, hits, well} = await tallywell(t, await browser(t));
  const point = await beside(6);
  await quickPair(t, p, point, point, async log => {
    assert.deepEqual(ends(log), [[false, false], [true, false]]);
    assert.deepEqual(hits(log), [[6, true], [6, true]]);
    assert.equal((await well(6)).pressed, 'false');
  });
});

test('a quick move from beside Well 7 to beside Well 6 moves the stone in ' + engine, options, async t => {
  const {p, beside, hits, well} = await tallywell(t, await browser(t));
  assert.equal(await p.locator('#undo').isEnabled(), false);
  const [from, to] = [await well(6), await well(5)];
  assert.equal(from.state, 'occupied');
  // One attempt only, since a slow pair moves the stone too.
  await quickPair(t, p, await beside(6), await beside(5), async log => {
    assert.deepEqual(ends(log), [[false, false], [true, false]]);
    assert.deepEqual(hits(log), [[6, true], [5, true]]);
    assert.equal(await p.locator('#undo').isEnabled(), true);
    const [source, destination] = [await well(6), await well(5)];
    assert.equal(destination.state, 'occupied');
    assert.notDeepEqual([source, destination], [from, to]);
    assert.equal(source.pressed, 'false');
    assert.equal(destination.pressed, 'false');
  }, {attempts: 1});
});

test('a quick repeat beside the Grokstone logo reaches the logo in ' + engine, options, async t => {
  const p = await gamePage(t, await browser(t), 'grokstone/');
  const logo = p.locator('#logo');
  await logo.waitFor();
  await p.waitForTimeout(800);
  await p.evaluate(() => document.getElementById('logo').addEventListener('click', e => log.push(['logo', e.isTrusted])));
  const box = await logo.boundingBox();
  const point = [Math.round(box.x) - 1, Math.round(box.y + box.height / 2)];
  assert.notEqual(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, point), 'logo');
  await quickPair(t, p, point, point, async log => {
    assert.deepEqual(ends(log), [[false, false], [true, false]]);
    assert.deepEqual(log.filter(([kind]) => kind === 'logo'), [['logo', true], ['logo', true]]);
  });
});
