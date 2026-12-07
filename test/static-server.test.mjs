import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { resolveInside, startStaticServer } from '../scripts/static-server.mjs';

const parent = await mkdtemp(path.join(tmpdir(), 'arcade-root-'));
const root = path.join(parent, 'jk-arcade');
const sibling = path.join(parent, 'jk-arcade-private');
await mkdir(root);
await mkdir(path.join(root, 'clinkwell'));
await mkdir(sibling);
await writeFile(path.join(root, 'index.html'), 'lobby');
await writeFile(path.join(root, 'clinkwell', 'index.html'), 'coins');
await writeFile(path.join(sibling, 'secret.txt'), 'secret-token');

const server = await startStaticServer(root);
const base = 'http://127.0.0.1:' + server.address().port;

after(async () => {
  server.close();
  await rm(parent, { recursive: true, force: true });
});

test('a file inside the root is served', async () => {
  const response = await fetch(base + '/clinkwell/index.html');
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'coins');
});

test('a directory request serves its index', async () => {
  const response = await fetch(base + '/');
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'lobby');
});

test('a sibling whose name only shares the root prefix is not served', async () => {
  const attack = '/%2e%2e%2fjk-arcade-private/secret.txt';
  assert.equal(resolveInside(root, attack), null);
  const response = await fetch(base + attack);
  assert.equal(response.status, 404);
  assert.equal(await response.text(), '');
});

test('node_modules is not served', async () => {
  await mkdir(path.join(root, 'node_modules'));
  await writeFile(path.join(root, 'node_modules', 'secret.txt'), 'hidden');
  const response = await fetch(base + '/node_modules/secret.txt');
  assert.equal(response.status, 404);
});
