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
const control = readFileSync(new URL('tap-guard.js', root), 'utf8').match(/const control = ([\s\S]+?);\n/)[1]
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
// Records every touchend (time, cancelled) and click (target id) after the page's own listeners.
const record = () => {
  window.log = [];
  addEventListener('touchend', e => log.push(['end', e.timeStamp, e.defaultPrevented]), {passive: true});
  addEventListener('click', e => log.push(['click', e.target.id || e.target.className || e.target.tagName]), {passive: true});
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
    + '<script>for(const el of [add,edge,board])el.onclick=()=>el.dataset.n=(+el.dataset.n||0)+1</script>'
    + '</body></html>');
  await p.evaluate(record);
  const count = id => p.locator('#' + id).evaluate(el => +el.dataset.n || 0);
  const taps = async (points, gap = 0) => {
    for (const [i, [x, y]] of points.entries()) {
      if (i && gap) await p.waitForTimeout(gap);
      await p.touchscreen.tap(x, y);
    }
    await p.waitForTimeout(600);
    return take(p);
  };
  const quick = async (points, check) => {
    for (let attempt = 0; attempt < 4; attempt++) {
      const log = await taps(points);
      if (ends(log).slice(1).every(([soon]) => soon)) return check(log);
    }
    t.skip('taps never came within 500 ms of each other');
  };

  const board = await centre(p, '#board');
  await quick([board, board, board], log => {
    assert.deepEqual(ends(log), [[false, false], [true, true], [true, true]]);
    assert.deepEqual(clicks(log), ['board', 'board', 'board']);
  });
  assert.equal(await count('board'), 3);

  const add = await centre(p, '#add');
  await quick([add, add], log => assert.deepEqual(ends(log), [[false, false], [true, false]]));
  assert.equal(await count('add'), 2);

  // One pixel past the button: the browser moves both taps onto it, so they stay native.
  const box = await p.locator('#edge').boundingBox();
  const beside = [Math.round(box.x + box.width) + 1, Math.round(box.y + box.height / 2)];
  assert.equal(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, beside), 'row');
  await quick([beside, beside], log => assert.deepEqual(ends(log), [[false, false], [true, false]]));
  assert.equal(await count('edge'), 2);

  await quick([await centre(p, '#name'), await centre(p, '#name')],
    log => assert.deepEqual(ends(log), [[false, false], [true, false]]));

  // Slow taps and far-apart taps are single taps.
  assert.deepEqual(ends(await taps([board, board], 700)), [[false, false], [false, false]]);
  await quick([add, board], log => assert.deepEqual(ends(log), [[false, false], [true, false]]));
  assert.equal(await count('board'), 6);

  // A drag is not a tap, so it is left alone even straight after one.
  const cdp = engine === 'chromium' && await p.context().newCDPSession(p);
  if (cdp) {
    const [bx, by] = board;
    await p.touchscreen.tap(bx, by);
    const touch = (type, dx) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x: bx + dx, y: by}]});
    await touch('touchStart', 0); await touch('touchMove', 40); await touch('touchEnd', 40);
    assert.deepEqual(ends(await take(p)).map(([, cancelled]) => cancelled), [false, false]);
  }
  assert.equal(await p.evaluate(() => visualViewport.scale), 1);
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

test('every game page guards a quick double tap away from its controls in ' + engine, options, async t => {
  const b = await browser(t);
  for (const page of pages) {
    await t.test(page, async t => {
      const p = await gamePage(t, b, page);
      assert.equal(await p.evaluate(() => window.jkTapGuard), 2);
      // A point with no control within 30 px, so the guard must act there.
      const point = await p.evaluate(tappable => {
        const clear = (x, y) => [0, 10, 20, 30].every(r => [...Array(16)].every((_, i) => {
          const el = document.elementFromPoint(x + r * Math.cos(i * Math.PI / 8), y + r * Math.sin(i * Math.PI / 8));
          return !el?.closest(tappable);
        }));
        for (let y = 40; y < innerHeight - 40; y += 20) for (let x = 40; x < innerWidth - 40; x += 20) {
          if (document.elementFromPoint(x, y) && clear(x, y)) return [x, y];
        }
      }, control);
      if (!point) return t.skip('no open area on this screen');
      await quickPair(t, p, point, point, log => assert.deepEqual(ends(log), [[false, false], [true, true]]));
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

test('quick taps on and beside Tallywell wells stay native in ' + engine, options, async t => {
  const p = await gamePage(t, await browser(t), 'tallywell/');
  const wells = p.locator('.well');
  await wells.nth(6).waitFor();
  const pressed = n => wells.nth(n).getAttribute('aria-pressed');
  // One pixel past Well 7: the raw point is the grid, and the browser moves both taps onto the well.
  const box = await wells.nth(6).boundingBox();
  const beside = [Math.round(box.x + box.width) + 1, Math.round(box.y + box.height / 2)];
  assert.equal(await p.evaluate(([x, y]) => !!document.elementFromPoint(x, y).closest('.well'), beside), false);
  await quickPair(t, p, beside, beside, async log => {
    assert.deepEqual(ends(log), [[false, false], [true, false]]);
    assert.equal(clicks(log).filter(id => /well/.test(id)).length, 2);
    assert.equal(await pressed(6), 'false');
  });
  // Select Well 7, then quickly Well 6: the stone moves and Undo wakes up. One attempt only,
  // since a slow pair moves the stone too.
  assert.equal(await p.locator('#undo').isEnabled(), false);
  await quickPair(t, p, await centre(p, '.well >> nth=6'), await centre(p, '.well >> nth=5'), async log => {
    assert.deepEqual(ends(log), [[false, false], [true, false]]);
    assert.equal(await p.locator('#undo').isEnabled(), true);
    assert.equal(await pressed(6), 'false');
    assert.equal(await pressed(5), 'false');
  }, {attempts: 1});
});
