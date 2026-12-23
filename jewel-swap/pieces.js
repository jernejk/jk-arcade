// The collections, what is new in each of them, and how a piece is written down. No drawing here.
import {seeded} from './kit/motion.js';

export const SHAPES = {
  round: ['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'],
  heart: ['.##..##.', '########', '########', '########', '########', '.######.', '..####..', '...##...'],
  hourglass: ['########', '########', '.######.', '..####..', '..####..', '.######.', '########', '########'],
  ring: ['########', '########', '########', '###..###', '###..###', '########', '########', '########'],
  cross: ['..####..', '..####..', '########', '########', '########', '########', '..####..', '..####..'],
  bow: ['##....##', '###..###', '########', '########', '########', '########', '###..###', '##....##'],
};
const odd = i => Object.keys(SHAPES)[i % 6], climb = (from, to) => i => Math.round(from + (to - from) * i / 11);
// twist(i) is what the packer and the tray need for piece `i`: how many colours and stones, and what is odd about it.
// Pearls take the place of the seventh colour.
export const COLLECTIONS = [
  {id: 'garden', name: 'The Garden', hue: 150, line: 'Match three to fill the brooch.', twist: i => ({colours: 5, stones: climb(60, 96)(i)}),
    pieces: ['Daisy', 'Tulip', 'Lucky Clover', 'Rose', 'Sunflower', 'Lily', 'Thistle', 'Poppy', 'Snowdrop', 'Toadstool', 'Violets', 'Pansy']},
  {id: 'wings', name: 'Wings', hue: 285, line: 'Trays of every shape.', twist: i => ({colours: i < 5 ? 5 : 6, stones: climb(92, 124)(i), shape: i ? odd(i - 1) : null}),
    pieces: ['Butterfly', 'Scarab', 'Dragonfly', 'Ladybird', 'Bumblebee', 'Luna Moth', 'Cicada', 'Stag Beetle', 'Swallowtail', 'Firefly', 'Spider', 'Peacock Eye']},
  {id: 'sea', name: 'The Deep', hue: 200, line: 'Bring the pearls down to the rim.', more: 'They don’t match anything. Clear what lies under them and they roll out by themselves.', twist: i => ({colours: 6, stones: climb(112, 138)(i), pearls: climb(6, 12)(i)}),
    pieces: ['Angelfish', 'Scallop', 'Starfish', 'Seahorse', 'Crab', 'Octopus', 'Turtle', 'Jellyfish', 'Whale', 'Lobster', 'Manta', 'Pufferfish']},
  {id: 'orchard', name: 'Frost in the Orchard', hue: 185, line: 'Frozen jewels have to be matched twice.', more: 'You can’t drag one, but you can line others up with it.', twist: i => ({colours: 6, stones: climb(120, 144)(i), frost: climb(6, 20)(i) & ~1}),
    pieces: ['Cherries', 'Lemon', 'Strawberry', 'Pineapple', 'Grapes', 'Pear', 'Pomegranate', 'Watermelon', 'Apple', 'Fig', 'Orange', 'Plum']},
  {id: 'aviary', name: 'The Aviary', hue: 225, line: 'All seven jewels at once.', twist: i => ({colours: 7, stones: climb(138, 160)(i)}),
    pieces: ['Swallow', 'Owl', 'Peacock', 'Kingfisher', 'Hummingbird', 'Swan', 'Parrot', 'Robin', 'Flamingo', 'Toucan', 'Crane', 'Rooster']},
  {id: 'toybox', name: 'The Toy Box', hue: 25, line: 'Every few moves the tray tips over.', more: 'The arrows on the rim show which side is next, and the rubies between them count the moves.', twist: i => ({colours: i < 6 ? 6 : 7, stones: climb(136, 160)(i), tips: i < 4 ? 5 : i < 8 ? 4 : 3}),
    pieces: ['Hot-Air Balloon', 'Teapot', 'Rocket', 'Sailing Boat', 'Carousel Horse', 'Spinning Top', 'Steam Engine', 'Kite', 'Lighthouse', 'Drum', 'Alarm Clock', 'Ballerina']},
  {id: 'sky', name: 'The Night Sky', hue: 250, line: 'Pearls again, in trays of every shape.', twist: i => ({colours: 6, stones: climb(142, 164)(i), pearls: climb(8, 13)(i), shape: odd(i)}),
    pieces: ['Crescent', 'Sun', 'Comet', 'Saturn', 'Star', 'Thunder', 'Rainbow', 'Eclipse', 'Snowflake', 'Sun and Moon', 'Galaxy', 'Daybreak']},
  {id: 'forest', name: 'The Deep Wood', hue: 115, line: 'Crack geodes for the jewels you need.', more: 'Make a match right beside one, twice, and three jewels fall out of it.', twist: i => ({colours: 7, stones: climb(150, 170)(i), geodes: climb(4, 10)(i) & ~1}),
    pieces: ['Fox', 'Hedgehog', 'Stag', 'Bear', 'Squirrel', 'Rabbit', 'Badger', 'Snail', 'Frog', 'Pine', 'Oak', 'Wolf']},
  {id: 'masquerade', name: 'The Masquerade', hue: 325, line: 'Some jewels change with every swap.', more: 'The small jewel on the ring shows what it turns into next.', twist: i => ({colours: 7, stones: climb(156, 176)(i), moods: climb(4, 10)(i) & ~1}),
    pieces: ['Harlequin', 'Fan', 'Jester', 'Violin', 'Feathers', 'Goblet', 'Key', 'Lute', 'Chandelier', 'Lantern', 'Queen of Hearts', 'Hourglass']},
  {id: 'legends', name: 'Legends', hue: 5, line: 'Everything the bench has taught you.', twist: i => ({colours: 7, stones: climb(164, 190)(i), ...[{frost: 12}, {geodes: 8}, {moods: 8, shape: 'round'}, {tips: 3}, {pearls: 12, frost: 8, colours: 6}, {geodes: 6, moods: 6}, {tips: 3, shape: 'ring'}, {frost: 14, geodes: 6}, {pearls: 13, tips: 4, colours: 6}, {moods: 8, frost: 10}, {geodes: 8, shape: 'bow'}, {pearls: 10, frost: 8, geodes: 4, moods: 4, colours: 6}][i]}),
    pieces: ['Dragon', 'Phoenix', 'Unicorn', 'Griffin', 'Mermaid', 'Nine-Tailed Fox', 'Pegasus', 'Sphinx', 'Sea Serpent', 'Crown', 'Orb', 'Winged Lion']},
];
export const WIDE = 384, HIGH = 341;           // the space a piece is drawn in

