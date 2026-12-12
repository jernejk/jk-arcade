// Opening a window directly should also work on the next trip offline.
const CACHE='leadlight-v2';
const files=['./','index.html','favicon.svg','style.css','garden.html','garden.css','../arcade-kit.mjs',
  ...['main','inspect','audio','board','game','generator','hex','levels','render','rng','shapes','solver','storage',
    'sun','garden','garden-art','flowers'].map(n=>'src/'+n+'.js')];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE)
  .then(cache=>cache.addAll(files.map(file=>new Request(file,{cache:'no-cache'}))))
  .then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys.filter(k=>k.startsWith('leadlight-v') && k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET') return;
  event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(event.request,{ignoreSearch:true})||fetch(event.request)));
});
