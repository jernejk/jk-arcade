// Turns a flat drawing into a place for every jewel. No drawing here, only sums on a grid.
//
// Each patch of one colour is packed from its edge inwards, the way a setter lays pavé: the next
// stone goes where it touches the most of what is there already. A drawing that is the same left
// and right gets the same stones left and right.
export const COLOURS = [[224, 16, 48], [255, 138, 0], [255, 224, 0], [0, 176, 80], [16, 96, 240], [144, 48, 224], [255, 255, 255]];

// Which of the seven colours each pixel has, or -1 for the ground and the lines between patches.
export function read(rgb, width, height) {
  const out = new Int8Array(width * height).fill(-1);
  for (let i = 0; i < out.length; i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    if (Math.max(r, g, b) < 96) continue;
    let best = -1, least = 9000;
    COLOURS.forEach(([x, y, z], k) => { const d = (r - x) ** 2 + (g - y) ** 2 + (b - z) ** 2; if (d < least) { least = d; best = k; } });
    out[i] = best;
  }
  return out;
}
// Joined-up patches, biggest first. Specks are dropped.
export function patches(ink, w, h, least = 60) {
  const of = new Int32Array(w * h).fill(-1), list = [];
  for (let start = 0; start < ink.length; start++) {
    if (ink[start] < 0 || of[start] >= 0) continue;
    const id = list.length, cells = [start], colour = ink[start];
    of[start] = id;
    for (let q = 0; q < cells.length; q++) { const c = cells[q], x = c % w; for (const d of [x ? c - 1 : -1, x < w - 1 ? c + 1 : -1, c - w, c + w]) if (d >= 0 && d < ink.length && of[d] < 0 && ink[d] === colour) { of[d] = id; cells.push(d); } }
    list.push({id, colour, cells});
  }
  for (const p of list) { p.mx = p.cells.reduce((s, c) => s + c % w, 0) / p.cells.length; p.my = p.cells.reduce((s, c) => s + Math.floor(c / w), 0) / p.cells.length; }
  return list.filter(p => p.cells.length >= least).sort((a, b) => b.cells.length - a.cells.length);
}
// Drawing `i` of a sheet of four by three, in the middle of its own w × h and as big as fits.
export function lift(sheet, W, H, i, w, h, most = 1.22) {
  const x0 = i % 4 * W / 4, y0 = Math.floor(i / 4) * H / 3, own = new Int8Array(w * h).fill(-1), ink = new Int8Array(W * H).fill(-1);
  const mine = sheet.filter(p => p.mx >= x0 && p.mx < x0 + W / 4 && p.my >= y0 && p.my < y0 + H / 3);
  let left = W, right = 0, top = H, low = 0;
  for (const p of mine) for (const c of p.cells) { const x = c % W, y = Math.floor(c / W); ink[c] = p.colour; left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); low = Math.max(low, y); }
  const scale = Math.min(most, (w - 26) / (right - left + 1), (h - 22) / (low - top + 1)), cx = (left + right) / 2, cy = (top + low) / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.round(cx + (x - w / 2 + .5) / scale), v = Math.round(cy + (y - h / 2 + .5) / scale); if (u >= left && u <= right && v >= top && v <= low) own[y * w + x] = ink[v * W + u]; }
  return own;
}
// Distance from every pixel to the nearest one that is outside `inside` (exact, Felzenszwalb).
export function distance(inside, w, h) {
  const far = 1e9, f = Float64Array.from(inside, v => v ? far : 0), line = new Float64Array(Math.max(w, h));
  const pass = (n, at) => {
    const v = new Int32Array(n), z = new Float64Array(n + 1);
    let k = 0;
    z[0] = -far; z[1] = far;
    for (let q = 0; q < n; q++) line[q] = f[at(q)];
    for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (line[q] + q * q - line[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = far; }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; f[at(q)] = (q - v[k]) ** 2 + line[v[k]]; }
  };
  for (let x = 0; x < w; x++) pass(h, y => y * w + x);
  for (let y = 0; y < h; y++) pass(w, x => y * w + x);
  return Float32Array.from(f, Math.sqrt);
}
// Stones of radius `r` in one patch. `axis` is the line the patch mirrors itself in, or null.
export function fill(patch, field, w, r, {slack = 1.6, axis = null, gap = 1.04} = {}) {
  const cells = patch.cells.filter(c => field[c] >= r - slack && (axis === null || c % w <= axis + .5 && (Math.abs(c % w - axis) < .75 || axis - c % w >= r * gap)));
  const near = new Float32Array(cells.length), next = new Float32Array(cells.length).fill(1e9), out = [], full = 2 * r * gap;
  cells.forEach((c, i) => { near[i] = field[c] - r + slack; });
  const lay = (x, y) => { out.push({x, y}); for (let i = 0; i < cells.length; i++) { if (near[i] < 0) continue; const c = cells[i], d = Math.hypot(c % w - x, Math.floor(c / w) - y) - full; if (d < 0) near[i] = -1; else if (d < near[i]) { next[i] = near[i]; near[i] = d; } else if (d < next[i]) next[i] = d; } };
  for (;;) {
    let best = -1, least = 1e9;
    for (let i = 0; i < cells.length; i++) { if (near[i] < 0) continue; const s = Math.min(next[i], 60) + near[i] * .6; if (s < least) { least = s; best = i; } }
    if (best < 0) break;
    const x = cells[best] % w, y = Math.floor(cells[best] / w), middle = axis !== null && Math.abs(x - axis) < .75;
    lay(middle ? axis : x, y);
    if (axis !== null && !middle) lay(2 * axis - x, y);
  }
  // Let them settle: away from each other and from the edge, so the gaps are even.
  const depth = (x, y) => field[Math.round(y) * w + Math.round(x)] ?? 0;
  for (let round = 0; round < 90; round++) {
    const push = .5 * (1 - round / 90) + .08, moves = out.map(p => {
      let dx = 0, dy = 0;
      for (const q of out) { if (q === p) continue; const x = p.x - q.x, y = p.y - q.y, d = Math.hypot(x, y) || 1, over = full * 1.22 - d; if (over > 0) { dx += x / d * over; dy += y / d * over; } }
      const d = depth(p.x, p.y), over = r * 1.12 - d;
      if (over > 0) { const gx = depth(p.x + 2, p.y) - depth(p.x - 2, p.y), gy = depth(p.x, p.y + 2) - depth(p.x, p.y - 2), g = Math.hypot(gx, gy) || 1; dx += gx / g * over * 1.4; dy += gy / g * over * 1.4; }
      return [dx * push * .5, dy * push * .5];
    });
    out.forEach((p, i) => { const x = p.x + moves[i][0], y = p.y + moves[i][1]; if (axis !== null && Math.abs(p.x - axis) < .01) { if (depth(p.x, y) >= r - slack - 1) p.y = y; } else if (depth(x, y) >= r - slack - 1) { p.x = x; p.y = y; } });
  }
  // Each stone is as big as its place allows, within reason.
  for (const p of out) { let room = depth(p.x, p.y) + slack; for (const q of out) if (q !== p) room = Math.min(room, Math.hypot(p.x - q.x, p.y - q.y) / 2 / (1 + (gap - 1) * .6)); p.r = Math.max(r * .84, Math.min(r * 1.2, room)); }
  return out;
}
// The long direction of a patch, so stones point along petals and stems.
export function lie(patch, w) {
  const n = patch.cells.length, mx = patch.cells.reduce((s, c) => s + c % w, 0) / n, my = patch.cells.reduce((s, c) => s + Math.floor(c / w), 0) / n;
  let xx = 0, yy = 0, xy = 0;
  for (const c of patch.cells) { const x = c % w - mx, y = Math.floor(c / w) - my; xx += x * x; yy += y * y; xy += x * y; }
  const lean = Math.sqrt((xx - yy) ** 2 + 4 * xy * xy) / (xx + yy);
  return {x: mx, y: my, angle: .5 * Math.atan2(2 * xy, xx - yy), lean};
}

