// The save. Every value is checked on the way in, so an old or damaged one can't break the game.
import {best, flag, gain, isDay, listOf, mapOf, oneOf, openStore, own, plain, union, whole} from './kit/store.js';
import {COLLECTIONS} from './pieces.js';

export const EACH = 12, OPENS = 8;               // pieces in a collection, and how many open the next one
// Gold for the workshop, by how many sparkles you need.
export const METAL = [{id: 'gold', name: 'Yellow gold', at: 0}, {id: 'rose', name: 'Rose gold', at: 20}, {id: 'silver', name: 'Silver', at: 60}, {id: 'night', name: 'Black gold', at: 120}, {id: 'green', name: 'Old bronze', at: 200}, {id: 'blue', name: 'Blued steel', at: 300}];
export const idOf = (c, i) => `${COLLECTIONS[c].id}-${i + 1}`;
export const isPiece = id => { const [, name, n] = /^([a-z]+)-(\d{1,2})$/.exec(id) ?? []; return COLLECTIONS.some(c => c.id === name) && +n >= 1 && +n <= EACH; };
const SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
// Swaps of an unfinished piece, four signs each: how many steps later, which cell and which way.
export function packLog(log, w = 8) {
  let was = 0, out = '';
  for (const [tick, a, b] of log) { const wait = Math.min(4095, tick - was), way = [1, -1, w, -w].indexOf(b - a); was = tick; out += SIGNS[wait >> 6] + SIGNS[wait & 63] + SIGNS[a] + SIGNS[way]; }
  return out;
}
export function unpackLog(text, w = 8) {
  const out = [];
  for (let i = 0, tick = 0; i + 3 < text.length; i += 4) { const [x, y, a, way] = [0, 1, 2, 3].map(n => SIGNS.indexOf(text[i + n])); if (x < 0 || y < 0 || a < 0 || way < 0 || way > 3) return []; tick += x * 64 + y; out.push([tick, a, a + [1, -1, w, -w][way]]); }
  return out;
}
const result = v => { const o = plain(v), m = whole(o.m, 1, 9999, 0), s = whole(o.s, 1, 3, 0); return m && s ? {m, s} : undefined; };
const unfinished = v => { const o = plain(v), f = listOf(o.f, n => Number.isInteger(n) && n >= 0 && n < 400, 8); return typeof o.log === 'string' && /^[\w-]{4,4000}$/.test(o.log) && f.length === 8 ? {r: whole(o.r, 0, 999), log: o.log, f} : undefined; };

export function mend(raw) {
  const s = plain(raw), set = plain(s.set), rush = plain(s.rush), sum = plain(s.sum);
  return {
    v: 1,
    made: mapOf(s.made, isPiece, result),
    days: mapOf(s.days, isDay, result),
    open: mapOf(s.open, id => isPiece(id) || isDay(id), unfinished, 2000),
    rush: {best: whole(rush.best, 0, 99999), runs: whole(rush.runs, 0, 999999)},
    sum: {jewels: whole(sum.jewels, 0, 99999999), chain: whole(sum.chain, 0, 999), specials: whole(sum.specials, 0, 9999999)},
    told: listOf(s.told, v => typeof v === 'string' && v.length < 20, 60),
    room: whole(s.room, 0, COLLECTIONS.length - 1),
    set: {sfx: flag(set.sfx, true), music: flag(set.music, true), metal: oneOf(set.metal, METAL.map(m => m.id))},
  };
}
// Two open tabs: the better result stays, counts add up, and an unfinished piece belongs to whoever played it last.
const better = (a, b) => !a || !b ? a ?? b : {m: Math.min(a.m, b.m), s: Math.max(a.s, b.s)};
export const RULES = {made: {'*': better}, days: {'*': better}, open: {'*': own}, rush: {best, runs: gain}, sum: {jewels: gain, chain: best, specials: gain}, told: union};
export const openSave = () => openStore('jewel-swap.v2', {mend, rules: RULES, version: 1});

export function totals(data) {
  const list = Object.values(data.made), days = Object.values(data.days);
  const rooms = COLLECTIONS.map((_, c) => { let made = 0, sparkles = 0; for (let i = 0; i < EACH; i++) { const r = data.made[idOf(c, i)]; if (r) { made++; sparkles += r.s; } } return {made, sparkles}; });
  return {made: list.length, days: days.length, rooms, sparkles: [...list, ...days].reduce((n, r) => n + r.s, 0)};
}
// A collection opens when most of the one before it is made, so one stubborn piece never blocks the way.
export const isOpen = (data, c, t = totals(data)) => c === 0 || t.rooms[c - 1].made >= OPENS || t.rooms[c].made > 0;
