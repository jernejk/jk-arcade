// Only the game files in this snapshot belong to this worker.
const scope = self.registration.scope
const prefix = 'jk-vector-tide:' + scope + ':'

// BEGIN GENERATED ASSETS
const appVersion = '78e2580464f50dc35afe822a'
const appFiles = [
  "README.md",
  "THREE-LICENSE.txt",
  "audio.mjs",
  "bridge-glow.mjs",
  "bridge-shows.mjs",
  "cities.mjs",
  "city-asg-citadel.mjs",
  "city-asg-halls.mjs",
  "city-asg-life.mjs",
  "city-asg-river.mjs",
  "city-asg-tree.mjs",
  "city-asgard.mjs",
  "city-atl-canals.mjs",
  "city-atl-life.mjs",
  "city-atl-palace.mjs",
  "city-atl-rays.mjs",
  "city-atl-reef.mjs",
  "city-atl-ruins.mjs",
  "city-atl-voyage.mjs",
  "city-atlantis.mjs",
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
  "city-chongqing.mjs",
  "city-cq-carp.mjs",
  "city-cq-craft.mjs",
  "city-cq-dragon.mjs",
  "city-cq-heights.mjs",
  "city-cq-kitchen.mjs",
  "city-cq-silhouette.mjs",
  "city-cq-transit.mjs",
  "city-cq-wharves.mjs",
  "city-geometry.mjs",
  "city-maribor.mjs",
  "city-mb-campus.mjs",
  "city-mb-lent.mjs",
  "city-mb-stadium.mjs",
  "city-mel-arts.mjs",
  "city-mel-banks.mjs",
  "city-mel-lanes.mjs",
  "city-mel-oval.mjs",
  "city-mel-square.mjs",
  "city-mel-trams.mjs",
  "city-mel-yarra.mjs",
  "city-melbourne.mjs",
  "city-myth-gates.mjs",
  "city-sf-bell.mjs",
  "city-sf-civic.mjs",
  "city-sf-harbor.mjs",
  "city-sf-land.mjs",
  "city-sf-life.mjs",
  "city-sf-park.mjs",
  "city-sf-ridge.mjs",
  "city-sf-skyline.mjs",
  "city-sf.mjs",
  "city-skyline.mjs",
  "city-syd-bridge.mjs",
  "city-syd-coast.mjs",
  "city-syd-fair.mjs",
  "city-syd-garden.mjs",
  "city-syd-land.mjs",
  "city-syd-rocks.mjs",
  "city-syd-skyline.mjs",
  "city-syd-surf.mjs",
  "city-syd-water.mjs",
  "city-sydney.mjs",
  "city-tokyo.mjs",
  "city-valley-gateway.mjs",
  "city-valley-strip.mjs",
  "city-valley.mjs",
  "city-wak-falls.mjs",
  "city-wak-gardens.mjs",
  "city-wak-land.mjs",
  "city-wak-towers.mjs",
  "city-wak-wild.mjs",
  "city-wakanda.mjs",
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
  "festival-bne-lights.mjs",
  "festival-brisbane.mjs",
  "festival-celje.mjs",
  "festival-coast.mjs",
  "festival-maribor.mjs",
  "festival-mb-band.mjs",
  "festival-mb-parade.mjs",
  "festival-mb-sky.mjs",
  "festival-myth.mjs",
  "festival-shows.mjs",
  "festival-wakanda.mjs",
  "festival.css",
  "festival.mjs",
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
  "music/PACIFIC.md",
  "music/SECOND-SET.md",
  "myth-sky.mjs",
  "photo.css",
  "photo.mjs",
  "picker.css",
  "picker.mjs",
  "pip.mjs",
  "postcard.mjs",
  "power.mjs",
  "race.mjs",
  "radio.mjs",
  "relay-arches.mjs",
  "relay-ui.mjs",
  "relay.mjs",
  "render.mjs",
  "river-brisbane.mjs",
  "river-slovenia.mjs",
  "river-tokyo.mjs",
  "river-wild.mjs",
  "route-asgard.mjs",
  "route-atlantis.mjs",
  "route-chongqing.mjs",
  "route-melbourne.mjs",
  "route-sf.mjs",
  "route-sydney.mjs",
  "route-wakanda.mjs",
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
const musicVersion = '36585afac09cfef19b9c205c'
const musicFiles = [
  "music/asgard.mp3",
  "music/atlantis.mp3",
  "music/brisbane.mp3",
  "music/canyon.mp3",
  "music/celje.mp3",
  "music/chongqing.mp3",
  "music/circuit.mp3",
  "music/clock.mp3",
  "music/cloud.mp3",
  "music/festival.mp3",
  "music/frost.mp3",
  "music/haven.mp3",
  "music/lagoon.mp3",
  "music/maribor.mp3",
  "music/melbourne.mp3",
  "music/sf.mp3",
  "music/sydney.mp3",
  "music/tokyo.mp3",
  "music/valley.mp3",
  "music/wakanda.mp3"
]
const musicHashes = {
  "music/asgard.mp3": "3fdaa305c5c4fd99fea87eeba32005118789e14274a2568c13a36f9665fe98a4",
  "music/atlantis.mp3": "dbf75d2cb29c0d0c44f8d3d1338cb92f0b41d0b3b8eec9f4ba85a3cac6275cc2",
  "music/brisbane.mp3": "4142d2447dbc213ae78b6a34785511977dede4e9b2387d9e547bc4c93a58c9b8",
  "music/canyon.mp3": "a982f61d7bee8c1f867fddc727aaf7be6e0ff8f71a868dfc9bc67d45b585b892",
  "music/celje.mp3": "406ec8fb7308f622ac35d46df6be7b615c303043c442a2f249be81661138eb76",
  "music/chongqing.mp3": "0c9fc7f79d810d1a40db2478545ae4172e677c1057ad824f868bc60c68ce4a38",
  "music/circuit.mp3": "ccdadb7fb9fe4f594790a190fdf737c7df2eb23ca7c2657099c28328ae2406c6",
  "music/clock.mp3": "a60d5b8523b1696f3be8dbc223f6700669f5354152b828e8c3a55d4c81af91d6",
  "music/cloud.mp3": "aebaa2c6b12a11fc23115f16a62c0f64ecd8aba15bee688cdbe58b041cbc8a6b",
  "music/festival.mp3": "55f11cda054b238f239565303c09b521dbc8b2e30b16894ac81a2af90e81790f",
  "music/frost.mp3": "825173b18e35cd4a57ffeeab7a4abeb51370e11df13b6004d4d5fbcb24616d68",
  "music/haven.mp3": "49179e69203ffb28dd14dbfab8cda09e24246a6a0cf7d7869181250d18b35787",
  "music/lagoon.mp3": "ecf3131d3fc1c2a52b759ca46cc4dd50ab63e9f4f0500813f4302b8f04646666",
  "music/maribor.mp3": "4ade5225510f9b3e80850e3f7b29727c131cef7821bf89742251d51d15e515f7",
  "music/melbourne.mp3": "6f34f69959cc3eea0b6fef810dd18fea09c1509091eaccb2ec16d97aa24b2f5c",
  "music/sf.mp3": "6e2f16622f62e1af6e0f02deb119c627514c967781ca8cfa23d7f03abd693e5b",
  "music/sydney.mp3": "c0153cffda37fdcc2f20f2e609fd1b6c508ed79b8f4c50e3c3b8a1f14ec18203",
  "music/tokyo.mp3": "dca67c58ecf631979f53ddd4496cc1e9364ff0ab7e4aff42855974e8db363ade",
  "music/valley.mp3": "67ae1d80118b5ece6669debe9b71355a4e2eec538181d73157ac425e01271cb2",
  "music/wakanda.mp3": "15b324c5e5ebfdfacbd763f41bba118317148c3551ba366b725c76fcf020a1c8"
}
// END GENERATED ASSETS

const app = prefix + 'app-' + appVersion
const music = prefix + 'music-' + musicVersion
const files = new Map()
for (const file of appFiles) files.set(new URL(file, scope).href, app)
for (const file of musicFiles) files.set(new URL(file, scope).href, music)
const current = new Set(files.values())

// Changes to one arrangement should not cost a phone the whole album.
// A previous worker knew the digest of its album but not the individual
// songs, so verify each whole recording against this release before reuse.
async function reuseTrack(previous, cache, url) {
  if (!previous || !self.crypto?.subtle) return false
  const expected = musicHashes[url.slice(scope.length)]
  let old, data
  try {
    old = await caches.match(url, { cacheName: previous, ignoreVary: true })
    if (!old || old.status !== 200 || !expected) return false
    data = await old.clone().arrayBuffer()
  } catch {
    // A truncated or evicted entry is a cache miss, not an install failure.
    return false
  }
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
  if (!digest.every((byte, i) => byte === parseInt(expected.slice(2*i, 2*i+2), 16))) return false
  await cache.put(url, old)
  return true
}

async function precache() {
  if (!appFiles.includes('index.html')) throw new Error('Missing Vector Tide entry point')
  const existing = await caches.keys()
  const previous = existing.find(name => name !== music && name.startsWith(prefix)
    && /^music-[a-f0-9]{24}$/.test(name.slice(prefix.length)))
  try {
    // A code-only release reuses the soundtrack. Fetch whole tracks, never
    // the partial responses a media element may already have requested.
    for (const name of current) {
      const cache = await caches.open(name)
      const stored = new Set((await cache.keys()).map(request => request.url))
      const missing = []
      for (const [url, owner] of files) {
        if (owner === name && !stored.has(url)) {
          if (name === music && await reuseTrack(previous, cache, url)) continue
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
