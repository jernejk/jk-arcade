import {colours, create, fire, clear} from './switchyard.mjs';

// Reverse a sequence of legal shots. Grow outside-in collisions in the gaps
// between different colours. Verify the route forward, including the automatic
// twin target, which must be the first exposed match on the opposite branch.
export function dispatch(seed, {shots=5, forks=1, glass=2, wild=1, size=4}={}) {
  let n = 712;
  for (const c of String(seed)) n = Math.imul(n ^ c.charCodeAt(0),16777619);
  const pick = limit => ((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296*limit)|0;
  const colour = except => {
    const options = [...colours.slice(0,size)].filter(c => !except.includes(c));
    return options[pick(options.length)];
  };
  for (let attempt=0; attempt<80; attempt++) {
    const tracks = ['',''], route = [];
    let ammo = '', glassLeft = glass;
    const split = new Set();
    while (split.size < forks) split.add(pick(shots));
    for (let step=0; step<shots; step++) {
      const lane = tracks[0].length === tracks[1].length ? pick(2) : +(tracks[0].length > tracks[1].length);
      const twin = split.has(step);
      const target = colour('');
      ammo += target;
      for (const side of (twin ? [lane,1-lane] : [lane])) {
        const track = tracks[side];
        const gaps = Array.from({length:track.length+1},(_,i)=>i)
          .filter(i=>!i || i===track.length || track[i-1].toLowerCase() !== track[i].toLowerCase());
        const gap = gaps[pick(gaps.length)];
        const adjacent = (track.slice(Math.max(0,gap-1),gap+1)).toLowerCase();
        let centre = target.repeat(1+pick(2)), offset = 0;
        const depth = 1 + pick(2);
        for (let d=0; d<depth; d++) {
          const c = colour(centre[0].toLowerCase() + (d===depth-1 ? adjacent : ''));
          if (!c) break;
          const left = glassLeft > 0 && (pick(3) || step===shots-1) ? c.toUpperCase() : c;
          if (left !== c) glassLeft--;
          centre = left + centre + c;
          offset++;
        }
        tracks[side] = track.slice(0,gap) + centre + track.slice(gap);
        if (side===lane) route.unshift([lane,gap+offset,twin]);
      }
    }
    if (glassLeft || tracks.some(t=>t.length>15 || t.length<6)) continue;
    const level = { tracks, ammo:ammo.slice(wild).split('').sort().join('') + '*'.repeat(wild), forks };
    let state = create(level);
    for (const move of route) state = state && fire(state,move)?.next;
    if (state && clear(state)) return {...level,route};
  }
  // Small, hand-verified puzzle if a seed exhausts the search budget.
  return {tracks:['byrryb','Vyrryv'],ammo:'r',forks:1,route:[[0,2,true]]};
}
