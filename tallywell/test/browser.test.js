// Set ARCADE_MODULES to a node_modules directory containing Playwright.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, resolve } from 'node:path';
import test from 'node:test';
import { LEVELS } from '../src/levels.js';
import { dailyTray, journeyTray, JOURNEY_LENGTH } from '../src/creek.js';
import { CLASSIC_KEY, CREEK_KEY } from '../src/progress.js';
import { solve } from '../tools/solve.js';
import { solutions } from '../tools/original-solutions.js';

const modules = process.env.ARCADE_MODULES;
const sizes = [
  { width: 382, height: 580 }, { width: 951, height: 585 }, { width: 669, height: 867 },
];
const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json',
};

async function fixture(t, engine) {
  const browser = await createRequire(import.meta.url)(resolve(modules, 'playwright'))[engine].launch();
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const relative = path.slice('/jk-arcade/tallywell/'.length) || 'index.html';
    try {
      assert.match(path, /^\/jk-arcade\/tallywell\//);
      assert.match(relative, /^(?:(?:src|assets)\/)?[\w-]+\.\w+$/);
      const bytes = await readFile(new URL('../' + relative, import.meta.url));
      res.writeHead(200, { 'Content-Type': types[extname(relative)] });
      res.end(bytes);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await browser.close();
    server.closeAllConnections();
    server.close();
  });
  const url = 'http://127.0.0.1:' + server.address().port + '/jk-arcade/tallywell/';
  const page = await browser.newPage({
    viewport: sizes[0], hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  });
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (!request.url().startsWith(url)) errors.push('unexpected request ' + request.url());
  });
  await page.goto(url);
  await page.waitForFunction(() => navigator.serviceWorker.controller?.scriptURL.endsWith('/tallywell/sw.js'));
  return { page, errors };
}

const readSave = (page, key = CREEK_KEY) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
const state = page => page.evaluate(() => [...document.querySelectorAll('.well')]
  .map(e => [e.dataset.visual, e.ariaPressed, e.dataset.effect]));
const well = i => '.well:nth-child(' + (i + 1) + ')';

async function fit(page, context) {
  const info = await page.evaluate(() => {
    const targets = [...document.querySelectorAll('.actions:not([hidden]) button:not([hidden]),.well,#daily,#sound,#levels,#help,#preview')];
    return {
      overflow: document.documentElement.scrollWidth > innerWidth,
      belowFold: targets.filter(e => e.getBoundingClientRect().bottom > innerHeight).map(e => e.id),
      small: targets.filter(e => {
        const box = e.getBoundingClientRect();
        return box.width < 43.9 || box.height < 43.9;
      }).map(e => e.id || e.className),
      note: Math.ceil(document.querySelector('.field-note p').getBoundingClientRect().bottom - innerHeight),
    };
  });
  assert.ok(!info.overflow && !info.belowFold.length && !info.small.length && info.note <= 0,
    context + ' ' + JSON.stringify(info));
}

