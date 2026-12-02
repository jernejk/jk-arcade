/** Headless engaged player. Same session loop the page uses. */

import { canAfford, freshState, quote, rosterCount } from './economy.js';
import { layoutFor, slotCount } from './levels.js';
import { advanceSession, buy, createSession, enqueue, tickSession } from './session.js';

function think(session) {
  if (session.meld) return null;
  const state = session.state;
  const slots = slotCount(layoutFor(state.level));
  const merge = quote(state, 'merge', slots);
  if (merge && canAfford(state, merge)) return 'merge';
  const nubs = state.coins.concat(state.queue).filter((coin) => coin.tier === 0).length;
  const coin = quote(state, 'coin', slots);
  if (coin && nubs < 4 && rosterCount(state) < 24 && canAfford(state, coin)) return 'coin';
  const pad = quote(state, 'pad', slots);
  if (pad && canAfford(state, pad)) return 'pad';
  const temper = quote(state, 'temper', slots);
  if (temper && state.temper < 5 && canAfford(state, temper)) return 'temper';
  return null;
}

/**
 * @param {{ seconds?: number, stopLevel?: number }} [opts]
 * @returns {{ times: number[], maxTier: number, level: number }}
 */
export function simulateRun(opts = {}) {
  const seconds = opts.seconds ?? 60 * 40;
  const stopLevel = opts.stopLevel ?? 8;
  const state = freshState();
  enqueue(state, 0);
  const session = createSession(state);
  const times = [];
  let maxTier = 0;
  let since = 0;
  const frames = Math.round(seconds * 60);
  for (let frame = 0; frame < frames; frame++) {
    if (frame % 30 === 0) {
      const action = think(session);
      if (action) buy(session, action);
    }
    tickSession(session, 1 / 60);
    for (const coin of state.coins) maxTier = Math.max(maxTier, coin.tier);
    for (const coin of state.queue) maxTier = Math.max(maxTier, coin.tier);
    since += 1 / 60;
    if (session.celebrated && times.length === state.level && state.level < stopLevel) {
      times.push(Math.round(since * 10) / 10);
      since = 0;
      advanceSession(session);
    }
  }
  return { times, maxTier, level: state.level };
}
