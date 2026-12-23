// The cats, the fabrics and the rooms. All words and numbers, no logic beyond who goes where.
import {seeded} from './kit/motion.js';

export const POSES = ['sleep', 'sit', 'cross'];
// `tone` is the coat's average colour. `by` says how a cat turns up: a count of quilts sewn, or a feat.
export const CATS = [
  {id: 'ginger', name: 'Biscuit', line: 'Falls asleep in the middle of a purr.', tone: [177, 127, 68], by: 0},
  {id: 'smoke', name: 'Drizzle', line: 'Naps when it rains. Also when it doesn’t.', tone: [108, 104, 99], by: 0},
  {id: 'tuxedo', name: 'Button', line: 'Always dressed for dinner. Always early for it.', tone: [59, 56, 50], by: 0},
  {id: 'calico', name: 'Pickle', line: 'Turns round exactly three times before lying down.', tone: [163, 141, 108], by: 0},
  {id: 'tabby', name: 'Moss', line: 'Smells faintly of warm grass.', tone: [126, 107, 80], by: 0},
  {id: 'snow', name: 'Duvet', line: 'Easily lost in clean sheets.', tone: [212, 201, 185], by: 0},
  {id: 'siamese', name: 'Duchess', line: 'Expects the middle of the bed.', tone: [154, 136, 111], by: 3},
  {id: 'tortie', name: 'Toast', line: 'Likes it warm and a little burnt.', tone: [94, 74, 50], by: 6},
  {id: 'cocoa', name: 'Truffle', line: 'Sleeps under things, never on them.', tone: [101, 71, 48], by: 10},
  {id: 'silver', name: 'Tinsel', line: 'Steals ribbon. Denies everything.', tone: [143, 135, 123], by: 15},
  {id: 'fluff', name: 'Meringue', line: 'Nobody has ever seen those feet.', tone: [204, 185, 157], by: 21},
  {id: 'marmalade', name: 'Marmalade', line: 'Sticks to whoever sits down first.', tone: [191, 154, 110], by: 28},
  {id: 'lilac', name: 'Thistle', line: 'Soft, on certain conditions.', tone: [163, 149, 159], by: 36},
  {id: 'midnight', name: 'Soot', line: 'Comes in by the chimney.', tone: [37, 36, 35], by: 45},
  {id: 'spots', name: 'Safari', line: 'Stalks socks across the landing.', tone: [147, 115, 73], by: 55},
  {id: 'jumper', name: 'Noodle', line: 'Knitted the jumper. Regrets the sleeves.', tone: [181, 114, 107], by: 66},
  {id: 'stars', name: 'Orion', line: 'Only ever works the night shift.', tone: [62, 67, 80], by: 'nights', need: 7},
  {id: 'berry', name: 'Jam', line: 'Was found asleep in the pantry. Twice.', tone: [202, 123, 118], by: 'candle', need: 60},
  {id: 'cloud', name: 'Nimbus', line: 'Drifts off. Drifts back.', tone: [182, 190, 190], by: 'moons', need: 100},
  {id: 'patchwork', name: 'Scraps', line: 'Made from what was left of everyone else’s quilts.', tone: [176, 141, 118], by: 'room', need: 36},
];
export const catBy = Object.fromEntries(CATS.map(cat => [cat.id, cat]));
export const howCome = cat => typeof cat.by === 'number' ? `Turns up when you have sewn ${cat.by} quilts.` : {
  nights: 'Turns up after seven of Tonight’s quilts.',
  candle: 'Turns up when one candle sees 60 cats to bed.',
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
  given: {title: 'Early sleepers', text: 'Some cats are already tucked in under a blanket. They stay put, so work around them.', art: 4},
  bowls: {title: 'Goldfish bowls', text: 'The number says how many cats sleep in the squares right around the bowl.', art: 0},
  cukes: {title: 'Cucumbers', text: 'No cat will sleep next to a cucumber. Not even at the corner.', art: 1},
  boxes: {title: 'Cardboard boxes', text: 'A box is a good place for a cat. The label at the top says how many of the boxes get one.', art: 2},
  twins: {title: 'Twin patches', text: 'A patch with a 2 on it wants two cats. They still can’t touch.', art: 7},
  pairs: {title: 'A full house', text: 'Every row, column and patch wants two cats. No touching, as ever.', art: 6},
};
export const twistsOf = p => [p.given?.length && 'given', p.bowls?.length && 'bowls', p.cukes?.length && 'cukes', p.boxes?.length && 'boxes', p.w && 'twins', p.k === 2 && 'pairs'].filter(Boolean);

// Picks a fabric for every patch so neighbours look different, then a coat for every patch that
// stands out against it. The same quilt always gets the same look for the same set of cats.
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
  // Brown cats vanish in cardboard.
  if (p.boxes?.length) known = known.filter(id => id !== 'cocoa' && id !== 'spots');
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
