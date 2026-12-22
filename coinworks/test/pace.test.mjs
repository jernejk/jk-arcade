// Plays whole careers on the game's own rules, with expected income in place of falling coins.
// The first factory should stall for years. Melting it down should get there in a few weeks of short visits.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Mill} from '../mill.mjs';
import {Bonuses, DISTRICT, FINALE, GADGETS, STAMPS, UPGRADES, WORKSHOP, priceOf, workPrice} from '../economy.mjs';

const MINUTE = 60, HOUR = 3600, DAY = 86400;
// How long the machine takes to change floors.
const CHANGE = 1, VAULT_CHANGE = 2.2;
const favourites = ['boxing', 'belts', 'wind', 'bass', 'stars', 'blade', 'encore', 'kick', 'hammer', 'lucky', 'oil', 'haggle', 'pick', 'storm'];

class Player {
  // `hand` is how much of a perfect press rhythm they keep up. Zero never touches the press.
  constructor({hand = .6, seed = 4319} = {}) {
    this.m = new Mill({version: 2, ever: {started: true, autoBuy: false}, run: {seed, gold: 20}});
    this.hand = hand;
    this.time = this.idle = this.spare = 0;
  }
  // Whatever pays back soonest, counting the doubled bonus at each tenth level.
  buy(seconds) {
    const {m, hand} = this, gap = Math.min(1.5, m.bonus.mechanic || 1.5);
    this.spare = Math.min(200 * gap, this.spare + seconds);
    for (; this.spare >= gap; this.spare -= gap) {
      const {run} = m, now = m.income(hand);
      let best = null, top = 0;
      for (const key of UPGRADES) {
        const {index, level, milestone} = m.upgrade(key);
        for (const ahead of milestone === null ? [1] : [1, 10 - level % 10]) {
          let price = 0;
          for (let i = 0; i < ahead; i++) price += priceOf(key, level + i, m.bonus.discount);
          run.levels[index] = level + ahead;
          m.bonus = new Bonuses(run, m.ever.work);
          const value = (m.income(hand) - now) / price;
          if (value > top) { top = value; best = key; }
        }
        run.levels[index] = level;
      }
      m.bonus = new Bonuses(run, m.ever.work);
      if (!best || !m.buy(best)) { this.spare = Math.min(this.spare, 2 * gap); return; }
    }
  }
  draft() {
    const {m, hand} = this;
    while (m.run.capsules) {
      const worth = id => {
        const own = m.run.gadgets.find(g => g.id === id)?.level ?? 0;
        return id === 'polish' ? 0 : (own ? 2 + own / 10 : 1) - favourites.indexOf(id) / 40 - (hand < .1 && ['kick', 'hammer'].includes(id) ? 5 : 0);
      };
      m.pick([...m.openCapsule()].sort((a, b) => worth(b) - worth(a))[0]);
    }
  }
  play(seconds) {
    const {m} = this;
    for (let left = seconds; left > 0;) {
      const {run} = m, step = Math.min(left, Math.max(.25, Math.min(5, run.stageTime / 40))), gold = m.income(this.hand) * step;
      m.credit(gold);
      run.progress += gold;
      run.time += step;
      run.stageTime += step;
      if (m.board.vault) run.progress *= Math.exp(-step / m.bonus.drain);
      this.time += step;
      this.idle += step;
      left -= step;
      if (run.progress >= m.goal) {
        const pause = m.board.vault ? VAULT_CHANGE : CHANGE;
        m.clear();
        m.shift = null;
        m.refresh();
        this.idle = 0;
        this.time += pause;
        left -= pause;
      }
      this.draft();
      this.buy(step);
      m.events.length = 0;
    }
  }
  // Spread the ingots around, starting with the boosts that lift every coin.
  shop() {
    const {m, hand} = this, {work, best} = m.ever;
    const taste = {alloy: 1, twin: 2.2, hopper: hand * 1.2, feed: hand * 1.5, steady: hand * .7, spring: 1.1, floors: 1.6, luck: 1.1, mechanic: work.mechanic ? 1.5 : 9,
      night: 1.2, bracket: 9, choice: 2.5, shelf: 2, head: 1.2, furnace: 1.6, dividend: .25 * Math.floor(best / DISTRICT)};
    for (;;) {
      const [id] = Object.keys(WORKSHOP).filter(id => work[id] < WORKSHOP[id].max && (id !== 'head' || work.head + 2 <= best / DISTRICT))
        .sort((a, b) => taste[b] / workPrice(b, work[b]) - taste[a] / workPrice(a, work[a]));
      if (!id || !m.work(id)) return;
    }
  }
  melt() {
    const {m, hand} = this, {run, ever} = m;
    const stamps = ['Gear', 'Wing', 'Crown', 'Bloom', 'Leaf', 'Moon', 'Bolt', 'Anchor', 'Star'].map(name => STAMPS.findIndex(s => s.name === name));
    m.setStamp(stamps.find(i => STAMPS[i].stage <= ever.best && (hand > .3 || STAMPS[i].name !== 'Anchor')));
    m.melt([...run.gadgets].sort((a, b) => b.level - a.level).map(g => g.id));
    this.shop();
    this.idle = 0;
  }
}

