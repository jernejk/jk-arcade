import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const games = JSON.parse(read('games.json'));
const core = runInNewContext(read('sw.js') + '\nCORE', { self: { addEventListener() {} } });
const present = path => assert.ok(statSync(new URL(path, root)).isFile(), path);

test('each game has a unique entry and an offline preview', () => {
  assert.equal(new Set(games.map(g => g.id)).size, games.length);
  for (const g of games) {
    assert.ok(g.id && g.title && g.pitch && g.controls && g.url, g.id);
    assert.ok(g.genre, g.id);
    assert.ok(core.includes('art/covers/' + g.id + '.webp'), g.id);
    if (g.feature) assert.ok(core.includes('art/' + g.id + '.webp'), g.id);
    for (const url of [g.surgeUrl, g.classicUrl, g.starRushUrl].filter(Boolean)) {
      assert.match(url, /^https:\/\/[a-z0-9-]+\.surge\.sh\//);
    }
    assert.ok(core.includes(g.shot), g.shot);
    // A trailer streams, so it stays out of the offline list. Its poster shows while it loads.
    for (const file of [g.video, g.poster].filter(Boolean)) { present(file); assert.ok(!core.includes(file), file); }
    assert.equal(!!g.video, !!g.poster, g.id);
    if (g.video) assert.ok(statSync(new URL(g.video, root)).size < 12e6, g.video + ' is too heavy for a phone');
    // A hover preview loads only when a mouse lingers on a card, so it stays out of the offline list too.
    if (g.preview) {
      present(g.preview);
      assert.ok(!core.includes(g.preview), g.preview);
      assert.ok(statSync(new URL(g.preview, root)).size < 1.5e6, g.preview + ' is too heavy to load on hover');
    }
    if (g.v1) { present(g.url + 'v1/index.html'); present(g.url + 'v1/sw.js'); }
    if (!g.url.startsWith('https://')) {
      const target = new URL(g.url, root);
      assert.ok(target.href.startsWith(root.href));
      present(target.pathname.endsWith('/') ? new URL('index.html', target) : target);
    }
  }
});

test('the cache can be installed from this checkout', () => {
  for (const path of core) present(path === './' ? 'index.html' : path.endsWith('/') ? path + 'index.html' : path);
});

test('the launcher keeps the original Surge game destinations and both new games', () => {
  const links = new Set(games.flatMap(g => [g.surgeUrl || g.url, g.classicUrl].filter(Boolean)));
  for (const url of ['tideline/', 'clinkwell/', 'piece-by-pixel/', 'https://piece-by-pixel-jk.surge.sh/#gull-harbor@master',
    'https://jk-loose-ends.surge.sh/', 'https://prism-pop-painter-20260613.surge.sh/#play']) {
    assert.ok(links.has(url), url);
  }
  assert.ok(games.filter(g => g.feature).length > 1);
});

test('Tiny Bot Christmas Edition opens the original game instead of splitting saves', () => {
  const game = games.find(g => g.id === 'tiny-bot-giant-trouble');
  assert.equal(game.edition, 'Christmas Edition');
  assert.equal(game.url, 'https://tiny-bot-giant-trouble.jernejk.chatgpt.site/');
  assert.equal(game.surgeUrl, undefined);
  assert.equal(game.v1, undefined);
  assert.equal(game.trailerOnTap, true);
  assert.equal(game.video, 'videos/tiny-bot-trailer.mp4');
});
