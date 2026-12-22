// Every price, goal and bonus in one place. Nothing here moves or draws, so the
// balance test can play through months of factory runs in a few seconds.
export const FINALE = 100, DISTRICT = 5;
export const UPGRADES = ['auto', 'value', 'press', 'top', 'middle', 'bottom'];
export const FLOORS = ['top', 'middle', 'bottom'];
export const DEVICES = {belt: 'Conveyor', punch: 'Puncher', fan: 'Blower', speaker: 'Boom box'};

// ---- Numbers -------------------------------------------------------------
const units = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td'];
// `extra` decimals tell close numbers apart, and shorten 1,824 to 1.82K.
export function compact(n, extra) {
  if (!Number.isFinite(n)) return '∞';
  if (n < (extra === undefined ? 10000 : 1000)) return (n < 10 && n % 1 > .04 ? Math.round(n * 10) / 10 : Math.floor(n + 1e-6)).toLocaleString('en-US');
  let power = Math.floor(Math.log10(n) / 3 + 1e-9);
  if (power >= units.length) {
    const e = Math.floor(Math.log10(n) + 1e-9);
    return (Math.floor(n / 10 ** e * 100 + 1e-6) / 100) + 'e' + e;
  }
  const scaled = n / 1000 ** power, digits = 10 ** ((scaled < 100) + (extra ?? 0));
  // A narrow space keeps 5 Oc from reading as fifty.
  return (Math.floor(scaled * digits + 1e-6) / digits) + (power > 4 ? '\u202f' : '') + units[power];
}
const tidy = n => {
  // Prices and goals read better with two or three meaningful figures.
  const step = 10 ** Math.max(0, Math.floor(Math.log10(n)) - (n < 1000 ? 1 : 2));
  return Math.round(n / step) * step;
};
export const percent = x => Math.round(x * 100) + '%';
const times = x => '×' + (x >= 1000 ? compact(x) : Math.round(x * 100) / 100);

// ---- Stages and vaults ---------------------------------------------------
// Each fifth stage is a vault. Its meter drains in proportion to how full it is,
// so an underpowered factory settles below the line instead of creeping past it.
export const isVault = stage => stage % DISTRICT === 0;
export const DRAIN = 100;
const opening = [60, 300, 1100, 3400, 9000];
export function goalFor(stage) {
  if (stage <= opening.length) return opening[stage - 1];
  return tidy(9000 * 1.82 ** (stage - 5) * (stage / 5) ** 2.6);
}
export const VAULTS = ['Penny', 'Sixpence', 'Harbour', 'Clocktower', 'Orchard', 'Lantern', 'Foundry', 'Canyon', 'Jetstream',
  'Midnight', 'Turbine', 'Crown', 'Glacier', 'Nebula', 'Thunder', 'Emerald', 'Obsidian', 'Aurora', 'Sovereign', 'Royal Mint'];
export const vaultName = number => VAULTS[(number - 1) % VAULTS.length] + (number === VAULTS.length ? '' : ' Vault');
export const ingotsFor = number => Math.round(3 * 1.48 ** (number - 1));
export const hasCapsule = stage => [1, 3, 0].includes(stage % DISTRICT);

// ---- Upgrades bought with gold, kept until the next melt down ------------
export const MILESTONE = 10;
const steps = level => 2 ** Math.floor(level / MILESTONE);
export const rateAt = level => level ? Math.round((.5 + .3 * (level - 1)) * 10) / 10 : 0;
export const valueAt = level => (1 + level) * steps(level);
export const powerAt = level => (100 + 15 * level) / 100;
export const floorAt = level => .25 * level * steps(level);
const prices = {auto: [20, 2.2], value: [30, 1.6], press: [60, 2.2], top: [45, 1.6], middle: [75, 1.6], bottom: [125, 1.6]};
export const priceOf = (key, level, discount = 1) => Math.max(1, tidy(prices[key][0] * prices[key][1] ** level * discount));

// ---- The press -----------------------------------------------------------
export const HOPPER = 8, REFILL = 1, LOAD_TIME = .7, WINDOW = .34, SHOWER_PERFECTS = 5;
// Each coin in a strike lifts the worth of the whole coin, so patience beats mashing.
export const strikeWorth = coins => coins * (1 + .15 * (coins - 1));
export const perfectBonus = streak => 1.5 * (1 + .1 * Math.min(5, Math.max(0, streak - 1)));

