// Set ARCADE_MODULES to a node_modules directory containing Playwright and run
// node --test test/browser.test.mjs. The upgrade test needs Git history through #23.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, resolve } from 'node:path';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const modules = process.env.ARCADE_MODULES;
const browserTest = (name, run) => test(name, { skip: modules ? false : 'Set ARCADE_MODULES to run Playwright' }, run);
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const types = {
  '.mjs': 'text/javascript',
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml', '.mp4': 'video/mp4',
};
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

// Serve the launcher, postcards and Leadlight under the real subpath. Read
// historical snapshots without checking out files or changing the worktree.
function snapshot(ref) {
  const git = (args, input) => execFileSync('git', args, { cwd: root, input, maxBuffer: 32 * 1024 * 1024 });
  const paths = ['index.html', 'games.json', 'sw.js', 'launcher.js', 'launcher.css', 'arcade-kit.mjs',
    'night-train.html', 'rail.css', 'rail.js', 'rail-engine.js', 'rail-art.js', 'rail-scene.js', 'rail-post.js',
    'manifest.webmanifest', 'icons', 'fonts', 'shots', 'art', 'videos', 'tideline/fonts', 'piece-by-pixel', 'leadlight'];
  const files = git(ref ? ['ls-tree', '-r', '--name-only', ref, '--', ...paths] : ['ls-files', '--cached', '--others', '--exclude-standard', '--', ...paths])
    .toString().split('\n').filter(file => types[extname(file)]);
  if (!ref) return new Map(files.map(file => [file, readFileSync(new URL(file, root))]));
  const blobs = git(['cat-file', '--batch'], files.map(file => ref + ':' + file + '\n').join(''));
  let offset = 0;
  return new Map(files.map(file => {
    const end = blobs.indexOf(10, offset);
    const size = Number(blobs.toString('utf8', offset, end).split(' ')[2]);
    offset = end + 1 + size + 1;
    return [file, blobs.subarray(end + 1, offset - 1)];
  }));
}

async function fixture(t) {
  const { chromium } = createRequire(import.meta.url)(resolve(modules, 'playwright'));
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const site = { files: snapshot(), requests: new Set() };
  const server = createServer((req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path.slice('/jk-arcade/'.length) + (path.endsWith('/') ? 'index.html' : '');
    const bytes = site.files.get(file);
    if (!path.startsWith('/jk-arcade/') || !bytes) return res.writeHead(404).end();
    const etag = '"' + digest(bytes) + '"';
    const status = req.headers['if-none-match'] === etag ? 304 : 200;
    site.requests.add(file);
    res.writeHead(status, { 'Content-Type': types[extname(file)], 'Cache-Control': 'max-age=600', ETag: etag });
    res.end(status === 200 ? bytes : undefined);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const url = 'http://127.0.0.1:' + server.address().port + '/jk-arcade/';
  return { browser, url, site };
}

async function waitForWorker(page, check, arg) {
  const deadline = Date.now() + 15000;
  while (!await page.evaluate(check, arg)) {
    assert.ok(Date.now() < deadline, 'waiting for service worker activation');
    await page.waitForTimeout(100);
  }
}

async function controlled(page) {
  await waitForWorker(page, async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return registration?.active?.state === 'activated'
      && navigator.serviceWorker.controller?.scriptURL === new URL('sw.js', location).href;
  });
}

async function update(page, obsolete) {
  await page.evaluate(async () => {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map(reg => reg.update()));
  });
  await waitForWorker(page, async old => {
    const keys = await caches.keys();
    const regs = await navigator.serviceWorker.getRegistrations();
    return old.every(name => !keys.includes(name))
      && regs.every(reg => !reg.installing && !reg.waiting && reg.active?.state === 'activated');
  }, obsolete);
}

