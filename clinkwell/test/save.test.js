import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dumpSave, parseSave, SAVE_KEY, SAVE_KEY_CLASSIC, saveKey } from '../src/save.js';
import { freshState, purchase } from '../src/economy.js';
import { makeCoin } from '../src/physics.js';
import { nubValue, RIPE_AGE } from '../src/classic.js';
import { restoreClassic } from '../src/classic-session.js';
import { buy, createSession, tickSession } from '../src/session.js';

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

// SPEC §7 acceptance tests 18–20: separate saves, migration, and old Classic saves.

function memoryStore() {
  const map = new Map();
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
  };
}

function writeSave(store, state) {
  store.setItem(saveKey(state.mode), dumpSave(state));
}

test('#18 a legacy save with no mode loads as Continuous, unchanged, and saves back to the old key only', () => {
  const legacy = {
    v: 1,
    money: 469,
    glints: 3,
    level: 2,
    levelEarned: 120,
    padsBought: 2,
    coinsBought: 4,
    mergesDone: 1,
    temper: 1,
    muted: false,
    nextId: 9,
    coins: [{ id: 4, tier: 1, x: 100, y: 200, vx: 0, vy: 10 }],
    queue: [
      { id: 5, tier: 0 },
      { id: 7, tier: 2 },
    ],
  };
  const store = memoryStore();
  store.setItem(SAVE_KEY, JSON.stringify(legacy));
  const state = parseSave(store.getItem(SAVE_KEY));
  assert.equal(state.mode, 'continuous');
  assert.equal(state.money, 469);
  assert.equal(state.level, 2);
  assert.equal(state.levelEarned, 120);
  assert.deepEqual(
    state.coins.map((coin) => [coin.id, coin.tier]),
    [[4, 1]],
  );
  assert.deepEqual(state.queue, legacy.queue);
  writeSave(store, state);
  assert.deepEqual([...store.map.keys()], [SAVE_KEY]);
  assert.equal(store.getItem(SAVE_KEY_CLASSIC), null);
  assert.equal(JSON.parse(store.getItem(SAVE_KEY)).mode, 'continuous');
});

test('#19 a Classic save keeps its Hopper and coin ages, and the two modes never write each other', () => {
  const classic = freshState('classic');
  classic.money = 2400;
  classic.hopper = 4;
  classic.coins.push(Object.assign(makeCoin({ id: 1, tier: 2, x: 40, y: 60 }), { age: 3.21 }));
  classic.coins.push(Object.assign(makeCoin({ id: 2, tier: 0, x: 80, y: 60 }), { age: 900 }));
  classic.nextId = 3;
  const store = memoryStore();
  writeSave(store, classic);
  assert.deepEqual([...store.map.keys()], [SAVE_KEY_CLASSIC]);
  const round = parseSave(store.getItem(SAVE_KEY_CLASSIC));
  assert.equal(round.mode, 'classic');
  assert.equal(round.hopper, 4);
  assert.deepEqual(
    round.coins.map((coin) => coin.age),
    [3.2, 600],
  );
  assert.deepEqual(round.queue, []);

  const continuous = freshState();
  continuous.money = 77;
  writeSave(store, continuous);
  assert.equal(parseSave(store.getItem(SAVE_KEY_CLASSIC)).money, 2400);
  assert.equal(parseSave(store.getItem(SAVE_KEY)).money, 77);
  assert.equal(JSON.parse(store.getItem(SAVE_KEY)).hopper, undefined);
  writeSave(store, round);
  assert.equal(parseSave(store.getItem(SAVE_KEY)).money, 77);
});

test('#19 a Classic payload with 55 coins loads as 50, merged down with nub value conserved', () => {
  const state = freshState('classic');
  for (let i = 0; i < 55; i++) {
    state.coins.push({ id: i + 1, tier: i % 4, x: 40 + (i % 10) * 28, y: 60 + Math.floor(i / 10) * 40, vx: 0, vy: 0 });
  }
  state.nextId = 56;
  const value = nubValue(state.coins);
  const loaded = restoreClassic(parseSave(dumpSave(state)));
  assert.equal(loaded.coins.length, 50);
  assert.equal(nubValue(loaded.coins), value);
  assert.equal(loaded.mergesDone, 5);
});

test('#20 a Classic save from before Hopper and ages loads with hopper 0, ripe coins, no queue, and plays', () => {
  const old = {
    v: 1,
    money: 0,
    glints: 0,
    level: 0,
    levelEarned: 400,
    padsBought: 1,
    coinsBought: 3,
    mergesDone: 2,
    temper: 0,
    mode: 'classic',
    muted: false,
    nextId: 40,
    coins: Array.from({ length: 12 }, (_, i) => ({ id: i + 1, tier: i % 2, x: 60 + i * 20, y: 200, vx: 0, vy: 0 })),
    queue: [
      { id: 30, tier: 0 },
      { id: 31, tier: 0 },
    ],
  };
  const parsed = parseSave(JSON.stringify(old));
  assert.equal(parsed.mode, 'classic');
  assert.equal(parsed.hopper, 0);
  const state = restoreClassic(parsed);
  assert.equal(state.queue.length, 0);
  assert.equal(state.coins.length, 14);
  assert.ok(state.coins.every((coin) => coin.age >= RIPE_AGE));
  const session = createSession(state);
  let paid = 0;
  let merged = 0;
  for (let frame = 0; frame < 20 * 60; frame++) {
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type === 'pay') paid += 1;
      if (event.type === 'melded') merged += 1;
    }
  }
  assert.ok(paid > 50, 'pays ' + paid);
  assert.ok(merged >= 1, 'merges ' + merged);
  state.money = 99;
  assert.equal(buy(session, 'hopper').ok, false);
  state.money = 100;
  assert.equal(buy(session, 'hopper').ok, true);
  assert.equal(state.hopper, 1);
});
