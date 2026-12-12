// This cache is independent of the arcade launcher and lives under this game's scope.
const VERSION = 'tideline-4';
const CACHE_PREFIX = 'jk-tideline:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + VERSION;
const ASSETS = ['index.html','icon.svg','sea.css','post.css','sea.js','bottle.js','tokens.js','horizon.js','ink.js','journal.js','post.js','game.js','fonts/bricolage.woff2'];
const files = new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(store=>store.addAll(ASSETS.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(names=>Promise.all(names.filter(k=>k.startsWith(CACHE_PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event=>{
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = '';
  url.hash = '';
  if (url.href === self.registration.scope) url.pathname += 'index.html';
  if (!files.has(url.href)) return;
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(url.href)).then(hit=>hit || fetch(req)));
});