// ---- Stamps --------------------------------------------------------------
export const STAMPS = [
  {name: 'Star', stage: 0, perk: 'All coins are worth 20% more.'},
  {name: 'Sun', stage: 5, perk: 'Earn twice as much gold while you’re away.'},
  {name: 'Anchor', stage: 10, perk: 'Coins you drop by hand are worth 50% more.'},
  {name: 'Bell', stage: 15, perk: 'Coin showers are twice as long.'},
  {name: 'Leaf', stage: 20, perk: 'Upgrades cost 35% less.'},
  {name: 'Bloom', stage: 25, perk: 'Floors add 50% more to each coin.'},
  {name: 'Bolt', stage: 30, perk: 'Auto drop runs 50% faster.'},
  {name: 'Diamond', stage: 40, perk: 'Lucky coins are worth twice as much.'},
  {name: 'Wing', stage: 50, perk: '10% of coins fly back up, twice as big.'},
  {name: 'Heart', stage: 60, perk: 'Keep two gadgets when you melt down.'},
  {name: 'Moon', stage: 70, perk: 'Vaults drain 40% slower.'},
  {name: 'Gear', stage: 80, perk: 'Start each run with 4 extra capsules.'},
  {name: 'Crown', stage: 100, perk: 'Melt down for 50% more ingots.'},
];
const stampIndex = Object.fromEntries(STAMPS.map((s, i) => [s.name.toLowerCase(), i]));
export const hasStamp = (run, name) => run.stamp === stampIndex[name];

// ---- Gadgets drafted from capsules, kept until the next melt down --------
export const TOP_LEVEL = 5;
const where = floors => {
  const names = floors.map(i => FLOORS[i]);
  return names.length === 3 ? 'all three floors' : 'your ' + names.join(' and ') + ' floor' + (names.length > 1 ? 's' : '');
};
const fits = [1, 1, 2, 2, 3];
const at = list => level => level ? list[Math.min(level, list.length) - 1] : 0;
const table = {
  knock: at([.2, .28, .28, .36, .36]), grip: at([.3, .4, .4, .5, .5]), gust: at([.33, .4, .4, .5, .5]), beat: at([.025, .035, .035, .045, .045]),
  star: at([1.5, 1.75, 1.75, 2, 2]), starCount: at([1, 1, 2, 2, 3]), blade: at([2, 3, 4, 6, 8]), encore: at([.1, .16, .22, .28, .33]),
  luckyEvery: at([8, 7, 6, 5, 4]), luckyWorth: at([6, 8, 10, 12, 15]), hammer: at([1.5, 2, 2.75, 3.75, 5]), kick: at([2, 3, 4, 5, 6]),
  oil: at([1.25, 1.55, 1.9, 2.4, 3]), storm: at([30, 18, 12, 8, 5]), haggle: at([.3, .45, .58, .68, .76]), pick: at([1.35, 1.8, 2.4, 3.2, 4.2]),
};
export const KNOCKOUT = 3, STAR = 1.5, LUCKY_EVERY = 10, LUCKY_WORTH = 5, BLADE_TIME = 6;
export const POLISH = .1;
export const GADGETS = {
  boxing: {name: 'Boxing coach', device: 'punch',
    text: (l, f) => (f.length ? 'Fits a puncher on ' + where(f) + '. ' : '') + percent(table.knock(l)) + ' of punched coins are knocked out for ×3.'},
  belts: {name: 'Grippy belts', device: 'belt',
    text: (l, f) => (f.length ? 'Fits a conveyor on ' + where(f) + '. ' : '') + 'Coins that ride a conveyor are worth ' + percent(table.grip(l)) + ' more.'},
  wind: {name: 'Wind tunnel', device: 'fan',
    text: (l, f) => (f.length ? 'Fits a blower on ' + where(f) + '. ' : '') + percent(table.gust(l)) + ' of blown coins double up.'},
  bass: {name: 'Big beat', device: 'speaker',
    text: (l, f) => (f.length ? 'Fits a boom box on ' + where(f) + '. ' : '') + 'Each beat adds ' + Math.round(table.beat(l) * 1000) / 10 + '% for every coin on that floor.'},
  stars: {name: 'Star catcher',
    text: l => 'Adds ' + table.starCount(l) + (table.starCount(l) > 1 ? ' stars' : ' star') + ' to every factory. Coins that hit a star are worth ' + times(table.star(l)) + '.'},
  blade: {name: 'Golden blade', text: l => 'One grinder blade turns gold and pays ' + times(table.blade(l)) + '. It moves every 6 seconds.'},
  encore: {name: 'Encore', text: l => percent(table.encore(l)) + ' of coins fly back up to the top, twice as big.'},
  lucky: {name: 'Lucky die', text: l => 'Every ' + table.luckyEvery(l) + 'th coin is a lucky one worth ' + times(table.luckyWorth(l)) + '.'},
  hammer: {name: 'Heavy hammer', text: l => 'Coins you drop by hand are worth ' + times(table.hammer(l)) + '.'},
  kick: {name: 'Kickback', text: l => 'A perfect strike puts ' + table.kick(l) + ' coins back in the hopper.'},
  oil: {name: 'Oil can', text: l => 'Auto drop runs ' + percent(table.oil(l) - 1) + ' faster.'},
  storm: {name: 'Storm battery', text: l => 'Sets off a coin shower every ' + table.storm(l) + ' seconds.'},
  haggle: {name: 'Haggler', text: l => 'Upgrades cost ' + percent(table.haggle(l)) + ' less.'},
  pick: {name: 'Lock pick', text: l => 'Vaults drain ' + percent(1 - 1 / table.pick(l)) + ' slower.'},
};
export const POLISH_CARD = {name: 'Polish', text: () => 'All coins are worth 10% more. Takes no slot.'};
export const fittedAt = level => fits[level - 1] ?? 0;
// The floors a machine gadget would claim. Another gadget never loses its floor.
const order = [1, 2, 0];
export function claim(fitted, id, level) {
  const device = GADGETS[id].device;
  if (!device) return [];
  const mine = order.filter(i => fitted[i] === device);
  const free = order.filter(i => !fitted[i]);
  return [...mine, ...free].slice(0, fittedAt(level)).sort();
}

