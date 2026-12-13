const version='wickwake-f0bb9847fa8e2fba'
// Revalidate with the server: the HTTP cache may still hold the last release's files.
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(["./","180.png","192.png","512.png","THREE-LICENSE.txt","index.html","manifest.webmanifest","assets/index-Cf0DV36C.js","assets/index-hU4_VCbN.css"].map(f=>new Request(f,{cache:'no-cache'}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith('wickwake-')&&k!==version).map(k=>caches.delete(k)))
 // Take over the game path from the parent arcade worker on the first visit.
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET')e.respondWith(caches.open(version).then(async c=>(await c.match(e.request,{ignoreSearch:true,ignoreVary:true}))||fetch(e.request)))
})
