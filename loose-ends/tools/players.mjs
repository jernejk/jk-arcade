// Players that never get tired. They play a knot over and over, and how often they finish says how hard it is.
import {search} from '../solver.js';

export const seeded = s => { s = Math.imul(s ^ 0x9e3779b9, 0x85ebca6b) | 0; return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const best = (m, rank) => { let out = m[0], top = -1e9; for (const u of m) { const r = rank(u); if (r > top) { top = r; out = u; } } return out; };

export const PLAYERS = {
  // Pulls whatever is free.
  careless: (q, rnd, m) => m[Math.floor(rnd() * m.length)],
  // Fills an open spool whenever one can be filled, otherwise hangs up what is needed soonest.
  tidy: (q, rnd, m) => best(m, u => { const i = q.units[u][0], s = q.slot(q.kind[i], q.size[i]); return (s >= 0 ? 100 + q.sf[s] * 10 : 40 - q.soon(q.kind[i]) * 4) + rnd() * 3; }),
  // Also sees what a pull sets free and how full the pegs are.
  clever: (q, rnd, m) => best(m, u => q.worth(u) + rnd() * 6),
  // Thinks a few pulls ahead, like somebody who takes the time.
  planner: (q, rnd, m) => m.length === 1 ? m[0] : best(m, u => { const was = q.save(); q.pull(u); const v = ahead(q, 3, 4) + rnd() * 2; q.load(was); return v; }),
};
const look = q => { if (!q.left) return 1000; const m = q.moves(); if (!m.length) return -1000; let easy = 0; for (const u of m) if (q.slot(q.kind[q.units[u][0]], q.size[q.units[u][0]]) >= 0) easy++; return easy * 3 + m.length - q.used * q.used * 1.6 + q.next * 5 + q.sf.reduce((s, n) => s + n, 0); };
function ahead(q, deep, wide) {
  if (!deep || !q.left) return look(q);
  const m = q.ranked();
  if (!m.length) return -1000 - q.left;
  let top = -1e9;
  const was = q.save();
  for (const u of m.slice(0, wide)) { q.pull(u); const v = ahead(q, deep - 1, wide); q.load(was); if (v > top) top = v; }
  return top;
}
// How often somebody finishes, and how far they get on average.
export function rate(q, who, runs, rnd) {
  const play = PLAYERS[who], m = [];
  let won = 0, far = 0;
  for (let r = 0; r < runs; r++) { q.reset(); while (q.moves(m).length) q.pull(play(q, rnd, m)); if (!q.left) won++; far += 1 - q.left / q.count; }
  q.reset();
  return {won: won / runs, far: far / runs};
}
// How many pulls somebody needs who is clever, tries everything and never forgets what led nowhere.
export function effort(q, limit = 60000) { const run = search(q, new Set(), limit), end = run.next(); if (!end.done) { run.return(); return {path: null, nodes: limit}; } return end.value; }
