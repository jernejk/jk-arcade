// Only the game files in this snapshot belong to this worker.
const scope = self.registration.scope
const prefix = 'jk-vector-tide:' + scope + ':'

// BEGIN GENERATED ASSETS
const appVersion = '8cd5e4b84c8eb56718c4bf7d'
const appFiles = [
  "README.md",
  "THREE-LICENSE.txt",
  "air.mjs",
  "audio.mjs",
  "backstage.mjs",
  "bolts.mjs",
  "breach.mjs",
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
  "city-signs.mjs",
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
  "city-valley-air.mjs",
  "city-valley-airfield.mjs",
  "city-valley-bites.mjs",
  "city-valley-bots.mjs",
  "city-valley-disco.mjs",
  "city-valley-folk.mjs",
  "city-valley-gateway.mjs",
  "city-valley-kit.mjs",
  "city-valley-machines.mjs",
  "city-valley-neon.mjs",
  "city-valley-port.mjs",
  "city-valley-return.mjs",
  "city-valley-screens.mjs",
  "city-valley-shops.mjs",
  "city-valley-skyline.mjs",
  "city-valley-strip.mjs",
  "city-valley-works.mjs",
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
  "clouds.mjs",
  "controls.css",
  "controls.mjs",
  "crowd.mjs",
  "doom-ascent.mjs",
  "doom-battleworld-assembly.mjs",
  "doom-cast-forms.mjs",
  "doom-cast-slab.mjs",
  "doom-cavern.mjs",
  "doom-characters.mjs",
  "doom-detour.mjs",
  "doom-distant-battle.mjs",
  "doom-drive.mjs",
  "doom-effects.mjs",
  "doom-endgame.mjs",
  "doom-enemy-wave.mjs",
  "doom-funeral.mjs",
  "doom-heist-flight.mjs",
  "doom-heist.mjs",
  "doom-hydra.mjs",
  "doom-lap2.mjs",
  "doom-lap3.mjs",
  "doom-loki-tree.mjs",
  "doom-manhattan.mjs",
  "doom-orchestra.mjs",
  "doom-patrol.mjs",
  "doom-restoration.mjs",
  "doom-return.mjs",
  "doom-score.mjs",
  "doom-spoiler-throne.mjs",
  "doom-stone-stops.mjs",
  "doom-suite.mjs",
  "doom-throne-finale.mjs",
  "doom-valley.mjs",
  "doom-van.mjs",
  "doom-vanguard.mjs",
  "doom-visit.mjs",
  "doom-wakanda-invasion.mjs",
  "doom-wayside.mjs",
  "doom-weather.mjs",
  "exo-2-LICENSE.txt",
  "exo-2.woff2",
  "fans.mjs",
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
  "fx-batch.mjs",
  "fx-catch.mjs",
  "fx-cords.mjs",
  "fx-darts.mjs",
  "fx-engine.mjs",
  "fx-finish.mjs",
  "fx-gates.mjs",
  "fx-launch.mjs",
  "fx-light.mjs",
  "fx-ribbons.mjs",
  "fx-rings.mjs",
  "fx-ripple.mjs",
  "fx-road.mjs",
  "fx-shells.mjs",
  "fx-sparks.mjs",
  "fx-speed.mjs",
  "fx.mjs",
  "grade.mjs",
  "guide.css",
  "hitchhiker.mjs",
  "hologram.mjs",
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
  "jets.mjs",
  "lens.mjs",
  "light.mjs",
  "living.mjs",
  "looks.mjs",
  "main.mjs",
  "manifest.webmanifest",
  "meadow.mjs",
  "merge.mjs",
  "mirror.mjs",
  "molten.mjs",
  "moon-court.mjs",
  "moon-forms.mjs",
  "moon-gardens.mjs",
  "moon-post.mjs",
  "music/ALPINE.md",
  "music/MUSIC.md",
  "music/OPEN-MUSIC.md",
  "music/PACIFIC.md",
  "music/SECOND-SET.md",
  "myth-sky.mjs",
  "neon-light.mjs",
  "night-air.mjs",
  "nights.mjs",
  "people.mjs",
  "photo.css",
  "photo.mjs",
  "picker.css",
  "picker.mjs",
  "pickups.mjs",
  "pip.mjs",
  "plasma.mjs",
  "post.mjs",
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
  "route-doom.mjs",
  "route-melbourne.mjs",
  "route-moon.mjs",
  "route-sf.mjs",
  "route-sydney.mjs",
  "route-wakanda.mjs",
  "shade.mjs",
  "shell.mjs",
  "shine-faces.mjs",
  "shine.mjs",
  "ships.mjs",
  "sounds.mjs",
  "sounds/foley.json",
  "space-grotesk-LICENSE.txt",
  "space-grotesk.woff2",
  "spots.mjs",
  "stands.mjs",
  "start-line.mjs",
  "story-doom.jpg",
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
  "tune.mjs",
  "unmake.mjs",
  "vehicle.mjs",
  "veil.mjs",
  "visit.mjs",
  "wakes.mjs",
  "war-beasts.mjs",
  "war-cast.mjs",
  "war-drill.mjs",
  "war-effects.mjs",
  "war-field.mjs",
  "war-ground.mjs",
  "war-horizon.mjs",
  "war-litter.mjs",
  "war-rig.mjs",
  "war-scenes.mjs",
  "war.mjs",
  "water.mjs",
  "wet.mjs",
  "wild-canyon.mjs",
  "wild-forge.mjs",
  "wild-frost.mjs",
  "wild-lagoon.mjs",
  "wild-shapes.mjs",
  "wild-stone.mjs",
  "wild.mjs",
  "world-doom.mjs",
  "world-moon.mjs",
  "world.mjs"
]
const musicVersion = '29068ad4a3ec85db3bfadc2c'
const musicFiles = [
  "music/asgard.mp3",
  "music/atlantis.mp3",
  "music/brisbane.mp3",
  "music/canyon.mp3",
  "music/celje.mp3",
  "music/chermside.mp3",
  "music/chongqing.mp3",
  "music/circuit.mp3",
  "music/clock.mp3",
  "music/cloud.mp3",
  "music/festival.mp3",
  "music/forge.mp3",
  "music/frost.mp3",
  "music/haven.mp3",
  "music/lagoon.mp3",
  "music/maribor.mp3",
  "music/melbourne.mp3",
  "music/menu.mp3",
  "music/moon.mp3",
  "music/nexus.mp3",
  "music/prism.mp3",
  "music/sf.mp3",
  "music/sydney.mp3",
  "music/tokyo.mp3",
  "music/valley.mp3",
  "music/wakanda.mp3",
  "sounds/block.mp3",
  "sounds/boost.mp3",
  "sounds/burn.mp3",
  "sounds/cheer.mp3",
  "sounds/crowd.mp3",
  "sounds/fireworks.mp3",
  "sounds/knock-1.mp3",
  "sounds/knock-2.mp3",
  "sounds/knock-3.mp3",
  "sounds/knock-4.mp3",
  "sounds/motor.mp3",
  "sounds/pass-1.mp3",
  "sounds/pass-2.mp3",
  "sounds/ripple.mp3",
  "sounds/roar.mp3",
  "sounds/scrape-1.mp3",
  "sounds/scrape-2.mp3",
  "sounds/scrape-3.mp3",
  "sounds/shield.mp3",
  "sounds/tow.mp3",
  "sounds/turbine.mp3",
  "sounds/wind.mp3",
  "sounds/zapped.mp3"
]
const musicHashes = {
  "music/asgard.mp3": "0d901a86011068a6026412fa6214a8f2b2ea4c424fad7eaa16f54f464e55a1c8",
  "music/atlantis.mp3": "69816d9edec1ba14f8c2f6050dbbd43e1bde433db381bc3fb50c653359f35e00",
  "music/brisbane.mp3": "cccb36dc5f40b1f3e930967380e41b0427649680cfe460abc51b8b92a2049d2b",
  "music/canyon.mp3": "7b7b4474bed2dc33e37548a8011d882fdd65c68f7391f3ba90ea411e45259722",
  "music/celje.mp3": "336149d7f8e86ccadbe9b4338e880e85204c9f866b2e73c877483c3437e8130c",
  "music/chermside.mp3": "5296274286cc3ffbe62d4e9b0d2743f1ac944ae7edae730c77781e896b787999",
  "music/chongqing.mp3": "04086bbd94317d32f96f5f3b1c3b1eb81839fb7759366a80d090ee120b4a016c",
  "music/circuit.mp3": "d76aa37bbd35162793a9b3e754c423e6da2b7b8a6e32c844dacfbf11227b80d8",
  "music/clock.mp3": "6de78acdcdb2c834b6a1c3d190422a0ab912923d24f73005ea094779fa08413d",
  "music/cloud.mp3": "ff2aab8becc47be54a399533dc9267e13688cd698a005a4882ba2b6f5015a61b",
  "music/festival.mp3": "55f11cda054b238f239565303c09b521dbc8b2e30b16894ac81a2af90e81790f",
  "music/forge.mp3": "e72e3e7d19ad2a25ab09c7c60db41b4311e90e24385bdf8fb2b8d38d170be2ad",
  "music/frost.mp3": "0318e16daccbf6e80370a908d75246d90f0285d46c5011de17a8c8292c422da5",
  "music/haven.mp3": "49179e69203ffb28dd14dbfab8cda09e24246a6a0cf7d7869181250d18b35787",
  "music/lagoon.mp3": "4ddba9efbad9e29bae605c2e148c8120c4f6f9564ed2d3834948753cfdba6324",
  "music/maribor.mp3": "f0014c3e83412b8cbc2e69b0c21a992e57e7abce459787edb054c2c1486925bd",
  "music/melbourne.mp3": "f5652f3e5541e551e8b5967f1ba44335d87eb67b3fba8037beb0e2fd94138297",
  "music/menu.mp3": "005b4706d0152c0f250d69d27cf85b23b5b68845fe97265356ba265c04397c0c",
  "music/moon.mp3": "d88fe442f14c7f4820a31942ffd80a6cfdad63b2c30fcab754334317f0a7078a",
  "music/nexus.mp3": "bffc396fe0f1c32be79d4d529159ebaf65a75583a0698ffd3551cb34e3a85136",
  "music/prism.mp3": "21e608be9aa61c53151831d550f44b0242df232a40fbeabc14fc240b522e448c",
  "music/sf.mp3": "6e2f16622f62e1af6e0f02deb119c627514c967781ca8cfa23d7f03abd693e5b",
  "music/sydney.mp3": "8699111e8dadb94129cd6da06e2c97a3ec6371b57e2b1b21437c2e331b42d8ac",
  "music/tokyo.mp3": "f4713c40eb2bed310a71d9e2be3b054d8338829845badf0cbcaf83d3e4c4c39c",
  "music/valley.mp3": "113d474956576db316229f981fe8009eab0c2cc04dd5509429735a2668d15ba9",
  "music/wakanda.mp3": "2679d5effbcd42cec0515a36ecb3d2c4257704a5aa72a6a7e1b1f3f20aa26aee",
  "sounds/block.mp3": "ef245d8e6d299458d2faec8f612cc88eafe43b8fd34ca17893b181cdd61bb3a9",
  "sounds/boost.mp3": "cc8f0ec0bf4c68d9e9833b95891148c119292b37829a23c3542590656bd9fc4a",
  "sounds/burn.mp3": "f2804047ccf3520ce851fc04300e41902bdf1a96ecd4161613ae1fd7dd1a11e8",
  "sounds/cheer.mp3": "4aeb301b17e2723007ec97e4833987098b84f833dfc53be3bb3ea05a1da2ffa2",
  "sounds/crowd.mp3": "88a4ebc49beee1fa64cd920275fc8cbedef79f67b44e9cd493c63856ce56e7b8",
  "sounds/fireworks.mp3": "a94979c07033f815c9217ee13ee3efba281d8a9fca22ef8b7f41c96c91f390e1",
  "sounds/knock-1.mp3": "a5ae1ed848225599eb6079745c8ad6690ccf1fc4306a71458d572301826e8b87",
  "sounds/knock-2.mp3": "a7ac503b2ae5a1ce5b0d00c81a69858f736e1233412766007e70767152b5da6e",
  "sounds/knock-3.mp3": "85db8cd02a70a6b4e0bd1960304be9cc31da1fb22f1304e5af5363b40cf3d705",
  "sounds/knock-4.mp3": "2684b7a92d14d9d99c7c450b4a56009c87f4e9afe2c0d237600b753e79249bf8",
  "sounds/motor.mp3": "5f97f8b9ffd28b12612a9bd3bf3e0fa6c700b0cdf77bfdaff5f104452c5e1302",
  "sounds/pass-1.mp3": "1c2aab9afacd25bba2f7aa987ecc498e1f95630132cff653a9a21885ad9c84e2",
  "sounds/pass-2.mp3": "8a6530a0c9a2169fc3b3d187c4e66fb0d94783dea160fbd848d4365f396a2d1e",
  "sounds/ripple.mp3": "e003dadea9c8d515c07bd40a68fe7dcdbd25913ab68b4419eea066a8d515cae6",
  "sounds/roar.mp3": "d2b9d6a8417067f2a4780d72cb3fa0187392e445b4ad875a4d5430a1a25dea37",
  "sounds/scrape-1.mp3": "81a0a56e96ee1f113055890d8aff730ffa7cd0ee7812bc95170a280ab8c69b7e",
  "sounds/scrape-2.mp3": "e358e2ca07f6248ac482cb1dc20fa0f7a74a8742898705672d2ea8b036eaeb16",
  "sounds/scrape-3.mp3": "699b2efa1f319915c6cf10a92b8807fde5f6601b836b6b0299c5028089d3ad9b",
  "sounds/shield.mp3": "ade7c34b23854c35e2dfc167953ac11ce260739c5783a20108a0235f2a9e30b2",
  "sounds/tow.mp3": "7265b4235aa50e05f91bed2dbab9aa38e68780ca45ea53ca7feda446e155914c",
  "sounds/turbine.mp3": "c02a54fe4c6d0a450bcb06396497c324e7555fc98504b9d66d8a1d8ef6bfb3c7",
  "sounds/wind.mp3": "f418215a386c0d221f19ad6699b9bab3a22995f11b17fd65ad4637852123515b",
  "sounds/zapped.mp3": "13791698c23d4bbcb1c5199030781d77136797f68ddcbb41c0b9f959032453bd"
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
