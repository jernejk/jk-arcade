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
    assert.ok(core.includes(g.shot), g.shot);
    if (!g.url.startsWith('https://')) {
      const target = new URL(g.url, root);
      assert.ok(target.href.startsWith(root.href));
      present(target.pathname.endsWith('/') ? new URL('index.html', target) : target);
    }
  }
});

test('the cache can be installed from this checkout', () => {
  for (const path of core) present(path === './' ? 'index.html' : path);
});
