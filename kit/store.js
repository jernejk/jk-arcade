// One versioned save per game. A broken or hostile save becomes a fresh one, never a crash.
//
//   mend(raw)   turns whatever was stored into a valid save (raw may be anything)
//   rules       how two open tabs come together, by key. '*' stands for every key of a map.
//               Without a rule a tab only writes the values it changed itself.
//   version     the `v` this release writes. A save from a later release is never written over.
//
// `onchange` hears that another tab saved something and `data` now has it. `onfail` hears that the
// browser keeps nothing: the game goes on, but should say so.
export function openStore(key, {mend, rules = {}, version = Infinity, storage = safeStorage()}) {
  const parse = text => { try { return JSON.parse(text ?? 'null'); } catch { return null; } };
  const later = raw => { const {v} = plain(raw); return typeof v === 'number' && v > version; }, box = {data: {}, works: !!storage, newer: false, onnewer: null, onchange: null, onfail: null};
  // `seen` is the text in storage when we last looked, `was` the same save as this tab reads it.
  let seen = null, timer = 0;
  try { seen = storage?.getItem(key) ?? null; } catch { box.works = false; }
  let was = mend(parse(seen));
  box.data = mend(parse(seen));
  box.newer = later(parse(seen));
  // Brings in what another tab saved, then stores what this one changed.
  box.flush = () => {
    clearTimeout(timer);
    timer = 0;
    if (box.newer) return;
    let changed = false;
    try {
      const now = storage?.getItem(key) ?? null;
      if (now !== seen) {
        const raw = parse(now);
        if (later(raw)) { box.newer = true; box.onnewer?.(); return; }
        adopt(box.data, blend(mend(raw), box.data, was, rules));
        was = mend(raw);
        seen = now;
        changed = true;
      }
      if (!same(box.data, was)) {
        const text = JSON.stringify(box.data);
        storage.setItem(key, text);
        seen = text;
        was = JSON.parse(text);
        box.works = true;
      }
    } catch { box.works = false; }
    if (!box.works) box.onfail?.();
    if (changed) box.onchange?.();
  };
  box.save = () => { timer ||= setTimeout(box.flush, 250); };
  box.reset = () => {
    clearTimeout(timer);
    timer = 0;
    if (box.newer) return;
    try {
      if (later(parse(storage?.getItem(key)))) { box.newer = true; box.onnewer?.(); return; }
      storage?.removeItem(key);
    } catch { /* Private browsing. */ }
    seen = null;
    was = mend(null);
    adopt(box.data, mend(null));
  };
  if (globalThis.addEventListener) {
    addEventListener('pagehide', box.flush);
    // Coming back, a tab that changed nothing picks up what the others did.
    globalThis.document?.addEventListener('visibilitychange', box.flush);
    // Two windows side by side hear of each other at once.
    addEventListener('storage', e => { if (e.key === key || e.key === null) box.flush(); });
  }
  return box;
}
export const same = (a, b) => a === b || (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((v, i) => same(v, b[i]))
  : isMap(a) && isMap(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.hasOwn(b, k) && same(a[k], b[k])));
const isMap = v => v !== null && typeof v === 'object' && !Array.isArray(v);
// Fills an object with another one's values and keeps every inner object the game may hold on to.
function adopt(into, from) {
  for (const k of Object.keys(into)) if (!Object.hasOwn(from, k)) delete into[k];
  for (const [k, v] of Object.entries(from)) if (isMap(v) && isMap(into[k])) adopt(into[k], v); else into[k] = v;
}
// What this tab changed since `was`, on top of what is stored now.
export function blend(theirs, mine, was, rule) {
  if (same(mine, was)) return theirs;
  if (typeof rule === 'function') return rule(theirs, mine, was);
  if (!isMap(theirs) || !isMap(mine)) return mine;
  const out = {};
  for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
    const v = blend(theirs[k], mine[k], isMap(was) ? was[k] : undefined, rule?.[k] ?? rule?.['*']);
    if (v !== undefined) out[k] = v;
  }
  return out;
}
// Rules for values two tabs may both move on: counters, records, bits, lists, and things to keep whole.
export const gain = (theirs = 0, mine = 0, was = 0) => theirs + Math.max(0, mine - was);
export const best = (theirs = 0, mine = 0) => Math.max(theirs, mine);
export const marks = (theirs = 0, mine = 0, was = 0) => theirs | mine & ~was;
export const union = (theirs = [], mine = [], was = []) => [...new Set([...theirs, ...mine.filter(v => !was.includes(v))])];
// A list both may add to and take from.
export const both = (theirs = [], mine = [], was = []) => [...new Set([...theirs.filter(v => mine.includes(v) || !was.includes(v)), ...mine.filter(v => !was.includes(v))])];
export const either = (theirs = false, mine = false) => theirs || mine;
export const own = (_, mine) => mine;
function safeStorage() { try { return globalThis.localStorage ?? null; } catch { return null; } }

// Checks for mend(). Each returns a good value or the fallback.
export const whole = (v, lo, hi, other = lo) => Number.isSafeInteger(v) && v >= lo && v <= hi ? v : other;
export const amount = (v, lo, hi, other = lo) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : other;
export const flag = (v, other) => typeof v === 'boolean' ? v : other;
export const oneOf = (v, list, other = list[0]) => list.includes(v) ? v : other;
export const plain = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
export const listOf = (v, keep, most = 10000) => Array.isArray(v) ? v.slice(0, most).filter(keep) : [];
export function mapOf(v, goodKey, value, most = 10000) {
  const out = {};
  for (const [k, item] of Object.entries(plain(v)).slice(0, most)) {
    if (!goodKey(k)) continue;
    const kept = value(item);
    if (kept !== undefined) out[k] = kept;
  }
  return out;
}
export const dayKey = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
export const isDay = v => typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v + 'T12:00:00Z')) && new Date(v + 'T12:00:00Z').toISOString().slice(0, 10) === v;
export const dayNumber = key => Math.floor(Date.parse(key + 'T12:00:00Z') / 864e5);
export const dayFrom = n => new Date(n * 864e5 + 432e5).toISOString().slice(0, 10);
