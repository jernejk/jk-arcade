// The trial table is 360 × 500. Input is sampled between fixed 120 Hz steps.
export const TABLES = [
  // name, peg pattern, seal indices, wind acceleration, catcher speed, points, catches
  ['Sun Harbour', '34343', [0, 2, 8], 0, 1.5, 3200, 1],
  ['Crosswind', '43434', [1, 7, 10], 175, 1.8, 4400, 2],
  ['Twin Peaks', '24242', [2, 5, 11], 0, 2.2, 3600, 2],
  ['Night Ferry', '32423', [3, 4, 7, 11], -200, 2.5, 3800, 2],
  ['Gold Rush', '42434', [0, 3, 7, 12], 240, 2.8, 4900, 3],
  ['High Tide', '34324', [3, 6, 8, 12], -260, 3.1, 5200, 3],
];
export const DIES = [
  ['Sun', 0, 'Balanced bounce'],
  ['Moon', 3, 'Slower fall'],
  ['Comet', 8, 'Stronger kicks'],
  ['Nova', 14, 'Springy rebounds'],
];

export function table(index, date = '') {
  // Mix the final day digit too, or adjacent dates pick the same table for weeks.
  let seed = 2166136261;
  for (const ch of date) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const daily = !!date;
  const id = daily ? Math.floor(random() * TABLES.length) : index;
  const [name, pattern, seals, wind, speed, target, catches] = TABLES[id];
  const pegs = [];
  for (let row = 0; row < pattern.length; row++) {
    const n = +pattern[row];
    const spacing = n === 4 ? 80 : n === 3 ? 92 : 146;
    for (let j = 0; j < n; j++) {
      const x = 180 + (j - (n - 1) / 2) * spacing;
      const y = 108 + row * 72 + (id % 3 === 2 ? (j % 2 ? 9 : -9) : 0);
      const seal = seals.includes(pegs.length);
      pegs.push({ x: x + (daily ? Math.round(random() * 24 - 12) : 0), y, seal, r: seal ? 19 : 11 });
    }
  }
  return { id, date, name: daily ? 'Daily mint' : name, pegs, seals: seals.length,
    wind: daily ? Math.round(random() * 440 - 220) : wind, speed, target, catches };
}

export function start(board, die = 0) {
  return { board, die: board.date ? 0 : die, phase: 'aim', shots: 0, score: 0, catches: 0,
    lit: [], aim: 180, clock: 0, perk: '', events: [], hits: [], kicks: 0, ball: null };
}
export function stars(run) {
  return [run.lit.length === run.board.seals, run.score >= run.board.target, run.catches >= run.board.catches];
}
export function catcher(run) {
  return { x: 180 + 116 * Math.sin(run.clock * run.board.speed), width: run.perk === 'net' ? 112 : 72 };
}
export function launch(run) {
  if (run.phase !== 'aim') return;
  run.phase = 'flight';
  run.shots++;
  run.startScore = run.score;
  run.hits = [];
  run.kicks = run.perk === 'kick' ? 2 : 1;
  run.ball = { x: run.aim, y: 41, vx: 0, vy: 90, age: 0 };
}
export function kick(run, dir) {
  if (run.phase !== 'flight' || !run.kicks || ![-1, 1].includes(dir)) return;
  run.kicks--;
  run.ball.vx = dir * (run.die === 2 ? 405 : 295);
  run.ball.vy = -285;
}
export function choose(run, perk) {
  if (run.phase !== 'draft' || !['net', 'kick'].includes(perk)) return;
  run.perk = perk;
  run.phase = 'aim';
}
function pay(run, x, y, amount, type) {
  run.score += amount;
  run.events.push({ x, y, amount, type });
}

export function step(run) {
  if (!['aim', 'flight'].includes(run.phase)) return;
  const dt = 1 / 120;
  run.clock += dt;
  const b = run.ball;
  if (!b) return;
  b.age++;
  b.vy = Math.min(640, b.vy + (run.die === 1 ? 590 : 820) * dt);
  b.vx = Math.max(-460, Math.min(460, b.vx + run.board.wind * dt));
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.x < 24 || b.x > 336) {
    b.x = b.x < 24 ? 24 : 336;
    b.vx *= -0.84;
  }
  if (b.y < 26) {
    b.y = 26;
    b.vy = Math.abs(b.vy) * 0.65;
  }
  for (const [i, p] of run.board.pegs.entries()) {
    const dx = b.x - p.x, dy = b.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d >= p.r + 11) continue;
    const nx = dx / d, ny = dy / d;
    b.x = p.x + nx * (p.r + 11);
    b.y = p.y + ny * (p.r + 11);
    const v = nx * b.vx + ny * b.vy;
    if (v >= 0) continue;
    const impulse = Math.max(105, -v * (run.die === 3 ? 0.91 : 0.74)) - v;
    b.vx += nx * impulse;
    b.vy += ny * impulse;
    // A dead-centre strike rolls off the crown instead of balancing forever.
    if (Math.abs(b.vx) < 28) b.vx = b.x <= 180 ? 58 : -58;
    // Numbered practice seals still bounce the coin when struck early.
    // Leave them available for a later return on this same drop.
    if (p.number && p.number !== run.lit.length + 1) continue;
    if (run.hits.includes(i)) continue;
    run.hits.push(i);
    const fresh = p.seal && !run.lit.includes(i);
    if (fresh) run.lit.push(i);
    pay(run, p.x, p.y, (fresh ? 250 : 50) + 20 * (run.hits.length - 1), fresh ? 'seal' : 'hit');
  }
  if (b.y < 458 && b.age < 840) return;
  const cup = catcher(run);
  if (b.y >= 458 && Math.abs(b.x - cup.x) <= cup.width / 2) {
    run.catches++;
    pay(run, cup.x, 454, 300, 'catch');
  }
  run.ball = null;
  run.phase = run.shots === 6 ? 'done' : run.shots === 3 ? 'draft' : 'aim';
}

// Preview uses the exact solver, including wind and die, without advancing the table.
export function preview(run) {
  const copy = { ...run, lit: [...run.lit], events: [] };
  launch(copy);
  const points = [];
  for (let i = 0; i < 112 && copy.ball; i++) {
    step(copy);
    if (copy.ball && i % 5 === 0) points.push([copy.ball.x, copy.ball.y]);
  }
  return points;
}

export const KEY = 'clinkwell-mint-v1';
export function readBook(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { /* corrupted or absent */ }
  const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
  function record(r) {
    return { best: count(r?.best), mask: count(r?.mask) & 7, perfect: r?.perfect === true };
  }
  return { records: TABLES.map((_, i) => record(data?.records?.[i])),
    date: typeof data?.date === 'string' && /^\d{4}-\d\d-\d\d$/.test(data.date) ? data.date : '',
    daily: record(data?.daily), days: count(data?.days), muted: data?.muted === true,
    die: Number.isInteger(data?.die) && DIES[data.die] ? data.die : 0 };
}
export function total(book) {
  return book.records.reduce((n, r) => n + [1, 2, 4].filter(bit => r.mask & bit).length, 0);
}
export function finish(book, run) {
  if (run.phase !== 'done') return;
  const date = run.board.date;
  if (date && date !== book.date) {
    book.date = date;
    book.daily = readBook().daily;
    book.days++;
  }
  const r = date ? book.daily : book.records[run.board.id];
  const mask = stars(run).reduce((m, yes, i) => yes ? m | (1 << i) : m, 0);
  const result = { gained: mask & ~r.mask, high: run.score > r.best };
  r.mask |= mask;
  r.perfect ||= mask === 7;
  r.best = Math.max(run.score, r.best);
  return result;
}
