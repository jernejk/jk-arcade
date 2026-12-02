/** Fixed-step pit physics. Circles, one-sided segments, no tunnelling. */

export const GRAVITY = 1500;
export const MAX_SPEED = 860;
export const MIN_PAD_SPEED = 340;
export const SUBSTEP = 1 / 120;
export const COIN_RESTITUTION = 0.58;

export function radiusFor(tier) {
  return 12 + Math.floor(tier / 3);
}

export function makeCoin(spec) {
  const tier = spec.tier ?? 0;
  const ids = () => [-1, -1, -1, -1, -1, -1, -1, -1];
  return {
    id: spec.id,
    tier,
    x: spec.x,
    y: spec.y,
    vx: spec.vx ?? 0,
    vy: spec.vy ?? 0,
    r: radiusFor(tier),
    angle: spec.angle ?? 0,
    spin: spec.spin ?? 0,
    squash: 0,
    snx: 0,
    sny: -1,
    grace: 0,
    still: 0,
    touchCount: 0,
    nextCount: 0,
    touchIds: ids(),
    nextIds: ids(),
  };
}

function prep(c) {
  if (c.r == null) c.r = radiusFor(c.tier ?? 0);
  if (!c.touchIds) c.touchIds = [-1, -1, -1, -1, -1, -1, -1, -1];
  if (!c.nextIds) c.nextIds = [-1, -1, -1, -1, -1, -1, -1, -1];
  if (c.touchCount == null) c.touchCount = 0;
  if (c.nextCount == null) c.nextCount = 0;
  if (c.vx == null) c.vx = 0;
  if (c.vy == null) c.vy = 0;
  if (c.angle == null) c.angle = 0;
  if (c.spin == null) c.spin = 0;
  if (c.squash == null) c.squash = 0;
  if (c.snx == null) c.snx = 0;
  if (c.sny == null) c.sny = -1;
  if (c.grace == null) c.grace = 0;
  if (c.still == null) c.still = 0;
}

function wasTouching(c, slot) {
  for (let i = 0; i < c.touchCount; i++) if (c.touchIds[i] === slot) return true;
  return false;
}

function noted(c, slot) {
  for (let i = 0; i < c.nextCount; i++) if (c.nextIds[i] === slot) return true;
  return false;
}

function note(c, slot) {
  if (noted(c, slot)) return;
  if (c.nextCount < c.nextIds.length) c.nextIds[c.nextCount++] = slot;
}

function tangentDamp(c, nx, ny, friction, h) {
  const tx = -ny;
  const ty = nx;
  const vt = c.vx * tx + c.vy * ty;
  const keep = Math.exp(-(friction || 0) * h);
  c.vx = c.vx - vt * tx + vt * keep * tx;
  c.vy = c.vy - vt * ty + vt * keep * ty;
  return vt;
}

function boostOut(c, dx, dy, minSpeed) {
  const out = c.vx * dx + c.vy * dy;
  if (out < minSpeed) {
    c.vx += (minSpeed - out) * dx;
    c.vy += (minSpeed - out) * dy;
  }
}

