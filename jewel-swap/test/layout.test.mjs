// Every screen the arcade cares about: nothing overlaps, nothing leaves the safe area, jewels stay big
// enough for a finger, and on an open iPhone Duo nothing you touch sits on the crease.
import assert from 'node:assert/strict';
import test from 'node:test';
import {benchPlaces, cabinetPlaces} from '../layout.js';
import {Show} from '../show.js';
import {TARGETS} from '../../test/devices.mjs';

const POSES = [...TARGETS, ...[['small', 375, 553], ['small-landscape', 667, 331], ['tablet', 820, 1106], ['tablet-landscape', 1180, 746], ['laptop', 1280, 720], ['desktop', 1920, 1080]].map(([name, width, height]) => ({name, width, height, inset: {top: 0, right: 0, bottom: 0, left: 0}}))];
const inside = (r, box, slack = .5) => r.x >= box.left - slack && r.y >= box.top - slack && r.x + r.width <= box.left + box.width + slack && r.y + r.height <= box.top + box.height + slack;
const meet = (a, b) => a.x < b.x + b.width - .5 && b.x < a.x + a.width - .5 && a.y < b.y + b.height - .5 && b.y < a.y + a.height - .5;
const round = b => ({x: b.x - b.width / 2, y: b.y - b.height / 2, width: b.width, height: b.height});
const apart = (all, what) => { const list = Object.entries(all); list.forEach(([a, r], i) => list.slice(i + 1).forEach(([b, q]) => assert.ok(!meet(r, q), `${what}: ${a} and ${b} overlap: ${JSON.stringify([r, q])}`))); };

for (const {name, width, height, inset} of POSES) {
  const box = {left: inset.left, top: inset.top, width: width - inset.left - inset.right, height: height - inset.top - inset.bottom, pageWidth: width};
  const crease = /^duo(-app)?-open(?!-portrait)/.test(name) ? width / 2 : 0, clear = (all, what) => { if (crease) for (const [part, r] of Object.entries(all)) assert.ok(r.x + r.width <= crease - 9 || r.x >= crease + 9, `${what}: ${part} on the crease ${JSON.stringify(r)}`); };
  const fits = (all, what) => { for (const [part, r] of Object.entries(all)) { assert.ok(inside(r, box), `${what}: ${part} leaves the screen ${JSON.stringify(r)}`); assert.ok(r.width > 0 && r.height >= 0, `${what}: ${part} is nothing`); } };
  test('a piece on the bench: ' + name, () => {
    for (const chips of [5, 6, 7, 8]) {
      // On a low screen the brass round the tray may go past the edge. The jewels may not.
      const p = benchPlaces(box, {chips}), what = name + ' with ' + chips, low = p.bench.height > box.height, all = {tray: round(low ? {...p.bench, height: p.bench.cell * 8} : p.bench), brooch: p.brooch, back: p.back, gear: p.gear, label: p.label, chips: p.chips};
      fits(all, what);
      apart(all, what);
      clear(all, what);
      // Eight rows can't be higher than the screen of the smallest phone on its side.
      assert.ok(p.bench.cell >= Math.min(44, box.height / 8) - 1e-9, `${what}: cells of ${p.bench.cell.toFixed(1)}`);
      assert.ok(Math.min(p.brooch.width, p.brooch.height * 1.126) >= 150, `${what}: a brooch of ${p.brooch.width.toFixed(0)} by ${p.brooch.height.toFixed(0)}`);
      assert.ok(p.back.width >= 44 && p.gear.width >= 44 && p.label.width >= 78, `${what}: a label of ${p.label.width.toFixed(0)}`);
      assert.ok(p.chips.width / p.chips.cols >= 34 && p.chips.height / Math.ceil(chips / p.chips.cols) >= 24, `${what}: no room for the counters`);
      const end = {hero: p.hero, panel: p.panel};
      fits(end, what);
      apart(end, what);
      clear(end, what);
      assert.ok(p.panel.width >= 236, `${what}: ${p.panel.width.toFixed(0)} for the words at the end`);
    }
  });
  test('the cabinet: ' + name, () => {
    for (const deck of [62, 124]) {
      const p = cabinetPlaces(box, {deck}), what = name + ' ' + deck, all = {case: round(p.bench), title: p.title, shop: p.shop, gear: p.gear, plate: p.plate, deck: p.deck};
      // The tall deck is only for columns too narrow for three buttons side by side.
      if (deck > 100 && cabinetPlaces(box).deck.width >= 318) continue;
      fits(all, what);
      // The title is a picture. Its empty corners may reach four pixels under the round buttons.
      apart({...all, title: {...p.title, y: p.title.y + 4.5, height: p.title.height - 4.5}}, what);
      clear(all, what);
      assert.equal(p.bench.cols * p.bench.rows, 12);
      assert.ok(p.bench.cell >= 72, `${what}: hollows of ${p.bench.cell.toFixed(0)}`);
    }
  });
}
// The arrows that say where the tray tips next hang on a rim. On a low screen the one above or below is off the page.
test('the countdown to the next tip is on the page on every screen, and a shake does not move it to another rim', () => {
  for (const {name, width, height, inset: {left, right, top, bottom}} of TARGETS) {
    const at = benchPlaces({width: width - left - right, height: height - top - bottom, left, top, pageWidth: width}, {chips: 6}), marks = [], quiet = {flush() {}};
    const show = new Show({view: [width, height], time: 0, lean: [0, 0], fx: quiet, batch: {...quiet, add: (k, x, y) => marks.push([x, y])}, bench: {wear: (k, view, x, y) => marks.push([x, y])}});
    Object.assign(show, {at, cell: at.bench.cell, flash: [], tray: {w: 8, h: 8, need: [], tips: 5, untilTip: 4}});
    const draw = () => { marks.length = 0; show.drawEdge(1); return marks.map(m => [...m]); };
    for (let way = 0; way < 4; way++) {
      show.tray.way = way;
      const still = draw();
      for (const [x, y] of still) assert.ok(x > left && x < width - right && y > top && y < height - bottom, `${name}, way ${way}: ${x.toFixed()}, ${y.toFixed()} is off the page`);
      for (const across of [true, false]) {
        show.beam(36, across, 0);
        for (let f = 0; f < 40; f++) { draw().forEach(([x, y], i) => assert.ok(Math.hypot(x - still[i][0], y - still[i][1]) < 30, `${name}, way ${way}: it jumps from ${still[i].map(Math.round)} to ${Math.round(x)}, ${Math.round(y)}`)); show.step(1 / 60); }
        for (let f = 0; f < 600; f++) show.step(1 / 60);
      }
    }
  }
});
