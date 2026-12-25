// Only the game files in this snapshot belong to this worker.
const scope = self.registration.scope
const prefix = 'jk-vector-tide:' + scope + ':'

// BEGIN GENERATED ASSETS
const appVersion = 'c6857197febf04c5ab667128'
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
  "city-bne-cliffs.mjs",
  "city-bne-detail.mjs",
  "city-bne-dock.mjs",
  "city-bne-eagle.mjs",
  "city-bne-gardens.mjs",
  "city-bne-life.mjs",
  "city-bne-mile.mjs",
  "city-bne-parcels.mjs",
  "city-bne-point.mjs",
  "city-bne-return.mjs",
  "city-bne-river.mjs",
  "city-bne-southbank.mjs",
  "city-bne-square.mjs",
  "city-bne-wharves.mjs",
  "city-bridges.mjs",
  "city-brisbane.mjs",
  "city-celje-streets.mjs",
  "city-celje.mjs",
  "city-chermside-big.mjs",
  "city-chermside-bombs.mjs",
  "city-chermside-bus.mjs",
  "city-chermside-centre.mjs",
  "city-chermside-cinema.mjs",
  "city-chermside-civic.mjs",
  "city-chermside-hills.mjs",
  "city-chermside-kit.mjs",
  "city-chermside-land.mjs",
  "city-chermside-mall.mjs",
  "city-chermside-north.mjs",
  "city-chermside-nova.mjs",
  "city-chermside-park.mjs",
  "city-chermside-pool.mjs",
  "city-chermside-row.mjs",
  "city-chermside-sale.mjs",
  "city-chermside-sport.mjs",
  "city-chermside-strip.mjs",
  "city-chermside-yards.mjs",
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
  "city-dream-bank.mjs",
  "city-dream-cbd.mjs",
  "city-dream-point.mjs",
  "city-dream.mjs",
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
  "converge-ground.mjs",
  "converge-plans.mjs",
  "converge-sky.mjs",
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
  "empty-apron.mjs",
  "empty-convoy.mjs",
  "empty-street.mjs",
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
  "field-catch.mjs",
  "field-crew.mjs",
  "field-diver.mjs",
  "field-flyer.mjs",
  "field-rig.mjs",
  "field-roof.mjs",
  "field-volley.mjs",
  "finale-bell.mjs",
  "finale-beside.mjs",
  "finale-blows.mjs",
  "finale-choice.mjs",
  "finale-field.mjs",
  "finale-flight.mjs",
  "finale-gates.mjs",
  "finale-ground.mjs",
  "finale-harbours.mjs",
  "finale-lens.mjs",
  "finale-line.mjs",
  "finale-quiet.mjs",
  "finale-relay.mjs",
  "finale-rig.mjs",
  "finale-scenes.mjs",
  "finale-storm.mjs",
  "finale-titan.mjs",
  "finale-wave.mjs",
  "finale-way.mjs",
  "finale-wind.mjs",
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
  "inevitable-beat.mjs",
  "inevitable-plates.mjs",
  "inevitable-tolls.mjs",
  "inevitable-walkers.mjs",
  "install.mjs",
  "instruments.mjs",
  "item-fx.mjs",
  "jets.mjs",
  "land-amberline.mjs",
  "land-sunwell.mjs",
  "land-swarm.mjs",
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
  "nearby.mjs",
  "nearby/foley.json",
  "neon-light.mjs",
  "night-air.mjs",
  "nights.mjs",
  "otherwise-board.mjs",
  "otherwise-boxes.mjs",
  "otherwise-lines.mjs",
  "otherwise-office.mjs",
  "otherwise-people.mjs",
  "otherwise-permit.mjs",
  "otherwise-sightings.mjs",
  "otherwise-yard.mjs",
  "people.mjs",
  "photo.css",
  "photo.mjs",
  "picker.css",
  "picker.mjs",
  "pickups.mjs",
  "pip.mjs",
  "place-air.mjs",
  "place-airfield.mjs",
  "place-avenue.mjs",
  "place-beasts.mjs",
  "place-bind.mjs",
  "place-clash.mjs",
  "place-clocks.mjs",
  "place-doom.mjs",
  "place-flex.mjs",
  "place-hills.mjs",
  "place-hope.mjs",
  "place-isles.mjs",
  "place-keepers.mjs",
  "place-kit.mjs",
  "place-lights.mjs",
  "place-muster.mjs",
  "place-props.mjs",
  "place-quiet.mjs",
  "place-river.mjs",
  "place-road.mjs",
  "place-whirls.mjs",
  "place-wings.mjs",
  "plasma.mjs",
  "post.mjs",
  "postcard.mjs",
  "power.mjs",
  "race.mjs",
  "radio.mjs",
  "realm-air.mjs",
  "realm-farewell.mjs",
  "realm-folk.mjs",
  "realm-kit.mjs",
  "realm-paper.mjs",
  "realm-seams.mjs",
  "realm-throne.mjs",
  "realm-towns.mjs",
  "realm-under.mjs",
  "realm-world.mjs",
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
  "vigil-bind.mjs",
  "vigil-cast.mjs",
  "vigil-field.mjs",
  "vigil-gate.mjs",
  "vigil-landing.mjs",
  "vigil-rest.mjs",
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
const appHashes = {
  "README.md": "eb198ec60e046144755d1766bb52d3bc",
  "THREE-LICENSE.txt": "bfe119ea4fd413f5f7ca3fcd63adb0c4",
  "air.mjs": "afb574e69650480e111a044467254fb2",
  "audio.mjs": "3508dfbf3e29fc5f4ec4be134cde0732",
  "backstage.mjs": "5d47895c6d524750b4fe3f7f7d3438e8",
  "bolts.mjs": "5a3621950f883a5df95c7434f6a0f6b3",
  "breach.mjs": "9ee1af0864330ff3e17846b3998f9940",
  "bridge-glow.mjs": "1893ea046d7d4b8b817534484107fdf6",
  "bridge-shows.mjs": "f6f2e8d09ba6056ab4b7e80650e49582",
  "cities.mjs": "f168bee754245d75f579644b43e949cb",
  "city-asg-citadel.mjs": "bf98fc52dbb43745c97662cb29c49b29",
  "city-asg-halls.mjs": "05c7eb4339505d80bf8da4dee3edbe31",
  "city-asg-life.mjs": "37f4e76436a304f94cf3fe3700300e75",
  "city-asg-river.mjs": "6a317043d58859488002b89c3f5b0dac",
  "city-asg-tree.mjs": "0037232d934f3edb36040b67fd85bdaf",
  "city-asgard.mjs": "e8b337ce09ae35e0642bfb977f8f5e51",
  "city-atl-canals.mjs": "13f1fc893c6a52c0351cc91c30ff99a5",
  "city-atl-life.mjs": "72f882b41f0941e7ec133501e638c171",
  "city-atl-palace.mjs": "1de6ba3d99ad42476cd54815301226d7",
  "city-atl-rays.mjs": "a109fd0005b14de5bc53a94ff6adc542",
  "city-atl-reef.mjs": "e25952d8c16f2f81eae3a653f106ea93",
  "city-atl-ruins.mjs": "28c8ff7a52d64677e5615b4124a216a4",
  "city-atl-voyage.mjs": "a0d23efa2dbf5abc6141768e8de3e459",
  "city-atlantis.mjs": "a870cdbe6d3de9b4290f1c0fb8b15f6c",
  "city-bne-bank.mjs": "0662277ae545cbd9e4943e718498b493",
  "city-bne-cbd.mjs": "dc30b9173a601d9b2bf89c1b0e135670",
  "city-bne-cliffs.mjs": "432151d7d645d9a04ff71049e7d042a4",
  "city-bne-detail.mjs": "50a2534bb731bbd83d28bddcfa99b697",
  "city-bne-dock.mjs": "b857c21313046ad4550dba3173540d27",
  "city-bne-eagle.mjs": "c1238d5f8983955efd8ba96f46bc3dca",
  "city-bne-gardens.mjs": "a5c11632fbb4257bb2236228551d8656",
  "city-bne-life.mjs": "0d027bd791295ec426bb92d97b629c4a",
  "city-bne-mile.mjs": "0aa2daf34ebb5f38cf2ca38af94cf82a",
  "city-bne-parcels.mjs": "3c32290e7e2cba38e57d04d2a426099f",
  "city-bne-point.mjs": "9ca2bef84cbd82f09bffe39dec0328c6",
  "city-bne-return.mjs": "27398285110e6a6d7d962f139254ec4e",
  "city-bne-river.mjs": "459db15dd907b2bfcd00970f02a5a28a",
  "city-bne-southbank.mjs": "66830bd5703062c7ff7e1621fc3f9954",
  "city-bne-square.mjs": "45d9956525d622e40b81342504165eea",
  "city-bne-wharves.mjs": "10a0670dd932475f0217b75926e8effc",
  "city-bridges.mjs": "8e4fb9a82cbc94dda231cc3d0f1af9be",
  "city-brisbane.mjs": "4eef39ea747e2a0ccd803a54df86615d",
  "city-celje-streets.mjs": "4643427074b5190ce72058460f276c8f",
  "city-celje.mjs": "01baccc82576c58cfdff02c4a1182700",
  "city-chermside-big.mjs": "55d7dde9909fda02632aa169b137cd22",
  "city-chermside-bombs.mjs": "03674bddb85cbdbb1a5914f4f39a8222",
  "city-chermside-bus.mjs": "df30d0ff3b2af1833c36f66f7f24f52d",
  "city-chermside-centre.mjs": "a4ba32a338b8266df0533ad2ecefe3b7",
  "city-chermside-cinema.mjs": "1544abb740236e35a0dcc9d5fa5f7fdd",
  "city-chermside-civic.mjs": "3129cfc2ceb7ee784991cd6fcb2747d8",
  "city-chermside-hills.mjs": "04fa6524da3f970e5d476f7311441122",
  "city-chermside-kit.mjs": "da99e881c190715bf97591bf670e88e3",
  "city-chermside-land.mjs": "fa11deff681c3440833583c49aa0542d",
  "city-chermside-mall.mjs": "7b4f43bf802fbbc6ecfe8877040f4619",
  "city-chermside-north.mjs": "cdc9263ab34080bba7b020d74980ac09",
  "city-chermside-nova.mjs": "5a6a4b0afbd5d10e5670cb0753380e1f",
  "city-chermside-park.mjs": "44617c39573aff3de0e4ab2c25c742ae",
  "city-chermside-pool.mjs": "11074e43d76c97bcc1877423e4bbb1c6",
  "city-chermside-row.mjs": "6fa0fbf32c590a7ed53d0e1965f2c06b",
  "city-chermside-sale.mjs": "9820e2c00102e45878d4264ccb82e03c",
  "city-chermside-sport.mjs": "09673cf4e3806d6e8db0d3fc827b0f2d",
  "city-chermside-strip.mjs": "47a5d97105c80054babf1e164666c748",
  "city-chermside-yards.mjs": "abeffca7ac9391c3d5567c1ccd4544e8",
  "city-chermside.mjs": "46123302a13ff7921144eba1f48b1477",
  "city-chongqing.mjs": "0344e8b9d76f869d3ca4ad47b020a790",
  "city-cq-carp.mjs": "087721d162352806e3ee5a07dd46871e",
  "city-cq-craft.mjs": "cc8cbb0c18e1b492b69e738f0ee85d75",
  "city-cq-dragon.mjs": "b572cebbe84f4419bb4aea8c96cdef4d",
  "city-cq-heights.mjs": "6be2116d090974f88131b37557ede55c",
  "city-cq-kitchen.mjs": "8b7eca1c0ba243bf28f3886763d8f1b8",
  "city-cq-silhouette.mjs": "731d133af2468f13e4b79974c170605c",
  "city-cq-transit.mjs": "6f04e79596f9853cae88a400fa2d8c59",
  "city-cq-wharves.mjs": "aa796dbd93c462b739691327ab1c1d69",
  "city-dream-bank.mjs": "f07b8ca52e34bebdf94892178d9c3158",
  "city-dream-cbd.mjs": "842d8788a42db4a0b500d3ed9c8cd265",
  "city-dream-point.mjs": "0c6cc2e2a21dcdf9927f6a25208faa3f",
  "city-dream.mjs": "da78557ad9606bdf7e93c3f89ff1a549",
  "city-geometry.mjs": "1527026223a66ba961c2b56f8e9d96c8",
  "city-maribor.mjs": "72eff73c287f6e436311f753becb2abf",
  "city-mb-campus.mjs": "0db437571e678bcc9910a28bba5b453b",
  "city-mb-lent.mjs": "276c7e600564e764598272b406188f28",
  "city-mb-stadium.mjs": "5a7070e31ce933764ffbe7687493523d",
  "city-mel-arts.mjs": "22418ede605c21c24d4212b0b5df5ac9",
  "city-mel-banks.mjs": "e896a0e8c93b7718ad59030ffd8b8486",
  "city-mel-lanes.mjs": "aeaa28913473d4b80438c45b7d89665a",
  "city-mel-oval.mjs": "4dfd750627374ebfb1a9d645c425b092",
  "city-mel-square.mjs": "19917f92335e242e39ab571be76d6be0",
  "city-mel-trams.mjs": "2528c7328e99413f81d9b95df570c08c",
  "city-mel-yarra.mjs": "c3403490d2c8cfd6dfe9717c4a285aef",
  "city-melbourne.mjs": "03911bd2c179bc4aba193c19719b595a",
  "city-myth-gates.mjs": "e85cf0fe3f69034b288c4c4a92e7a336",
  "city-sf-bell.mjs": "0d49a86f9ed6aa1245fd061b4fff9daf",
  "city-sf-civic.mjs": "93a19c99b520a40e277cca49eb669efe",
  "city-sf-harbor.mjs": "3c033a35f3797f57fc5b249a05739d63",
  "city-sf-land.mjs": "b26946ccbe5207e02a267d18953144b5",
  "city-sf-life.mjs": "a434c4794f342204dd0441e352b19c57",
  "city-sf-park.mjs": "0f5ed03e631e5d09762bce576a9439df",
  "city-sf-ridge.mjs": "7962f2e821220965f77befb5be440b32",
  "city-sf-skyline.mjs": "51962e2e8ae3790c1febe1e3ef9f49a9",
  "city-sf.mjs": "603b0aaa6052e7a8739e5d49d9d1758e",
  "city-signs.mjs": "4804c9a55a885ba09f8ff3f90f0f049a",
  "city-skyline.mjs": "6c4e7fb584e03e05785db5187bc61a76",
  "city-syd-bridge.mjs": "c7635204a29263d3fc5692581e3093a0",
  "city-syd-coast.mjs": "afb2d57f1aed88ba1d787a02134a4802",
  "city-syd-fair.mjs": "39fe339a79bd1e60d094283e4f51009a",
  "city-syd-garden.mjs": "080aefe5e1507e580f71a7667829a161",
  "city-syd-land.mjs": "5924a09728290fb179d2975dbd39a680",
  "city-syd-rocks.mjs": "344520fcdb4a183e2051c111a1edee73",
  "city-syd-skyline.mjs": "2429b7d09b20c7731e93983bc42c6199",
  "city-syd-surf.mjs": "3ca4db8d1322af15fa85a333c1518ac6",
  "city-syd-water.mjs": "13f5726d1433fa73af15e2c4cd3f36ab",
  "city-sydney.mjs": "c55561e4cd9c146a8db75dba4832e143",
  "city-tokyo.mjs": "2824850076f39b7f8c9367330fdd4267",
  "city-valley-air.mjs": "890c951878ca0e4760bbe4705dd0d337",
  "city-valley-airfield.mjs": "844b72b0591beae70d082911b9d1ffba",
  "city-valley-bites.mjs": "1e739a524cfe9b4702d2d3163d9394e2",
  "city-valley-bots.mjs": "5d6be80b296edfb6bf69b967956eaaa7",
  "city-valley-disco.mjs": "a3e74e5d94727bf4e87fde77ba60cf06",
  "city-valley-folk.mjs": "e2b13fb0aefdb0cbc799d66109e1bf39",
  "city-valley-gateway.mjs": "00fa5368671b67acdb621c101182a30a",
  "city-valley-kit.mjs": "6c27cb40fff29927176a913681d0be26",
  "city-valley-machines.mjs": "136ae7d84024f85b2ebabed56391487e",
  "city-valley-neon.mjs": "5010d15b69549712f0473b74bc4f3f0f",
  "city-valley-port.mjs": "b6eb42ec1333b1d6102d28dc54e525e2",
  "city-valley-return.mjs": "30f15581a7930e13e37cc21dacba4407",
  "city-valley-screens.mjs": "51ffe24743fb3a23113ab1f90173024f",
  "city-valley-shops.mjs": "9c8763b4f6f7f7f2f5fb88744ca6ca9c",
  "city-valley-skyline.mjs": "0241836de7a9f9c0a1067737206d4eb8",
  "city-valley-strip.mjs": "93a3a9870fe1403c480bf4d1dac9ef34",
  "city-valley-works.mjs": "04f478624faeda9338738c7574e8eba2",
  "city-valley.mjs": "2a5161cc779e5d81d8723898357f683c",
  "city-wak-falls.mjs": "66d36f00d2745551847894af0ea1f5d7",
  "city-wak-gardens.mjs": "f3d0881c889dea41f3963574267a9151",
  "city-wak-land.mjs": "b55a72d73bc8adff879b00a96e452b50",
  "city-wak-towers.mjs": "f780cc4f1855f9bcf45a6bd9cc93f94b",
  "city-wak-wild.mjs": "5852b816a9ca55b5a8a5d2ccb77b0886",
  "city-wakanda.mjs": "be53704c5a3e9ae8327b2014790e91cb",
  "clock-district.mjs": "a762aca3daf294fb2e3ce11349e9063f",
  "clock-fair.mjs": "0524c743078de4f8fe2bc779952a15ea",
  "clock-gates.mjs": "82be8853e28157e35a07d88b912cf5d4",
  "clock-skyline.mjs": "ac730194c58e06ef0765fef974493f1d",
  "clock-stops.mjs": "89df10ed485e8ab4fe7512b23128edde",
  "clock.mjs": "ea7ed57531c639a111cab78c7c8f971c",
  "clouds.mjs": "59308359094a21eac05f429ca5fb630a",
  "controls.css": "f20902cc11c63cd09d3291e838c3cdde",
  "controls.mjs": "339596029f5e5e3ffb4bc0a7b97f4031",
  "converge-ground.mjs": "490c049e06dfda8ae4a61a4d142ab482",
  "converge-plans.mjs": "f48bcb76bfacd9e03ea82361c1516a83",
  "converge-sky.mjs": "10410b11ee0230e03a87cc015bc504fc",
  "crowd.mjs": "f71cae816d4d173bf35c6c9810ce1751",
  "doom-ascent.mjs": "80a8c3fee875b4860de721f42c70d179",
  "doom-battleworld-assembly.mjs": "0c7c33ef82c8250569252990e692c21a",
  "doom-cast-forms.mjs": "ef9ff8d8990fce9e245f5c6d85b12c79",
  "doom-cast-slab.mjs": "93f20622ba9ff910c39108cf2ecd597e",
  "doom-cavern.mjs": "34779a769e8c599ee1289abde5b18058",
  "doom-characters.mjs": "b09460ff3cda4c8461508498be7769b6",
  "doom-detour.mjs": "25cedd1cfa3044eda64d8785b8417b42",
  "doom-distant-battle.mjs": "7d3cfa9843dca99726b7e0844dc622bb",
  "doom-drive.mjs": "4055b678dceb8553417ec71cda79ad5b",
  "doom-effects.mjs": "46d595dafca3c0bf481e4f9b9d6721ce",
  "doom-endgame.mjs": "9bc7ab366133f040ed5606ba21918c7b",
  "doom-enemy-wave.mjs": "f59232fd3e2f0e9ced27e01eda48ca2e",
  "doom-funeral.mjs": "a0ee2f903c7b125e85e4a54f65efb1c8",
  "doom-heist-flight.mjs": "999234cdabc8973f8604849571918992",
  "doom-heist.mjs": "2ed39febbdcf5fb7a4362cf56eff4b5c",
  "doom-hydra.mjs": "46a326475db3f12a9e3e9b925faf083e",
  "doom-lap2.mjs": "5cdd60f8252be68e05ab2837898b347b",
  "doom-lap3.mjs": "759133fe39d1f8e6c8378418f8919619",
  "doom-loki-tree.mjs": "f1ef20d07088d340a5cc3da207f198e4",
  "doom-manhattan.mjs": "2344966d605de4aa0cc79e7877af75d0",
  "doom-orchestra.mjs": "7985bd6664f42ea8a68ecd316063caa7",
  "doom-patrol.mjs": "e3332045e1d120e609fbab11fc10ea8d",
  "doom-restoration.mjs": "1aca798d74b7d92e46a6b526ad3f8dbe",
  "doom-return.mjs": "43dac6565e54b1826f88b0be4a7733a9",
  "doom-score.mjs": "a90391532ebff35372927e00e829306f",
  "doom-spoiler-throne.mjs": "95e3d9ff9e9ffba83a9bb28c684ae5dc",
  "doom-stone-stops.mjs": "ffe279ee4c5471b3c590ad4dc6416076",
  "doom-suite.mjs": "1eb89a478b2a3eb760cfe8b285c0e99c",
  "doom-throne-finale.mjs": "5e3ef2837bbfed3d7abb33da2d2ff5d1",
  "doom-valley.mjs": "2eb715012e530abddfa33c58cb70aa20",
  "doom-van.mjs": "83c2202ffe4f0f209833980ed7bf5368",
  "doom-vanguard.mjs": "22a92910e045dedba3489e153e8bf50c",
  "doom-visit.mjs": "0690eb36ada07453293bbb39279308e5",
  "doom-wakanda-invasion.mjs": "1767d74232286702ed021c0ea99d131a",
  "doom-wayside.mjs": "bd9282408b1c9db9389146afcce1832d",
  "doom-weather.mjs": "671186f637e3cb188139b6ca842048df",
  "empty-apron.mjs": "0669e82df46df19d594d22560739f60f",
  "empty-convoy.mjs": "19d504cdf40846736dce81593255ac3e",
  "empty-street.mjs": "86b6b4e7936cd1b52a88ac5746d41a34",
  "exo-2-LICENSE.txt": "7644b74e07215f62af4ebbfcf2b0f06a",
  "exo-2.woff2": "26a4dc84a13ae17366fcd188e354530d",
  "fans.mjs": "77b03e55003caf95079611faa334a277",
  "festival-bne-lights.mjs": "4e77296afd6213136c5c1c3334764b64",
  "festival-brisbane.mjs": "c994bb89f6556da1bd6a92aad1cb5a04",
  "festival-celje.mjs": "4bc5328f08f347767dfe635253802b3a",
  "festival-coast.mjs": "9b677b30a9b66b7e7d7a174ab47ab73a",
  "festival-maribor.mjs": "8be9e1c97d586359822d31c0abcf30f0",
  "festival-mb-band.mjs": "1fd6127eaa60c93b148daf74e646c684",
  "festival-mb-parade.mjs": "b1b870ac42b16ddb386aea18334ace86",
  "festival-mb-sky.mjs": "cab45536ce0b3267d62b35b5d8dac486",
  "festival-myth.mjs": "c48553703b9d535ed092c42abadc2d18",
  "festival-shows.mjs": "cff63ac7f1a41f1e353e7328780af7eb",
  "festival-wakanda.mjs": "794ff9bb2320051bd765ac89c2cc6550",
  "festival.css": "38c59399d1f95ed8ce0fdd1267e12747",
  "festival.mjs": "5f7a2a82c240a18ce5e9c28a8a97dc61",
  "field-catch.mjs": "bfcb67c70d61229867cb293c10f63b4a",
  "field-crew.mjs": "bafc9065bb64d256497d286fe9b74ee9",
  "field-diver.mjs": "249afa2e11cc6c9f59a72eea6d650509",
  "field-flyer.mjs": "544adf23be6fd854ff6b1e403ccff6fd",
  "field-rig.mjs": "1507587ffcc24d1fb6b4bf9508368aaa",
  "field-roof.mjs": "812b0d4bf562ea8f64614a8dc5a2798d",
  "field-volley.mjs": "1b4eb0f64224d8441899fb3b2f924c23",
  "finale-bell.mjs": "57d8bf79a33c9aabfb1a8039484e75f2",
  "finale-beside.mjs": "fcfb97aa9a33ffd8f067077f38a943c2",
  "finale-blows.mjs": "5ca31999d121c78bd6178c5ed9dc1b6f",
  "finale-choice.mjs": "21ec85b4759e79da7d7f5a6733080e5d",
  "finale-field.mjs": "5bb7004b51ff35ba59b4e6817bbf07ed",
  "finale-flight.mjs": "5c4475735df1f3a72df3c6ee876b92e4",
  "finale-gates.mjs": "e1f68eeb95ab5dfd36dc1487110b4c55",
  "finale-ground.mjs": "ce522b32ab9a633e13e9cf7694f63e6d",
  "finale-harbours.mjs": "4449f08963cf7a48d5001679d91d713e",
  "finale-lens.mjs": "0903a620f37de5afadf26113af11ad7b",
  "finale-line.mjs": "1dffe0832c9ae0da4e5e79895db64756",
  "finale-quiet.mjs": "77fa4195de18f4377692beb95e985c8e",
  "finale-relay.mjs": "34a11fbde81ad1bddc985da1d23fad34",
  "finale-rig.mjs": "dff70c1a4a5eb64740d67dad6214e3d2",
  "finale-scenes.mjs": "cfe81d51c8394cef5bb88d9a7936dfa6",
  "finale-storm.mjs": "963b78da06125c1f3aab2c3c1d6680e6",
  "finale-titan.mjs": "d531e51b5de0d5418ad0f86b372af803",
  "finale-wave.mjs": "e32a66b2e6d599cf9f03197f7c685a13",
  "finale-way.mjs": "15b501c2be628b75d1771dfea087bc3c",
  "finale-wind.mjs": "8d4c39d3a05144a56053a3259bd8173a",
  "future-circuit.mjs": "4856545d4ae33e3c374960f8345881b9",
  "future-cloud.mjs": "cca9617824042a4ce42bc2f40d3f119b",
  "future-forms.mjs": "b344f711c3a89dddd163eba00e94f2cf",
  "future-haven.mjs": "fc6ae7a37942777a92cfea76d486867e",
  "future-nexus.mjs": "9973f13a434bf0186b0951cf933d563d",
  "future-prism.mjs": "0c00d4a659ce344e16c2628f70f27f4b",
  "future.mjs": "40c340210d3e422bc1f8dabfbf28767e",
  "fx-batch.mjs": "0c1c6b7306b6052de5cf6d2743100608",
  "fx-catch.mjs": "67934b5c16ff6b57fb93e7749a45a405",
  "fx-cords.mjs": "f323e98a1c48f525603318cd972af8ff",
  "fx-darts.mjs": "1c59db3beaaec3a1e021fdde5d80c2ad",
  "fx-engine.mjs": "16f3ab95cfa17754c167d34ecc69881a",
  "fx-finish.mjs": "ec221cce67dfa045a16ff1141afe6c0a",
  "fx-gates.mjs": "24b5ffdae33055c5dfb6f6ed2d283bc3",
  "fx-launch.mjs": "31e5dd2328c3cdf6c450c58ecd0d9626",
  "fx-light.mjs": "51928c867109346223eca2a565be5352",
  "fx-ribbons.mjs": "f7a728b3c2dae5a38a492b21565a1fb8",
  "fx-rings.mjs": "4654d9aebc89f4415111c5cd3c236201",
  "fx-ripple.mjs": "0763db4a643151142bca48d3353726ca",
  "fx-road.mjs": "6861c7cd7e941a2f9f14d87023e2986e",
  "fx-shells.mjs": "0783d067c720b2cb15b98fcb318246e0",
  "fx-sparks.mjs": "eda5d06be197f0ff949c598f0257d0d6",
  "fx-speed.mjs": "abb61a98825764145ab0aaa7bfc7581a",
  "fx.mjs": "3aa223d41c7cbb3da74900d204f85349",
  "grade.mjs": "401e07781e0badb947a18b8351888558",
  "guide.css": "769ddc9ebd8cc5ffb5d6da4adc86322e",
  "hitchhiker.mjs": "251496bb575680d49dd6226f70fa4dcf",
  "hologram.mjs": "136986266cc9767cfb50cf89afb5a316",
  "icons/icon-180.png": "145fd257e8ec15e6b6b655686778d09c",
  "icons/icon-192.png": "84777f58cff90aa2b670751ceeac90e1",
  "icons/icon-48.png": "6faf5af0cb04d5c10d5aded2d5e9e8af",
  "icons/icon-512.png": "2283d884b82c5b1e6b3f9d522a315488",
  "icons/icon.svg": "33c24dc205df72df628f2b43b3dde86e",
  "icons/maskable-192.png": "35ff333418fa68815290da274cf69cbe",
  "icons/maskable-512.png": "c6c098aac92591f3f4abeec77da53f57",
  "index.html": "761b12a73fefbef4e485429c4c57699f",
  "inevitable-beat.mjs": "3963942a438226c2d5ff13e91fef3a5a",
  "inevitable-plates.mjs": "ca140305c82a38f5d0869c1b9e426733",
  "inevitable-tolls.mjs": "9ff4789a7ac80eb03a357f57eb4ee26a",
  "inevitable-walkers.mjs": "e43adc1431da711ff2a8d9dcec637c1c",
  "install.mjs": "851aff64ba3a4304ebd846f0f28dd0ee",
  "instruments.mjs": "36f08fb6fae65ea0a1fbabbf88efdc57",
  "item-fx.mjs": "fe4297c95a26c96867a5b66414bc2a0e",
  "jets.mjs": "c8e5374345b29a72871e05db17b3a0b0",
  "land-amberline.mjs": "93892ad5fa17998920d8e734735cc816",
  "land-sunwell.mjs": "6e9226bf1d1f9cd9d88e70d00e1c3ee7",
  "land-swarm.mjs": "6c241347510980b77986bddec0ad2318",
  "lens.mjs": "5c990f086303366c2f29e5824d5bce38",
  "light.mjs": "07270f47b7a0f15318e4e2df19ce9882",
  "living.mjs": "50ae2878890225448ab9714d1a36cdc5",
  "looks.mjs": "165146c2978e263b5aca93e152df3ade",
  "main.mjs": "6f7cc3481f26ebbd4497501ea7cab429",
  "manifest.webmanifest": "02a663d36b5f1104e421d9d1cefb98f8",
  "meadow.mjs": "244f240b7931e9f2624ab26e5e32686e",
  "merge.mjs": "87c16b0774469b692a516385faee1150",
  "mirror.mjs": "8dc1e601ff330746e26cac5a99de215a",
  "molten.mjs": "a0f476ee7c39b8ce58b7e8b4acc83c44",
  "moon-court.mjs": "e06936b8d4eeceeb34498b3f9ddaaca0",
  "moon-forms.mjs": "6c7060f4080a44241f416ee177643efb",
  "moon-gardens.mjs": "c1623858067c0b1fbb61c8e8510f94f7",
  "moon-post.mjs": "7843bc439003ac1a4bca540229835ee6",
  "music/ALPINE.md": "841e9e5686b961ee63dd4db2656ebec8",
  "music/MUSIC.md": "7cbc59f0fa91280bb9586479e1066d36",
  "music/OPEN-MUSIC.md": "efa911c80f49b1515426fad66be35ae0",
  "music/PACIFIC.md": "624f7874765d40a9a66b6a1f6c8c417d",
  "music/SECOND-SET.md": "a17de4ab5cd985bdf6b2fb6a95b0ed6f",
  "myth-sky.mjs": "b664803efd4848579d46f4115f3b4251",
  "nearby.mjs": "013bdeb33ff0e6ebf7ebf97648730ee4",
  "nearby/foley.json": "7481cbf5f112bbd32a7cbf268707ba8d",
  "neon-light.mjs": "bd0f7899227dd33b8f0efbd86a2775cf",
  "night-air.mjs": "2bf8bf4b2f6fe75604a6e5ef4bb21973",
  "nights.mjs": "af666a831c9a9a81cc168131e3b529fb",
  "otherwise-board.mjs": "2807f3bb3b61f0967ad3fc2aa2453b2d",
  "otherwise-boxes.mjs": "41e251d0febb09d95949b09768db7c04",
  "otherwise-lines.mjs": "2a0178516b7b910df266325e15fc4839",
  "otherwise-office.mjs": "e6ee79a4f870e933f59a212ddda63651",
  "otherwise-people.mjs": "1a8cf6394f68447e6c3e4a818a1b87b3",
  "otherwise-permit.mjs": "ae44f4482c84197e74901138a7889de7",
  "otherwise-sightings.mjs": "08efd375a5e0f9352f056e9cd35be5a7",
  "otherwise-yard.mjs": "ac7f33a57a1744694eb5bdbae5363ad1",
  "people.mjs": "69227c7358bfea5d31ab0c931fad8b21",
  "photo.css": "b3682bf8be05632e60613fc68db47ee3",
  "photo.mjs": "ebe99be53ebedfd4bcc55c7e07c77640",
  "picker.css": "45d78a6707ae9b677e147304ffebb37c",
  "picker.mjs": "5cc120d7e03b3da8d6baffc079a0e116",
  "pickups.mjs": "600aea9078afb91aca4c0332aff915ac",
  "pip.mjs": "3640888c26199b5f737d9d35654d1b46",
  "place-air.mjs": "1f17c7a6bc89a8ee9e18026a5d77473e",
  "place-airfield.mjs": "06e166ea5f45d3e54ab515780c9cf04f",
  "place-avenue.mjs": "0faa59bcfe28b1f71e66612665fa80b6",
  "place-beasts.mjs": "7696c0b9dc5ebb0cb0ea47708297eb3b",
  "place-bind.mjs": "8d0a42080ae1aa6880f3ef3e9225f098",
  "place-clash.mjs": "5670d96a6d32b007fdc5fd18a3e76606",
  "place-clocks.mjs": "a5e1bfc46487352c2561624d0b3ffaf4",
  "place-doom.mjs": "2e3509fc404621378b90728bc3fe6a11",
  "place-flex.mjs": "88bf37cc9955b8d153e306d1154a1d3a",
  "place-hills.mjs": "b87e96adaad48813dcf95f265a430c1d",
  "place-hope.mjs": "f976673cee998b5ea64176f7a2e87898",
  "place-isles.mjs": "4f1576f669fa904cc6b131285648c905",
  "place-keepers.mjs": "c097a7b8a709daa9918fbb9965279cc5",
  "place-kit.mjs": "8f21c234803e7134f92b9b439d12c704",
  "place-lights.mjs": "1527df1ae3ef9926d9e6fd82db3147f6",
  "place-muster.mjs": "dd483ecddda0e72b27fcb5b03a0dd8b9",
  "place-props.mjs": "9e3632df6294cc19d9d66c6b70bb7daf",
  "place-quiet.mjs": "746a87fdac7470b5c29fe773152e78e3",
  "place-river.mjs": "efe6538fd0005eef92528fca03fc3e66",
  "place-road.mjs": "774d30ced91300cd6d22e18911846ee0",
  "place-whirls.mjs": "d0c60ec49b60c701fb7df00d4058ade2",
  "place-wings.mjs": "9ed75f6dd860e8be9278e0a97b250228",
  "plasma.mjs": "b8002297c221cf0020894811aac6ec43",
  "post.mjs": "86ab8e74bae05e080d6b2ce152ee2933",
  "postcard.mjs": "6b62a25b040fdbccbb7d7205f96f3eb0",
  "power.mjs": "8bf1a95cf5e22ba5b57bc7687db2b472",
  "race.mjs": "a1b5125091634fc4577c283e99b8e578",
  "radio.mjs": "0e15ca0aa4143b2e955551f00e0f254a",
  "realm-air.mjs": "5df6d7837e56ab5717ca8ea86dd7c011",
  "realm-farewell.mjs": "f1b9f5a5273870fc885a734e6481c32d",
  "realm-folk.mjs": "ebb8b23b4feff550b4020f438e1685c4",
  "realm-kit.mjs": "737f2ea815bff94fa759085a94a9e172",
  "realm-paper.mjs": "350198951546d26eabf24e152e415f61",
  "realm-seams.mjs": "21733a25c560f21abeb583762440e69b",
  "realm-throne.mjs": "ba62e5afaf79d4770173d8df71ccfe5e",
  "realm-towns.mjs": "52158cd7697bade5183e6b995967de62",
  "realm-under.mjs": "0dcc7588bcc5cd617972ce65b4fb2ade",
  "realm-world.mjs": "47842ea3bcd623bcb0f158e193bdca20",
  "relay-arches.mjs": "cb51f579058573b03fdde1037f779727",
  "relay-ui.mjs": "f6e4ad6c6afbc406932d3d2f52353bd6",
  "relay.mjs": "82969fd22c1f726cf4031980e25b2e8e",
  "render.mjs": "281fc7a6410d8a48293febd28e551b24",
  "river-brisbane.mjs": "e27aa6c1c42aa89345d754f1e0c97d27",
  "river-slovenia.mjs": "9895adb0dff8c143c161f2f24939b93d",
  "river-tokyo.mjs": "c14e3907728d1c9795b131c07b952ac7",
  "river-wild.mjs": "3375a051cc02aec06142a77eeffe14d3",
  "route-asgard.mjs": "50e4585673ae42f32fa8d0f25a0278e1",
  "route-atlantis.mjs": "e00dad77a90b4109f3b66f4395d3e1cd",
  "route-chongqing.mjs": "9a4634e6802e438e3aa2016b26a6cadc",
  "route-doom.mjs": "abc5cb155f0ea4b343fb216dd5fbe6a6",
  "route-melbourne.mjs": "ae91ba79976849a3e4df34e92e1458ba",
  "route-moon.mjs": "e814f733baa2ec53debd21b068fbcea9",
  "route-sf.mjs": "3aa6a8b0fada51b7283c1192aa217a87",
  "route-sydney.mjs": "6e6e3689e80487408414c26d4c1557fd",
  "route-wakanda.mjs": "8162839e0f5636468c80896999b3056d",
  "shade.mjs": "111c2c961b6ecd2335cf1a2ad8c3129d",
  "shell.mjs": "2f26bc26f4a3a2b62b0f84409783d1d4",
  "shine-faces.mjs": "a870539a3acb59205ac74e94a5ffc2e8",
  "shine.mjs": "624aca50b03d9f0bf9d8fe9407e7acc9",
  "ships.mjs": "235994136838069b09d91e6840e99e22",
  "sounds.mjs": "910548b24f35bc9dd0cd09d3111854b2",
  "sounds/foley.json": "dee4e363939b33996e54f4dfba855b12",
  "space-grotesk-LICENSE.txt": "18a4de52385f6b988782639d5d0cc132",
  "space-grotesk.woff2": "0640890476fc1198ab4de571fb658de4",
  "spots.mjs": "9b7d69858591934282bd275365f46417",
  "stands.mjs": "1bed1597e00de5485b86558b3c1934fc",
  "start-line.mjs": "7c9afc93309b703ddf084ead1ee974f7",
  "story-doom.jpg": "059000477c5bb8cea11f85a0b7757d81",
  "style.css": "0a0a6049e847d221a541e88a0918b4b2",
  "three.core.mjs": "61ba0df005b05991361d040d8ff670e1",
  "three.mjs": "ad6c4346d2b6120b1a8f0ce2c9a7afb6",
  "tour-brisbane.mjs": "9e7dc9aacab4b09978b087d88a4e8d17",
  "tour-camera.mjs": "1622febd708ac66fd024a1ee1bff2a9d",
  "tour-guide.mjs": "f773735cf335291c01c8b3b154712c92",
  "tour-horizons.mjs": "4e8c9b55fbac24faffa97cd8b1d226e6",
  "tour-world.mjs": "b4c6ebfe0302d6e8ae76584463f88164",
  "tour.css": "555b5c3ffa19d1a57d714ee58c1d4567",
  "tracks.mjs": "3ff7d518a660dcc4539acdf14c337b59",
  "tune.mjs": "b1320db9cedf8acc1112750b479bce12",
  "unmake.mjs": "338c1de7e52a5c683cea29738047b6b2",
  "vehicle.mjs": "84a8c8cf177bf9e37d587ae9e7850cf6",
  "veil.mjs": "5e005b2b60b066b391c83a34f3bf575a",
  "vigil-bind.mjs": "10b8ff316c1122d5b7c65ba05ee080cf",
  "vigil-cast.mjs": "525902ec6c30d5919cbe3e919c3340a2",
  "vigil-field.mjs": "0238967820b06be74ef052bb1bcad2c3",
  "vigil-gate.mjs": "7d1254a96e134ea3cec3465aea6d39f1",
  "vigil-landing.mjs": "ae4a3a6b2b2d2cb2dc5a8a8fca76d109",
  "vigil-rest.mjs": "fb053df257e29d63d0611175a45c7083",
  "visit.mjs": "1a054c6c07525e0a3b431681a33b4dc6",
  "wakes.mjs": "fceb945933d7e9f8d7d65b8643133ffa",
  "war-beasts.mjs": "f059350f67b680af3008566eb6e63301",
  "war-cast.mjs": "f87d649823a667d80c5e274d73c551d6",
  "war-drill.mjs": "80549b7d3fb9c2d1566f45bbae736ce8",
  "war-effects.mjs": "946fea75c75c0852e3e22ba20c028e9c",
  "war-field.mjs": "4c12b2a893be8b829ccf4982fff345c4",
  "war-ground.mjs": "4ba45e98cc00124b86a6190f57c6e757",
  "war-horizon.mjs": "455f2e9aeca6e62a73678fd24cf55781",
  "war-litter.mjs": "77a33ff0b9d8cdcea04c4462ee160592",
  "war-rig.mjs": "70db3e448706bb52a0525a7f41902990",
  "war-scenes.mjs": "69c79e8fb8dbb105c3d73b2bb23d5eae",
  "war.mjs": "20c337fcd2576817c53f2b9fbff2318e",
  "water.mjs": "573de4164fee8c288390dee47b4a2b61",
  "wet.mjs": "74948aeae3f831f2e10a0ca082ff4eb1",
  "wild-canyon.mjs": "58b19614c6a1f2c40736d991b09027e1",
  "wild-forge.mjs": "ab4bab356355b7e8958ae50024a436b7",
  "wild-frost.mjs": "eaf4da24dbee171fd9ed7ef54fd24e40",
  "wild-lagoon.mjs": "4ff7b0bfa8e049498483cf40a8780ad1",
  "wild-shapes.mjs": "7a26ea3056cd34b9cdd4db58223fc614",
  "wild-stone.mjs": "8429341e52e3730434098c87983a2e55",
  "wild.mjs": "a995e6e8ab8d3362b195f267bccc3fb9",
  "world-doom.mjs": "726e3228c3b09914ba58edec07349bfb",
  "world-moon.mjs": "e31dc1d08a233d02ea7ab80f64fc2cc5",
  "world.mjs": "04243420c357ba9fa1bcce3fda4b5fee"
}
const musicVersion = '237e9a8e2b79f3eebeec45e2'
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
  "nearby/arbour.mp3",
  "nearby/cicadas.mp3",
  "nearby/duck-1.mp3",
  "nearby/duck-2.mp3",
  "nearby/ferry.mp3",
  "nearby/garden.mp3",
  "nearby/girders.mp3",
  "nearby/horn.mp3",
  "nearby/lagoon.mp3",
  "nearby/lorikeets.mp3",
  "nearby/ship-bell.mp3",
  "nearby/steamer.mp3",
  "nearby/tower.mp3",
  "nearby/underpass.mp3",
  "nearby/weights-1.mp3",
  "nearby/weights-2.mp3",
  "nearby/wheel.mp3",
  "sounds/air.mp3",
  "sounds/block-1.mp3",
  "sounds/block-2.mp3",
  "sounds/boost-1.mp3",
  "sounds/boost-2.mp3",
  "sounds/centre.mp3",
  "sounds/cheer.mp3",
  "sounds/choose.mp3",
  "sounds/comet.mp3",
  "sounds/cruise.mp3",
  "sounds/crystal.mp3",
  "sounds/crystals.mp3",
  "sounds/fast.mp3",
  "sounds/full.mp3",
  "sounds/future.mp3",
  "sounds/go.mp3",
  "sounds/idle.mp3",
  "sounds/item.mp3",
  "sounds/knock-1.mp3",
  "sounds/knock-2.mp3",
  "sounds/knock-3.mp3",
  "sounds/lap.mp3",
  "sounds/last-lap.mp3",
  "sounds/light.mp3",
  "sounds/motor.mp3",
  "sounds/pass-1.mp3",
  "sounds/pass-2.mp3",
  "sounds/pass-3.mp3",
  "sounds/pass-4.mp3",
  "sounds/pass-5.mp3",
  "sounds/pass-6.mp3",
  "sounds/passed.mp3",
  "sounds/past.mp3",
  "sounds/postmark.mp3",
  "sounds/ready.mp3",
  "sounds/refill.mp3",
  "sounds/ring-1.mp3",
  "sounds/ring-2.mp3",
  "sounds/ring-3.mp3",
  "sounds/ring-4.mp3",
  "sounds/ring-5.mp3",
  "sounds/ring-6.mp3",
  "sounds/ripple.mp3",
  "sounds/scrape-1.mp3",
  "sounds/scrape-2.mp3",
  "sounds/scrape-3.mp3",
  "sounds/shield.mp3",
  "sounds/slide.mp3",
  "sounds/stands.mp3",
  "sounds/tap-1.mp3",
  "sounds/tap-2.mp3",
  "sounds/thrust.mp3",
  "sounds/top.mp3",
  "sounds/tow.mp3",
  "sounds/win.mp3",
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
  "nearby/arbour.mp3": "435b42a253de300ece012bd01374b72ca4d9c570071ee818e5498e7ae7b559ac",
  "nearby/cicadas.mp3": "c757dbe3f715d98713d708bd20cec00b1b3cf35333027edf8dcf771b458df5b1",
  "nearby/duck-1.mp3": "956a5a93f9da315899e5848469b3a00322a812bd4f2780ed7fd336eb8e2c97cb",
  "nearby/duck-2.mp3": "bc739f27151b89b4dc165dcefef69c0cd1035479421190bb6d62acab3728bcbd",
  "nearby/ferry.mp3": "9f61141cf5d1234987f050f4cca9184bf42a52037b8353d83f5ae98b76976686",
  "nearby/garden.mp3": "f2e60f771d156e1f78813d615560e431b526c80acf5864106425b2ccd1a4fd9d",
  "nearby/girders.mp3": "50689c599d33dd1fc36502bdd5de5962151c5bc4a7342fe2442d8319aa61d564",
  "nearby/horn.mp3": "2e407de290ee1a8b3cf43cf100ae07a4be9f64c9dc8ac0bb4e4057ea58ec38a9",
  "nearby/lagoon.mp3": "1899693ab4ec83e4fb56fb170748e0884d3d5450229e48ed7df80618f9d20d57",
  "nearby/lorikeets.mp3": "451b54948e45eb1f7223c2129a938135186d6ee2cf779ab639ced44a450b30ad",
  "nearby/ship-bell.mp3": "3edd19a2ef7b3730dcb257c1cf19b5e9bed31fd04e41487dbc7af6b111c78dda",
  "nearby/steamer.mp3": "fccf7ec6f5b272d08f379b726e552d742d5c973b759de63aa3d7ef0f4416d733",
  "nearby/tower.mp3": "b80693e45e147e32820264a8089830c4b3b0df7991f92e8cbe913e2e2f7913fd",
  "nearby/underpass.mp3": "81c1f5e70d23072109d7f9a81ec368f14ca62c15385cb02897cfdc7ab3efcc18",
  "nearby/weights-1.mp3": "18a2b1201b02986302ea2b01849268784436f3f173281b70e3782252403384b2",
  "nearby/weights-2.mp3": "4f83947881466a27cf4373733c1e78b3a01c35d440ad4f1799ae822f453481b0",
  "nearby/wheel.mp3": "d7d1f975d6b3ece25781f91215b0cb74d157bc9be8b954727ff0b255a6ba0c35",
  "sounds/air.mp3": "750e19ea5d4c31f598a55e4cc8101d1f7f99d39c9aff5082a26c1074b50ad426",
  "sounds/block-1.mp3": "2c68684f5d53c4d0543bfdaaaea51dc45e214b8c1a03c99b38c4b82b87338c7e",
  "sounds/block-2.mp3": "baea4eb13bdfd5afc17528e5ae015b5a2c63695ab392fc516dbfb887e253ca2c",
  "sounds/boost-1.mp3": "c3a1b4d684b34826ecd4d1bf2e25d7edc7cba6c1bf7b8de29b683699e89db855",
  "sounds/boost-2.mp3": "92fb560310e7ccc8ae7220cea96103f24f950a0bbcca9de460ab1b2ed1de7bb8",
  "sounds/centre.mp3": "a69ccaa3e919285c081a5fd7881182aee12588141c0af78c340d3fa1ac1999f1",
  "sounds/cheer.mp3": "4aeb301b17e2723007ec97e4833987098b84f833dfc53be3bb3ea05a1da2ffa2",
  "sounds/choose.mp3": "0f03d8359089702102798fd65a8cd3be8faaf7f48d687fe9139f6c8d2dc62c83",
  "sounds/comet.mp3": "cc8f0ec0bf4c68d9e9833b95891148c119292b37829a23c3542590656bd9fc4a",
  "sounds/cruise.mp3": "617220fe36be92ecdc9d1fd1252a29b93faaaa6cad53599f83f6355dee337758",
  "sounds/crystal.mp3": "8760527adc5f43bbbc46208b965030592594ac62fec8b2894d19b0fd11fe8374",
  "sounds/crystals.mp3": "64ae6d02819d0702bc3be3c6e4157aed1e16a910a1f304b5bf32b6f1a1b0d29f",
  "sounds/fast.mp3": "cc3a0c53cafa1ed22d1d22580e619d964d59edabc3e0881172ea813d481a21df",
  "sounds/full.mp3": "58f251239a95d7e57283c5282180023fb615e3d825f51058b4a7e15d2c9d2ca3",
  "sounds/future.mp3": "144c699b8c1ae1019985efa202cbb1ac071cd0679fc7576e8fffc9427d5b0a58",
  "sounds/go.mp3": "9e606ac622114f27a5051767a8a1526563139157d7641461d9777f38e7e12cb8",
  "sounds/idle.mp3": "7480ef503e4cd83e3911879379ca8fac42bfec841f63dc1c63bfaa995cf4f05b",
  "sounds/item.mp3": "c706bd87b0e396dd60ee5b91255fb202b1624bab894249e2ee0b39af584a0edc",
  "sounds/knock-1.mp3": "7406aa2a8e41af68b9b7e052f0e470082f1f0925695811c1d34b776e22ca6825",
  "sounds/knock-2.mp3": "700e40aff5fecffbfb2a99daf1b370cb29aedc7ed3b9d3b9d740bf3d1c8530db",
  "sounds/knock-3.mp3": "05118ed9f7eab84d463fca4c1dcb627abee53f9b45bff696a5f09f52fbcef361",
  "sounds/lap.mp3": "1bac27a1a98f3ef501e4fd052009276f90eaf3c59e9bc728d1ca44a056d9bbd5",
  "sounds/last-lap.mp3": "4bbb95307853df3de51eca3114200771e176e1c25fbf05e766f738b57345323f",
  "sounds/light.mp3": "3cf53c3607d0915e9a4c712dff8f44713d407a0be42df2af9d6636ca331a5c70",
  "sounds/motor.mp3": "5f97f8b9ffd28b12612a9bd3bf3e0fa6c700b0cdf77bfdaff5f104452c5e1302",
  "sounds/pass-1.mp3": "347bf82758f8e679f048a85c19368cfe3328bc0dd8c1e7cb5f24748e818db612",
  "sounds/pass-2.mp3": "b2ca41ab3f16bf645622bfd73058a511758a30d61abd1a9c5ce66d2dae82c2a7",
  "sounds/pass-3.mp3": "bb247bae9d53a0327e1ae545f3448eb0b94b884f710a3a7584dbc1af4f621bc1",
  "sounds/pass-4.mp3": "75e99f2e73ff333b5db891340d335bc44e57a829ca4c73517e963ddbca621ff0",
  "sounds/pass-5.mp3": "9a9451dbafb026fa7d9e012373dd582644da0617d208038634cf10abe18ea0e7",
  "sounds/pass-6.mp3": "abe30157417c95675adc137b38a175ae53c76260b0bde94a459f67e4036a0056",
  "sounds/passed.mp3": "bcbb30d775a6ad5fd124698e604790adf83aaaacafae73ba6d5b8db04cc8c0d5",
  "sounds/past.mp3": "fd3d2e62a4e12a08db73c8bd4be3d1affb26808aa31f29409664f66ae24953da",
  "sounds/postmark.mp3": "6f5319edc393aa9b05e50c233ee4186ee0f06eeef02d9958379d466a7f540953",
  "sounds/ready.mp3": "4990bd39041cf3da284cae8c40d2a31dfcee33a1ed34a45a634d7cb7e34bda7c",
  "sounds/refill.mp3": "921da4c9663965d51a3fef3a4ed8be8b81fdbfc70433a32b700571ace4caf8f8",
  "sounds/ring-1.mp3": "1da71ded0dc8c32495a61456ad261c410429719e02d0b8cf23e6644c5e7848f7",
  "sounds/ring-2.mp3": "6a84095df2991e5349fd2e69b1ddcd39e781d8784cf53d8a71f5e91f7eea6339",
  "sounds/ring-3.mp3": "4808b71e4af5b3c5cfe63e54bc3553b529b18470bc90d6c505d213f0e3e8dfb8",
  "sounds/ring-4.mp3": "b9afb672f6b8329693b96608caade9fbb9c6a3722d27a25335a96eb3802ad321",
  "sounds/ring-5.mp3": "d5caebf8b1326a643c66d831a16d12aac8f3a1d24b33d49ee94c2422a9688db8",
  "sounds/ring-6.mp3": "0f6b011dbcc4ffaf4e2ea87c4d7b556e791c83ac5f1c822c226ef5ae6bd99d63",
  "sounds/ripple.mp3": "183a78af355ad89b9f8a0587c4f55fee233a7629aaeba9dfc79141e276c75b77",
  "sounds/scrape-1.mp3": "a96e50db565cddf3fc06d171861f7daba6e329120a9ea9e618cbbc274ea7e4d2",
  "sounds/scrape-2.mp3": "8b4e2e8db296a157939fe66f932287bcc1816f98e547b9a46ffa85759d6c5d57",
  "sounds/scrape-3.mp3": "175d84f0850ba97f1289f8cc6891d1a65f5e28288380c5c8330a2416c6fb4ce2",
  "sounds/shield.mp3": "3cf124a7f643fee3012b93a42356049ae0f3854286ad50fc5f53813e11b59e67",
  "sounds/slide.mp3": "a97b268bcfabd0e54f6f4035d9009276320e959796fe336c972d957fea41eb0e",
  "sounds/stands.mp3": "f0a8da225e0cf56ed7f17066e6700e39e68c2746e96bd504527e571012d92b53",
  "sounds/tap-1.mp3": "4240d1b7ed7b3f88461715b51663f1ea1f05b733adbe42faee29d38b0e7f57bb",
  "sounds/tap-2.mp3": "252d6bf68374a820fd259c8fdb0d6ec44f6a5f3ffb0ec30480d529ced02dd3e1",
  "sounds/thrust.mp3": "2be36d898dbb35d41f0ac311c59eb8f01e363a2b7d98b70aa1c9726dc1de06b2",
  "sounds/top.mp3": "147617db5ecee6709ffb44302a287ebde46e5190a50e797bb24dde28be8ab818",
  "sounds/tow.mp3": "af4c93d4af3a73c157681ebf5d63ac3f76ea1cb9da78fad5541aece195cab9c7",
  "sounds/win.mp3": "a390a8d9e92b9b17e7129801c89d7972d43995e01f24867e2b79437ac196110d",
  "sounds/zapped.mp3": "ab05b9967b6718f8b5a80a20d7dc9d643ca84820f42dcb41033fe756fd85cb93"
}
// END GENERATED ASSETS

