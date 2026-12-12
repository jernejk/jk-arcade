// Jewel Swap only. Bump on any change, including the editable game scripts.
const VERSION = 'picture-studio-6';
const CACHE = 'jewel-swap-' + VERSION;
const PRECACHE = [
  './', './index.html', './classic.html', './mothlight.html', './manifest.webmanifest',
  './apple-touch-icon.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './icon-maskable.svg', './icon.svg', './assets/index-DYiuu1Jk.js', './assets/index-DrR_EpMN.css',
  './gems.js', './garden.js', './flight.js', './night.css', './light.js', './moth.svg',
  './classic.js', './classic.css', './guides.js', './postcard.js', './fonts/bricolage.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(PRECACHE.map(file => new Request(file, {cache:'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => /^jewel-swap-(?:[a-f0-9]{12}|(?:mothlight|picture-studio)-\d+)$/.test(key) && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req=e.request, url=new URL(req.url);
  if(req.method!=='GET' || !url.href.startsWith(self.registration.scope))return;
  const file='./'+url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if(!PRECACHE.includes(file))return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(req.mode==='navigate'){
      try{
        const res=await fetch(req);
        if(res.ok)return res;
      }catch{}
    }
    return (await cache.match(req,{ignoreSearch:true,ignoreVary:true})) || fetch(req);
  })());
});
