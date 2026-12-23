// Who sleeps here, the fabrics and the rooms. All words and numbers, no logic beyond who goes where.
// The code calls every sleeper a cat, whatever it is. That is how they came in, and the save still says so.
import {seeded} from './kit/motion.js';

export const POSES = ['sleep', 'sit', 'cross'];
// `tone` is the coat's average colour. `by` says how somebody turns up: a count of quilts sewn, or a feat.
// `voice` is what you hear when they are poked. `boxed: false` keeps those who vanish in cardboard out of the boxes.
export const CATS = [
  {id: 'koala', name: 'Gumnut', line: 'Sleeps twenty hours a day. Working on the other four.', tone: [164, 158, 147], by: 0, voice: 'snuffle'},
  {id: 'otter', name: 'Pebble', line: 'Holds paws in bed, so nobody drifts off alone.', tone: [116, 92, 70], by: 0, voice: 'squeak'},
  {id: 'wombat', name: 'Doona', line: 'Takes up the whole bed. Calls it cuddling.', tone: [156, 124, 85], by: 0, voice: 'snuffle', boxed: false},
  {id: 'ginger', name: 'Biscuit', line: 'Falls asleep in the middle of a purr.', tone: [177, 127, 68], by: 0, voice: 'meow'},
  {id: 'quokka', name: 'Sunny', line: 'Fast asleep, and still smiling.', tone: [170, 126, 69], by: 0, voice: 'squeak', boxed: false},
  {id: 'corgi', name: 'Crumpet', line: 'Short legs, long naps.', tone: [198, 150, 100], by: 0, voice: 'yip'},
  {id: 'penguin', name: 'Skipper', line: 'Waddles in, falls over, stays there.', tone: [105, 111, 118], by: 2, voice: 'chirp'},
  {id: 'platypus', name: 'Puddle', line: 'Part duck, part beaver, all asleep.', tone: [101, 82, 69], by: 4, voice: 'snuffle'},
  {id: 'siamese', name: 'Duchess', line: 'Expects the middle of the bed.', tone: [154, 136, 111], by: 6, voice: 'meow'},
  {id: 'echidna', name: 'Thimble', line: 'Brings its own pins to the quilt.', tone: [119, 91, 63], by: 9, voice: 'snuffle'},
  {id: 'bunny', name: 'Clover', line: 'Ears down, lights out.', tone: [218, 197, 171], by: 12, voice: 'squeak'},
  {id: 'redpanda', name: 'Ember', line: 'Its tail is the blanket. Also the pillow.', tone: [164, 109, 70], by: 15, voice: 'squeak'},
  {id: 'calico', name: 'Pickle', line: 'Turns round exactly three times before lying down.', tone: [163, 141, 108], by: 18, voice: 'meow'},
  {id: 'possum', name: 'Scuttle', line: 'Was on the roof all night. Sorry about the noise.', tone: [143, 124, 107], by: 22, voice: 'squeak'},
  {id: 'wallaby', name: 'Hopscotch', line: 'Kicks in its sleep. Big feet, too.', tone: [153, 119, 88], by: 26, voice: 'snuffle', boxed: false},
  {id: 'duckling', name: 'Custard', line: 'Follows anybody who looks tired.', tone: [230, 189, 93], by: 30, voice: 'chirp'},
  {id: 'tuxedo', name: 'Button', line: 'Always dressed for dinner. Always early for it.', tone: [59, 56, 50], by: 34, voice: 'meow'},
  {id: 'capybara', name: 'Tub', line: 'Gets on with everybody. Even at bath time.', tone: [176, 129, 73], by: 39, voice: 'snuffle', boxed: false},
  {id: 'curly', name: 'Waffle', line: 'Mostly curls. Some dog.', tone: [189, 137, 85], by: 44, voice: 'yip', boxed: false},
  {id: 'glider', name: 'Zephyr', line: 'Comes in late. Lands on somebody.', tone: [136, 124, 113], by: 49, voice: 'squeak'},
  {id: 'seal', name: 'Snowball', line: 'Rolls over. That’s the whole trick.', tone: [214, 206, 194], by: 54, voice: 'snuffle'},
  {id: 'jumper', name: 'Noodle', line: 'Knitted the jumper. Regrets the sleeves.', tone: [181, 114, 107], by: 60, voice: 'meow'},
  {id: 'devil', name: 'Rumble', line: 'Snores like a chainsaw. Sweet otherwise.', tone: [84, 72, 67], by: 66, voice: 'snuffle'},
  {id: 'panda', name: 'Dumpling', line: 'Fell asleep with a snack. Woke up without one.', tone: [140, 132, 120], by: 72, voice: 'snuffle'},
  {id: 'bilby', name: 'Whisper', line: 'Hears a biscuit tin from two rooms away.', tone: [154, 144, 143], by: 79, voice: 'squeak'},
  {id: 'midnight', name: 'Soot', line: 'Comes in by the chimney.', tone: [37, 36, 35], by: 86, voice: 'meow'},
  {id: 'numbat', name: 'Pinstripe', line: 'Dressed for the office. Never made it.', tone: [147, 116, 92], by: 93, voice: 'squeak'},
  {id: 'kookaburra', name: 'Chuckles', line: 'Laughs in its sleep. Nobody knows why.', tone: [156, 142, 124], by: 100, voice: 'chirp'},
  {id: 'stars', name: 'Orion', line: 'Only ever works the night shift.', tone: [62, 67, 80], by: 'nights', need: 7, voice: 'meow'},
  {id: 'axolotl', name: 'Bubblegum', line: 'Was found asleep in the bath. Twice.', tone: [220, 156, 153], by: 'candle', need: 60, voice: 'blub'},
  {id: 'lamb', name: 'Nimbus', line: 'Counts itself to sleep. Never gets past one.', tone: [202, 199, 191], by: 'moons', need: 100, voice: 'baa'},
  {id: 'patchwork', name: 'Scraps', line: 'Made from what was left of everybody else’s quilts.', tone: [176, 141, 118], by: 'room', need: 36, voice: 'meow'},
];
export const catBy = Object.fromEntries(CATS.map(cat => [cat.id, cat]));
export const howCome = cat => typeof cat.by === 'number' ? `Turns up when you have sewn ${cat.by} quilts.` : {
  nights: 'Turns up after seven of Tonight’s quilts.',
  candle: 'Turns up when one candle sees 60 sleepers to bed.',
  moons: 'Turns up when you have collected 100 moons.',
  room: 'Turns up when every quilt in one room has all three moons.',
}[cat.by];

