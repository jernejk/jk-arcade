// Where everything goes, for any screen. Pure sums, so test/layout.test.mjs can try every phone.
//   box   the part of the page inside the safe areas: {left, top, width, height, pageWidth}
// Every rectangle is {x, y, width, height} from its top left corner, in page pixels. A tray is given
// by its middle, because that is how it is drawn.
export const RIM = .2;                          // cells of brass on each side of the tray
const FINGER = 44, HEAD = 48, CHIP = 36, ROUND = 384 / 341;  // a brooch is a little wider than it is high
const isWide = box => box.width > box.height * 1.05;
// An open iPhone Duo folds down the middle of the page. Nothing you touch goes near the crease.
const fold = box => box.width >= 780 && box.width <= 1000 && box.height < 760 ? (box.pageWidth ?? box.left * 2 + box.width) / 2 - box.left : 0;
const inside = (box, r) => ({...r, x: r.x + box.left, y: r.y + box.top});

export function benchPlaces(box, {across = 8, down = 8, chips = 7} = {}) {
  const {width: W, height: H} = box, wide = across + 2 * RIM, high = down + 2 * RIM, at = (x, y, width, height) => inside(box, {x, y, width, height});
  const tray = (x, y, cell) => ({x: box.left + x, y: box.top + y, cell, width: cell * wide, height: cell * high});
  // Counters stand in one row when each gets enough room, else in two.
  const rows = width => width / chips >= 42 ? 1 : 2, panel = Math.min(262, H * .46);
  if (!isWide(box)) {
    // A finished brooch comes up close, with the words under it.
    const wideAs = Math.min(W - 24, 460), end = {hero: at(10, 30, W - 20, H - panel - 44), panel: at((W - wideAs) / 2, H - panel - 6, wideAs, panel)};
    const least = Math.min(230, H * .27), cell = Math.min((W - 4) / wide, 76, Math.max(FINGER, (H - HEAD - CHIP - least) / high)), tall = cell * high, spare = H - tall - HEAD - CHIP - 8;
    const bench = tray(W / 2, H - tall / 2 - Math.min(10, Math.max(1, spare * .02)), cell), top = H - tall - (H - (bench.y - box.top) - tall / 2);
    if (spare < 150) {
      // Short: the words and the counters go either side of the brooch, and the buttons above them.
      const mid = Math.min(top * ROUND, W - 176), side = (W - mid) / 2;
      return {wide: false, tight: true, ...end, bench, brooch: at(side, 2, mid, top - 6), back: at(4, 2, 48, 48), gear: at(W - 52, 2, 48, 48), label: at(8, 50, side - 10, top - 56), chips: {...at(W - side + 2, 50, side - 8, top - 56), cols: 2}, note: at(8, top - 6, W - 16, 0)};
    }
    const col = Math.min(W - 16, 640);
    return {wide: false, tight: false, ...end, bench, back: at((W - col) / 2 - 4, 2, 48, 48), gear: at((W + col) / 2 - 44, 2, 48, 48), label: at((W - col) / 2 + 48, 2, col - 96, HEAD), brooch: at((W - col) / 2, HEAD + 2, col, top - HEAD - CHIP - 8), chips: {...at((W - Math.min(col, chips * 62)) / 2, top - CHIP - 5, Math.min(col, chips * 62), CHIP), cols: chips}, note: at((W - col) / 2, top - 6, col, 0)};
  }
  const crease = fold(box), after = W - crease, right = !crease || after > crease - 20, big = crease ? Math.max(after, crease) : 0;
  // On a low screen the brass goes past the edge before a jewel gets smaller than a fingertip.
  const cell = Math.min(Math.max((H - 6) / high, Math.min(FINGER, H / down)), crease ? (big - 14) / wide : Math.min((W - 224) / wide, W * .64 / wide), 84), size = cell * wide, small = crease ? W - big : 0;
  const gap = Math.min(40, W * .02), col = Math.min(crease ? small - 26 : W - size - gap - 12, 480), all = col + gap + size;
  const x0 = crease ? (right ? (crease - 12 - col) / 2 + 2 : crease + 14 + (small - 18 - col) / 2) : Math.max(4, (W - all) / 2), tx = crease ? (right ? crease + 10 + (after - 12) / 2 : (crease - 10) / 2) : x0 + col + gap + size / 2;
  const narrow = col < 250, head = narrow ? 68 : HEAD, lines = rows(col), foot = lines * CHIP, tall = Math.min(H - 6, Math.max(cell * high, 300)), y0 = (H - tall) / 2, room = tall - head - foot - 10, brooch = Math.min(room, col / ROUND), spare = room - brooch;
  // On a wide screen the picture stays near its words and counters instead of drifting apart.
  const pad = Math.max(0, spare) * .30, top = y0 + pad, half = crease ? (right ? [4, crease - 18, crease + 14, after - 18] : [crease + 14, after - 18, 4, crease - 18]) : [W * .02, W * .54, W * .58, W * .40], words = Math.min(half[3], 440), low = Math.min(300, H - 12);
  const end = {hero: at(half[0], 8, half[1], H - 16), panel: at(half[2] + (half[3] - words) / 2, (H - low) / 2, words, low)};
  return {wide: true, tight: false, narrow, ...end, bench: tray(tx, H / 2, cell), back: at(x0 - 2, top, 48, 48), gear: at(x0 + col - 46, top, 48, 48), label: at(x0 + 48, top, col - 96, head), brooch: at(x0, top + head + 2, col, room - 2 * pad), chips: {...at(x0 + (col - Math.min(col, lines === 1 ? chips * 62 : 4 * 62)) / 2, y0 + tall - pad - foot, Math.min(col, lines === 1 ? chips * 62 : 4 * 62), foot), cols: lines === 1 ? chips : Math.ceil(chips / 2)}, note: at(x0, y0 + tall - pad, col, 0)};
}

