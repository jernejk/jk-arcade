import { LEVELS } from './levels.js';
import { BANKS } from './seeds.js';

export const REACHES = [
  ['Blue springs', 'Bell pool', 'White gums', 'Picnic rock', 'Honeycomb', 'Satin falls', 'Glasswater'],
  ['Reed beds', 'Cattail cove', 'Paper sails', 'Turtle rock', 'Tangled roots', 'Dragonflies', 'Birdsong'],
  ['Tidal flats', 'Turn of tide', 'Salt meadow', 'Amber sky', 'Red cliffs', 'Mangrove walk', 'Last light'],
  ['Moon estuary', 'Twin pools', 'Shadow play', 'Nightjar', 'Starlit shoal', 'Silver reach', 'Open sea'],
];

export const JOURNEY_LENGTH = REACHES.length * 6;

function random(seed) {
  let state = seed >>> 0;
  return size => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * size);
  };
}

function shuffled(values, roll) {
  const items = [...values];
  for (let i = items.length - 1; i > 0; i--) {
    const j = roll(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// A seed fixes the shoreline, the number and depth of stacks and the supply.
// Only seeds with a verified win AND enough spring catches enter the banks.
export function buildTray(chapter, bend, seed, palette = 'srndofuw') {
  const roll = random(seed);
  const depth = Math.floor(bend / 2);
  // Each new rule opens with three spare wells. The final two bends leave one.
  const count = 10 - depth - Math.min(2, chapter) - (bend === 5 && chapter === 0 ? 1 : 0);
  const filled = count - (bend < 2 ? 3 : bend < 4 ? 2 : 1);
  const cells = shuffled([0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14], roll);
  const open = shuffled([7, ...cells.slice(0, count - 1)], roll);
  const wells = Array(15).fill(null);
  for (const i of open) wells[i] = [];

  const order = shuffled(open, roll);
  const springs = order.slice(0, chapter === 3 ? 2 : 1);
  const reeds = chapter === 0 ? [] : order.slice(springs.length, 2 * springs.length);
  const total = 2 * (8 + bend + chapter);
  const marks = shuffled(palette, roll).slice(0, Math.min(8, 5 + chapter + depth));
  const pairs = Array.from({ length: total / 2 }, (_, i) => marks[i % marks.length]);
  const supply = shuffled([...pairs, ...pairs], roll);
  const dealt = filled + 3 + depth + Math.min(chapter, 2);
  for (let j = 0; j < dealt; j++) wells[open[j % filled]].push(supply.pop());
  return {
    wells, supply, current: { springs, reeds, tidal: chapter >= 2 },
    chapter, goal: chapter === 3 || bend >= 4 ? 2 : 1,
  };
}

export function journeyTray(index) {
  const chapter = Math.floor(index / 6);
  const bend = index % 6;
  const tray = buildTray(chapter, bend, BANKS[index][0]);
  return { ...tray, name: REACHES[chapter][bend + 1] };
}

export function localDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-');
}

// Rotate a different rule into the creek each day. Every 24 days all reaches
// and difficulty bands appear once. Changing the palette is a bijection, so
// any legal solution for a seed is still a solution on its next visit.
export function dailyTray(day) {
  const serial = Date.parse(day + 'T00:00:00Z') / 86400000;
  const positiveMod = (a, b) => (a % b + b) % b;
  const index = positiveMod(serial * 7, JOURNEY_LENGTH);
  const bank = BANKS[index];
  const seed = bank[1 + positiveMod(Math.floor(serial / JOURNEY_LENGTH), bank.length - 1)];
  const chapter = Math.floor(index / 6);
  const palette = shuffled('srndofuw', random(Math.imul(serial, 0x9e3779b9)));
  return { ...buildTray(chapter, index % 6, seed, palette), name: REACHES[chapter][0] };
}

export function levelFor(mode, index) {
  if (mode === 'daily') return dailyTray(index);
  return mode === 'journey' ? journeyTray(index) : LEVELS[index];
}