// Which release a page gets
// -------------------------
// The game has all of its code in memory when it starts. There is a single
// import() in it, for a story, and the title waits for that one too. So a page
// needs the files of its own release only while it loads, and a page that is
// still loading when a newer release takes over starts again (see index.html).
// A worker answers with its own code even when it has to ask the host for a
// missing file. Only a new page can start on a different release. Nobody has
// to remember which page came from which release, just which one is in use.

const app = prefix + 'app-' + appVersion
const music = prefix + 'music-' + musicVersion
const files = new Map()
for (const file of appFiles) files.set(new URL(file, scope).href, app)
for (const file of musicFiles) files.set(new URL(file, scope).href, music)
const own = name => name === app || name === music
// 'app' or 'music' for a cache of this worker, whichever release it is from.
const kind = name => name.startsWith(prefix)
  ? /^(app|music)-[a-f0-9]{24}$/.exec(name.slice(prefix.length))?.[1] : undefined

// No browser runs a module that comes as plain text. So the name of a file says
// what it is, whatever the host said on the day it was stored.
const text = type => type + '; charset=utf-8'
const types = {
  html: text('text/html'), css: text('text/css'), js: text('text/javascript'), mjs: text('text/javascript'),
  json: 'application/json', webmanifest: 'application/manifest+json', md: text('text/plain'), txt: text('text/plain'),
  svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', mp3: 'audio/mpeg',
}
const typeOf = url => types[url.slice(url.lastIndexOf('.') + 1)] || 'application/octet-stream'

