/**
 * Prints the pacing numbers SPEC §7 asks for. Not part of the game or the test run.
 *   node tools/measure.mjs classic <policy> <gap> [seconds] [log]
 *   node tools/measure.mjs first5
 *   node tools/measure.mjs gaps [all|clicker@0.5|clicker@2|coinFirst@0.5|hopperFirst@0.5|padFirst@0.5] [log]
 *   node tools/measure.mjs continuous <policy> <gap>
 *   node tools/measure.mjs prices
 */

import { formatClinks, goalFor, GOALS, freshState, quote } from '../src/economy.js';
import { CLASSIC_GOALS } from '../src/classic.js';
import { enqueue } from '../src/session.js';
import { CLASSIC_POLICIES, POLICIES, simulateRun } from '../src/simulate.js';

const [kind = 'classic', policyName = 'clicker', gapText = '0.5', secondsText, flag] = process.argv.slice(2);
const gap = Number(gapText);

function round(n, d = 2) {
  return Math.round(n * 10 ** d) / 10 ** d;
}

if (kind === 'classic') {
  const seconds = Number(secondsText || 2400);
  const t0 = Date.now();
  const run = simulateRun({ mode: 'classic', policy: CLASSIC_POLICIES[policyName], gap, seconds, stopLevel: 8 });
  const ms = Date.now() - t0;
  const buys = run.buys;
  const gaps = [];
  for (let i = 1; i < buys.length; i++) if (buys[i].t <= 180) gaps.push(round(buys[i].t - buys[i - 1].t));
  const long = [];
  for (let i = 1; i < buys.length; i++) {
    if (buys[i].t - buys[i - 1].t > 30) long.push([buys[i - 1].t, buys[i].t, buys[i].action, buys[i].level]);
  }
  const late = run.mergeLog.filter((m) => m.t >= 60 && m.t <= Math.min(300, seconds));
  const iv = [];
  for (let i = 1; i < late.length; i++) iv.push(late[i].t - late[i - 1].t);
  console.log(
    JSON.stringify({
      policy: policyName,
      gap,
      ms,
      firstUpgrade: run.firstUpgrade,
      upgradesBy120: run.upgradesBy120,
      gaps,
      long,
      coinsAt: run.coinsAt,
      peakCoins: run.peakCoins,
      peakAt: run.peakAt,
      maxCoins: run.maxCoins,
      firstMerge: run.mergeTimes[0],
      firstMergeBefore20: run.mergeTimes.filter((t) => t < 20).length,
      meanMergeAfter60: iv.length ? round(iv.reduce((a, b) => a + b, 0) / iv.length) : null,
      maxMergeAfter60: iv.length ? round(Math.max(...iv)) : null,
      wellTimes: run.wellTimes,
      level: run.level,
      maxPayGap: round(run.maxPayGap, 3),
      wellPayGaps: run.wellPayGaps.map((g) => round(g)),
      deleted: run.deletedIds.length,
      valueErrors: run.valueErrors.length,
      countErrors: run.countErrors.length,
      hopper: run.state.hopper,
      coinsBought: run.state.coinsBought,
      lids: run.lidLog.length,
      roster: run.state.coins.map((c) => c.tier).sort((a, b) => a - b).join(''),
    }),
  );
  if (flag === 'log') for (const b of buys.filter((entry) => entry.t <= 180)) console.log(b.t, b.action, b.price);
  console.log('CLASSIC_GOALS', CLASSIC_GOALS.join(' · '));
} else if (kind === 'first5') {
  // Every Classic policy for the first five minutes, one line each.
  const runs = [
    ['clicker', 0.5],
    ['clicker', 2],
    ['coinFirst', 0.5],
    ['hopperFirst', 0.5],
    ['padFirst', 0.5],
  ];
  for (const [name, every] of runs) {
    const run = simulateRun({ mode: 'classic', policy: CLASSIC_POLICIES[name], gap: every, seconds: 300, stopLevel: 8 });
    const times = run.upgradeTimes.filter((t) => t <= 180);
    const gaps = times.slice(1).map((t, i) => round(t - times[i]));
    const tail = round(180 - times[times.length - 1]);
    const late = run.mergeLog.filter((m) => m.t >= 60 && m.t <= 300);
    const iv = late.slice(1).map((m, i) => m.t - late[i].t);
    console.log(
      JSON.stringify({
        policy: name + '@' + every,
        first: run.firstUpgrade,
        by120: run.upgradesBy120,
        maxGap: Math.max(...gaps, tail),
        minGap: Math.min(...gaps),
        coinsAt: run.coinsAt,
        peak: [run.peakCoins, run.peakAt],
        firstMerge: run.mergeTimes[0],
        meanMerge: round(iv.reduce((a, b) => a + b, 0) / iv.length),
        maxMerge: round(Math.max(...iv)),
        wells: run.wellTimes,
        maxPayGap: round(run.maxPayGap, 3),
      }),
    );
  }
} else if (kind === 'gaps') {
  // Every Classic policy through the whole campaign: first buy, longest gap between buys, well times.
  //   node tools/measure.mjs gaps [clicker@0.5|all] [log]
  const runs = [
    ['clicker', 0.5],
    ['clicker', 2],
    ['coinFirst', 0.5],
    ['hopperFirst', 0.5],
    ['padFirst', 0.5],
  ];
  const only = policyName === 'clicker' ? 'all' : policyName;
  if (only === 'all') {
    // One child process per policy so the five runs share the cores.
    const { execFile } = await import('node:child_process');
    const script = new URL(import.meta.url).pathname;
    const outs = await Promise.all(
      runs.map(
        ([name, every]) =>
          new Promise((done, fail) =>
            execFile(process.execPath, [script, 'gaps', name + '@' + every], (err, out) => (err ? fail(err) : done(out))),
          ),
      ),
    );
    for (const out of outs) process.stdout.write(out);
  }
  for (const [name, every] of only === 'all' ? [] : runs) {
    if (only !== name + '@' + every) continue;
    const run = simulateRun({ mode: 'classic', policy: CLASSIC_POLICIES[name], gap: every, seconds: 60 * 40, stopLevel: 8 });
    const buys = run.buys;
    let maxGap = 0;
    let at = null;
    const long = [];
    for (let i = 1; i < buys.length; i++) {
      const g = buys[i].t - buys[i - 1].t;
      if (g > maxGap) {
        maxGap = g;
        at = buys[i];
      }
      if (g > 30) long.push([buys[i - 1].t, buys[i].t, buys[i].action, buys[i].level]);
    }
    const end = run.wellTimes.reduce((a, b) => a + b, 0);
    console.log(
      JSON.stringify({
        policy: name + '@' + every,
        first: run.firstUpgrade,
        maxGap: round(maxGap),
        at,
        tail: round(end - buys[buys.length - 1].t, 1),
        long,
        wells: run.wellTimes,
        buys: buys.length,
        coinsBought: run.state.coinsBought,
        coinsBy300: buys.filter((b) => b.t <= 300 && b.action === 'coin').length,
        hopper: run.state.hopper,
      }),
    );
    if (gapText === 'log') for (const b of buys) console.log(b.t, b.level, b.action, b.price);
  }
} else if (kind === 'continuous') {
  const run = simulateRun({ policy: POLICIES[policyName], gap, seconds: 60 * 45, stopLevel: 8 });
  console.log(JSON.stringify({ policy: policyName, gap, times: run.times, maxTier: run.maxTier }));
} else if (kind === 'prices') {
  const state = freshState();
  enqueue(state, 0);
  enqueue(state, 0);
  const goal = goalFor(0);
  for (const action of ['pad', 'coin', 'merge']) {
    const offer = quote(state, action, 4);
    console.log(action, offer ? offer.money : null, offer ? round((offer.money / goal) * 100, 1) + '%' : '');
  }
  console.log('GOALS', GOALS.map(formatClinks).join(' · '));
}
