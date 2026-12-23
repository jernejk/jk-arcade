/* Loose Ends offline. Raise the version with every release. */
importScripts('kit/sw-kit.js');
const takes = (name, n) => Array.from({length: n}, (_, i) => `sounds/${name}-${i + 1}.mp3`), sounds = (...names) => names.map(name => `sounds/${name}.mp3`), art = (...names) => names.map(name => `art/${name}.webp`);
serveGame({
  name: 'loose-ends', version: '2.0.0', first: [/^loose-ends:[1-4]$/],
  core: [
    'style.css', 'main.js', 'play.js', 'show.js', 'stage.js', 'mesh.js', 'rack.js', 'charms.js', 'flight.js', 'figure.js', 'bodies.js', 'rules.js', 'level.js', 'solver.js', 'guide.js',
    'cabinet.js', 'ropes.js', 'days.js', 'save.js', 'layout.js', 'sheets.js', 'sounds.js', 'knots.json', 'days.json', 'manifest.webmanifest',
    'kit/gl.js', 'kit/motion.js', 'kit/page.js', 'kit/sound.js', 'kit/store.js', 'fonts/calistoga.woff2', 'fonts/instrument-sans.woff2', ...art('title', 'kitchen'), 'art/icon-192.png',
  ],
  rest: [
    ...takes('tap', 2), ...takes('slide', 5), ...takes('hop', 3), ...takes('whirr', 4), ...takes('wound', 4), ...takes('peg', 3), ...takes('knock', 3), ...takes('back', 3), ...sounds('start', 'full', 'glaze', 'china', 'uke', 'bass', 'acc'), ...takes('roll', 2),
    ...art('farm', 'town', 'sea', 'garden', 'toys', 'basket', 'bow', 'hem', 'lock', 'thick', 'how-pull', 'how-spool', 'how-peg', 'how-turn'),
    ...takes('button', 3), ...takes('bow', 2), ...takes('locked', 2), ...takes('crowded', 2), ...takes('peek', 2), ...takes('egg', 5), ...takes('chuck', 2),
    ...sounds('key', 'open', 'down', 'leave', 'card', 'snap', 'stomp', 'tamb', 'gtr', 'harp', 'harm', 'flute', 'clar', 'glock'), 'art/icon-180.png', 'art/icon-512.png', 'art/icon-mask.png',
  ],
});
