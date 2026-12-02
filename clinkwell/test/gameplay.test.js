import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshState, hitValue, addEarnings, goalFor, purchase } from '../src/economy.js';
import { makeCoin, stepWorld } from '../src/physics.js';
import { LEVELS, compileLevel, FIELD_W, FIELD_H, slotCount } from '../src/levels.js';

test('a nub dropped in the Tin Cup fills clinks toward the goal', () => {
  const state = freshState();
  const level = LEVELS[0];
  state.coins.push(
    makeCoin({
      id: state.nextId++,
      tier: 0,
      x: 140,
      y: 180,
      vx: 0,
      vy: 0,
    }),
  );
  const world = {
    w: FIELD_W,
    h: FIELD_H,
    launcher: level.launcher,
    fans: level.fans,
    segs: compileLevel(level, 1),
    coins: state.coins,
  };
  const goal = goalFor(0);
  for (let i = 0; i < 240; i++) {
    for (const event of stepWorld(world, 1 / 60)) {
      if (event.type !== 'pay') continue;
      const value = hitValue({
        tier: event.tier,
        pad: event.pad,
        extraPads: 0,
      });
      addEarnings(state, value.money, value.glints, goal);
    }
  }
  assert.ok(state.money >= 4, 'money ' + state.money);
  assert.equal(state.levelEarned, state.money);
  assert.ok(state.levelEarned < goal);
  assert.equal(state.coins.length, 1);
  assert.ok(state.coins[0].y < 470);
});

test('buying a second pad can open a kiln and the quote stays in step', () => {
  const state = freshState();
  state.money = 500;
  const level = LEVELS[0];
  assert.ok(slotCount(level) >= 4);
  assert.equal(compileLevel(level, 1).some((s) => s.pad === 'kiln'), false);
  while (state.padsBought < 3 && state.money >= 80) {
    const bought = purchase(state, 'pad');
    assert.equal(bought.ok, true);
  }
  const segs = compileLevel(level, 1 + state.padsBought);
  assert.equal(segs.some((s) => s.pad === 'kiln'), true);
});
