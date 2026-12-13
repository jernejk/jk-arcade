/** Offline cache for a visited Clinkwell cabinet. */
const CACHE = 'clinkwell-static-v12';
const ROOT = new URL('./', self.location.href);
const FILES = [
  './',
  'index.html', 'pinball.html', 'pinball.css', '../arcade-kit.mjs',
  'style.css',
  'favicon.svg',
  'sw.js',
  '../fonts/Bungee-Regular.ttf',
  ...['economy', 'classic', 'classic-session', 'levels', 'physics', 'save', 'session', 'sprites', 'render', 'audio', 'main', 'trials', 'tricks', 'trick-ui', 'moon', 'moon-art', 'pinball', 'ball-save', 'mint-art', 'mint'].map(
    (name) => 'src/' + name + '.js',
  ),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // Revalidate even fresh HTTP cache entries from the previous release.
      .then((cache) => cache.addAll(FILES.map((file) => new Request(new URL(file, ROOT), { cache: 'no-cache' }))))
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
