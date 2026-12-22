import {
  Bonuses, BLADE_TIME, DEVICES, FINALE, GADGETS, KNOCKOUT, LOAD_TIME, MILESTONE, SHOWER_PERFECTS, STAMPS, TOP_LEVEL, UPGRADES,
  WORKSHOP, claim, compact, floorAt, goalFor, hasCapsule, hasStamp, ingotsFor, isVault, percent, perfectBonus, powerAt, priceOf,
  rateAt, strikeWorth, valueAt, vaultName, workPrice,
} from './economy.mjs';

// Simulation coordinates are independent of the size and orientation of the screen.
export const WIDTH = 400, HEIGHT = 540, GRIND = 496, R = 14, BIG = 30, STEP = 1 / 120;
const GRAVITY = 2050, LIMIT = 100, SPOUT = 6.5;
// Between stages the floors fold into the walls, the last coins drop and the next layout slides out.
export const FOLD = .55, UNFOLD = .45, VAULT_FOLD = 1.7;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const count = (x, max, min = 0) => Number.isSafeInteger(x) ? clamp(x, min, max) : min;
const amount = (x, max = 1e90) => Number.isFinite(x) ? clamp(x, 0, max) : 0;
// The furthest stage a save may claim. Goals stay finite well past it.
const LAST = 1000;

const plans = [
  // name, wall, first direction, feed, [device, length, height]
  ['Brass Hill', 'mint', 1, 83, ['belt', 254, 135], ['punch', 247, 272], ['belt', 235, 409]],
  ['Coral Quay', 'coral', -1, 98, ['belt', 224, 139], ['fan', 276, 267], ['punch', 246, 403]],
  ['Bluebell Bay', 'blue', 1, 117, ['punch', 264, 140], ['belt', 245, 277], ['speaker', 274, 412]],
  ['Lemon Grove', 'honey', -1, 103, ['fan', 274, 124], ['punch', 220, 269], ['fan', 243, 404]],
  ['Iris Heights', 'violet', 1, 86, ['speaker', 247, 136], ['fan', 262, 284], ['belt', 245, 417]],
  ['Piston Pier', 'mint', -1, 130, ['punch', 277, 137], ['punch', 225, 277], ['punch', 272, 414]],
  ['Copper Canyon', 'coral', 1, 95, ['belt', 284, 130], ['speaker', 255, 268], ['fan', 219, 416]],
  ['Jetstream', 'blue', -1, 98, ['fan', 227, 128], ['belt', 280, 259], ['fan', 233, 398]],
  ['Sunset Strip', 'honey', 1, 115, ['punch', 239, 144], ['speaker', 279, 276], ['belt', 267, 417]],
  ['Night Shift', 'violet', -1, 94, ['speaker', 281, 129], ['punch', 262, 279], ['speaker', 223, 416]],
  ['Turbo Town', 'blue', 1, 61, ['belt', 238, 132], ['belt', 276, 268], ['belt', 251, 413]],
  ['Crown Foundry', 'honey', -1, 125, ['speaker', 266, 136], ['fan', 271, 276], ['punch', 264, 413]],
];
export const LAYOUTS = plans.length;
// Bits 0, 1 and 2 add travelling star bumpers after their respective floors.
const bumpers = [0, 0, 1, 0, 2, 0, 5, 1, 6, 3, 4, 7];
const kinds = Object.keys(DEVICES), numerals = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'];

export function layout(stage, fitted = [], stars = 0) {
  const lap = Math.floor((stage - 1) / plans.length), index = (stage - 1) % plans.length;
  const [name, wall, first, feed, ...rows] = plans[index];
  // Later laps mirror the walls and shuffle the motors, so a familiar floor plan runs differently.
  const side = lap % 2 ? -first : first;
  const vault = isVault(stage);
  const board = {
    name: vault ? vaultName(stage / 5) : name + (numerals[lap] ?? ' ' + (lap + 1)), wall: vault ? 'vault' : wall, vault,
    pipe: side > 0 ? feed : WIDTH - feed,
    rows: rows.map(([type, width, y], i) => ({
      type: fitted[i] ?? kinds[(kinds.indexOf(type) + lap) % kinds.length], width, y,
      dir: i === 1 ? -side : side, star: Boolean(bumpers[index] & (1 << i)),
    })),
  };
  for (const i of [1, 0, 2]) if (stars > 0 && !board.rows[i].star) { board.rows[i].star = true; stars--; }
  return board;
}

// Mirroring is its own inverse.
const slot = (row, x) => row.dir === 1 ? x : WIDTH - x;
export const halfHeight = c => c.r * (1 - .536 * c.flat);
const heft = c => Math.sqrt(R / c.r);

const blankWork = () => Object.fromEntries(Object.keys(WORKSHOP).map(id => [id, 0]));
function freshEver() {
  return {
    started: false, ingots: 0, work: blankWork(), best: 0, vault: 0, melts: 0, stamp: 0, autoBuy: true, muted: false, buzz: true,
    time: 0, ground: 0, perfects: 0, legacy: 0, finished: false, tips: 0,
  };
}
function freshRun(ever, seed = 4319) {
  const {work, best} = ever;
  const skip = Math.min(work.head, Math.floor(best / 5));
  const run = {
    stage: 1 + skip * 5, progress: 0, gold: 0, earned: 0, time: 0, stageTime: 0,
    levels: [2 * work.spring, 0, 0, 2 * work.floors, 2 * work.floors, 2 * work.floors],
    gadgets: [], fitted: [null, null, null], polish: 0, capsules: 3 * skip, offer: null, vaults: 0, ingots: 0,
    stamp: ever.stamp, hopper: 0, perfects: 0, streak: 0, shower: 0, showerTicks: 0, autoTime: 0, stack: 0, storm: 0, buyTime: 0,
    minted: 0, bladeTime: 0, piggy: 70, kept: [], seed,
  };
  if (STAMPS[run.stamp].name === 'Gear') run.capsules += 4;
  for (let n = 1; n <= skip; n++) run.ingots += ingotsFor(n);
  if (skip) run.gold = goalFor(skip * 5) * 3;
  return run;
}

