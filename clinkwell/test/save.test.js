import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dumpSave, parseSave, SAVE_KEY } from '../src/save.js';
import { freshState, purchase } from '../src/economy.js';
import { makeCoin } from '../src/physics.js';

test('a round trip keeps the wallet, the well, and the coins', () => {
  const state = freshState();
  state.money = 128;
  state.glints = 4;
  state.level = 3;
  state.levelEarned = 900;
  state.padsBought = 2;
  state.coinsBought = 3;
  state.mergesDone = 2;
  state.temper = 1;
  state.muted = true;
  state.nextId = 9;
  state.coins.push(makeCoin({ id: 4, tier: 3, x: 120.456, y: 300.2, vx: 12.349, vy: -40.006 }));
  state.coins.push(makeCoin({ id: 8, tier: 0, x: 40, y: 50, vx: 0, vy: 10 }));
  const restored = parseSave(dumpSave(state));
  assert.equal(restored.money, 128);
  assert.equal(restored.glints, 4);
  assert.equal(restored.level, 3);
  assert.equal(restored.levelEarned, 900);
  assert.equal(restored.padsBought, 2);
  assert.equal(restored.mergesDone, 2);
  assert.equal(restored.temper, 1);
  assert.equal(restored.muted, true);
  assert.equal(restored.nextId, 9);
  assert.equal(restored.coins.length, 2);
  assert.equal(restored.coins[0].tier, 3);
  assert.equal(restored.coins[0].x, 120.46);
  assert.equal(restored.coins[0].vy, -40.01);
  assert.equal(restored.coins[1].id, 8);
});

test('purchases survive a save that is loaded into a fresh wallet', () => {
  const state = freshState();
  state.money = 1800;
  state.coins.push(makeCoin({ id: state.nextId++, tier: 0, x: 10, y: 10 }));
  state.coins.push(makeCoin({ id: state.nextId++, tier: 0, x: 20, y: 10 }));
  assert.equal(purchase(state, 'merge').ok, true);
  const loaded = parseSave(dumpSave(state));
  assert.equal(loaded.mergesDone, 1);
  assert.equal(loaded.coins.length, 0);
  assert.ok(loaded.money < 1800);
  assert.equal(SAVE_KEY, 'clinkwell-save');
});

test('corrupt, legacy, and partial payloads are refused', () => {
  assert.equal(parseSave('not json'), null);
  assert.equal(parseSave('null'), null);
  assert.equal(parseSave(JSON.stringify({ v: 2, money: 1 })), null);
  assert.equal(parseSave(JSON.stringify({ v: 1, money: -5, glints: 0 })), null);
  assert.equal(parseSave(JSON.stringify({ v: 1, money: 1 })), null);
});

test('a full well round-trips, and coins above the pit are parked in the hopper', () => {
  const state = freshState();
  state.money = 40;
  state.nextId = 1;
  for (let i = 0; i < 100; i++) {
    state.coins.push({
      id: i + 1,
      tier: i % 6,
      x: 40 + (i % 10) * 12,
      y: i < 16 ? -180 - i : 80 + (i % 8) * 30,
      vx: 0,
      vy: 10,
    });
  }
  state.nextId = 101;
  const loaded = parseSave(dumpSave(state));
  const kept = loaded.coins.length + loaded.queue.length;
  assert.equal(kept, 100);
  assert.ok(loaded.queue.length >= 16);
  assert.ok(loaded.coins.every((coin) => coin.y >= -20));
});

test('a bad coin is dropped and the rest of the well is kept', () => {
  const raw = {
    v: 1,
    money: 40,
    glints: 0,
    level: 1,
    levelEarned: 10,
    padsBought: 0,
    coinsBought: 1,
    mergesDone: 0,
    temper: 0,
    muted: false,
    nextId: 3,
    coins: [
      { id: 1, tier: 99, x: 10, y: 10, vx: 0, vy: 0 },
      { id: 2, tier: 1, x: 30, y: 40, vx: 0, vy: 0 },
    ],
  };
  const loaded = parseSave(JSON.stringify(raw));
  assert.equal(loaded.money, 40);
  assert.equal(loaded.coins.length, 1);
  assert.equal(loaded.coins[0].tier, 1);
  assert.equal(loaded.nextId, 3);
});
