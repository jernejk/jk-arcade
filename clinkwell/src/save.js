/** localStorage payload for Clinkwell. Pure parse and dump; the page does the I/O. */

import { MAX_TIER, COIN_CAP } from './economy.js';
import { HOPPER_MAX } from './classic.js';
import { FIELD_H, FIELD_W } from './levels.js';

/** Saved coin ages are clamped to ten minutes. Anything that old is long since ripe. */
const MAX_AGE = 600;

export const SAVE_KEY = 'clinkwell-save';
export const SAVE_KEY_CLASSIC = 'clinkwell-save-classic';
export const MODE_KEY = 'clinkwell-mode';

export function saveKey(mode) {
  return mode === 'classic' ? SAVE_KEY_CLASSIC : SAVE_KEY;
}

function num(value, min, max) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  if (value < min || value > max) return null;
  return value;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function dumpSave(state) {
  const classic = state.mode === 'classic';
  const payload = {
    v: 1,
    money: Math.max(0, Math.floor(state.money)),
    glints: Math.max(0, Math.floor(state.glints)),
    level: state.level | 0,
    levelEarned: Math.max(0, Math.floor(state.levelEarned)),
    padsBought: state.padsBought | 0,
    coinsBought: state.coinsBought | 0,
    mergesDone: state.mergesDone | 0,
    temper: state.temper | 0,
    mode: state.mode === 'classic' ? 'classic' : 'continuous',
    muted: !!state.muted,
    nextId: state.nextId | 0,
    coins: state.coins.slice(0, COIN_CAP).map((c) => {
      const coin = {
        id: c.id,
        tier: c.tier | 0,
        x: round2(c.x),
        y: round2(c.y),
        vx: round2(c.vx || 0),
        vy: round2(c.vy || 0),
      };
      if (classic) coin.age = Math.max(0, Math.min(MAX_AGE, Math.round((c.age ?? MAX_AGE) * 10) / 10));
      return coin;
    }),
    // Classic never writes a queue: every Classic coin is on the board.
    queue: classic
      ? []
      : (state.queue || []).slice(0, COIN_CAP).map((c) => ({
          id: c.id,
          tier: c.tier | 0,
        })),
  };
  if (classic) payload.hopper = Math.max(0, Math.min(HOPPER_MAX, state.hopper | 0));
  return JSON.stringify(payload);
}

export function parseSave(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || data.v !== 1) return null;
  const money = num(data.money, 0, 1e15);
  const glints = num(data.glints, 0, 1e12);
  const level = num(data.level, 0, 10_000);
  const levelEarned = num(data.levelEarned, 0, 1e15);
  const padsBought = num(data.padsBought, 0, 10_000);
  const coinsBought = num(data.coinsBought, 0, 10_000);
  const mergesDone = num(data.mergesDone, 0, 100_000);
  const temper = num(data.temper, 0, 80);
  const nextId = num(data.nextId, 1, 1e9);
  if (
    money == null ||
    glints == null ||
    level == null ||
    levelEarned == null ||
    padsBought == null ||
    coinsBought == null ||
    mergesDone == null ||
    temper == null ||
    nextId == null ||
    !Array.isArray(data.coins)
  ) {
    return null;
  }
  const coins = [];
  const queue = [];
  let maxId = 0;
  const keepId = (id) => {
    if (id > maxId) maxId = id;
  };
  for (const raw of data.coins) {
    if (!raw || coins.length + queue.length >= COIN_CAP) break;
    const tier = num(raw.tier, 0, MAX_TIER);
    const id = num(raw.id, 1, 1e9);
    if (tier == null || id == null) continue;
    const x = num(raw.x, -40, FIELD_W + 40);
    const y = num(raw.y, -20, FIELD_H + 40);
    if (x == null || y == null || raw.queued === true) {
      queue.push({ id, tier });
    } else {
      const vx = num(raw.vx, -2000, 2000) ?? 0;
      const vy = num(raw.vy, -2000, 2000) ?? 0;
      const coin = { id, tier, x, y, vx, vy };
      // Classic ripening. A coin saved before ages existed has no age and loads ripe.
      const age = typeof raw.age === 'number' && Number.isFinite(raw.age) ? Math.max(0, Math.min(MAX_AGE, raw.age)) : null;
      if (age != null) coin.age = age;
      coins.push(coin);
    }
    keepId(id);
  }
  if (Array.isArray(data.queue)) {
    for (const raw of data.queue) {
      if (!raw || coins.length + queue.length >= COIN_CAP) break;
      const tier = num(raw.tier, 0, MAX_TIER);
      const id = num(raw.id, 1, 1e9);
      if (tier == null || id == null) continue;
      queue.push({ id, tier });
      keepId(id);
    }
  }
  return {
    v: 1,
    money,
    glints,
    level,
    levelEarned,
    padsBought,
    coinsBought,
    mergesDone,
    temper,
    mode: data.mode === 'classic' ? 'classic' : 'continuous',
    hopper: Math.floor(num(data.hopper, 0, HOPPER_MAX) ?? 0),
    muted: data.muted === true,
    nextId: Math.max(nextId, maxId + 1),
    coins,
    queue,
  };
}