function restoreEver(p) {
  const s = freshEver();
  if (!p || typeof p !== 'object') return s;
  for (const key of ['started', 'autoBuy', 'muted', 'buzz', 'finished']) if (typeof p[key] === 'boolean') s[key] = p[key];
  for (const key of ['ingots', 'melts', 'ground', 'perfects', 'legacy', 'tips']) s[key] = count(p[key], Number.MAX_SAFE_INTEGER);
  s.time = amount(p.time);
  s.best = count(p.best, LAST);
  s.vault = count(p.vault, LAST / 5);
  for (const id in s.work) s.work[id] = count(p.work?.[id], WORKSHOP[id].max);
  s.stamp = count(p.stamp, STAMPS.length - 1);
  if (STAMPS[s.stamp].stage > s.best) s.stamp = 0;
  return s;
}
function gadgetList(list, max) {
  const out = [];
  for (const g of Array.isArray(list) ? list : []) {
    if (Object.hasOwn(GADGETS, g?.id) && !out.some(o => o.id === g.id) && out.length < max) out.push({id: g.id, level: count(g.level, TOP_LEVEL, 1)});
  }
  return out;
}
function restoreRun(p, ever) {
  const s = freshRun(ever);
  if (!p || typeof p !== 'object') return s;
  s.stage = count(p.stage, LAST, 1);
  for (const key of ['progress', 'gold', 'earned', 'time', 'stageTime', 'storm', 'buyTime', 'bladeTime']) s[key] = amount(p[key]);
  s.progress = Math.min(s.progress, goalFor(s.stage) * .999);
  s.levels = UPGRADES.map((_, i) => count(p.levels?.[i], 2000));
  s.gadgets = gadgetList(p.gadgets, 4 + ever.work.bracket);
  s.kept = gadgetList(p.kept, 2);
  s.fitted = [0, 1, 2].map(i => Object.hasOwn(DEVICES, p.fitted?.[i]) && s.gadgets.some(g => GADGETS[g.id].device === p.fitted[i]) ? p.fitted[i] : null);
  for (const key of ['polish', 'capsules', 'vaults', 'minted', 'seed']) s[key] = count(p[key], 1e9 * 5);
  s.ingots = count(p.ingots, 1e12);
  s.perfects = count(p.perfects, SHOWER_PERFECTS - 1);
  s.streak = count(p.streak, 1e6);
  s.shower = count(p.shower, 60);
  s.showerTicks = count(p.showerTicks, 8);
  s.stamp = count(p.stamp, STAMPS.length - 1);
  if (STAMPS[s.stamp].stage > ever.best) s.stamp = 0;
  s.hopper = amount(p.hopper, 100);
  s.piggy = Number.isFinite(p.piggy) ? amount(p.piggy, 300) : s.piggy;
  s.autoTime = amount(p.autoTime, 1);
  s.stack = amount(p.stack, 1);
  const ids = Array.isArray(p.offer) ? p.offer.filter(id => id === 'polish' || Object.hasOwn(GADGETS, id)) : [];
  s.offer = s.capsules && ids.length ? ids.slice(0, 5) : null;
  return s;
}
const validCoin = c => c && [c.x, c.y, c.vx, c.vy, c.angle, c.spin, c.flip, c.age, c.r, c.flat, c.base, c.plus, c.mult].every(Number.isFinite) &&
  c.x >= -50 && c.x <= WIDTH + 50 && c.y >= -500 && c.y < GRIND && Math.abs(c.vx) < 1e4 && Math.abs(c.vy) < 1e4 &&
  c.r >= 8 && c.r <= BIG + 4 && c.flat >= 0 && c.flat <= 1 && c.base > 0 && c.base < 1e90 && c.plus >= 0 && c.mult > 0 && c.mult < 1e6 &&
  Number.isInteger(c.floor) && c.floor >= -1 && c.floor < 3 && Number.isInteger(c.hits) && Number.isInteger(c.metal) && c.metal >= 0 &&
  Number.isSafeInteger(c.stack) && c.stack > 0;

export class Mill {
  constructor(save = null) {
    const known = save?.version === 2;
    this.ever = restoreEver(known ? save.ever : null);
    this.run = known ? restoreRun(save.run, this.ever) : freshRun(this.ever);
    // The first edition had no workshop. Its factory melts down into a head start.
    if (save?.version === 1 && save.state?.started === true) {
      const stage = count(save.state.stage, 1e6, 1);
      this.ever.legacy = Math.min(20, stage + 2);
      this.ever.ingots = this.ever.legacy;
      this.ever.muted = save.state.muted === true;
    }
    this.events = [];
    this.clock = 0;
    this.remainder = known ? amount(save.remainder, STEP) : 0;
    this.phase = [.09, .79, .4];
    this.orbit = known ? amount(save.orbit, 2 * Math.PI) : 0;
    this.pins = [];
    this.coins = [];
    this.loading = null;
    this.shift = null;
    this.queue = [];
    this.returning = [];
    this.piggy = null;
    this.pace = 0;
    this.stuck = false;
    this.refresh();
    if (!known) this.run.hopper = this.bonus.capacity;
    if (!this.ever.started) this.prime();
    else {
      if (Array.isArray(save.coins)) this.coins = save.coins.slice(0, LIMIT).filter(validCoin).map(c => ({...c}));
      if (Array.isArray(save.waiting)) {
        this.queue = save.waiting.slice(0, 40).filter(c => c && [c.t, c.base, c.r].every(Number.isFinite) && c.t < 2 && c.base > 0 && c.base < 1e90 &&
          c.r >= R && c.r <= BIG).map(c => ({t: c.t, base: c.base, r: c.r, hand: c.hand === true, perfect: c.perfect === true, encore: count(c.encore, 1e3)})).sort((a, c) => a.t - c.t);
      }
      if (Array.isArray(save.phase)) this.phase = this.phase.map((p, i) => Number.isFinite(save.phase[i]) ? clamp(save.phase[i], 0, 1) : p);
    }
  }