// ---- The workshop, bought with ingots and kept forever -------------------
export const NIGHTS = [2, 4, 8, 12, 18, 24];
export const DIVIDEND = .05;
export const WORKSHOP = {
  twin: {name: 'Twin drop', group: 'Press', max: 3, cost: [10, 7], text: l => l ? 'Each drop makes ' + (l + 1) + ' coins.' : 'Each drop makes one coin.'},
  hopper: {name: 'Deep hopper', group: 'Press', max: 6, cost: [6, 2.6], text: l => 'The hopper holds ' + (HOPPER + 2 * l) + ' coins.'},
  feed: {name: 'Quick feed', group: 'Press', max: 6, cost: [7, 2.7],
    text: l => l ? 'The hopper refills ' + percent(1.2 ** l - 1) + ' faster.' : 'The hopper refills one coin a second.'},
  steady: {name: 'Steady hands', group: 'Press', max: 4, cost: [11, 3.4],
    text: l => l ? 'You get ' + percent(.25 * l) + ' longer to land a perfect strike, and it pays ' + percent(.25 * l) + ' more.' : 'The normal perfect strike.'},
  alloy: {name: 'Strong alloy', group: 'Foundry', max: 200, cost: [4, 1.16], text: l => l ? 'Every coin is worth ' + times(1.5 ** l) + '.' : 'Plain coins.'},
  luck: {name: 'Lucky mint', group: 'Foundry', max: 4, cost: [17, 3.4], text: l => 'Every ' + (LUCKY_EVERY - l) + 'th coin is a lucky one.'},
  dividend: {name: 'Dividends', group: 'Foundry', max: 10, cost: [17, 2.2],
    text: l => l ? 'Each vault behind you makes every coin worth ' + percent(DIVIDEND * l) + ' more.' : 'Opened vaults pay nothing extra.'},
  furnace: {name: 'Hot furnace', group: 'Foundry', max: 10, cost: [20, 2.2], text: l => l ? 'Melt down for ' + percent(.15 * l) + ' more ingots.' : 'The normal number of ingots.'},
  spring: {name: 'Wound spring', group: 'Factory', max: 6, cost: [6, 2.6],
    text: l => l ? 'Auto drop starts each run at level ' + (2 * l) + '.' : 'Auto drop starts switched off.'},
  floors: {name: 'Fitted floors', group: 'Factory', max: 8, cost: [9, 2.5],
    text: l => 'All three floors start each run at level ' + (2 * l + 1) + '.'},
  mechanic: {name: 'Mechanic', group: 'Factory', max: 3, cost: [5, 9],
    text: l => ['Nobody buys upgrades for you.', 'A robot buys an upgrade every 3 seconds.', 'The robot buys an upgrade every second.', 'The robot buys upgrades the moment you can afford them.'][l]},
  head: {name: 'Head start', group: 'Factory', max: 18, cost: [25, 1.7],
    text: l => l ? 'Start each run at Stage ' + (DISTRICT * l + 1) + ' with its gold, capsules and ingots.' : 'Start each run at Stage 1.'},
  bracket: {name: 'Extra bracket', group: 'Office', max: 2, cost: [36, 9], text: l => 'Room for ' + (4 + l) + ' gadgets.'},
  choice: {name: 'Big capsules', group: 'Office', max: 2, cost: [25, 10], text: l => 'Choose from ' + (3 + l) + ' gadgets in each capsule.'},
  shelf: {name: 'Trophy shelf', group: 'Office', max: 4, cost: [12, 3.5], text: l => 'The gadget you keep comes back at level ' + (l + 1) + (l ? ' at most.' : '.')},
  night: {name: 'Night shift', group: 'Office', max: 5, cost: [5, 3], text: l => 'Auto drop earns gold for up to ' + NIGHTS[l] + ' hours while you’re away.'},
};
export const workPrice = (id, level) => Math.ceil(WORKSHOP[id].cost[0] * WORKSHOP[id].cost[1] ** level);

