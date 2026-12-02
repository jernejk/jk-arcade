import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshState } from '../src/economy.js';
import { LEVELS } from '../src/levels.js';
import { createSession, enqueue, tickSession } from '../src/session.js';

test('Fan Mill coins from the hopper ride the wheel for a visible stretch', () => {
  const index = LEVELS.findIndex((level) => level.id === 'fan-mill');
  const state = freshState();
  state.level = index;
  state.padsBought = 3;
  for (let i = 0; i < 6; i++) enqueue(state, i % 2 === 0 ? 0 : 4);
  const session = createSession(state);
  const ride = new Map();
  const launched = new Set();
  for (let frame = 0; frame < 20 * 60; frame++) {
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type === 'launch') launched.add(event.id);
    }
    for (const coin of state.coins) {
      if (coin.onWheel) ride.set(coin.id, (ride.get(coin.id) || 0) + 1 / 60);
    }
  }
  const riders = [...ride.values()].filter((time) => time >= 0.4);
  assert.ok(launched.size >= 4, 'launched ' + launched.size);
  assert.ok(riders.length / launched.size >= 0.5, 'riders ' + riders.length + '/' + launched.size);
});