  snapshot(time = Date.now()) {
    const {run, ever} = this;
    // A half-finished strike goes back in the hopper.
    const held = this.loading?.n ?? 0;
    return {version: 2, time, remainder: this.remainder,
      ever: {...ever, work: {...ever.work}},
      run: {...run, hopper: Math.min(this.bonus.capacity, run.hopper + held), levels: [...run.levels], fitted: [...run.fitted],
        gadgets: run.gadgets.map(g => ({...g})), kept: run.kept.map(g => ({...g})), offer: run.offer && [...run.offer]},
      coins: this.coins.map(c => ({...c})), waiting: [...this.queue, ...this.returning].map(c => ({...c})),
      phase: [...this.phase], orbit: this.orbit};
  }

  // ---- Factory ------------------------------------------------------------
  refresh() {
    this.bonus = new Bonuses(this.run, this.ever.work);
    this.goal = goalFor(this.run.stage);
    // Keep drawing the old layout until its floors have folded away.
    if (!this.shift || this.shift.swapped) this.setBoard();
  }
  setBoard() {
    // Most purchases leave the floor plan alone.
    const plan = [this.run.stage, this.run.fitted, this.bonus.stars].join();
    if (this.plan === plan) return;
    this.plan = plan;
    this.board = layout(this.run.stage, this.run.fitted, this.bonus.stars);
    this.pins = [];
    this.board.rows.forEach((row, i) => { if (row.star) this.pins.push({i, y: row.y + (i === 2 ? 23 : 38)}); });
    this.movePins();
    const last = this.board.rows[2];
    // Only the blades under the drop can catch a coin.
    this.blades = [0, 1, 2, 3, 4, 5, 6].filter(i => slot(last, (i + .5) * WIDTH / 7) > last.width - 6);
  }
  movePins() {
    for (const pin of this.pins) {
      const row = this.board.rows[pin.i];
      const fraction = .54 + .2 * Math.sin(this.orbit + pin.i * 2.16);
      pin.x = slot(row, row.width + (WIDTH - row.width) * fraction);
    }
  }
  random() {
    this.run.seed = (Math.imul(1664525, this.run.seed) + 1013904223) >>> 0;
    return this.run.seed / 4294967296;
  }
  speed(i) { return 1 + 1.4 * (1 - Math.exp(-this.run.levels[i + 3] / 10)); }
  // The coin's metal shows how far its value has come, including the permanent alloy.
  get metal() { return Math.floor(this.run.levels[1] / MILESTONE) + Math.floor(this.ever.work.alloy / 3); }
  get golden() { return this.bonus.blade ? this.blades[Math.floor(this.run.bladeTime / BLADE_TIME) % this.blades.length] : -1; }
  get solid() { return !this.shift || this.shift.t >= this.shift.out + UNFOLD * .75; }
  get ingots() { return Math.round(this.run.ingots * this.bonus.ingots); }
  get canMelt() { return this.run.vaults > 0; }

  // Expected gold per second. Away time, the mechanic and the balance test share this estimate.
  income(hand = 0) {
    const b = this.bonus, flow = b.rate * b.drops;
    // A quick glove on a quiet floor reaches nearly every coin. A crowd shields some of them.
    const reach = i => Math.min(1, .36 + .22 * this.speed(i) + .4 * Math.max(0, 1 - flow / 7));
    const ride = this.board.rows.reduce((total, row, i) => total * (
      row.type === 'punch' ? 1 + reach(i) * b.knock * (KNOCKOUT - 1) : row.type === 'belt' ? 1 + b.grip
        : row.type === 'fan' ? 1 + b.gust : 1 + b.beat * Math.min(14, 2.2 * flow)), 1);
    const coin = b.worth * (1 + b.floors[0] + b.floors[1] + b.floors[2]) * ride * (1 + .65 * (b.star - 1)) ** this.pins.length *
      (b.blade ? 1 + .3 * (b.blade - 1) : 1) / (1 - 2 * Math.min(.45, b.encore));
    const lucky = 1 + (b.luckyWorth - 1) / b.luckyEvery;
    const shot = Math.max(4, flow * 1.5);
    const rain = b.storm ? b.shower / b.storm * shot * .8 : 0;
    const strikes = b.refill / Math.max(b.refill, b.capacity - b.kick);
    const strike = hand * strikes * (strikeWorth(b.capacity) * perfectBonus(4) * b.perfect * b.strike * b.drops + b.shower / SHOWER_PERFECTS * shot * .8);
    return coin * (flow * lucky + rain + strike);
  }

