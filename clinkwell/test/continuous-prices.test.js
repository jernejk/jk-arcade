import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canAfford, coinPrice, freshState, goalFor, GOALS, mergePrice, padPrice, quote } from '../src/economy.js';
import { layoutFor, slotCount } from '../src/levels.js';
import { advanceSession, buy, createSession, enqueue, tickSession } from '../src/session.js';
import { greedy } from '../src/simulate.js';

// SPEC §7 acceptance tests 15 and 17: Continuous prices make sense against the goal they sit under.

test('#15 at Tin Cup open the cheapest price is under 5% of the goal and every price is under 30%', () => {
  const state = freshState();
  enqueue(state, 0);
  enqueue(state, 0);
  const goal = goalFor(0);
  assert.equal(goal, 1300);
  const slots = slotCount(layoutFor(0));
  const prices = ['pad', 'coin'].map((action) => quote(state, action, slots).money);
  // The two starter nubs are in the hopper, so the first merge on offer is Nub→Disc.
  prices.push(mergePrice(1));
  assert.deepEqual(prices, [60, 240, 380]);
  assert.ok(Math.min(...prices) / goal <= 0.05, 'cheapest ' + Math.min(...prices));
  for (const price of prices) {
    assert.ok(price / goal <= 0.3, price + ' is ' + ((price / goal) * 100).toFixed(1) + '% of the goal');
    assert.ok(price < goal);
  }
  assert.deepEqual([0, 1, 2, 3, 4].map(coinPrice), [120, 180, 240, 300, 360]);
  assert.deepEqual([0, 1, 2, 3].map(padPrice), [60, 240, 420, 600]);
});

test('#17 for the greedy player, every price quoted at a well open is at most the goal', { timeout: 120000 }, () => {
  const state = freshState();
  enqueue(state, 0);
  enqueue(state, 0);
  const session = createSession(state);
  const rows = [];
  const note = () => {
    const goal = goalFor(state.level);
    const slots = slotCount(layoutFor(state.level));
    for (const action of ['pad', 'coin', 'merge']) {
      const offer = quote(state, action, slots);
      if (offer) rows.push({ well: layoutFor(state.level).name, action, money: offer.money, share: offer.money / goal });
    }
  };
  note();
  for (let frame = 0; frame < 60 * 60 * 45 && state.level < GOALS.length; frame++) {
    if (frame % 30 === 0) {
      const action = greedy(session);
      if (action) buy(session, action);
    }
    tickSession(session, 1 / 60);
    if (session.celebrated) {
      advanceSession(session);
      if (state.level < GOALS.length) note();
    }
  }
  assert.equal(state.level, GOALS.length, 'greedy reached well ' + state.level);
  assert.ok(rows.length >= 10);
  for (const row of rows) {
    assert.ok(row.share <= 1, row.well + ' ' + row.action + ' $' + row.money + ' is ' + (row.share * 100).toFixed(1) + '% of the goal');
  }
  assert.ok(canAfford({ money: 1e12, glints: 1e6 }, { money: 1, glints: 0 }));
});
