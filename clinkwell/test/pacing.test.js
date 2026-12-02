import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshState, goalFor, GOALS } from '../src/economy.js';
import { createSession, enqueue, tickSession } from '../src/session.js';
import { greedy, mergeFirst, nubHoard, padFirst, simulateRun } from '../src/simulate.js';

test('goals rise, the opening bar moves, and several play styles clear every well', { timeout: 300000 }, () => {
  // SPEC §2.2 and §3.2: Tin Cup is 1,300; the rest were tuned until all five players clear every well in 75–300s.
  assert.deepEqual(GOALS, [1300, 55000, 260000, 1400000, 2600000, 7000000, 10000000, 21000000]);
  for (let i = 1; i < GOALS.length; i++) {
    assert.ok(GOALS[i] > GOALS[i - 1], 'goal ' + i + ' is ' + GOALS[i]);
  }
  assert.equal(goalFor(8), Math.round(GOALS[GOALS.length - 1] * 2.2));

  const state = freshState();
  enqueue(state, 0);
  enqueue(state, 0);
  const session = createSession(state);
  for (let frame = 0; frame < 600; frame++) tickSession(session, 1 / 60);
  const opening = state.levelEarned / goalFor(0);
  assert.ok(state.levelEarned >= 25, 'earned ' + state.levelEarned);
  assert.ok(opening >= 0.03 && opening <= 0.2, 'opening fraction ' + opening);

  const policies = [
    ['greedy', greedy, 0.5],
    ['merge-first', mergeFirst, 0.5],
    ['pad-first', padFirst, 0.5],
    ['greedy-2s', greedy, 2],
    ['nub-hoard', nubHoard, 0.5],
  ];
  for (const [name, policy, gap] of policies) {
    const run = simulateRun({ seconds: 60 * 45, stopLevel: 8, policy, gap });
    assert.equal(run.times.length, 8, name + ' cleared ' + run.times.join(', '));
    run.times.forEach((time, index) => {
      assert.ok(time >= 75 && time <= 300, name + ' well ' + index + ' took ' + time + 's');
    });
    assert.ok(run.maxTier >= 4, name + ' tier ' + run.maxTier);
  }
});
