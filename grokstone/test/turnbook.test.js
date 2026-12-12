import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { defaultSave, layoutByNumber, dailyLayout, seedLayout } from "../logic.js";
import { roadLayout, roadStart } from "../road.js";
import { createSiege } from "../physics.js";
import { startDuel } from "../duel.js";
import { captureTurn, readTurn, restoreTurn, TURN_KEY } from "../turnbook.js";

globalThis.Matter = createRequire(import.meta.url)("matter-js");
const save = defaultSave();
const today = "2026-12-13";
function fixture(layout) {
  return {
    layout, siege: createSiege(layout), duel: startDuel(layout), journal: ["Two stones"],
    profile: [], weaponId: layout.weapons[0], shots: 1, paidSpoil: new Set(), rubble: 0,
  };
}
function store(turn) {
  return { getItem(key) { assert.equal(key, TURN_KEY); return JSON.stringify(turn); } };
}

test("turn bookmarks round-trip all keeps, a dated daily, a shared seed and Bell Road", () => {
  const road = roadLayout(save, roadStart(save, today));
  for (const layout of [...Array.from({length:40},(_,i)=>layoutByNumber(i+1,save)),
    dailyLayout(save, "2026-01-15"), seedLayout(save, 1729), road]) {
    const state = fixture(layout);
    const b = [...state.siege.bodies.values()].find(block => block.grok.material !== "banner");
    b.grok.hp *= .4;
    state.duel.crews.add(layout.weapons[0]);
    const turn = captureTurn(state);
    const saved = readTurn(store(turn), save, today);
    assert.ok(saved, layout.name);
    const resumed = fixture(saved.layout);
    restoreTurn(resumed, saved.turn);
    assert.deepEqual(captureTurn(resumed), turn);
    assert.equal(resumed.duel.turns, 1);
    if (layout === road) assert.equal(readTurn(store(turn), save, "2026-12-14"), null);
  }
});

test("removed stones, loose pieces, ties and the original upgrade set survive a trip to the yard", () => {
  const state = fixture(layoutByNumber(5, save));
  const { siege } = state;
  const [a, b, c] = [...siege.bodies.values()].filter(b => b.grok.material !== "banner" && b.grok.id !== state.duel.bell);
  siege.bodies.delete(c.grok.id);
  siege.broken.push(c.grok);
  state.paidSpoil.add(b.grok.id);
  for (const body of [a,b]) {
    siege.Body.setStatic(body, false);
    siege.Body.setAngle(body, .375);
    siege.Body.setPosition(body, {x: body.position.x+20, y: body.position.y-16});
  }
  siege.constraints.push({bodyA:a,bodyB:b,length:18});
  const turn = captureTurn(state);
  const bought = {...save, upgrades:{thick:true}};
  const saved = readTurn(store(turn), bought, today);
  assert.ok(saved);
  const restored = fixture(saved.layout);
  restoreTurn(restored, saved.turn);
  assert.deepEqual(captureTurn(restored), turn);
  assert.equal(restored.siege.bodies.get(a.grok.id).isStatic,false);
  assert.equal(restored.siege.bodies.has(c.grok.id),false);
});

test("invalid or stale bookmarks cannot alter permanent progress", () => {
  const original = structuredClone(save);
  const turn = captureTurn(fixture(layoutByNumber(1, save)));
  for (const diff of [{shots: -1}, {stones: []}, {signature: -1}, {profile:["iron"]},
    {ties:[["x","y",3]]}, {journal:[5]}, {stones:[["x",10]]}]) {
    assert.equal(readTurn(store({...turn,...diff}), save, today), null);
  }
  assert.equal(readTurn({getItem(){throw Error();}}, save),null);
  assert.deepEqual(save,original);
});
