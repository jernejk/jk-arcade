import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSIC_CAP } from '../src/classic.js';
import { CLASSIC_POLICIES, simulateRun } from '../src/simulate.js';

// SPEC §7 acceptance tests 1–8 and 13, over the first five minutes of a fresh Classic save, zero taps.

const POLICIES = [
  ['clicker@0.5', CLASSIC_POLICIES.clicker, 0.5],
  ['clicker@2', CLASSIC_POLICIES.clicker, 2],
  ['coinFirst', CLASSIC_POLICIES.coinFirst, 0.5],
  ['hopperFirst', CLASSIC_POLICIES.hopperFirst, 0.5],
  ['padFirst', CLASSIC_POLICIES.padFirst, 0.5],
];

const runs = new Map();
function runFor(name, policy, gap) {
  if (!runs.has(name)) runs.set(name, simulateRun({ mode: 'classic', policy, gap, seconds: 300, stopLevel: 8 }));
  return runs.get(name);
}

function forEachRun(fn) {
  for (const [name, policy, gap] of POLICIES) fn(name, runFor(name, policy, gap));
}

test('#1 the first upgrade lands 5–10 seconds in, for every policy', { timeout: 300000 }, () => {
  forEachRun((name, run) => {
    assert.ok(run.firstUpgrade >= 5 && run.firstUpgrade <= 10, name + ' first ' + run.firstUpgrade);
  });
});

test('#2 upgrades keep coming: no gap over 30s in the first 3 minutes, 8–20 by 2:00', { timeout: 300000 }, () => {
  forEachRun((name, run) => {
    const early = run.upgradeTimes.filter((time) => time <= 180);
    const gaps = early.slice(1).map((time, i) => time - early[i]);
    gaps.push(180 - early[early.length - 1]);
    for (const gap of gaps) assert.ok(gap <= 30, name + ' gap ' + gap.toFixed(1));
    if (name === 'clicker@0.5') {
      for (const gap of gaps.slice(0, -1)) assert.ok(gap >= 4, name + ' gap ' + gap.toFixed(1) + ' under 4s');
    }
    assert.ok(run.upgradesBy120 >= 8 && run.upgradesBy120 <= 20, name + ' upgrades by 2:00 ' + run.upgradesBy120);
  });
});

test('#3 the board fills: coin counts at 0:30, 1:00, 2:00, 3:00 and a 40–50 peak by 5:00', { timeout: 300000 }, () => {
  forEachRun((name, run) => {
    const at = run.coinsAt;
    assert.ok(at[30] >= 8 && at[30] <= 14, name + ' 0:30 ' + at[30]);
    assert.ok(at[60] >= 14 && at[60] <= 24, name + ' 1:00 ' + at[60]);
    assert.ok(at[120] >= 15, name + ' 2:00 ' + at[120]);
    assert.ok(at[180] >= 32 && at[180] <= 50, name + ' 3:00 ' + at[180]);
    assert.ok(run.peakCoins >= 40 && run.peakCoins <= 50, name + ' peak ' + run.peakCoins);
    assert.ok(run.peakAt <= 300, name + ' peak at ' + run.peakAt);
  });
});

test('#4 #5 #6 the cap holds every frame, no coin is ever deleted, and merges never lose value', { timeout: 300000 }, () => {
  forEachRun((name, run) => {
    assert.ok(run.maxCoins <= CLASSIC_CAP, name + ' max ' + run.maxCoins);
    assert.deepEqual(run.deletedIds, [], name + ' deleted');
    assert.deepEqual(run.countErrors, [], name + ' count');
    assert.deepEqual(run.valueErrors, [], name + ' value');
    assert.ok(run.mergeLog.length > 20, name + ' merges ' + run.mergeLog.length);
  });
});

test('#7 consolidation is slow: none before 0:20, the first before 1:00, then every 3–6s on average and never 10s apart', { timeout: 300000 }, () => {
  forEachRun((name, run) => {
    const times = run.mergeTimes;
    assert.ok(times[0] >= 20 && times[0] < 60, name + ' first merge ' + times[0]);
    const late = times.filter((time) => time >= 60);
    const gaps = late.slice(1).map((time, i) => time - late[i]);
    const mean = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
    assert.ok(mean >= 3 && mean <= 6, name + ' mean ' + mean.toFixed(2));
    assert.ok(Math.max(...gaps) <= 10, name + ' longest ' + Math.max(...gaps).toFixed(2));
    const open = run.mergeLog.filter((entry) => !entry.forced);
    for (let i = 1; i < open.length; i++) {
      if (open[i].lid || open[i - 1].lid) continue;
      assert.ok(open[i].t - open[i - 1].t >= 1, name + ' merges ' + (open[i].t - open[i - 1].t).toFixed(2) + 's apart with the lid open');
    }
  });
});

test('#8 something pays at least once a second for five minutes', { timeout: 300000 }, () => {
  forEachRun((name, run) => {
    assert.ok(run.maxPayGap <= 1, name + ' longest silence ' + run.maxPayGap.toFixed(2));
  });
});

test('#13 the clock only ever merges ripe coins', { timeout: 300000 }, () => {
  forEachRun((name, run) => {
    assert.deepEqual(run.ripeErrors, [], name);
  });
});