// A page gets every file in one piece. While an answer is still streaming out of
// a cache, Chromium drops it when it collects the garbage of the worker. Now and
// then the game lost some of its modules that way and never started.
async function read(name, url) {
  const hit = await caches.match(url, { cacheName: name, ignoreVary: true })
  return hit?.status === 200 ? hit.blob() : undefined
}
// For a page that waits, a cache that cannot be read is an empty one.
const find = (name, url) => read(name, url).catch(() => undefined)
const answer = (url, body) => new Response(body, { headers: { 'Content-Type': typeOf(url) } })
const store = async (name, url, body) => (await caches.open(name)).put(url, answer(url, body))

// Whether these are the bytes this worker was written with.
async function genuine(url, blob) {
  const expected = (files.get(url) === music ? musicHashes : appHashes)[url.slice(scope.length)]
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()))
  const hex = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('')
  return !!expected && hex.startsWith(expected)
}

// A host that is still taking in a release can hand out files of the one
// before, and halves of two releases don't fit together. One such file fails
// the installation: the installed release stays, and the next visit tries again.
async function download(url) {
  const response = await fetch(new Request(url, { cache: 'reload', redirect: 'error' }))
  if (response.status !== 200) throw new Error('No ' + url + ': ' + response.status)
  const blob = await response.blob()
  if (!await genuine(url, blob)) throw new Error('Not of this release: ' + url)
  return blob
}

