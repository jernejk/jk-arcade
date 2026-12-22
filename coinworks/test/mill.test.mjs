import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FOLD, LAYOUTS, Mill, R, STEP, UNFOLD, VAULT_FOLD} from '../mill.mjs';
import {
  DIVIDEND, DRAIN, GADGETS, HOPPER, LOAD_TIME, NIGHTS, SHOWER_PERFECTS, STAMPS, STAR, TOP_LEVEL, UPGRADES, WINDOW, WORKSHOP,
  compact, goalFor, ingotsFor, priceOf, workPrice,
} from '../economy.mjs';

const load = (run = {}, ever = {}) => new Mill({version: 2, ever: {started: true, best: 100, vault: 20, ...ever}, run: {seed: 91, ...run}});
const near = (a, b, within = 1e-9) => assert.ok(Math.abs(a - b) <= within * Math.max(1, Math.abs(b)), a + ' is not close to ' + b);
const seen = (m, type) => m.events.filter(e => e.type === type);
const copy = x => JSON.parse(JSON.stringify(x));
// Lay a coin on a floor or in the air, moving as told.
const place = (m, base, x, y, motion = {}) => Object.assign(m.mint({base, x, y}), {vx: 0, vy: 0, slide: false, ...motion});
const stampId = name => STAMPS.findIndex(s => s.name === name);

// ---- The press -------------------------------------------------------------
test('the loaded machine waits for the first press, and only the grinder pays', () => {
  const m = new Mill(), before = m.snapshot(0);
  m.advance(20);
  assert.deepEqual(m.coins, before.coins);
  assert.equal(m.run.gold, 0);
  for (const id of [...UPGRADES, 'constructor', 'missing']) assert.equal(m.buy(id), false);
  m.tap();
  assert.equal(m.run.gold, 0);
  m.advance(.7);
  assert.ok(m.run.gold > 0);
  m.advance(12);
  assert.equal(m.coins.length, 0);
  // Nine ordinary coins, a lucky one worth five and the tap.
  near(m.run.gold, 15 * m.bonus.worth);
  const gold = m.run.gold;
  m.advance(30);
  assert.equal(m.run.gold, gold);
});

test('patience beats mashing', () => {
  const minute = play => {
    const m = load({hopper: HOPPER});
    for (let i = 0; i < 1200; i++) { play(m, i); m.advance(.05); }
    m.advance(12);
    return m.run.earned;
  };
  const mash = minute((m, i) => { if (i % 2) m.tap(); });
  const hold = minute(m => {
    if (m.loading?.n >= m.bonus.capacity) m.release();
    else if (!m.loading && m.run.hopper >= m.bonus.capacity - 1e-6) m.press();
  });
  assert.ok(hold > 3 * mash, 'holding earned ' + hold + ' and ten taps a second earned ' + mash);
});

test('an empty hopper drops nothing until it refills', () => {
  const m = load({hopper: 1});
  assert.equal(m.tap().n, 1);
  assert.equal(m.tap(), null);
  assert.equal(seen(m, 'dry').length, 1);
  m.advance(1.01);
  assert.equal(m.tap().n, 1);
});

test('letting go on the bell is a perfect strike, and five bring a coin shower', () => {
  const strike = (m, late) => {
    m.run.hopper = m.bonus.capacity;
    m.press();
    m.advance(LOAD_TIME + late);
    return m.release();
  };
  const early = strike(load(), -.15), late = strike(load(), WINDOW + .1);
  assert.ok(early.n > 2 && early.n < HOPPER && !early.perfect);
  assert.deepEqual(late, {n: HOPPER, perfect: false});

  const m = load(), bases = [];
  for (let i = 0; i < SHOWER_PERFECTS; i++) {
    assert.equal(m.run.shower, 0);
    assert.deepEqual(strike(m, WINDOW / 2), {n: HOPPER, perfect: true});
    bases.push(m.queue.at(-1).base);
  }
  // A streak pays a little more each time.
  assert.ok(bases.every((b, i) => !i || b > bases[i - 1]));
  assert.equal(m.run.shower, m.bonus.shower);
  assert.equal(m.run.perfects, 0);
  strike(m, WINDOW + .1);
  assert.equal(m.run.streak, 0);
});

