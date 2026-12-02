import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshState } from '../src/economy.js';
import { layoutFor, slotCount } from '../src/levels.js';
import { advanceSession, buy, createSession, enqueue, tickSession } from '../src/session.js';
import { greedy, mergeFirst, nubHoard, padFirst } from '../src/simulate.js';

function rosterOf(state) {
  return state.coins.concat(state.queue).map((coin) => ({ id: coin.id, tier: coin.tier }));
}

/**
 * Replay one well with the coins and pads a policy actually arrived with.
 * Shares are of hits, not money. Since the cheaper Continuous prices (SPEC §2.2), players merge
 * harder and arrive with 2–5 coins that can span four tiers, so a money share mostly records where
 * the one top coin bounced (a Cab pays 81× a Washer). A hit share asks whether the pad is in the path.
 */
function sharesFor(level, coins, padsBought, seconds) {
  const state = freshState();
  state.level = level;
  state.padsBought = padsBought;
  const owned = Math.min(slotCount(layoutFor(level)), 1 + padsBought);
  for (const coin of coins) enqueue(state, coin.tier, coin.id);
  const session = createSession(state);
  const hits = new Map();
  let money = 0;
  let total = 0;
  const frames = Math.max(1, Math.round(seconds * 60));
  for (let frame = 0; frame < frames; frame++) {
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type !== 'pay' || event.slot == null || event.slot >= owned) continue;
      hits.set(event.slot, (hits.get(event.slot) || 0) + 1);
      money += event.money;
      total += 1;
    }
  }
  const shares = [];
  for (let slot = 0; slot < owned; slot++) shares.push(total ? (hits.get(slot) || 0) / total : 0);
  return { money, shares, owned };
}

function play(policy, gap) {
  const state = freshState();
  enqueue(state, 0);
  enqueue(state, 0);
  const session = createSession(state);
  const arrivals = [];
  const note = () => arrivals.push({
    level: state.level,
    pads: state.padsBought,
    coins: rosterOf(state),
  });
  note();
  const times = [];
  let since = 0;
  const stride = Math.max(1, Math.round(gap * 60));
  for (let frame = 0; frame < 60 * 60 * 45 && times.length < 8; frame++) {
    if (frame % stride === 0) {
      const action = policy(session);
      if (action) buy(session, action);
    }
    tickSession(session, 1 / 60);
    since += 1 / 60;
    if (session.celebrated && times.length === state.level && state.level < 8) {
      times.push(since);
      since = 0;
      advanceSession(session);
      if (state.level < 8) note();
    }
  }
  return { times, arrivals };
}

test('every pad a real roster owns takes at least four percent of the hits in that well', { timeout: 180000 }, () => {
  const policies = [
    ['greedy', greedy, 0.5],
    ['merge-first', mergeFirst, 0.5],
    ['pad-first', padFirst, 0.5],
    ['greedy-2s', greedy, 2],
    ['nub-hoard', nubHoard, 0.5],
  ];
  for (const [name, policy, gap] of policies) {
    const run = play(policy, gap);
    assert.equal(run.times.length, 8, name + ' cleared ' + run.times.length);
    for (let i = 0; i < run.times.length; i++) {
      const arrival = run.arrivals[i];
      const row = sharesFor(arrival.level, arrival.coins, arrival.pads, run.times[i]);
      const well = layoutFor(arrival.level).name;
      assert.ok(row.money > 0, name + ' ' + well + ' earned nothing');
      row.shares.forEach((share, slot) => {
        assert.ok(
          share >= 0.04,
          name + ' ' + well + ' slot ' + slot + ' hit share ' + share.toFixed(3),
        );
      });
    }
  }
});
