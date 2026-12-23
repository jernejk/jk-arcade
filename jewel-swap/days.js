// Today's piece: a new rosette every day, the same one for everybody, with a twist for each weekday.
import {SHAPES, needOf, rosette} from './pieces.js';
import {dayNumber} from './kit/store.js';

export const FIRST_DAY = '2026-12-01', ROUND = 420;           // after sixty weeks the patterns start over
export const WEEK = [
  {name: 'A fresh start', line: 'Five colours and a plain tray.', hue: 210, make: {colours: 5, stones: 112}},
  {name: 'An odd tray', line: 'A tray of another shape every week.', hue: 285, make: {colours: 6, stones: 118}, odd: true},
  {name: 'Pearls', line: 'Bring them down to the rim.', hue: 195, make: {colours: 6, stones: 122, pearls: 9}},
  {name: 'Frost', line: 'Frozen jewels have to be matched twice.', hue: 225, make: {colours: 6, stones: 126}, frost: 14},
  {name: 'The tipping tray', line: 'Every fourth move it tips over.', hue: 20, make: {colours: 6, stones: 128}, tips: 4},
  {name: 'Geodes', line: 'Crack one for three jewels you need.', hue: 115, make: {colours: 7, stones: 138}, geodes: 8},
  {name: 'The big one', line: 'All seven jewels, and some that change colour.', hue: 325, make: {colours: 7, stones: 170}, moods: 6},
];
export const weekday = day => (dayNumber(day) + 3) % 7;                                 // Monday is 0
export const number = day => ((dayNumber(day) - dayNumber(FIRST_DAY)) % ROUND + ROUND) % ROUND;
// Piece `n` of the round. Its weekday follows from the first day.
export function daily(n) {
  const w = (weekday(FIRST_DAY) + n) % 7, week = WEEK[w], stones = rosette('day' + n, week.make), shape = week.odd ? Object.values(SHAPES)[Math.floor(n / 7) % 6] : null;
  return {week, stones, options: {need: needOf(stones), seed: 'day' + n, shape, frost: week.frost, geodes: week.geodes, moods: week.moods, tips: week.tips}};
}
// Marks for the whole round, two signs a day: the most moves for three sparkles and for two.
const SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const spellMarks = list => list.map(([a, b]) => SIGNS[Math.min(63, a)] + SIGNS[Math.min(63, b)]).join('');
export const marksOf = (text, n) => text?.length > n * 2 + 1 ? [SIGNS.indexOf(text[n * 2]), SIGNS.indexOf(text[n * 2 + 1])] : [26, 31];
// Days in a row, up to today or yesterday. A missed day never costs more than that: any day can still be made.
export function run(days, today) { let n = dayNumber(today), many = 0; const key = v => new Date(v * 864e5 + 432e5).toISOString().slice(0, 10); if (!days[key(n)]) n--; while (days[key(n)]) { many++; n--; } return many; }
