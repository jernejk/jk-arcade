// A game supplies its own complete, relative asset list. Each registration
// only handles files in its manifest and cleans up its own previous versions.
function installGame(name,version,files) {
  const scope=self.registration.scope;
  const prefix='jk-game:'+scope+name+':';
  const cacheName=prefix+version;
  const urls=new Set(['index.html',...files].map(file=>new URL(file,scope).href));
  self.addEventListener('install',event=>event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })()));
  self.addEventListener('activate',event=>event.waitUntil((async()=>{
    const old=(await caches.keys()).filter(key=>key.startsWith(prefix)&&key!==cacheName);
    await Promise.all(old.map(key=>caches.delete(key)));
    await self.clients.claim();
  })()));
  self.addEventListener('fetch',event=>{
    if(event.request.method!=='GET') return;
    const url=new URL(event.request.url);
    url.search='';
    url.hash='';
    const key=url.href===scope?scope+'index.html':url.href;
    if(!urls.has(key)) return;
    event.respondWith((async()=>{
      const cache=await caches.open(cacheName);
      return (await cache.match(key)) || fetch(event.request);
    })());
  });
}
