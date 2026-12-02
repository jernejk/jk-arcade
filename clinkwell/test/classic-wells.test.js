import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseTier } from '../src/classic.js';
import { dropCoin, placeAtTop } from '../src/classic-session.js';
import { freshState } from '../src/economy.js';
import { CLASSIC_LEVELS, slotCount } from '../src/levels.js';
import { createSession, tickSession } from '../src/session.js';
import { CLASSIC_POLICIES, simulateRun } from '../src/simulate.js';

// SPEC §7 acceptance tests 9, 10 and 14.

/** A held Classic board: no drip and no clock, so the roster stays exactly as built. */
function heldBoard(level, count, pads, mix) {
  const state = freshState('classic');
  state.level = level;
  state.padsBought = pads;
  const session = createSession(state);
  session.hold = true;
  const tier = baseTier(level);
  for (let i = 0; i < count; i++) dropCoin(session, tier + (mix && i % 3 === 0 ? 1 : 0));
  placeAtTop(session);
  return session;
}

function measure(session, seconds, warm) {
  let hits = 0;
  let money = 0;
  const frames = Math.round(seconds * 60);
  const skip = Math.round(warm * 60);
  for (let frame = 0; frame < frames; frame++) {
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type !== 'pay' || frame < skip) continue;
      hits += 1;
      money += event.money;
    }
  }
  return { hits, money };
}

test('#9 no well jams: 40 coins held for 60s with lift on hit at least once a second each', { timeout: 300000 }, () => {
  CLASSIC_LEVELS.forEach((level, index) => {
    const session = heldBoard(index, 40, 0, false);
    const { hits } = measure(session, 60, 0);
    const rate = hits / 60 / 40;
    assert.equal(session.state.coins.length, 40);
    assert.ok(rate >= 1, level.name + ' ' + rate.toFixed(2) + ' hits/s per coin');
  });
});

test('#10 every pad in every well raises 20s income by at least 15%', { timeout: 300000 }, () => {
  // Same board, same start, with and without the pad. Summed over a sparse, a busy and a crowded
  // board so one chaotic bounce cannot decide it.
  const rosters = [12, 25, 40];
  CLASSIC_LEVELS.forEach((level, index) => {
    const slots = slotCount(level);
    const income = [];
    for (let pads = 0; pads < slots; pads++) {
      let sum = 0;
      for (const count of rosters) sum += measure(heldBoard(index, count, pads, true), 25, 5).money;
      income.push(sum);
    }
    for (let pads = 1; pads < slots; pads++) {
      const lift = income[pads] / income[pads - 1];
      assert.ok(lift >= 1.15, level.name + ' pad ' + pads + ' lifts income ×' + lift.toFixed(2));
    }
  });
});

function densest(session) {
  let best = null;
  let most = -1;
  for (const a of session.state.coins) {
    let near = 0;
    for (const b of session.state.coins) if (Math.hypot(a.x - b.x, a.y - b.y) <= 48) near += 1;
    if (near > most) {
      most = near;
      best = a;
    }
  }
  return best ? { x: best.x, y: best.y } : null;
}

test('#14 tapping the densest spot five times a second from 1:00 to 2:00 adds at most 25%, and extra taps are ignored', { timeout: 300000 }, () => {
  const plain = simulateRun({ mode: 'classic', policy: CLASSIC_POLICIES.clicker, gap: 0.5, seconds: 120 });
  const tapper = (every) => {
    let next = 60;
    return (session, t) => {
      if (t < next - 1e-9 || t >= 120) return null;
      next += every;
      return densest(session);
    };
  };
  const tapped = simulateRun({ mode: 'classic', policy: CLASSIC_POLICIES.clicker, gap: 0.5, seconds: 120, tap: tapper(0.2) });
  const base = plain.earnedAt[120] - plain.earnedAt[60];
  const gain = (tapped.earnedAt[120] - tapped.earnedAt[60]) / base - 1;
  assert.ok(tapped.tapHits >= 200, 'taps that counted ' + tapped.tapHits);
  assert.ok(gain <= 0.25, 'tapping gained ' + (gain * 100).toFixed(1) + '%');
  const spam = simulateRun({ mode: 'classic', policy: CLASSIC_POLICIES.clicker, gap: 0.5, seconds: 120, tap: tapper(0.1) });
  assert.ok(spam.taps >= 590, 'tried ' + spam.taps);
  assert.ok(spam.tapHits <= 5 * 60 + 5, 'counted ' + spam.tapHits + ' of ' + spam.taps);
});