async function press(page, selector, method) {
  const box = await page.locator(selector).boundingBox();
  assert.ok(box, selector + ' hidden');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  if (method === 'touch') await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

async function select(page, i, method) {
  if (method !== 'key') return press(page, well(i), method);
  const distance = await page.evaluate(i => {
    const open = [...document.querySelectorAll('.well')].filter(w => w.dataset.state !== 'sealed');
    const current = open.findIndex(w => w.tabIndex === 0);
    const target = open.indexOf(document.querySelectorAll('.well')[i]);
    if (target < 0 || current < 0) throw new Error('Unreachable well');
    return target - current;
  }, i);
  if (distance === 0 && !await page.locator(well(i)).evaluate(b => b === document.activeElement)) {
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
  }
  for (let n = 0; n < Math.abs(distance); n++) await page.keyboard.press(distance > 0 ? 'ArrowRight' : 'ArrowLeft');
  await page.keyboard.press('Enter');
}

async function clear(page, level, path, ordinal) {
  const method = ['touch', 'mouse', 'key'][ordinal % 3];
  await page.setViewportSize(sizes[ordinal % 3]);
  assert.equal(await page.textContent('#level-name'), level.name);
  await fit(page, level.name);
  let resized = false;
  for (const step of path) {
    if (step === 'P') {
      if (method === 'key') await page.keyboard.press('p');
      else await press(page, '#pour', method);
    } else {
      await select(page, step[0], method);
      if (!resized && ordinal % 4 === 0) {
        const lifted = await state(page);
        assert.equal(lifted[step[0]][1], 'true', level.name);
        await page.setViewportSize(sizes[(ordinal + 1) % 3]);
        assert.deepEqual(await state(page), lifted);
        await fit(page, level.name + ' during lift');
        resized = true;
      }
      await select(page, step[1], method);
    }
  }
  assert.ok(await page.locator('#next').isVisible(), `${level.name} via ${method}: ${await page.textContent('#notice')}`);
  if (level.goal) assert.ok(await page.locator('#catch.grown').isVisible(), level.name);
  await fit(page, level.name + ' clear');
}

for (const engine of ['chromium', 'webkit']) {
  test(engine + ' • old saves, live resize, offline undo, all trays and daily', {
    skip: modules ? false : 'Set ARCADE_MODULES to run Playwright',
  }, async t => {
    const { page, errors } = await fixture(t, engine);
    await page.evaluate(([a, b]) => {
      localStorage.removeItem(b);
      localStorage.setItem(a, JSON.stringify({ cleared: 8, lastLevel: 7, muted: true }));
    }, [CLASSIC_KEY, CREEK_KEY]);
    await page.reload();
    assert.equal(await page.textContent('#level-name'), 'Paperbark pool');
    assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'true');
    await page.keyboard.press('p');
    assert.match(await page.textContent('#notice'), /No moves/);
    await page.keyboard.press('Control+z');
    assert.ok(await page.locator('#undo').isDisabled());
    await page.keyboard.press('m');
    await page.locator('#levels').click();
    await page.locator('[aria-label^="Bell pool"]').click();
    await page.tap(well(13));
    await page.setViewportSize(sizes[1]);
    await page.tap(well(7));
    const ready = await state(page);
    assert.equal(ready[7][2], 'bloom');
    await page.keyboard.press('p');
    const after = await state(page);
    await page.setViewportSize(sizes[2]);
    await page.click('#daily');
    await page.click('#daily');
    assert.deepEqual(await state(page), after);
    await page.context().setOffline(true);
    await page.reload();
    assert.deepEqual(await state(page), after);
    await page.keyboard.press('z');
    assert.deepEqual(await state(page), ready);
    await page.keyboard.press('r');
    assert.ok(await page.locator('#undo').isDisabled());
    assert.deepEqual(await readSave(page, CLASSIC_KEY), { cleared: 8, lastLevel: 7, muted: false });

    await page.evaluate(() => localStorage.clear());
    await page.reload();
    for (let i = 0; i < LEVELS.length; i++) {
      const path = solutions[i].split(' ').map(s => s === 'P' ? s : s.split('-').map(n => Number(n) - 1));
      await clear(page, LEVELS[i], path, i);
      await page.click('#next');
    }
    assert.equal((await readSave(page, CLASSIC_KEY)).cleared, 10);
    for (let i = 0; i < JOURNEY_LENGTH; i++) {
      const level = journeyTray(i);
      await clear(page, level, solve(level), i);
      if (i < JOURNEY_LENGTH - 1) await page.click('#next');
    }
    assert.equal((await readSave(page)).flowers.length, JOURNEY_LENGTH);
    await page.click('#daily');
    const daily = dailyTray((await readSave(page)).daily.day);
    await clear(page, daily, solve(daily), 0);
    assert.ok((await readSave(page)).daily.bloom);
    await page.reload();
    assert.ok(await page.locator('#next').isVisible());
    await page.click('#next');
    assert.ok(await page.locator('#campaign').isVisible());
    assert.deepEqual(errors, []);
  });
}
