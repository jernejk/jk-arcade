const CACHE = 'tumbleverse-v3'
const FILES = [
  './', 'index.html', 'classic.html', 'starfall.css', 'favicon.svg',
  'fonts/fredoka-latin.woff2', 'fonts/fredoka-latin-ext.woff2',
  'vendor/cannon-es.js',
  ...['game', 'levels', 'physics', 'scene', 'art', 'sound', 'save'].map(name => 'src/' + name + '.js'),
  'assets/audio-x_bOCG79.js',
  'assets/backdrops/canyon.jpg',
  'assets/backdrops/ice.jpg',
  'assets/backdrops/jupiter.jpg',
  'assets/backdrops/mars.jpg',
  'assets/backdrops/meadow.jpg',
  'assets/backdrops/moon.jpg',
  'assets/backdrops/space.jpg',
  'assets/backdrops/station.jpg',
  'assets/backdrops/zen.jpg',
  'assets/Environment-BOnIcl7D.js',
  'assets/fx-NAPZxoVw.js',
  'assets/index-BCvSZ4-c.js',
  'assets/index-CJOMtDL1.css',
  'assets/models/anchor_stone.glb',
  'assets/models/anvil.glb',
  'assets/models/balloon.glb',
  'assets/models/banner_pole.glb',
  'assets/models/barrel_explosive.glb',
  'assets/models/bomb.glb',
  'assets/models/cannon.glb',
  'assets/models/fan.glb',
  'assets/models/magnet.glb',
  'assets/models/pedestal.glb',
  'assets/models/platform_slab.glb',
  'assets/models/rock_round.glb',
  'assets/models/tnt_crate.glb',
  'assets/models/tree_round.glb',
  'assets/models/truck.glb',
  'assets/textures/grass.jpg',
  'assets/textures/marssand.jpg',
  'assets/textures/regolith.jpg',
  'assets/textures/sand.jpg',
  'assets/textures/snow.jpg',
  'assets/ui/card-bridge.jpg',
  'assets/ui/card-cosmos.jpg',
  'assets/ui/card-knockdown.jpg',
  'assets/ui/card-sandbox.jpg',
  'assets/ui/card-smash.jpg',
  'assets/ui/card-zen.jpg',
  'assets/ui/logo.png',
  'assets/ui/menu-bg.jpg',
]

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(key => /^tumbleverse-v\d+$/.test(key) && key !== CACHE)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()))
})
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  const url = new URL(request.url)
  url.search = url.hash = ''
  const file = url.href.slice(self.registration.scope.length) || './'
  if (!FILES.includes(file)) return
  event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(url.href)) || fetch(request)))
})
