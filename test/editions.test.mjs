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
import {site} from './play-site.mjs';

const root = new URL('../', import.meta.url), directory = process.env.ARCADE_MODULES;
const options = {skip: !directory && 'Set ARCADE_MODULES for browser tests', timeout: 180000};
const git = promisify(execFile), games = JSON.parse(readFileSync(new URL('games.json', root), 'utf8'));
// `at` is the last release of the first edition. `play` leaves a mark in its save and `still` finds it again.
// `ready` appears only in the new edition.
const FIRST = {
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
    const browser = await createRequire(import.meta.url)(resolve(directory, 'playwright'))[engine].launch({args: engine === 'chromium' ? ['--enable-unsafe-swiftshader', '--mute-audio'] : []});
    t.after(() => browser.close());
    const context = await browser.newContext({viewport: {width: 402, height: 778}, hasTouch: true, isMobile: true}), page = await context.newPage(), errors = [], home = base + id + '/';
    page.setDefaultTimeout(40000);
    page.on('pageerror', e => errors.push(e.message));
    const caches = () => page.evaluate(async () => (await globalThis.caches.keys()).sort());
    const ruled = scope => page.waitForFunction(async scope => (await navigator.serviceWorker.ready).scope === scope && navigator.serviceWorker.controller?.state === 'activated', scope);

    await page.goto(home + first.where);
    await ruled(home);
    await first.play(page);
    const before = await page.evaluate(() => ({...localStorage}));

    // The next visit starts from the old cache, then moves over without help.
    release = 'now';
    await page.goto(home);
    await page.waitForSelector(first.ready);
    assert.equal((await caches()).filter(name => !name.includes('/v1/')).length, 1, 'the old cache is gone');
    const after = await page.evaluate(() => ({...localStorage}));
    for (const [key, value] of Object.entries(before)) assert.equal(after[key], value, key);

    // What the first edition had stored moves with it, so it still opens without a connection.
    await ruled(home);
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
    const kept = (await caches()).find(name => name.includes('/v1/'));
    assert.ok(kept);

    // Later releases of the new game leave it alone.
    release = 'later';
    await page.goto(home);
    await page.waitForSelector(first.ready);
    await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
    for (let i = 0; i < 100 && !(await caches()).some(name => name.includes(':later-')); i++) await page.waitForTimeout(200);
    await page.waitForFunction(async () => { const all = (await globalThis.caches.keys()).filter(name => !name.includes('/v1/')); return all.length === 1 && all[0].includes(':later-'); });
    assert.ok((await caches()).includes(kept));

    await context.setOffline(true);
    await page.goto(home + 'v1/' + first.where);
    await first.still(page);
    await page.goto(home);
    await page.waitForSelector(first.ready);
    assert.deepEqual(errors, []);
  });
}
