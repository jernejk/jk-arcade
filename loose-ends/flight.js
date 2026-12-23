// How a cord gets from one place to another. It slides along a route: over the body, through the air, onto a spool
// or a peg. A route is made of pieces, and every piece knows where it is at any length. All in cells of the room.
import {along, hangOf, hanging, turnOf, winding} from './mesh.js';
import {apply} from './stage.js';
import {clamp, mix} from './kit/motion.js';

const put = (into, m, w) => {
  const x = into[0], y = into[1], z = into[2], a = into[3], b = into[4], c = into[5];
  into[0] = m[0] * x + m[4] * y + m[8] * z + m[12]; into[1] = m[1] * x + m[5] * y + m[9] * z + m[13]; into[2] = m[2] * x + m[6] * y + m[10] * z + m[14];
  into[3] = m[0] * a + m[4] * b + m[8] * c; into[4] = m[1] * a + m[5] * b + m[9] * c; into[5] = m[2] * a + m[6] * b + m[10] * c;
  const l = Math.hypot(into[3], into[4], into[5]) || 1;
  into[3] /= l; into[4] /= l; into[5] /= l; into[6] = w;
};
// Along the body, turning with it.
export function onBody(track, stage) {
  const at = along(track);
  return {length: track.total, at: (s, into) => { at(s, into); put(into, stage.model, 1); }};
}
// Onto a spool. `model` says where the spool is right now, `n` which place on it.
export const onSpool = (stage, model, n, fat = 1) => ({length: turnOf(fat) * 1.5, end: turnOf(fat), at: (s, into) => { winding(n, s, into, fat); const {m, w} = model(); put(into, m, 1); put(into, stage.shelf.room, w * stage.shelf.size); }});
export const onPeg = (stage, model, fat = 1) => ({length: hangOf(fat), end: hangOf(fat), at: (s, into) => { hanging(s, into, fat); put(into, model().m, 1); put(into, stage.shelf.room, stage.shelf.size); }});

// Through the air: a curve that leaves one piece the way it runs and meets the next the way that one begins.
const N = 56, here = new Float32Array(7), near = new Float32Array(7);
// It never leaves the page: a curve stays between its four points, and the two in the middle are kept inside.
export function air(before, after, stage, {room = 0} = {}) {
  const line = new Float32Array((N + 1) * 7), longs = new Float32Array(N + 1);
  const piece = {
    length: 1,
    // Call once for every frame: both ends may have moved.
    fix(first = false) {
      before.at(before.length, here); before.at(before.length - .06, near);
      const p = [here[0], here[1], here[2]], n = [here[3], here[4], here[5]], w = here[6];
      const t = [here[0] - near[0], here[1] - near[1], here[2] - near[2]].map(v => v / (.06 * w));
      after.at(0, here); after.at(.06, near);
      const q = [here[0], here[1], here[2]], m = [here[3], here[4], here[5]], v = here[6], e = [near[0] - here[0], near[1] - here[1], near[2] - here[2]].map(d => d / (.06 * v));
      const far = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), a = Math.min(far * .42, 3.4) + .3, b = Math.min(far * .40, 3.6) + .2;
      const P = p.map((c, i) => c + t[i] * a + n[i] * room), Q = q.map((c, i) => c - e[i] * b);
      for (const c of [P, Q]) { const [x, , z] = apply(stage.view, c), at = stage.cx + stage.F * x / -z; c[0] += (clamp(at, 34, stage.width - 34) - at) * -z / stage.F; }
      for (let i = 0; i <= N; i++) {
        const u = i / N, o = 1 - u, A = o * o * o, B = 3 * o * o * u, C = 3 * o * u * u, D = u * u * u, k = i * 7, s = u * u * (3 - 2 * u);
        for (let j = 0; j < 3; j++) { line[k + j] = A * p[j] + B * P[j] + C * Q[j] + D * q[j]; line[k + 3 + j] = n[j] + (m[j] - n[j]) * s; }
        line[k + 6] = w + (v - w) * s;
        longs[i] = i ? longs[i - 1] + Math.hypot(line[k] - line[k - 7], line[k + 1] - line[k - 6], line[k + 2] - line[k - 5]) / line[k + 6] : 0;
      }
      if (first) piece.length = longs[N];
    },
    at(s, into) {
      const want = clamp(s / piece.length) * longs[N];
      let lo = 0, hi = N;
      while (hi - lo > 1) { const c = lo + hi >> 1; if (longs[c] <= want) lo = c; else hi = c; }
      const t = clamp((want - longs[lo]) / (longs[hi] - longs[lo] || 1)), k = lo * 7;
      for (let j = 0; j < 7; j++) into[j] = mix(line[k + j], line[k + 7 + j], t);
    },
  };
  piece.fix(true);
  return piece;
}
export class Route {
  constructor(pieces) {
    this.pieces = pieces;
    this.starts = pieces.reduce((list, p) => [...list, list.at(-1) + p.length], [0]);
    this.length = this.starts.at(-1);
    this.at = this.at.bind(this);
  }
  fix() { for (const p of this.pieces) p.fix?.(); }
  at(s, into) {
    const {pieces, starts} = this;
    let i = 0;
    while (i < pieces.length - 1 && s >= starts[i + 1]) i++;
    if (s < 0 && !pieces[0].before) { pieces[0].at(s, into); return; }
    pieces[i].at(s - starts[i], into);
  }
}
