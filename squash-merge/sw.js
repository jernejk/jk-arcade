// Offline cache for Squash & Merge (FEEL lane, PWA).
// Keep VERSION in sync with the sm-build meta tag and add new Key Pals files to PRECACHE.
// Install fails unless every entry is cached, so a worker that controls a
// page can always start the game offline.
//
// One build per page: while this worker is in charge, every page it serves gets this build's own shell and this
// build's own files, online or not. A newer deploy never mixes in: its HTML would otherwise name unhashed `shared/`,
// `fonts/` and `icons/` URLs that this cache answers with this build's bytes.
//
// Updates: a new version installs beside the old one and waits. It takes over when no page still runs the old build
// (the browser's own rule), or earlier when the one page open asks at a safe point (boot, title entry, title back in
// view: see platform/pwa.ts) and is the only page in this scope: that page holds its title and reloads into the new
// build. Only then are this scope's older caches deleted. Cache names carry the registration scope, so two games on one origin never delete each
// other's caches.
const VERSION = 'kp-20261212-3';
const PRECACHE = ["./classic.js","./classic.css","./pals-rules.js","./pals-art.js","./pals.js","./pals.css","./desk.svg","./icons/icon-512.png","./icons/icon-maskable-512.png","./assets/BitmapFont-BxQOEZU1.js","./assets/browserAll-xBdsuZCv.js","./assets/CanvasRenderer-pspx01np.js","./assets/debug-VHF4frCG.js","./assets/entry-BeKto7-C.css","./assets/entry-zc6tzKQj.js","./assets/Filter-C9V5uxkb.js","./assets/getTexelRangeRects-DChlUFCx.js","./assets/index-DyZGv99R.js","./assets/index-uEl9LJo5.css","./assets/kit-K05IHqVn.js","./assets/levelgen.worker-C0GNuQdR.js","./assets/levels-BmqFqeyb.js","./assets/RenderTargetSystem-DEaXtYe0.js","./assets/swatch-DNkRnQ-y.js","./assets/WebGLRenderer-CWNK8Axa.js","./assets/WebGPURenderer-DQqTGZHu.js","./assets/webworkerAll-CyqANNuZ.js","./fonts/jetbrains-mono-500.woff2","./fonts/jetbrains-mono-700.woff2","./fonts/lilita-one.woff2","./fonts/rubik-600.woff2","./fonts/rubik-800.woff2","./icons/apple-touch-icon.png","./icons/favicon-48.png","./icons/icon-192.png","./","./manifest.webmanifest","./sfx/buzz.mp3","./sfx/clack-a.mp3","./sfx/clack-b.mp3","./sfx/clang.mp3","./sfx/click-a.mp3","./sfx/click-b.mp3","./sfx/click-c.mp3","./sfx/CREDITS.md","./sfx/flap.mp3","./sfx/flip.mp3","./sfx/glock-c7.mp3","./sfx/ka.mp3","./sfx/keyup.mp3","./sfx/lift-a.mp3","./sfx/lift-b.mp3","./sfx/marimba-c4.mp3","./sfx/marimba-c6.mp3","./sfx/marimba-f5.mp3","./sfx/marimba-g4.mp3","./sfx/pop.mp3","./sfx/rewind.mp3","./sfx/runner.mp3","./sfx/seat-a.mp3","./sfx/seat-b.mp3","./sfx/slam.mp3","./sfx/thump-a.mp3","./sfx/thump-b.mp3","./sfx/tock-a.mp3","./sfx/tock-b.mp3","./sfx/vibes-c5.mp3","./sfx/whir.mp3","./sfx/zip.mp3","./shared/heroes/hero-claude.webp","./shared/heroes/hero-codex.webp","./shared/heroes/hero-copilot.webp","./shared/heroes/hero-gemini.webp","./shared/heroes/hero-grok.webp","./shared/heroes/hero-muse.webp","./shared/heroes/hero-t3.webp","./shared/title-plate.webp","./shared/worm/head-calm.webp"];
const scopePath = new URL(self.registration.scope).pathname;
const PREFIX = `squash-merge:${scopePath}:`;
const CACHE = `${PREFIX}${VERSION}`;
const STATIC = /^(assets|fonts|shared|icons)\//;

const relative = (url) => (url.pathname.startsWith(scopePath) ? url.pathname.slice(scopePath.length) : url.pathname.replace(/^\//, ''));
// This build's own files, by path. Their cached copies are this build's and are never overwritten at runtime: the
// network may already serve a newer build, whose HTML would point at chunks this cache doesn't have.
const PRECACHED = new Set(PRECACHE.map((u) => new URL(u, self.registration.scope).pathname));

self.addEventListener('install', (event) => {
  // addAll rejects if any request fails, which fails the install: never a half-filled cache.
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  // Runs only once no page uses an older worker, so its caches are safe to drop. claim() takes the pages of a first install.
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Messages from the page (platform/pwa.ts), each answered on the MessageChannel port it sends:
//   { t: 'sm-build' }      → this worker's VERSION (the page compares it with its own build id);
//   { t: 'sm-take-over' }  → true when the asking page is the only one open in this scope, and this waiting worker
//                            then takes over (nothing else runs the old build, so nothing can be left with its files
//                            gone); false otherwise, and nothing changes.
self.addEventListener('message', (event) => {
  const port = event.ports?.[0];
  const t = typeof event.data === 'string' ? event.data : event.data?.t;
  if (t === 'sm-build') {
    port?.postMessage(VERSION);
    return;
  }
  if (t !== 'sm-take-over') return;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
      const here = all.filter((c) => new URL(c.url).pathname.startsWith(scopePath));
      const alone = here.length <= 1;
      port?.postMessage(alone);
      if (!alone) return undefined;
      return self.skipWaiting();
    }),
  );
});

// The game's own page: this build's precached shell (any query, e.g. `?debug`), so its HTML and every file it names
// come from one build. The network answers only when the shell isn't cached.
const SHELL = new Set([scopePath, `${scopePath}index.html`]);

async function shell(request) {
  const cache = await caches.open(CACHE);
  const cached = (await cache.match('./')) ?? (await cache.match('index.html'));
  if (cached) return cached;
  return fetch(request);
}

// This build's own files: always this build's bytes.
async function own(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
  return cached ?? fetch(request);
}

// Anything else in scope (runtime extras): the network's answer; offline, a copy kept from an earlier answer. Only
// runtime extras (never a document, never a precached path) are written into this build's cache.
async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(request);
    const own = request.mode === 'navigate' || request.destination === 'document' || PRECACHED.has(new URL(request.url).pathname);
    if (res.ok && !own) cache.put(request, res.clone());
    return res;
  } catch {
    const cached = (await cache.match(request, { ignoreSearch: true, ignoreVary: true })) ?? (request.mode === 'navigate' ? await cache.match('./') : undefined);
    if (cached) return cached;
    throw new Error('offline');
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
  if (cached) return cached;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(scopePath)) return;
  if (request.mode === 'navigate' && SHELL.has(url.pathname)) event.respondWith(shell(request));
  else if (PRECACHED.has(url.pathname)) event.respondWith(own(request));
  else event.respondWith(STATIC.test(relative(url)) ? cacheFirst(request) : networkFirst(request));
});