// `tile` keeps every print at its own scale: how often it repeats across and down.
export const FABRICS = [
  {name: 'red check', tone: [210, 108, 94], tile: [0.942, 1.102]}, {name: 'spotted', tone: [231, 149, 25], tile: [1.386, 1.069]}, {name: 'starry', tone: [46, 51, 80], tile: [1.022, 1.000]}, {name: 'daisy', tone: [76, 112, 93], tile: [1.239, 1.154]},
  {name: 'heart', tone: [99, 36, 76], tile: [1.288, 1.197]}, {name: 'rosebud', tone: [222, 180, 145], tile: [1.400, 1.069]}, {name: 'striped', tone: [140, 177, 206], tile: [1.391, 1.160]}, {name: 'tartan', tone: [94, 126, 60], tile: [1.207, 1.094]},
  {name: 'zigzag', tone: [218, 125, 74], tile: [1.085, 1.333]}, {name: 'moonlit', tone: [91, 87, 71], tile: [1.085, 1.091]}, {name: 'pink', tone: [242, 149, 160], tile: [1.017, 1.304]}, {name: 'paw-print', tone: [116, 79, 55], tile: [1.029, 1.373]},
];
export const lightOf = ([r, g, b]) => (.3 * r + .59 * g + .11 * b) / 255;
const apart = (a, b) => Math.hypot((a[0] - b[0]) * .55, (a[1] - b[1]) * .77, (a[2] - b[2]) * .42) / 100;

