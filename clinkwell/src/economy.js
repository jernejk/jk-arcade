/** Clinkwell's wallet, tiers, and upgrade rules. No DOM, no physics. */

export const TIERS = [
  { id: 'nub', name: 'Nub', metal: 'Copper', pay: 1 },
  { id: 'disc', name: 'Disc', metal: 'Tin', pay: 3 },
  { id: 'slug', name: 'Slug', metal: 'Brass', pay: 9 },
  { id: 'washer', name: 'Washer', metal: 'Silver', pay: 27 },
  { id: 'crown', name: 'Crown', metal: 'Gold', pay: 81 },
  { id: 'ring', name: 'Ring', metal: 'Platinum', pay: 243 },
  { id: 'chip', name: 'Chip', metal: 'Emerald', pay: 729 },
  { id: 'cab', name: 'Cab', metal: 'Ruby', pay: 2187 },
  { id: 'star', name: 'Star', metal: 'Sapphire', pay: 6561 },
  { id: 'opal', name: 'Opal', metal: 'Opal', pay: 19683 },
];

export const MAX_TIER = TIERS.length - 1;
export const TIER_PAY = TIERS.map((t) => t.pay);
export const COIN_CAP = 160;

export const GOALS = [500, 6000, 28000, 120000, 500000, 2000000, 8000000, 30000000];

export function coinPrice(n) {
  return Math.round(25 * 1.38 ** n);
}
export function padPrice(n) {
  return Math.round(80 * 1.55 ** n);
}
export function mergePrice(n) {
  return Math.round(10 * 1.46 ** n);
}

/** Glints to mint `resultTier`. Tiers below chip are free of glints. */
export function glintCost(resultTier) {
  if (resultTier < 6) return 0;
  return 2 ** (resultTier - 5);
}

export function temperCost(rank) {
  return 8 * 2 ** rank;
}

export function goalFor(level) {
  if (level < GOALS.length) return GOALS[level];
  const loop = level - GOALS.length + 1;
  return Math.round(GOALS[GOALS.length - 1] * 3 ** loop);
}

export function padMul(kind) {
  if (kind === 'kiln') return 2;
  if (kind === 'vein') return 1.5;
  return 1;
}

export function chainMul(chain) {
  const steps = Math.min(8, Math.max(0, (chain | 0) - 1));
  return 1 + 0.25 * steps;
}

export function extraPads(padsBought, slotCount) {
  return Math.max(0, 1 + padsBought - slotCount);
}

export function ownedPads(state) {
  return 1 + state.padsBought;
}

/**
 * @param {{ tier: number, pad?: string, chain?: number, temper?: number, extraPads?: number }} hit
 */
export function hitValue(hit) {
  const base = TIER_PAY[hit.tier];
  if (base == null) throw new Error('bad tier ' + hit.tier);
  const temper = hit.temper ?? 0;
  const mult =
    padMul(hit.pad) *
    chainMul(hit.chain ?? 1) *
    (1 + 0.05 * (hit.extraPads ?? 0)) *
    (1 + 0.1 * temper);
  return {
    money: Math.round(base * mult + temper),
    glints: hit.pad === 'vein' && hit.tier >= 2 ? 1 : 0,
  };
}

export function freshState() {
  return {
    v: 1,
    money: 0,
    glints: 0,
    level: 0,
    levelEarned: 0,
    padsBought: 0,
    coinsBought: 0,
    mergesDone: 0,
    temper: 0,
    muted: false,
    nextId: 1,
    coins: [],
  };
}

/** Lowest tier that has a pair, and the closest two coins of that tier. */
export function findMergePair(coins) {
  const buckets = new Map();
  for (let i = 0; i < coins.length; i++) {
    const tier = coins[i].tier;
    if (tier >= MAX_TIER) continue;
    let list = buckets.get(tier);
    if (!list) buckets.set(tier, (list = []));
    list.push(i);
  }
  const tiers = [...buckets.keys()].sort((a, b) => a - b);
  for (const tier of tiers) {
    const idx = buckets.get(tier);
    if (idx.length < 2) continue;
    let bi = idx[0];
    let bj = idx[1];
    let best = Infinity;
    for (let a = 0; a < idx.length; a++) {
      for (let b = a + 1; b < idx.length; b++) {
        const ca = coins[idx[a]];
        const cb = coins[idx[b]];
        const d = (ca.x - cb.x) ** 2 + (ca.y - cb.y) ** 2;
        if (d < best) {
          best = d;
          bi = idx[a];
          bj = idx[b];
        }
      }
    }
    return { i: bi, j: bj, tier, result: tier + 1 };
  }
  return null;
}

export function quote(state, action) {
  if (action === 'coin') return { money: coinPrice(state.coinsBought), glints: 0 };
  if (action === 'pad') return { money: padPrice(state.padsBought), glints: 0 };
  if (action === 'temper') return { money: 0, glints: temperCost(state.temper) };
  if (action === 'merge') {
    const pair = findMergePair(state.coins);
    if (!pair) return null;
    return {
      money: mergePrice(state.mergesDone),
      glints: glintCost(pair.result),
      pair,
    };
  }
  throw new Error('bad action ' + action);
}

export function canAfford(state, cost) {
  return !!cost && state.money >= cost.money && state.glints >= cost.glints;
}

/**
 * Applies a purchase. Merge removes the pair and returns a spawn point.
 * The caller creates the new physics coin.
 */
export function purchase(state, action) {
  if (action === 'coin' && state.coins.length >= COIN_CAP) {
    return { ok: false, reason: 'full' };
  }
  const cost = quote(state, action);
  if (!canAfford(state, cost)) return { ok: false, reason: cost ? 'afford' : 'pair' };
  state.money -= cost.money;
  state.glints -= cost.glints;
  if (action === 'coin') {
    state.coinsBought += 1;
    return { ok: true, spawn: { tier: 0 } };
  }
  if (action === 'pad') {
    state.padsBought += 1;
    return { ok: true };
  }
  if (action === 'temper') {
    state.temper += 1;
    return { ok: true };
  }
  const { i, j, result } = cost.pair;
  const a = state.coins[i];
  const b = state.coins[j];
  const spawn = {
    tier: result,
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  };
  const drop = new Set([a.id, b.id]);
  state.coins = state.coins.filter((c) => !drop.has(c.id));
  state.mergesDone += 1;
  return { ok: true, spawn };
}

/** Wallet takes the full hit. The goal bar clamps at the current goal. */
export function addEarnings(state, money, glints, goal) {
  state.money += money;
  state.glints += glints;
  if (state.levelEarned < goal) {
    state.levelEarned = Math.min(goal, state.levelEarned + money);
  }
  return state.levelEarned >= goal;
}

export function advanceLevel(state) {
  state.level += 1;
  state.levelEarned = 0;
}

function trimNum(text) {
  if (!text.includes('.')) return text;
  return text.replace(/0+$/, '').replace(/\.$/, '');
}

export function formatClinks(n) {
  const sign = n < 0 ? '-' : '';
  const v = Math.abs(Math.floor(n));
  if (v < 10000) return sign + '$' + v.toLocaleString('en-US');
  if (v < 1_000_000) {
    const k = v / 1000;
    const text = k >= 100 ? k.toFixed(0) : k.toFixed(1);
    return sign + '$' + trimNum(text) + 'k';
  }
  const m = v / 1_000_000;
  const text = m >= 100 ? m.toFixed(0) : m.toFixed(m >= 10 ? 1 : 2);
  return sign + '$' + trimNum(text) + 'm';
}
