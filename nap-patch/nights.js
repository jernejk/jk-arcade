// The quilt of the night: which one it is, and how many in a row somebody has sewn.
import {dayFrom, dayNumber} from './kit/store.js';
import {turn} from './rules.js';

export const FIRST_NIGHT = '2026-12-01';
export const weekday = day => (new Date(day + 'T12:00:00Z').getUTCDay() + 6) % 7;
// Each weekday has its own list of 52. After a year the same quilts come back turned round.
export function nightQuilt(levels, day) {
  const n = dayNumber(day) - dayNumber(FIRST_NIGHT), list = levels.daily[weekday(day)], week = Math.floor((n + 1) / 7);
  return {...turn(list[(week % list.length + list.length) % list.length], Math.floor(week / list.length) % 8), id: 'night-' + day};
}
export function streak(nights, today) {
  let run = 0, day = dayNumber(today);
  if (!nights[today]) day--;
  while (nights[dayFrom(day)]) { run++; day--; }
  return run;
}
