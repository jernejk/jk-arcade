import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshState } from '../src/economy.js';
import { LEVELS, slotCount } from '../src/levels.js';
import { createSession, enqueue, tickSession } from '../src/session.js';

function sharesFor(levelIndex, tier, count) {
  const level = LEVELS[levelIndex];
  const slots = slotCount(level);
  const state = freshState();
  state.level = levelIndex;
  state.padsBought = slots - 1;
  for (let i = 0; i < count; i++) enqueue(state, tier);
  const session = createSession(state);
  const pays = new Map();
  let money = 0;
  for (let frame = 0; frame < 30 * 60; frame++) {
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type !== 'pay') continue;
      pays.set(event.slot, (pays.get(event.slot) || 0) + event.money);
      money += event.money;
    }
  }
  const shares = [];
  for (let slot = 0; slot < slots; slot++) shares.push(money ? (pays.get(slot) || 0) / money : 0);
  return { name: level.name, money, shares };
}

test('the hopper pays every owned pad, including the floor, for nubs and crowns', { timeout: 30000 }, () => {
  const rosters = [
    ['nubs', 0, 6],
    ['crowns', 4, 4],
  ];
  for (const [label, tier, count] of rosters) {
    for (let li = 0; li < LEVELS.length; li++) {
      const row = sharesFor(li, tier, count);
      assert.ok(row.money > 0, label + ' ' + row.name + ' earned nothing');
      row.shares.forEach((share, slot) => {
        assert.ok(
          share >= 0.05,
          label + ' ' + row.name + ' slot ' + slot + ' share ' + share.toFixed(3),
        );
      });
    }
  }
});