  // ---- Gold upgrades ------------------------------------------------------
  upgrade(key) {
    const index = UPGRADES.indexOf(key);
    if (index < 0) return null;
    const {run} = this, level = run.levels[index], floor = index - 3;
    const price = priceOf(key, level, this.bonus.discount);
    const stat = n => key === 'auto' ? n ? rateAt(n) + '/s' : 'Off' : key === 'value' ? compact(valueAt(n), extra)
      : key === 'press' ? '×' + (powerAt(n) < 10 ? powerAt(n) : Math.round(powerAt(n) * 10) / 10)
      : '+' + (floorAt(n) >= 100 ? compact(floorAt(n) * 100, extra) + '%' : percent(floorAt(n)));
    // Late in a career one level is a small step. Show enough of the number to see it.
    let extra = 0;
    while (extra < 2 && stat(level) === stat(level + 1)) extra++;
    const doubles = key === 'value' || floor >= 0;
    return {index, key, price, level, canBuy: run.gold >= price, now: stat(level), next: stat(level + 1),
      name: floor >= 0 ? DEVICES[this.board.rows[floor].type] : ['Auto drop', 'Coin value', 'Press power'][index],
      milestone: doubles ? (level % MILESTONE) / MILESTONE : null, big: doubles && (level + 1) % MILESTONE === 0};
  }
  cheapest() {
    return UPGRADES.map(key => this.upgrade(key)).reduce((a, b) => b.price < a.price ? b : a);
  }
  buy(key, automatic = false) {
    const spec = this.upgrade(key);
    if (!spec?.canBuy) return false;
    const {run} = this;
    run.gold -= spec.price;
    const metal = this.metal;
    run.levels[spec.index]++;
    this.refresh();
    this.events.push({type: 'upgrade', key, spec, automatic, metal: this.metal > metal ? this.metal : null});
    if (key === 'auto' && spec.level === 0 && !this.shift) this.drop();
    return true;
  }

  // ---- Capsules -----------------------------------------------------------
  openCapsule() {
    const {run, bonus: b} = this;
    if (!run.capsules) return null;
    if (run.offer) return run.offer;
    const pool = Object.keys(GADGETS).filter(id => {
      const own = run.gadgets.find(g => g.id === id);
      if (own) return own.level < TOP_LEVEL;
      return run.gadgets.length < b.slots && (!GADGETS[id].device || claim(run.fitted, id, 1).length > 0);
    });
    const offer = [];
    while (offer.length < b.choices && pool.length) {
      // Lean towards gadgets already fitted, so a plan can come together.
      const weights = pool.map(id => run.gadgets.some(g => g.id === id) ? 1.9 : 1);
      let roll = this.random() * weights.reduce((a, w) => a + w, 0), i = 0;
      while (i < pool.length - 1 && (roll -= weights[i]) >= 0) i++;
      offer.push(...pool.splice(i, 1));
    }
    if (offer.length < b.choices) offer.push('polish');
    return run.offer = offer;
  }
  // What a card would do if picked: its next level and the floors it would claim.
  card(id) {
    if (id === 'polish') return {id, level: this.run.polish + 1, floors: []};
    const level = (this.run.gadgets.find(g => g.id === id)?.level ?? 0) + 1;
    return {id, level, floors: claim(this.run.fitted, id, level)};
  }
  pick(id) {
    const {run} = this;
    if (!run.offer?.includes(id)) return false;
    if (id === 'polish') run.polish++;
    else this.fit(id, this.card(id).level);
    run.offer = null;
    run.capsules--;
    this.refresh();
    this.events.push({type: 'gadget', id, level: this.card(id).level - 1});
    return true;
  }
  fit(id, level) {
    const {run} = this, own = run.gadgets.find(g => g.id === id);
    if (own) own.level = level;
    else run.gadgets.push({id, level});
    for (const i of claim(run.fitted, id, level)) run.fitted[i] = GADGETS[id].device;
  }

  // ---- Melting down and the workshop --------------------------------------
  // A run stays fresh until its machines move. Workshop purchases and a new stamp rebuild it.
  get fresh() { return this.run.time === 0; }
  get keepsakes() { return hasStamp(this.run, 'heart') ? 2 : 1; }
  melt(keep = []) {
    const {run, ever} = this;
    if (!this.canMelt) return null;
    const got = this.ingots;
    const kept = [...new Set(keep)].map(id => run.gadgets.find(g => g.id === id)).filter(Boolean).slice(0, this.keepsakes).map(g => ({...g}));
    ever.ingots += got;
    ever.melts++;
    this.begin(kept);
    this.events.push({type: 'melt', ingots: got});
    return got;
  }
  begin(kept = this.run.kept) {
    this.run = freshRun(this.ever, (this.run.seed ^ 0x5bd1e995) >>> 0);
    this.run.kept = kept;
    this.coins = []; this.queue = []; this.returning = [];
    this.loading = this.shift = this.piggy = null;
    this.pace = 0; this.stuck = false;
    for (const g of kept) this.fit(g.id, Math.min(g.level, 1 + this.ever.work.shelf));
    this.refresh();
    this.run.hopper = this.bonus.capacity;
    this.prime();
  }
  work(id) {
    const {ever, run} = this;
    if (!Object.hasOwn(WORKSHOP, id) || ever.work[id] >= WORKSHOP[id].max) return false;
    const price = workPrice(id, ever.work[id]);
    if (ever.ingots < price) return false;
    ever.ingots -= price;
    ever.work[id]++;
    if (this.fresh) this.begin();
    else {
      // Starting levels also lift the factory that is already running.
      if (id === 'spring') run.levels[0] = Math.max(run.levels[0], 2 * ever.work.spring);
      if (id === 'floors') for (const i of [3, 4, 5]) run.levels[i] = Math.max(run.levels[i], 2 * ever.work.floors);
      this.refresh();
    }
    this.events.push({type: 'work', id});
    return true;
  }
  // A stamp is struck into every coin of a run, so a new one waits for the next run.
  setStamp(index) {
    if (!STAMPS[index] || STAMPS[index].stage > this.ever.best) return false;
    this.ever.stamp = index;
    if (this.fresh && this.run.stamp !== index) this.begin();
    return true;
  }

