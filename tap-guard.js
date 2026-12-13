// JK Arcade tap guard v2. The source is jk-arcade/tap-guard.js; jk-arcade/test/tap-guard.cjs inlines it.
// iOS Safari can zoom the page when taps land close together in quick succession, even where
// the CSS asks for touch-action: manipulation or none: on canvases, boards and the space between
// controls. Cancelling the later tap's touchend stops the zoom but also drops its click, so the
// guard only does it where no control is under or near the finger (a tap close to a control is
// moved onto it by the browser, which a script can't reproduce) and dispatches the click itself.
// Mark any other element that takes taps, such as a heading with a click listener, with data-tap.
(() => {
  if (window.jkTapGuard) return;
  window.jkTapGuard = 2;
  const control = 'a[href],area[href],button,input,select,textarea,label,summary,video[controls],audio[controls],' +
    '[contenteditable]:not([contenteditable="false"]),[onclick],[data-action],[data-tap],' +
    '[role=button],[role=link],[role=checkbox],[role=radio],[role=switch],[role=tab],[role=menuitem],[role=option]';
  // Near means a control the finger could reach (not hidden, covered or inert) shows within 24 px.
  // The ring samples find any control there, including one with no box of its own (display:
  // contents). Then each control whose box comes within 24 px is looked for inside that disc: at
  // the nearest point of its box, at the point 24 px towards its centre (the deepest point of a round
  // button's edge), and on a 3 px grid (a strip left between overlays), and it must be that control.
  const at = (x, y) => document.elementFromPoint(x, y);
  const ring = [[0, 0]];
  for (const r of [12, 24]) for (let i = 0; i < 8; i++) ring.push([r * Math.cos(i * Math.PI / 4), r * Math.sin(i * Math.PI / 4)]);
  const grid = [];
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) if (Math.hypot(i, j) <= 8) grid.push([3 * i, 3 * j]);
  grid.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  const shows = (el, r, x, y) => x > r.left && x < r.right && y > r.top && y < r.bottom && el.contains(at(x, y));
  // A control with no box of its own (display: contents) shows through its children's boxes.
  const box = el => {
    const r = el.getBoundingClientRect();
    if (r.width || r.height || !el.children.length) return r;
    const all = [...el.children].map(box).filter(b => b.width || b.height);
    if (!all.length) return r;
    const left = Math.min(...all.map(b => b.left)), top = Math.min(...all.map(b => b.top));
    const right = Math.max(...all.map(b => b.right)), bottom = Math.max(...all.map(b => b.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };
  const nearControl = (x, y) => ring.some(([dx, dy]) => at(x + dx, y + dy)?.closest(control)) ||
    [...document.querySelectorAll(control)].some(el => {
      const r = box(el);
      const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (d > 24) return false;
      // Just inside the box's nearest point, and no further in than keeps it within 24 px.
      const e = Math.min(0.5, Math.max(0.01, (24 - d) / 2));
      const nx = Math.min(Math.max(x, r.left + e), r.right - e), ny = Math.min(Math.max(y, r.top + e), r.bottom - e);
      const cx = r.left + r.width / 2 - x, cy = r.top + r.height / 2 - y, k = Math.min(1, 24 / Math.hypot(cx, cy));
      return (Math.hypot(nx - x, ny - y) <= 24 && shows(el, r, nx, ny)) || shows(el, r, x + cx * k, y + cy * k) ||
        grid.some(([dx, dy]) => shows(el, r, x + dx, y + dy));
    });
  let down = null, last = null;
  const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) <= r;
  addEventListener('touchstart', e => {
    const t = e.touches;
    down = t.length === 1 ? { x: t[0].clientX, y: t[0].clientY, at: e.timeStamp } : null;
    if (t.length > 1) last = null;
  }, { capture: true, passive: true });
  addEventListener('touchstart', e => {
    if (e.defaultPrevented) down = null;
  }, { passive: true });
  // A finger that wanders is a drag, not a tap, even if it comes back.
  addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (down && t && !near({ x: t.clientX, y: t.clientY }, down, 12)) down = null;
  }, { capture: true, passive: true });
  addEventListener('touchcancel', () => { down = last = null; }, { passive: true });
  addEventListener('touchend', e => {
    const t = e.changedTouches[0], start = down;
    down = null;
    if (!t || !start || e.touches.length || e.changedTouches.length > 1) { last = null; return; }
    const tap = { x: t.clientX, y: t.clientY, at: e.timeStamp };
    // An end the page can't cancel means the browser already took the gesture (a scroll, say).
    if (!e.cancelable || tap.at - start.at > 500 || !near(tap, start, 12)) { last = null; return; }
    const prev = last;
    last = tap;
    // Generous on purpose: a paired tap away from controls only swaps its click for the same one.
    if (!prev || tap.at - prev.at > 500 || !near(tap, prev, 120) || e.defaultPrevented) return;
    const hit = document.elementFromPoint(tap.x, tap.y);
    if (!hit || nearControl(tap.x, tap.y)) return;
    e.preventDefault();
    const init = {
      bubbles: true, cancelable: true, composed: true, view: window, detail: 1,
      clientX: t.clientX, clientY: t.clientY, screenX: t.screenX, screenY: t.screenY,
    };
    hit.dispatchEvent(typeof PointerEvent === 'function'
      ? new PointerEvent('click', { ...init, pointerId: 1, pointerType: 'touch', isPrimary: true })
      : new MouseEvent('click', init));
  }, { passive: false });
})();