function resolveSegment(c, s, events, h) {
  const abx = s.bx - s.ax;
  const aby = s.by - s.ay;
  const apx = c.x - s.ax;
  const apy = c.y - s.ay;
  const ab2 = abx * abx + aby * aby || 1;
  let t = (apx * abx + apy * aby) / ab2;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const qx = s.ax + abx * t;
  const qy = s.ay + aby * t;
  let dx = c.x - qx;
  let dy = c.y - qy;
  const dist2 = dx * dx + dy * dy;
  if (!s.both) {
    const side = apx * s.nx + apy * s.ny;
    if (side < -1) return;
  }
  if (dist2 > c.r * c.r) return;
  let dist = Math.sqrt(dist2);
  if (dist < 1e-8) {
    dx = s.nx;
    dy = s.ny;
    dist = 0;
  } else {
    dx /= dist;
    dy /= dist;
    if (!s.both && dx * s.nx + dy * s.ny < 0) {
      dx = -dx;
      dy = -dy;
    }
  }
  c.x += dx * (c.r - dist + 0.05);
  c.y += dy * (c.r - dist + 0.05);
  const vn = c.vx * dx + c.vy * dy;
  if (s.pad && s.slot != null) c.onPad = true;
  if (s.slide) {
    if (vn < 0) {
      c.vx -= vn * dx;
      c.vy -= vn * dy;
      tangentDamp(c, dx, dy, s.friction, h);
    }
    if (s.pad && s.slot != null) {
      const fresh = !wasTouching(c, s.slot) && !noted(c, s.slot);
      note(c, s.slot);
      if (fresh) {
        c.squash = 1;
        events.push({
          type: 'pay',
          id: c.id,
          tier: c.tier,
          pad: s.pad,
          x: c.x,
          y: c.y - c.r,
          slot: s.slot,
        });
      }
    }
    return;
  }
  let vt = 0;
  if (vn < 0) {
    c.vx -= (1 + s.rest) * vn * dx;
    c.vy -= (1 + s.rest) * vn * dy;
    vt = tangentDamp(c, dx, dy, s.friction, h);
  }
  if (s.pad && s.slot != null) {
    const fresh = !wasTouching(c, s.slot) && !noted(c, s.slot);
    note(c, s.slot);
    // Fresh contacts always pay. A coin that settled on the pad is kicked
    // again once grace runs out, so a quiet well cannot stall.
    const idle = c.grace <= 0 && Math.hypot(c.vx, c.vy) < MIN_PAD_SPEED;
    if (fresh || idle) {
      const out = c.vx * dx + c.vy * dy;
      const target = Math.min(520, Math.max(out, MIN_PAD_SPEED));
      c.vx += (target - out) * dx;
      c.vy += (target - out) * dy;
      c.grace = 0.2;
      c.squash = 1;
      c.snx = dx;
      c.sny = dy;
      c.spin += vt * 0.004;
      if (c.spin > 14) c.spin = 14;
      else if (c.spin < -14) c.spin = -14;
      events.push({
        type: 'pay',
        id: c.id,
        tier: c.tier,
        pad: s.pad,
        x: c.x,
        y: c.y - c.r,
        slot: s.slot,
      });
    }
    return;
  }
  if (dy < -0.45 && c.grace <= 0 && Math.hypot(c.vx, c.vy) < 90) {
    boostOut(c, dx, dy, 300);
    c.grace = 0.28;
  }
}

function integrate(c, h, segs, events, gravity) {
  if (c.squash > 0) c.squash = Math.max(0, c.squash - h * 7);
  if (c.grace > 0) c.grace = Math.max(0, c.grace - h);
  c.vy += gravity * h;
  c.vx *= Math.exp(-0.35 * h);
  const dist = Math.hypot(c.vx, c.vy) * h;
  const slices = Math.max(1, Math.min(40, Math.ceil(dist / Math.max(2, c.r * 0.5))));
  const sh = h / slices;
  for (let i = 0; i < slices; i++) {
    c.x += c.vx * sh;
    c.y += c.vy * sh;
    c.angle += c.spin * sh;
    for (let s = 0; s < segs.length; s++) resolveSegment(c, segs[s], events, sh);
  }
}

function separate(a, b) {
  let dx = b.x - a.x;
  let dy = b.y - a.y;
  let dist2 = dx * dx + dy * dy;
  const min = a.r + b.r;
  if (dist2 === 0) {
    dx = 1;
    dy = 0;
    dist2 = 1;
  } else if (dist2 >= min * min) {
    return;
  }
  const dist = Math.sqrt(dist2);
  const nx = dx / dist;
  const ny = dy / dist;
  const pen = min - dist;
  const ima = 1 / (1 + a.tier * 0.4);
  const imb = 1 / (1 + b.tier * 0.4);
  const inv = ima + imb;
  const corr = Math.max(0, pen - 0.1) / inv;
  a.x -= nx * corr * ima;
  a.y -= ny * corr * ima;
  b.x += nx * corr * imb;
  b.y += ny * corr * imb;
  const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (rv < 0) {
    const j = (-(1 + COIN_RESTITUTION) * rv) / inv;
    a.vx -= j * ima * nx;
    a.vy -= j * ima * ny;
    b.vx += j * imb * nx;
    b.vy += j * imb * ny;
  }
}

const CELL = 36;

function collideCoins(coins) {
  const map = new Map();
  for (let i = 0; i < coins.length; i++) {
    const c = coins[i];
    const key = Math.floor(c.x / CELL) + ',' + Math.floor(c.y / CELL);
    let bucket = map.get(key);
    if (!bucket) map.set(key, (bucket = []));
    bucket.push(i);
  }
  for (let i = 0; i < coins.length; i++) {
    const c = coins[i];
    const ix = Math.floor(c.x / CELL);
    const iy = Math.floor(c.y / CELL);
    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        const bucket = map.get(ix + ox + ',' + (iy + oy));
        if (!bucket) continue;
        for (let k = 0; k < bucket.length; k++) {
          const j = bucket[k];
          if (j <= i) continue;
          separate(c, coins[j]);
        }
      }
    }
  }
}

function clampSpeed(c) {
  const sp = Math.hypot(c.vx, c.vy);
  if (sp > MAX_SPEED) {
    const k = MAX_SPEED / sp;
    c.vx *= k;
    c.vy *= k;
  }
}

