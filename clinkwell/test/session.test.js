import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshState } from '../src/economy.js';
import { LEVELS, compileLevel, slotCount } from '../src/levels.js';
import { makeCoin, stepWorld } from '../src/physics.js';
import { createSession, enqueue, LIVE_CAP, tickSession } from '../src/session.js';

test('pad payouts arm the save timer and it fires after the delay', () => {
  const state = freshState();
  enqueue(state, 0);
  const session = createSession(state);
  let saved = 0;
  let paid = false;
  for (let i = 0; i < 180; i++) {
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type === 'pay') paid = true;
      if (event.type === 'save') saved += 1;
    }
  }
  assert.equal(paid, true);
  assert.equal(session.dirty, false);
  assert.ok(saved >= 1);
  const quiet = createSession(freshState());
  let early = false;
  for (let i = 0; i < 30; i++) {
    if (tickSession(quiet, 1 / 60).some((event) => event.type === 'save')) early = true;
  }
  quiet.dirty = true;
  let armed = false;
  for (let i = 0; i < 80; i++) {
    if (tickSession(quiet, 1 / 60).some((event) => event.type === 'save')) armed = true;
  }
  assert.equal(early, false);
  assert.equal(armed, true);
});

test('the hopper keeps only a handful of a full roster in the air', () => {
  const state = freshState();
  for (let i = 0; i < 160; i++) enqueue(state, i % 3);
  const session = createSession(state);
  let respawns = 0;
  let peak = 0;
  for (let i = 0; i < 240; i++) {
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type === 'respawn') respawns += 1;
    }
    peak = Math.max(peak, state.coins.length);
  }
  assert.ok(peak <= LIVE_CAP);
  assert.equal(state.coins.length + state.queue.length, 160);
  assert.ok(respawns < 8, 'respawns ' + respawns);
});

test('Fan Mill upper pads earn a meaningful share of the hits', () => {
  const level = LEVELS.find((entry) => entry.id === 'fan-mill');
  const owned = slotCount(level);
  const coins = [0, 1, 2, 3].map((tier, index) =>
    makeCoin({
      id: index + 1,
      tier,
      x: level.launcher.x + index * 8,
      y: level.launcher.y,
      vx: level.launcher.vx,
      vy: 80,
    }),
  );
  const world = {
    w: 360,
    h: 500,
    launcher: level.launcher,
    fans: level.fans,
    wheels: level.wheels,
    ceiling: 12,
    segs: compileLevel(level, owned),
    coins,
  };
  const pays = new Map();
  for (let i = 0; i < 600; i++) {
    for (const event of stepWorld(world, 1 / 60)) {
      if (event.type !== 'pay') continue;
      pays.set(event.slot, (pays.get(event.slot) || 0) + 1);
    }
  }
  const floor = pays.get(0) || 0;
  let upper = 0;
  for (const [slot, count] of pays) if (slot !== 0) upper += count;
  const total = floor + upper;
  assert.ok(total > 8, 'pays ' + total);
  assert.ok(upper / total >= 0.25, 'upper share ' + upper + '/' + total);
});
