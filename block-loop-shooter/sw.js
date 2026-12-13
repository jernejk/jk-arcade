const CACHE = 'switchyard-v7';
const files = ['./','index.html','classic.html','assets/index-DYHAYWJL.js','assets/index-BvcN6C6o.css',
  'switchyard.css','src/main.mjs','src/switchyard.mjs','src/art.mjs','src/lines.mjs','src/dispatch.mjs',
  '../arcade-kit.mjs','../fonts/Bungee-Regular.ttf'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE)
  .then(cache=>cache.addAll(files.map(file=>new Request(file,{cache:'no-cache'}))))
  .then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys.filter(k=>k.startsWith('switchyard-v') && k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET') return;
  event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(event.request,{ignoreSearch:true})||fetch(event.request)));
});
