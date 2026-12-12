// Dates use the local calendar. Do week arithmetic in UTC so a change in
// daylight saving time cannot skip or repeat one of the seven lanterns.
export const TIDES_KEY = 'craterwake-tides-v1';
const dayMs = 86400000;
const dateStamp = d => d.toISOString().slice(0, 10);
export function week(now = new Date()) {
  const time = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const weekday = (new Date(time).getUTCDay() + 6) % 7;
  const days = Array.from({length:7}, (_,i) => dateStamp(new Date(time + (i-weekday)*dayMs)));
  return { days, today: days[weekday] };
}

export function tideSeed(day) {
  let seed = 0x53414c54;
  for (const ch of day) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
  return seed >>> 0;
}

export function loadTides(source) {
  let data;
  try { data = JSON.parse(source); } catch {}
  const saved = data?.saved;
  const valid = Number.isInteger(saved?.seed) && saved.seed === (saved.seed >>> 0) &&
    typeof saved.bonus === 'boolean' && Array.isArray(saved.score) && saved.score.length === 2 &&
    saved.score.every(n => n === 0 || n === 1) && saved.score.includes(1) &&
    Array.isArray(saved.medals) && saved.medals.every(m => ['Untouched','Undertow','Bullseye'].includes(m)) &&
    (saved.day === null || (/^\d{4}-\d\d-\d\d$/.test(saved.day) && tideSeed(saved.day) === saved.seed));
  return {
    untimed: data?.untimed === true,
    wins: Array.isArray(data?.wins) ? data.wins.filter(s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s)).slice(-14) : [],
    saved: valid ? saved : null,
  };
}

export function recordRound(data, match, day, final) {
  // Never snapshot a half-settled world. The starting islands are completely
  // determined by the seed and the number of completed rounds.
  if (!final) {
    data.saved = { seed: match.seed, bonus: match.bonus, score: [...match.score], medals: [...match.medals], day };
  } else {
    if (data.saved?.seed === match.seed && data.saved.day === day) data.saved = null;
    if (day && match.score[0] === 2 && !data.wins.includes(day)) data.wins = [...data.wins,day].sort().slice(-14);
  }
}