// ---------------------------------------------------------------- writing a piece down
// Seven signs a stone: x and y in tenths, size, kind and the way it points.
const SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', two = v => SIGNS[v >> 6] + SIGNS[v & 63];
export const spell = stones => stones.map(s => two(Math.round(s.x * 10)) + two(Math.round(s.y * 10)) + SIGNS[Math.max(0, Math.min(63, Math.round((s.r - 4) * 3)))] + SIGNS[s.kind] + SIGNS[Math.round(((s.way?.angle ?? s.angle ?? 0) / Math.PI + 2) * 32) % 64]).join('');
export function unspell(text) {
  const at = i => SIGNS.indexOf(text[i]), out = [];
  for (let i = 0; i + 6 < text.length; i += 7) out.push({x: (at(i) * 64 + at(i + 1)) / 10, y: (at(i + 2) * 64 + at(i + 3)) / 10, r: at(i + 4) / 3 + 4, kind: at(i + 5), angle: at(i + 6) / 32 * Math.PI});
  return out;
}
export const needOf = stones => { const need = Array(8).fill(0); for (const s of stones) need[s.kind]++; return need; };
// What the tray wants to know about piece `i` of a collection.
export function jobOf(c, i, stones, seed) {
  const {shape, frost, geodes, moods, tips} = c.twist(i);
  return {need: needOf(stones), seed, shape: shape ? SHAPES[shape] : null, frost, geodes, moods, tips};
}

