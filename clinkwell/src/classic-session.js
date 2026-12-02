/**
 * Classic pit loop without DOM: pay, lift, lid, drip, the consolidation clock, and the save timer.
 * Coins live on the board for good. Only a merge removes coins, and it turns two into one.
 */

import { addEarnings, MAX_TIER } from './economy.js';
import {
  baseTier,
  CLASSIC_CAP,
  classicGoal,
  classicHitExact,
  classicPurchase,
  classicQuote,
  dripEvery,
  isRipe,
  LID_MERGE_EVERY,
  LID_REOPEN,
  LIFT_AFTER,
  LIFT_RATE,
  MERGE_ACC_CAP,
  MERGE_K,
  MERGE_SOFT,
  pickAnyPair,
  pickRipePair,
  SLIDE,
  TAP_RADIUS,
  TAP_RATE,
  TELEGRAPH,
} from './classic.js';
import { compileLevel, FIELD_H, FIELD_W, layoutFor, slotCount } from './levels.js';
import { makeCoin, stepWorld } from './physics.js';

const SAVE_AFTER = 1.2;

function layout(session) {
  return layoutFor(session.state.level, 'classic');
}

function topTier(coins) {
  let top = 0;
  for (const coin of coins) if (coin.tier > top) top = coin.tier;
  return top;
}

/** Adds the Classic fields to a session. Safe to call more than once. */
export function prepClassic(session) {
  if (session.classic) return session;
  const state = session.state;
  if (!state.queue) state.queue = [];
  if (state.hopper == null) state.hopper = 0;
  for (const coin of state.coins) {
    if (coin.age == null) coin.age = 600;
    if (coin.idle == null) coin.idle = 0;
  }
  session.classic = true;
  session.mergeAcc = 0;
  session.dripAcc = 0;
  session.payCarry = 0;
  session.liftTokens = LIFT_RATE;
  session.lid = state.coins.length >= CLASSIC_CAP;
  session.telegraph = null;
  session.meld = null;
  session.taps = [];
  session.pending = [];
  session.topTier = topTier(state.coins);
  return session;
}

function dropPoint(session, id) {
  const L = layout(session).launcher;
  const spread = (id % 5) - 2;
  return {
    x: Math.max(30, Math.min(FIELD_W - 30, L.x + spread * 9)),
    y: L.y,
    vx: (L.vx || 0) + spread * 40,
    vy: Math.max(20, L.vy || 0),
  };
}

/** Puts a brand-new coin on the board at the launcher. */
export function dropCoin(session, tier, id) {
  const state = session.state;
  const coinId = id ?? state.nextId++;
  const at = dropPoint(session, coinId);
  const coin = makeCoin({ id: coinId, tier, x: at.x, y: at.y, vx: at.vx, vy: at.vy });
  coin.age = 0;
  coin.idle = 0;
  state.coins.push(coin);
  return coin;
}

function liftCoin(session, coin) {
  const at = dropPoint(session, coin.id + Math.floor(session.clock * 7));
  const from = { x: coin.x, y: coin.y };
  coin.x = at.x;
  coin.y = at.y;
  coin.vx = at.vx;
  coin.vy = at.vy;
  coin.gone = false;
  coin.idle = 0;
  coin.onWheel = 0;
  coin.rideT = 0;
  coin.still = 0;
  return from;
}

function emit(session, events, event) {
  events.push(event);
}

function checkLid(session, events) {
  const n = session.state.coins.length;
  if (!session.lid && n >= CLASSIC_CAP) {
    session.lid = true;
    emit(session, events, { type: 'lid', shut: true, count: n });
  } else if (session.lid && n <= LID_REOPEN) {
    session.lid = false;
    emit(session, events, { type: 'lid', shut: false, count: n });
  }
}

/** Removes the pair and places the merged coin. Returns the `melded` event. */
function meldPair(session, a, b, mx, my, forced) {
  const state = session.state;
  const ids = new Set([a.id, b.id]);
  state.coins = state.coins.filter((coin) => !ids.has(coin.id));
  const tier = Math.min(MAX_TIER, a.tier + 1);
  const coin = makeCoin({ id: state.nextId++, tier, x: mx, y: Math.max(36, my), vx: 0, vy: -160 });
  coin.age = 0;
  coin.idle = 0;
  state.coins.push(coin);
  state.mergesDone += 1;
  session.dirty = true;
  const event = {
    type: 'melded',
    x: mx,
    y: my,
    tier,
    id: coin.id,
    from: [
      { id: a.id, tier: a.tier },
      { id: b.id, tier: b.tier },
    ],
    forced: !!forced,
  };
  const fresh = tier > session.topTier;
  if (fresh) session.topTier = tier;
  return { event, fresh };
}

