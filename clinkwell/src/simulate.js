/** Headless players. Same session loop the page uses. */

import { canAfford, freshState, quote, rosterCount } from './economy.js';
import { layoutFor, slotCount } from './levels.js';
import { advanceSession, buy, createSession, enqueue, placeLive, tickSession } from './session.js';

function slotsOf(session) {
  return slotCount(layoutFor(session.state.level));
}

function affordable(session, action, extra) {
  if (session.meld) return false;
  const offer = quote(session.state, action, slotsOf(session));
  if (!offer || !canAfford(session.state, offer)) return false;
  return extra ? extra(offer) : true;
}

function roster(session) {
  return session.state.coins.length + session.state.queue.length;
}

function nubs(session) {
  return session.state.coins.concat(session.state.queue).filter((coin) => coin.tier === 0).length;
}

function mergeWaiting(session) {
  return !!quote(session.state, 'merge', slotsOf(session));
}

/** Buy a pad whenever one is open, then merge, then a nub, then temper. */
export function greedy(session) {
  if (affordable(session, 'pad')) return 'pad';
  if (roster(session) > 3 && affordable(session, 'merge')) return 'merge';
  if (nubs(session) < 4 && roster(session) < 16 && affordable(session, 'coin')) return 'coin';
  if (affordable(session, 'temper')) return 'temper';
  if (affordable(session, 'merge')) return 'merge';
  return null;
}

/**
 * Merge when a pair is affordable. If a pair is waiting and too expensive,
 * save for it instead of pouring the wallet into more nubs.
 */
export function mergeFirst(session) {
  if (roster(session) > 3 && affordable(session, 'merge')) return 'merge';
  const waiting = mergeWaiting(session);
  if (!waiting && nubs(session) < 4 && roster(session) < 10 && affordable(session, 'coin')) return 'coin';
  if (!waiting && affordable(session, 'pad')) return 'pad';
  if (affordable(session, 'temper')) return 'temper';
  if (roster(session) < 4 && affordable(session, 'coin')) return 'coin';
  if (affordable(session, 'merge')) return 'merge';
  return null;
}

/**
 * Buy a pad when one is affordable, but don't save forever and skip merges.
 * After each pad, merge or add a coin before the next pad.
 */
export function padFirst(session) {
  if (session.meld) return null;
  const allowPad = session.padMark === undefined || session.state.padsBought <= session.padMark;
  if (allowPad && affordable(session, 'pad')) {
    session.padMark = session.state.padsBought;
    return 'pad';
  }
  if (roster(session) > 3 && affordable(session, 'merge')) {
    session.padMark = session.state.padsBought;
    return 'merge';
  }
  const waiting = mergeWaiting(session);
  if (!waiting && nubs(session) < 4 && roster(session) < 10 && affordable(session, 'coin')) return 'coin';
  if (affordable(session, 'pad')) {
    session.padMark = session.state.padsBought;
    return 'pad';
  }
  if (affordable(session, 'temper')) return 'temper';
  if (roster(session) < 4 && affordable(session, 'coin')) return 'coin';
  return null;
}

/**
 * Buy a full hopper of nubs before the first merge, then play like greedy.
 * The hopper counts as full at eight nubs: the seven in the air plus one queued.
 */
export function nubHoard(session) {
  if (!session.hoardDone) {
    if (nubs(session) >= 8) session.hoardDone = true;
    else if (affordable(session, 'coin')) return 'coin';
    else if (affordable(session, 'pad')) return 'pad';
    else return null;
  }
  if (affordable(session, 'pad')) return 'pad';
  if (roster(session) > 3 && affordable(session, 'merge')) return 'merge';
  if (nubs(session) < 4 && roster(session) < 16 && affordable(session, 'coin')) return 'coin';
  if (affordable(session, 'temper')) return 'temper';
  if (affordable(session, 'merge')) return 'merge';
  return null;
}

export const POLICIES = { greedy, mergeFirst, padFirst, nubHoard };

/**
 * @param {{ seconds?: number, stopLevel?: number, policy?: (session: object) => string | null, gap?: number }} [opts]
 */
export function simulateRun(opts = {}) {
  const seconds = opts.seconds ?? 60 * 40;
  const stopLevel = opts.stopLevel ?? 8;
  const policy = opts.policy || greedy;
  const gap = opts.gap ?? 0.5;
  const mode = opts.mode === 'classic' ? 'classic' : 'continuous';
  const state = freshState(mode);
  if (mode === 'classic') {
    placeLive(state, 0, 120, 90);
    placeLive(state, 0, 240, 90);
  } else {
    enqueue(state, 0);
    enqueue(state, 0);
  }
  const session = createSession(state);
  if (opts.goals) session.goals = opts.goals;
  const times = [];
  const upgradeTimes = [];
  let maxTier = 0;
  let peakCoins = 0;
  let since = 0;
  const frames = Math.round(seconds * 60);
  const stride = Math.max(1, Math.round(gap * 60));
  for (let frame = 0; frame < frames; frame++) {
    if (frame % stride === 0) {
      const action = policy(session);
      if (action && buy(session, action).ok && action !== 'temper') upgradeTimes.push((frame + 1) / 60);
    }
    tickSession(session, 1 / 60);
    peakCoins = Math.max(peakCoins, rosterCount(state));
    for (const coin of state.coins) maxTier = Math.max(maxTier, coin.tier);
    for (const coin of state.queue) maxTier = Math.max(maxTier, coin.tier);
    since += 1 / 60;
    if (session.celebrated && times.length === state.level && state.level < stopLevel) {
      times.push(Math.round(since * 10) / 10);
      since = 0;
      advanceSession(session);
      if (opts.goals) session.goals = opts.goals;
    }
  }
  const early = upgradeTimes.filter((time) => time <= 120);
  return {
    times,
    maxTier,
    level: state.level,
    earned: state.levelEarned,
    goal: state.level,
    firstUpgrade: upgradeTimes[0] ?? null,
    upgrades: early.length,
    upgradeTimes,
    peakCoins,
  };
}
