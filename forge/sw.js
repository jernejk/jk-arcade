'use strict';

const scope = self.registration.scope;
const prefix = 'forge-player:' + scope + ':';
const version = prefix + 'v1';
const shell = ['index.html', 'player.css', 'engine.js', 'sky.js', 'player.js', 'mark.svg']
  .map(name => new URL(name, scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll(shell.map(url => new Request(url, {
      cache: 'reload', credentials: 'omit', redirect: 'error'
    })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== version)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.hash = '';
  const asset = url.href === scope ? shell[0] : url.href;
  if (!shell.includes(asset)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    return (await cache.match(asset)) || fetch(asset);
  })());
});