function pushMeld(session, events, done) {
  events.push(done.event);
  if (done.fresh) events.push({ type: 'newTier', tier: done.event.tier, x: done.event.x, y: done.event.y });
}

function finishMeld(session, events) {
  const meld = session.meld;
  session.meld = null;
  const state = session.state;
  const a = state.coins.find((coin) => coin.id === meld.a);
  const b = state.coins.find((coin) => coin.id === meld.b);
  if (!a || !b) {
    if (a) a.melding = false;
    if (b) b.melding = false;
    return;
  }
  pushMeld(session, events, meldPair(session, a, b, meld.mx, meld.my, false));
}

function startSlide(session, a, b) {
  a.melding = true;
  b.melding = true;
  session.meld = {
    t: 0,
    dur: SLIDE,
    a: a.id,
    b: b.id,
    x0: a.x,
    y0: a.y,
    x1: b.x,
    y1: b.y,
    tier: a.tier + 1,
    mx: (a.x + b.x) / 2,
    my: (a.y + b.y) / 2,
  };
}

function advanceTelegraph(session, dt, events) {
  const tele = session.telegraph;
  if (!tele) return;
  tele.t += dt;
  if (tele.t < TELEGRAPH) return;
  session.telegraph = null;
  const state = session.state;
  const a = state.coins.find((coin) => coin.id === tele.a);
  const b = state.coins.find((coin) => coin.id === tele.b);
  if (!a || !b || a.tier !== b.tier || a.melding || b.melding) return;
  startSlide(session, a, b);
  events.push({ type: 'slide', a: a.id, b: b.id, tier: a.tier + 1 });
}

function runClock(session, dt, events) {
  const n = session.state.coins.length;
  const rate = session.lid ? 1 / LID_MERGE_EVERY : n >= MERGE_SOFT ? n / MERGE_K : 0;
  // With the lid shut the clock holds at most one merge, so lid merges land exactly 1.5s apart.
  const cap = session.lid ? 1 : MERGE_ACC_CAP;
  session.mergeAcc = Math.min(cap, session.mergeAcc + rate * dt);
  if (session.mergeAcc < 1 || session.telegraph || session.meld) return;
  const pair = pickRipePair(session.state.coins);
  if (!pair) return;
  session.mergeAcc -= 1;
  session.telegraph = { t: 0, a: pair.a.id, b: pair.b.id, tier: pair.tier };
  events.push({ type: 'telegraph', a: pair.a.id, b: pair.b.id, tier: pair.tier });
}

function goalOf(session) {
  const state = session.state;
  if (session.goals) return session.goals[Math.min(state.level, session.goals.length - 1)];
  return classicGoal(state.level);
}

