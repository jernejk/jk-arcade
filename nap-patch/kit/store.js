// One versioned save per game. A broken or hostile save becomes a fresh one, never a crash.
//
//   mend(raw)      turns whatever was stored into a valid save (raw may be anything)
//   join(a, b)     merges two saves of the same player, for two open tabs
export function openStore(key, {mend, join = (_, mine) => mine, storage = safeStorage()}) {
  const read = () => { try { return JSON.parse(storage?.getItem(key) ?? 'null'); } catch { return null; } };
  let seen = null;
  const load = () => { const raw = read(); seen = raw === null ? null : JSON.stringify(raw); return mend(raw); };
  const box = {data: load(), works: true};
  let timer = 0;
  box.flush = () => {
    clearTimeout(timer);
    timer = 0;
    try {
      const now = storage?.getItem(key) ?? null;
      // Another tab saved since we last looked. Keep the best of both.
      if (now !== null && now !== seen) { const theirs = read(); if (theirs !== null) Object.assign(box.data, join(mend(theirs), box.data)); }
      const text = JSON.stringify(box.data);
      if (text !== now) storage.setItem(key, text);
      seen = text;
      box.works = true;
    } catch { box.works = false; }
  };
  box.save = () => { timer ||= setTimeout(box.flush, 250); };
  box.reset = () => { clearTimeout(timer); timer = 0; try { storage?.removeItem(key); } catch { /* Private browsing. */ } seen = null; for (const k of Object.keys(box.data)) delete box.data[k]; Object.assign(box.data, mend(null)); };
  if (globalThis.addEventListener) {
    addEventListener('pagehide', box.flush);
    globalThis.document?.addEventListener('visibilitychange', () => { if (document.hidden) box.flush(); });
  }
  return box;
}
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
