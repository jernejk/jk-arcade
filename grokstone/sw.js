// A standalone install also works when the arcade launcher has never run.
const CACHE = "grokstone-v4";
const FILES = [
  "./", "index.html", "style.css", "main.js", "logic.js", "duel.js", "road.js",
  "physics.js", "illustration.js", "audio.js", "turnbook.js", "favicon.svg",
  "vendor/matter.min.js", "fonts/calistoga-latin-400-normal.woff2",
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(name => new Request(name, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => /^grokstone-v\d+$/.test(k) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  url.search = "";
  // Navigations can retain #daily or a shared seed in the worker request.
  url.hash = "";
  const scope = self.registration.scope;
  if (event.request.method !== "GET" || !url.href.startsWith(scope) ||
    !FILES.includes(url.href.slice(scope.length) || "./")) return;
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(url.href)) || fetch(event.request)));
});