  // ---- The press ----------------------------------------------------------
  press() {
    if (this.loading) return;
    this.ever.started = true;
    this.loading = {n: 0, t: 0, full: 0};
    this.load();
  }
  load() {
    const l = this.loading, {run} = this;
    if (run.hopper < 1 || l.n >= this.bonus.capacity) return false;
    run.hopper--;
    l.n++;
    this.events.push({type: 'load', n: l.n, full: l.n === this.bonus.capacity});
    return true;
  }
  // The page went away mid-press. Nothing drops.
  cancel() {
    if (this.loading) this.run.hopper = Math.min(this.bonus.capacity, this.run.hopper + this.loading.n);
    this.loading = null;
  }
  release() {
    const l = this.loading, {run, ever, bonus: b} = this;
    this.loading = null;
    if (!l) return null;
    if (!l.n) { this.events.push({type: 'dry'}); return null; }
    const whole = l.n >= b.capacity, perfect = whole && l.full <= b.window;
    if (perfect) {
      run.streak++;
      ever.perfects++;
      run.hopper = Math.min(b.capacity, run.hopper + b.kick);
      if (++run.perfects >= SHOWER_PERFECTS) { run.perfects = 0; this.rain(); }
    } else if (whole) run.streak = 0;
    const base = b.worth * strikeWorth(l.n) * b.strike * (perfect ? perfectBonus(run.streak) * b.perfect : 1);
    const size = l.n === 1 ? 0 : .25 + .75 * (l.n - 1) / (b.capacity - 1);
    for (let i = 0; i < b.drops; i++) {
      this.queue.push({t: i * .09, base, r: R + (BIG - R) * size, hand: true, perfect, encore: 0});
    }
    this.events.push({type: 'strike', n: l.n, perfect, streak: run.streak, size});
    return {n: l.n, perfect};
  }
  // A quick tap, a keyboard press or a switch device: one coin.
  tap() { this.press(); return this.release(); }
  // Everything in the hopper in one motion, for players who can't hold a button.
  strike() {
    this.press();
    while (this.load());
    return this.release();
  }
  rain(cause = 'perfect') {
    this.run.shower = Math.min(60, this.run.shower + this.bonus.shower);
    this.events.push({type: 'shower', cause});
  }

  drop(stack = 1) {
    const b = this.bonus, {run} = this;
    this.events.push({type: 'drop'});
    for (let j = 0; j < b.drops; j++) {
      const before = run.minted;
      run.minted += stack;
      const lucky = Math.floor(run.minted / b.luckyEvery) > Math.floor(before / b.luckyEvery);
      this.mint({base: b.worth * (lucky ? stack - 1 + b.luckyWorth : stack), r: lucky ? 19 : R, stack: lucky ? 1 : stack, lift: j * 16});
    }
  }
  mint({base, r = R, stack = 1, lift = 0, hand = false, perfect = false, x = null, y = -12, encore = 0}) {
    // At a very high feed rate, carry several similar coins in one stack. That
    // preserves the payout without unbounded work or a blocked pipe.
    if (this.coins.length >= LIMIT) {
      const target = this.coins.findLast(c => c.hits === 0) ?? this.coins.at(-1);
      target.base += base;
      target.stack++;
      return target;
    }
    const c = {x: x ?? this.board.pipe + 8 * (this.random() - .5), y: x === null ? 54 - lift + (r - R) * .4 : y - lift,
      vx: (this.random() - .5) * 135 * heft({r}), vy: 100 + this.random() * 70,
      angle: this.random() * 1.8 - .9, flip: this.random() * .7, spin: (this.random() - .5) * 8,
      flat: 0, slide: r === R && this.random() < .48, floor: -1, age: 0, hits: 0,
      r, base, plus: 0, mult: 1, stack, metal: this.metal, glow: perfect ? 1 : 0, encore};
    if (hand) c.hand = true;
    this.coins.push(c);
    return c;
  }

  // A golden piggy bank drifts past now and then. Tapping it is worth about twenty seconds of the auto drop.
  oink(b) {
    const {run} = this;
    if (this.piggy) {
      const p = this.piggy;
      p.t += STEP;
      p.x = p.dir > 0 ? -40 + p.t * 46 : WIDTH + 40 - p.t * 46;
      p.y = 205 + 26 * Math.sin(p.t * 1.7) + p.drop;
      if (p.t > 10.4) this.piggy = null;
      return;
    }
    if (run.stage < 3 || (run.piggy -= STEP) > 0) return;
    run.piggy = 80 + 60 * this.random();
    this.piggy = {t: 0, x: -40, y: 205, dir: this.random() < .5 ? 1 : -1, drop: 130 * Math.floor(this.random() * 2)};
    this.events.push({type: 'piggy'});
  }
  smash() {
    const p = this.piggy, b = this.bonus;
    if (!p) return false;
    this.piggy = null;
    for (let i = 0; i < 12; i++) {
      const c = this.mint({base: b.worth * Math.max(4, b.rate * b.drops * 1.6), r: 17, x: clamp(p.x + 5 * (i % 4) - 8, 20, WIDTH - 20), y: p.y - 4 * i});
      c.vx = (this.random() - .5) * 420;
      c.vy = -160 - 260 * this.random();
    }
    this.events.push({type: 'smash', x: p.x, y: p.y});
    return true;
  }

