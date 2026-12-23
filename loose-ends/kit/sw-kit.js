// The offline worker of a game, copied into its folder. The game's own sw.js sets the list:
//   importScripts('kit/sw-kit.js'); serveGame({name, version, core: […], rest: […], first: […]});
// `core` must be cached before the game counts as installed. `rest` follows in the background.
// `first` matches the cache names of the first edition, less the scope some of them start with.
// `stay` when that edition always asked the network for its page, so everybody already sees the new one.
function serveGame({name, version, core, rest = [], first = [], stay = false}) {
  const scope = self.registration.scope, prefix = 'jk-game:' + scope + name + ':', cacheName = prefix + version;
  const full = file => new URL(file, scope).href;
  const wanted = new Set(['index.html', ...core, ...rest].map(full));
  self.addEventListener('install', event => event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(['index.html', ...core].map(file => new Request(full(file), {cache: 'reload'})));
    await self.skipWaiting();
  })()));
  self.addEventListener('activate', event => event.waitUntil((async () => {
    const keys = await caches.keys();
    let moved = 0;
    for (const key of keys) if (first.some(pattern => pattern.test(key.replace('jk-game:' + scope, '')))) moved += await moveIn(key).catch(() => 0);
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
    // Someone with the first edition open sees it once more from its old cache. Bring them over.
    if (moved && !stay) for (const page of await self.clients.matchAll({type: 'window'})) if (!page.url.startsWith(scope + 'v1/')) page.navigate(page.url).catch(() => {});
  })()));
  // The first edition lives in v1/ now. Whatever it had stored for playing offline moves with it.
  async function moveIn(key) {
    const from = await caches.open(key), home = key.replace(scope, scope + 'v1/'), to = await caches.open(home);
    let moved = 0;
    for (const request of await from.keys()) {
      if (!request.url.startsWith(scope) || request.url.startsWith(scope + 'v1/')) continue;
      const file = scope + 'v1/' + request.url.slice(scope.length), kept = await from.match(request, {ignoreVary: true});
      if (kept && !await to.match(file)) await to.put(file, kept);
      await from.delete(request, {ignoreVary: true});
      moved++;
    }
    if (home !== key) await caches.delete(key);
    return moved;
  }
  let filling = null;
  async function fill() {
    const cache = await caches.open(cacheName);
    for (const file of rest) {
      const url = full(file);
      if (await cache.match(url)) continue;
      try { const got = await fetch(url, {cache: 'reload'}); if (got.ok && !got.redirected) await cache.put(url, got); } catch { return; }
    }
  }
  self.addEventListener('message', event => { if (event.data === 'fill') event.waitUntil(filling ??= fill().finally(() => { filling = null; })); });
  self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    url.search = url.hash = '';
    if (first.length && url.href.startsWith(scope + 'v1/')) {
      // The first edition brings its own worker once it has been opened. Until then this one helps.
      event.respondWith(fetch(event.request).catch(async () => await caches.match(url.href) ?? await caches.match(url.href + 'index.html') ?? Response.error()));
      return;
    }
    const key = url.href === scope ? full('index.html') : url.href;
    if (!wanted.has(key)) return;
    event.respondWith((async () => {
      const cache = await caches.open(cacheName), hit = await cache.match(key);
      if (hit) return ranged(event.request, hit);
      // Ask the server, not the browser's own cache: that one may still hold the release before this.
      const got = await fetch(key, {cache: 'no-cache'}).catch(() => Response.error());
      if (got.status !== 200 || got.redirected) return got;
      cache.put(key, got.clone()).catch(() => {});
      return ranged(event.request, got);
    })());
  });
  // Safari asks for media in pieces and refuses a plain 200.
  async function ranged(request, response) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') ?? '');
    if (!range) return response;
    const body = await response.arrayBuffer(), from = range[1] ? +range[1] : Math.max(0, body.byteLength - +range[2]), to = range[1] && range[2] ? Math.min(+range[2], body.byteLength - 1) : body.byteLength - 1;
    if (from > to) return new Response(null, {status: 416, headers: {'content-range': 'bytes */' + body.byteLength}});
    return new Response(body.slice(from, to + 1), {status: 206, headers: {'content-type': response.headers.get('content-type') ?? '', 'content-range': `bytes ${from}-${to}/${body.byteLength}`, 'content-length': String(to - from + 1), 'accept-ranges': 'bytes'}});
  }
}