export function tickClassic(session, dt) {
  prepClassic(session);
  const state = session.state;
  const events = session.pending.length ? session.pending.splice(0) : [];
  session.clock += dt;

  if (session.meld) {
    session.meld.t += dt;
    if (session.meld.t >= session.meld.dur) finishMeld(session, events);
  }
  advanceTelegraph(session, dt, events);

  const current = layout(session);
  const goal = goalOf(session);
  const moving = session.meld ? state.coins.filter((coin) => !coin.melding) : state.coins;
  const phys = stepWorld(
    {
      coins: moving,
      segs: session.segs,
      fans: current.fans,
      wheels: current.wheels,
      launcher: current.launcher,
      ceiling: 12,
      w: FIELD_W,
      h: FIELD_H,
    },
    dt,
  );

  let byId = null;
  for (const event of phys) {
    if (event.type !== 'pay') continue;
    if (!byId) {
      byId = new Map();
      for (const coin of state.coins) byId.set(coin.id, coin);
    }
    const coin = byId.get(event.id);
    if (coin) coin.idle = 0;
    // Whole clinks per hit, with the fraction carried, so a +25% pad lifts a $1 nub on average too.
    session.payCarry += classicHitExact(event.tier, event.pad, state.padsBought);
    const money = Math.floor(session.payCarry + 1e-9);
    session.payCarry -= money;
    const before = state.levelEarned;
    addEarnings(state, money, 0, goal);
    session.dirty = true;
    events.push({
      type: 'pay',
      id: event.id,
      x: event.x,
      y: event.y,
      slot: event.slot,
      tier: event.tier,
      pad: event.pad,
      money,
      glints: 0,
    });
    if (!session.celebrated && before < goal && state.levelEarned >= goal) {
      session.celebrated = true;
      events.push({ type: 'goal' });
    }
  }

  // Lift: a coin that fell out, or that has not paid for a while, drops again from the launcher.
  session.liftTokens = Math.min(LIFT_RATE, session.liftTokens + LIFT_RATE * dt);
  let stale = null;
  for (const coin of state.coins) {
    if (coin.melding) continue;
    coin.age = (coin.age || 0) + dt;
    coin.idle = (coin.idle || 0) + dt;
    if (coin.gone) {
      const from = liftCoin(session, coin);
      events.push({ type: 'lift', id: coin.id, tier: coin.tier, x: from.x, y: from.y });
      continue;
    }
    // A coin that comes to rest on a slide stops paying. Keep it moving so a well cannot freeze.
    if (Math.hypot(coin.vx || 0, coin.vy || 0) < 36) coin.vy = Math.max(coin.vy || 0, 70);
    if (coin.idle >= LIFT_AFTER) (stale || (stale = [])).push(coin);
  }
  if (stale && session.liftTokens >= 1) {
    // The bucket is shared, so the coin that has waited longest goes first.
    stale.sort((a, b) => b.idle - a.idle);
    for (const coin of stale) {
      if (session.liftTokens < 1) break;
      session.liftTokens -= 1;
      const from = liftCoin(session, coin);
      events.push({ type: 'lift', id: coin.id, tier: coin.tier, x: from.x, y: from.y });
    }
  }

  checkLid(session, events);

  // `hold` freezes the roster (no drip, no clock). Only the headless tests set it.
  if (!session.lid && !session.hold) {
    session.dripAcc += dt;
    const every = dripEvery(state.hopper || 0);
    if (session.dripAcc >= every) {
      session.dripAcc -= every;
      if (state.coins.length < CLASSIC_CAP) {
        const coin = dropCoin(session, baseTier(state.level));
        session.dirty = true;
        events.push({ type: 'drip', id: coin.id, tier: coin.tier, x: coin.x, y: coin.y });
        checkLid(session, events);
      }
    }
  }

  if (!session.hold) runClock(session, dt, events);

  if (session.dirty) {
    session.saveTimer += dt;
    if (session.saveTimer >= SAVE_AFTER) {
      session.dirty = false;
      session.saveTimer = 0;
      events.push({ type: 'save' });
    }
  }
  return events;
}

/** Finishes any slide at once and drops the telegraph. Events land on the next tick. */
function settle(session, why) {
  if (session.meld) {
    const events = [];
    finishMeld(session, events);
    for (const event of events) event.settled = why;
    session.pending.push(...events);
  }
}

export function buyClassic(session, action) {
  prepClassic(session);
  const state = session.state;
  const slots = slotCount(layout(session));
  if (action === 'coin' && state.coins.length >= CLASSIC_CAP) {
    // At the cap, the lowest pair merges at once (ripe or not), then the bought coin drops.
    settle(session, 'buy');
    if (state.coins.length >= CLASSIC_CAP) {
      const pair = pickAnyPair(state.coins);
      const cost = classicQuote(state, action, slots);
      if (!pair || !cost) return { ok: false, reason: 'full' };
      if (state.money < cost.money) return { ok: false, reason: 'afford' };
      if (session.telegraph && [pair.a.id, pair.b.id].some((id) => id === session.telegraph.a || id === session.telegraph.b)) {
        session.telegraph = null;
      }
      const done = meldPair(session, pair.a, pair.b, (pair.a.x + pair.b.x) / 2, (pair.a.y + pair.b.y) / 2, true);
      pushMeld(session, session.pending, done);
    }
  }
  const result = classicPurchase(state, action, slots);
  if (!result.ok) return result;
  session.dirty = true;
  if (action === 'pad') session.segs = compileLevel(layout(session), 1 + state.padsBought);
  if (action === 'coin') {
    const coin = dropCoin(session, result.coin.tier, result.coin.id);
    result.placed = coin;
    const events = [];
    checkLid(session, events);
    session.pending.push(...events);
  }
  return result;
}

