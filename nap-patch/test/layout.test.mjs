// Every screen the arcade cares about: nothing overlaps, nothing leaves the safe area, squares stay
// big enough for a finger, and on an open iPhone Duo nothing you tap sits on the crease.
import assert from 'node:assert/strict';
import test from 'node:test';
import {BINDING, homePlaces, playPlaces} from '../layout.js';

// width, height, then the insets: left, top, right, bottom
export const POSES = {
  'duo-folded': [382, 580], 'duo-folded-landscape': [594, 368], 'duo-open': [951, 585], 'duo-open-portrait': [669, 867], 'duo-side-by-side': [385, 571],
  'duo-app-folded': [466, 678, 0, 0, 84, 34], 'duo-app-folded-landscape': [678, 466, 84, 0, 0, 34], 'duo-app-open': [951, 669, 0, 0, 84, 20], 'duo-app-open-turned': [951, 669, 84, 0, 0, 20],
  'duo-app-open-short': [951, 587, 0, 0, 84, 20], 'duo-app-open-portrait': [669, 951, 0, 82, 0, 34], pro: [402, 681], 'pro-landscape': [756, 352], 'pro-app': [402, 874, 0, 62, 0, 34],
  'pro-app-landscape': [874, 402, 62, 0, 62, 21], small: [375, 553], laptop: [1280, 720], desktop: [1920, 1080], tablet: [820, 1106],
};
const boxOf = ([w, h, l = 0, t = 0, r = 0, b = 0]) => ({left: l, top: t, width: w - l - r, height: h - t - b, pageWidth: w});
const corner = c => ({x: c.x - c.width / 2, y: c.y - c.height / 2, width: c.width, height: c.height});
const inside = (r, box, slack = 0) => r.x >= box.left - slack && r.y >= box.top - slack && r.x + r.width <= box.left + box.width + slack && r.y + r.height <= box.top + box.height + slack;
const meet = (a, b) => a.x < b.x + b.width - .5 && b.x < a.x + a.width - .5 && a.y < b.y + b.height - .5 && b.y < a.y + a.height - .5;

for (const [name, pose] of Object.entries(POSES)) {
  const box = boxOf(pose), crease = name.startsWith('duo-app-open') && box.width > box.height || name === 'duo-open' ? pose[0] / 2 : 0;
  test('a quilt fits: ' + name, () => {
    for (const n of [5, 6, 7, 8, 9]) {
      const at = playPlaces(box, n), quilt = {x: at.board.x - at.board.size / 2, y: at.board.y - at.board.size / 2, width: at.board.size, height: at.board.size}, basket = corner(at.basket);
      for (const [what, r] of Object.entries({quilt, head: at.head, tray: at.tray, basket})) assert.ok(inside(r, box), `${n}: ${what} leaves the screen ${JSON.stringify(r)}`);
      assert.ok(!meet(quilt, at.head) && !meet(quilt, at.tray) && !meet(at.head, at.tray) && !meet(quilt, basket), `${n}: something overlaps`);
      const edge = at.board.size * BINDING / n / 2;
      if (!(n >= 9 && Math.min(box.width, box.height) < 440)) assert.ok(inside({x: quilt.x - edge, y: quilt.y - edge, width: quilt.width + 2 * edge, height: quilt.height + 2 * edge}, box, 1), `${n}: the binding is cut off`);
      assert.ok(at.board.size / n >= 38, `${n}: squares of ${(at.board.size / n).toFixed(1)}`);
      assert.ok(basket.width >= 140 && at.tray.width >= 200, 'room for the basket and two buttons');
      if (crease) for (const r of [quilt, at.tray, at.head]) assert.ok(r.x + r.width <= crease - 11 || r.x >= crease + 11, `${n}: on the crease ${JSON.stringify(r)}`);
    }
  });
  test('home fits: ' + name, () => {
    const at = homePlaces(box, 190), room = corner(at.room);
    for (const [what, r] of Object.entries({room, title: at.title, deck: at.deck, gear: at.gear})) assert.ok(inside(r, box), `${what} leaves the screen ${JSON.stringify(r)}`);
    assert.ok(!meet(room, at.deck) && !meet(at.title, at.deck) && !meet(at.gear, at.deck) && !meet(at.gear, at.title), 'something overlaps');
    assert.ok(room.width >= 150, 'the painting is ' + room.width.toFixed(0) + ' wide');
    if (crease) assert.ok(at.deck.x >= crease + 11 && room.x + room.width <= crease - 11, 'on the crease');
  });
}
