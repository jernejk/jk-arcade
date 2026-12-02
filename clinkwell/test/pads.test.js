import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshState } from '../src/economy.js';
import { LEVELS, slotCount } from '../src/levels.js';
import { createSession, enqueue, tickSession } from '../src/session.js';

test('the hopper pays every owned pad at least five percent of each well', { timeout: 20000 }, () => {
  for (let li = 0; li < LEVELS.length; li++) {
    const level = LEVELS[li];
    const slots = slotCount(level);
    const state = freshState();
    state.level = li;
    state.padsBought = slots - 1;
    for (let i = 0; i < 6; i++) enqueue(state, 0);
    const session = createSession(state);
    const pays = new Map();
    let money = 0;
    for (let frame = 0; frame < 25 * 60; frame++) {
      for (const event of tickSession(session, 1 / 60)) {
        if (event.type !== 'pay') continue;
        pays.set(event.slot, (pays.get(event.slot) || 0) + event.money);
        money += event.money;
      }
    }
    assert.ok(money > 0, level.name + ' earned nothing');
    for (let slot = 0; slot < slots; slot++) {
      const share = (pays.get(slot) || 0) / money;
      assert.ok(share >= 0.05, level.name + ' slot ' + slot + ' share ' + share.toFixed(3));
    }
  }
});