/** Nudges coins within reach of a tap upward. No money. Five taps a second at most. */
export function tapClassic(session, x, y) {
  prepClassic(session);
  const now = session.clock;
  while (session.taps.length && session.taps[0] <= now - 1) session.taps.shift();
  if (session.taps.length >= TAP_RATE) return { ok: false, moved: 0 };
  session.taps.push(now);
  let moved = 0;
  for (const coin of session.state.coins) {
    if (coin.melding) continue;
    if (Math.hypot(coin.x - x, coin.y - y) > TAP_RADIUS) continue;
    coin.vy = Math.min(coin.vy || 0, -420);
    coin.idle = 0;
    moved += 1;
  }
  return { ok: true, moved };
}

/** Next well. Coins, wallet, the coin ladder and the Hopper carry over. Pads and well progress reset. */
export function advanceClassic(session) {
  prepClassic(session);
  settle(session, 'advance');
  session.telegraph = null;
  const state = session.state;
  state.level += 1;
  state.levelEarned = 0;
  state.padsBought = 0;
  session.celebrated = false;
  session.segs = compileLevel(layout(session), 1);
  placeAtTop(session);
  session.liftTokens = LIFT_RATE;
  session.dirty = true;
}

/** Spreads every coin in rows across the top of the well, so the drop is visible and nothing overlaps. */
export function placeAtTop(session) {
  const L = layout(session).launcher;
  const coins = session.state.coins;
  const perRow = 11;
  coins.forEach((coin, index) => {
    const row = Math.floor(index / perRow);
    const col = index % perRow;
    coin.x = 46 + col * 26.8 + (row % 2) * 6;
    coin.y = Math.max(30, L.y - 8) + row * 26;
    coin.vx = ((index % 3) - 1) * 20;
    coin.vy = 30;
    coin.gone = false;
    coin.idle = 0;
    coin.onWheel = 0;
    coin.rideT = 0;
    coin.melding = false;
  });
}

/**
 * Turns a parsed Classic save into a live board. Queued coins from an older build drop live at the
 * launcher, an over-cap board is merged down to the cap, and every coin becomes a physics coin.
 * A coin with no saved age loads ripe.
 */
export function restoreClassic(state) {
  const L = layoutFor(state.level, 'classic').launcher;
  const queued = state.queue || [];
  queued.forEach((coin, index) => {
    state.coins.push({
      id: coin.id,
      tier: coin.tier,
      x: Math.max(30, Math.min(FIELD_W - 30, L.x + ((index % 5) - 2) * 26)),
      y: L.y + Math.floor(index / 5) * 26,
      vx: 0,
      vy: 30,
    });
  });
  state.queue = [];
  if (state.hopper == null) state.hopper = 0;
  consolidateToCap(state);
  state.coins = state.coins.map((coin) => {
    const live = makeCoin(coin);
    live.age = coin.age ?? 600;
    live.idle = 0;
    return live;
  });
  return state;
}

/**
 * Brings an over-cap board down to the cap by merging the lowest pairs at once. Never deletes a coin.
 * Used when loading a save that holds more than 50 coins.
 */
export function consolidateToCap(state, cap = CLASSIC_CAP) {
  let merged = 0;
  while (state.coins.length > cap) {
    const pair = pickAnyPair(state.coins);
    if (!pair) break;
    const ids = new Set([pair.a.id, pair.b.id]);
    state.coins = state.coins.filter((coin) => !ids.has(coin.id));
    const coin = {
      id: state.nextId++,
      tier: pair.a.tier + 1,
      x: (pair.a.x + pair.b.x) / 2,
      y: (pair.a.y + pair.b.y) / 2,
      vx: 0,
      vy: 0,
      age: 0,
    };
    state.coins.push(coin);
    state.mergesDone = (state.mergesDone || 0) + 1;
    merged += 1;
  }
  return merged;
}

export { isRipe };
