import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  makeCoin,
  stepWorld,
  radiusFor,
  MIN_PAD_SPEED,
} from '../src/physics.js';
import { LEVELS, compileLevel, FIELD_W, FIELD_H, slotCount } from '../src/levels.js';

function floorWorld(y = 100) {
  return {
    w: FIELD_W,
    h: FIELD_H,
    launcher: { x: 40, y: 40, vx: 0, vy: 40 },
    fans: [],
    segs: [
      {
        ax: 0,
        ay: y,
        bx: 300,
        by: y,
        nx: 0,
        ny: -1,
        both: false,
        rest: 0.92,
        friction: 0.05,
        slide: false,
        pad: 'chevron',
        slot: 0,
        blocking: true,
      },
    ],
    coins: [],
  };
}

test('a fast coin cannot tunnel through a pad', () => {
  const world = floorWorld(100);
  world.coins.push(makeCoin({ id: 1, tier: 0, x: 80, y: 20, vx: 0, vy: 8000 }));
  const events = stepWorld(world, 1 / 60, { gravity: 0 });
  const coin = world.coins[0];
  assert.ok(coin.y <= 100 - coin.r + 1, 'center stayed above the pad, got ' + coin.y);
  assert.ok(coin.vy < 0, 'it bounced upward');
  assert.ok(Math.abs(coin.vy) >= MIN_PAD_SPEED - 1);
  assert.ok(events.some((e) => e.type === 'pay' && e.pad === 'chevron'));
});

test('a resting contact does not pay every frame', () => {
  const world = floorWorld(200);
  world.coins.push(makeCoin({ id: 1, tier: 0, x: 80, y: 40, vx: 0, vy: 0 }));
  let pays = 0;
  for (let i = 0; i < 90; i++) {
    const events = stepWorld(world, 1 / 60);
    pays += events.filter((e) => e.type === 'pay').length;
  }
  assert.ok(pays >= 2, 'expected a run of bounces, got ' + pays);
  assert.ok(pays < 20, 'paid too often: ' + pays);
  assert.ok(world.coins[0].y < 200);
});

test('overlapping coins separate and head-on velocities reverse', () => {
  const a = makeCoin({ id: 1, tier: 0, x: 0, y: 0, vx: 140, vy: 0 });
  const b = makeCoin({ id: 2, tier: 0, x: 12, y: 0, vx: -140, vy: 0 });
  const world = {
    w: 400,
    h: 400,
    launcher: { x: 20, y: 20, vx: 0, vy: 0 },
    fans: [],
    segs: [],
    coins: [a, b],
  };
  stepWorld(world, 1 / 30, { gravity: 0 });
  assert.ok(a.x < b.x);
  const gap = b.x - a.x;
  assert.ok(gap >= a.r + b.r - 2, 'gap ' + gap);
  assert.ok(a.vx < 40, 'a.vx ' + a.vx);
  assert.ok(b.vx > -40, 'b.vx ' + b.vx);
});

test('a blower accelerates a coin through its disc', () => {
  const coin = makeCoin({ id: 1, tier: 2, x: 50, y: 50, vx: 0, vy: 0 });
  const world = {
    w: 200,
    h: 200,
    launcher: { x: 20, y: 20, vx: 0, vy: 0 },
    fans: [{ x: 50, y: 50, r: 40, ax: 0, ay: -2000 }],
    segs: [],
    coins: [coin],
  };
  stepWorld(world, 0.2, { gravity: 0 });
  assert.ok(coin.vy < -100, 'vy ' + coin.vy);
});

test('a slide rail keeps a coin on the high side while it travels downhill', () => {
  const dx = 280;
  const dy = 120;
  const len = Math.hypot(dx, dy);
  const nx = dy / len;
  const ny = -dx / len;
  const coin = makeCoin({
    id: 1,
    tier: 0,
    x: 48 + nx * 14,
    y: 92 + ny * 14,
    vx: 30,
    vy: 0,
  });
  const world = {
    w: 360,
    h: 500,
    launcher: { x: 30, y: 30, vx: 0, vy: 0 },
    fans: [],
    segs: [
      {
        ax: 20,
        ay: 80,
        bx: 300,
        by: 200,
        nx,
        ny,
        both: false,
        rest: 0.05,
        friction: 0.04,
        slide: true,
        pad: null,
        slot: null,
        blocking: true,
      },
    ],
    coins: [coin],
  };
  for (let i = 0; i < 48; i++) stepWorld(world, 1 / 60);
  assert.ok(coin.x > 90, 'did not travel, x=' + coin.x);
  const side = (coin.x - 20) * nx + (coin.y - 80) * ny;
  assert.ok(side > -2, 'fell through the rail, side ' + side);
  assert.ok(Number.isFinite(coin.y));
});