// Six at a time. When one fails, the others still finish what they have begun:
// the next try finds it, and nobody writes into a cache that is being cleared.
async function each(list, work) {
  const queue = [...list], failed = []
  const lane = async () => {
    while (queue.length && !failed.length) await work(queue.shift()).catch(error => failed.push(error))
  }
  await Promise.all(Array.from({ length: 6 }, lane))
  if (failed.length) throw failed[0]
}

// Changes to one scene should not cost a phone the whole game, nor a new
// arrangement the whole album. What is here already counts when every byte is
// right, be it from an earlier release or from an installation cut short.
async function stock(name, others, needed) {
  const urls = [...files.keys()].filter(url => files.get(url) === name)
  // When an installation is cut short in a private window, WebKit forgets the
  // files it had stored, and later hides new ones of the same names. A cache
  // that is not whole by the end is made once more from the beginning, unless
  // the release in use plays from it.
  for (let turn = 0; turn < 2; turn++) {
    await each(urls, async url => {
      for (const from of [name, ...others]) {
        const blob = await find(from, url)
        if (!blob || !await genuine(url, blob).catch(() => false)) continue
        if (from !== name) await store(name, url, blob)
        return
      }
      await store(name, url, await download(url))
    })
    const stored = new Set((await (await caches.open(name)).keys()).map(request => request.url))
    if (urls.every(url => stored.has(url))) return
    // Never tear down a shared cache. What it hides was missing offline
    // already, and while online the host can still supply it.
    if (needed) return
    await caches.delete(name)
  }
  throw new Error('This storage loses files')
}

