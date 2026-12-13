// JK Arcade tap guard v1. The source is jk-arcade/tap-guard.js; jk-arcade/test/tap-guard.cjs inlines it.
// iOS Safari can zoom the page when taps land close together in quick succession, even where
// the CSS asks for touch-action: manipulation or none. Cancelling the later tap's touchend stops
// the zoom. That also drops the tap's click, so the guard dispatches one in its place.
(() => {
  if (window.jkTapGuard) return;
  window.jkTapGuard = 1;
  const skip = 'input,textarea,select,[contenteditable]:not([contenteditable="false"])';
  let down = null, last = null;
  const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;
  const reach = (el, p) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 &&
      Math.hypot(Math.max(r.left - p.x, 0, p.x - r.right), Math.max(r.top - p.y, 0, p.y - r.bottom)) < 24;
  };
  addEventListener('touchstart', e => {
    const t = e.touches;
    down = t.length === 1 ? { x: t[0].clientX, y: t[0].clientY, at: e.timeStamp } : null;
    if (t.length > 1) last = null;
  }, { capture: true, passive: true });
  addEventListener('touchstart', e => {
    if (e.defaultPrevented) down = null;
  }, { passive: true });
  addEventListener('touchcancel', () => { down = last = null; }, { passive: true });
  // Remember where the browser sent the last tap's click: a tap just outside a control is
  // adjusted onto it, and a quick repeat should reach the same control.
  addEventListener('click', e => {
    if (last && e.detail > 0 && e.timeStamp >= last.at && e.target instanceof Element) last.clicked = e.target;
  }, { capture: true, passive: true });
  addEventListener('touchend', e => {
    const t = e.changedTouches[0], start = down;
    down = null;
    if (!t || !start || e.touches.length || e.changedTouches.length > 1) { last = null; return; }
    const tap = { x: t.clientX, y: t.clientY, at: e.timeStamp };
    if (tap.at - start.at > 500 || !near(tap, start, 12)) { last = null; return; }
    const prev = last;
    last = tap;
    if (!prev || tap.at - prev.at > 500 || !near(tap, prev, 64) || !e.cancelable || e.defaultPrevented) return;
    let hit = document.elementFromPoint(tap.x, tap.y) || e.target;
    if ([hit, e.target].some(el => el instanceof Element && el.closest(skip))) return;
    e.preventDefault();
    const before = prev.clicked;
    if (before && hit instanceof Element && hit !== before && hit.contains(before) && reach(before, tap)) hit = before;
    if (!(hit instanceof Element) || hit.closest(':disabled')) return;
    const init = {
      bubbles: true, cancelable: true, composed: true, view: window, detail: 1,
      clientX: t.clientX, clientY: t.clientY, screenX: t.screenX, screenY: t.screenY,
    };
    hit.dispatchEvent(typeof PointerEvent === 'function'
      ? new PointerEvent('click', { ...init, pointerId: 1, pointerType: 'touch', isPrimary: true })
      : new MouseEvent('click', init));
  }, { passive: false });
})();
