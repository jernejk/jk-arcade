// ARCADE_MODULES points to node_modules containing Playwright. Optionally set
// ARCADE_BROWSER=chromium or ARCADE_EVIDENCE to a screenshot directory.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import test from 'node:test';

const modules = process.env.ARCADE_MODULES;
const engine = process.env.ARCADE_BROWSER || 'webkit';
const evidence = process.env.ARCADE_EVIDENCE;
const base = 'http://127.0.0.1/jk-arcade/';
const sizes = [[382,580], [382,618], [951,585], [951,620], [669,867], [669,902], [867,669], [382,678],
  [951,585,16,28,20], [382,580,36,0,24]];

test('touch across a live fold in ' + engine, { skip: !modules && 'Set ARCADE_MODULES to run Playwright' }, async t => {
  const pw = createRequire(import.meta.url)(resolve(modules, 'playwright'));
  const browser = await pw[engine].launch();
  t.after(() => browser.close());
  t.diagnostic(engine + ' ' + browser.version());

  async function screen(t, path) {
    const page = await browser.newPage({
      viewport: { width: 382, height: 580 }, isMobile: true, hasTouch: true,
      userAgent: pw.devices['iPhone 15'].userAgent, reducedMotion: 'reduce', serviceWorkers: 'block',
    });
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
    // No server or outside requests. Playwright reports zero hardware insets,
    // so expose the CSS environment values to the two extra stress cases.
    await page.route('**/*', async route => {
      const url = route.request().url();
      if (!url.startsWith(base)) return route.abort();
      let file = url.slice(base.length).split(/[?#]/)[0];
      if (!file || file.endsWith('/')) file += 'index.html';
      const path = resolve(import.meta.dirname, '..', file);
      if (!file.endsWith('.css')) return route.fulfill({ path });
      const css = await readFile(path, 'utf8');
      await route.fulfill({ contentType: 'text/css', body: css.replace(
        /env\(safe-area-inset-(\w+)[^)]*\)/g, 'var(--test-$1, 0px)') });
    });
    await page.clock.setFixedTime(new Date('2026-12-12T02:00:00Z'));
    await page.goto(base + path);
    await page.evaluate(() => document.fonts.ready);
    return page;
  }

  async function fold(page, name, selectors, check = () => {}) {
    await page.evaluate(() => { window.foldStart = document; });
    for (const [width, height, top = 0, side = 0, bottom = 0] of sizes) {
      const label = name + '-' + width + 'x' + height + (top ? '-insets' : '');
      await page.evaluate(({ top, side, bottom }) => {
        for (const [key, n] of Object.entries({ top, bottom, left: side, right: side })) {
          document.documentElement.style.setProperty('--test-' + key, n + 'px');
        }
      }, { top, side, bottom });
      await page.setViewportSize({ width, height });
      // Wait for the viewport change and the game's ResizeObserver to paint.
      await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height]);
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      // WebKit can resize its visual viewport before it updates container units, and can paint a
      // frame or two of half-updated layout: Sky Mail's grid at its old size, or Piece by Pixel's
      // side tray already in place while the header that makes room for it is not, so the tray
      // covers the frame button. Wait until every target sits in the safe content box, uncovered,
      // and holds the same box for four frames, even when no screenshot flushes layout.
      await page.evaluate(() => { window.foldSettle = null; });
      let settled = true;
      await page.waitForFunction(({selectors, top, side, bottom}) => {
        const els = selectors.map(s => document.querySelector(s));
        const rects = els.map(el => el?.getBoundingClientRect());
        const ready = rects.every((r, i) => r && r.left >= side-1 && r.top >= top-1 && r.right <= innerWidth-side+1
          && r.bottom <= innerHeight-bottom+1 && r.width >= 43.9 && r.height >= 43.9
          && els[i].contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2)));
        const key = ready && rects.map(r => [r.x, r.y, r.width, r.height].map(Math.round).join()).join('|');
        const last = window.foldSettle;
        window.foldSettle = { key, frames: key && last?.key === key ? last.frames + 1 : 1 };
        return Boolean(key) && window.foldSettle.frames >= 4;
      }, {selectors, top, side, bottom}, {timeout: 3000, polling: 'raf'}).catch(e => {
        if (e.name !== 'TimeoutError') throw e;
        settled = false; // Reported after the assertions below, which name the exact failed bounds.
      });
      if (evidence) await page.screenshot({ path: resolve(evidence, label + '.png') });
      const bounds = await page.evaluate(selectors => {
        if (window.foldStart !== document) throw Error('Page reloaded');
        return Object.fromEntries(selectors.map(selector => {
          const el = document.querySelector(selector);
          if (!el) return [selector, { missing: true }];
          const { x, y, width, height } = el.getBoundingClientRect();
          const top = document.elementFromPoint(x + width/2, y + height/2);
          const hit = el.contains(top);
          // Name whatever covers the target, so a failure says what was in the way.
          const over = hit || !top ? undefined : top.tagName.toLowerCase() + (top.id ? '#' + top.id : '') +
            [...top.classList].map(c => '.' + c).join('');
          return [selector, { x, y, width, height, hit, over }];
        }));
      }, selectors);
      for (const [selector, b] of Object.entries(bounds)) {
        assert.ok(!b.missing, label + ' ' + selector + ' is missing');
        assert.ok(b.x >= side-1 && b.y >= top-1 && b.x+b.width <= width-side+1 && b.y+b.height <= height-bottom+1
          && b.width >= 43.9 && b.height >= 43.9 && b.hit, label + ' ' + selector + ' ' + JSON.stringify(b));
      }
      // In bounds but still moving after 3 s: the measurement above may be of a passing frame.
      assert.ok(settled, label + ' targets never held still for four frames ' +
        JSON.stringify(await page.evaluate(() => window.foldSettle)));
      await check(bounds, width, label);
    }
  }

  await t.test('launcher keeps the chosen Play link reachable', async t => {
    const p = await screen(t, '#clinkwell');
    await p.waitForSelector('#clinkwell .play:focus');
    await fold(p, 'launcher', ['#clinkwell .play']);
    await p.tap('#clinkwell .play');
    await p.waitForSelector('#pick-mint');
  });

  await t.test('Mint Trials, Classic and Continuous keep the active run', async t => {
    const p = await screen(t, 'clinkwell/');
    await p.tap('#pick-mint');
    await p.tap('[data-table="2"]');
    await p.tap('#table');
    await p.tap('#drop');
    await p.tap('#right');
    await p.waitForSelector('#drop:enabled');
    await fold(p, 'mint', ['#table', '#left', '#drop', '#right', '#rules', '#leave'], async (b, w, label) => {
      assert.ok(b['#table'].width >= (w > 700 ? 360 : 230), label);
      assert.equal(await p.textContent('#drop'), 'Drop 2 / 6');
      const aim = b['#left'];
      await p.touchscreen.tap(aim.x + aim.width/2, aim.y + aim.height/2);
    });
    await p.tap('#leave');
    await p.tap('#panel button:nth-of-type(2)');
    await p.tap('#back-gate');
    for (const mode of ['classic', 'continuous']) {
      await p.tap('#pick-' + mode);
      await p.evaluate(() => { window.sessionBefore = __clinkwell.session; __clinkwell.grant(5000); });
      await p.tap('#buy-pad');
      await fold(p, mode, ['#pit', '#buy-pad', '#buy-coin', '#buy-merge', '#wrench'], async (b, w, label) => {
        assert.ok(b['#pit'].width >= (w > 700 ? 360 : 230), label);
        assert.ok(await p.evaluate(() => __clinkwell.session === window.sessionBefore && __clinkwell.state.padsBought > 0));
      });
      await p.tap('#wrench');
      await p.tap('#switch-mode');
    }
  });

  await t.test('Sky Mail keeps a route and accepts the next tap', async t => {
    const p = await screen(t, 'piece-by-pixel/#mail@13');
    await p.tap('#mail-close');
    await p.tap('#mail-hint');
    await p.tap('.mail-cell.suggest');
    const targets = ['#mail-grid', '#mail-back', '#mail-help', '#mail-hint', '#mail-reset', '#mail-undo'];
    await fold(p, 'mail', targets, async (b, w, label) => {
      assert.ok(b['#mail-grid'].width >= (w > 700 ? 380 : 270), label + ' grid ' + JSON.stringify(b['#mail-grid']));
      assert.equal(await p.textContent('#mail-count'), '2 / 36');
      assert.equal(await p.evaluate(() => document.querySelector('#mail').scrollTop), 0);
    });
    await p.tap('#mail-hint');
    await p.tap('.mail-cell.suggest');
    assert.equal(await p.textContent('#mail-count'), '3 / 36');
    await p.tap('#mail-undo');
    assert.equal(await p.textContent('#mail-count'), '2 / 36');
  });

  await t.test('a selected piece stays playable and the framed postcard stays framed', async t => {
    const p = await screen(t, 'piece-by-pixel/');
    await p.tap('.postcard');
    // The card rises in from 40 px lower; reduced motion makes that instant, but only from the next frame.
    await p.waitForFunction(() => {
      const card = document.querySelector('#tiers:not([hidden]) .sheet-card');
      return card && card.getAnimations().every(a => a.playState === 'finished');
    });
    const close = await p.locator('#tiers-close').boundingBox();
    assert.ok(close.y + close.height <= 580);
    await p.tap('.tier-row.tier-normal');
    await p.waitForFunction(() => __pbp.play.debug().cam.z > 1);
    await p.tap('.slot');
    await p.tap('#frame-btn');
    await fold(p, 'postcard', ['.chosen', '#frame-btn', '#hint-btn', '#back-btn'], async () => {
      const ratio = await p.evaluate(() => {
        const { cam, view, scene } = __pbp.play.debug();
        return cam.z / Math.min(view.w/scene.width, view.h/scene.height);
      });
      assert.ok(Math.abs(ratio - 1) < 0.001, 'zoom ' + ratio);
    });
    await p.tap('#frame-btn');
    const point = await p.locator('.chosen').evaluate(el => {
      const piece = el.piece;
      return __pbp.play.debug().toScreen(piece.x + piece.w/2, piece.y + piece.h/2);
    });
    await p.touchscreen.tap(...point);
    await p.waitForFunction(() => Object.values(__pbp.play.debug().save.placed).flat().length === 1);
  });

  await t.test('Tideline retains a cast and can undo it', async t => {
    const p = await screen(t, 'tideline/');
    await p.tap('[data-index="20"]');
    await p.waitForFunction(() => document.querySelector('#remaining').textContent === '11');
    const score = await p.textContent('#score');
    await fold(p, 'tideline', ['#board', '#map', '#help', '#prefs', '#undo', '#book'], async (b, w, label) => {
      assert.ok(b['#board'].width >= (w > 700 ? 380 : 295), label);
      assert.equal(await p.textContent('#remaining'), '11');
      assert.equal(await p.textContent('#score'), score);
    });
    await p.tap('#undo');
    assert.equal(await p.textContent('#remaining'), '12');
  });
});
