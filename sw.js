const CACHE = 'jk-arcade-v59';
const CORE = [
  'shots/looplings.webp', 'art/covers/looplings.webp', 'art/looplings.webp',
  'shots/tiny-bot-giant-trouble.webp', 'art/covers/tiny-bot-giant-trouble.webp',
  'shots/coinworks.webp', 'art/covers/coinworks.webp',
  'shots/kitebell.webp', 'art/covers/kitebell.webp',
  'shots/wickwake-isles.webp', 'art/covers/wickwake-isles.webp',
  'night-train.html', 'rail.css', 'rail.js', 'rail-engine.js', 'rail-art.js', 'rail-scene.js', 'rail-post.js',
  './', 'index.html', 'launcher.css', 'launcher.js', 'games.json', 'manifest.webmanifest',
  'art/night-train.webp', 'art/mascot.webp',
  'fonts/Bungee-Regular.ttf', 'icons/icon-192.png', 'icons/favicon-48.png', 'icons/apple-touch-icon.png',
  'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png',
  'tideline/fonts/bricolage.woff2',
  'art/agentic-attack.webp', 'art/loose-ends.webp', 'art/jewel-swap.webp', 'art/nap-patch.webp', 'art/vector-tide.webp', 'art/tideline.webp', 'art/clinkwell.webp', 'art/piece-by-pixel.webp', 'art/tumbleverse.webp',
  // Keep both Leadlight campaigns available before the first visit.
  'arcade-kit.mjs', 'leadlight/garden.html', 'leadlight/garden.css',
  'leadlight/', 'leadlight/index.html', 'leadlight/style.css', 'leadlight/favicon.svg',
  ...['main', 'inspect', 'audio', 'board', 'game', 'generator', 'hex', 'levels', 'render', 'rng', 'shapes', 'solver', 'storage',
      'garden', 'garden-art', 'flowers', 'sun']
    .map(name => 'leadlight/src/' + name + '.js'),
  ...[
    'vector-tide', 'tideline', 'squash-merge', 'clinkwell', 'craterwake', 'agentic-attack', 'nap-patch',
    'piece-by-pixel', 'tumbleverse', 'loose-ends', 'jewel-swap', 'shiftworks', 'block-loop-shooter',
    'leadlight', 'grokstone', 'tallywell', 'prism-pop-painter', 'curator-of-impossibilities',
  ].flatMap(id => ['shots/' + id + '.webp', 'art/covers/' + id + '.webp']),
];

self.addEventListener('install', (event) => {
  // A new Cache Storage key can still get last release's fresh HTTP responses.
  const current = CORE.map((file) => new Request(file, { cache: 'no-cache' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(current)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => /^jk-arcade-v\d+$/.test(k) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const path = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (!CORE.includes(path || './')) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(request, { ignoreSearch: true });
        if (hit) return hit;
        if (request.mode === 'navigate') return cache.match('index.html');
        return Response.error();
      }),
  );
});
