import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TIERS,
  TIER_PAY,
  MAX_TIER,
  COIN_CAP,
  coinPrice,
  padPrice,
  mergePrice,
  glintCost,
  temperCost,
  goalFor,
  GOALS,
  hitValue,
  freshState,
  findMergePair,
  purchase,
  addEarnings,
  advanceLevel,
  canAfford,
  quote,
  formatClinks,
  chainLabel,
  shouldFloat,
  countNubs,
  extraPads,
  ownedPads,
} from '../src/economy.js';

test('tier pay is powers of three and names stay unique', () => {
  assert.equal(TIERS.length, 10);
  const names = new Set();
  TIERS.forEach((tier, i) => {
    assert.equal(tier.pay, 3 ** i);
    assert.equal(TIER_PAY[i], tier.pay);
    assert.equal(names.has(tier.name), false);
    names.add(tier.name);
  });
  assert.equal(TIER_PAY[3], 27);
  assert.equal(MAX_TIER, 9);
});

test('nub price follows how many nubs are already in the well', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(coinPrice), [25, 45, 65, 85, 105]);
  assert.deepEqual([0, 1, 2, 3].map(padPrice), [80, 140, 220, 340]);
  assert.equal(mergePrice(1), 10);
  assert.ok(mergePrice(4) > mergePrice(3));
  assert.ok(mergePrice(5) < mergePrice(4) * 4);
});

test('glint mint costs stay on the high tiers and temper starts cheap', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(glintCost), [0, 0, 0, 0, 0, 0]);
  assert.deepEqual([6, 7, 8, 9].map(glintCost), [2, 4, 8, 16]);
  assert.deepEqual([0, 1, 2, 3].map(temperCost), [4, 7, 11, 16]);
  assert.ok(temperCost(1) < temperCost(0) * 3);
});

test('goals match the well table and keep growing after Crown Well', () => {
  assert.deepEqual(GOALS.map((_, i) => goalFor(i)), GOALS);
  assert.ok(goalFor(8) > goalFor(7));
  assert.ok(goalFor(9) > goalFor(8));
  assert.equal(goalFor(8), Math.round(GOALS[GOALS.length - 1] * 2.2));
});

test('the chain badge shows the pay multiplier, and quiet hits do not float', () => {
  assert.equal(chainLabel(1), '');
  assert.equal(chainLabel(2), 'x1.25');
  assert.equal(chainLabel(9), 'x3');
  assert.equal(shouldFloat({ money: 9, glints: 0, chainUp: false }), false);
  assert.equal(shouldFloat({ money: 1, glints: 1, chainUp: false }), true);
  assert.equal(shouldFloat({ money: 3, glints: 0, chainUp: true }), true);
  assert.equal(shouldFloat({ money: 27, glints: 0, chainUp: false }), true);
});

test('hit value applies pad, chain, temper, banked pads, and vein glints', () => {
  assert.deepEqual(hitValue({ tier: 0, pad: 'chevron' }), { money: 1, glints: 0 });
  assert.deepEqual(hitValue({ tier: 3, pad: 'chevron' }), { money: 27, glints: 0 });
  assert.deepEqual(hitValue({ tier: 3, pad: 'kiln' }), { money: 54, glints: 0 });
  assert.deepEqual(hitValue({ tier: 1, pad: 'vein' }), { money: 5, glints: 0 });
  assert.deepEqual(hitValue({ tier: 2, pad: 'vein' }), { money: 14, glints: 1 });
  assert.equal(hitValue({ tier: 0, pad: 'chevron', chain: 5 }).money, 2);
  assert.equal(hitValue({ tier: 4, pad: 'chevron', chain: 9 }).money, 243);
  assert.equal(hitValue({ tier: 0, pad: 'chevron', temper: 1 }).money, 2);
  assert.equal(hitValue({ tier: 3, pad: 'chevron', extraPads: 2 }).money, 30);
});

test('an unaffordable buy changes nothing', () => {
  const state = freshState();
  state.money = 20;
  const before = dump(state);
  const result = purchase(state, 'coin');
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'afford');
  assert.deepEqual(dump(state), before);
  assert.equal(canAfford(state, quote(state, 'coin')), false);
});

test('Add Coin spends the listed price and counts the purchase', () => {
  const state = freshState();
  state.money = 100;
  const result = purchase(state, 'coin');
  assert.equal(result.ok, true);
  assert.equal(result.queued.tier, 0);
  assert.equal(state.money, 75);
  assert.equal(state.coinsBought, 1);
  assert.equal(countNubs(state), 1);
  assert.equal(quote(state, 'coin').money, 45);
});

test('merging the nubs makes the next nub cheap again', () => {
  const state = freshState();
  state.money = 200;
  purchase(state, 'coin');
  purchase(state, 'coin');
  assert.equal(quote(state, 'coin').money, coinPrice(2));
  const merged = purchase(state, 'merge');
  assert.equal(merged.ok, true);
  assert.equal(countNubs(state), 0);
  assert.equal(quote(state, 'coin').money, 25);
});

