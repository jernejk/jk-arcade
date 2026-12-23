// Sets the game's name in jewels: node jewel-swap/tools/title.mjs
// A browser draws the letters in Nunito, whose strokes are thick and even enough for a row of
// stones. The packer finds a place for every stone, and the same three maps as for the brooches go
// to art/gold/title.webp. The stones go to title.json.
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {readFileSync, writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {distance, fill, patches} from './pack.mjs';

const here = import.meta.dirname, w = 620, h = 110, WORD = 'JEWEL SWAP', KIND = [0, 1, 2, 3, 4, 5, 6, 0, 1];
const {chromium} = createRequire(process.env.ARCADE_MODULES + '/../package.json')('playwright');
const browser = await chromium.launch({executablePath: homedir() + '/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'});
const page = await browser.newPage(), font = readFileSync(here + '/../../nap-patch/fonts/nunito-latin.woff2').toString('base64');
const alphas = await page.evaluate(async ({font, w, h, WORD}) => {
  const face = new FontFace('F', `url(data:font/woff2;base64,${font})`, {weight: '200 1000'});
  document.fonts.add(await face.load());
  const c = new OffscreenCanvas(w, h), pen = c.getContext('2d'), size = 128, gap = 12, letters = [...WORD], out = [];
  pen.font = `1000 ${size}px F`;
  const wide = letters.map(l => l === ' ' ? 26 : pen.measureText(l).width + gap), all = wide.reduce((a, b) => a + b, 0) - gap, k = Math.min(1, (w - 30) / all);
  let x = (w - all * k) / 2;
  letters.forEach((l, i) => {
    if (l !== ' ') { pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, w, h); pen.setTransform(k, 0, 0, k, x, h * .80); pen.fillStyle = '#fff'; pen.strokeStyle = '#fff'; pen.lineJoin = 'round'; pen.lineWidth = 3; pen.fillText(l, 0, 0); pen.strokeText(l, 0, 0); const d = pen.getImageData(0, 0, w, h).data; out.push(Array.from({length: w * h}, (_, p) => d[p * 4 + 3] > 127 ? 1 : 0).join('')); }
    x += wide[i] * k;
  });
  return out;
}, {font, w, h, WORD});
await browser.close();
const masks = alphas.map(s => Uint8Array.from(s, Number)), body = new Uint8Array(w * h), fields = new Uint8Array(w * h), who = new Uint8Array(w * h).fill(6), stones = [], near = new Float32Array(w * h).fill(1e9);
masks.forEach((mask, i) => {
  const kind = KIND[i], ink = Int8Array.from(mask, v => v ? kind : -1), field = distance(mask, w, h), away = distance(mask.map(v => 1 - v), w, h);
  for (let c = 0; c < mask.length; c++) { if (away[c] < .6 || mask[c]) body[c] = 1; if (field[c] > 1.7) fields[c] = 1; if (away[c] < near[c]) { near[c] = away[c]; who[c] = kind; } }
  for (const patch of patches(ink, w, h, 40)) for (const s of fill(patch, field, w, 6, {slack: 1.4, gap: 1.02})) stones.push({...s, r: Math.min(s.r, 9), kind, angle: -Math.PI / 2});
});
const soften = map => { const out = new Float32Array(map.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let sum = 0, n = 0; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) { sum += map[Y * w + X]; n++; } } out[y * w + x] = sum / n; } return out; };
const signed = mask => { const a = distance(mask, w, h), b = distance(mask.map(v => 1 - v), w, h); return a.map((v, i) => v > 0 ? v - .5 : .5 - b[i]); }, byte = (v, lo, hi) => Math.round(128 + Math.max(lo, Math.min(hi, v)) * 8);
const outline = soften(signed(body)), wires = soften(signed(fields)), rgb = new Uint8Array(w * h * 3);
for (let c = 0; c < w * h; c++) { rgb[c * 3] = byte(outline[c], -13, 5); rgb[c * 3 + 1] = byte(wires[c], -5, 5); rgb[c * 3 + 2] = who[c] * 32 + 16; }
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-i', '-', '-c:v', 'libwebp', '-pix_fmt', 'bgra', '-lossless', '1', '-compression_level', '6', here + '/../art/gold/title.webp'], {input: rgb});
writeFileSync(here + '/../title.json', JSON.stringify({wide: w, high: h, stones: stones.map(s => [s.x, s.y, s.r].map(v => Math.round(v * 10) / 10).concat(s.kind))}) + '\n');
console.log(stones.length, 'stones');
