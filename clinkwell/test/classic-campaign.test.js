import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSIC_CAP } from '../src/classic.js';
import { CLASSIC_POLICIES, simulateRun } from '../src/simulate.js';

// SPEC §7 acceptance test 11 (and 4–6, 8 over a whole run): the cheapest-first clicker plays all eight wells.

for (const gap of [0.5, 2]) {
  test('#11 clicker@' + gap + 's clears every Classic well in 90–300 seconds', { timeout: 300000 }, () => {
    const run = simulateRun({ mode: 'classic', policy: CLASSIC_POLICIES.clicker, gap, seconds: 60 * 40, stopLevel: 8 });
    assert.equal(run.wellTimes.length, 8, 'cleared ' + run.wellTimes.join(', '));
    run.wellTimes.forEach((time, index) => {
      assert.ok(time >= 90 && time <= 300, 'well ' + index + ' took ' + time + 's');
    });
    assert.ok(run.maxCoins <= CLASSIC_CAP, 'max ' + run.maxCoins);
    assert.deepEqual(run.deletedIds, []);
    assert.deepEqual(run.countErrors, []);
    assert.deepEqual(run.valueErrors, []);
    assert.deepEqual(run.ripeErrors, []);
    run.wellPayGaps.forEach((silence, index) => {
      assert.ok(silence <= 1, 'well ' + index + ' went ' + silence.toFixed(2) + 's without a pay');
    });
  });
}