browserTest('the page before trailers still works with the script that brought them', async t => {
  const { browser, url, site } = await fixture(t), before = snapshot('c84f735');
  for (const file of ['index.html', 'launcher.css']) site.files.set(file, before.get(file));
  const page = await (await browser.newContext(phone)).newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.waitForSelector('article');
  assert.equal(await page.locator('#status').textContent(), '');
  await page.locator('#about-feature').tap();
  assert.ok(await page.locator('.preview').isVisible());
  await page.locator('#close').tap();
  await page.locator('#nap-patch .about').tap();
  assert.equal(await page.locator('#info-title').textContent(), 'Nap Patch');
  await page.locator('#close').tap();
  assert.ok(await page.locator('#info').isHidden());
  assert.deepEqual(errors, []);
});

browserTest('files from the release before the cover shelf still work beside it', async t => {
  // For a few minutes after a release the HTTP cache can serve the page, stylesheet and script
  // from two releases. 447f230 came just before the cover shelf and autoplay.
  const { browser, url, site } = await fixture(t), now = site.files;
  const before = file => execFileSync('git', ['show', '447f230:' + file], { cwd: root });
  const open = async old => {
    site.files = new Map([...now, ...old.map(file => [file, before(file)])]);
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.waitForSelector('article');
    return { page, errors };
  };

  // The script before makes empty dots: they must still show, and show a ring when focused.
  const older = await open(['launcher.js']);
  const dots = older.page.locator('#dots button');
  assert.ok(await dots.count() > 1);
  assert.deepEqual(await dots.evaluateAll(all => all.filter(dot => {
    const mark = getComputedStyle(dot, '::after');
    return mark.display === 'none' || mark.backgroundColor === 'rgba(0, 0, 0, 0)';
  }).length), 0, 'every dot shows');
  await older.page.keyboard.press('Shift');
  await dots.nth(1).focus();
  assert.deepEqual(await dots.nth(1).evaluate(dot => [dot.matches(':focus-visible'), getComputedStyle(dot).outlineStyle]), [true, 'solid']);
  assert.deepEqual(older.errors, []);

  // The page before has no pause button, so nothing may turn by itself and the banner speaks.
  const page = await open(['index.html']);
  assert.equal(await page.page.locator('.feature').evaluate(feature => feature.classList.contains('auto')), false);
  assert.equal(await page.page.locator('.feature-body [aria-live]').getAttribute('aria-live'), 'polite');
  assert.deepEqual(page.errors, []);
});

