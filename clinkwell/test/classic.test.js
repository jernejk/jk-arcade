import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshState, rosterCount } from '../src/economy.js';
import { dumpSave, parseSave, SAVE_KEY, SAVE_KEY_CLASSIC, saveKey } from '../src/save.js';
import { buy, createSession, placeLive, tickSession } from '../src/session.js';
import { greedy, mergeFirst, nubHoard, padFirst, simulateRun } from '../src/simulate.js';

test('classic coins that touch merge on their own', () => {
  const state = freshState('classic');
  placeLive(state, 0, 180, 200);
  placeLive(state, 0, 184, 200);
  const session = createSession(state);
  let melded = false;
  for (let frame = 0; frame < 120; frame++) {
    for (const event of tickSession(session, 1 / 60)) {
      if (event.type === 'melded') melded = true;
    }
  }
  assert.equal(melded, true);
  assert.ok(state.mergesDone >= 1);
  assert.ok(state.coins.some((coin) => coin.tier >= 1));
  assert.equal(state.coins.length + state.queue.length <= 2, true);
});

test('classic never holds more than 50 coins, and a buy at the cap merges instead', () => {
  const state = freshState('classic');
  state.money = 50000;
  for (let i = 0; i < 55; i++) {
    placeLive(state, i % 3, 30 + (i % 10) * 30, 60 + Math.floor(i / 10) * 70);
  }
  const session = createSession(state);
  const before = state.mergesDone;
  buy(session, 'coin');
  for (let frame = 0; frame < 8 * 60; frame++) tickSession(session, 1 / 60);
  assert.ok(rosterCount(state) <= 50, 'roster ' + rosterCount(state));
  assert.ok(state.mergesDone > before);
});

test('classic upgrades start within 10 seconds and keep coming, and wells stay inside 30–300 seconds', { timeout: 120000 }, () => {
  const policies = [
    ['greedy', greedy, 0.5],
    ['merge-first', mergeFirst, 0.5],
    ['pad-first', padFirst, 0.5],
    ['greedy-2s', greedy, 2],
    ['nub-hoard', nubHoard, 0.5],
  ];
  for (const [name, policy, gap] of policies) {
    const run = simulateRun({ seconds: 60 * 20, stopLevel: 8, policy, gap, mode: 'classic' });
    assert.ok(run.firstUpgrade >= 5 && run.firstUpgrade <= 10, name + ' first ' + run.firstUpgrade);
    assert.ok(run.upgrades >= 4 && run.upgrades <= 12, name + ' upgrades ' + run.upgrades);
    assert.ok(run.peakCoins <= 50, name + ' peak ' + run.peakCoins);
    const early = run.upgradeTimes.filter((time) => time <= 90);
    for (let i = 1; i < Math.min(5, early.length); i++) {
      const gapSeconds = early[i] - early[i - 1];
      assert.ok(gapSeconds >= 6 && gapSeconds <= 36, name + ' gap ' + gapSeconds);
    }
    assert.equal(run.times.length, 8, name + ' ' + run.times.join(', '));
    run.times.forEach((time, index) => {
      assert.ok(time >= 30 && time <= 300, name + ' well ' + index + ' took ' + time + 's');
    });
  }
});

test('old saves stay on Continuous, and Classic has its own key', () => {
  const legacy = dumpSave(freshState());
  const parsed = JSON.parse(legacy);
  delete parsed.mode;
  const restored = parseSave(JSON.stringify(parsed));
  assert.equal(restored.mode, 'continuous');
  assert.equal(SAVE_KEY, 'clinkwell-save');
  assert.equal(saveKey('continuous'), SAVE_KEY);
  assert.equal(saveKey('classic'), SAVE_KEY_CLASSIC);
  assert.notEqual(saveKey('classic'), saveKey('continuous'));

  const classic = freshState('classic');
  classic.money = 42;
  const round = parseSave(dumpSave(classic));
  assert.equal(round.mode, 'classic');
  assert.equal(round.money, 42);
});
