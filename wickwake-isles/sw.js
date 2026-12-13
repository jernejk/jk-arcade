const version='wickwake-254d470d7d1030e0'
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(["./","180.png","192.png","512.png","THREE-LICENSE.txt","index.html","manifest.webmanifest","assets/index-Cf0DV36C.js","assets/index-hU4_VCbN.css"]))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('wickwake-')&&k!==version).map(k=>caches.delete(k))))))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET')e.respondWith(caches.open(version).then(async c=>(await c.match(e.request,{ignoreSearch:true,ignoreVary:true}))||fetch(e.request)))
})