test('a press cut short by a dialog or a closed tab gives its coins back', () => {
  const m = load({hopper: HOPPER});
  m.press();
  m.advance(.4);
  assert.ok(m.loading.n > 2);
  const saved = new Mill(copy(m.snapshot()));
  near(saved.run.hopper, HOPPER);
  m.cancel();
  near(m.run.hopper, HOPPER);
  assert.equal(m.queue.length + m.coins.length, 0);
});

// ---- The machines ----------------------------------------------------------
test('a floor adds its bonus once and never charges twice on a bounce', () => {
  const m = load({levels: [0, 0, 0, 4, 0, 0]}), bonus = m.bonus.floors[0];
  assert.ok(bonus > 0);
  const c = place(m, 3, 60, m.board.rows[0].y - R, {vy: 320});
  m.tick();
  near(c.plus, bonus);
  c.vy = 260;
  m.tick();
  near(c.plus, bonus);
  m.advance(8);
  near(m.run.gold, 3 * (1 + bonus));
  assert.equal(seen(m, 'stamp').length, 1);
});

test('a coin that lands behind an extended punch waits for the next stroke', () => {
  const m = load(), shelf = m.board.rows[1];
  m.phase[1] = .21;
  const c = place(m, 1, 300, shelf.y - R);
  m.advance(.15);
  assert.equal(c.floor, 1);
  assert.equal(c.x, 300);
  m.advance(1.4);
  assert.ok(c.x < 150);
  m.advance(4);
  assert.equal(m.run.gold, 1);
  assert.equal(m.ever.ground, 1);
});

test('a star lifts a coin once per crossing', () => {
  const m = load({stage: 3}), [pin] = m.pins;
  const c = place(m, 1, pin.x, pin.y - 15, {vx: 80, vy: 230});
  m.tick();
  assert.equal(c.mult, STAR);
  assert.ok(c.vy < 0);
  m.tick();
  assert.equal(c.mult, STAR);
  assert.equal(seen(m, 'bump').length, 1);
});

test('busy factories never jam, lose a coin or grow without limit', () => {
  const builds = [
    {levels: [3, 0, 0, 0, 0, 0], gadgets: []},
    {levels: [30, 20, 10, 20, 20, 20], gadgets: [['encore', 5], ['stars', 5], ['storm', 5], ['lucky', 5]]},
    {levels: [60, 20, 10, 45, 45, 45], gadgets: [['boxing', 5], ['encore', 5], ['oil', 5], ['kick', 5]]},
  ];
  for (let stage = 1; stage <= LAYOUTS * 2; stage++) {
    for (const {levels, gadgets} of builds) {
      const m = load({stage, levels}, {work: {twin: 3, hopper: 6, feed: 6}});
      for (const [id, level] of gadgets) m.fit(id, level);
      m.refresh();
      m.clear = () => {};
      let oldest = 0, most = 0;
      for (let i = 0; i < 80; i++) {
        if (i % 8 === 0) m.strike();
        m.advance(.25);
        for (const c of m.coins) {
          assert.ok(Number.isFinite(c.x + c.y + c.vx + c.vy + c.base * c.mult));
          oldest = Math.max(oldest, c.age);
        }
        most = Math.max(most, m.coins.length);
        m.events.length = 0;
      }
      assert.ok(oldest < 14, 'stage ' + stage + ': a coin took ' + oldest + ' seconds');
      assert.ok(most <= 100, 'stage ' + stage + ': ' + most + ' coins');
      assert.ok(m.run.gold > 0);
    }
  }
});

