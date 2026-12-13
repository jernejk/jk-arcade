// JK Arcade tap guard v1. Inlined into every game page by `node test/tap-guard.cjs`.
// iOS Safari can zoom the page when taps land in quick succession, even where the CSS asks
// for touch-action: manipulation or none. Cancelling the later tap's touchend stops the zoom.
// That also drops the tap's click, so the guard dispatches one at the same point instead.
(() => {
  if (window.jkTapGuard) return;
  window.jkTapGuard = 1;
  const skip = 'input,textarea,select,[contenteditable]:not([contenteditable="false"])';
  let down = null, last = null;
  const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;
  addEventListener('touchstart', e => {
    const t = e.touches;
    down = t.length === 1 ? { x: t[0].clientX, y: t[0].clientY, at: e.timeStamp } : null;
    if (t.length > 1) last = null;
  }, { capture: true, passive: true });
  addEventListener('touchstart', e => {
    if (e.defaultPrevented) down = null;
  }, { passive: true });
  addEventListener('touchcancel', () => { down = last = null; }, { passive: true });
  addEventListener('touchend', e => {
    const t = e.changedTouches[0], start = down;
    down = null;
    if (!t || !start || e.touches.length || e.changedTouches.length > 1) { last = null; return; }
    const tap = { x: t.clientX, y: t.clientY, at: e.timeStamp };
    if (tap.at - start.at > 500 || !near(tap, start, 12)) { last = null; return; }
    const prev = last;
    last = tap;
    if (!prev || tap.at - prev.at > 500 || !e.cancelable || e.defaultPrevented) return;
    const hit = document.elementFromPoint(tap.x, tap.y) || e.target;
    if ([hit, e.target].some(el => el instanceof Element && el.closest(skip))) return;
    e.preventDefault();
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
