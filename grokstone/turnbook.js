// A bookmark is the table between two turns. It lives apart from the player's
// permanent unlocks, never contains a Matter object and cannot pay out a win.
import { CAMPAIGN_END, dailyLayout, hashString, layoutByNumber, localDateString, seedLayout } from "./logic.js";
import { roadLayout, roadStart } from "./road.js";

export const TURN_KEY = "grokstone-turn-v1";
const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
const bounded = n => Number.isFinite(n) && Math.abs(n) < 100000;
const signature = layout => hashString(JSON.stringify(layout.blocks));
const booleans = ["blocked", "smashed", "rang", "signature"];

export function captureTurn(state) {
  const { siege, layout, duel, shots, rubble, journal, paidSpoil, profile } = state;
  const stones = [];
  for (const [id, b] of siege.bodies) {
    const entry = [id, b.grok.hp];
    if (!b.isStatic) entry.push(b.position.x, b.position.y, b.angle, b.velocity.x,
      b.velocity.y, b.angularVelocity, +b.grok.loose);
    stones.push(entry);
  }
  const { mode, number, seed, date, id } = layout;
  return {
    mode, number, seed, date, id, profile, signature: signature(layout),
    shots, rubble, journal: journal.slice(-4), paid: [...paidSpoil],
    crew: state.weaponId, flags: duel.flags, spent: duel.spent, bell: duel.bell,
    feats: booleans.map(key => duel[key]), crews: [...duel.crews],
    stones, broken: siege.broken.map(b => b.id),
    ties: siege.constraints.map(c => [c.bodyA.grok.id, c.bodyB.grok.id, c.length]),
  };
}

function layoutFor(turn, save, today) {
  // Buying a yard upgrade between visits only affects the next fresh keep.
  if (!Array.isArray(turn.profile) || !turn.profile.every(id => save.upgrades[id] === true)) return null;
  const original = { ...save, upgrades: Object.fromEntries(turn.profile.map(id => [id, true])) };
  switch (turn.mode) {
    case "campaign": return whole(turn.number, CAMPAIGN_END) && turn.number > 0 && layoutByNumber(turn.number, original);
    case "seed": return whole(turn.seed, 0xffffffff) && seedLayout(original, turn.seed);
    case "daily": return /^\d{4}-\d\d-\d\d$/.test(turn.date) && dailyLayout(original, turn.date);
    case "road": return roadLayout(original, roadStart(original, today));
  }
}

export function readTurn(storage, save, today = localDateString()) {
  try {
    const raw = storage?.getItem(TURN_KEY);
    if (!raw || raw.length > 64000) return null;
    const turn = JSON.parse(raw);
    const layout = layoutFor(turn, save, today);
    if (!layout || layout.id !== turn.id || signature(layout) !== turn.signature) return null;
    if (!whole(turn.shots, 100000) || !turn.shots || !whole(turn.rubble, 7) ||
        !whole(turn.flags, 8) || !whole(turn.spent, 8) ||
        !layout.weapons.includes(turn.crew) || !turn.crews.every(c => layout.weapons.includes(c)) ||
        turn.feats.length !== booleans.length || !turn.feats.every(b => typeof b === "boolean") ||
        !turn.journal.length || turn.journal.length > Math.min(4, turn.shots) ||
        !turn.journal.every(line => typeof line === "string" && line.length < 250)) return null;
    const all = new Map(layout.blocks.map(b => [b.id, b]));
    const seen = new Set(), free = new Set();
    for (const [id, hp, ...pose] of turn.stones) {
      const block = all.get(id);
      if (!block || seen.has(id) || !bounded(hp) || hp <= 0 || hp > block.maxHp) return null;
      seen.add(id);
      if (pose.length) {
        if (pose.length !== 7 || !pose.every(bounded) || !whole(pose[6], 1)) return null;
        free.add(id);
      }
    }
    if (layout.blocks.some(b => b.material === "banner" && (!seen.has(b.id) || free.has(b.id)))) return null;
    if ((turn.bell !== null && !seen.has(turn.bell)) || !turn.paid.every(id => all.has(id)) ||
        !turn.broken.every(id => all.has(id)) || turn.ties.length > all.size * 6 ||
        !turn.ties.every(([a,b,length]) => a !== b && free.has(a) && free.has(b) && bounded(length) && length > 0)) return null;
    return { turn, layout };
  } catch { return null; }
}

export function restoreTurn(state, turn) {
  const { siege, duel } = state;
  const { Body, Composite, Constraint, engine } = siege;
  const kept = new Map(turn.stones.map(([id,...rest]) => [id, rest]));
  for (const [id, b] of siege.bodies) {
    if (!kept.has(id)) {
      Composite.remove(engine.world, b);
      siege.bodies.delete(id);
      continue;
    }
    const [hp, x, y, angle, vx, vy, spin, loose] = kept.get(id);
    b.grok.hp = hp;
    if (x == null) continue;
    Body.setStatic(b, false);
    if (loose) Object.assign(b.grok, { loose: true, rooted: false, pin: false });
    else { b.restitution = .06; b.friction = .62; }
    Body.setPosition(b, { x, y });
    Body.setAngle(b, angle);
    Body.setVelocity(b, { x: vx, y: vy });
    Body.setAngularVelocity(b, spin);
  }
  for (const [a,b,length] of turn.ties) {
    const c = Constraint.create({ bodyA: siege.bodies.get(a), bodyB: siege.bodies.get(b),
      stiffness: .16, damping: .5, length });
    c.grok = true;
    Composite.add(engine.world, c);
    siege.constraints.push(c);
  }
  siege.broken = turn.broken.map(id => state.layout.blocks.find(b => b.id === id));
  duel.flags = turn.flags;
  duel.turns = state.shots = turn.shots;
  duel.spent = turn.spent;
  duel.bell = turn.bell;
  duel.crews = new Set(turn.crews);
  booleans.forEach((key, i) => { duel[key] = turn.feats[i]; });
  state.rubble = turn.rubble;
  state.paidSpoil = new Set(turn.paid);
  state.weaponId = turn.crew;
  state.journal = turn.journal.slice();
  state.report = state.journal.at(-1);
}