test('the income estimate behind away gold agrees with the falling coins', () => {
  for (const gadgets of [[], [['boxing', 5]], [['belts', 5]], [['wind', 5]], [['stars', 5]], [['encore', 5]], [['blade', 5]], [['storm', 5]]]) {
    let real = 0, expected = 0;
    for (const stage of [1, 2, 3, 4]) {
      const m = load({stage, levels: [12, 5, 0, 6, 6, 6]});
      for (const [id, level] of gadgets) m.fit(id, level);
      m.refresh();
      m.clear = () => {};
      m.advance(15);
      const from = m.run.earned;
      m.advance(150);
      real += (m.run.earned - from) / 150;
      expected += m.income();
    }
    assert.ok(real / expected > .75 && real / expected < 1.35, JSON.stringify(gadgets) + ' earns ' + real / expected + ' of its estimate');
  }
});

test('floors fold away between stages while the last coins fall', () => {
  const m = load({levels: [8, 0, 0, 0, 0, 0]});
  m.advance(4);
  m.run.progress = m.goal + 7;
  m.tick();
  const old = m.board;
  assert.equal(m.run.stage, 2);
  assert.ok(m.run.progress >= 7);
  assert.equal(m.solid, false);
  m.advance(FOLD - .1);
  assert.equal(m.board, old);
  m.advance(UNFOLD + .2);
  assert.equal(m.shift, null);
  assert.notEqual(m.board.name, old.name);
  assert.ok(m.coins.every(c => Number.isFinite(c.y)));
});

test('a piggy bank drifts past and scatters coins when smashed', () => {
  const m = load({stage: 4, piggy: .5});
  assert.equal(m.smash(), false);
  m.advance(1);
  assert.equal(seen(m, 'piggy').length, 1);
  assert.equal(m.smash(), true);
  assert.equal(m.coins.length, 12);
  assert.equal(m.smash(), false);
  m.advance(9);
  assert.ok(m.run.gold > 0);
  const missed = load({stage: 4, piggy: .1});
  missed.advance(12);
  assert.equal(missed.piggy, null);
  assert.ok(missed.run.piggy > 60);
});

// ---- Vaults ----------------------------------------------------------------
test('vaults leak, so a weak factory settles short of the line however long it runs', () => {
  const plain = load({stage: 4, progress: 100});
  plain.advance(30);
  assert.equal(plain.run.progress, 100);
  const leaky = load({stage: 5, progress: 5000});
  leaky.advance(DRAIN);
  near(leaky.run.progress, 5000 / Math.E, .001);

  const weak = load({stage: 10, levels: [8, 4, 0, 0, 0, 0]});
  weak.advance(900);
  assert.equal(weak.run.stage, 10);
  assert.ok(weak.run.progress < weak.goal * .5);
  assert.equal(seen(weak, 'stuck').length, 1);
  const strong = load({stage: 10, levels: [20, 30, 0, 20, 20, 20]});
  strong.advance(60);
  assert.ok(strong.run.stage > 10);
  assert.equal(seen(strong, 'stuck').length, 0);
});

test('a vault pays double the first time it ever opens', () => {
  for (const [vault, times] of [[0, 2], [1, 1]]) {
    const m = load({stage: 5}, {vault, best: 4});
    assert.equal(m.canMelt, false);
    m.run.progress = m.goal * 1.01;
    m.tick();
    assert.equal(m.run.ingots, ingotsFor(1) * times);
    assert.equal(m.run.capsules, 1);
    assert.equal(m.ever.vault, 1);
    assert.equal(m.ever.best, 5);
    assert.equal(m.canMelt, true);
    m.advance(VAULT_FOLD + UNFOLD + .1);
    assert.equal(m.shift, null);
    assert.equal(m.run.stage, 6);
  }
});

