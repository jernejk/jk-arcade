import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  baseTier,
  CLASSIC_CAP,
  CLASSIC_GOALS,
  classicCoinPrice,
  classicGoal,
  classicHit,
  classicHopperPrice,
  classicPadPrice,
  dripEvery,
  LID_REOPEN,
  nubValue,
  PAD_BONUS,
  RIPE_AGE,
} from '../src/classic.js';
import { tapClassic } from '../src/classic-session.js';
import { formatClinks, freshState, goalFor, purchase, quote } from '../src/economy.js';
import { CLASSIC_LEVELS, LEVELS, layoutFor, slotCount } from '../src/levels.js';
import { buy, createSession, placeLive, tickSession } from '../src/session.js';

/** A Classic board with `n` coins of `tier`, spread over the pit, all of the given age. */
function board(n, { tier = 0, age = 0, level = 0, money = 0 } = {}) {
  const state = freshState('classic');
  state.level = level;
  state.money = money;
  for (let i = 0; i < n; i++) {
    const coin = placeLive(state, tier, 40 + (i % 10) * 30, 60 + Math.floor(i / 10) * 60);
    coin.age = age;
  }
  return state;
}

test('Classic prices follow the spec curves', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(classicCoinPrice), [30, 44, 63, 91, 133, 192, 279, 404, 586, 850]);
  assert.deepEqual([0, 1, 2, 3, 4].map(classicHopperPrice), [100, 240, 576, 1382, 3318]);
  assert.equal(classicHopperPrice(9), null);
  assert.equal(dripEvery(0), 6);
  assert.ok(Math.abs(dripEvery(1) - 4.92) < 1e-9);
  assert.ok(Math.abs(dripEvery(9) - 1) < 0.01, 'h9 drip ' + dripEvery(9));
  assert.equal(dripEvery(12), 1);
  for (let h = 1; h <= 9; h++) assert.ok(dripEvery(h) < dripEvery(h - 1));
  assert.deepEqual([0, 1, 2].map((n) => classicPadPrice(0, n)), [300, 1800, 4500]);
  assert.equal(classicPadPrice(1, 0), Math.round(CLASSIC_GOALS[1] * 0.02));
  assert.equal(classicPadPrice(0, 5), null);
});

test('Classic late prices step gently so a buy stays within half a minute of income', () => {
  // Coins: ×1.45 through the 20th, then ×1.12.
  assert.equal(classicCoinPrice(20), Math.round(30 * 1.45 ** 20));
  assert.equal(classicCoinPrice(21), Math.round(30 * 1.45 ** 20 * 1.12));
  assert.equal(classicCoinPrice(40), Math.round(30 * 1.45 ** 20 * 1.12 ** 20));
  for (let k = 1; k <= 80; k++) assert.ok(classicCoinPrice(k) > classicCoinPrice(k - 1), 'coin ' + k);
  // Hopper: ×2.4 through level 5, then ×2.
  assert.deepEqual([5, 6, 7, 8].map(classicHopperPrice), [7963, 15925, 31850, 63701]);
  // Pads: 2/12/30% of the goal through Verdigris Rail, 2/6/10/14/18% from Fan Mill on.
  assert.deepEqual([0, 1].map((n) => classicPadPrice(3, n)), [60000, 360000]);
  assert.deepEqual([0, 1, 2, 3, 4].map((n) => classicPadPrice(7, n)), [4e6, 12e6, 20e6, 28e6, 36e6]);
  assert.equal(classicPadPrice(4, 1), Math.round(CLASSIC_GOALS[4] * 0.06));
  assert.equal(classicPadPrice(7, 5), null);
});

test('Classic hits pay 3^tier, times the pad kind, times 1.3 for every pad bought in this well', () => {
  assert.equal(PAD_BONUS, 0.3);
  assert.equal(classicHit(0, 'chevron', 0), 1);
  assert.equal(classicHit(2, 'chevron', 0), 9);
  assert.equal(classicHit(3, 'kiln', 0), 54);
  assert.equal(classicHit(4, 'vein', 0), Math.round(81 * 1.5));
  assert.equal(classicHit(4, 'chevron', 2), Math.round(81 * 1.69));
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(baseTier), [0, 1, 2, 3, 4, 5, 5, 5]);
});

test('Classic goals rise, keep growing after Crown Well, and format with a b suffix', () => {
  assert.equal(CLASSIC_GOALS.length, 8);
  for (let i = 1; i < CLASSIC_GOALS.length; i++) assert.ok(CLASSIC_GOALS[i] > CLASSIC_GOALS[i - 1]);
  assert.equal(goalFor(0, 'classic'), 15000);
  assert.equal(classicGoal(8), Math.round(CLASSIC_GOALS[7] * 3));
  assert.equal(classicGoal(9), Math.round(CLASSIC_GOALS[7] * 9));
  assert.equal(formatClinks(1_500_000_000), '$1.5b');
  assert.equal(formatClinks(999_000_000), '$999m');
});

