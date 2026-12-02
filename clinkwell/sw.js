/** Offline cache for a visited Clinkwell cabinet. */
const CACHE = 'clinkwell-static-v3';
const ROOT = new URL('./', self.location.href);
const FILES = [
  './',
  'index.html',
  'style.css',
  'favicon.svg',
  'sw.js',
  '../fonts/Bungee-Regular.ttf',
  ...['economy', 'classic', 'classic-session', 'levels', 'physics', 'save', 'session', 'sprites', 'render', 'audio', 'main'].map(
    (name) => 'src/' + name + '.js',
  ),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new URL(file, ROOT).href)))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key.startsWith('clinkwell-static-') && key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== ROOT.origin) return;
  if (!FILES.some((file) => new URL(file, ROOT).pathname === url.pathname)) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      return hit || fetch(req);
    }),
  );
});
