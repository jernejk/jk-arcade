/** Classic rules: prices, pay, ripening and the consolidation pick. Pure, no DOM, no physics. */

import { findMergePair, MAX_TIER, padMul, TIER_PAY } from './economy.js';

/** Most coins the board ever holds. */
export const CLASSIC_CAP = 50;
/** The lid closes at the cap and opens again at this count or fewer. */
export const LID_REOPEN = 40;
/** Seconds on the board before the clock may merge a coin. */
export const RIPE_AGE = 10;
/** The consolidation clock is idle below this many coins. */
export const MERGE_SOFT = 8;
/** Merges per second are `coins / MERGE_K` once the board holds MERGE_SOFT or more. */
export const MERGE_K = 160;
/** Seconds between merges while the lid is shut. */
export const LID_MERGE_EVERY = 1.5;
/** The clock's accumulator never holds more than this many merges. */
export const MERGE_ACC_CAP = 1.5;
/** A coin that has not paid for this long is lifted back to the launcher. */
export const LIFT_AFTER = 2.0;
/** Lift tokens refilled per second; the bucket holds at most this many. */
export const LIFT_RATE = 6;
/**
 * Each pad bought in this well multiplies every hit in the well by (1 + PAD_BONUS).
 * Compounding keeps every pad the same visible step: an additive +25% would make the
 * fourth pad only +14% and the fifth +12.5%.
 */
export const PAD_BONUS = 0.3;
/** Seconds the chosen pair glows before it slides together. */
export const TELEGRAPH = 0.6;
/** Seconds of the slide itself. */
export const SLIDE = 0.35;
/** Tap reach in world pixels, and the most taps that count in one second. */
export const TAP_RADIUS = 48;
export const TAP_RATE = 5;
/** Hopper levels run 0..HOPPER_MAX. */
export const HOPPER_MAX = 9;

/** Clinks earned in this well to open the next one. Tuned for 2–4 minutes a well. */
export const CLASSIC_GOALS = [15000, 100000, 450000, 3000000, 7500000, 30000000, 75000000, 200000000];

/**
 * Pad price as a share of this well's goal, by pads already bought in this well, Tin Cup to
 * Verdigris Rail. Those wells have at most three pads to buy.
 */
export const PAD_FRACTIONS = [0.02, 0.12, 0.3];
/** From this well on (Fan Mill), pads use LATE_PAD_FRACTIONS. */
export const LATE_PAD_FROM = 4;
/**
 * Late wells open with every pad reset, and the base tier stops rising after Gem Vault, so a well's
 * income starts low against its goal. These gentler shares keep the next pad within about half a
 * minute of income; at 12%/30%/50%/70% a pad-saving player waited 40s and more.
 */
export const LATE_PAD_FRACTIONS = [0.02, 0.06, 0.1, 0.14, 0.18];

function padFractions(level) {
  return level >= LATE_PAD_FROM ? LATE_PAD_FRACTIONS : PAD_FRACTIONS;
}

export function classicGoal(level) {
  if (level < CLASSIC_GOALS.length) return CLASSIC_GOALS[level];
  const loop = level - CLASSIC_GOALS.length + 1;
  return Math.round(CLASSIC_GOALS[CLASSIC_GOALS.length - 1] * 3 ** loop);
}

/** Coins bought at the opening step, COIN_STEP each. Every policy has bought 17–18 by 5:00. */
export const COIN_EARLY = 20;
/** Price step per coin over the opening. */
export const COIN_STEP = 1.45;
/**
 * Price step per coin after COIN_EARLY. At ×1.45 all the way, coin 40 cost about 59m and Crown Well
 * went 30–50s between buys; late coins add little income to a crowded board, so a gentle step keeps
 * one affordable every half minute without speeding the wells up.
 */
export const COIN_LATE_STEP = 1.12;

/**
 * `k` is every coin bought over the whole run. Merges never lower it.
 * `30 × 1.45^k` up to k = 20, then `30 × 1.45^20 × 1.12^(k − 20)`.
 */
export function classicCoinPrice(k) {
  const n = Math.max(0, k | 0);
  const early = Math.min(n, COIN_EARLY);
  return Math.round(30 * COIN_STEP ** early * COIN_LATE_STEP ** (n - early));
}

/** Hopper levels priced at the 2.4 step; later levels use HOPPER_LATE_STEP. */
export const HOPPER_EARLY = 5;
/** At ×2.4 throughout, a hopper-saving player waited 31s for levels 6 and 8. */
export const HOPPER_LATE_STEP = 2.0;

/** Price of the next Hopper level, or null once it is maxed: `100 × 2.4^h` to h = 5, then ×2 a level. */
export function classicHopperPrice(h) {
  const level = Math.max(0, h | 0);
  if (level >= HOPPER_MAX) return null;
  const early = Math.min(level, HOPPER_EARLY);
  return Math.round(100 * 2.4 ** early * HOPPER_LATE_STEP ** (level - early));
}