test('Add Coin drops a base-tier coin on the board, the price climbs by coins bought, and merges never lower it', () => {
  const state = board(0, { level: 2, money: 1000 });
  const session = createSession(state);
  const result = buy(session, 'coin');
  assert.equal(result.ok, true);
  assert.equal(state.coins.length, 1);
  assert.equal(state.coins[0].tier, 2);
  assert.equal(state.queue.length, 0);
  assert.equal(state.money, 970);
  assert.equal(quote(state, 'coin').money, 44);
  state.mergesDone += 5;
  assert.equal(quote(state, 'coin').money, 44);
});

test('Hopper buys speed up the drip and stop at MAX', () => {
  const state = board(0, { money: 1e9 });
  const session = createSession(state);
  for (let h = 0; h < 9; h++) assert.equal(buy(session, 'hopper').ok, true);
  assert.equal(state.hopper, 9);
  assert.equal(quote(state, 'hopper'), null);
  assert.equal(buy(session, 'hopper').reason, 'max');
});

test('Classic pads are per well: Add Pad opens this well, and the next well starts with none', async () => {
  const { advanceSession } = await import('../src/session.js');
  const state = board(4, { money: 1e9 });
  const session = createSession(state);
  const slots = slotCount(layoutFor(0, 'classic'));
  for (let i = 1; i < slots; i++) assert.equal(buy(session, 'pad').ok, true);
  assert.equal(quote(state, 'pad', slots), null);
  assert.equal(buy(session, 'pad').reason, 'full');
  const money = state.money;
  const coins = state.coins.length;
  advanceSession(session);
  assert.equal(state.level, 1);
  assert.equal(state.padsBought, 0);
  assert.equal(state.levelEarned, 0);
  assert.equal(state.money, money);
  assert.equal(state.coins.length, coins);
  assert.equal(quote(state, 'pad', slotCount(layoutFor(1, 'classic'))).money, classicPadPrice(1, 0));
});

test('Classic uses the economy dispatch, and Continuous prices are untouched by it', () => {
  const classic = board(0, { money: 30 });
  assert.equal(purchase(classic, 'coin').ok, true);
  assert.equal(classic.money, 0);
  const continuous = freshState();
  assert.equal(quote(continuous, 'coin').money, 120);
});

test('the clock never merges a coin younger than 10 seconds', () => {
  const state = board(20, { age: 0 });
  const session = createSession(state);
  session.hold = false;
  const merges = [];
  for (let frame = 0; frame < 20 * 60; frame++) {
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type === 'telegraph') {
        for (const id of [event.a, event.b]) {
          const coin = state.coins.find((entry) => entry.id === id);
          assert.ok(coin.age >= RIPE_AGE, 'coin ' + id + ' age ' + coin.age);
        }
      }
      if (event.type === 'melded') merges.push((frame + 1) / 60);
    }
  }
  assert.ok(merges.length > 0, 'no merge in 20s');
  assert.ok(merges[0] >= RIPE_AGE, 'first merge at ' + merges[0]);
});

test('a merged coin starts unripe again, so merges cannot cascade', () => {
  const state = board(16, { age: 30 });
  const session = createSession(state);
  const born = new Map();
  for (let frame = 0; frame < 30 * 60; frame++) {
    const now = (frame + 1) / 60;
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type === 'melded') born.set(event.id, now);
      if (event.type === 'telegraph') {
        for (const id of [event.a, event.b]) {
          if (born.has(id)) assert.ok(now - born.get(id) >= RIPE_AGE - 0.02, 'merged coin ' + id + ' re-merged early');
        }
      }
    }
  }
  assert.ok(born.size > 0);
});

