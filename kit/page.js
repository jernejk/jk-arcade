// Page plumbing every game shares: safe areas, dialogs, the offline worker and small manners.
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const debug = new URLSearchParams(location.search).has('debug');

// h('button', {class: 'big', onclick}, 'Play') makes an element.
export function h(tag, props = {}, ...inside) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'html') el.innerHTML = value;
    else if (key in el && key !== 'list' && typeof value !== 'string') el[key] = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...inside.flat(9).filter(v => v !== undefined && v !== null && v !== false));
  return el;
}
// Calls back with the box left inside the safe areas whenever the page or the fold changes.
export function watchSafeBox(run) {
  const probe = h('div', {'aria-hidden': 'true', style: 'position:fixed;visibility:hidden;pointer-events:none;z-index:-1;inset:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'});
  // Half a turn can swap the insets and keep every size. This corner grows and shrinks with them.
  const corner = h('div', {style: 'position:fixed;left:0;top:0;width:env(safe-area-inset-left,0px);height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;z-index:-1', 'aria-hidden': 'true'});
  document.body.append(probe, corner);
  let last = '';
  const measure = () => {
    const r = probe.getBoundingClientRect(), box = {left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height, pageWidth: document.documentElement.clientWidth, pageHeight: Math.max(innerHeight, r.bottom)};
    const key = Object.values(box).join();
    if (key === last || !box.width || !box.height) return;
    last = key;
    run(box);
  };
  const observer = new ResizeObserver(measure);
  observer.observe(probe);
  observer.observe(corner);
  addEventListener('resize', measure);
  addEventListener('orientationchange', () => setTimeout(measure, 120));
  document.addEventListener('visibilitychange', () => setTimeout(measure, 60));
  setInterval(measure, 1000);
  measure();
  return measure;
}
// Opens a <dialog> and resolves when it closes. Escape and a tap outside close it unless `firm`.
export function openDialog(dialog, {firm = false} = {}) {
  return new Promise(done => {
    if (!dialog.isConnected) document.body.append(dialog);
    const outside = e => { if (e.target === dialog && !firm) { const r = dialog.firstElementChild?.getBoundingClientRect(); if (!r || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } };
    const stay = e => { if (firm) e.preventDefault(); };
    dialog.addEventListener('click', outside);
    dialog.addEventListener('cancel', stay);
    dialog.addEventListener('close', () => { dialog.removeEventListener('click', outside); dialog.removeEventListener('cancel', stay); done(dialog.returnValue); }, {once: true});
    if (!dialog.open) dialog.showModal();
  });
}
export function offline(script = './sw.js') {
  if (!('serviceWorker' in navigator) || debug || !/^https?:$/.test(location.protocol)) return;
  addEventListener('load', async () => {
    try {
      // The rest of the art and music arrives once the game is up, so the first visit stays quick.
      // A new release takes over while you play, and fetches its own.
      navigator.serviceWorker.addEventListener('controllerchange', () => navigator.serviceWorker.controller?.postMessage('fill'));
      const registration = await navigator.serviceWorker.register(script);
      await navigator.serviceWorker.ready;
      registration.active?.postMessage('fill');
    } catch { /* The game still plays online. */ }
  });
}
export async function share(data) {
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share(data); return 'shared'; }
    await navigator.clipboard.writeText([data.text, data.url].filter(Boolean).join('\n'));
    return 'copied';
  } catch (error) { return error?.name === 'AbortError' ? 'cancelled' : 'failed'; }
}
export const buzz = pattern => { try { navigator.vibrate?.(pattern); } catch { /* No motor. */ } };