// ---- Capsules and gadgets --------------------------------------------------
test('capsules offer a choice that reloading cannot reroll', () => {
  const m = load({capsules: 2}), offer = m.openCapsule();
  assert.equal(offer.length, 3);
  assert.equal(new Set(offer).size, 3);
  assert.deepEqual(m.openCapsule(), offer);
  assert.deepEqual(new Mill(copy(m.snapshot())).openCapsule(), offer);
  assert.equal(m.pick(Object.keys(GADGETS).find(id => !offer.includes(id))), false);
  assert.equal(m.pick(offer[1]), true);
  assert.equal(m.pick(offer[0]), false);
  assert.deepEqual(m.run.gadgets, [{id: offer[1], level: 1}]);
  assert.equal(m.run.capsules, 1);
});

test('full brackets only upgrade, machines never steal a floor, and polish fills the gaps', () => {
  for (const seed of [1, 22, 333, 4444, 55555]) {
    const m = load({capsules: 40, seed});
    while (m.run.capsules) {
      const offer = m.openCapsule(), full = m.run.gadgets.length === m.bonus.slots, fitted = [...m.run.fitted];
      if (full) assert.ok(offer.every(id => id === 'polish' || m.run.gadgets.some(g => g.id === id)));
      assert.ok(m.pick(offer[0]));
      fitted.forEach((device, i) => { if (device) assert.equal(m.run.fitted[i], device); });
      for (const {id} of m.run.gadgets) if (GADGETS[id].device) assert.ok(m.run.fitted.includes(GADGETS[id].device), id);
    }
    assert.equal(m.run.gadgets.length, 4);
    assert.ok(m.run.gadgets.every(g => g.level === TOP_LEVEL));
    assert.ok(m.run.polish > 0);
  }
});

test('every gadget helps, and every level helps more', () => {
  const measure = {kick: m => m.bonus.kick, pick: m => m.bonus.drain, haggle: m => 1 / m.bonus.discount};
  for (const id of Object.keys(GADGETS)) {
    // Some floors already carry the machine a gadget fits, so look across every floor plan.
    const power = level => Array.from({length: LAYOUTS}, (_, i) => {
      const m = load({stage: i + 1, levels: [10, 10, 4, 5, 5, 5]});
      if (level) m.fit(id, level);
      m.refresh();
      return measure[id]?.(m) ?? m.income(.6);
    }).reduce((a, b) => a + b);
    for (let level = 1; level <= TOP_LEVEL; level++) assert.ok(power(level) > power(level - 1), id + ' level ' + level);
  }
});

// ---- Melting down ----------------------------------------------------------
const melted = (work = {}, ever = {}) => {
  const m = load({vaults: 1, ingots: 5, time: 60}, {ingots: 1e12, ...ever, work});
  m.melt();
  return m;
};

