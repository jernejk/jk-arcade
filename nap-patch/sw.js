/* Nap Patch offline. Raise the version with every release. */
importScripts('kit/sw-kit.js');
const COATS = ['koala', 'otter', 'wombat', 'ginger', 'quokka', 'corgi', 'penguin', 'platypus', 'siamese', 'echidna', 'bunny', 'redpanda', 'calico', 'possum', 'wallaby', 'duckling', 'tuxedo', 'capybara', 'curly', 'glider', 'seal', 'jumper', 'devil', 'panda', 'bilby', 'midnight', 'numbat', 'kookaburra', 'stars', 'axolotl', 'lamb', 'patchwork'];
const ROOMS = ['cupboard', 'kitchen', 'bay', 'garden', 'hallway', 'attic', 'library', 'harbour', 'rooftops', 'moon'];
const takes = (name, n) => Array.from({length: n}, (_, i) => `sounds/${name}-${i + 1}.mp3`);
serveGame({
  name: 'nap-patch', version: '2.1.0', first: [/^nap-patch:[1-4]$/],
  core: [
    'style.css', 'main.js', 'play.js', 'scene.js', 'quilt.js', 'rules.js', 'cast.js', 'words.js', 'save.js', 'layout.js', 'nights.js', 'sheets.js', 'sounds.js', 'levels.json', 'manifest.webmanifest',
    'kit/gl.js', 'kit/motion.js', 'kit/page.js', 'kit/sound.js', 'kit/sprites.js', 'kit/store.js',
    'fonts/nunito-latin.woff2', 'art/bed.webp', 'art/fabric.webp', 'art/props.webp', 'art/basket.webp', 'art/basket-front.webp', 'art/title.webp', 'art/icon-192.png', 'art/rooms/cupboard.webp',
    ...COATS.slice(0, 6).map(coat => `art/sleepers/${coat}.webp`),
  ],
  rest: [
    ...takes('tap', 2), ...takes('stitch', 6), ...takes('flap', 4), ...takes('land', 4), ...takes('unpick', 3), 'sounds/harp.mp3', 'sounds/bass.mp3', 'sounds/glock.mp3',
    ...takes('box', 2), ...takes('grumble', 3), ...takes('meow', 4), ...takes('prr', 3), ...takes('snuffle', 3), ...takes('squeak', 3), ...takes('yip', 2), ...takes('chirp', 2), ...takes('blub', 2), ...['baa', 'duvet', 'machine', 'match', 'blow', 'purr', 'snore', 'crickets', 'fire'].map(name => `sounds/${name}.mp3`),
    ...COATS.slice(6).map(coat => `art/sleepers/${coat}.webp`), ...ROOMS.slice(1).map(room => `art/rooms/${room}.webp`), 'art/icon-180.png', 'art/icon-512.png', 'art/icon-mask.png',
  ],
});
