import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import {
  aimToward, coerceSave, dailyLayout, defaultSave, layoutByNumber, nextLevelNumber, recordResult, seedLayout,
  shotVelocity, weaponById,
} from "../logic.js";
import {
  CAPTAINS, commitShot, earnedStar, equipped, planReply, replyPiece, resolveShot, startDuel,
} from "../duel.js";
import {
  bannerStatus, createSiege, destroySiege, fireProjectile, forceSettle, isSettled, stepSiege, sweepTable,
} from "../physics.js";
import { monday, roadLayout, roadResult, roadStart } from "../road.js";

globalThis.Matter = createRequire(import.meta.url)("matter-js");

test("the end of the map recommends an unfinished star without paying twice", () => {
  let save = defaultSave();
  for (let i = 1; i <= 40; i++) {
    const layout = layoutByNumber(i, save);
    save = recordResult(save, layout, { won: true, shots: 2, clever: i !== 12, rubble: 7 });
  }
  assert.equal(save.unlocked, 40);
  assert.equal(nextLevelNumber(save), 12);
  const retry = recordResult(save, layoutByNumber(12, save), { won: true, shots: 1, clever: true, rubble: 7 });
  assert.equal(nextLevelNumber(retry), 1);
  assert.equal(retry.rubble, save.rubble);
});

test("the captain's opening is visible, reproducible and aimed at a real piece", () => {
  const captains = new Set();
  for (let i = 1; i <= 8; i++) {
    const layout = layoutByNumber(i, defaultSave());
    const duel = startDuel(layout);
    captains.add(duel.captain);
    const plan = planReply(duel, layout, layout.blocks);
    assert.deepEqual(planReply(duel, layout, layout.blocks), plan);
    const target = layout.blocks.find(b => b.id === plan.targetId);
    assert.equal(target.side, plan.move === "mend" ? "enemy" : "player");
    assert.equal(duel.tutorial, i === 1);
    assert.equal(duel.flags, i === 1 ? 0 : 1);
  }
  assert.deepEqual(captains, new Set(Object.keys(CAPTAINS)));
});

test("a bell skips one reply and refunds a guard that never deployed", () => {
  const layout = layoutByNumber(3, defaultSave());
  const d = startDuel(layout);
  const standing = new Set(layout.blocks.map(b => b.id));
  const oldBell = d.bell;
  d.order = "guard";
  const shot = commitShot(d, "roundshot");
  assert.equal(d.flags, 0);
  assert.equal(resolveShot(d, shot, oldBell, standing), true);
  assert.equal(d.flags, 2);
  assert.equal(d.spent, 0);
  assert.equal(d.order, "");
  assert.equal(resolveShot(d, commitShot(d, "roundshot"), oldBell, standing), false);
  assert.equal(d.flags, 2);
  assert.equal(planReply(d, layout, layout.blocks).move, "hook");
});

test("bells have a clear lane on the trail, a month of dailies and shared seeds", () => {
  for (let i = 1; i <= 32; i++) {
    const day = new Date(Date.UTC(2026, 11, i)).toISOString().slice(0, 10);
    const save = defaultSave();
    for (const layout of [layoutByNumber(i + 8, save), dailyLayout(save, day), seedLayout(save, i * 997)]) {
      const d = startDuel(layout);
      assert.ok(d.bell && !d.targets.includes(d.bell), layout.id);
      const tile = layout.blocks.find(b => b.id === d.bell);
      const aim = aimToward(layout.playerCannon, tile, weaponById("roundshot"), layout.blocks, layout.wind, "player");
      assert.equal(aim.hit?.id, tile.id);
      assert.ok(d.targets.length > 0);
    }
  }
});