  // An unopened cabinet is a loaded demonstration, never a source of idle income.
  prime() {
    const rest = [[58, 125, 157, 195], [128, 157, 187], [103, 166, 198]];
    for (const [i, row] of this.board.rows.entries()) {
      rest[i].forEach((x, j) => {
        const lucky = i === 1 && j === 1;
        const coin = this.mint({base: this.bonus.worth * (lucky ? 5 : 1), r: lucky ? 19 : R});
        coin.vx = coin.vy = coin.spin = 0;
        coin.x = slot(row, x);
        coin.flip = [.13, .58, .28, .87][(j + i) % 4];
        coin.angle = .52 * (this.random() - .5);
        coin.slide = (i === 0 && j === 2) || (i === 1 && j === 0) || (i === 2 && j === 1);
        coin.flat = Number(coin.slide);
        coin.y = row.y - halfHeight(coin);
        coin.floor = i;
      });
    }
    // Leave two coins partway through a drop, ready to move on the first tap.
    Object.assign(this.coins[0], {x: this.board.pipe, y: 84, floor: -1, angle: -.2});
    Object.assign(this.coins[3], {x: slot(this.board.rows[0], 289), y: 163, floor: -1, vx: 116 * this.board.rows[0].dir, flip: 1.04, angle: .67});
  }

  credit(gold) {
    this.run.gold = Math.min(1e90, this.run.gold + gold);
    this.run.earned = Math.min(1e90, this.run.earned + gold);
  }

  // Coins in the air resume exactly where they were. Away time pays gold for the
  // auto drop only, and never clears a stage or a vault the player hasn't seen.
  away(seconds) {
    if (!this.ever.started || !this.bonus.rate || !Number.isFinite(seconds) || seconds <= 0) return 0;
    const gold = Math.floor(this.income() * Math.min(seconds, this.bonus.hours * 3600) * this.bonus.away);
    if (gold) this.credit(gold);
    return gold;
  }

  // ---- Time ---------------------------------------------------------------
  // All machinery advances in small fixed increments, even on a slow display.
  advance(seconds) {
    if (seconds < 0 || !Number.isFinite(seconds)) return;
    this.remainder += seconds;
    while (this.remainder + 1e-10 >= STEP) {
      this.tick();
      this.remainder -= STEP;
    }
  }

  tick() {
    this.clock += STEP;
    const {ever, run} = this;
    if (!ever.started) return;
    run.time += STEP;
    run.stageTime += STEP;
    ever.time += STEP;
    let b = this.bonus;
    if (ever.autoBuy && b.mechanic && (run.buyTime += STEP) >= b.mechanic) {
      run.buyTime = 0;
      const next = this.cheapest();
      if (next.canBuy) this.buy(next.key, true);
      b = this.bonus;
    }
    this.feed(b);
    if (this.shift) this.turn();
    else {
      this.machinery(b);
      this.oink(b);
      if (this.board.vault) run.progress *= Math.exp(-STEP / b.drain);
    }
    if (this.pins.length) {
      this.orbit = (this.orbit + STEP * 1.8) % (2 * Math.PI);
      this.movePins();
    }
    this.pace -= this.pace * STEP / 9;
    if (this.coins.length) this.simulate(b);
    if (!this.shift && run.progress >= this.goal) this.clear();
    if (!this.shift && !this.stuck && this.board.vault && run.stageTime > 75 && this.income(.6) * b.drain < this.goal * .8) {
      this.stuck = true;
      this.events.push({type: 'stuck'});
    }
  }

  feed(b) {
    const {run} = this, l = this.loading, room = b.capacity - (l?.n ?? 0);
    if (run.hopper < room) run.hopper = Math.min(room, run.hopper + b.refill * STEP);
    if (!l) return;
    l.t += STEP;
    if (l.n >= b.capacity) { l.full += STEP; return; }
    const due = 1 + Math.floor(Math.max(0, l.t - .13) / (LOAD_TIME - .13) * (b.capacity - 1) + 1e-9);
    if (l.n < due || !l.n) this.load();
  }

  machinery(b) {
    const {run} = this;
    if (b.rate) {
      // Past the spout's top speed, extra coins leave in stacks.
      const pile = Math.max(1, b.rate * b.drops / SPOUT);
      run.autoTime += b.rate / pile * STEP;
      if (run.autoTime >= 1 - 1e-10) {
        run.autoTime = Math.max(0, run.autoTime - 1);
        run.stack += pile;
        const stack = Math.floor(run.stack + 1e-9);
        run.stack = Math.max(0, run.stack - stack);
        this.drop(stack);
      }
    }
    if (b.storm && (run.storm += STEP) >= b.storm) { run.storm = 0; this.rain('storm'); }
    if (run.shower > 0 && --run.showerTicks <= 0) {
      run.showerTicks = 8;
      this.mint({base: b.worth * Math.max(4, b.rate * b.drops * 1.5), r: 17, x: 38 + this.random() * 324});
      run.shower--;
    }
    if (b.blade) run.bladeTime = (run.bladeTime + STEP) % (BLADE_TIME * 420);
    for (const q of this.queue) q.t -= STEP;
    while (this.queue.length && this.queue[0].t <= 0) this.mint(this.queue.shift());
    for (const q of this.returning) q.t -= STEP;
    while (this.returning.length && this.returning[0].t <= 0) this.mint(this.returning.shift());
    for (let i = 0; i < 3; i++) {
      const row = this.board.rows[i], last = this.phase[i];
      this.phase[i] = (last + STEP * this.speed(i) / PERIOD[row.type]) % 1;
      if (last > this.phase[i] && row.type !== 'belt') {
        this.events.push({type: 'pulse', i});
        if (row.type === 'speaker' && b.beat) this.beat(i, b);
      }
    }
  }
  // Every coin over a boom box gains from the size of the crowd.
  beat(i, b) {
    const row = this.board.rows[i];
    const crowd = this.coins.filter(c => slot(row, c.x) <= row.width && c.y < row.y + 4 && c.y > row.y - 105);
    if (!crowd.length) return;
    const gain = 1 + b.beat * Math.min(20, crowd.length);
    for (const c of crowd) c.mult *= gain;
    this.events.push({type: 'beat', i, size: crowd.length});
  }

