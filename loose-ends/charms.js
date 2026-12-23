// Small things on the cords and on the edges: bows, padlocks with their keys, gold hems. And the balls of
// yarn on the wire that stand for the spools still to come. Shapes only; who carries what is told in show.js.
import {R, join, lathe, plank, tube} from './mesh.js';
import {STEP} from './rules.js';
import {linear, move, mul, size, turnX, turnY, turnZ} from './stage.js';

const flat = (r, fill) => { const out = []; for (let i = 0; i <= fill; i++) out.push(r(i / fill)); return out; };
const line = points => {
  // Through a few points, softly: [[x, y, z, out x, y, z], …] evenly by number.
  const n = points.length - 1;
  return (s, into) => { const f = Math.max(0, Math.min(.9999, s)) * n, i = Math.floor(f), t = f - i, p = k => points[Math.max(0, Math.min(n, k))], w = [(-t + 2 * t * t - t ** 3) / 2, (2 - 5 * t * t + 3 * t ** 3) / 2, (t + 4 * t * t - 3 * t ** 3) / 2, (t ** 3 - t * t) / 2]; for (let k = 0; k < 6; k++) into[k] = w.reduce((v, q, j) => v + q * p(i - 1 + j)[k], 0); };
};
const hoop = (r, thick, from = 0, to = Math.PI * 2, n = 26) => tube(flat(t => [t, thick, thick], n), (t, into) => { const a = from + (to - from) * t; into[0] = Math.cos(a) * r; into[1] = 0; into[2] = Math.sin(a) * r; into[3] = 0; into[4] = 1; into[5] = 0; });