// Three fifteen-minute visits a day, melting down once a vault has held out for a few minutes.
function career(options) {
  const player = new Player(options), {m} = player, vaults = [], visits = [5, 5, 14];
  let run = {time: 0}, runs = 0, days = 0, dry = 0;
  while (!m.ever.finished && player.time < 60 * HOUR) {
    for (const away of visits) {
      for (let i = 0; i < 30 && !m.ever.finished; i++) {
        const before = m.ever.vault;
        player.play(30);
        for (let v = before + 1; v <= m.ever.vault; v++) vaults[v] = {time: player.time, run: m.ever.melts + 1};
        if (m.canMelt && m.board.vault && player.idle >= 210) player.melt();
      }
      days += (away + .25) / 24;
      m.away(away * HOUR);
      player.idle = 0;
    }
  }
  return {m, vaults, days, hours: player.time / HOUR, runs: m.ever.melts + 1};
}

test('the first factory stalls, however long it runs', () => {
  // The first edition was over in an hour or two on auto-buy alone.
  const idle = new Player({hand: 0});
  idle.play(DAY);
  assert.ok(idle.m.ever.best >= 15 && idle.m.ever.best < 25, 'hands off for a day: stage ' + idle.m.ever.best);
  const keen = new Player({hand: .6});
  keen.play(30 * MINUTE);
  assert.ok(keen.m.ever.best >= 15, 'half an hour in: stage ' + keen.m.ever.best);
  keen.play(30 * DAY);
  assert.ok(keen.m.ever.best < 35, 'a month without a break: stage ' + keen.m.ever.best);
});

test('melting down gets there in weeks, with a new vault never far away', () => {
  for (const options of [{hand: .6, seed: 11}, {hand: .6, seed: 222}, {hand: .3, seed: 3333}, {hand: .9, seed: 44}]) {
    const {m, vaults, days, hours, runs} = career(options), label = JSON.stringify({...options, hours, days, runs});
    assert.ok(m.ever.finished && m.ever.best >= FINALE, label);
    assert.ok(hours > 7 && hours < 18, label);
    assert.ok(runs >= 18 && runs <= 60, label);
    assert.ok(days > 7 && days < 35, label);
    for (let v = 5; v < vaults.length; v++) {
      const wait = vaults[v].time - vaults[v - 1].time;
      assert.ok(wait < 2.5 * HOUR, 'vault ' + v + ' took ' + wait / HOUR + ' hours ' + label);
      assert.ok(vaults[v].run - vaults[v - 1].run <= 6, 'vault ' + v + ' took too many runs ' + label);
    }
  }
});

test('the first melt down breaks the wall that stopped the first run', () => {
  const first = new Player(), second = new Player(), wall = 4 * DISTRICT;
  const pass = (player, stage) => { while (player.m.run.stage <= stage) player.play(1); };
  // Three vaults pay for a second coin in every drop and a stronger alloy.
  pass(first, wall - 1);
  second.m.ever.ingots = first.m.ingots;
  for (const id of ['twin', 'alloy', 'alloy', 'alloy']) assert.ok(second.m.work(id), id);
  pass(first, wall);
  pass(second, wall);
  assert.ok(second.time < first.time / 2, first.time + ' then ' + second.time + ' seconds');
});
