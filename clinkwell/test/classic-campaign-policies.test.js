import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buyGaps, CLASSIC_POLICIES, simulateRun } from '../src/simulate.js';

// The DESIGN promise for the whole Classic run, for the policies that prefer one button:
// the first buy lands 5–10s in, then something is bought at least every 30s until Crown Well clears,
// and every well still clears in 90–300 seconds. The clicker runs are in classic-campaign.test.js.
// A separate file so `node --test` runs it beside the clicker campaign.

for (const name of ['coinFirst', 'hopperFirst', 'padFirst']) {
  test(name + ' plays all eight wells with a buy at least every 30s', { timeout: 300000 }, () => {
    const run = simulateRun({ mode: 'classic', policy: CLASSIC_POLICIES[name], gap: 0.5, seconds: 60 * 40, stopLevel: 8 });
    assert.equal(run.wellTimes.length, 8, 'cleared ' + run.wellTimes.join(', '));
    run.wellTimes.forEach((time, index) => {
      assert.ok(time >= 90 && time <= 300, 'well ' + index + ' took ' + time + 's');
    });
    assert.ok(run.firstUpgrade >= 5 && run.firstUpgrade <= 10, 'first buy ' + run.firstUpgrade);
    const { gaps, tail, max } = buyGaps(run);
    gaps.forEach((wait, i) => {
      const buy = run.buys[i + 1];
      assert.ok(wait <= 30, wait.toFixed(1) + 's before the ' + buy.action + ' at ' + buy.t + 's (well ' + buy.level + ')');
    });
    assert.ok(tail <= 30, tail.toFixed(1) + 's from the last buy to the Crown Well clear');
    console.log(name + ' first buy ' + run.firstUpgrade + 's, max buy gap ' + max.toFixed(1) + 's, wells ' + run.wellTimes.join(' · '));
  });
}
