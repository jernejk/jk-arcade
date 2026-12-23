// The save. Every value is checked on the way in, so an old or damaged one can't break the game.
import {amount, best, both, either, flag, gain, isDay, listOf, mapOf, marks, oneOf, openStore, plain, union, whole} from './kit/store.js';
import {CATS, PER_ROOM, ROOMS} from './cast.js';

export const FIRST = CATS.filter(cat => cat.by === 0).map(cat => cat.id);
const ids = CATS.map(cat => cat.id);
export const isQuilt = id => { const [, room, n] = /^([a-z]+)-(\d{1,2})$/.exec(id) ?? []; return ROOMS.some(r => r.id === room) && +n >= 1 && +n <= PER_ROOM; };
const mask = v => Number.isInteger(v) && v >= 1 && v <= 7 ? v : undefined, count = v => Number.isSafeInteger(v) && v >= 0 ? v : undefined, cell = v => Number.isInteger(v) && v >= 0 && v < 144;

export function mend(raw) {
  const s = plain(raw), set = plain(s.set), candle = plain(s.candle), open = plain(s.open);
  const met = listOf(s.met, id => ids.includes(id), 40);
  return {
    v: 3,
    quilts: mapOf(s.quilts, isQuilt, mask),
    nights: mapOf(s.nights, isDay, mask),
    candle: {best: whole(candle.best, 0, 99999), runs: whole(candle.runs, 0, 999999), total: whole(candle.total, 0, 9999999)},
    met: [...new Set([...FIRST, ...met])],
    naps: mapOf(s.naps, id => ids.includes(id), count),
    told: listOf(s.told, v => typeof v === 'string' && v.length < 20, 40),
    room: whole(s.room, 0, ROOMS.length - 1),
    set: {sfx: flag(set.sfx, true), music: flag(set.music, true), dim: flag(set.dim, true), warn: flag(set.warn, true), tap: oneOf(set.tap, ['cross', 'cat'])},
    open: mapOf(open, id => id.length < 24, v => { const o = plain(v); return Array.isArray(o.cats) ? {cats: listOf(o.cats, cell, 40), crosses: listOf(o.crosses, cell, 144), time: amount(o.time, 0, 1e6), woke: flag(o.woke, false), hinted: flag(o.hinted, false)} : undefined; }, 2000),
  };
}
// Two open tabs: moons and cats add up, and an unfinished quilt keeps what either of them did.
export const QUILT = {cats: both, crosses: both, time: best, woke: either, hinted: either};
export const RULES = {quilts: {'*': marks}, nights: {'*': marks}, candle: {best, runs: gain, total: gain}, met: union, naps: {'*': gain}, told: union, open: {'*': QUILT}};
// Version 3 brought more animals. A window still on 2.0 would drop the ones it doesn't know, so it has to see a newer number.
export const openSave = () => openStore('nap-patch.v2', {mend, rules: RULES, version: 3});
export const moonsIn = v => (v & 1) + (v >> 1 & 1) + (v >> 2 & 1);
export function totals(data) {
  const quilts = Object.keys(data.quilts).length, nights = Object.keys(data.nights).length;
  const moons = [...Object.values(data.quilts), ...Object.values(data.nights)].reduce((sum, v) => sum + moonsIn(v), 0);
  const rooms = ROOMS.map(room => { let sewn = 0, own = 0; for (let i = 1; i <= PER_ROOM; i++) { const v = data.quilts[room.id + '-' + i]; if (v) { sewn++; own += moonsIn(v); } } return {sewn, moons: own}; });
  return {quilts, nights, moons, rooms, sewn: quilts + nights};
}
// Cats who would turn up now but haven't been met yet.
export function arrivals(data) {
  const t = totals(data);
  const here = cat => typeof cat.by === 'number' ? t.sewn >= cat.by : cat.by === 'nights' ? t.nights >= cat.need : cat.by === 'candle' ? data.candle.best >= cat.need : cat.by === 'moons' ? t.moons >= cat.need : t.rooms.some(r => r.moons >= cat.need);
  return CATS.filter(cat => !data.met.includes(cat.id) && here(cat)).map(cat => cat.id);
}
// A room opens when most of the one before it is sewn, so one stubborn quilt never blocks the way.
export const roomOpen = (data, i) => i === 0 || totals(data).rooms[i - 1].sewn >= 8 || totals(data).rooms[i].sewn > 0;