// Only the worker that takes over may leave this note. A new album can finish
// installing without ever playing, and it shares the app with the old one.
const used = scope + '?used'

// An old release that couldn't be cleared away last time can make room now,
// just like an installation that was cut short.
async function survey() {
  const names = (await caches.keys()).filter(kind), needed = new Set()
  const spare = () => names.filter(name => !needed.has(name) && !own(name))
  if (!self.registration.active) return { names, needed, spare: spare() }
  try {
    let latest
    for (const name of names) {
      const note = kind(name) === 'app' && await read(name, used)
      if (!note) continue
      const entry = JSON.parse(await note.text())
      if (!Number.isFinite(entry.time) || kind(entry.app) !== 'app' || kind(entry.music) !== 'music') {
        throw new Error('Unreadable release note')
      }
      if (!latest || entry.time > latest.time) latest = entry
    }
    if (latest) needed.add(latest.app).add(latest.music)
  } catch {
    return { names, needed: new Set(names), spare: [] } // When in doubt, everything stays.
  }
  // Workers before this one said nothing, but they kept only their own release:
  // the oldest here.
  if (!needed.size) for (const sort of ['app', 'music']) {
    const oldest = names.find(name => kind(name) === sort)
    if (oldest) needed.add(oldest)
  }
  return { names, needed, spare: spare() }
}

