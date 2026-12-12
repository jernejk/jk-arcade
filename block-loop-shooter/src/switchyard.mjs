// Each branch starts and ends at the station. Only new contacts at the gap
// can chain. A capital letter marks glass, which can only break in a chain.
export const colours = 'rbyv';
export const names = ['Coral', 'Blue', 'Gold', 'Violet'];

export function groups(track) {
  const out = [];
  for (let i = 0; i < track.length; i++) {
    const colour = track[i].toLowerCase();
    let g = out.at(-1);
    if (g?.colour !== colour) {
      g = { colour, first:i, count:0, glass:false };
      out.push(g);
    }
    g.count++;
    if (track[i] !== colour) g.glass = true;
  }
  return out;
}

export function create({tracks, ammo, forks=0, ordered=false, reverses=0}) {
  return {tracks:tracks.slice(), ammo, forks, ordered, reverses};
}
export const rack = (state, reverse) => reverse ? [...state.ammo].reverse().join('') : state.ammo;
export const clear = state => state.tracks.every(track => !track);
function collapse(track, target) {
  const runs = groups(track);
  let index = runs.findIndex(g => g.first === target.first);
  const waves = [[runs[index]]];
  let left = index - 1, right = index + 1;
  while (left >= 0 && right < runs.length && runs[left].colour === runs[right].colour) {
    waves.push([runs[left--], runs[right++]]);
  }
  const start = runs[left+1].first, end = runs[right]?.first ?? track.length;
  return { track:track.slice(0,start) + track.slice(end), waves };
}

export function fire(state, [lane, at, fork=false, reverse=false]) {
  const {tracks, forks, ordered, reverses} = state;
  if (reverse && (!reverses || !ordered || state.ammo.length<2)) return null;
  const ammo = rack(state,reverse);
  if (!Number.isInteger(lane) || !tracks[lane] || !Number.isInteger(at)) return null;
  const target = groups(tracks[lane]).find(g => at >= g.first && at < g.first + g.count);
  if (!target || target.glass) return null;
  const colour = target.colour;
  const available = ordered ? ammo.slice(0,1) : ammo;
  const spend = available.includes(colour) ? colour : '*';
  if (!available.includes(spend)) return null;
  const hits = [];
  hits[lane] = collapse(tracks[lane], target);
  if (fork) {
    if (!forks || !tracks[1-lane]) return null;
    const twin = groups(tracks[1-lane]).find(g => !g.glass && g.colour === colour);
    if (!twin) return null;
    hits[1-lane] = collapse(tracks[1-lane], twin);
  }
  const next = { ordered, reverses:reverses-Number(reverse), tracks:tracks.map((t,i) => hits[i]?.track ?? t),
    ammo:ammo.replace(spend,''), forks:forks - (fork ? 1 : 0) };
  return {next, hits, spend, depth:Math.max(...hits.filter(Boolean).map(h => h.waves.length))};
}

export function moves(state) {
  const out = [];
  for (const [lane,track] of state.tracks.entries()) {
    for (const g of groups(track)) {
      for (const fork of (state.forks ? [false,true] : [false])) {
        for (const reverse of (state.reverses ? [false,true] : [false])) {
          const move = reverse ? [lane,g.first,fork,true] : [lane,g.first,fork];
          const shot = fire(state,move);
          if (shot) out.push({move,...shot});
        }
      }
    }
  }
  return out;
}

// Prefer big reactions, memoize failed branches. Each edge spends one charge.
export function solve(state, failed = new Set()) {
  if (clear(state)) return [];
  if (!state.ammo) return null;
  const key = state.tracks.join('/') + ':' + state.ammo + state.forks + ':' + state.reverses + ':' + state.ordered;
  if (failed.has(key)) return null;
  const length = shot => shot.next.tracks.join('').length;
  for (const {move,next} of moves(state).sort((a,b) => length(a) - length(b))) {
    const rest = solve(next,failed);
    if (rest) return [move,...rest];
  }
  failed.add(key);
  return null;
}
