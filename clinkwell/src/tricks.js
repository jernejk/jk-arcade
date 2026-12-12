import { start, launch, kick, step, catcher } from './trials.js';

// Ordered seals first, then ordinary pegs. Keep the order and physics stable
// within this save version. Only the player's inputs are stored.
export const TRICK_KEY = 'clinkwell-tricks-v1';
export const MEDALS = ['', 'Bronze', 'Silver', 'Gold'];
export const CENTRE = 12;
export const TRICKS = [
  {
    name: 'Sun Skip', id: 0, aim: 180, speed: .55, wind: 0,
    tip: 'Clip the right edge of 1', finish: 'Let the rail do the work',
    seals: [[128,115],[223,265]],
    pegs: [[64,175],[294,152],[84,295],[145,368],[270,370]],
  },
  {
    name: 'Pier Hop', id: 2, aim: 228, speed: 2.15, wind: 0,
    tip: 'Graze the left side of 1', finish: 'Ride the double bank',
    seals: [[226,112],[90,241]],
    pegs: [[122,111],[176,191],[285,196],[226,302],[137,370],[304,385]],
  },
  {
    name: 'Trade Wind', id: 1, aim: 216, speed: 1.05, wind: -110,
    tip: 'Let the wind push you onto 1', finish: 'Start just right of 1',
    seals: [[242,136],[117,315]],
    pegs: [[107,125],[180,201],[298,258],[64,236],[205,363]],
  },
  {
    name: 'Switchback', id: 4, aim: 132, speed: 1.65, wind: 0,
    tip: 'Skim 1 to reach 2', finish: 'Save the kick for a rescue',
    seals: [[132,116],[256,224],[110,325]],
    pegs: [[274,112],[78,222],[300,346],[184,389]],
  },
  {
    name: 'Moon Hook', id: 3, aim: 204, speed: 1.78, wind: 0,
    tip: 'Bank off the right wall', finish: 'Kick left after the low peg',
    seals: [[212,150],[238,324],[81,219]],
    pegs: [[102,113],[318,260],[68,360],[149,276]],
  },
  {
    name: 'Tempest', id: 5, aim: 228, speed: 1.85, wind: 145,
    tip: 'Aim upwind to skim 1', finish: 'Kick right just after 3',
    seals: [[234,109],[95,203],[203,300]],
    pegs: [[68,117],[178,208],[284,291],[98,380],[232,380]],
  },
].map(({ seals, pegs, ...board }, i) => ({
  ...board, trick: i + 1, seals: seals.length,
  pegs: [
    ...seals.map(([x,y], j) => ({ x, y, r: 19, seal: true, number: j + 1 })),
    ...pegs.map(([x,y]) => ({ x, y, r: 11, seal: false })),
  ],
}));

export function aimShot(board, x = board.aim) {
  // Touch and keyboard share the same notches. The cup waits until launch.
  const run = start(board);
  run.aim = Math.max(30, Math.min(330, Math.round(x / 6) * 6));
  return run;
}

export function dropShot(board, x, replay) {
  const run = aimShot(board, replay ? replay[0] : x);
  run.input = [run.aim, -1, 0];
  run.replay = replay;
  launch(run);
  run.path = [[run.ball.x, run.ball.y]];
  return run;
}

export function kickShot(run, dir) {
  if (!run.kicks || !['flight','focus'].includes(run.phase) || ![-1,1].includes(dir)) return;
  run.phase = 'flight';
  run.input = [run.aim, run.ball.age, dir];
  kick(run, dir);
  run.events.push({ type: 'kick', x: run.ball.x, y: run.ball.y, dir });
}

// The live attempt, Focus, replay and save reader all use the same Sun coin.
// A ghost is only a line on the glass. It never enters the collision solver.
export function advanceShot(run) {
  if (run.phase !== 'flight') return;
  const ball = run.ball;
  if (run.replay?.[1] === ball.age) kickShot(run, run.replay[2]);
  step(run);
  run.path.push([ball.x, ball.y]);
  if (run.ball) return;
  const offset = ball.y >= 458 ? ball.x - catcher(run).x : null;
  const lit = run.lit.length;
  const medal = lit < run.board.seals ? 0 : !run.catches ? 1 : Math.abs(offset) <= CENTRE ? 3 : 2;
  run.phase = 'landed';
  run.result = { lit, medal, offset, input: run.input, path: run.path };
}

// Scrub just the unassisted part of a shot. Rebuild rather than integrate
// backwards through an impact, and never pay or replay a past sound.
export function focusAt(run, ticks) {
  if (run.phase !== 'focus' || !run.kicks) return run;
  const next = dropShot(run.board, run.aim);
  while (next.ball && next.ball.age < ticks) advanceShot(next);
  if (!next.ball) return run;
  next.events.length = 0;
  next.phase = 'focus';
  return next;
}

export function kickPath(run, dir) {
  const copy = { ...run, ball: { ...run.ball }, hits: [...run.hits], lit: [...run.lit], events: [] };
  copy.phase = 'flight';
  kick(copy, dir);
  const points = [[copy.ball.x, copy.ball.y]];
  for (let i = 0; i < 112 && copy.ball; i++) {
    step(copy);
    if (copy.ball && i % 3 === 0) points.push([copy.ball.x, copy.ball.y]);
  }
  return points;
}

export function improves(result, best) {
  if (!result.lit) return false;
  if (!best || result.lit !== best.lit) return !best || result.lit > best.lit;
  if (result.medal !== best.medal) return result.medal > best.medal;
  const gap = r => r.offset === null ? Infinity : Math.abs(r.offset);
  return gap(result) < gap(best);
}

function recover(board, input) {
  if (!Array.isArray(input) || input.length !== 3 || !input.every(Number.isInteger)) return null;
  const [x, at, dir] = input;
  if (x < 30 || x > 330 || x % 6) return null;
  if (at === -1 ? dir !== 0 : at < 0 || at >= 840 || ![-1,1].includes(dir)) return null;
  const run = dropShot(board, x, input);
  while (run.ball) advanceShot(run);
  return run.result.lit && run.input[1] === at ? run.result : null;
}

export function readShots(raw) {
  let inputs;
  try { inputs = JSON.parse(raw); } catch { /* no practice records yet */ }
  return TRICKS.map((board, i) => recover(board, inputs?.[i]));
}

export function saveShots(records) {
  return JSON.stringify(records.map(record => record?.input ?? null));
}