// The files in such a leftover that this release has as well move over, one after
// the other, and all the rest makes room.
async function salvage(from) {
  const name = kind(from) === 'app' ? app : music, old = await caches.open(from)
  for (const { url } of await old.keys()) {
    const blob = files.get(url) === name && await find(from, url)
    if (blob && await genuine(url, blob).catch(() => false)) await store(name, url, blob)
    await old.delete(url)
  }
}

async function precache() {
  if (!appFiles.includes('index.html')) throw new Error('Missing Vector Tide entry point')
  const { names, needed, spare } = await survey()
  for (const name of spare) {
    await salvage(name).catch(() => {}) // What cannot be moved is downloaded.
    await caches.delete(name).catch(() => {})
  }
  try {
    for (const name of [app, music]) {
      await stock(name, names.filter(other => other !== name && kind(other) === kind(name)), needed.has(name))
    }
  } catch (error) {
    // Everything that has arrived is of this release, so the next try goes on
    // from here. Where the room has run out, make some again.
    if (error?.name === 'QuotaExceededError') {
      for (const name of [app, music]) if (!needed.has(name)) await caches.delete(name)
    }
    throw error
  }
  await self.skipWaiting()
}

self.addEventListener('install', event => event.waitUntil(precache()))

async function activate() {
  const note = JSON.stringify({ app, music, time: Date.now() })
  const saved = await store(app, used, note).then(() => true, () => false)
  const names = await caches.keys().catch(() => [])
  for (const name of names) if (kind(name) && !own(name)) {
    // A cache left behind mustn't name itself as the one in use if the new
    // copy of the note ever goes missing.
    if (!await caches.delete(name).catch(() => false) && kind(name) === 'app') {
      await store(name, used, note).catch(() => {})
    }
  }
  // There may have been room for the game but not for its note.
  if (!saved) await store(app, used, note).catch(() => {})
  await self.clients.claim()
}

