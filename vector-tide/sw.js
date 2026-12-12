// Only the game files in this snapshot belong to this worker.
const scope = self.registration.scope
const prefix = 'jk-vector-tide:' + scope + ':'

// BEGIN GENERATED ASSETS
const appVersion = 'dce82d3e1c1999649164b045'
const appFiles = [
  "README.md",
  "THREE-LICENSE.txt",
  "audio.mjs",
  "bridge-glow.mjs",
  "bridge-shows.mjs",
  "cities.mjs",
  "city-bne-bank.mjs",
  "city-bne-cbd.mjs",
  "city-bne-detail.mjs",
  "city-bne-gardens.mjs",
  "city-bne-point.mjs",
  "city-bne-wharves.mjs",
  "city-bridges.mjs",
  "city-brisbane.mjs",
  "city-celje-streets.mjs",
  "city-celje.mjs",
  "city-chermside-bus.mjs",
  "city-chermside-centre.mjs",
  "city-chermside-cinema.mjs",
  "city-chermside-park.mjs",
  "city-chermside.mjs",
  "city-geometry.mjs",
  "city-maribor.mjs",
  "city-mb-campus.mjs",
  "city-mb-lent.mjs",
  "city-mb-stadium.mjs",
  "city-skyline.mjs",
  "city-tokyo.mjs",
  "city-valley-gateway.mjs",
  "city-valley-strip.mjs",
  "city-valley.mjs",
  "clock-district.mjs",
  "clock-fair.mjs",
  "clock-gates.mjs",
  "clock-skyline.mjs",
  "clock-stops.mjs",
  "clock.mjs",
  "controls.css",
  "controls.mjs",
  "exo-2-LICENSE.txt",
  "exo-2.woff2",
  "future-circuit.mjs",
  "future-cloud.mjs",
  "future-forms.mjs",
  "future-haven.mjs",
  "future-nexus.mjs",
  "future-prism.mjs",
  "future.mjs",
  "fx.mjs",
  "guide.css",
  "hitchhiker.mjs",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-48.png",
  "icons/icon-512.png",
  "icons/icon.svg",
  "icons/maskable-192.png",
  "icons/maskable-512.png",
  "index.html",
  "install.mjs",
  "instruments.mjs",
  "item-fx.mjs",
  "living.mjs",
  "main.mjs",
  "manifest.webmanifest",
  "merge.mjs",
  "mirror.mjs",
  "music/ALPINE.md",
  "music/MUSIC.md",
  "music/OPEN-MUSIC.md",
  "music/SECOND-SET.md",
  "photo.css",
  "photo.mjs",
  "pip.mjs",
  "postcard.mjs",
  "power.mjs",
  "race.mjs",
  "radio.mjs",
  "render.mjs",
  "river-brisbane.mjs",
  "river-slovenia.mjs",
  "river-tokyo.mjs",
  "river-wild.mjs",
  "ships.mjs",
  "space-grotesk-LICENSE.txt",
  "space-grotesk.woff2",
  "style.css",
  "three.core.mjs",
  "three.mjs",
  "tour-brisbane.mjs",
  "tour-camera.mjs",
  "tour-guide.mjs",
  "tour-horizons.mjs",
  "tour-world.mjs",
  "tour.css",
  "tracks.mjs",
  "wakes.mjs",
  "water.mjs",
  "wild-canyon.mjs",
  "wild-forge.mjs",
  "wild-frost.mjs",
  "wild-lagoon.mjs",
  "wild-shapes.mjs",
  "wild-stone.mjs",
  "wild.mjs",
  "world.mjs"
]
const musicVersion = '4c4788f3c9e53708c84f5462'
const musicFiles = [
  "music/brisbane.mp3",
  "music/canyon.mp3",
  "music/celje.mp3",
  "music/circuit.mp3",
  "music/clock.mp3",
  "music/cloud.mp3",
  "music/frost.mp3",
  "music/haven.mp3",
  "music/lagoon.mp3",
  "music/maribor.mp3",
  "music/tokyo.mp3",
  "music/valley.mp3"
]
// END GENERATED ASSETS

const app = prefix + 'app-' + appVersion
const music = prefix + 'music-' + musicVersion
const files = new Map()
for (const file of appFiles) files.set(new URL(file, scope).href, app)
for (const file of musicFiles) files.set(new URL(file, scope).href, music)
const current = new Set(files.values())

async function precache() {
  if (!appFiles.includes('index.html')) throw new Error('Missing Vector Tide entry point')
  const existing = await caches.keys()
  try {
    // A code-only release reuses the soundtrack. Fetch whole tracks, never
    // the partial responses a media element may already have requested.
    for (const name of current) {
      const cache = await caches.open(name)
      const stored = new Set((await cache.keys()).map(request => request.url))
      const missing = []
      for (const [url, owner] of files) {
        if (owner === name && !stored.has(url)) {
          missing.push(new Request(url, { cache: 'reload', redirect: 'error' }))
        }
      }
      if (missing.length) await cache.addAll(missing)
    }
  } catch (error) {
    // Leave the active release intact even if a new track failed to load.
    for (const name of current) if (!existing.includes(name)) await caches.delete(name)
    throw error
  }
  await self.skipWaiting()
}

self.addEventListener('install', event => event.waitUntil(precache()))

async function activate() {
  for (const name of await caches.keys()) {
    if (current.has(name) || !name.startsWith(prefix)) continue
    if (/^(app|music)-[a-f0-9]{24}$/.test(name.slice(prefix.length))) await caches.delete(name)
  }
  await self.clients.claim()
}

self.addEventListener('activate', event => event.waitUntil(activate()))

// WebKit probes the first two bytes, then seeks with single byte ranges.
// Slice the decoded blob so offsets and lengths describe the actual payload.
async function audioResponse(hit, range) {
  const headers = new Headers(hit.headers)
  headers.set('Accept-Ranges', 'bytes')
  headers.set('Content-Type', 'audio/mpeg')
  if (headers.has('Content-Encoding')) headers.delete('Content-Length')
  headers.delete('Content-Encoding')
  const match = range && /^bytes=(\d*)-(\d*)$/i.exec(range.trim())
  if (!match) return new Response(hit.body, { headers })

  const body = await hit.blob()
  const size = body.size
  const [, first, last] = match
  const start = first ? Number(first) : Math.max(0, size - Number(last))
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1
  if (start > end || start >= size) {
    headers.set('Content-Range', 'bytes */' + size)
    headers.set('Content-Length', '0')
    return new Response(null, { status: 416, headers })
  }
  headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(body.slice(start, end + 1), { status: 206, headers })
}

async function serve(request, url, name) {
  const hit = await caches.match(url, { cacheName: name, ignoreVary: true })
  if (!hit) return fetch(request)
  return name === music ? audioResponse(hit, request.headers.get('Range')) : hit
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  const url = new URL(request.url)
  url.search = ''
  url.hash = ''
  if (url.href === scope) url.pathname += 'index.html'
  const name = files.get(url.href)
  if (name) event.respondWith(serve(request, url.href, name))
})