export const ROOMS = [
  {id: 'cupboard', name: 'The Airing Cupboard', line: 'It’s warm in here, and somebody left the door open.'},
  {id: 'kitchen', name: 'The Kitchen', line: 'The stove is still ticking.', twist: 'given'},
  {id: 'bay', name: 'The Bay Window', line: 'Three goldfish and a very interested audience.', twist: 'bowls'},
  {id: 'garden', name: 'The Kitchen Garden', line: 'Mind the cucumbers.', twist: 'cukes'},
  {id: 'hallway', name: 'The Hallway', line: 'The parcels came. The parcels are occupied.', twist: 'boxes'},
  {id: 'attic', name: 'The Attic', line: 'Two of everything, and two of everyone.', twist: 'twins'},
  {id: 'library', name: 'The Library', line: 'Quiet, please. It’s working.'},
  {id: 'harbour', name: 'The Harbour', line: 'The boats rock. That helps.'},
  {id: 'rooftops', name: 'The Rooftops', line: 'Every chimney is taken.'},
  {id: 'moon', name: 'The Moon', line: 'It turns out there’s room for everybody.', twist: 'pairs'},
];
export const PER_ROOM = 12;
export const TWISTS = {
  given: {title: 'Early sleepers', text: 'Some are already tucked in under a blanket. They stay put, so work around them.', art: 4},
  bowls: {title: 'Goldfish bowls', text: 'The number says how many sleep in the squares right around the bowl.', art: 0},
  cukes: {title: 'Cucumbers', text: 'Nobody will sleep next to a cucumber. Not even at the corner.', art: 1},
  boxes: {title: 'Cardboard boxes', text: 'Everybody loves a box. The label at the top says how many of the boxes get a sleeper.', art: 2},
  twins: {title: 'Twin patches', text: 'A patch with a 2 on it wants two sleepers. They still can’t touch.', art: 7},
  pairs: {title: 'A full house', text: 'Every row, column and patch wants two sleepers. No touching, as ever.', art: 6},
};
export const twistsOf = p => [p.given?.length && 'given', p.bowls?.length && 'bowls', p.cukes?.length && 'cukes', p.boxes?.length && 'boxes', p.w && 'twins', p.k === 2 && 'pairs'].filter(Boolean);

// Picks a fabric for every patch so neighbours look different, then a coat for every patch that
// stands out against it. The same quilt always gets the same look for the same set of sleepers.
export function dress(p, m, known) {
  const random = seeded(p.id + ':' + p.r), neighbours = new Set();
  for (let c = 0; c < m.size; c++) for (const d of [c + 1, c + m.n]) {
    if (d >= m.size || d === c + 1 && d % m.n === 0) continue;
    const a = m.patchOf[c], b = m.patchOf[d];
    if (a !== b) neighbours.add(Math.min(a, b) * 16 + Math.max(a, b));
  }
  const pairs = [...neighbours].map(v => [v >> 4, v & 15]), order = FABRICS.map((_, i) => i);
  let cloth = null, best = -1;
  for (let i = 0; i < 90; i++) {
    const pick = random.shuffle(order), worst = Math.min(9, ...pairs.map(([a, b]) => apart(FABRICS[pick[a]].tone, FABRICS[pick[b]].tone)));
    if (worst > best) { best = worst; cloth = pick.slice(0, m.patches); }
  }
  const coats = [];
  // Some coats vanish in cardboard.
  if (p.boxes?.length) known = known.filter(id => catBy[id].boxed !== false);
  let left = random.shuffle(known);
  // The patch with the fewest good matches chooses first.
  const patches = cloth.map((f, i) => ({i, f, good: known.filter(id => apart(catBy[id].tone, FABRICS[f].tone) > .42).length})).sort((a, b) => a.good - b.good);
  for (const {i, f} of patches) {
    if (!left.length) left = random.shuffle(known);
    const best = left.map(id => ({id, v: apart(catBy[id].tone, FABRICS[f].tone) + random() * .35})).sort((a, b) => b.v - a.v)[0].id;
    coats[i] = best;
    left = left.filter(id => id !== best);
  }
  return {cloth, coats, shift: cloth.map(() => [random(), random()])};
}