function substep(world, h, gravity, events) {
  const { coins, segs, fans } = world;
  for (let i = 0; i < coins.length; i++) coins[i].onPad = false;
  for (let i = 0; i < coins.length; i++) {
    const c = coins[i];
    if (c.gone) continue;
    if (fans) {
      for (let f = 0; f < fans.length; f++) {
        const fan = fans[f];
        const dx = c.x - fan.x;
        const dy = c.y - fan.y;
        if (dx * dx + dy * dy <= fan.r * fan.r) {
          c.vx += fan.ax * h;
          c.vy += fan.ay * h;
        }
      }
    }
    integrate(c, h, segs, events, gravity);
    rideWheels(c, world.wheels, h);
  }
  for (let n = 0; n < 4; n++) collideCoins(coins);
  for (let i = 0; i < coins.length; i++) {
    const c = coins[i];
    for (let s = 0; s < segs.length; s++) resolveSegment(c, segs[s], events, h);
  }
  collideCoins(coins);
  for (let i = 0; i < coins.length; i++) {
    const c = coins[i];
    clampSpeed(c);
    const sp = Math.hypot(c.vx, c.vy);
    if (c.onPad || sp > 48) c.still = 0;
    else c.still += h;
    if (c.still > 0.4) {
      c.vy = Math.min(c.vy, -200);
      c.vx += Math.max(-80, Math.min(80, (world.w * 0.5 - c.x) * 0.5));
      c.still = 0;
    }
    if (world.ceiling != null && c.y < world.ceiling + c.r) {
      c.y = world.ceiling + c.r;
      if (c.vy < 0) c.vy = Math.abs(c.vy) * 0.4;
    }
    if (
      !Number.isFinite(c.x) ||
      !Number.isFinite(c.y) ||
      c.y > world.h + 48 ||
      c.y < -40 ||
      c.x < -48 ||
      c.x > world.w + 48
    ) {
      if (!c.gone) {
        c.gone = true;
        events.push({ type: 'respawn', id: c.id, tier: c.tier });
      }
    }
  }
}

function rideWheels(c, wheels, h) {
  if (!wheels || c.gone) return;
  for (let i = 0; i < wheels.length; i++) {
    const wheel = wheels[i];
    const dx = c.x - wheel.x;
    const dy = c.y - wheel.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (c.wheelGrace > 0) {
      c.wheelGrace = Math.max(0, c.wheelGrace - h);
      continue;
    }
    const reach = wheel.r + c.r * 0.65;
    // A coin already below the hub and falling hard is on its way to the floor.
    if (!c.onWheel && (dist > reach || dist < wheel.r * 0.55 || (dy > 0 && c.vy > 120))) continue;
    if (c.onWheel && dist > reach + 14) {
      c.onWheel = 0;
      c.rideT = 0;
      continue;
    }
    c.onWheel = 1;
    c.rideT = (c.rideT || 0) + h;
    const ang = Math.atan2(dy, dx) + wheel.omega * h;
    const rim = wheel.r + c.r * 0.2;
    c.x = wheel.x + Math.cos(ang) * rim;
    c.y = wheel.y + Math.sin(ang) * rim;
    c.vx = -Math.sin(ang) * wheel.omega * rim;
    c.vy = Math.cos(ang) * wheel.omega * rim;
    // After a visible ride, step off the top of the track toward the pads.
    // Ride long enough to see, then leave downward so the floor still gets a turn.
    if (c.rideT > 0.7) {
      c.onWheel = 0;
      c.rideT = 0;
      c.wheelGrace = 1.6;
      c.vy = 220;
      c.vx = Math.cos(ang) * 80;
      c.y += c.r + 6;
    }
  }
}

/**
 * Advance the pit. `dt` is split into 1/120s substeps (capped at 50ms of work).
 * Returns pay and respawn events. Coin positions are mutated.
 */
export function stepWorld(world, dt, opts = {}) {
  const gravity = opts.gravity ?? GRAVITY;
  const events = [];
  const coins = world.coins;
  for (let i = 0; i < coins.length; i++) {
    prep(coins[i]);
    coins[i].nextCount = 0;
  }
  let left = Math.min(Math.max(dt, 0), 0.05);
  while (left > 1e-8) {
    const h = Math.min(SUBSTEP, left);
    substep(world, h, gravity, events);
    left -= h;
  }
  for (let i = 0; i < coins.length; i++) {
    const c = coins[i];
    c.touchCount = c.nextCount;
    for (let k = 0; k < c.nextCount; k++) c.touchIds[k] = c.nextIds[k];
  }
  return events;
}