test('lid: the drip stops at 50, a buy at 50 merges first, merges run every 1.5s, and the lid opens at 40', () => {
  const state = board(CLASSIC_CAP - 1, { age: 60, money: 1e9 });
  state.hopper = 9;
  const session = createSession(state);
  let shutAt = null;
  let openAt = null;
  let openCount = null;
  let dripsWhileShut = 0;
  let boughtAtCap = false;
  const lidMerges = [];
  for (let frame = 0; frame < 60 * 60 && openAt == null; frame++) {
    const now = (frame + 1) / 60;
    if (session.lid && !boughtAtCap && state.coins.length === CLASSIC_CAP) {
      const before = state.mergesDone;
      const result = buy(session, 'coin');
      assert.equal(result.ok, true);
      assert.equal(state.coins.length, CLASSIC_CAP, 'a buy at the cap keeps the count at 50');
      assert.equal(state.mergesDone, before + 1, 'a buy at the cap merges first');
      boughtAtCap = true;
    }
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type === 'lid' && event.shut) shutAt = now;
      if (event.type === 'lid' && !event.shut) {
        openAt = now;
        openCount = event.count;
      }
      if (event.type === 'drip' && session.lid && shutAt != null) dripsWhileShut += 1;
      if (event.type === 'melded' && !event.forced && shutAt != null && openAt == null) lidMerges.push(now);
    }
    assert.ok(state.coins.length <= CLASSIC_CAP, 'count ' + state.coins.length);
  }
  assert.ok(shutAt != null, 'lid never shut');
  assert.equal(boughtAtCap, true);
  assert.equal(dripsWhileShut, 0);
  assert.ok(openAt != null, 'lid never opened');
  assert.equal(openCount, LID_REOPEN);
  assert.ok(lidMerges.length >= 8, 'lid merges ' + lidMerges.length);
  for (let i = 1; i < lidMerges.length; i++) {
    const gap = lidMerges[i] - lidMerges[i - 1];
    assert.ok(gap >= 1.4 && gap <= 1.6, 'lid merge gap ' + gap.toFixed(3));
  }
});

test('Add Coin at 50 with no pair below Opal is refused and reads full', () => {
  const state = board(0, { money: 1e9 });
  for (let i = 0; i < CLASSIC_CAP; i++) placeLive(state, 9, 30 + (i % 10) * 30, 60 + Math.floor(i / 10) * 60);
  const session = createSession(state);
  assert.equal(quote(state, 'coin'), null);
  assert.equal(buy(session, 'coin').reason, 'full');
  assert.equal(state.coins.length, CLASSIC_CAP);
  assert.equal(state.money, 1e9);
});

test('taps nudge nearby coins up, pay nothing, and only five a second count', () => {
  const state = board(10, { age: 0 });
  const session = createSession(state);
  const target = state.coins[0];
  const results = [];
  for (let i = 0; i < 10; i++) results.push(tapClassic(session, target.x, target.y));
  assert.equal(results.filter((r) => r.ok).length, 5);
  assert.ok(results[0].moved >= 1);
  assert.ok(target.vy <= -420);
  assert.equal(state.money, 0);
  for (let frame = 0; frame < 61; frame++) tickSession(session, 1 / 60);
  assert.equal(tapClassic(session, target.x, target.y).ok, true);
});

test('Classic coins never leave: a coin that falls out is lifted back to the launcher', () => {
  const state = board(3, { age: 0 });
  const session = createSession(state);
  state.coins[0].y = 9999;
  const ids = state.coins.map((coin) => coin.id).sort();
  let lifted = 0;
  for (let frame = 0; frame < 120; frame++) {
    for (const event of tickSession(session, 1 / 60)) if (event.type === 'lift') lifted += 1;
  }
  assert.ok(lifted >= 1);
  assert.deepEqual(state.coins.map((coin) => coin.id).sort(), ids);
  assert.equal(state.queue.length, 0);
});

test('only Split V, Fan Mill and Gem Vault change shape in Classic', () => {
  const changed = CLASSIC_LEVELS.filter((level, i) => level !== LEVELS[i]).map((level) => level.id);
  assert.deepEqual(changed, ['split-v', 'fan-mill', 'gem-vault']);
  CLASSIC_LEVELS.forEach((level, i) => {
    assert.equal(slotCount(level), slotCount(LEVELS[i]), level.id + ' keeps its slot count');
    assert.equal(layoutFor(i, 'classic'), level);
    assert.equal(layoutFor(i), LEVELS[i]);
  });
  const floor = CLASSIC_LEVELS[1].segs.find((s) => s.slot === 0);
  assert.ok(floor.bx - floor.ax >= 150, 'Classic Split V floor ' + (floor.bx - floor.ax));
});

test('a merge conserves nub value and the board loses exactly one coin', () => {
  const state = board(12, { age: 30 });
  const session = createSession(state);
  let value = nubValue(state.coins);
  let merged = 0;
  for (let frame = 0; frame < 30 * 60; frame++) {
    const before = state.coins.length;
    const events = tickSession(session, 1 / 60);
    const merges = events.filter((event) => event.type === 'melded');
    const drips = events.filter((event) => event.type === 'drip');
    merged += merges.length;
    assert.equal(state.coins.length, before - merges.length + drips.length);
    for (const event of merges) assert.equal(event.tier, event.from[0].tier + 1);
    value += drips.reduce((sum, event) => sum + 2 ** event.tier, 0);
    assert.equal(nubValue(state.coins), value);
  }
  assert.ok(merged >= 1);
});