/** Seconds between free drips at Hopper level `h`. */
export function dripEvery(h) {
  return Math.max(1, 6 * 0.82 ** Math.max(0, h | 0));
}

/** Price of pad `n` (pads already bought in this well), or null when the fractions run out. */
export function classicPadPrice(level, n) {
  const i = Math.max(0, n | 0);
  const fractions = padFractions(level);
  if (i >= fractions.length) return null;
  return Math.round(classicGoal(level) * fractions[i]);
}

/** Tier that bought and dripped coins arrive at in this well. */
export function baseTier(level) {
  return Math.min(Math.max(0, level | 0), 5);
}

/** Exact value of one Classic hit, before rounding. `pads` is how many pads were bought in this well. */
export function classicHitExact(tier, pad, pads) {
  const base = TIER_PAY[tier];
  if (base == null) throw new Error('bad tier ' + tier);
  return base * padMul(pad) * padBonus(pads);
}

/** Multiplier from the pads bought in this well. */
export function padBonus(pads) {
  return (1 + PAD_BONUS) ** Math.max(0, pads | 0);
}

/** One Classic hit, rounded the way a label shows it. */
export function classicHit(tier, pad, pads) {
  return Math.round(classicHitExact(tier, pad, pads));
}

export function isRipe(coin) {
  return (coin.age ?? RIPE_AGE) >= RIPE_AGE;
}

/** Lowest tier with two ripe coins, then the closest two of that tier. Melding coins are skipped. */
export function pickRipePair(coins) {
  const ripe = [];
  for (const coin of coins) if (!coin.melding && isRipe(coin)) ripe.push(coin);
  const pair = findMergePair(ripe);
  if (!pair) return null;
  return { a: ripe[pair.i], b: ripe[pair.j], tier: pair.tier, result: pair.result };
}

/** Lowest pair of any age. Only Add Coin at the cap uses this. */
export function pickAnyPair(coins) {
  const live = coins.filter((coin) => !coin.melding);
  const pair = findMergePair(live);
  if (!pair) return null;
  return { a: live[pair.i], b: live[pair.j], tier: pair.tier, result: pair.result };
}

/** Nub-equivalent value of a roster: Σ 2^tier. A merge conserves it exactly. */
export function nubValue(coins) {
  let sum = 0;
  for (const coin of coins) sum += 2 ** coin.tier;
  return sum;
}

/** Pay-per-hit of a roster before pads: Σ 3^tier. */
export function hitValueSum(coins) {
  let sum = 0;
  for (const coin of coins) sum += TIER_PAY[coin.tier];
  return sum;
}

export function classicRoster(state) {
  return state.coins.length;
}

/** True when the board is full and no pair below Opal exists to make room. */
export function classicBoardLocked(state) {
  if (classicRoster(state) < CLASSIC_CAP) return false;
  return !state.coins.some((a, i) => a.tier < MAX_TIER && state.coins.some((b, j) => j !== i && b.tier === a.tier));
}

/**
 * Price of a Classic action. `slots` is how many pad slots the well has.
 * Returns null when the action is unavailable (ALL PADS, MAX, or a locked board).
 */
export function classicQuote(state, action, slots) {
  if (action === 'coin') {
    if (classicBoardLocked(state)) return null;
    return { money: classicCoinPrice(state.coinsBought), glints: 0 };
  }
  if (action === 'hopper') {
    const price = classicHopperPrice(state.hopper || 0);
    return price == null ? null : { money: price, glints: 0 };
  }
  if (action === 'pad') {
    if (slots != null && 1 + state.padsBought >= slots) return null;
    const price = classicPadPrice(state.level, state.padsBought);
    return price == null ? null : { money: price, glints: 0 };
  }
  return null;
}

/**
 * Spends the wallet for a Classic action. The session places the coin.
 * Returns `{ ok, reason }`, plus `coin: { id, tier }` for Add Coin.
 */
export function classicPurchase(state, action, slots) {
  const cost = classicQuote(state, action, slots);
  if (!cost) {
    if (action === 'coin') return { ok: false, reason: 'full' };
    if (action === 'pad') return { ok: false, reason: 'full' };
    if (action === 'hopper') return { ok: false, reason: 'max' };
    return { ok: false, reason: 'action' };
  }
  if (state.money < cost.money) return { ok: false, reason: 'afford' };
  state.money -= cost.money;
  if (action === 'coin') {
    state.coinsBought += 1;
    return { ok: true, price: cost.money, coin: { id: state.nextId++, tier: baseTier(state.level) } };
  }
  if (action === 'hopper') {
    state.hopper = (state.hopper || 0) + 1;
    return { ok: true, price: cost.money };
  }
  state.padsBought += 1;
  return { ok: true, price: cost.money };
}
