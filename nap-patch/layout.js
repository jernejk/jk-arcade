// Where everything goes, for any screen. Pure sums, so test/layout.test.mjs can try every phone.
//   box   the part of the page inside the safe areas: {left, top, width, height}
// Every rectangle is {x, y, width, height} from its top left corner, in page pixels.
const HEAD = 50, TOOL = 66, BASKET = .559, ROOM = 1.5, TITLE = .7164;
export const BINDING = .42;            // squares of edging a quilt shows, both sides together
const isWide = box => box.width > box.height * 1.05;
// An open iPhone Duo folds down the middle of the page. Nothing you tap goes near the crease.
const fold = box => box.width >= 780 && box.width <= 1000 && box.height < 760 ? (box.pageWidth ?? box.left * 2 + box.width) / 2 - box.left : 0;

export function playPlaces(box, n) {
  const at = arrange(box, n), low = at.wide ? at.head.y + at.head.height : at.board.y + at.board.size * (1 + BINDING / n) / 2, ears = at.basket.y - at.basket.height * .5 - 4;
  // The coach speaks from the gap above the basket when there is one, else from the foot of the tray.
  at.coach = ears - low >= 116 ? {x: at.tray.x, y: low + 6, width: at.tray.width, high: true} : {x: at.tray.x, y: at.tray.y + at.tray.height - 6, width: at.tray.width, high: false};
  return at;
}
function arrange(box, n) {
  const {left, top, width: W, height: H} = box, full = 1 + BINDING / n, rect = (x, y, width, height) => ({x: left + x, y: top + y, width, height});
  if (!isWide(box)) {
    // A quilt of nine lets its edging run off a narrow screen, so the squares stay big enough.
    const least = Math.max(128, Math.min(200, W * .3)), bleed = n >= 9 && W < 440, side = Math.min(bleed ? W - 6 : (W - 8) / full, (H - HEAD - least) / full, 780), tall = side * full;
    const spare = H - HEAD - tall, tray = Math.min(spare, Math.max(least, Math.min(250, spare * .76))), gap = (spare - tray) / 2;
    // With height to spare the basket grows and stands a little above the two buttons.
    const roomy = tray >= 205, col = Math.min(W - 16, 620), wide = Math.min(roomy ? col - 96 : col - 2 * (TOOL + 12), (tray - (roomy ? 34 : 6)) / BASKET * .82, 340), foot = roomy ? 30 : 8;
    return {
      wide: false, head: rect((W - Math.min(W - 16, 760)) / 2, 2, Math.min(W - 16, 760), HEAD - 4), tray: rect((W - col) / 2, H - tray, col, tray),
      board: {x: left + W / 2, y: top + HEAD + gap + tall / 2, size: side}, basket: {x: left + W / 2, y: top + H - foot - wide * BASKET / 2, width: wide, height: wide * BASKET},
    };
  }
  // With a crease, the quilt takes the roomier half and the basket the other.
  const crease = fold(box), after = W - crease, swap = crease && after > crease + 20, big = swap ? after : crease, small = W - big;
  // On a low screen a quilt of nine lets its edging run off, top and bottom.
  const side = Math.min(n >= 9 && H < 440 ? H - 6 : (H - 10) / full, (crease ? big - 24 : W - 236) / full, 820), quilt = side * full;
  const col = Math.min(crease ? small - 32 : W - quilt - 28, 430), gap = 20, spare = W - quilt - gap - col;
  const inHalf = (from, size, wide) => from + (size - wide) / 2;
  const bx = crease ? (swap ? crease + 12 : 0) + (big - 12) / 2 : spare / 2 + quilt / 2, cx = crease ? inHalf(swap ? 4 : crease + 20, small - 24, col) : spare / 2 + quilt + gap;
  const tall = Math.min(H - 10, Math.max(quilt, 330)), y0 = (H - tall) / 2, tray = Math.min(tall - HEAD - 4, 400);
  // A desktop has height to spare, so the basket comes up beside the middle of the quilt.
  const up = H > 700 ? (tall - HEAD - 4 - tray) / 2 : 0;
  // Buttons go under the basket, or to its sides when the screen is low and wide.
  const beside = col >= 330 && tray < 290, low = beside ? 10 : TOOL + 2, wide = Math.min(beside ? col - 2 * (TOOL + 10) : col - 8, (tray - low - 44) / BASKET, 400);
  return {
    wide: true, head: rect(cx, y0, col, HEAD - 4), tray: rect(cx, y0 + tall - tray - up, col, tray),
    board: {x: left + bx, y: top + H / 2, size: side}, basket: {x: left + cx + col / 2, y: top + y0 + tall - up - low - wide * BASKET / 2, width: wide, height: wide * BASKET},
  };
}
// `deck` is the height the buttons need at that width.
export function homePlaces(box, deck = 190) {
  const {left, top, width: W, height: H} = box, rect = (x, y, width, height) => ({x: left + x, y: top + y, width, height});
  if (!isWide(box)) {
    const col = Math.min(W - 24, 480), title = Math.min(W * .60, 270, H * .235 / TITLE), over = title * TITLE * .80;
    const tall = Math.min(H - deck - over - 26, (W - 34) * ROOM, 860), free = H - deck - over - tall - 14, y = over + 4 + Math.max(0, free) * .4;
    return {wide: false, title: rect((W - title) / 2, y - over, title, title * TITLE), room: {x: left + W / 2, y: top + y + tall / 2, width: tall / ROOM, height: tall}, deck: rect((W - col) / 2, H - deck - 8, col, deck), gear: rect(W - 56, 6, 48, 48)};
  }
  const crease = fold(box), tall = Math.min(H - 26, (crease ? crease - 40 : W * .46) * ROOM, 860), wide = tall / ROOM, gap = Math.min(64, W * .05);
  const col = Math.min(crease ? W - crease - 40 : W - wide - gap - 34, 400), all = wide + gap + col, x0 = crease ? (crease - 12 - wide) / 2 : (W - all) / 2, cx = crease ? crease + 22 + (W - crease - 34 - col) / 2 : x0 + wide + gap;
  const title = Math.min(col * .92, (H - deck - 26) / TITLE, 360), high = title * TITLE, block = high + 12 + deck, y = Math.max(6, (H - block) / 2);
  return {wide: true, title: rect(Math.min(cx + (col - title) / 2, W - 62 - title), y, title, high), room: {x: left + x0 + wide / 2, y: top + H / 2, width: wide, height: tall}, deck: rect(cx, y + high + 12, col, deck), gear: rect(W - 54, 6, 48, 48)};
}
