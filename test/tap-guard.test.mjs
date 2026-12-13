// Static checks always run. Browser checks need ARCADE_MODULES (node_modules with Playwright);
// ARCADE_BROWSER=webkit or chromium (default). Playwright can't reproduce Safari's zoom gesture,
// so these prove the mechanism: the later quick tap's touchend is cancelled and its click survives.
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
const phone = {isMobile: engine !== 'firefox', hasTouch: true, viewport: {width: 390, height: 844}, serviceWorkers: 'block'};
const record = () => {
  window.taps = [];
  for (const type of ['touchend', 'click']) {
    addEventListener(type, e => taps.push(type === 'click'
      ? 'click:' + (e.target.id || e.target.tagName)
      : 'end:' + e.defaultPrevented), {passive: true});
  }
};

test('quick taps keep their clicks and only cancel what Safari could zoom in ' + engine, options, async t => {
  const b = await browser(t);
  const p = await b.newPage(phone);
  await p.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'
    + snippet() + '</head><body style="margin:0">'
    + '<button id="add" style="display:block;width:240px;height:90px">Add</button>'
    + '<canvas id="board" width="240" height="240" style="display:block"></canvas>'
    + '<input id="name" style="display:block;font-size:16px;height:60px">'
    + '<button id="off" disabled style="display:block;width:240px;height:60px">Off</button>'
    + '<script>let n=0;add.onclick=()=>add.textContent=++n</script></body></html>');
  await p.evaluate(record);
  const at = async id => {
    const box = await p.locator('#' + id).boundingBox();
    return [box.x + box.width / 2, box.y + box.height / 2];
  };
  const taps = async () => p.evaluate(() => taps.splice(0));
  const twice = async (id, gap = 0) => {
    const [x, y] = await at(id);
    await p.touchscreen.tap(x, y);
    if (gap) await p.waitForTimeout(gap);
    await p.touchscreen.tap(x, y);
    await p.waitForTimeout(600);
    return taps();
  };

  assert.deepEqual(await twice('add'), ['end:false', 'click:add', 'click:add', 'end:true']);
  assert.equal(await p.locator('#add').textContent(), '2');
  // A third quick tap is cancelled and replayed too.
  const [x, y] = await at('add');
  for (let i = 0; i < 3; i++) await p.touchscreen.tap(x, y);
  assert.equal(await p.locator('#add').textContent(), '5');
  await p.waitForTimeout(600);
  await taps();

  assert.deepEqual((await twice('board')).filter(s => s.startsWith('end')), ['end:false', 'end:true']);
  assert.deepEqual(await twice('name'), ['end:false', 'click:name', 'end:false', 'click:name']);
  assert.deepEqual(await twice('off'), ['end:false', 'end:true']);
  assert.deepEqual(await twice('add', 700), ['end:false', 'click:add', 'end:false', 'click:add']);
  assert.equal(await p.locator('#add').textContent(), '7');
  // Quick taps far apart are two single taps; Safari only zooms on taps close together.
  const [far, farY] = await at('board');
  await p.touchscreen.tap(x, y);
  await p.touchscreen.tap(far, farY);
  await p.waitForTimeout(600);
  assert.deepEqual((await taps()).filter(s => s.startsWith('end')), ['end:false', 'end:false']);
  assert.equal(await p.locator('#add').textContent(), '8');
  // A drag is not a tap, so it is left alone even straight after one.
  const [bx, by] = await at('board');
  await p.touchscreen.tap(bx, by);
  const cdp = engine === 'chromium' && await p.context().newCDPSession(p);
  if (cdp) {
    const touch = (type, dx) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x: bx + dx, y: by}]});
    await touch('touchStart', 0); await touch('touchMove', 40); await touch('touchEnd', 40);
    assert.deepEqual((await taps()).filter(s => s.startsWith('end')), ['end:false', 'end:false']);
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
  await p.addInitScript(() => addEventListener('DOMContentLoaded', () => {
    window.ends = [];
    addEventListener('touchend', e => ends.push([e.timeStamp, e.defaultPrevented]), {passive: true});
  }));
  await p.goto((await site(t)) + path, {waitUntil: 'load'});
  return p;
}
// Each end after the first must be cancelled exactly when it came within 500 ms of the last.
const quickPairs = ends => ends.reduce((n, [at, cancelled], i) => {
  const soon = i > 0 && at - ends[i - 1][0] < 500;
  assert.equal(cancelled, soon, JSON.stringify(ends));
  return n + soon;
}, 0);

test('every game page loads with the guard active in ' + engine, options, async t => {
  const b = await browser(t);
  for (const page of pages) {
    await t.test(page, async t => {
      const p = await gamePage(t, b, page);
      assert.equal(await p.evaluate(() => window.jkTapGuard), 1);
      // Pairs of taps on a quiet strip near the top edge. Software WebGL can hold a tap back,
      // so each is judged by its real gap; a page that never gives a quick pair is skipped.
      let quick = 0;
      for (let pair = 0; pair < 4 && !quick; pair++) {
        await p.waitForTimeout(600);
        await p.touchscreen.tap(195, 4);
        await p.touchscreen.tap(195, 4);
        quick = quickPairs(await p.evaluate(() => ends));
      }
      if (!quick) t.skip('too busy for two quick taps');
    });
  }
});

test('a quick double tap turns a Piece by Pixel tray piece twice in ' + engine, options, async t => {
  const p = await gamePage(t, await browser(t), 'piece-by-pixel/#gull-harbor@hard');
  const slot = p.locator('.slot').first();
  await slot.waitFor();
  await p.waitForTimeout(800);
  const turn = () => slot.evaluate(el => Number(el.dataset.turn));
  const before = await turn();
  const box = await slot.boundingBox();
  await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await p.waitForTimeout(300);
  assert.equal(await turn(), (before + 2) % 4);
  assert.equal(quickPairs(await p.evaluate(() => ends)), 1);
});

test('a quick repeat just outside a Tallywell well still reaches it in ' + engine, options, async t => {
  const p = await gamePage(t, await browser(t), 'tallywell/');
  const well = p.locator('.well').nth(6);
  await well.waitFor();
  const box = await well.boundingBox();
  // One pixel past the edge: the browser moves both taps onto the well.
  const [x, y] = [Math.round(box.x + box.width) + 1, Math.round(box.y + box.height / 2)];
  await p.touchscreen.tap(x, y);
  assert.equal(await well.getAttribute('aria-pressed'), 'true');
  await p.touchscreen.tap(x, y);
  await p.waitForTimeout(300);
  assert.equal(await well.getAttribute('aria-pressed'), 'false');
  assert.equal(quickPairs(await p.evaluate(() => ends)), 1);
});
