import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSIC_CAP } from '../src/classic.js';
import { buyGaps, CLASSIC_POLICIES, simulateRun } from '../src/simulate.js';

// SPEC §7 acceptance test 11 (and 4–6, 8 over a whole run): the cheapest-first clicker plays all eight wells.
// Also the DESIGN promise for the whole run: first buy 5–10s in, then a buy at least every 30s through Crown Well.
// coinFirst, hopperFirst and padFirst get the same campaign checks in classic-campaign-policies.test.js.

for (const gap of [0.5, 2]) {
  test('#11 clicker@' + gap + 's clears every Classic well in 90–300 seconds, never 30s without a buy', { timeout: 300000 }, () => {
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
    assert.ok(run.firstUpgrade >= 5 && run.firstUpgrade <= 10, 'first buy ' + run.firstUpgrade);
    const { gaps, tail, max } = buyGaps(run);
    gaps.forEach((wait, i) => {
      const buy = run.buys[i + 1];
      assert.ok(wait <= 30, wait.toFixed(1) + 's before the ' + buy.action + ' at ' + buy.t + 's (well ' + buy.level + ')');
    });
    assert.ok(tail <= 30, tail.toFixed(1) + 's from the last buy to the Crown Well clear');
    console.log('clicker@' + gap + ' first buy ' + run.firstUpgrade + 's, max buy gap ' + max.toFixed(1) + 's, wells ' + run.wellTimes.join(' · '));
  });
}
