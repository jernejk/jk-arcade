/** Pit session without DOM: hopper beat, earnings, meld, and the save timer. Classic runs in classic-session.js. */

import { addEarnings, goalFor, hitValue, isClassic, ownedPads, purchase, rosterCount } from './economy.js';
import { compileLevel, FIELD_H, FIELD_W, layoutFor, slotCount } from './levels.js';
import { makeCoin, stepWorld } from './physics.js';
import { advanceClassic, buyClassic, prepClassic, tickClassic } from './classic-session.js';

export const LIVE_CAP = 7;
export const LAUNCH_EVERY = 0.42;
export const FLIGHT = 2.35;
export const SAVE_AFTER = 1.2;
export const MELD_TIME = 1.15;

export function createSession(state) {
  if (!state.queue) state.queue = [];
  const session = {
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
    segs: compileLevel(layoutFor(state.level, state.mode), ownedPads(state)),
  };
  if (isClassic(state)) prepClassic(session);
  return session;
}

/** Places a coin straight on the board. Classic uses it for the two starter nubs. */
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
  coin.age = 0;
  coin.idle = 0;
  state.coins.push(coin);
  return coin;
}

export function retileSession(session) {
  session.segs = compileLevel(layoutFor(session.state.level, session.state.mode), ownedPads(session.state));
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
  if (!state.queue.length || state.coins.length >= LIVE_CAP) return null;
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

export function buy(session, action) {
  if (isClassic(session.state)) return buyClassic(session, action);
  const state = session.state;
  const slots = slotCount(layout(session));
  const result = purchase(state, action, slots);
  if (!result.ok) return result;
  session.dirty = true;
  if (action === 'pad') retileSession(session);
  if (result.spawn) {
    const [left, right] = result.spawn.from;
    session.meld = {
      t: 0,
      x0: left.x,
      y0: left.y,
      x1: right.x,
      y1: right.y,
      tier: result.spawn.tier,
      mx: result.spawn.x,
      my: result.spawn.y,
    };
  }
  return result;
}

function finishMeld(session, events) {
  const meld = session.meld;
  session.meld = null;
  const state = session.state;
  if (rosterCount(state) >= 160) return;
  const id = state.nextId++;
  if (state.coins.length >= LIVE_CAP) {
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
  if (isClassic(session.state)) return tickClassic(session, dt);
  const state = session.state;
  const events = [];
  session.clock += dt;
  if (session.meld) {
    session.meld.t += dt;
    if (session.meld.t >= MELD_TIME) finishMeld(session, events);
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
  const goal = session.goals ? session.goals[Math.min(state.level, session.goals.length - 1)] : goalFor(state.level);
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
  state.coins = state.coins.filter((coin) => {
    if (coin.gone) {
      park(session, coin);
      events.push({ type: 'recycle', id: coin.id });
      return false;
    }
    coin.air = (coin.air || 0) + dt;
    if (coin.air > FLIGHT) {
      park(session, coin);
      events.push({ type: 'recycle', id: coin.id });
      return false;
    }
    return true;
  });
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
  if (isClassic(session.state)) return advanceClassic(session);
  session.state.level += 1;
  session.state.levelEarned = 0;
  session.celebrated = false;
  const waiting = session.state.coins.map((coin) => ({ id: coin.id, tier: coin.tier }));
  session.state.coins = [];
  session.state.queue = waiting.concat(session.state.queue || []);
  session.launchAcc = LAUNCH_EVERY;
  retileSession(session);
}
