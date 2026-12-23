// From a name to a thing: the cells it is made of, its china skin and where its middle is.
import {Body} from './rules.js';
import {Field, china} from './mesh.js';
import {BODIES, GLAZES} from './bodies.js';

const names = Object.keys(GLAZES);
export const linear = hex => [16, 8, 0].map(s => { const v = (hex >> s & 255) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
// The tiles cords can lie on. Nobody can look at a figure from below, so its underside stays empty.
export function bodyOf(id) {
  const body = new Body(BODIES[id].boxes.map(b => [...b.slice(0, 6), names.indexOf(b[6])]));
  for (const t of body.tiles) if (t.n === 4) t.tight = true;
  return body;
}
export function figureOf(id) {
  const body = bodyOf(id), cells = [...body.cells.values()], field = new Field(cells), dyes = names.map(n => linear(GLAZES[n]));
  const span = k => [Math.min(...cells.map(c => c[k])), Math.max(...cells.map(c => c[k])) + 1], [x0, x1] = span('x'), [z0, z1] = span('z'), [, top] = span('y'), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const reach = Math.max(...cells.flatMap(c => [[c.x, c.z], [c.x + 1, c.z], [c.x, c.z + 1], [c.x + 1, c.z + 1]].map(([x, z]) => Math.hypot(x - mx, z - mz))));
  return {id, name: BODIES[id].name, body, field, mesh: china(field, cells, c => dyes[c.glaze]), middle: [mx, top / 2, mz], reach, top, ink: BODIES[id].ink};
}
