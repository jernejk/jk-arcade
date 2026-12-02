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

// Tuned so an engaged player clears a well in about two to four minutes.
// Later wells assume the roster you bring with you, not a fresh nub.
export const GOALS = [18314, 449686, 2080415, 1389306, 1154442, 5740862, 1100000, 6395537];

/**
 * Price of the next nub from how many nubs are already in the well.
 * Merging two nubs away drops this price again.
 */
export function coinPrice(nubs) {
  const n = Math.max(0, nubs | 0);
  return 25 + 20 * n;
}

export function padPrice(n) {
  const table = [80, 140, 220, 340, 500, 720, 1000];
  if (n < table.length) return table[n];
  return 1000 + (n - table.length + 1) * 400;
}

/** Fixed mint cost for the tier you are about to create. Index is the result tier. */
const MERGE_COST = [0, 10, 28, 70, 180, 450, 1100, 2700, 6500, 16000];
export function mergePrice(resultTier) {
  return MERGE_COST[resultTier] ?? MERGE_COST[MERGE_COST.length - 1];
}

/** Glints to mint `resultTier`. Tiers below chip are free of glints. */
export function glintCost(resultTier) {
  if (resultTier < 6) return 0;
  return 2 ** (resultTier - 5);
}

/** Early ranks stay cheap so glints matter before the gem tiers. */
export function temperCost(rank) {
  const table = [4, 7, 11, 16, 22, 30, 40, 52];
  if (rank < table.length) return table[rank];
  return 52 + (rank - table.length + 1) * 14;
}

export function goalFor(level) {
  if (level < GOALS.length) return GOALS[level];
  const loop = level - GOALS.length + 1;
  return Math.round(GOALS[GOALS.length - 1] * 2.2 ** loop);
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

/** What the pit badge should read. Chain 9 is a ×3 pay, not a ×9 pay. */
export function chainLabel(chain) {
  const mult = chainMul(chain);
  if (mult <= 1) return '';
  const rounded = Math.round(mult * 100) / 100;
  return 'x' + rounded;
}

/** Float a hit when it is a glint, a chain step, or a loud payout. Routine $1 and $9 stay quiet. */
export function shouldFloat(info) {
  if ((info.glints || 0) > 0) return true;
  if (info.chainUp) return true;
  if ((info.money || 0) >= 27) return true;
  return false;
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
    queue: [],
  };
}

export function countNubs(state) {
  let n = 0;
  for (const coin of state.coins) if (coin.tier === 0) n += 1;
  for (const coin of state.queue || []) if (coin.tier === 0) n += 1;
  return n;
}

export function rosterCount(state) {
  return state.coins.length + (state.queue ? state.queue.length : 0);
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

function roster(state) {
  const queued = (state.queue || []).map((coin, index) => ({
    id: coin.id,
    tier: coin.tier,
    x: 180,
    y: 40 + index,
    queued: true,
  }));
  return state.coins.concat(queued);
}

export function quote(state, action, slots) {
  if (action === 'coin') return { money: coinPrice(countNubs(state)), glints: 0 };
  if (action === 'pad') {
    if (slots != null && ownedPads(state) >= slots) return null;
    return { money: padPrice(state.padsBought), glints: 0 };
  }
  if (action === 'temper') return { money: 0, glints: temperCost(state.temper) };
  if (action === 'merge') {
    const pair = findMergePair(roster(state));
    if (!pair) return null;
    return {
      money: mergePrice(pair.result),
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
export function purchase(state, action, slots) {
  if (!state.queue) state.queue = [];
  if (action === 'coin' && rosterCount(state) >= COIN_CAP) {
    return { ok: false, reason: 'full' };
  }
  if (action === 'pad' && slots != null && ownedPads(state) >= slots) {
    return { ok: false, reason: 'full' };
  }
  const cost = quote(state, action, slots);
  if (!canAfford(state, cost)) return { ok: false, reason: cost ? 'afford' : 'pair' };
  state.money -= cost.money;
  state.glints -= cost.glints;
  if (action === 'coin') {
    state.coinsBought += 1;
    const coin = { id: state.nextId++, tier: 0 };
    state.queue.push(coin);
    return { ok: true, queued: coin };
  }
  if (action === 'pad') {
    state.padsBought += 1;
    return { ok: true };
  }
  if (action === 'temper') {
    state.temper += 1;
    return { ok: true };
  }
  const body = roster(state);
  const a = body[cost.pair.i];
  const b = body[cost.pair.j];
  const spawn = {
    tier: cost.pair.result,
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    from: [
      { id: a.id, tier: a.tier, x: a.x, y: a.y },
      { id: b.id, tier: b.tier, x: b.x, y: b.y },
    ],
  };
  const drop = new Set([a.id, b.id]);
  state.coins = state.coins.filter((c) => !drop.has(c.id));
  state.queue = state.queue.filter((c) => !drop.has(c.id));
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