  // ---- Stages -------------------------------------------------------------
  clear() {
    const {run, ever} = this, from = run.stage;
    let capsules = 0, vault = 0, ingots = 0, first = false;
    do {
      run.progress -= goalFor(run.stage);
      if (hasCapsule(run.stage)) { run.capsules++; capsules++; }
      if (isVault(run.stage)) {
        vault = run.stage / 5;
        first = vault > ever.vault;
        // The first time a vault ever opens, it pays twice.
        ingots = ingotsFor(vault) * (first ? 2 : 1);
        ever.vault = Math.max(ever.vault, vault);
        run.vaults++;
        run.ingots += ingots;
      }
      ever.best = Math.max(ever.best, run.stage);
      run.stage++;
    } while (!vault && run.progress >= goalFor(run.stage));
    run.progress = Math.max(0, run.progress);
    run.stageTime = 0;
    this.stuck = false;
    this.goal = goalFor(run.stage);
    this.shift = {t: 0, out: vault ? VAULT_FOLD : FOLD, swapped: false, vault: vault > 0};
    this.events.push({type: 'clear', from, stage: run.stage, capsules, vault, ingots, first});
    if (vault * 5 === FINALE) ever.finished = true;
  }
  turn() {
    const s = this.shift;
    s.t += STEP;
    if (!s.swapped && s.t >= s.out) {
      s.swapped = true;
      this.refresh();
      this.events.push({type: 'stage', stage: this.run.stage});
    }
    if (s.t >= s.out + UNFOLD) {
      this.shift = null;
      // Free anything the new floors closed on.
      for (const c of this.coins) {
        c.floor = -1;
        for (const row of this.board.rows) {
          if (slot(row, c.x) < row.width && c.y > row.y - halfHeight(c) && c.y < row.y + 45) c.y = row.y - halfHeight(c);
        }
      }
    }
  }

  // ---- Physics ------------------------------------------------------------
  simulate(b) {
    const {coins, board, solid} = this;
    for (const c of coins) {
      c.age += STEP;
      // Some coins settle on a face and slide. Hold the bottom at the surface
      // while tipping, then let gravity and angular momentum take over at the lip.
      if (c.slide) {
        const h = halfHeight(c);
        if (c.floor >= 0) c.flat = Math.min(1, c.flat + STEP * 9);
        else if (Math.abs(c.vy) > 125) c.flat = Math.max(0, c.flat - STEP * 5.5);
        c.y += h - halfHeight(c);
      }
      c.vy += GRAVITY * STEP;
      c.x += c.vx * STEP;
      c.y += c.vy * STEP;
      c.angle = (c.angle + c.spin * STEP) % (2 * Math.PI);
      if (c.floor === -1) c.flip = (c.flip + STEP * (4.5 + .02 * Math.abs(c.spin)) * heft(c)) % (2 * Math.PI);
      else c.flip *= .96;
    }

    // Each collision transfers normal momentum and separates overlapping coins.
    // A little depth in the tray lets the round faces partly overlap.
    for (let i = 0; i < coins.length; i++) {
      const a = coins[i];
      for (let j = i + 1; j < coins.length; j++) {
        const o = coins[j], reach = .893 * (a.r + o.r);
        let dx = o.x - a.x, dy = o.y - a.y;
        if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
        dy *= (a.r + o.r) / (halfHeight(a) + halfHeight(o));
        if (Math.abs(dx) < .01) dx = (i % 2 === 0 ? -1 : 1) * .08;
        const dist2 = dx * dx + dy * dy;
        if (dist2 >= reach * reach) continue;
        const d = Math.sqrt(dist2), nx = dx / d, ny = dy / d;
        const overlap = Math.min(5, (reach - d) * .36);
        // A loaded coin shoulders small change aside.
        const share = 2 * o.r * o.r / (a.r * a.r + o.r * o.r), rest = 2 - share;
        a.x -= nx * overlap * share; o.x += nx * overlap * rest;
        if (a.floor === -1 || ny > 0) a.y -= ny * overlap * share;
        if (o.floor === -1 || ny < 0) o.y += ny * overlap * rest;
        const speed = (a.vx - o.vx) * nx + (a.vy - o.vy) * ny;
        if (speed > 0) {
          const impulse = speed * .54;
          a.vx -= nx * impulse * share; o.vx += nx * impulse * rest;
          a.vy -= ny * impulse * share; o.vy += ny * impulse * rest;
        }
      }
    }

    for (let j = coins.length - 1; j >= 0; j--) {
      const c = coins[j];
      if (c.x < c.r || c.x > WIDTH - c.r) {
        c.x = clamp(c.x, c.r, WIDTH - c.r);
        c.vx = (c.x === c.r ? 1 : -1) * Math.abs(c.vx) * .35;
        c.spin *= -.5;
      }
      const lastFloor = c.floor;
      c.floor = -1;
      if (solid) {
        for (const pin of this.pins) this.bump(c, pin, b);
        for (let i = 0; i < 3; i++) this.shelve(c, board.rows[i], i, lastFloor, b);
      }
      c.vx = clamp(c.vx, -590, 590);
      c.vy = clamp(c.vy, -420, 850);
      if (c.y + halfHeight(c) >= GRIND) {
        coins.splice(j, 1);
        this.grind(c, b);
      }
    }
  }