test('Add Pad and temper spend the right wallet', () => {
  const state = freshState();
  state.money = 80;
  state.glints = 4;
  assert.equal(purchase(state, 'pad').ok, true);
  assert.equal(state.padsBought, 1);
  assert.equal(ownedPads(state), 2);
  assert.equal(state.money, 0);
  assert.equal(purchase(state, 'temper').ok, true);
  assert.equal(state.temper, 1);
  assert.equal(state.glints, 0);
  assert.equal(purchase(state, 'temper').reason, 'afford');
  assert.equal(purchase(state, 'pad', 2).reason, 'full');
});

test('merge takes the lowest pair, the closest two, and mints the next tier', () => {
  const state = freshState();
  state.money = 10;
  state.coins = [
    { id: 1, tier: 1, x: 0, y: 0 },
    { id: 2, tier: 0, x: 0, y: 0 },
    { id: 3, tier: 0, x: 50, y: 0 },
    { id: 4, tier: 0, x: 4, y: 0 },
  ];
  const pair = findMergePair(state.coins);
  assert.equal(pair.tier, 0);
  assert.deepEqual([pair.i, pair.j].sort(), [1, 3]);
  const result = purchase(state, 'merge');
  assert.equal(result.ok, true);
  assert.equal(result.spawn.tier, 1);
  assert.equal(result.spawn.x, 2);
  assert.deepEqual(
    state.coins.map((c) => c.id),
    [1, 3],
  );
  assert.equal(state.money, 0);
  assert.equal(state.mergesDone, 1);
});

test('merge refuses a lone coin, a mixed pair, the max tier, and a short glint wallet', () => {
  const lone = freshState();
  lone.money = 100;
  lone.coins = [{ id: 1, tier: 0, x: 0, y: 0 }];
  assert.equal(purchase(lone, 'merge').reason, 'pair');
  assert.equal(lone.money, 100);

  const mixed = freshState();
  mixed.money = 100;
  mixed.coins = [
    { id: 1, tier: 0, x: 0, y: 0 },
    { id: 2, tier: 1, x: 1, y: 0 },
  ];
  assert.equal(findMergePair(mixed.coins), null);

  const opals = freshState();
  opals.money = 1000;
  opals.coins = [
    { id: 1, tier: MAX_TIER, x: 0, y: 0 },
    { id: 2, tier: MAX_TIER, x: 1, y: 0 },
  ];
  assert.equal(findMergePair(opals.coins), null);

  const chips = freshState();
  chips.money = 5000;
  chips.glints = 3;
  chips.coins = [
    { id: 1, tier: 6, x: 0, y: 0 },
    { id: 2, tier: 6, x: 2, y: 0 },
  ];
  assert.equal(quote(chips, 'merge').glints, 4);
  assert.equal(purchase(chips, 'merge').reason, 'afford');
  assert.equal(chips.coins.length, 2);
  chips.glints = 4;
  const minted = purchase(chips, 'merge');
  assert.equal(minted.ok, true);
  assert.equal(minted.spawn.tier, 7);
  assert.equal(chips.glints, 0);
});

test('the pit refuses coins past the cap without charging', () => {
  const state = freshState();
  state.money = 1000;
  state.coins = Array.from({ length: COIN_CAP }, (_, i) => ({
    id: i + 1,
    tier: 0,
    x: 0,
    y: 0,
  }));
  assert.equal(purchase(state, 'coin').reason, 'full');
  assert.equal(state.money, 1000);
  assert.equal(state.coinsBought, 0);
});

test('goal earnings clamp and the next well keeps the wallet and coins', () => {
  const state = freshState();
  state.levelEarned = 490;
  state.coins = [{ id: 1, tier: 3, x: 10, y: 10 }];
  const cleared = addEarnings(state, 27, 0, 500);
  assert.equal(cleared, true);
  assert.equal(state.levelEarned, 500);
  assert.equal(state.money, 27);
  addEarnings(state, 9, 1, 500);
  assert.equal(state.levelEarned, 500);
  assert.equal(state.money, 36);
  assert.equal(state.glints, 1);
  advanceLevel(state);
  assert.equal(state.level, 1);
  assert.equal(state.levelEarned, 0);
  assert.equal(state.money, 36);
  assert.equal(state.coins.length, 1);
});

test('banked pads are the overflow past this well', () => {
  assert.equal(extraPads(0, 5), 0);
  assert.equal(extraPads(4, 5), 0);
  assert.equal(extraPads(5, 5), 1);
  assert.equal(extraPads(7, 5), 3);
});

test('clink formatting stays compact and stable', () => {
  assert.equal(formatClinks(0), '$0');
  assert.equal(formatClinks(27), '$27');
  assert.equal(formatClinks(19683), '$19.7k');
  assert.equal(formatClinks(2_000_000), '$2m');
  assert.equal(formatClinks(12500), '$12.5k');
});

function dump(state) {
  return JSON.parse(JSON.stringify(state));
}
