// Every screen the arcade cares about: nothing overlaps, nothing leaves the safe area, the figure stays big enough
// for a finger, and on an open iPhone Duo nothing you touch sits on the crease.
import assert from 'node:assert/strict';
import test from 'node:test';
import {ABOVE, BELOW, LEAST, fold, playPlaces} from '../layout.js';
import {SHELVES} from '../bodies.js';
import {figureOf} from '../figure.js';
import {Stage} from '../stage.js';
import {TARGETS} from '../../test/devices.mjs';

const POSES = [...TARGETS, ...[['small', 375, 553], ['small-landscape', 667, 331], ['tablet', 820, 1106], ['tablet-landscape', 1180, 746], ['laptop', 1280, 720], ['desktop', 1920, 1080]].map(([name, width, height]) => ({name, width, height, inset: {top: 0, right: 0, bottom: 0, left: 0}}))];
const inside = (r, box, slack = .5) => r.x >= box.left - slack && r.y >= box.top - slack && r.x + r.width <= box.left + box.width + slack && r.y + r.height <= box.top + box.height + slack;
const meet = (a, b) => a.x < b.x + b.width - .5 && b.x < a.x + a.width - .5 && a.y < b.y + b.height - .5 && b.y < a.y + a.height - .5;
const apart = (all, what) => { const list = Object.entries(all); list.forEach(([a, r], i) => list.slice(i + 1).forEach(([b, q]) => assert.ok(!meet(r, q), `${what}: ${a} and ${b} overlap: ${JSON.stringify([r, q])}`))); };
const boxOf = ({width, height, inset}) => ({left: inset.left, top: inset.top, width: width - inset.left - inset.right, height: height - inset.top - inset.bottom, pageWidth: width});

for (const pose of POSES) test('the table: ' + pose.name, () => {
  const {name, width} = pose, box = boxOf(pose), p = playPlaces(box), {unit, wide} = p.shelf;
  const shelf = {x: p.shelf.x - wide * unit / 2, y: p.shelf.y - ABOVE * unit, width: wide * unit, height: (ABOVE + BELOW) * unit}, touch = {back: p.back, gear: p.gear, undo: p.undo, hint: p.hint}, all = {...touch, label: p.label, count: p.count, shelf};
  for (const [part, r] of Object.entries({...all, area: p.area, hero: p.hero, panel: p.panel})) assert.ok(inside(r, box) && r.width > 40 && r.height > 40, `${name}: ${part} ${JSON.stringify(r)}`);
  apart(all, name);
  // The figure may reach a little under the shelf, where only the hanks end.
  apart({...touch, label: p.label, count: p.count, area: p.area, shelf: {...shelf, height: shelf.height - 7}}, name);
  apart({hero: p.hero, panel: p.panel}, name);
  for (const r of Object.values(touch)) assert.ok(r.width >= 44 && r.height >= 44, name);
  assert.ok(wide >= LEAST - 1e-9, `${name}: the shelf has to hold three spools and four pegs, not ${wide.toFixed(1)}`);
  assert.ok(unit >= 24.5, `${name}: spools of ${unit.toFixed(1)}`);
  assert.ok(p.panel.width >= 268 && p.label.width >= 170, `${name}: ${p.panel.width.toFixed(0)} for the words at the end`);
  assert.ok(Math.min(p.area.width, p.area.height) >= 310, `${name}: a figure in ${p.area.width.toFixed(0)} by ${p.area.height.toFixed(0)}`);
  const crease = /^duo(-app)?-open(?!-portrait)/.test(name) ? width / 2 : 0;
  assert.equal(fold(box) > 0, !!crease, name);
  if (crease) for (const [part, r] of Object.entries({...all, area: p.area, hero: p.hero, panel: p.panel})) assert.ok(r.x + r.width <= crease - 9 || r.x >= crease + 9, `${name}: ${part} on the crease ${JSON.stringify(r)}`);
});
// How big a cell of the figure gets, by the camera's own sums. A tap takes the nearest cord up to 26 pixels away, and
// two fingers bring everything twice as close.
test('the cells of every figure are big enough for a finger on every phone', () => {
  for (const on of SHELVES.flatMap(s => s.things)) {
    const {reach, middle} = figureOf(on), tall = Stage.prototype.tall.call({reach, middle}, .44);
    for (const pose of TARGETS) {
      const {area} = playPlaces(boxOf(pose)), cell = Math.min(area.width / (reach * 2 + .8), area.height / tall);
      assert.ok(cell > 20, `${on} on ${pose.name}: ${cell.toFixed(1)} px`);
    }
  }
});
