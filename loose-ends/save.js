// The save. Every value is checked on the way in, so an old or damaged one can't break the game.
import {best, flag, gain, isDay, listOf, mapOf, marks, oneOf, openStore, own, plain, union, whole} from './kit/store.js';
import {SHELVES, thingOf} from './bodies.js';
import {ROPES} from './ropes.js';

export const OPENS = 4;                                 // figures on a shelf that open the next one
export const WINDINGS = [{name: 'Loose', line: 'To learn it'}, {name: 'Tight', line: 'Plan ahead'}, {name: 'Knotted', line: 'Good luck'}];
// What a finished knot earns: done, without a hint, without going back.
export const DONE = 1, ALONE = 2, STRAIGHT = 4;
export const buttons = s => (s & 1) + (s >> 1 & 1) + (s >> 2 & 1);
export const idOf = (on, w) => on + '-' + w;
export const isKnot = id => { const [, on, w] = typeof id === 'string' && /^([a-z]+)-([012])$/.exec(id) || []; return !!w && !!thingOf(on); };
const got = v => { const s = whole(plain(v).s, 1, 7, 0); return s & 1 ? {s} : undefined; };
const LOG = /^[0-9a-z]{1,40}$/;
// With no cord off it still counts that somebody asked for a hint or went back.
const unfinished = v => { const o = plain(v), h = whole(o.h, 0, 999), b = whole(o.b, 0, 9999); return typeof o.log === 'string' && (LOG.test(o.log) || !o.log && h + b > 0) ? {log: o.log, h, b} : undefined; };
const trip = v => { const o = plain(v); return typeof o.seed === 'string' && /^[0-9a-z]{4,12}$/.test(o.seed) ? {seed: o.seed, n: whole(o.n, 0, 9999), steps: whole(o.steps, 0, 99, 10), score: whole(o.score, 0, 99999), log: typeof o.log === 'string' && LOG.test(o.log) ? o.log : ''} : null; };

export function mend(raw) {
  const s = plain(raw), set = plain(s.set), basket = plain(s.basket), sum = plain(s.sum);
  return {
    v: 1,
    done: mapOf(s.done, isKnot, got),
    days: mapOf(s.days, isDay, got),
    open: mapOf(s.open, id => isKnot(id) || isDay(id), unfinished, 2000),
    basket: {best: whole(basket.best, 0, 99999), figures: whole(basket.figures, 0, 9999), runs: whole(basket.runs, 0, 999999)},
    trip: trip(s.trip),
    sum: {cords: whole(sum.cords, 0, 99999999), spools: whole(sum.spools, 0, 99999999), backs: whole(sum.backs, 0, 99999999)},
    told: listOf(s.told, v => typeof v === 'string' && v.length < 20, 60),
    last: isKnot(s.last) ? s.last : '',
    shelf: whole(s.shelf, 0, SHELVES.length - 1),
    set: {sfx: flag(set.sfx, true), music: flag(set.music, true), ropes: oneOf(set.ropes, ROPES.map(r => r.id)), shine: oneOf(set.shine, ['loose', 'always', 'never'])},
  };
}
// Two open tabs: what was earned adds up, and an unfinished knot belongs to whoever played it last.
const more = (a, b) => !a || !b ? a ?? b : {s: marks(a.s, b.s)};
// A basket only goes on: to the next figure, or to its end. A window that is behind never brings an older one back.
export const further = (theirs, mine, was) => !mine || mine.seed !== was?.seed ? mine : theirs?.seed !== mine.seed || theirs.n > mine.n ? theirs : mine;
export const RULES = {done: {'*': more}, days: {'*': more}, open: {'*': own}, basket: {best, figures: best, runs: gain}, trip: further, sum: {cords: gain, spools: gain, backs: gain}, told: union};
export const openSave = () => openStore('loose-ends.v2', {mend, rules: RULES, version: 1});

export function totals(data) {
  const count = list => list.reduce((n, r) => n + buttons(r.s), 0), days = Object.values(data.days);
  const shelves = SHELVES.map(s => { const all = s.things.flatMap(on => [0, 1, 2].map(w => data.done[idOf(on, w)]).filter(Boolean)); return {figures: s.things.filter(on => [0, 1, 2].some(w => data.done[idOf(on, w)])).length, knots: all.length, buttons: count(all)}; });
  return {shelves, days: days.length, figures: shelves.reduce((n, s) => n + s.figures, 0), knots: shelves.reduce((n, s) => n + s.knots, 0), buttons: shelves.reduce((n, s) => n + s.buttons, 0) + count(days)};
}
// A shelf opens when most of the one before it is done, so one stubborn knot never blocks the way.
export const isOpen = (data, shelf, t = totals(data)) => shelf === 0 || t.shelves[shelf - 1].figures >= OPENS || t.shelves[shelf].figures > 0;
// What to play next: the unfinished one, or the next figure in the winding that was played last, then the tighter ones.
export function nextKnot(data, {after = null} = {}) {
  const t = totals(data), open = SHELVES.map((_, i) => isOpen(data, i, t)), free = (on, w) => !data.done[idOf(on, w)];
  if (!after && data.last && data.open[data.last] && open[thingOf(data.last.split('-')[0]).shelf]) return {id: data.last, going: true};
  const w = +(after ?? (data.last || 'x-0')).split('-')[1], from = after ? thingOf(after.split('-')[0]) : null;
  for (const v of [w, w + 1, w + 2].map(n => n % 3)) {
    const list = SHELVES.flatMap((s, i) => open[i] ? s.things : []), at = from ? list.indexOf(from.id) : -1;
    for (const on of [...list.slice(at + 1), ...list.slice(0, at + 1)]) if (free(on, v)) return {id: idOf(on, v), going: false};
  }
  return null;
}