// In all of these x goes right, y comes out of the body and z goes down.
// A bow lies across two cords at x = -0.5 and 0.5.
export function bow() {
  const top = R * 2 + .02, strap = tube([[0, .02, .01], [.01, .12, .035], ...flat(t => [.02 + t * .96, .12, .035], 28), [.99, .12, .035], [1, .02, .01]], line([[-.79, -.02, 0, -1, .1, 0], [-.73, top * .62, 0, -.85, .6, 0], [-.5, top + .02, 0, 0, 1, 0], [-.2, top - .05, 0, 0, 1, 0], [0, top - .02, 0, 0, 1, 0], [.2, top - .05, 0, 0, 1, 0], [.5, top + .02, 0, 0, 1, 0], [.73, top * .62, 0, .85, .6, 0], [.79, -.02, 0, 1, .1, 0]]));
  const petal = lathe([[.05, 0], [.085, .03], [.15, .13], [.205, .25], [.225, .35], [.20, .43], [.13, .49], [.05, .515], [0, .52]], 22), tail = side => tube([[0, .03, .02], ...flat(t => [.04 + t * .92, .075 + t * .035, .024], 10), [1, .02, .01]], line([[0, top + .05, 0, 0, 1, 0], [side * .13, top + .07, .2, 0, 1, .2], [side * .27, top - .04, .44, 0, 1, .4]]));
  const lay = way => mul(move(0, top + .10, way * .05), mul(turnY(way > 0 ? .34 : .34), mul(turnX(way * Math.PI / 2 - way * .16), size(1, 1, .56))));
  return {ribbon: join([strap], [petal, lay(1)], [petal, lay(-1)], [tail(1)], [tail(-1), turnY(Math.PI)]), knot: join([plank(.105, .10, .10, .06), move(0, top + .13, 0)])};
}
export function padlock(square) {
  const y = R * 2 + .10, body = square ? plank(.25, .10, .20, .05) : lathe([[0, -.1], [.20, -.1], [.235, -.07], [.24, 0], [.235, .07], [.20, .1], [0, .1]], 30);
  const arch = tube(flat(t => [t, .048, .048], 24), line([[-.145, 0, .02, 0, 1, 0], [-.145, 0, -.16, 0, 1, 0], [-.10, 0, -.30, 0, 1, 0], [0, 0, -.35, 0, 1, 0], [.10, 0, -.30, 0, 1, 0], [.145, 0, -.16, 0, 1, 0], [.145, 0, .02, 0, 1, 0]]));
  return {body: join([body, move(0, y, .12)]), arch: join([arch, move(0, y, square ? -.02 : -.04)]), hole: join([lathe([[0, 0], [.052, 0], [.052, .012], [0, .014]], 18), move(0, y + .1, .07)], [plank(.022, .012, .07, .008), move(0, y + .102, .15)])};
}
export function key(square) {
  const y = R * 2 + .05, ring = square ? join([tube(flat(t => [t, .05, .05], 28), (t, into) => { const a = t * Math.PI * 2, k = .165 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))) + .02; into[0] = Math.cos(a) * k; into[1] = 0; into[2] = Math.sin(a) * k; into[3] = 0; into[4] = 1; into[5] = 0; })]) : hoop(.135, .05);
  return {body: join([ring, move(0, y, -.22)], [plank(.045, .045, .235, .03), move(0, y, .12)], [plank(.075, .035, .032, .02), move(.09, y, .20)], [plank(.095, .035, .035, .02), move(.11, y, .30)])};
}
// Gold piping along an edge of the body.
export function hem(body, field, run) {
  const d = STEP[run.d], n = STEP[body.tiles[run.tiles[0]].n], at = t => { const T = body.tiles[t], c = [T.x, T.y, T.z].map(v => v + .5); return c.map((v, k) => v + n[k] * .5 + d[k] * .5); };
  const a = at(run.tiles[0]), b = at(run.tiles.at(-1)), l = Math.hypot(...b.map((v, k) => v - a[k])) || 1, way = run.tiles.length > 1 ? b.map((v, k) => (v - a[k]) / l) : [n[1] * d[2] - n[2] * d[1], n[2] * d[0] - n[0] * d[2], n[0] * d[1] - n[1] * d[0]].map(Math.abs);
  const from = a.map((v, k) => v - way[k] * .44), long = (run.tiles.length > 1 ? l : 0) + .88, steps = Math.ceil(long / .14), points = [];
  for (let i = 0; i <= steps; i++) { const p = field.land(from.map((v, k) => v + way[k] * long * i / steps)); points.push([...p.p.map((v, k) => v + p.n[k] * .015), ...p.n]); }
  return tube([[0, .01, .01], [.004, .05, .05], [.012, .078, .078], ...flat(t => [.02 + t * .96, .072, .072], steps * 2), [.988, .078, .078], [.996, .05, .05], [1, .01, .01]], line(points));
}
// A ball of yarn, wound three ways.
export function ball(r = .2, thick = .05) {
  const turns = 9, n = turns * 14;
  return {length: turns, list: Object.assign(flat(t => [t * turns, thick, thick, 0], n), {n: n + 1}), at: (s, into) => {
    const t = s / turns, a = s * Math.PI * 2, lean = Math.floor(t * 2.999) * 1.05 + .3, x = Math.cos(a), y = Math.sin(a), up = Math.sin(s * 2.4) * .82, w = Math.sqrt(1 - up * up), c = Math.cos(lean), e = Math.sin(lean), p = [x * w, up, y * w], q = [p[0] * c - p[1] * e, p[0] * e + p[1] * c, p[2]];
    for (let k = 0; k < 3; k++) { into[k] = q[k] * r; into[k + 3] = q[k]; }
  }};
}
export const GOLD = linear(0xe8b448), SILVER = linear(0xc9d2da), RIBBON = linear(0xfff3ee), ROSE = linear(0xf4577c), DARK = linear(0x3a2a22);
// Lies flat on a cord: `p` where, `n` out of the body, `down` which way its foot points.
export function flatOn(p, n, down, scale = 1) {
  const dot = down[0] * n[0] + down[1] * n[1] + down[2] * n[2], z = down.map((v, k) => v - n[k] * dot), l = Math.hypot(...z) || 1, Z = z.map(v => v / l), X = [n[1] * Z[2] - n[2] * Z[1], n[2] * Z[0] - n[0] * Z[2], n[0] * Z[1] - n[1] * Z[0]];
  return Float32Array.of(X[0] * scale, X[1] * scale, X[2] * scale, 0, n[0] * scale, n[1] * scale, n[2] * scale, 0, Z[0] * scale, Z[1] * scale, Z[2] * scale, 0, p[0], p[1], p[2], 1);
}
void turnZ;
