/** Pit session without DOM: hopper beat, earnings, meld, and the save timer. */

import { addEarnings, CLASSIC_CAP, consolidate, goalFor, hitValue, isClassic, ownedPads, purchase, rosterCount } from './economy.js';
import { compileLevel, FIELD_H, FIELD_W, layoutFor, slotCount } from './levels.js';
import { makeCoin, radiusFor, stepWorld } from './physics.js';

export const LIVE_CAP = 7;
export const LAUNCH_EVERY = 0.42;
export const FLIGHT = 2.35;
export const SAVE_AFTER = 1.2;
export const MELD_TIME = 1.15;

export function createSession(state) {
  if (!state.queue) state.queue = [];
  return {
    state,
    clock: 0,
    launchAcc: LAUNCH_EVERY,
    saveTimer: 0,
    dirty: false,
    hitSerial: 0,
    celebrated: false,
    meld: null,
    chain: 1,
    lastHit: -10,
    segs: compileLevel(layoutFor(state.level), ownedPads(state)),
    mergeAcc: 0,
  };
}

function liveCap(state) {
  return isClassic(state) ? CLASSIC_CAP : LIVE_CAP;
}

export function placeLive(state, tier, x, y) {
  const coin = makeCoin({
    id: state.nextId++,
    tier,
    x,
    y,
    vx: 0,
    vy: 36,
  });
  coin.air = 0;
  state.coins.push(coin);
  return coin;
}

export function retileSession(session) {
  session.segs = compileLevel(layoutFor(session.state.level), ownedPads(session.state));
}

function layout(session) {
  return layoutFor(session.state.level);
}

export function enqueue(state, tier, id) {
  if (!state.queue) state.queue = [];
  state.queue.push({ id: id ?? state.nextId++, tier });
}

function park(session, coin) {
  enqueue(session.state, coin.tier, coin.id);
}

export function launchOne(session) {
  const state = session.state;
  if (!state.queue.length || state.coins.length >= liveCap(state)) return null;
  const next = state.queue.shift();
  const L = layout(session).launcher;
  const coin = makeCoin({
    id: next.id,
    tier: next.tier,
    x: L.x + ((next.id % 3) - 1) * 8,
    y: L.y,
    vx: L.vx + ((next.id % 5) - 2) * 70,
    vy: L.vy,
  });
  coin.air = 0;
  state.coins.push(coin);
  return coin;
}

/** A slow drip so Temper stays a sink instead of a pile of thousands of glints. */
function trickle(tier, already, serial) {
  if (already > 0) return 0;
  if (tier < 4 && serial % 10 === 9) return 1;
  return 0;
}

function beginMeld(session, spawn) {
  const [left, right] = spawn.from;
  const classic = isClassic(session.state);
  session.meld = {
    t: 0,
    dur: classic ? 0.35 : MELD_TIME,
    x0: left.x,
    y0: left.y,
    x1: right.x,
    y1: right.y,
    tier: spawn.tier,
    mx: spawn.x,
    my: spawn.y,
  };
}

function touchingPair(coins) {
  let best = null;
  for (let i = 0; i < coins.length; i++) {
    const a = coins[i];
    if (a.tier >= 9) continue;
    const ar = a.r || radiusFor(a.tier);
    for (let j = i + 1; j < coins.length; j++) {
      const b = coins[j];
      if (b.tier !== a.tier) continue;
      const br = b.r || radiusFor(b.tier);
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist > ar + br + 1.5) continue;
      if (!best || a.tier < best.tier) best = { a, b, tier: a.tier };
    }
  }
  return best;
}

function startConsolidate(session, ids) {
  if (session.meld) return false;
  const result = consolidate(session.state, ids);
  if (!result.ok) return false;
  beginMeld(session, result.spawn);
  return true;
}

export function buy(session, action) {
  const state = session.state;
  if (isClassic(state) && action === 'coin' && rosterCount(state) >= CLASSIC_CAP) {
    if (session.meld) session.meld.t = session.meld.dur || MELD_TIME;
    startConsolidate(session);
  }
  const slots = slotCount(layout(session));
  const result = purchase(state, action, slots);
  if (!result.ok) return result;
  session.dirty = true;
  if (action === 'pad') retileSession(session);
  if (result.spawn) beginMeld(session, result.spawn);
  return result;
}

function finishMeld(session, events) {
  const meld = session.meld;
  session.meld = null;
  const state = session.state;
  if (rosterCount(state) >= (isClassic(state) ? CLASSIC_CAP : 160)) return;
  const id = state.nextId++;
  if (state.coins.length >= liveCap(state)) {
    enqueue(state, meld.tier, id);
  } else {
    const coin = makeCoin({
      id,
      tier: meld.tier,
      x: meld.mx,
      y: Math.max(36, meld.my),
      vx: 0,
      vy: -160,
    });
    state.coins.push(coin);
  }
  events.push({
    type: 'melded',
    x: meld.mx,
    y: meld.my,
    tier: meld.tier,
  });
}

