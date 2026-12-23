// Makes the pieces: node jewel-swap/tools/forge.mjs [--pack] [--par] [collection …]
//
//   tools/sheets/*.webp   twelve flat drawings each, painted once by an image model
//   --pack   finds a place for every jewel        → pieces.json and art/gold/*.webp
//   --par    lets the players in tools/bots.mjs play every piece, and sets the marks from that
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {distance, lift, patches, piece, read} from './pack.mjs';
import {COLLECTIONS, SHAPES, spell} from '../pieces.js';
import {marks} from './bots.mjs';

const here = import.meta.dirname, out = here + '/../pieces.json', args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--'));
const W = 1536, H = 1024, w = 384, h = 341, TW = 192, TH = 171;
const book = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
const save = () => writeFileSync(out, '{\n' + COLLECTIONS.filter(c => book[c.id]).map(c => `"${c.id}": [\n${book[c.id].map(p => JSON.stringify(p)).join(',\n')}\n]`).join(',\n') + '\n}\n');

if (args.includes('--pack')) for (const c of COLLECTIONS) {
  if (only.length && !only.includes(c.id)) continue;
  const rgb = execFileSync('ffmpeg', ['-v', 'error', '-i', `${here}/sheets/${c.id}.webp`, '-vf', `scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {maxBuffer: 1 << 28}), sheet = patches(read(rgb, W, H), W, H);
  const gw = 4 * TW, gh = 3 * TH, gold = new Uint8Array(3 * gw * gh);
  book[c.id] = c.pieces.map((name, i) => {
    const own = lift(sheet, W, H, i, w, h), p = piece(own, w, h, c.twist(i));
    // Three maps for the goldsmith, as distances: the outline with its thin lines closed, the wires
    // between two fields, and which jewel each field belongs to.
    const wide = distance(Uint8Array.from(own, v => v < 0 ? 1 : 0), w, h), shut = distance(Uint8Array.from(wide, d => d <= 6 ? 1 : 0), w, h), body = Uint8Array.from(shut, d => d > 4.5 ? 1 : 0);
    const soften = map => { const out = new Float32Array(map.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let sum = 0, n = 0; for (let dy = -2; dy < 3; dy++) for (let dx = -2; dx < 3; dx++) { const X = x + dx, Y = y + dy, k = (3 - Math.abs(dx)) * (3 - Math.abs(dy)); if (X >= 0 && Y >= 0 && X < w && Y < h) { sum += map[Y * w + X] * k; n += k; } } out[y * w + x] = sum / n; } return out; };
    const signed = mask => { const a = distance(mask, w, h), b = distance(mask.map(v => 1 - v), w, h); return a.map((v, i) => v > 0 ? v - .5 : .5 - b[i]); };
    const calm = map => soften(soften(map)), byte = (v, lo, hi) => Math.round(128 + Math.max(lo, Math.min(hi, v)) * 8);
    const outline = calm(signed(body)), wires = calm(signed(p.fields.map(v => v ? 1 : 0))), who = p.nearest;
    // Only the distances near an edge matter. Flat elsewhere, the files stay small.
    const at = (map, x, y) => { const X = Math.max(0, Math.min(w - 1.001, x)), Y = Math.max(0, Math.min(h - 1.001, y)), i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j, o = j * w + i; return (map[o] * (1 - a) + map[o + 1] * a) * (1 - b) + (map[o + w] * (1 - a) + map[o + w + 1] * a) * b; };
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const u = (x + .5) * w / TW - .5, v = (y + .5) * h / TH - .5, o = 3 * ((Math.floor(i / 4) * TH + y) * gw + i % 4 * TW + x);
      gold[o] = byte(at(outline, u, v), -13, 5);
      gold[o + 1] = byte(at(wires, u, v), -5, 5);
      gold[o + 2] = who[Math.round(v) * w + Math.round(u)] * 32 + 16;
    }
    const need = Array(8).fill(0);
    for (const s of p.stones) need[s.kind]++;
    console.log(c.id, i + 1, name, p.stones.length, need.join(' '), p.axis === null ? '' : 'mirrored');
    const was = book[c.id]?.[i];
    return {name, set: spell(p.stones), ...(was?.par ? {par: was.par} : {})};
  });
  mkdirSync(here + '/../art/gold', {recursive: true});
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${gw}x${gh}`, '-i', '-', '-c:v', 'libwebp', '-pix_fmt', 'bgra', '-lossless', '1', '-compression_level', '6', `${here}/../art/gold/${c.id}.webp`], {input: gold});
  save();
}
if (args.includes('--par')) for (const c of COLLECTIONS) {
  if (only.length && !only.includes(c.id)) continue;
  for (const [i, p] of book[c.id].entries()) { p.par = marks(c, i, p); console.log(c.id, i + 1, p.name, p.par.join(' / ')); save(); }
}
