// Run with ARCADE_MODULES pointing to the node_modules directory containing Playwright.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {TARGETS, serveInsets, setPose} from '../../test/devices.mjs';
import {site} from '../../test/play-site.mjs';
import {Mill} from '../mill.mjs';
import {GADGETS, STAMPS, compact, goalFor, ingotsFor, workPrice} from '../economy.mjs';

const directory = process.env.ARCADE_MODULES, live = process.env.ARCADE_SITE;
const options = {skip: !directory && 'Set ARCADE_MODULES for browser tests', timeout: 150000};
const engines = process.env.ARCADE_BROWSER ? [process.env.ARCADE_BROWSER] : ['chromium', 'webkit'];
const phone = {viewport: {width: 382, height: 580}, hasTouch: true, isMobile: true, reducedMotion: 'reduce'};
const key = 'jk.coinworks.v2', firstEdition = 'jk.coinworks.v1', start = Date.UTC(2026, 11, 22);

async function session(t, engine, params = {}, source) {
  const stops = [];
  const base = await site({after(fn) { stops.push(fn); }}, source);
  const disconnect = () => { while (stops.length) stops.pop()(); };
  t.after(disconnect);
  const pw = createRequire(import.meta.url)(resolve(directory, 'playwright'));
  const browser = await pw[engine].launch();
  const context = await browser.newContext({...phone, ...params});
  const p = await context.newPage(), errors = [];
  p.setDefaultTimeout(live ? 60000 : 12000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('request', r => { if (!r.url().startsWith(base) && /^https?:/.test(r.url())) errors.push(r.url()); });
  t.after(async () => { await browser.close(); assert.deepEqual(errors, []); });
  return {base, context, p, disconnect};
}
const read = (p, name = key) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), name);
const ready = (p, src) => p.waitForFunction(url => navigator.serviceWorker.controller?.scriptURL === url, src + 'sw.js');
const factory = (run = {}, ever = {}, time = start) => new Mill({version: 2, ever: {started: true, muted: true, tips: 2047, ...ever},
  run: {seed: 91, time: 60, hopper: 8, ...run}}).snapshot(time);

// Open the game on a saved factory with the clock in our hands.
async function visit(p, base, save, name = key) {
  if (save) await p.addInitScript(([k, data]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(data)); }, [name, save]);
  await p.clock.install({time: start});
  await p.clock.pauseAt(start + 1000);
  await p.goto(base + 'coinworks/');
  await p.waitForSelector('#bottom');
  await p.evaluate(() => document.fonts.ready);
}
// Hold the press for a while. A full eight-coin hopper takes .7 seconds and its bell lasts .34.
async function hold(p, ms, target = '#drop') {
  await p.locator(target).hover();
  await p.mouse.down();
  await p.clock.runFor(ms);
  const label = await p.textContent('#drop-text');
  await p.mouse.up();
  await p.clock.runFor(50);
  return label;
}
const button = (p, name) => p.locator('#panel').getByRole('button', {name});
const levels = async p => (await read(p)).run.levels;

async function machineVisible(p) {
  // Actual pixels catch missing cached sprites even when the counters work.
  const colors = await p.evaluate(() => {
    const c = document.getElementById('mill');
    const a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let gold = 0, steel = 0;
    for (let i = 0; i < a.length; i += 4) {
      const [r, g, b] = [a[i], a[i + 1], a[i + 2]];
      if (i < a.length * .16 && r > 208 && g > 110 && b < 96) gold++;
      if (i > a.length * .92 && r > 135 && g > 145 && b > 165) steel++;
    }
    return {gold, steel};
  });
  assert.ok(colors.gold > 60 && colors.steel > 170, JSON.stringify(colors));
}

