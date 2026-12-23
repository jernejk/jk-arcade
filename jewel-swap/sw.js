/* Jewel Swap offline. Raise the version with every release. */
importScripts('kit/sw-kit.js');
const ROOMS = ['garden', 'wings', 'sea', 'orchard', 'aviary', 'toybox', 'sky', 'forest', 'masquerade', 'legends'];
const takes = (name, n) => Array.from({length: n}, (_, i) => `sounds/${name}-${i + 1}.mp3`), sounds = names => names.map(name => `sounds/${name}.mp3`);
serveGame({
  name: 'jewel-swap', version: '2.0.0', first: [/^jewel-swap-(?:[a-f0-9]{12}(?:-tap\d+)?|(?:mothlight|picture-studio)-\d+)$/], stay: true,
  core: [
    'style.css', 'main.js', 'play.js', 'rules.js', 'show.js', 'scene.js', 'jewels.js', 'gold.js', 'bench.js', 'fx.js', 'cabinet.js', 'pieces.js', 'days.js', 'save.js', 'layout.js', 'sheets.js', 'sounds.js',
    'pieces.json', 'days.json', 'title.json', 'manifest.webmanifest', 'kit/gl.js', 'kit/motion.js', 'kit/page.js', 'kit/sound.js', 'kit/store.js',
    'fonts/fraunces.woff2', 'fonts/instrument-sans.woff2', 'art/gold/title.webp', 'art/gold/garden.webp', 'art/icon-192.png',
  ],
  rest: [
    'classic.html', 'mothlight.html', ...takes('tap', 2), ...takes('land', 6), ...takes('swap', 4), ...takes('pick', 3), ...takes('no', 3), ...takes('match', 4), ...takes('crystal', 3), ...takes('set', 4), ...sounds(['open', 'tray', 'vib', 'bass']),
    ...ROOMS.slice(1).map(room => `art/gold/${room}.webp`),
    ...takes('made', 3), ...takes('beam', 3), ...takes('burst', 3), ...takes('thaw', 3), ...takes('crack', 3), ...takes('dust', 2), ...takes('wing', 3), ...takes('slide', 2), ...takes('star', 3), ...takes('tick', 2), ...takes('brush', 5),
    ...sounds(['prism', 'geode', 'tip', 'stir', 'back', 'home', 'rise', 'done', 'unlock', 'bell', 'close', 'ride', 'hat', 'pizz', 'clar', 'flute', 'bow', 'glock']), 'art/icon-180.png', 'art/icon-512.png', 'art/icon-mask.png',
  ],
});