// ---- What a factory is worth, from its run and its workshop --------------
export class Bonuses {
  constructor(run, work) {
    const own = id => run.gadgets.find(g => g.id === id)?.level ?? 0;
    const stamp = name => hasStamp(run, name);
    this.own = own;
    this.rate = rateAt(run.levels[0]) * (own('oil') ? table.oil(own('oil')) : 1) * (stamp('bolt') ? 1.5 : 1);
    const vaults = Math.floor((run.stage - 1) / DISTRICT);
    this.worth = valueAt(run.levels[1]) * 1.5 ** work.alloy * (1 + DIVIDEND * work.dividend * vaults) * (1 + POLISH * run.polish) * (stamp('star') ? 1.2 : 1);
    this.floors = [0, 1, 2].map(i => floorAt(run.levels[i + 3]) * (stamp('bloom') ? 1.5 : 1));
    this.drops = 1 + work.twin;
    this.capacity = HOPPER + 2 * work.hopper;
    this.refill = REFILL * 1.2 ** work.feed;
    this.window = WINDOW * (1 + .25 * work.steady);
    this.perfect = 1 + .25 * work.steady;
    this.strike = powerAt(run.levels[2]) * (table.hammer(own('hammer')) || 1) * (stamp('anchor') ? 1.5 : 1);
    this.kick = table.kick(own('kick'));
    this.knock = table.knock(own('boxing'));
    this.grip = table.grip(own('belts'));
    this.gust = table.gust(own('wind'));
    this.beat = table.beat(own('bass'));
    this.star = table.star(own('stars')) || STAR;
    this.stars = table.starCount(own('stars'));
    this.blade = table.blade(own('blade'));
    this.encore = table.encore(own('encore')) + (stamp('wing') ? .1 : 0);
    this.luckyEvery = Math.max(3, (table.luckyEvery(own('lucky')) || LUCKY_EVERY) - work.luck);
    this.luckyWorth = (table.luckyWorth(own('lucky')) || LUCKY_WORTH) * (stamp('diamond') ? 2 : 1);
    this.storm = table.storm(own('storm'));
    this.shower = stamp('bell') ? 20 : 10;
    this.discount = (1 - table.haggle(own('haggle'))) * (stamp('leaf') ? .65 : 1);
    this.drain = DRAIN * (table.pick(own('pick')) || 1) / (stamp('moon') ? .6 : 1);
    this.slots = 4 + work.bracket;
    this.choices = 3 + work.choice;
    this.ingots = (1 + .15 * work.furnace) * (stamp('crown') ? 1.5 : 1);
    this.mechanic = [0, 3, 1, .2][work.mechanic];
    this.hours = NIGHTS[work.night];
    this.away = stamp('sun') ? 2 : 1;
  }
}
