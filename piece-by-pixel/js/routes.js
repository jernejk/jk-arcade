// Sky Mail edition 1. Keep seed rules stable so shared links and saved paths agree.
export function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}

export function shiftDate(key, offset) {
  const day = new Date(key + 'T12:00:00');
  day.setDate(day.getDate() + offset);
  return dateKey(day);
}

export function validKey(key) {
  return /^[1-9]\d{0,7}$/.test(key) || (/^\d{4}-\d\d-\d\d$/.test(key) && shiftDate(key, 0) === key);
}

// Recover entries independently. Validate the actual moves lazily in restore().
export function readJournal(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { /* missing or damaged journal */ }
  const book = {seen:data?.seen === true, done:{}, saves:{}};
  for (const [key, rank] of Object.entries(data?.done ?? {})) {
    if (validKey(key) && (rank === 1 || rank === 2)) book.done[key] = rank;
  }
  for (const [key, save] of Object.entries(data?.saves ?? {})) {
    if (validKey(key) && Array.isArray(save?.trail)) {
      book.saves[key] = {trail:save.trail, aided:save.aided === true};
    }
  }
  return book;
}

function dice(key) {
  let seed = 2166136261;
  for (const c of 'airmail/' + key) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  return n => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor(n * seed / 4294967296);
  };
}

export function neighbors(n, a) {
  return [a-n, a+n, a% n ? a-1 : -1, a%n < n-1 ? a+1 : -1].filter(i => i>=0 && i<n*n);
}

export const edge = (a,b) => Math.min(a,b)*64 + Math.max(a,b);

export function route(key) {
  const daily = key.includes('-');
  const rand = dice(key);
  const level = daily ? 2 + rand(2) : Math.min(5, Math.floor((+key-1)/3));
  const n = level < 1 ? 4 : level < 3 ? 5 : 6;
  const size = n*n;
  const scene = daily ? rand(10) : (9 + Math.floor((+key-1)/4)) % 10;
  // Backbite moves reconnect an endpoint to an interior neighbour, reversing
  // the intervening segment. Every intermediate walk still covers the square.
  const path = Array.from({length:size}, (_,i) => Math.floor(i/n)%2 ? i+n-1-2*(i%n) : i);
  for (let i=0; i<12*size; i++) {
    if (rand(2)) path.reverse();
    const options = neighbors(n,path[0]).filter(x => x !== path[1]);
    const at = path.indexOf(options[rand(options.length)]);
    path.unshift(...path.splice(0,at).reverse());
  }
  const count = n + (level<2 ? 2 : 0);
  const stops = Array.from({length:count}, (_,i) =>
    path[Math.round(i*(size-1)/(count-1)) + (i && i<count-1 && level ? rand(3)-1 : 0)]);
  const walls = [];
  const spare = [];
  for (const a of path) for (const b of neighbors(n,a)) {
    if (a<b && Math.abs(path.indexOf(a)-path.indexOf(b))>1) spare.push(edge(a,b));
  }
  for (let i=0; i<(level ? n+1 : 0); i++) walls.push(spare.splice(rand(spare.length),1)[0]);
  const stamp = daily ? rand(24) : (+key-1)%4 + 4*Math.floor((+key-1)/40);
  const winds = {};
  const windCount = daily ? rand(4) : level < 4 ? 0 : 1 + rand(level-1);
  const available = path.filter(i=>!stops.includes(i));
  for (let i=0; i<windCount; i++) {
    const a = available.splice(rand(available.length),1)[0];
    winds[a] = path[path.indexOf(a)+1];
  }
  return { key, daily, scene, n, stops, walls, path, stamp, winds };
}

export function check(r, trail, b) {
  const a = trail.at(-1);
  if (!neighbors(r.n,a).includes(b)) return 'Move one square horizontally or vertically.';
  if (r.winds[a]!=null && r.winds[a]!==b) return 'Leave a wind square in the arrow direction.';
  if (r.walls.includes(edge(a,b))) return 'Go around the red fence.';
  if (trail.includes(b)) return 'Already visited.';
  const next = r.stops.find(x => !trail.includes(x));
  if (r.stops.includes(b) && b!==next) return 'Visit stop ' + (r.stops.indexOf(next)+1) + ' first.';
  if (b===r.stops.at(-1) && trail.length<r.n*r.n-1) return 'Fill every square before the last stop.';
  return '';
}

export function restore(r, trail) {
  const result = [r.stops[0]];
  if (Array.isArray(trail) && trail[0]===result[0]) {
    for (const b of trail.slice(1)) {
      if (check(r,result,b)) break;
      result.push(b);
    }
  }
  return result;
}

// Prefer a completion of the player's own route. Bound work on slower phones.
// The generated path is always a valid fallback, even after a dead end.
export function guide(r, trail) {
  let budget = 4500;
  const attempt = trail.slice();
  function search() {
    if (attempt.length===r.path.length) return true;
    if (--budget<0) return false;
    if (attempt.every((v,i)=>r.path[i]===v)) {
      attempt.push(...r.path.slice(attempt.length));
      return true;
    }
    for (const b of neighbors(r.n,attempt.at(-1))) {
      if (check(r,attempt,b)) continue;
      attempt.push(b);
      if (search()) return true;
      attempt.pop();
    }
    return false;
  }
  if (search()) return {cell:attempt[trail.length], rewind:false};
  const first = trail.findIndex((v,i)=>v!==r.path[i]);
  return {cell:trail[first-1], rewind:true};
}