// ---------------------------------------------------------------- a new piece every day
// Rosettes: rings of jewels round a middle one, like looking into a kaleidoscope. No picture needed.
export function rosette(seed, {colours = 6, stones = 130, pearls = 0} = {}) {
  const random = seeded('rosette' + seed), folds = random.pick([5, 6, 6, 7, 8, 8, 9, 10]), kinds = random.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, colours), cx = WIDE / 2, cy = HIGH / 2, edge = 160;
  const heart = 1.5 + random() * .5, turn = random.int(5), wild = Array.from({length: 24}, () => random()), tilt = random.int(2) / 2;
  // Rings outwards, each a multiple of the fold. The stones shrink or grow until there are about as many as asked for.
  const plan = base => {
    const rings = [{at: 0, size: base * heart, many: 1, shift: 0}];
    for (let r = base * heart, ring = 0; ; ring++) {
      const size = base * [1.05, .82, 1.28, .92, 1.12][(ring + turn) % 5] * (.94 + wild[ring] * .12), at = r + size * 1.04;
      if (at + size > edge + 3 || ring > 11) break;
      let many = Math.floor(Math.PI / Math.asin(Math.min(1, size * 1.03 / at)));
      many = many >= folds ? many - many % folds : many >= 5 ? many : folds;
      rings.push({at, size, many, shift: wild[ring + 12] < .5 ? 0 : .5});
      r = at + size * .96;
    }
    const last = rings.at(-1);
    return [...rings, {at: last.at + last.size + base * .9, size: base * .92, many: folds, shift: tilt}];
  };
  let base = Math.sqrt(edge * edge * .60 / stones), rings = plan(base);
  for (let round = 0, least = 1e9, b = base; round < 14; round++) { const tried = plan(b), all = tried.reduce((n, r) => n + r.many, 0), off = Math.abs(all / stones - 1); if (off < least) { least = off; rings = tried; } b *= Math.sqrt(all / stones) ** .7 * (1 + (wild[round] - .5) * .04); }
  // Two or three jewels take turns in a long ring. The biggest shares go first, each to the jewel
  // that has the fewest places, and never the same one in rings that touch.
  const even = rings.reduce((n, r) => n + r.many, 0) / colours, parts = [];
  rings.forEach((r, i) => { let turns = r.many % 2 === 0 && r.many >= 10 && (r.many > even * .8 || random() < .5) ? 2 : 1; if (r.many % 3 === 0 && r.many / 2 > even * .8) turns = 3; r.kinds = Array(turns).fill(-1); for (let t = 0; t < turns; t++) parts.push({ring: i, turn: t, many: r.many / turns}); });
  const have = new Map(kinds.map(k => [k, 0]));
  for (const p of parts.sort((a, b) => b.many - a.many || a.ring - b.ring)) {
    const near = [rings[p.ring - 1], rings[p.ring], rings[p.ring + 1]].flatMap(r => r?.kinds ?? []), pick = [...have].sort((a, b) => (near.includes(a[0]) - near.includes(b[0])) * even * .7 + a[1] - b[1])[0][0];
    rings[p.ring].kinds[p.turn] = pick;
    have.set(pick, have.get(pick) + p.many);
  }
  // A ring, or every second jewel of one, turns to pearls: the one with about the right number.
  if (pearls) { const p = parts.filter(p => p.ring).sort((a, b) => Math.abs(a.many - pearls) - Math.abs(b.many - pearls))[0]; rings[p.ring].kinds[p.turn] = 7; }
  const out = [];
  for (const {at, size, many, shift, kinds: own} of rings) for (let i = 0; i < many; i++) { const a = (i + shift) / many * 2 * Math.PI - Math.PI / 2; out.push({x: cx + Math.cos(a) * at, y: cy + Math.sin(a) * at, r: size, kind: own[i % own.length], angle: at ? a : -Math.PI / 2}); }
  return out;
}