self.addEventListener('activate', event => event.waitUntil(activate()))

// WebKit probes the first two bytes, then seeks with single byte ranges.
function song(body, range) {
  const headers = { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes' }
  const match = range && /^bytes=(\d*)-(\d*)$/i.exec(range.trim())
  if (!match) return new Response(body, { headers })

  const size = body.size
  const [, first, last] = match
  const start = first ? Number(first) : Math.max(0, size - Number(last))
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1
  if (start > end || start >= size) {
    return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': 'bytes */' + size, 'Content-Length': '0' } })
  }
  headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size
  headers['Content-Length'] = String(end - start + 1)
  return new Response(body.slice(start, end + 1), { status: 206, headers })
}

// A damaged document can't ask for another copy of itself. Start a fresh
// visit from the host, without disturbing other tabs or the arcade's worker.
// If even that visit comes back here, leave the next try to the player.
const again = `<!doctype html>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vector Tide</title><link rel="icon" href="data:,">
<style>
body{margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;background:#0b1125;color:white;font:18px system-ui}
a{display:inline-block;line-height:48px;padding:0 18px;color:#83edff}
</style>
<main>Vector Tide<br><a href="./">Try again</a></main>
<script>
(async () => {
  const reload = performance.getEntriesByType('navigation')[0]?.type === 'reload'
  try {
    const game = await navigator.serviceWorker.getRegistration()
    if (game?.scope === new URL('./', location.href).href) await game.unregister()
  } catch {}
  if (!reload) location.reload()
})()
</script>`

// The host can fill a hole only for as long as it has this release. A page
// that already has some of our code must never get the rest from another one.
async function mend(url, page) {
  const response = await fetch(new Request(url, { cache: 'reload' }))
  if (response.status !== 200) return response
  const blob = await response.blob()
  if (await genuine(url, blob)) {
    await store(app, url, blob).catch(() => {})
    return answer(url, blob)
  }
  return page ? answer(scope + 'index.html', again) : Response.error()
}

async function serve(request, url, name) {
  const page = request.mode === 'navigate', kept = await find(name, url)
  if (name === music) return kept ? song(kept, request.headers.get('Range')) : fetch(request)
  // An empty main module is valid JavaScript. Like an empty document it
  // would leave nobody to notice a failure and offer to try again.
  const check = page || url === scope + 'main.mjs'
  if (kept && (!check || await genuine(url, kept).catch(() => false))) return answer(url, kept)
  return mend(url, page)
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