for (const engine of engines) {
  test(engine + ' · Arcade listing, a perfect strike, upgrades, real offline relaunch and reset', options, async t => {
    const {p, base, context, disconnect} = await session(t, engine);
    await p.clock.install({time: start});
    await p.goto(base + '#coinworks');
    await ready(p, base);
    await p.waitForSelector('#coinworks .play');
    await p.tap('#coinworks .about');
    assert.equal(await p.textContent('#info-title'), 'Coinworks');
    await p.waitForFunction(() => document.querySelector('.preview').naturalWidth > 500);
    await p.tap('#play-info');
    await p.waitForURL(base + 'coinworks/');
    await ready(p, base + 'coinworks/');
    await p.waitForSelector('#auto');
    await p.clock.pauseAt(start + 600000);
    await machineVisible(p);
    await p.tap('#auto');
    assert.match(await p.textContent('#notice'), /20 more gold/);

    assert.equal(await p.locator('#cells .on').count(), 8);
    assert.equal(await hold(p, 850), 'Let go!');
    assert.equal(await p.locator('#lamps .on').count(), 1);
    await p.clock.runFor(4000);
    // The canvas works like the button. Letting go early is only a strike.
    await p.locator('#mill').hover({position: {x: 145, y: 19}});
    await p.mouse.down();
    await p.clock.runFor(300);
    await p.mouse.up();
    await p.clock.runFor(5000);
    assert.equal(await p.locator('#lamps .on').count(), 1);
    await p.tap('#auto');
    assert.match(await p.textContent('#auto'), /0\.5→ 0\.8\/s/);
    assert.equal((await levels(p))[0], 1);

    await p.tap('#pause');
    const gold = await p.textContent('#gold');
    await p.clock.runFor(6000);
    assert.equal(await p.textContent('#gold'), gold);
    await button(p, 'Sound · On').tap();
    assert.equal((await read(p)).ever.muted, true);
    await button(p, 'Resume').tap();
    await p.clock.runFor(9000);
    assert.notEqual(await p.textContent('#gold'), gold);

    // Closing the source server tests offline navigation in WebKit as well.
    // Its simulated offline switch can also cut off service-worker responses.
    if (!live) disconnect();
    else if (engine === 'chromium') await context.setOffline(true);
    if (!live || engine === 'chromium') assert.ok(await p.evaluate(() => fetch('../not-cached').then(() => false, () => true)));
    const r = await p.goto(base + 'coinworks/?reopen');
    assert.ok(r.fromServiceWorker());
    await p.waitForSelector('#top');
    await p.clock.runFor(500);
    assert.equal((await levels(p))[0], 1);
    assert.equal(await p.locator('#lamps .on').count(), 1);
    await p.evaluate(async () => { const i = new Image(); i.src = './art/icons.webp'; await i.decode(); });
    await machineVisible(p);
    await p.tap('#pause');
    await button(p, 'How to play').tap();
    assert.match(await p.textContent('#panel'), /perfect strike/);
    await button(p, 'Back').tap();
    await button(p, 'Start over').tap();
    await button(p, 'Keep playing').tap();
    assert.equal((await levels(p))[0], 1);
    await p.tap('#pause');
    await button(p, 'Start over').tap();
    await button(p, 'Clear everything').tap();
    await p.clock.runFor(100);
    const cleared = await read(p);
    assert.deepEqual(cleared.run.levels, [0, 0, 0, 0, 0, 0]);
    assert.equal(cleared.ever.muted, true);
    if (!live || engine === 'chromium') {
      await p.tap('#pause');
      await p.getByText('Back to JK’s Arcade').tap();
      await p.waitForSelector('#coinworks .play');
      await p.waitForFunction(() => document.querySelector('#coinworks img').naturalWidth === 960);
    }
  });

  test(engine + ' · draft a gadget, crack a vault, melt down and start the next run stronger', options, async t => {
    const {p, base} = await session(t, engine, {serviceWorkers: 'block'});
    await visit(p, base, factory({stage: 5, progress: goalFor(5) * .93, gold: 5000, capsules: 1, levels: [2, 12, 6, 4, 4, 4]}, {tips: 0, best: 4}));
    assert.match(await p.getAttribute('#stage', 'aria-label'), /Penny Vault/);
    await p.tap('#capsule');
    assert.equal(await p.locator('.card').count(), 3);
    const pick = p.locator('.card').first(), id = await pick.getAttribute('data-id');
    await pick.tap();
    assert.equal(await p.locator('#menu').isVisible(), false);
    assert.match(await p.getAttribute('#gadgets', 'aria-label'), new RegExp(GADGETS[id].name + ' level 1'));
    await p.tap('#gadgets');
    assert.match(await p.textContent('#panel'), new RegExp(GADGETS[id].name));
    await button(p, 'Back to the factory').tap();
    await p.tap('#foundry');
    assert.match(await p.textContent('#panel'), /Open a vault to earn ingots/);
    assert.equal(await button(p, /Melt down/).count(), 0);
    await p.tap('#close-menu');

    // One loaded coin is enough to finish the meter. The first opening pays double.
    await hold(p, 850);
    await p.clock.runFor(9000);
    const haul = 2 * ingotsFor(1);
    assert.equal(await p.textContent('#stage-no'), 'Stage 6');
    assert.equal(await p.textContent('#ingots'), '+' + haul);
    await p.tap('#foundry');
    await button(p, /Melt down/).tap();
    assert.equal(await p.locator('.keep [aria-pressed=true]').getAttribute('data-id'), id);
    await button(p, 'Keep running').tap();
    assert.equal((await read(p)).ever.melts, 0);
    await p.tap('#foundry');
    await button(p, /Melt down/).tap();
    await button(p, /Melt down/).tap();
    await p.clock.runFor(2500);
    assert.equal(await p.textContent('#heading'), 'Before run 2');
    assert.equal(await p.textContent('.bank .ingots'), String(haul));
    // The run waits for its shopping, even through a reload.
    await p.reload();
    await p.waitForSelector('#menu[open]');
    assert.equal(await p.textContent('#heading'), 'Before run 2');
    await p.locator('.node[data-id=mechanic]').tap();
    await button(p, /Build for/).tap();
    assert.match(await p.getAttribute('.node[data-id=mechanic]', 'aria-label'), /level 1/);
    await button(p, /Star stamp/).tap();
    assert.equal(await p.getByRole('button', {name: 'Anchor, clear Stage 10'}).getAttribute('aria-disabled'), 'true');
    await p.getByRole('button', {name: 'Sun stamp'}).tap();
    await button(p, 'Back to the workshop').tap();
    await button(p, 'Start run 2').tap();
    await p.clock.runFor(300);
    const {run, ever} = await read(p);
    assert.equal(ever.melts, 1);
    assert.equal(ever.ingots, haul - workPrice('mechanic', 0));
    assert.equal(ever.work.mechanic, 1);
    assert.equal(run.stage, 1);
    assert.equal(STAMPS[run.stamp].name, 'Sun');
    assert.deepEqual(run.gadgets, [{id, level: 1}]);
    assert.equal(await p.getAttribute('#mechanic', 'aria-pressed'), 'true');
    await p.tap('#mechanic');
    assert.equal((await read(p)).ever.autoBuy, false);
    // It keeps running now, so the next visit goes straight to the machine.
    await hold(p, 850);
    await p.reload();
    await p.waitForSelector('#mechanic');
    assert.equal(await p.locator('#menu').isVisible(), false);
  });

  test(engine + ' · holding a price keeps buying, and a stuck vault points to the furnace', options, async t => {
    const {p, base} = await session(t, engine, {serviceWorkers: 'block'});
    await visit(p, base, factory({stage: 20, gold: 2e6, vaults: 3, ingots: 20, stageTime: 74, levels: [6, 0, 0, 2, 2, 2]}, {best: 19, vault: 3}));
    await p.tap('#value');
    assert.equal((await levels(p))[1], 1);
    await p.locator('#value').hover();
    await p.mouse.down();
    await p.clock.runFor(1500);
    await p.mouse.up();
    const bought = (await levels(p))[1];
    assert.ok(bought > 6 && bought < 30, String(bought));
    await p.clock.runFor(1000);
    assert.equal((await levels(p))[1], bought);
    await p.locator('#bottom').tap();
    assert.equal((await levels(p))[5], 3);
    await p.clock.runFor(1200);
    assert.match(await p.textContent('#notice'), /too strong for now/);
    await p.tap('#foundry');
    assert.equal(await p.textContent('#heading'), 'Melt it all down?');
    await button(p, 'Keep running').tap();
    // A finger that slides off the press still drops its coins.
    await p.locator('#drop').hover();
    await p.mouse.down();
    await p.clock.runFor(500);
    await p.mouse.move(5, 5);
    await p.mouse.up();
    await p.clock.runFor(100);
    assert.equal(await p.textContent('#drop-text'), 'Hold to load');
    assert.ok((await read(p)).coins.length > 0 || (await read(p)).waiting.length > 0);
  });

  test(engine + ' · returning after a day pays one night shift once and leaves the stage alone', options, async t => {
    const {p, base} = await session(t, engine, {serviceWorkers: 'block'});
    const save = factory({stage: 6, progress: 157, gold: 15, levels: [4, 3, 0, 2, 2, 2]}, {best: 5, vault: 1, work: {mechanic: 1}}, start - 86400000);
    const gold = compact(new Mill(save).away(86400));
    await visit(p, base, save);
    assert.equal(await p.textContent('#heading'), 'While you were away');
    assert.equal(await p.textContent('.haul b'), '+' + gold);
    assert.match(await p.textContent('#panel'), /2 hours/);
    const before = (await read(p)).run;
    assert.equal(before.stage, 6);
    assert.equal(before.progress, 157);
    assert.deepEqual(before.levels, [4, 3, 0, 2, 2, 2]);
    await p.reload();
    await p.waitForSelector('#bottom');
    assert.equal(await p.locator('#menu').isVisible(), false);
    assert.equal((await read(p)).run.gold, before.gold);
  });

  test(engine + ' · a first edition factory turns into ingots', options, async t => {
    const {p, base} = await session(t, engine, {serviceWorkers: 'block'});
    const old = {version: 1, time: start - 1000, state: {started: true, stage: 9, gold: 5000, muted: true, stamp: 4, levels: [9, 9, 3, 8, 8, 8]}, coins: []};
    await visit(p, base, old, firstEdition);
    assert.equal(await p.textContent('#heading'), 'Coinworks, rebuilt');
    assert.equal(await p.textContent('.haul .ingots'), '+11');
    await button(p, 'Open the workshop').tap();
    await p.locator('.node[data-id=twin]').tap();
    await button(p, /Build for/).tap();
    assert.equal((await read(p)).ever.work.twin, 1);
    assert.deepEqual(await read(p, firstEdition), old);
    await p.reload();
    await p.waitForSelector('#bottom');
    assert.equal(await p.locator('#menu').isVisible(), false);
    assert.equal((await read(p)).ever.ingots, 11 - workPrice('twin', 0));
  });

  test(engine + ' · an installed first edition gives way to the new game', {...options, skip: options.skip || live && 'Needs the first edition from Git'}, async t => {
    const root = resolve(import.meta.dirname, '../..');
    let source = file => execFileSync('git', ['show', '1ee97e4:' + file], {cwd: root, maxBuffer: 1 << 25, stdio: 'pipe'});
    const {p, base} = await session(t, engine, {}, file => source(file));
    await p.goto(base + 'coinworks/');
    await ready(p, base + 'coinworks/');
    await p.tap('#drop');
    assert.equal(await p.locator('#multi').count(), 1);
    // Publish the new game. The old page still opens from its cache, then replaces itself.
    source = file => readFile(resolve(root, file));
    await p.reload();
    await p.waitForSelector('#hopper');
    await p.waitForFunction(() => document.getElementById('heading').textContent === 'Coinworks, rebuilt');
    assert.equal(await p.textContent('.haul .ingots'), '+3');
    assert.ok(await read(p, firstEdition));
    assert.deepEqual(await p.evaluate(async () => (await caches.keys()).filter(name => name.includes('coinworks')).map(name => name.split(':').at(-1))), ['4']);
  });

  test(engine + ' · controls and dialogs stay in reach on an iPhone Duo, an iPhone 18 Pro and other screens', options, async t => {
    const {p, base} = await session(t, engine, {serviceWorkers: 'block'});
    await serveInsets(p, base);
    const gadgets = [['boxing', 3], ['stars', 2], ['blade', 2], ['encore', 4], ['wind', 1]].map(([id, level]) => ({id, level}));
    // Late in a career, where prices and goals take the most room.
    await visit(p, base, factory({stage: 47, gold: 6.4e16, levels: [45, 74, 43, 73, 72, 71], gadgets, fitted: ['fan', 'punch', 'punch'], capsules: 2, vaults: 9, ingots: 1880},
      {best: 47, vault: 9, melts: 22, ingots: 3100, work: {twin: 1, alloy: 3, hopper: 2, mechanic: 1, bracket: 1}}));
    await p.clock.runFor(500);
    await p.evaluate(() => { window.sameGame = document; });
    const others = [[382, 678], [867, 669], [320, 480], [844, 390], [1280, 800], [390, 844], [412, 915]]
      .map(([width, height]) => ({name: 'other', width, height, inset: {top: 0, right: 0, bottom: 0, left: 0}}));
    for (const pose of [...TARGETS, ...others]) {
      const {name, width, height, inset} = pose, label = name + ' ' + width + '×' + height;
      await setPose(p, pose);
      await p.clock.runFor(100);
      const measure = () => p.evaluate(({top, right, bottom, left, fold}) => {
        if (document !== window.sameGame) return ['document replaced'];
        const issues = [];
        for (const el of document.querySelectorAll('#game button:not([hidden])')) {
          const r = el.getBoundingClientRect();
          if (r.top < top - .5 || r.bottom > innerHeight - bottom + .5 || r.left < left - .5 || r.right > innerWidth - right + .5 ||
            r.width < 43.9 || r.height < 43.9 || !el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) issues.push([el.id, r.toJSON()]);
          // Nothing to tap lies across the fold of an open iPhone Duo.
          if (fold && r.left < innerWidth / 2 + 23 && r.right > innerWidth / 2 - 23) issues.push([el.id, 'on the fold', r.toJSON()]);
        }
        const range = document.createRange();
        for (const el of document.querySelectorAll('.cost b, .face b, #progress-count, #ingots')) {
          range.selectNodeContents(el);
          const text = range.getBoundingClientRect(), box = el.closest('.cost, .face, .progress, #foundry').getBoundingClientRect();
          if (text.left < box.left || text.right > box.right) issues.push([el.textContent, 'spills', text.left - box.left, box.right - text.right]);
        }
        return issues;
      }, {...inset, fold: ['duo-open', 'duo-app-open', 'duo-app-open-short'].includes(name)});
      // The page lays itself out again on the browser's own next frame.
      let issues = await measure();
      for (let i = 0; i < 40 && issues.length; i++) { await p.waitForTimeout(50); issues = await measure(); }
      assert.deepEqual(issues, [], label + ': ' + JSON.stringify(issues));
      await machineVisible(p);
      for (const opener of ['#foundry', '#capsule', '#stage', '#pause']) {
        await p.tap(opener);
        const page = await p.evaluate(({top, right, bottom, left, target}) => {
          const menu = document.getElementById('menu'), r = menu.getBoundingClientRect(), close = document.getElementById('close-menu').getBoundingClientRect();
          const small = [...menu.querySelectorAll('button, a')].filter(b => { const s = b.getBoundingClientRect(); return s.width < 43.9 || s.height < 43.9 || s.left < r.left || s.right > r.right; });
          // The workshop describes a boost in a card that sticks to the edge. It leaves every price in view.
          const card = target && menu.querySelector('.detail')?.getBoundingClientRect();
          const covered = card ? [...menu.querySelectorAll('.node')].filter(b => { const s = b.getBoundingClientRect(); return s.right > card.left && s.left < card.right && s.bottom > card.top && s.top < card.bottom; }) : [];
          return {inside: r.top >= top && r.bottom <= innerHeight - bottom && r.left >= left && r.right <= innerWidth - right, sideways: menu.scrollWidth - menu.clientWidth,
            close: document.elementFromPoint(close.x + close.width / 2, close.y + close.height / 2)?.closest('#close-menu') !== null, small: small.map(b => b.textContent), covered: covered.map(b => b.dataset.id)};
        }, {...inset, target: name !== 'other'});
        assert.deepEqual(page, {inside: true, sideways: 0, close: true, small: [], covered: []}, opener + ' at ' + label);
        await p.tap('#close-menu');
      }
    }
  });

  test(engine + ' · unfolding an iPhone Duo keeps the press held, and folding it keeps a panel open', options, async t => {
    const {p, base} = await session(t, engine, {serviceWorkers: 'block'});
    await serveInsets(p, base);
    const pose = name => setPose(p, TARGETS.find(target => target.name === name));
    await visit(p, base, factory());
    await pose('duo-app-folded');
    await p.evaluate(() => { window.sameGame = document; });
    await p.locator('#drop').hover();
    await p.mouse.down();
    await p.clock.runFor(400);
    await pose('duo-app-open');
    await p.clock.runFor(450);
    assert.equal(await p.textContent('#drop-text'), 'Let go!');
    await p.mouse.up();
    await p.clock.runFor(4000);
    assert.equal(await p.locator('#lamps .on').count(), 1);

    await p.tap('#foundry');
    await p.locator('.node[data-id=mechanic]').tap();
    for (const name of ['duo-app-folded', 'duo-app-folded-landscape', 'duo-app-open-turned', 'duo-app-open-portrait']) {
      await pose(name);
      assert.equal(await p.textContent('#heading'), 'Workshop');
      assert.equal(await p.locator('.node[data-id=mechanic]').getAttribute('aria-pressed'), 'true');
      await p.locator('#close-menu').click({trial: true});
    }
    assert.ok(await p.evaluate(() => window.sameGame === document));
  });

  test(engine + ' · no storage, audio unavailable, keyboard and single-click controls', options, async t => {
    const {p, base} = await session(t, engine, {serviceWorkers: 'block', hasTouch: false, isMobile: false, viewport: {width: 1100, height: 760}});
    await p.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {get() { throw new Error('Disabled for this test'); }});
      Object.defineProperty(window, 'AudioContext', {value: undefined});
    });
    await visit(p, base);
    await p.keyboard.down('Space');
    await p.clock.runFor(850);
    assert.equal(await p.textContent('#drop-text'), 'Let go!');
    await p.keyboard.up('Space');
    await p.clock.runFor(6000);
    assert.equal(await p.locator('#lamps .on').count(), 1);
    await p.keyboard.press('1');
    assert.match(await p.textContent('#auto'), /0\.5→ 0\.8\/s/);
    await p.keyboard.press('m');
    assert.match(await p.textContent('#notice'), /Sound off/);
    // Switch devices and screen readers click without holding. One click empties the hopper.
    await p.clock.runFor(6000);
    await p.focus('#drop');
    await p.keyboard.press('Enter');
    await p.clock.runFor(100);
    assert.ok(await p.locator('#cells .on').count() < 3);
    await p.keyboard.press('w');
    assert.equal(await p.textContent('#heading'), 'Workshop');
    await p.keyboard.press('Escape');
    await p.keyboard.press('Escape');
    assert.equal(await p.textContent('#heading'), 'Paused');
    assert.match(await p.textContent('#panel'), /Storage is unavailable/);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#menu').isVisible(), false);
  });
}
