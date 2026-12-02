import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulateRun } from '../src/simulate.js';

test('an engaged player clears each well in about two to four minutes and reaches a ring', { timeout: 30000 }, () => {
  const run = simulateRun({ seconds: 60 * 25, stopLevel: 8 });
  assert.equal(run.times.length, 8, 'wells cleared: ' + run.times.join(', '));
  run.times.forEach((time, index) => {
    assert.ok(time >= 110 && time <= 220, 'well ' + index + ' took ' + time + 's');
  });
  assert.ok(run.maxTier >= 5, 'highest tier ' + run.maxTier);
});