browserTest('a returning player upgrades from 11 games through #24, then plays offline', async t => {
  // No Playwright interception here. It would disable the browser HTTP cache.
  const { browser, url, site } = await fixture(t);
  const current = site.files;
  site.files = snapshot('f70c29b');
  const context = await browser.newContext(phone);
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  await page.goto(url);
  await controlled(page);
  await page.waitForSelector('article');
  assert.equal(await page.locator('article').count(), 11);
  await page.locator('#theme').tap();
  const theme = await page.evaluate(() => localStorage.getItem('jk-arcade-theme'));
  assert.ok(theme);

  site.files = snapshot('4bc752c');
  await update(page, ['jk-arcade-v10']);
  const stale = await page.evaluate(async () => {
    const cache = await caches.open('jk-arcade-v11');
    return (await (await cache.match('games.json')).json()).length;
  });
  assert.equal(stale, 11, 'reproduce the fresh HTTP cache contaminating the v11 install');
  await page.goto(url + 'piece-by-pixel/#mail@4');
  await controlled(page);
  await page.locator('#mail-close').tap();
  await page.locator('#mail-hint').tap();
  await page.locator('.mail-cell.suggest').tap();
  await page.evaluate(async () => {
    // Other apps can share this origin and cache the same URL before our upgrade.
    const other = await caches.open('jk-arcade-other');
    await other.put('../games.json', new Response('[]'));
    await caches.open('piece-by-pixel-other');
  });

  site.requests.clear();
  site.files = current;
  await update(page, ['jk-arcade-v11', 'piece-by-pixel-v6']);
  const affected = ['index.html', 'launcher.css', 'art/tideline.webp', 'art/covers/nap-patch.webp', 'games.json', 'launcher.js', 'manifest.webmanifest', 'shots/clinkwell.webp', 'shots/piece-by-pixel.webp',
    'piece-by-pixel/css/style.css', 'piece-by-pixel/css/mail.css',
    'piece-by-pixel/js/main.js', 'piece-by-pixel/js/mail.js', 'piece-by-pixel/js/play.js'];
  const hashes = await page.evaluate(async files => {
    const keys = await caches.keys();
    const hashes = {};
    for (const file of files) {
      const prefix = file.startsWith('piece-by-pixel/') ? 'piece-by-pixel-v' : 'jk-arcade-v';
      const cache = await caches.open(keys.find(key => key.startsWith(prefix)));
      const response = await cache.match('../' + file);
      const bytes = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
      hashes[file] = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
    }
    return hashes;
  }, affected);
  for (const file of affected) {
    assert.ok(site.requests.has(file), 'revalidated ' + file);
    assert.equal(hashes[file], digest(current.get(file)), 'current bytes for ' + file);
  }
  assert.deepEqual(await page.evaluate(() => Promise.all([
    caches.has('jk-arcade-other'), caches.has('piece-by-pixel-other'),
  ])), [true, true]);
  await context.setOffline(true);
  assert.ok(await page.evaluate(() => fetch('../uncached-probe').then(() => false, () => true)));
  const count = JSON.parse(current.get('games.json')).length;
  assert.ok((await page.goto(url + '?offline#tideline')).fromServiceWorker());
  await page.waitForSelector('#tideline');
  assert.ok(await page.evaluate(() => scrollY > 0));
  assert.equal(await page.locator('article').count(), count);
  assert.equal(await page.evaluate(() => localStorage.getItem('jk-arcade-theme')), theme);
  assert.ok((await page.goto(url + 'night-train.html')).fromServiceWorker());
  await page.waitForSelector('.stop');
  assert.equal(await page.locator('.stop').count(), 4);
  // A newly upgraded launcher can build, reload and transfer a line offline
  // before visiting the railway online for the first time.
  await page.tap('#build');
  await page.tap('[data-cell="12"]');
  const draft = () => page.evaluate(() => Rail.unpack(localStorage.getItem(Rail.key)).draft.path);
  assert.deepEqual(await draft(), [18, 12]);
  await page.reload();
  await page.tap('#build');
  assert.deepEqual(await draft(), [18, 12]);
  await page.tap('#collection');
  await page.tap('#save-book');
  const [railway] = await Promise.all([page.waitForEvent('download'), page.tap('#export')]);
  const backup = readFileSync(await railway.path());
  await page.keyboard.press('Escape');
  await page.tap('#reset');
  assert.deepEqual(await draft(), [18]);
  await page.tap('#collection');
  await page.tap('#save-book');
  await page.setInputFiles('#import', { name:'railway.json', mimeType:'application/json', buffer:backup });
  await page.tap('#restore');
  assert.deepEqual(await draft(), [18, 12]);
  assert.equal(await page.evaluate(() => localStorage.getItem('jk-arcade-theme')), theme);
  assert.ok((await page.goto(url + 'piece-by-pixel/?offline#mail@2026-12-12')).fromServiceWorker());
  await page.getByText('Daily · 12 Dec 2026').waitFor();
  assert.ok(!await page.goto(url + 'piece-by-pixel/?offline#mail@4'));
  await page.getByText('Sky Mail · Route 4', { exact: true }).waitFor();
  assert.equal(await page.locator('#mail-count').textContent(), '2 / 25');
  await context.setOffline(false);
  await page.goto(url);
  await page.waitForSelector('#tideline');
  assert.equal(await page.locator('article').count(), count);
});