test('a hundred coins stay finite and inside a closed box', () => {
  const coins = [];
  for (let i = 0; i < 100; i++) {
    const col = i % 10;
    const row = Math.floor(i / 10);
    coins.push(
      makeCoin({
        id: i + 1,
        tier: i % 10,
        x: 40 + col * 28,
        y: 40 + row * 28,
        vx: ((i * 17) % 11) - 5,
        vy: ((i * 9) % 7) - 3,
      }),
    );
  }
  const world = {
    w: 360,
    h: 400,
    launcher: { x: 180, y: 30, vx: 0, vy: 20 },
    fans: [],
    segs: [
      wall(20, 20, 20, 380, 1, 0),
      wall(340, 20, 340, 380, -1, 0),
      wall(20, 20, 340, 20, 0, 1),
      wall(20, 380, 340, 380, 0, -1),
    ],
    coins,
  };
  const t0 = performance.now();
  for (let i = 0; i < 120; i++) stepWorld(world, 1 / 60);
  const elapsed = performance.now() - t0;
  assert.ok(elapsed < 1500, '120 frames took ' + elapsed.toFixed(0) + 'ms');
  let worst = 0;
  for (const c of coins) {
    assert.ok(Number.isFinite(c.x) && Number.isFinite(c.y) && Number.isFinite(c.vx));
    assert.ok(c.x > 10 && c.x < 350, 'x ' + c.x);
    assert.ok(c.y > 10 && c.y < 390, 'y ' + c.y);
  }
  for (let i = 0; i < coins.length; i++) {
    for (let j = i + 1; j < coins.length; j++) {
      const a = coins[i];
      const b = coins[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      worst = Math.max(worst, a.r + b.r - d);
    }
  }
  assert.ok(worst < 8, 'penetration ' + worst);
});

test('every well faces its gaze and holds a dropped coin', () => {
  for (const level of LEVELS) {
    assert.ok(level.segs.length >= 4, level.name);
    assert.ok(slotCount(level) >= 3, level.name + ' slots');
    for (const s of level.segs) {
      if (s.both) continue;
      const mx = (s.ax + s.bx) / 2;
      const my = (s.ay + s.by) / 2;
      const dot = (s.gazeX - mx) * s.nx + (s.gazeY - my) * s.ny;
      assert.ok(dot > 0, level.name + ' normal flipped on ' + s.id);
    }
    const owned = 1;
    const segs = compileLevel(level, owned);
    const coin = makeCoin({
      id: 1,
      tier: 0,
      x: level.launcher.x,
      y: level.launcher.y,
      vx: level.launcher.vx,
      vy: level.launcher.vy,
    });
    const world = {
      w: FIELD_W,
      h: FIELD_H,
      launcher: level.launcher,
      fans: level.fans,
      segs,
      coins: [coin],
    };
    let respawns = 0;
    let pays = 0;
    for (let i = 0; i < 300; i++) {
      const events = stepWorld(world, 1 / 60);
      for (const e of events) {
        if (e.type === 'respawn') respawns++;
        if (e.type === 'pay') pays++;
      }
    }
    assert.ok(Number.isFinite(coin.x) && Number.isFinite(coin.y), level.name);
    assert.ok(respawns < 8, level.name + ' respawned ' + respawns);
    assert.ok(pays > 0, level.name + ' never paid');
    assert.equal(radiusFor(0), 12);
    assert.equal(radiusFor(9), 15);
  }
});

test('locked shell pads still hold the coin and do not pay', () => {
  const level = LEVELS[0];
  const segs = compileLevel(level, 1);
  assert.equal(
    segs.some((s) => s.pad === 'chevron'),
    true,
  );
  assert.equal(
    segs.some((s) => s.slot === 1 && s.pad),
    false,
  );
  const coin = makeCoin({ id: 1, tier: 0, x: 220, y: 200, vx: 0, vy: 0 });
  const world = {
    w: FIELD_W,
    h: FIELD_H,
    launcher: level.launcher,
    fans: [],
    segs,
    coins: [coin],
  };
  let paidLocked = 0;
  for (let i = 0; i < 180; i++) {
    for (const e of stepWorld(world, 1 / 60)) {
      if (e.type === 'pay' && e.slot === 1) paidLocked++;
    }
  }
  assert.equal(paidLocked, 0);
  assert.ok(coin.y < 470);
});

function wall(ax, ay, bx, by, nx, ny) {
  return {
    ax,
    ay,
    bx,
    by,
    nx,
    ny,
    both: false,
    rest: 0.4,
    friction: 0.2,
    slide: false,
    pad: null,
    slot: null,
    blocking: true,
  };
}