export function tickSession(session, dt) {
  const state = session.state;
  const events = [];
  session.clock += dt;
  if (session.meld) {
    session.meld.t += dt;
    const limit = session.meld.dur || MELD_TIME;
    if (session.meld.t >= limit) finishMeld(session, events);
  }
  session.launchAcc += dt;
  while (
    session.launchAcc >= LAUNCH_EVERY &&
    state.queue.length &&
    state.coins.length < LIVE_CAP
  ) {
    session.launchAcc -= LAUNCH_EVERY;
    const coin = launchOne(session);
    if (coin) events.push({ type: 'launch', id: coin.id, tier: coin.tier, x: coin.x, y: coin.y });
  }
  const current = layout(session);
  const goal = session.goals ? session.goals[Math.min(state.level, session.goals.length - 1)] : goalFor(state.level, state.mode);
  const phys = stepWorld(
    {
      coins: state.coins,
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
  const pays = phys.filter((event) => event.type === 'pay');
  const continuing = session.clock - session.lastHit < 0.55;
  const nextChain = pays.length ? (continuing ? Math.min(9, session.chain + 1) : 1) : session.chain;
  const chainUp = pays.length > 0 && nextChain >= 2 && nextChain !== session.chain;
  pays.forEach((event, index) => {
    session.hitSerial += 1;
    const value = hitValue({
      tier: event.tier,
      pad: event.pad,
      chain: nextChain,
      temper: state.temper,
    });
    const vein = value.glints > 0 && session.hitSerial % 3 === 0 ? 1 : 0;
    const glints = vein + trickle(event.tier, vein, session.hitSerial);
    const before = state.levelEarned;
    addEarnings(state, value.money, glints, goal);
    session.dirty = true;
    events.push({
      type: 'pay',
      x: event.x,
      y: event.y,
      slot: event.slot,
      tier: event.tier,
      pad: event.pad,
      money: value.money,
      glints,
      chainUp: chainUp && index === 0,
      chain: nextChain,
    });
    if (!session.celebrated && before < goal && state.levelEarned >= goal) {
      session.celebrated = true;
      events.push({ type: 'goal' });
    }
  });
  if (pays.length) {
    session.chain = nextChain;
    session.lastHit = session.clock;
  } else if (session.clock - session.lastHit > 0.55) session.chain = 1;
  const classic = isClassic(state);
  state.coins = state.coins.filter((coin) => {
    if (coin.gone) {
      if (classic) {
        const L = layout(session).launcher;
        coin.gone = false;
        coin.x = L.x;
        coin.y = L.y + 10;
        coin.vx = 0;
        coin.vy = 40;
        coin.air = 0;
        return true;
      }
      park(session, coin);
      events.push({ type: 'recycle', id: coin.id });
      return false;
    }
    coin.air = (coin.air || 0) + dt;
    if (!classic && coin.air > FLIGHT) {
      park(session, coin);
      events.push({ type: 'recycle', id: coin.id });
      return false;
    }
    return true;
  });
  if (classic && !session.meld) {
    const touch = touchingPair(state.coins);
    if (touch) startConsolidate(session, [touch.a.id, touch.b.id]);
  }
  if (classic) {
    // A coin that comes to rest on a slide stops paying. Keep it moving so a well cannot freeze.
    for (const coin of state.coins) {
      if (Math.hypot(coin.vx || 0, coin.vy || 0) < 36) {
        coin.vy = Math.max(coin.vy || 0, 70);
      }
    }
  }
  if (classic && !session.meld) {
    session.mergeAcc = (session.mergeAcc || 0) + dt;
    const hurry = rosterCount(state) >= CLASSIC_CAP - 2;
    const every = hurry ? 0.3 : 1.7;
    if (session.mergeAcc >= every) {
      session.mergeAcc = 0;
      startConsolidate(session);
    }
  }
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

export function advanceSession(session) {
  session.state.level += 1;
  session.state.levelEarned = 0;
  session.celebrated = false;
  if (!isClassic(session.state)) {
    const waiting = session.state.coins.map((coin) => ({ id: coin.id, tier: coin.tier }));
    session.state.coins = [];
    session.state.queue = waiting.concat(session.state.queue || []);
  } else {
    const L = layout(session).launcher;
    session.state.coins.forEach((coin, index) => {
      coin.x = L.x + ((index % 5) - 2) * 14;
      coin.y = L.y + 6;
      coin.vx = L.vx;
      coin.vy = Math.max(24, L.vy || 0);
      coin.gone = false;
      coin.air = 0;
    });
  }
  session.launchAcc = LAUNCH_EVERY;
  retileSession(session);
}
