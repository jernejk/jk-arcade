// Today's knot: the same one for everybody, and the week gets harder towards Sunday.
import {dayNumber} from './kit/store.js';

export const FIRST_DAY = '2026-12-23', ROUND = 364;            // after 52 weeks the knots start over
export const WEEK = [
  {name: 'Monday mending', line: 'A loose one, to start the week.', w: 0},
  {name: 'Tuesday tidying', line: 'Still loose, with one small catch.', w: 0},
  {name: 'Midweek muddle', line: 'It’s getting tight. Look before you pull.', w: 1},
  {name: 'Thursday tangle', line: 'Tight, and something is tied, locked or thick.', w: 1},
  {name: 'Friday knot', line: 'A long one with two catches.', w: 1},
  {name: 'Saturday snarl', line: 'Knotted. Take your time.', w: 2},
  {name: 'Sunday stubborn', line: 'The hardest knot of the week.', w: 2},
];
export const weekday = day => (dayNumber(day) + 3) % 7;                                 // Monday is 0
// Which knot of the pack a day gets. The pack starts on a Monday.
const START = dayNumber(FIRST_DAY) - weekday(FIRST_DAY);
export const number = day => ((dayNumber(day) - START) % ROUND + ROUND) % ROUND;
// Days in a row, up to today or yesterday. A missed day never costs more than that: any day can still be done.
export function run(days, today) { let n = dayNumber(today), many = 0; const key = v => new Date(v * 864e5 + 432e5).toISOString().slice(0, 10); if (!days[key(n)]) n--; while (days[key(n)]) { many++; n--; } return many; }
