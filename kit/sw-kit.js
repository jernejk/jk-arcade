// The offline worker of a game, copied into its folder. The game's own sw.js sets the list:
//   importScripts('kit/sw-kit.js'); serveGame({name, version, core: […], rest: […], forget: […]});
// `core` must be cached before the game counts as installed. `rest` follows in the background.
function serveGame({name, version, core, rest = [], forget = [], takeOver = false}) {
  const scope = self.registration.scope, prefix = 'jk-game:' + scope + name + ':', cacheName = prefix + version;
  const full = file => new URL(file, scope).href;
  const wanted = new Set(['index.html', ...core, ...rest].map(full));
  self.addEventListener('install', event => event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(['index.html', ...core].map(file => new Request(full(file), {cache: 'reload'})));
    await self.skipWaiting();
  })()));
  self.addEventListener('activate', event => event.waitUntil((async () => {
    // The first edition keeps its own worker and cache in v1/.
    const keys = await caches.keys(), old = keys.filter(key => key !== cacheName && !key.includes(scope + 'v1/') && (key.startsWith(prefix) || forget.some(pattern => pattern.test(key))));
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
    // Someone with the first edition open sees it once more from its old cache. Bring them over.
    if (takeOver && old.some(key => !key.startsWith(prefix) || forget.some(pattern => pattern.test(key)))) {
      for (const page of await self.clients.matchAll({type: 'window'})) if (!new URL(page.url).pathname.includes('/v1/')) page.navigate(page.url).catch(() => {});
    }
  })()));
  let filling = null;
  async function fill() {
    const cache = await caches.open(cacheName);
    for (const file of rest) {
      const url = full(file);
      if (await cache.match(url)) continue;
      try { const got = await fetch(url); if (got.ok) await cache.put(url, got); } catch { return; }
    }
  }
  self.addEventListener('message', event => { if (event.data === 'fill') event.waitUntil(filling ??= fill().finally(() => { filling = null; })); });
  self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    url.search = url.hash = '';
    const key = url.href === scope ? full('index.html') : url.href;
    if (!wanted.has(key)) return;
    event.respondWith((async () => {
      const cache = await caches.open(cacheName), hit = await cache.match(key);
      if (hit) return ranged(event.request, hit);
      const got = await fetch(event.request).catch(() => Response.error());
      if (got.status === 200) cache.put(key, got.clone()).catch(() => {});
      return got;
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
