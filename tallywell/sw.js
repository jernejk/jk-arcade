const CACHE = 'jk-tallywell-v3';
const FILES = [
  './', 'index.html', 'style.css', 'manifest.webmanifest',
  'assets/icon.svg', 'assets/apple-touch-icon.png', 'assets/grain.svg',
  ...['main', 'board', 'levels', 'creek', 'seeds', 'progress', 'notes', 'audio', 'stones', 'landscape']
    .map(name => 'src/' + name + '.js'),
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => /^jk-tallywell-v\d+$/.test(key) && key !== CACHE)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(CACHE).then(async cache =>
    await cache.match(request, { ignoreSearch: true }) || fetch(request)));
});