// The cabinet: a case with twelve hollows. Its rim is thinner, because its cells are bigger.
export const SLIM = .42;
export function cabinetPlaces(box, {deck = 62} = {}) {
  const {width: W, height: H} = box, rim = RIM * SLIM * 2 + .06, at = (x, y, width, height) => inside(box, {x, y, width, height});
  const bench = (x, y, cell, cols, rows) => ({x: box.left + x, y: box.top + y, cell, cols, rows, width: cell * (cols + rim), height: cell * (rows + rim)});
  if (!isWide(box)) {
    const col = Math.min(W - 16, 560), plate = 54, title = Math.min(66, Math.max(46, H * .08)), free = H - deck - plate - title - 10, cell = Math.min((W - 4) / (3 + rim), free / (4 + rim), 190), tall = cell * (4 + rim), spare = free - tall, y = title + 4 + spare * .3;
    const wide = Math.min(col - 104, title * 6.4);
    return {wide: false, title: at((W - wide) / 2, Math.max(0, spare * .1) + 2, wide, title), gear: at(W - 52, 2, 48, 48), shop: at(4, 2, 48, 48), bench: bench(W / 2, y + tall / 2, cell, 3, 4), plate: at((W - col) / 2, y + tall + 2 + spare * .1, col, plate), deck: at((W - col) / 2, H - deck - 2 - spare * .2, col, deck)};
  }
  const crease = fold(box), after = W - crease, right = crease && after > crease + 20, big = crease ? Math.max(crease, after) : 0, least = Math.min(300, Math.max(196, W * .3));
  const cell = Math.min((H - 8) / (3 + rim), crease ? (big - 16) / (4 + rim) : (W - least - 24) / (4 + rim), 200), size = cell * (4 + rim), gap = Math.min(48, W * .02), col = Math.min(crease ? W - big - 28 : W - size - gap - 10, 420), all = size + gap + col;
  const x0 = crease ? (right ? crease + 8 + (after - 10 - size) / 2 : (crease - 8 - size) / 2) : Math.max(4, (W - all) / 2), cx = crease ? (right ? (crease - 14 - col) / 2 : crease + 14 + (after - 18 - col) / 2) : x0 + size + gap;
  // Two small buttons, the title, the name of the case and the big buttons, all in one block.
  const title = Math.min(col / 6, H * .2, 76), plate = col < 250 ? 72 : 58, block = 44 + title + 12 + plate + 8 + deck, y = Math.max(2, (H - block) / 2), wide = Math.min(col, title * 7), under = y + 44 + title + 12;
  return {wide: true, shop: at(cx - 4, y, 48, 48), gear: at(cx + col - 44, y, 48, 48), title: at(cx + (col - wide) / 2, y + 44, wide, title), bench: bench(x0 + size / 2, H / 2, cell, 4, 3), plate: at(cx, under, col, plate), deck: at(cx, under + plate + 8, col, deck)};
}
