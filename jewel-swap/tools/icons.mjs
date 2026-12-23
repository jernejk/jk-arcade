// node tools/icons.mjs <folder with playwright in node_modules>  - draws the app icons with the game's own jewels and gold.
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile, writeFile} from 'node:fs/promises';
import {extname, resolve} from 'node:path';
const game = resolve(import.meta.dirname, '..'), types = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.css': 'text/css', '.woff2': 'font/woff2'};
const server = createServer(async (q, r) => { try { let p = new URL(q.url, 'http://x').pathname; if (p.endsWith('/')) p += 'index.html'; const body = await readFile(game + p); r.writeHead(200, {'content-type': types[extname(p)] ?? 'application/octet-stream'}); r.end(body); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const {chromium} = createRequire(resolve(process.argv[2] ?? process.env.ARCADE_MODULES ?? '.', 'x.js'))('playwright');
const browser = await chromium.launch({executablePath: process.env.ARCADE_CHROME || undefined, args: ['--headless=new', '--use-angle=metal', '--ignore-gpu-blocklist']}), page = await browser.newPage({viewport: {width: 900, height: 700}});
await page.goto(`http://127.0.0.1:${server.address().port}/?debug`);
await page.waitForFunction(() => document.documentElement.dataset.ready !== undefined, null, {timeout: 60000});
const icons = await page.evaluate(async () => {
  const {photo} = await import('./cabinet.js'), {scene} = __jewel, middle = [192, 170.5], stones = [], ring = (n, far, r, kinds, from) => { for (let i = 0; i < n; i++) { const a = from + i / n * Math.PI * 2; stones.push({x: middle[0] + Math.cos(a) * far, y: middle[1] + Math.sin(a) * far, r, kind: kinds[i % kinds.length], angle: a}); } };
  stones.push({x: middle[0], y: middle[1], r: 15.5, kind: 6, angle: -Math.PI / 2});
  ring(6, 32, 13.6, [0, 1, 2, 3, 4, 5], -Math.PI / 2);
  ring(6, 45, 4.6, [6], -Math.PI / 3);
  const flower = new Image();
  flower.src = await photo(scene, {stones, index: 0}, {size: 1400});
  await flower.decode();
  const draw = (size, share) => {
    const board = Object.assign(document.createElement('canvas'), {width: 1024, height: 1024}), pen = board.getContext('2d'), k = 1024 * share;
    const cloth = pen.createRadialGradient(460, 380, 40, 512, 512, 760);
    cloth.addColorStop(0, '#1f7d80'); cloth.addColorStop(.45, '#0f4a52'); cloth.addColorStop(1, '#052027');
    pen.fillStyle = cloth; pen.fillRect(0, 0, 1024, 1024);
    // The nap of the velvet.
    const nap = pen.getImageData(0, 0, 1024, 1024); let seed = 7;
    for (let i = 0; i < nap.data.length; i += 4) { seed = (seed * 16807) % 2147483647; const n = (seed / 2147483647 - .5) * 9; for (let c = 0; c < 3; c++) nap.data[i + c] += n; }
    pen.putImageData(nap, 0, 0);
    pen.imageSmoothingQuality = 'high';
    pen.save(); pen.shadowColor = 'rgb(0 8 12 / .75)'; pen.shadowBlur = 46; pen.shadowOffsetY = 26; pen.drawImage(flower, 512 - k / 2, 512 - k / 2, k, k); pen.restore();
    const small = Object.assign(document.createElement('canvas'), {width: size, height: size}), out = small.getContext('2d');
    // Halve step by step, so that the small ones stay crisp.
    let from = board; while (from.width / 2 >= size * 1.01) { const next = Object.assign(document.createElement('canvas'), {width: from.width / 2, height: from.width / 2}), n = next.getContext('2d'); n.imageSmoothingQuality = 'high'; n.drawImage(from, 0, 0, next.width, next.height); from = next; }
    out.imageSmoothingQuality = 'high'; out.drawImage(from, 0, 0, size, size);
    return small.toDataURL('image/png').split(',')[1];
  };
  return {'icon-180': draw(180, 1.03), 'icon-192': draw(192, 1.03), 'icon-512': draw(512, 1.03), 'icon-mask': draw(512, .88)};
});
for (const [name, data] of Object.entries(icons)) { await writeFile(`${game}/art/${name}.png`, Buffer.from(data, 'base64')); console.log(name); }
await browser.close(); server.close();