test("Bell Road turns on Monday, saves the chosen loadout and keeps the better finish", () => {
  assert.equal(monday("2027-01-03"), "2026-12-28");
  assert.equal(monday("2027-01-04"), "2027-01-04");
  const save = defaultSave();
  const road = roadStart(save, "2026-12-12");
  const clear = { shots: 2, stars: 3 };
  const result = roadResult(road, clear, 1);
  assert.equal(result.stay.crew, road.crew);
  assert.equal(result.stay.flags, 2);
  assert.notEqual(result.swap.crew, road.crew);
  assert.equal(result.swap.flags, 1);
  save.road = result.swap;
  const reloaded = coerceSave(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(roadStart(reloaded, "2026-12-13"), result.swap);
  assert.equal(roadStart(reloaded, "2026-12-14").leg, 1);
  const third = roadResult(result.swap, clear, 0).swap;
  const finish = roadResult(third, clear, 0);
  assert.deepEqual(finish.best, { shots: 6, stars: 9 });
  assert.deepEqual(finish.reset, { ...road, best: finish.best });
  assert.deepEqual(roadResult({ ...third, best: finish.best }, { shots: 3, stars: 3 }, 1).best, finish.best);
  assert.equal(coerceSave({ road: { ...third, flags: Infinity } }).road, undefined);
});

// Play through the actual Matter contact and footing rules. No hit points
// are edited except the captain's advertised repair.
function play(layout, steps) {
  const s = createSiege(layout);
  const d = startDuel(layout);
  const standing = () => [...s.bodies.values()].filter(b => b.isStatic)
    .map(b => ({ ...b.grok, x: b.position.x, y: b.position.y }));
  const fire = (owner, piece, aim) => {
    const velocity = shotVelocity(piece, aim.angle, aim.power);
    const origin = owner === "player" ? layout.playerCannon : layout.enemyCannon;
    fireProjectile(s, owner, piece, velocity, origin);
    s.frame = 0;
    while (s.frame < 340) {
      stepSiege(s);
      if (isSettled(s, s.frame < 65)) break;
      if (!s.shots.length && s.frame > 180) { forceSettle(s); break; }
    }
    sweepTable(s);
  };
  try {
    for (const [crew, id, order] of steps) {
      assert.ok(layout.weapons.includes(crew), layout.id + " lacks " + crew);
      const wall = standing();
      const target = wall.find(b => b.id === id);
      const reply = planReply(d, layout, wall);
      d.order = order || "";
      const action = commitShot(d, crew);
      assert.equal(action.order, order || "");
      const piece = equipped(weaponById(crew), action.order);
      const aim = aimToward(layout.playerCannon, target, piece, wall, layout.wind, "player");
      fire("player", piece, aim);
      assert.equal(s.directId, aim.hit.id, layout.id);
      const skip = resolveShot(d, action, s.directId, new Set(standing().map(b => b.id)));
      if (bannerStatus(s, "enemy") !== "up") break;
      if (skip) continue;
      if (reply.move === "mend") {
        const b = s.bodies.get(reply.targetId);
        if (b?.isStatic) b.grok.hp = Math.min(b.grok.maxHp, b.grok.hp + reply.amount);
      } else {
        const guarded = action.order === "guard";
        fire("enemy", { ...replyPiece(reply.weaponId), guarded }, reply);
        if (guarded) assert.equal(s.directId, null);
      }
      assert.equal(bannerStatus(s, "player"), "up", layout.id);
    }
    assert.notEqual(bannerStatus(s, "enemy"), "up", layout.id);
    assert.equal(bannerStatus(s, "player"), "up", layout.id);
    assert.equal(earnedStar(d), true, layout.id + " · " + d.goal);
    assert.ok(d.turns <= d.par, layout.id);
    return d;
  } finally {
    destroySiege(s);
  }
}

const ring = ["roundshot", "e0x2"];
const near = ["roundshot", "efootb"];
const boost = ["roundshot", "efootb", "boost"];
const gold = ["roundshot", "e2x3"];
const drive = ["roundshot", "e2x3", "boost"];
const rock = ["boulder", "e2x3"];

test("all eight campaign tasks and the last trail keep can earn three stars with the starting yard", () => {
  const plans = [
    [near, ["roundshot", "e0x6"]],
    [ring, drive],
    [["harpoon", "efootb", "guard"], ["harpoon", "e0x7"]],
    [["keg", "efootb", "boost"], ["keg", "e0x6"]],
    [["roundshot", "e0x1"], ["roundshot", "e2x4"]],
    [["boulder", "efootb", "boost"], ["boulder", "e0x6"], ["boulder", "e0x6"]],
    [["harpoon", "e2x3"], ["harpoon", "e2x3", "boost"]],
    [["boulder", "e2x3", "boost"], rock, rock, rock],
  ];
  plans.forEach((steps, i) => play(layoutByNumber(i + 1, defaultSave()), steps));
  play(layoutByNumber(40, defaultSave()), [ring, boost, ["keg", "e0x9", "boost"], ["keg", "e0x9"]]);
});

test("a daily repair, a shared bridge and all three weekly walls have playable routes", () => {
  const save = defaultSave();
  play(dailyLayout(save, "2026-12-12"), [gold, ["roundshot", "e2x3", "guard"], gold]);
  play(seedLayout(save, 123456), [ring, ["roundshot", "eprop0", "boost"], ["roundshot", "e2x5", "boost"]]);
  let road = roadStart(save, "2026-12-12");
  for (const steps of [
    [ring, drive],
    [["roundshot", "efootb", "guard"], ["roundshot", "e0x8", "boost"]],
    [ring, ["harpoon", "eprop0"]],
  ]) {
    const d = play(roadLayout(save, road), steps);
    const result = roadResult(road, { shots: d.turns, stars: 3 }, d.flags);
    if (result.best) assert.deepEqual(result.best, { shots: 6, stars: 9 });
    else road = result.swap;
  }
});
