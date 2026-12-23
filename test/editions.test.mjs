// A remade game keeps its first edition in v1/. This follows somebody who already plays the first one:
// the new game arrives by itself, the old one and its save carry on in v1/, and both play offline.
// Run with ARCADE_MODULES pointing to the node_modules directory containing Playwright. The last
// release of each first edition is read from Git.
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {test} from 'node:test';
import {promisify} from 'node:util';
import Light from '../jewel-swap/v1/light.js';
import {site} from './play-site.mjs';

const root = new URL('../', import.meta.url), directory = process.env.ARCADE_MODULES;
const options = {skip: !directory && 'Set ARCADE_MODULES for browser tests', timeout: 180000};
// Drawn in software a frame can take half a second. A Mac has a graphics card for every browser.
const CHROMIUM = ['--mute-audio', ...process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--enable-unsafe-swiftshader']];
const git = promisify(execFile), games = JSON.parse(readFileSync(new URL('games.json', root), 'utf8'));
// `at` is the last release of the first edition. `play` leaves a mark in its save and `still` finds it again.
// `ready` appears only in the new edition. `cache` is the first edition's offline copy, if its name doesn't say where it lives.
const FIRST = {
  'loose-ends': {
    at: 'c84f735', ready: 'html[data-ready] #stage', where: '?mute',
    // Cord 1 runs into cord 5, so Trace leads there and pulls that one. Four of the five are left to carry on with.
    async play(page) {
      await page.waitForFunction(() => window.__le?.app.current?.ready);
      await page.tap('.tool.trace');
      await page.keyboard.press('ArrowRight');
      for (let i = 0; i < 2; i++) await page.tap('[data-trace=act]');
      await page.waitForFunction(() => __le.app.current.remaining === 4);
      await this.still(page);
    },
    async still(page) { await page.waitForFunction(() => window.__le?.save.resume.endless?.total === 5); },
  },
  'jewel-swap': {
    at: 'c84f735', ready: 'html[data-ready] #stage', where: 'mothlight.html#garden-1', cache: 'jewel-swap-picture-studio-9',
    // The first garden starts with nine moves. One swap leaves eight.
    async play(page) {
      await page.waitForSelector('#chapter:not(:empty)');
      const board = await page.locator('#board').boundingBox();
      for (const i of Light.best(Light.deal(1))) await page.touchscreen.tap(board.x + board.width * (74 + 100 * (i % 7)) / 748, board.y + board.height * (74 + 100 * Math.floor(i / 7)) / 748);
      await this.still(page);
    },
    async still(page) { await page.waitForFunction(() => document.querySelector('#moves')?.textContent === '8'); },
  },
  'nap-patch': {
    at: 'c84f735', ready: 'html[data-ready] #stage', where: '#/play/hibernate-001',
    async play(page) { await page.tap('.singles'); await page.locator('[data-stitch=cross]').first().tap(); await page.waitForSelector('.crossed'); },
    async still(page) { await page.waitForSelector('.crossed'); },
  },
};

test('every remade game has a first edition to go back to', () => {
  const remade = games.filter(game => game.v1).map(game => game.id);
  assert.deepEqual(remade.toSorted(), Object.keys(FIRST).toSorted());
  for (const id of remade) for (const file of ['index.html', 'sw.js']) assert.ok(existsSync(new URL(`${id}/v1/${file}`, root)), `${id}/v1/${file}`);
});

for (const [id, first] of Object.entries(FIRST)) for (const engine of process.env.ARCADE_BROWSER ? [process.env.ARCADE_BROWSER] : ['chromium', 'webkit']) {
  test(`${engine} · ${id}: from the first edition to the new one`, options, async t => {
    let release = 'first';
    const base = await site(t, async file => {
      if (release === 'first') return (await git('git', ['show', `${first.at}:${file}`], {cwd: root, encoding: 'buffer', maxBuffer: 64 * 1024 * 1024})).stdout;
      const body = await readFile(resolve(root.pathname, file));
      return release === 'later' && file === id + '/sw.js' ? String(body).replace(/(version: ')/, '$1later-') : body;
    });
    const browser = await createRequire(import.meta.url)(resolve(directory, 'playwright'))[engine].launch({args: engine === 'chromium' ? CHROMIUM : []});
    t.after(() => browser.close());
    const context = await browser.newContext({viewport: {width: 402, height: 778}, hasTouch: true, isMobile: true}), page = await context.newPage(), errors = [], home = base + id + '/', old = name => name.includes('/v1/') || name === first.cache;
    page.setDefaultTimeout(40000);
    // WebKit also reports downloads that fail without a connection. The games catch those.
    page.on('pageerror', e => { if (!/^(Response served by service worker is an error|Cannot load )|\/sounds\/[\w-]+\.mp3 due to access control checks/.test(e.message)) errors.push(e.message); });
    const caches = () => page.evaluate(async () => (await globalThis.caches.keys()).sort());
    // Playwright's waitForFunction takes a promise for a yes. This asks again until the answer is one.
    const until = async (ask, value) => {
      for (let i = 0; i < 200; i++) { if (await page.evaluate(ask, value).catch(() => false)) return; await page.waitForTimeout(200); }
      assert.fail('still not true: ' + ask);
    };
    const ruled = scope => until(async scope => (await navigator.serviceWorker.getRegistration())?.scope === scope && navigator.serviceWorker.controller?.state === 'activated', scope);

    await page.goto(home + first.where);
    await ruled(home);
    await first.play(page);
    const before = await page.evaluate(() => ({...localStorage}));

    // The next visit starts from the old cache, then moves over without help.
    release = 'now';
    await page.goto(home);
    await page.waitForSelector(first.ready);
    await page.evaluate(() => { window.here = true; });
    const own = `jk-game:${home}${id}:` + /version: '([\d.]+)'/.exec(readFileSync(new URL(id + '/sw.js', root), 'utf8'))[1];
    await until(async ([own, cache]) => {
      const {active, installing, waiting} = await navigator.serviceWorker.getRegistration(), names = await globalThis.caches.keys();
      return active?.state === 'activated' && !installing && !waiting && navigator.serviceWorker.controller === active && names.filter(name => !name.includes('/v1/') && name !== cache).join() === own;
    }, [own, first.cache]);
    assert.ok(await page.evaluate(() => window.here), 'nobody loses the first seconds of the new game');
    const after = await page.evaluate(() => ({...localStorage}));
    // Loose Ends 1 notes its clock once more on the way out, so only that may have moved on.
    const timeless = save => save?.replace(/"elapsed":[\d.]+/g, '"elapsed":0');
    for (const [key, value] of Object.entries(before)) assert.equal(timeless(after[key]), timeless(value), key);

    // What the first edition had stored moves with it, so it still opens without a connection.
    await context.setOffline(true);
    await page.goto(home + 'v1/' + first.where);
    await first.still(page);
    await context.setOffline(false);
    await page.goto(home);
    await page.waitForSelector(first.ready);

    // Old links and the link in Settings lead to the first edition.
    await page.goto(home + 'v1/' + first.where);
    await first.still(page);
    await ruled(home + 'v1/');
    const kept = (await caches()).find(old);
    assert.ok(kept);

    // Later releases of the new game leave it alone.
    release = 'later';
    await page.goto(home);
    await page.waitForSelector(first.ready);
    await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
    await until(async cache => { const all = (await globalThis.caches.keys()).filter(name => !name.includes('/v1/') && name !== cache); return all.length === 1 && all[0].includes(':later-'); }, first.cache);
    assert.ok((await caches()).includes(kept));

    await context.setOffline(true);
    await page.goto(home + 'v1/' + first.where);
    await first.still(page);
    await page.goto(home);
    await page.waitForSelector(first.ready);
    assert.deepEqual(errors, []);
  });
}