browserTest('a v21 upgrade keeps Leadlight offline and adds Vector Tide without losing favorites', async t => {
  const { browser, url, site } = await fixture(t);
  const current = site.files;
  site.files = snapshot('641b875');
  const context = await browser.newContext(phone);
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  await page.goto(url);
  await controlled(page);
  await page.locator('#tallywell .save').tap();
  assert.equal(await page.locator('article').count(), 17);
  assert.ok(await page.evaluate(() => caches.has('jk-arcade-v21')));
  site.files = current;
  await update(page, ['jk-arcade-v21']);
  await context.setOffline(true);
  assert.ok((await page.goto(url + '?upgraded')).fromServiceWorker());
  await page.waitForSelector('#vector-tide');
  assert.equal(await page.locator('article').count(), JSON.parse(current.get('games.json')).length);
  assert.equal(await page.locator('#tallywell .save').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#vector-tide .play').getAttribute('href'), 'vector-tide/');
  assert.ok(await page.evaluate(async () => (await fetch('art/vector-tide.webp')).ok));
  assert.ok((await page.goto(url + 'leadlight/#window-1')).fromServiceWorker());
  await page.waitForSelector('#hud');
  assert.ok(await page.evaluate(() => window.__leadlight.game.tiles.size > 0));
  assert.ok((await page.goto(url + 'leadlight/garden.html#garden-1')).fromServiceWorker());
  await page.tap('#pane-1');
  await page.waitForSelector('#result:visible');
});

browserTest('fresh launcher links scroll to the requested card after the catalog arrives', async t => {
  const { browser, url } = await fixture(t);
  for (const [i, id] of ['tideline', 'clinkwell', 'piece-by-pixel', 'tideline'].entries()) {
    const moved = i === 3;
    const page = await browser.newPage({ ...phone, serviceWorkers: 'block' });
    const delayed = Promise.withResolvers();
    await page.route('**/games.json', async route => {
      await delayed.promise;
      await route.continue();
    });
    await page.goto(url + '#' + id);
    assert.equal(await page.locator('article').count(), 0);
    if (moved) await page.locator('#theme').focus();
    delayed.resolve();
    await page.waitForSelector('#' + id);
    await page.evaluate(() => document.fonts.ready);
    const box = await page.locator('#' + id).boundingBox();
    const focus = moved ? '#theme' : '#' + id + ' .play';
    assert.equal(await page.locator(focus + ':focus').count(), 1, focus);
    if (!moved) assert.ok(await page.evaluate(() => scrollY > 0) && Math.abs(box.y) < 50, id + ' at y=' + box.y);
    assert.equal(new URL(page.url()).hash, '#' + id);
    if (id === 'clinkwell') {
      for (const [width, height] of [[951, 585], [382, 580], [669, 867], [844, 390]]) {
        await page.setViewportSize({ width, height });
        await page.waitForFunction(() => Math.abs(document.querySelector('#clinkwell').getBoundingClientRect().top) < 50);
      }
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForFunction(() => scrollY === 0);
      await page.setViewportSize(phone.viewport);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.equal(await page.evaluate(() => scrollY), 0);
    }
    await page.close();
  }
});

browserTest('Wipeout finds the local racer and Star Rush leaves the main campaign and Classic links intact', async t => {
  const { browser, url } = await fixture(t);
  const page = await browser.newPage({ ...phone, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await page.goto(url);
  await page.waitForSelector('#ready-list article');
  const search = page.locator('#search');
  await search.fill('wipeout');
  await page.locator('#vector-tide .play').waitFor();
  assert.equal(await page.locator('article:visible').count(), 1);
  assert.equal(await page.locator('#vector-tide .play').getAttribute('href'), 'vector-tide/');
  await search.fill('star rush');
  await page.locator('#agentic-attack .about').tap();
  assert.equal(await page.locator('#play-info').getAttribute('href'), 'https://agentic-attack-jk.surge.sh/');
  const other = page.locator('#classic-saves');
  assert.ok(await other.isVisible());
  assert.match(await other.textContent(), /Star Rush/);
  assert.equal(await other.getAttribute('href'), 'https://agentic-attack-star-rush.surge.sh/');
  await page.locator('#close').tap();
  await search.fill('sky mail');
  await page.locator('#piece-by-pixel .about').tap();
  assert.match(await other.textContent(), /original Classic/);
  assert.equal(await other.getAttribute('href'), 'https://piece-by-pixel-jk.surge.sh/#gull-harbor@master');
});

browserTest('the game library filters, remembers favorites and opens the right game', async t => {
  const { browser, url } = await fixture(t);
  const page = await browser.newPage({ ...phone, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.waitForSelector('#ready-list article');
  const games = JSON.parse(readFileSync(new URL('games.json', root)));
  const count = () => page.locator('article:visible').count();
  assert.equal(await count(), games.length);
  // Swipe through the banner from the game before Clinkwell to the one after it and back.
  const banners = games.filter(g => g.feature), at = banners.findIndex(g => g.id === 'clinkwell');
  const featured = async i => {
    assert.equal(await page.locator('#featured-title').textContent(), banners[i].title);
    assert.equal(await page.locator('#play-feature').getAttribute('href'), banners[i].url);
  };
  assert.equal(await page.locator('#dots button').count(), banners.length);
  await featured(0);
  await page.locator('#next').tap();
  await featured(1);
  while (await page.locator('#featured-title').textContent() !== banners[at - 1].title) await page.locator('#next').tap();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({width, height: 844});
    const fits = await page.evaluate(() => {
      const filters = document.querySelector('.filters');
      return document.documentElement.scrollWidth <= innerWidth && filters.scrollWidth <= filters.clientWidth + 1;
    });
    assert.ok(fits, 'library and filters fit ' + width);
  }
  await page.setViewportSize(phone.viewport);
  const touch = await page.context().newCDPSession(page);
  const banner = await page.locator('.feature').boundingBox();
  for (const [type, x] of [['touchStart', 270], ['touchMove', 90], ['touchEnd', null]]) {
    await touch.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{x, y: banner.y + 100}] : [] });
  }
  await featured(at);
  await page.locator('#prev').press('Enter');
  await featured(at - 1);
  await page.locator('#next').tap();
  await featured(at);
  await page.locator('#about-feature').tap();
  assert.equal(await page.locator('#info-title').textContent(), 'Clinkwell');
  assert.equal(await page.locator('#info .preview').getAttribute('src'), 'shots/clinkwell.webp');
  await page.locator('#info .save').tap();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#clinkwell .save').getAttribute('aria-pressed'), 'true');
  // A remade game shows its trailer, waits for a tap when motion is reduced, and links to its first edition.
  for (const game of games.filter(g => g.video)) {
    await page.locator('#' + game.id + ' .about').tap();
    const trailer = page.locator('#info .trailer');
    assert.ok(await trailer.isVisible());
    assert.ok(!await page.locator('#info .preview').isVisible());
    // A trailer that waits for a tap keeps its sound for that tap.
    assert.deepEqual(await trailer.evaluate(v => [v.getAttribute('src'), v.getAttribute('poster'), v.paused, v.muted]), [game.video, game.poster, true, !game.trailerOnTap]);
    assert.equal(await page.locator('#version-1').evaluate(a => a.hidden || a.href), game.v1 ? url + game.url + 'v1/' : true);
    await page.keyboard.press('Escape');
    await page.waitForSelector('#info .trailer:not([src])', {state: 'hidden'});
  }
  await page.reload();
  await page.waitForSelector('article');
  await page.locator('#favorites').tap();
  assert.equal(await count(), 1);
  assert.equal(await page.locator('article:visible').getAttribute('id'), 'clinkwell');
  await page.goto(url + '#tideline');
  await page.locator('#tideline .play:focus').waitFor();
  assert.equal(new URL(page.url()).hash, '#tideline');
  await page.locator('#favorites').tap();
  await page.locator('#clinkwell .save').tap();
  assert.equal(await count(), 0);
  assert.ok(await page.locator('#random').isDisabled());
  await page.locator('#reset').tap();
  await page.locator('.filters').getByText('Puzzle', {exact:true}).tap();
  assert.equal(await count(), games.filter(g => g.genre === 'Puzzle').length);
  await page.keyboard.press('/');
  await page.keyboard.type('sky mail');
  assert.equal(await count(), 1);
  assert.equal(await page.locator('article:visible').getAttribute('id'), 'piece-by-pixel');
  await page.locator('#piece-by-pixel .about').tap();
  assert.equal(await page.locator('#classic-saves').getAttribute('href'), 'https://piece-by-pixel-jk.surge.sh/#gull-harbor@master');
  await page.locator('#close').tap();
  await page.locator('#random').tap();
  await page.waitForURL(url + 'piece-by-pixel/');
  assert.deepEqual(errors, []);
});

browserTest('hash navigation switches views in place, restores progress and dismisses old dialogs', async t => {
  const { browser, url } = await fixture(t);
  const page = await browser.newPage({ ...phone, serviceWorkers: 'block' });
  page.setDefaultTimeout(6000);
  const base = url + 'piece-by-pixel/?shared';
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.goto(base + '#mail@2026-12-12');
  await page.getByText('Daily · 12 Dec 2026').waitFor();
  await page.locator('#mail-close').tap();
  const go = async (hash, visible) => {
    assert.ok(!await page.goto(base + hash), 'same document for ' + hash);
    await page.locator(visible).first().waitFor();
    assert.equal(await page.locator('.screen:visible').count(), 1);
    assert.equal(await page.locator('dialog[open], .sheet:visible, #finale:visible').count(), 0);
  };
  await go('#mail@4', '#mail-edition:text-is("Sky Mail · Route 4")');
  assert.equal(await page.locator('.mail-cell').count(), 25);
  assert.equal(await page.locator('.mail-cell i').count(), 6);
  await page.locator('#mail-hint').tap();
  await page.locator('.mail-cell.suggest').tap();
  await page.locator('#mail-help').tap();
  await go('#gull-harbor@master', '#play[data-tier="master"] .slot');
  await page.locator('#hint-btn').tap();
  assert.equal(await page.locator('#hint-count').textContent(), '1');
  await page.goBack();
  await page.getByText('Sky Mail · Route 4', { exact: true }).waitFor();
  assert.equal(await page.locator('#mail-count').textContent(), '2 / 25');
  await page.goForward();
  await page.locator('#play[data-tier="master"] .slot').first().waitFor();
  assert.equal(await page.locator('#hint-count').textContent(), '1');
  await go('#mail%4013', '#mail-edition:text-is("Sky Mail · Route 13")');
  assert.equal(await page.locator('.mail-cell').count(), 36);
  assert.ok(await page.locator('.mail-cell strong').count());
  for (const hash of ['#mail@2026-02-30', '#%E0%A4%A', '#mail@4@5', '#gull-harbor@constructor', '#windmill-meadows']) {
    await go(hash, '#album .postcard:first-child');
    await page.waitForURL(base);
  }
  await page.locator('#settings-btn').tap();
  await page.locator('#reset-btn').tap();
  await go('#mail@4', '#mail-edition:text-is("Sky Mail · Route 4")');
  assert.equal(await page.locator('#mail-count').textContent(), '2 / 25');
  await page.evaluate(() => { location.hash = ''; });
  await page.locator('#album .postcard').first().waitFor();
  assert.deepEqual(errors, []);
});

browserTest('a late Classic load failure cannot send a newer Sky Mail route back to the album', async t => {
  const { browser, url } = await fixture(t);
  const page = await browser.newPage({ ...phone, serviceWorkers: 'block' });
  const base = url + 'piece-by-pixel/';
  const delayed = Promise.withResolvers();
  await page.route('**/data-hard.json', async route => {
    await delayed.promise;
    await route.fulfill({ status: 503, body: 'Unavailable' });
  });
  const loading = page.waitForRequest('**/data-hard.json');
  await page.goto(base + '#gull-harbor@hard');
  await loading;
  assert.ok(!await page.goto(base + '#mail@4'));
  await page.getByText('Sky Mail · Route 4', { exact: true }).waitFor();
  const finished = page.waitForResponse('**/data-hard.json');
  delayed.resolve();
  await (await finished).finished();
  await page.evaluate(() => new Promise(requestAnimationFrame));
  assert.equal(page.url(), base + '#mail@4');
  assert.ok(await page.locator('#mail').isVisible());
  assert.ok(await page.locator('#album').isHidden());
});