test('melting down keeps the workshop, stamps, ingots and one gadget', () => {
  const gadgets = [{id: 'boxing', level: 4}, {id: 'encore', level: 2}];
  const run = {stage: 8, time: 900, gold: 5e5, levels: [9, 9, 9, 9, 9, 9], gadgets, fitted: [null, 'punch', 'punch'], polish: 2, capsules: 1};
  const m = load(run, {vault: 1, best: 7, ingots: 1, work: {alloy: 2}});
  assert.equal(m.melt(['boxing']), null);
  assert.equal(m.run.stage, 8);
  m.run.vaults = 1;
  m.run.ingots = 6;
  assert.equal(m.melt(['missing', 'boxing', 'encore']), 6);
  assert.equal(m.ever.ingots, 7);
  assert.equal(m.ever.melts, 1);
  assert.equal(m.ever.best, 7);
  assert.equal(m.ever.work.alloy, 2);
  assert.equal(m.run.stage, 1);
  assert.equal(m.run.gold + m.run.capsules + m.run.polish + m.run.ingots, 0);
  assert.deepEqual(m.run.levels, [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(m.run.gadgets, [{id: 'boxing', level: 1}]);
  assert.ok(m.run.fitted.includes('punch'));
  assert.equal(m.run.hopper, m.bonus.capacity);
  assert.equal(m.canMelt, false);

  const heart = load({...run, vaults: 1, stamp: stampId('Heart')}, {work: {shelf: 2}});
  heart.melt(['boxing', 'encore']);
  assert.deepEqual(heart.run.gadgets, [{id: 'boxing', level: 3}, {id: 'encore', level: 2}]);
});

test('permanent boosts change the next run the way their labels say', () => {
  const plain = melted();
  const built = (id, ever) => {
    const m = melted({}, ever);
    assert.equal(m.work(id), true, id);
    assert.equal(m.fresh, true);
    return m;
  };
  // Two coins for every one, or one stronger coin.
  const twin = built('twin');
  twin.coins.length = 0;
  twin.tap();
  twin.advance(.2);
  assert.equal(twin.coins.length, 2);
  near(built('alloy').bonus.worth, plain.bonus.worth * 1.5);
  assert.equal(built('hopper').run.hopper, HOPPER + 2);
  near(built('feed').bonus.refill, plain.bonus.refill * 1.2);
  near(built('steady').bonus.window, WINDOW * 1.25);
  assert.equal(built('luck').bonus.luckyEvery, plain.bonus.luckyEvery - 1);
  const dividend = built('dividend');
  near(dividend.bonus.worth, plain.bonus.worth);
  dividend.run.stage = 11;
  dividend.refresh();
  near(dividend.bonus.worth, plain.bonus.worth * (1 + 2 * DIVIDEND));
  assert.ok(built('furnace').bonus.ingots > 1.1);
  assert.equal(plain.bonus.rate, 0);
  assert.ok(built('spring').bonus.rate > .5);
  assert.deepEqual(built('floors').run.levels, [0, 0, 0, 2, 2, 2]);
  assert.equal(plain.bonus.mechanic, 0);
  assert.equal(built('mechanic').bonus.mechanic, 3);
  const head = built('head', {best: 9});
  assert.equal(head.run.stage, 6);
  assert.equal(head.run.capsules, 3);
  assert.equal(head.run.ingots, ingotsFor(1));
  assert.ok(head.run.gold > goalFor(5));
  assert.equal(head.canMelt, false);
  assert.equal(built('head', {best: 4}).run.stage, 1);
  assert.equal(built('bracket').bonus.slots, plain.bonus.slots + 1);
  const choice = built('choice');
  choice.run.capsules = 1;
  assert.equal(choice.openCapsule().length, 4);
  assert.equal(built('night').bonus.hours, NIGHTS[1]);
});

test('the workshop takes the listed price, refuses short payment and stops at the last level', () => {
  for (const id of Object.keys(WORKSHOP)) {
    const m = melted();
    m.ever.ingots = workPrice(id, 0) - 1;
    assert.equal(m.work(id), false, id);
    m.ever.ingots++;
    assert.equal(m.work(id), true, id);
    assert.equal(m.ever.ingots, 0, id);
    m.ever.work[id] = WORKSHOP[id].max;
    m.ever.ingots = Number.MAX_SAFE_INTEGER;
    assert.equal(m.work(id), false, id);
    for (let l = 1; l < Math.min(12, WORKSHOP[id].max); l++) assert.ok(workPrice(id, l) >= workPrice(id, l - 1), id);
    for (const l of [0, 1, WORKSHOP[id].max]) assert.ok(WORKSHOP[id].text(l).endsWith('.'), id);
  }
  assert.equal(melted().work('constructor'), false);
  // Building mid-run lifts the running factory without restarting it.
  const m = load({time: 50, stage: 7, gold: 9}, {ingots: 1e6});
  assert.ok(m.work('floors') && m.work('alloy'));
  assert.equal(m.run.stage, 7);
  assert.deepEqual(m.run.levels, [0, 0, 0, 2, 2, 2]);
});

test('a new stamp waits for the next run', () => {
  const m = load({time: 30, vaults: 1}, {best: 10, vault: 2});
  assert.equal(m.setStamp(stampId('Bell')), false);
  assert.equal(m.setStamp(stampId('Anchor')), true);
  assert.equal(m.run.stamp, 0);
  assert.equal(m.bonus.strike, 1);
  m.melt();
  assert.equal(m.run.stamp, stampId('Anchor'));
  assert.equal(m.bonus.strike, 1.5);
  // Before the presses move, changing your mind is free.
  assert.equal(m.setStamp(stampId('Sun')), true);
  assert.equal(m.run.stamp, stampId('Sun'));
  assert.equal(m.bonus.away, 2);
});

test('the mechanic is a permanent boost with a switch', () => {
  const none = load({gold: 1e6});
  none.advance(10);
  assert.deepEqual(none.run.levels, [0, 0, 0, 0, 0, 0]);
  const m = load({gold: priceOf('auto', 0) + 1}, {work: {mechanic: 1}});
  m.advance(3 - 2 * STEP);
  assert.equal(m.run.levels[0], 0);
  m.advance(3 * STEP);
  assert.equal(m.run.levels[0], 1);
  m.ever.autoBuy = false;
  const off = new Mill(copy(m.snapshot()));
  off.advance(60);
  assert.ok(off.run.gold > priceOf('value', 0));
  assert.deepEqual(off.run.levels, [1, 0, 0, 0, 0, 0]);
});

// ---- Saves -----------------------------------------------------------------
test('save and reload preserve the moving pile, the queue, gadgets and what happens next', () => {
  const m = load({stage: 7, stamp: 3, levels: [9, 11, 3, 12, 0, 1], gold: 600, capsules: 1}, {work: {twin: 2, alloy: 4}});
  for (const [id, level] of [['boxing', 2], ['encore', 5], ['lucky', 3]]) m.fit(id, level);
  m.refresh();
  m.openCapsule();
  for (let i = 0; i < 6; i++) { m.strike(); m.advance(2.3); }
  m.strike();
  assert.ok(m.coins.length > 5 && m.queue.length && m.run.offer && !m.shift);
  const save = copy(m.snapshot(1234)), twin = new Mill(save);
  assert.deepEqual(copy(twin.snapshot(1234)), save);
  for (let i = 0; i < 30; i++) { m.advance(.25); twin.advance(.25); }
  assert.deepEqual(twin.snapshot(1), m.snapshot(1));
});

test('a first edition factory becomes ingots and its save is only read', () => {
  const old = {version: 1, state: {started: true, stage: 9, gold: 5000, muted: true, stamp: 4, levels: [9, 9, 3, 8, 8, 8]}, coins: []};
  const before = copy(old), m = new Mill(old);
  assert.deepEqual(old, before);
  assert.equal(m.ever.legacy, 11);
  assert.equal(m.ever.ingots, 11);
  assert.equal(m.ever.muted, true);
  assert.equal(m.run.stage, 1);
  assert.equal(m.run.gold, 0);
  assert.ok(m.work('twin') || m.work('alloy'));
  const again = new Mill(copy(m.snapshot()));
  assert.equal(again.ever.legacy, 11);
  assert.ok(again.ever.ingots < 11);
  assert.equal(new Mill({version: 1, state: {started: true, stage: 4000}}).ever.ingots, 20);
  assert.equal(new Mill({version: 1, state: {started: false, stage: 1}}).ever.ingots, 0);
});

test('damaged saves cannot load unsafe numbers, gadgets, stamps or coins', () => {
  for (const save of [null, 7, 'x', [], {version: 99, run: {gold: 88}}, {version: 2}, {version: 2, ever: 'x', run: []}]) {
    const m = new Mill(save);
    assert.equal(m.run.gold, 0);
    m.tap();
    m.advance(3);
  }
  const m = new Mill({version: 2, remainder: 1e9, orbit: 'x', phase: [null, 1e3, -55], waiting: [null, {t: 1}, {t: 0, base: -4, r: 14}],
    ever: {started: true, best: 12, stamp: 9, ingots: -4, time: Infinity, tips: 1.5, work: {alloy: 1e9, twin: 'x', hopper: -1, extra: 4}},
    run: {stage: 1e300, gold: NaN, levels: [1e9, {}, null, -2, 3.5], stamp: 40, hopper: -3, shower: 1e9, offer: ['constructor'], capsules: 1,
      gadgets: [{id: 'toString', level: 1}, {id: 'boxing', level: 99}, {id: 'boxing', level: 1}, null], fitted: ['punch', 'fan', '__proto__']},
    coins: [null, {x: Infinity}, {x: '3'}]});
  assert.equal(m.ever.ingots, 0);
  assert.equal(m.ever.stamp, 0);
  assert.equal(m.ever.work.alloy, WORKSHOP.alloy.max);
  assert.equal(m.ever.work.twin + m.ever.work.hopper, 0);
  assert.equal(m.run.stamp, 0);
  assert.equal(m.run.gold, 0);
  assert.equal(m.run.offer, null);
  assert.deepEqual(m.run.gadgets, [{id: 'boxing', level: TOP_LEVEL}]);
  assert.deepEqual(m.run.fitted, ['punch', null, null]);
  assert.equal(m.coins.length + m.queue.length, 0);
  assert.ok(Number.isFinite(m.goal));
  m.advance(5);
  assert.ok(Number.isFinite(m.run.gold + m.run.progress));
  assert.ok(m.coins.every(c => Number.isFinite(c.x + c.y)));
});

test('away time pays auto drop gold up to the night shift, and never clears a stage', () => {
  assert.equal(load().away(3600), 0);
  const m = load({stage: 7, progress: 50, levels: [5, 2, 2, 1, 2, 3]});
  const coins = copy(m.coins), hour = m.income() * 3600;
  assert.equal(m.away(-100) + m.away(NaN), 0);
  near(m.away(3600), hour, .001);
  near(m.away(86400), hour * NIGHTS[0], .001);
  assert.equal(m.run.stage, 7);
  assert.equal(m.run.progress, 50);
  assert.deepEqual(copy(m.coins), coins);
  const sun = load({levels: [5, 2, 2, 1, 2, 3], stage: 7, stamp: stampId('Sun')}, {work: {night: 5}});
  near(sun.away(1e9), 2 * 24 * 3600 * sun.income(), .001);
});

test('numbers stay short from the first coin to the last vault', () => {
  for (const [n, text] of [[0, '0'], [7, '7'], [1.5, '1.5'], [9999, '9,999'], [15000, '15K'], [7102000, '7.1M'], [284e6, '284M'], [5e27, '5\u202fOc'], [1e33, '1\u202fDc'], [2.5e60, '2.5e60'], [Infinity, '∞']]) {
    assert.equal(compact(n), text);
  }
  let last = 0;
  for (let stage = 1; stage <= 200; stage++) {
    assert.ok(goalFor(stage) > last, 'stage ' + stage);
    assert.ok(compact(goalFor(stage)).length <= 7);
    last = goalFor(stage);
  }
  // Neither do labels: no level of anything may show a rounding error.
  const m = load(), read = (text, where) => assert.doesNotMatch(text, /\d\.\d{4}|NaN|undefined|Infinity/, where);
  for (const id in GADGETS) for (let level = 1; level <= TOP_LEVEL; level++) read(GADGETS[id].text(level, [0, 1]), id + level);
  for (const id in WORKSHOP) for (let level = 0; level <= WORKSHOP[id].max; level++) read(WORKSHOP[id].text(level), id + level);
  for (const [i, id] of UPGRADES.entries()) {
    for (let level = 0; level < 200; level++) {
      m.run.levels[i] = level;
      const {now, next} = m.upgrade(id);
      read(now, id + level);
      assert.notEqual(now, next, id + level + ' looks like it does nothing');
    }
  }
});
