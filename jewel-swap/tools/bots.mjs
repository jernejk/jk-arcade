// Two players who never get tired. One always sees the best swap, the other sees it about half the
// time. What they need for a piece sets its marks: three sparkles for playing like the first, two
// for playing like the second.
import {Tray, best} from '../rules.js';
import {jobOf, unspell} from '../pieces.js';
import {seeded} from '../kit/motion.js';

export function play(job, seed, skill) {
  const tray = new Tray({...job, seed}), random = seeded('bot' + seed + skill);
  for (let ticks = 0; !tray.over; ticks++) {
    if (tray.quiet && tray.still) { const all = tray.swaps(), pick = random() < skill ? best(tray) : random.pick(all); if (pick) tray.swap(...pick); }
    tray.step();
    tray.events.length = 0;
    if (ticks > 60 * 900 || tray.moves > 300) throw Error('this piece never ends: ' + JSON.stringify({job, seed, skill}));
  }
  return tray.moves;
}
const at = (list, share) => list.sort((a, b) => a - b)[Math.floor((list.length - 1) * share)];
export function measure(job, games = 32) {
  const run = skill => Array.from({length: games}, (_, i) => play(job, 'par' + i, skill)), three = at(run(1), .62) + 1, two = Math.max(three + 3, at(run(.45), .65) + 2);
  return [three, two];
}
export const marks = (c, i, piece) => measure(jobOf(c, i, unspell(piece.set)));
