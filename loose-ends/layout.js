// Where everything goes, for any screen. Pure sums, so test/layout.test.mjs can try every phone.
//   box   the part of the page inside the safe areas: {left, top, width, height, pageWidth}
// Every rectangle is {x, y, width, height} from its top left corner, in page pixels.
const HEAD = 48, FOOT = 60;
const isWide = box => box.width > box.height * 1.05;
// An open iPhone Duo folds down the middle of the page. Nothing you touch goes near the crease.
export const fold = box => box.width >= 780 && box.width <= 1000 && box.height < 760 ? (box.pageWidth ?? box.left * 2 + box.width) / 2 - box.left : 0;

// The shelf: `y` is the top of its board. Spools stand 1.95 cells above it, cords hang 1.55 below.
export const ABOVE = 1.95, BELOW = 1.6, LEAST = 10.6;
export function playPlaces(box) {
  const {width: W, height: H} = box, at = (x, y, width, height) => ({x: x + box.left, y: y + box.top, width, height});
  const shelf = (mid, top, width) => { const unit = Math.min(46, width / LEAST), wide = Math.min(width / unit, 15); return {x: box.left + mid, y: box.top + top + ABOVE * unit, unit, wide, height: (ABOVE + BELOW) * unit}; };
  if (!isWide(box)) {
    const col = Math.min(W - 8, 640), left = (W - col) / 2, rack = shelf(W / 2, HEAD + 2, Math.min(W - 10, 690)), under = HEAD + 2 + rack.height, low = Math.min(H * .5, 292), wide = Math.min(W - 16, 460);
    return {
      wide: false, back: at(left, 0, 48, 48), gear: at(left + col - 48, 0, 48, 48), label: at(left + 48, 0, col - 96, HEAD), shelf: rack,
      area: at(0, under - 6, W, H - under - FOOT + 2), undo: at(left + 6, H - FOOT, 116, 54), hint: at(left + col - 122, H - FOOT, 116, 54), count: at(left + 126, H - FOOT, col - 252, 54), note: at(left + 8, H - FOOT - 8, col - 16, 0),
      hero: at(0, 6, W, H - low - 12), panel: at((W - wide) / 2, H - low - 4, wide, low),
    };
  }
  const crease = fold(box), after = W - crease, right = !crease || after > crease - 20;
  // The shelf and the buttons on one side, the figure on the other. On an open Duo the bigger half goes to the figure.
  const col = crease ? (right ? crease - 16 : after - 16) : Math.min(520, Math.max(270, W * .45)), x0 = crease && !right ? crease + 14 : crease ? 2 : Math.max(2, (W - Math.min(W, 1300)) / 2), rack = shelf(x0 + col / 2, 0, col - 6);
  const button = col < 310 ? 98 : 116, block = HEAD + 6 + rack.height + 10 + 54, y = Math.max(0, Math.min((H - block) / 2, H * .24)), top = y + HEAD + 6, foot = top + rack.height + 10;
  const fx = crease ? (right ? crease + 12 : 2) : x0 + col + 6, fw = crease ? (right ? after - 14 : crease - 14) : W - x0 * 2 - col - 6, low = Math.min(H, 300);
  // The longest note with its button is 124 high. It hangs below the buttons, or on a low screen stands at the figure's feet.
  const says = Math.min(fw - 12, 400), note = H - foot - 54 >= 140 ? {...at(x0 + 4, foot + 54 + 10, col - 8, 0), hangs: true} : at(fx + (fw - says) / 2, H - 6, says, 0);
  return {
    wide: true, back: at(x0, y, 48, 48), gear: at(x0 + col - 48, y, 48, 48), label: at(x0 + 48, y, col - 96, HEAD), shelf: {...rack, y: rack.y + top},
    area: at(fx, 2, fw, H - 4), undo: at(x0 + 4, foot, button, 54), hint: at(x0 + col - 4 - button, foot, button, 54), count: at(x0 + 6 + button, foot, col - 12 - button * 2, 54), note,
    hero: at(fx, 2, fw, H - 4), panel: at(x0, (H - low) / 2, col, low),
  };
}
