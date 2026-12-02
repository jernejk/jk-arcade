/** Headless players. Same session loop the page uses. */

import { canAfford, freshState, quote, rosterCount } from './economy.js';
import { hitValueSum, nubValue, RIPE_AGE } from './classic.js';
import { tapClassic } from './classic-session.js';
import { layoutFor, slotCount } from './levels.js';
import { advanceSession, buy, createSession, enqueue, placeLive, tickSession } from './session.js';

function slotsOf(session) {
  return slotCount(layoutFor(session.state.level, session.state.mode));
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

// Classic players. Each looks at the three buttons: coin, hopper, pad.

const CLASSIC_ACTIONS = ['coin', 'hopper', 'pad'];

function classicOffers(session) {
  const out = [];
  for (const action of CLASSIC_ACTIONS) {
    const offer = quote(session.state, action, slotsOf(session));
    if (offer) out.push({ action, price: offer.money, ok: session.state.money >= offer.money });
  }
  return out;
}

function cheapest(offers) {
  let best = null;
  for (const offer of offers) if (offer.ok && (!best || offer.price < best.price)) best = offer;
  return best ? best.action : null;
}

/** Cheapest affordable button, every time. */
export function clicker(session) {
  return cheapest(classicOffers(session));
}

/** Prefer one button. While saving for it, only buy something that costs at most half as much. */
function preferring(action) {
  return (session) => {
    const offers = classicOffers(session);
    const want = offers.find((offer) => offer.action === action);
    if (!want) return cheapest(offers);
    if (want.ok) return action;
    return cheapest(offers.filter((offer) => offer.action !== action && offer.price <= want.price * 0.5));
  };
}

export const coinFirst = preferring('coin');
export const hopperFirst = preferring('hopper');
export const classicPadFirst = preferring('pad');

export const CLASSIC_POLICIES = { clicker, coinFirst, hopperFirst, padFirst: classicPadFirst };

function classicStart(state) {
  placeLive(state, 0, 120, 90);
  placeLive(state, 0, 240, 90);
}

/**
 * Classic headless run. Returns the pacing, roster, merge and well numbers the acceptance tests read.
 * `opts.tap(session, t)` may return `{ x, y }` to tap the pit that frame.
 * `opts.until(session, t)` stops the run early when it returns true.
 */
export function simulateClassic(opts = {}) {
  const seconds = opts.seconds ?? 60 * 40;
  const stopLevel = opts.stopLevel ?? 8;
  const policy = opts.policy || clicker;
  const gap = opts.gap ?? 0.5;
  const dt = opts.dt ?? 1 / 60;
  const state = opts.state || freshState('classic');
  if (!opts.state) classicStart(state);
  const session = createSession(state);
  if (opts.goals) session.goals = opts.goals;
  const marks = [30, 60, 90, 120, 180, 240, 300];
  const coinsAt = {};
  const buys = [];
  const mergeLog = [];
  const wellTimes = [];
  const wellPayGaps = [0];
  const deletedIds = [];
  const valueErrors = [];
  const countErrors = [];
  const lidLog = [];
  const ripeErrors = [];
  const earnedAt = {};
  let maxCoins = state.coins.length;
  let peakCoins = 0;
  let peakAt = 0;
  let lastPay = 0;
  let maxPayGap = 0;
  let since = 0;
  let earned = 0;
  let taps = 0;
  let tapHits = 0;
  const frames = Math.round(seconds / dt);
  const stride = Math.max(1, Math.round(gap / dt));
  let present = new Set(state.coins.map((coin) => coin.id));
  for (let frame = 0; frame < frames; frame++) {
    const t = frame * dt;
    const before = nubValue(state.coins);
    const before3 = hitValueSum(state.coins);
    const countBefore = state.coins.length;
    let inflow = 0;
    let inflow3 = 0;
    let inflowCount = 0;
    if (frame % stride === 0) {
      const action = policy(session);
      if (action) {
        const price = quote(state, action, slotsOf(session));
        const result = buy(session, action);
        if (result.ok) {
          buys.push({ t: Math.round(t * 100) / 100, action, price: price ? price.money : 0, level: state.level });
          if (result.placed) {
            inflow += 2 ** result.placed.tier;
            inflow3 += 3 ** result.placed.tier;
            inflowCount += 1;
          }
        }
      }
    }
    if (opts.tap) {
      const spot = opts.tap(session, t);
      if (spot) {
        const result = tapClassic(session, spot.x, spot.y);
        taps += 1;
        if (result.ok) tapHits += 1;
      }
    }
    const events = tickSession(session, dt);
    const now = t + dt;
    let merges = 0;
    let gain3 = 0;
    const gone = new Set();
    for (const event of events) {
      if (event.type === 'pay') {
        earned += event.money;
        const payGap = now - lastPay;
        if (payGap > maxPayGap) maxPayGap = payGap;
        if (payGap > wellPayGaps[wellPayGaps.length - 1]) wellPayGaps[wellPayGaps.length - 1] = payGap;
        lastPay = now;
      } else if (event.type === 'drip') {
        inflow += 2 ** event.tier;
        inflow3 += 3 ** event.tier;
        inflowCount += 1;
      } else if (event.type === 'melded') {
        for (const parent of event.from) gone.add(parent.id);
        // A slide cut short by a well change happened between frames, outside this frame's before/after.
        if (event.settled !== 'advance') {
          merges += 1;
          gain3 += 3 ** event.from[0].tier;
        }
        if (event.from[0].tier !== event.from[1].tier || event.tier !== event.from[0].tier + 1) {
          valueErrors.push({ t: now, kind: 'tier', event });
        }
        mergeLog.push({ t: Math.round(now * 1000) / 1000, tier: event.tier, forced: event.forced, lid: !!session.lid });
      } else if (event.type === 'lid') {
        lidLog.push({ t: Math.round(now * 100) / 100, shut: event.shut, count: event.count });
      } else if (event.type === 'telegraph') {
        // The clock may only pick ripe coins.
        for (const id of [event.a, event.b]) {
          const coin = state.coins.find((entry) => entry.id === id);
          if (!coin || coin.age < RIPE_AGE) ripeErrors.push({ t: now, id, age: coin ? coin.age : null });
        }
      }
    }
    const after = nubValue(state.coins);
    const after3 = hitValueSum(state.coins);
    if (after - inflow !== before) valueErrors.push({ t: now, kind: 'nub', before, after, inflow });
    if (after3 - inflow3 - gain3 !== before3) valueErrors.push({ t: now, kind: 'pay', before3, after3, inflow3, gain3 });
    if (state.coins.length - countBefore !== inflowCount - merges) {
      countErrors.push({ t: now, countBefore, count: state.coins.length, inflowCount, merges });
    }
    const next = new Set();
    for (const coin of state.coins) next.add(coin.id);
    for (const id of present) if (!next.has(id) && !gone.has(id)) deletedIds.push(id);
    present = next;
    const n = state.coins.length;
    if (n > maxCoins) maxCoins = n;
    if (n > peakCoins) {
      peakCoins = n;
      peakAt = Math.round(now * 10) / 10;
    }
    for (const mark of marks) {
      if (coinsAt[mark] == null && now >= mark - 1e-9) {
        coinsAt[mark] = n;
        earnedAt[mark] = earned;
      }
    }
    since += dt;
    if (session.celebrated && wellTimes.length === state.level && state.level < stopLevel) {
      wellTimes.push(Math.round(since * 10) / 10);
      since = 0;
      advanceSession(session);
      wellPayGaps.push(0);
      if (opts.goals) session.goals = opts.goals;
      if (wellTimes.length >= stopLevel && opts.stopAtClear !== false) break;
    }
    if (opts.until && opts.until(session, now)) break;
  }
  const upgradeTimes = buys.map((entry) => entry.t);
  const mergeTimes = mergeLog.map((entry) => entry.t);
  return {
    mode: 'classic',
    session,
    state,
    buys,
    upgradeTimes,
    firstUpgrade: upgradeTimes[0] ?? null,
    upgradesBy120: upgradeTimes.filter((time) => time <= 120).length,
    coinsAt,
    maxCoins,
    peakCoins,
    peakAt,
    mergeLog,
    mergeTimes,
    wellTimes,
    times: wellTimes,
    maxPayGap,
    wellPayGaps,
    deletedIds,
    valueErrors,
    countErrors,
    lidLog,
    ripeErrors,
    earnedAt,
    earned,
    taps,
    tapHits,
    level: state.level,
  };
}

/**
 * Seconds between successive buys of a Classic run, then the wait from the last buy to the last
 * well clear. `max` covers both.
 */
export function buyGaps(run) {
  const times = run.upgradeTimes;
  const gaps = times.slice(1).map((time, i) => time - times[i]);
  const end = run.wellTimes.reduce((sum, time) => sum + time, 0);
  const tail = times.length ? end - times[times.length - 1] : end;
  return { gaps, tail, max: Math.max(tail, ...gaps) };
}

/**
 * @param {{ seconds?: number, stopLevel?: number, policy?: (session: object) => string | null, gap?: number, mode?: string }} [opts]
 */
export function simulateRun(opts = {}) {
  if (opts.mode === 'classic') return simulateClassic(opts);
  const seconds = opts.seconds ?? 60 * 40;
  const stopLevel = opts.stopLevel ?? 8;
  const policy = opts.policy || greedy;
  const gap = opts.gap ?? 0.5;
  const state = freshState('continuous');
  enqueue(state, 0);
  enqueue(state, 0);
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
