const prefix='kitebell-'+self.registration.scope+'-'
const current=prefix+'cf62696b893b5641'
const assets=["THIRD-PARTY.txt","assets/index-CdarsSLB.js","assets/style-CbVPO2Eg.css","fonts/OFL-lilita-one.txt","fonts/OFL-rubik.txt","fonts/lilita-one.woff2","fonts/rubik-600.woff2","fonts/rubik-800.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-512-maskable.png","icons/icon-512.png","index.html","manifest.webmanifest","mark.svg"]
self.addEventListener('install', e=>e.waitUntil(caches.open(current)
  // Revalidate with the server: the HTTP cache may still hold the last release's files.
  .then(cache=>cache.addAll(assets.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate', e=>e.waitUntil(caches.keys()
  .then(names=>Promise.all(names.filter(k=>k.startsWith(prefix)&&k!==current).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim())))
self.addEventListener('fetch', e=>{
  const url=new URL(e.request.url)
  if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope)) return
  const path=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
  if(assets.includes(path)) e.respondWith(caches.open(current).then(async c=>(await c.match(path))||fetch(e.request)))
})