  bump(c, pin, b) {
    const mask = 1 << (pin.i + 3);
    if (c.hits & mask) return;
    const dx = c.x - pin.x, dy = c.y - pin.y;
    if (dx * dx + dy * dy >= (17 + halfHeight(c)) ** 2) return;
    // Spring away from the star. A crossing counts once, even if the coin bounces back through.
    c.hits |= mask;
    c.vx = (dx < 0 ? -1 : 1) * 270 * heft(c);
    c.vy = (dy < 0 ? -165 : 220) * heft(c);
    c.spin = -c.vx / c.r;
    c.mult *= b.star;
    c.r = Math.min(BIG + 2, c.r * 1.1);
    c.glow = Math.min(3, c.glow + 1);
    this.events.push({type: 'bump', x: pin.x, y: pin.y, i: pin.i});
  }

  shelve(c, row, i, lastFloor, b) {
    const x = slot(row, c.x);
    if (c.y > row.y + 4) {
      // Keep big coins from sliding down through the end of a shelf.
      if (c.y < row.y + 40 && x < row.width + c.r * .55 && x > row.width - 12 && c.r > R) {
        c.x = slot(row, Math.min(row.width + c.r * .55, x + 3));
        c.vx = row.dir * Math.max(row.dir * c.vx, 26);
      }
      return;
    }
    if (c.y < row.y - c.r - 46 || x > row.width) return;
    if (c.y + halfHeight(c) >= row.y && c.vy >= 0) {
      if (lastFloor !== i && c.vy > 220) {
        this.events.push({type: 'bounce', i, x: c.x, y: row.y, r: c.r});
        c.vy = -Math.min(145, c.vy * .235) * heft(c);
        c.spin = (this.random() - .5) * 8;
      } else {
        c.floor = i;
        c.vy = 0;
      }
      c.y = row.y - halfHeight(c);
      if (!(c.hits & (1 << i))) {
        c.hits |= 1 << i;
        if (b.floors[i]) {
          c.plus += b.floors[i];
          this.events.push({type: 'stamp', x: c.x, y: c.y});
        }
        if (row.type === 'belt') c.mult *= 1 + b.grip;
      }
    }
    this.drive(c, row, i, x, b);
  }

  // One roll per coin per floor.
  chance(c, i, odds) {
    const mask = 1 << (i + 6);
    if (!odds || c.hits & mask) return false;
    c.hits |= mask;
    return this.random() < odds;
  }

  drive(c, row, i, x, b) {
    const speed = this.speed(i), phase = this.phase[i], dir = row.dir, light = heft(c);
    const resting = c.floor === i;
    if (row.type === 'belt') {
      if (resting) {
        c.vx += (dir * 255 * speed - c.vx) * .18;
        c.spin += (c.vx / c.r * (.55 - c.flat * .52) - c.spin) * .18;
      }
      return;
    }
    if (resting) {
      c.vx *= c.r > 20 ? .974 : .956;
      c.spin = c.vx / c.r;
    }
    if (row.type === 'punch') {
      if (c.y < row.y - c.r - 35) return;
      const front = punchX(row.width, phase);
      // The scissor linkage is behind the coins. A coin that lands behind an
      // extended glove stays on the shelf until the next outward stroke.
      if (phase < .23 && x >= front - 24 && x < front + c.r) {
        c.x = slot(row, Math.min(x + 24, front + c.r));
        c.vx = dir * Math.max(365 * light, dir * c.vx);
        if (resting) {
          c.vy = -85;
          c.spin = -dir * 7;
        }
        if (this.chance(c, i, b.knock)) {
          c.mult *= KNOCKOUT;
          c.glow = Math.min(3, c.glow + 1);
          c.vx = dir * 520 * light;
          c.vy = -190;
          this.events.push({type: 'knockout', x: c.x, y: c.y, i});
        }
      } else if (x < 65 + c.r) {
        c.x = slot(row, Math.min(x + 5, 65 + c.r));
        c.vx = dir * Math.max(85, dir * c.vx);
      }
      return;
    }
    if (x < 45 + c.r) {
      c.x = slot(row, Math.min(x + 5, 45 + c.r));
      c.vx = dir * 50;
    }
    if (row.type === 'fan') {
      const wind = (phase < .43 ? 1 : .14) * speed * light;
      c.vx += dir * 33 * wind;
      c.spin += dir * .35 * wind;
      if (phase < .43 && this.chance(c, i, b.gust)) {
        c.mult *= 2;
        c.stack *= 2;
        this.events.push({type: 'double', x: c.x, y: c.y});
      }
    } else if (phase < .24 && resting && dir * c.vx < 180) {
      c.vx = dir * (340 + 45 * speed) * light;
      c.vy = -285 * light;
      c.spin = -dir * 9;
    }
  }

  grind(c, b) {
    const {run, ever} = this;
    const blade = clamp(Math.floor(c.x * 7 / WIDTH), 0, 6), golden = blade === this.golden;
    const gold = c.base * (1 + c.plus) * c.mult * (golden ? b.blade : 1);
    this.credit(gold);
    // Coins still falling between stages count towards the next goal.
    run.progress += gold;
    this.pace += gold / 9;
    ever.ground += c.stack;
    const again = b.encore > 0 && this.random() < b.encore;
    if (again) {
      this.returning.push({t: .7, base: c.base * 2, r: Math.min(BIG, c.r * 1.2), hand: false, perfect: false, encore: c.encore + 1});
    }
    this.events.push({type: 'grind', x: c.x, amount: gold, r: c.r, metal: c.metal, blade, golden, glow: c.glow, hand: c.hand === true, again,
      stack: c.stack, angle: c.angle});
  }
}

export const PERIOD = {belt: 1, punch: 1.45, fan: 1.2, speaker: 1.31};
export function punchX(width, phase) {
  const reach = phase < .2 ? 1 - (1 - phase / .2) ** 2
    : phase < .23 ? 1 : Math.max(0, 1 - (phase - .23) / .35) ** 2;
  return 65 + (width - 72) * reach;
}