// The whole piece. `colours` is how many kinds of jewel it takes and `stones` about how many in all.
// With `pearls`, one colour more is shared out and the smallest of them becomes about that many pearls.
export function piece(ink, w, h, {colours = 7, stones = 140, pearls = 0} = {}) {
  if (pearls) colours++;
  const list = patches(ink, w, h), area = Array(7).fill(0);
  for (const p of list) area[p.colour] += p.cells.length;
  // Find the line it mirrors itself in, if any.
  const every = new Set(list.flatMap(p => p.cells)), xs = [...every].map(c => c % w), left = Math.min(...xs), right = Math.max(...xs);
  let axis = null, agree = 0;
  for (let a = (left + right) / 2 - 8; a <= (left + right) / 2 + 8; a += .5) { let same = 0; for (const c of every) { const x = 2 * a - c % w; if (x >= 0 && x < w && every.has(c - c % w + x)) same++; } if (same > agree) { agree = same; axis = a; } }
  if (agree / every.size < .93) axis = null;
  const twin = new Map();
  if (axis !== null) for (const p of list) {
    const flip = new Set(p.cells.map(c => { const x = Math.round(2 * axis - c % w); return x >= 0 && x < w ? c - c % w + x : -1; }));
    let best = null, most = 0;
    for (const q of list) { const same = q.cells.reduce((n, c) => n + flip.has(c), 0), share = same / Math.max(p.cells.length, q.cells.length); if (share > most) { most = share; best = q; } }
    if (most > .84) twin.set(p, best);
  }
  // Fewer kinds of jewel than colours in the drawing: colours share a jewel, as evenly as can be,
  // and never two that touch each other.
  const used = area.map((a, k) => [a, k]).filter(([a]) => a > 0).map(([, k]) => k), touch = new Set();
  const label = new Int32Array(w * h).fill(-1);
  for (const p of list) for (const c of p.cells) label[c] = p.colour;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = label[y * w + x]; if (a < 0) continue; for (const [dx, dy] of [[9, 0], [0, 9], [7, 7], [-7, 7]]) { const b = label[(y + dy) * w + x + dx]; if (x + dx >= 0 && x + dx < w && y + dy < h && b >= 0 && b !== a) touch.add(Math.min(a, b) * 8 + Math.max(a, b)); } }
  const total = area.reduce((a, b) => a + b, 0), groups = [];
  let best = null, least = 1e9;
  (function share(i) {
    if (i === used.length) {
      if (groups.length !== Math.min(colours, used.length)) return;
      const each = groups.map(g => g.reduce((s, k) => s + area[k], 0)), even = total / groups.length;
      let cost = each.reduce((s, a) => s + Math.log(a / even) ** 2, 0);
      for (const g of groups) for (const a of g) for (const b of g) if (a < b && touch.has(a * 8 + b)) cost += .5;
      if (cost < least) { least = cost; best = groups.map(g => g.slice()); }
      return;
    }
    for (const g of groups) { g.push(used[i]); share(i + 1); g.pop(); }
    if (groups.length < colours) { groups.push([used[i]]); share(i + 1); groups.pop(); }
  })(0);
  const kindOf = new Map(best.flatMap(g => { const kind = g.reduce((a, b) => area[a] > area[b] ? a : b); return g.map(k => [k, kind]); })), kinds = best.map(g => kindOf.get(g[0]));
  const field = distance(Uint8Array.from(label, v => v >= 0 ? 1 : 0), w, h), own = new Map(list.map(p => { const inside = new Uint8Array(w * h); for (const c of p.cells) inside[c] = 1; return [p, distance(inside, w, h)]; }));
  const covers = kinds.map(kind => list.filter(p => kindOf.get(p.colour) === kind).reduce((s, p) => s + p.cells.length, 0));
  const lay = sizes => {
    const out = [], done = new Set();
    for (const p of list) {
      if (done.has(p)) continue;
      // A leg or a stalk is too narrow for the stones of a wing.
      const kind = kindOf.get(p.colour), thick = own.get(p).reduce((a, b) => Math.max(a, b), 0), r = Math.min(sizes[kinds.indexOf(kind)], Math.max(mean * .62, thick)), other = twin.get(p), way = lie(p, w);
      const add = (stones, patch, k, way) => { done.add(patch); for (const s of stones) out.push({...s, kind: k, patch: patch.id, way}); };
      if (other === p) add(fill(p, own.get(p), w, r, {axis}), p, kind, way);
      else {
        const mine = fill(p, own.get(p), w, r);
        add(mine, p, kind, way);
        // The other side is the same patch seen in a mirror, whatever its colour.
        if (other && !done.has(other) && twin.get(other) === p) { const k = kindOf.get(other.colour), flip = mine.map(s => ({...s, x: 2 * axis - s.x})); if (Math.abs(Math.min(sizes[kinds.indexOf(k)], Math.max(mean * .62, thick)) / r - 1) < .12) add(flip, other, k, lie(other, w)); }
      }
    }
    return out;
  };
  // Stone sizes that make the counts even, as far as the sizes stay close to each other.
  const even = stones / kinds.length, mean = Math.sqrt(total * .74 / Math.PI / stones), shell = pearls ? covers.indexOf(Math.min(...covers)) : -1;
  const big = shell < 0 ? 0 : Math.min(mean * 1.55, Math.max(mean, Math.sqrt(covers[shell] * .7 / Math.PI / pearls)));
  let sizes = covers.map((a, i) => i === shell ? big : Math.min(mean * 1.3, Math.max(mean * .78, Math.sqrt(a * .74 / Math.PI / even)))), out = lay(sizes);
  for (let round = 0; round < 7; round++) {
    const count = kinds.map(k => out.filter(s => s.kind === k).length), all = out.length, scale = Math.sqrt(all / stones);
    const next = sizes.map((r, i) => i === shell ? r : Math.min(mean * 1.34, Math.max(mean * .74, r * scale ** .9 * (Math.max(1, count[i]) / (all / kinds.length)) ** .22)));
    const tried = lay(next), cost = list => { const n = kinds.filter((_, i) => i !== shell).map(k => list.filter(s => s.kind === k).length); return Math.abs(Math.log(list.length / stones)) * 2 + n.reduce((s, v) => s + Math.abs(Math.log(Math.max(.5, v) * kinds.length / list.length)), 0) / kinds.length; };
    if (cost(tried) < cost(out)) out = tried;
    sizes = next;
  }
  // A colour can still have far more than its share, or be missing. Then a field of it gets a heart
  // of another colour, or takes turns with it along its length, the way pavé shades from one to the next.
  const jewels = kinds.filter((_, i) => i !== shell), wantPearls = shell < 0 ? 0 : pearls;
  if (shell >= 0) for (const s of out) if (s.kind === kinds[shell]) s.kind = 7;
  for (let k = 0; k < 7 && jewels.length < colours - (shell >= 0 ? 1 : 0); k++) if (!kinds.includes(k)) jewels.push(k);
  const count = k => out.reduce((n, s) => n + (s.kind === k), 0), pairs = list.filter(p => !twin.has(p) || twin.get(p) === p || list.indexOf(p) < list.indexOf(twin.get(p)));
  // Ways to take some stones out of a field and its mirror image.
  const ways = kind => pairs.flatMap(p => {
    const both = [p.id, twin.get(p)?.id], in_ = out.filter(s => s.kind === kind && both.includes(s.patch)), field = own.get(p), at = s => { const d = own.get(list.find(q => q.id === s.patch)); return d[Math.round(s.y) * w + Math.round(s.x)]; };
    if (in_.length < 3) return [];
    const heart = in_.filter(s => at(s) > s.r * 1.9), turns = [];
    for (const id of new Set(both)) in_.filter(s => s.patch === id).sort((a, b) => (a.x - b.x) * Math.cos(a.way.angle) + (a.y - b.y) * Math.sin(a.way.angle) || a.y - b.y).forEach((s, i) => { if (i % 2) turns.push(s); });
    return [[heart, 0], [in_, .12], [axis === null || twin.get(p) !== p ? turns : [], heart.length > 2 ? .7 : .24]].filter(([o]) => o.length).map(([stones, price]) => ({stones, price}));
  });
  const near = (stones, kind) => stones.reduce((n, s) => n + out.some(q => q.kind === kind && !stones.includes(q) && Math.hypot(q.x - s.x, q.y - s.y) < s.r + q.r + 5), 0) / stones.length;
  for (let round = 0; round < 12; round++) {
    const all = out.filter(s => s.kind !== 7).length, even = all / jewels.length, short = wantPearls - count(7);
    if (-short > wantPearls * .4) {
      // More pearls than anybody wants to carry down.
      const spare = ways(7).filter(o => count(7) - o.stones.length >= wantPearls * .6).sort((a, b) => Math.abs(a.stones.length + short) - Math.abs(b.stones.length + short))[0], to = jewels.slice().sort((a, b) => count(a) - count(b))[0];
      if (spare) { for (const s of spare.stones) s.kind = to; continue; }
    }
    const order = jewels.slice().sort((a, b) => count(b) - count(a)), many = order[0], few = order.at(-1), pearl = short > wantPearls * .25;
    if (!pearl && count(many) < even * 1.4 && count(few) > even * .62) break;
    let best = null, least = 1e9;
    for (const from of pearl ? order.slice(0, 3) : count(many) < even * 1.15 ? order.slice(0, 3) : [many]) for (const o of ways(from)) {
      const left = count(from) - o.stones.length;
      if (left < even * .55) continue;
      const goal = pearl ? short : (count(from) - count(few)) / 2, cost = Math.abs(Math.log(o.stones.length / Math.max(1, goal))) + o.price + near(o.stones, pearl ? 7 : few) * .7;
      if (cost < least) { least = cost; best = o; }
    }
    if (!best) break;
    for (const s of best.stones) s.kind = pearl ? 7 : few;
  }
  // Petal by petal, and along each of them, so you see one thing finished before the next one starts.
  const order = list.slice().sort((a, b) => { const p = lie(a, w), q = lie(b, w); return Math.round(p.y / 40) - Math.round(q.y / 40) || p.x - q.x; }).map(p => p.id);
  out.sort((a, b) => order.indexOf(a.patch) - order.indexOf(b.patch) || (a.x - b.x) * Math.cos(a.way.angle) + (a.y - b.y) * Math.sin(a.way.angle));
  // Which jewel each field shows, 1 to 8 (0 for the lines), and the same with the lines shared out to their neighbours.
  const fields = new Uint8Array(w * h), nearest = new Uint8Array(w * h);
  for (const p of list) {
    const stones = out.filter(s => s.patch === p.id), edge = stones.filter(s => own.get(p)[Math.round(s.y) * w + Math.round(s.x)] <= s.r * 1.9), most = new Map();
    for (const s of edge.length ? edge : stones) most.set(s.kind, (most.get(s.kind) ?? 0) + 1);
    const kind = [...most].sort((a, b) => b[1] - a[1])[0]?.[0] ?? kindOf.get(p.colour);
    for (const c of p.cells) fields[c] = kind + 1;
  }
  let edge = [];
  for (let c = 0; c < fields.length; c++) if (fields[c]) { nearest[c] = fields[c]; edge.push(c); }
  while (edge.length) { const next = []; for (const c of edge) { const x = c % w; for (const d of [x ? c - 1 : -1, x < w - 1 ? c + 1 : -1, c - w, c + w]) if (d >= 0 && d < nearest.length && !nearest[d]) { nearest[d] = nearest[c]; next.push(d); } } edge = next; }
  return {stones: out, axis, xs: [left, right], fields, nearest: nearest.map(k => k ? k - 1 : 0)};
}
