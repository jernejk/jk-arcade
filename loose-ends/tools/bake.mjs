// Takes every picture of the game with the game itself and puts them into art/.
//   ARCADE_MODULES=…/node_modules node loose-ends/tools/bake.mjs [shelves|title|cards|icons …]
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {readFile, writeFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import {extname, resolve} from 'node:path';
import {SHELVES} from '../bodies.js';

const root = resolve(import.meta.dirname, '../..'), want = process.argv.slice(2), all = !want.length, art = f => resolve(root, 'loose-ends/art', f), type = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json'};
const server = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = await readFile(resolve(root, '.' + p)); r.writeHead(200, {'content-type': type[extname(p)] ?? 'application/octet-stream', 'cache-control': 'no-store'}); r.end(f); } catch { r.writeHead(404); r.end(); } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const {chromium} = createRequire(resolve(process.env.ARCADE_MODULES, '../package.json'))('playwright');
// The real graphics card: the software one draws the same, only very slowly.
const browser = await chromium.launch({executablePath: process.env.ARCADE_CHROME ?? homedir() + '/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', args: ['--headless=new', '--use-angle=metal', '--ignore-gpu-blocklist', '--force-color-profile=srgb']});
const page = await browser.newPage();
page.on('pageerror', e => console.log('page error', e.message)); page.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 400)); });
await page.goto(`http://127.0.0.1:${server.address().port}/loose-ends/tools/bake.html`);
await page.waitForFunction(() => globalThis.bake);
async function take(file, ...job) { const url = await page.evaluate(job => globalThis.bake(...job), job), data = Buffer.from(url.split(',')[1], 'base64'); await writeFile(art(file), data); console.log(file, Math.round(data.length / 1024) + ' KB'); }
if (all || want.includes('shelves')) for (const s of SHELVES) await take(s.id + '.webp', 'shelf', s.id);
if (all || want.includes('title')) await take('title.webp', 'title');
if (all || want.includes('cards')) { for (const k of ['bow', 'lock', 'hem', 'thick']) await take(k + '.webp', 'close', k); await take('basket.webp', 'basket'); for (const k of ['pull', 'spool', 'peg', 'turn']) await take(`how-${k}.webp`, 'how', k); }
if (all || want.includes('icons')) { await take('icon-512.png', 'icon', 512); await take('icon-192.png', 'icon', 192); await take('icon-180.png', 'icon', 180); await take('icon-mask.png', 'icon', 512, .74); }
// The launcher's cover and banner and the trailer's background.
if (all || want.includes('cast')) {
  const at = f => resolve(root, f), row = (list, y, T) => list.map(([on, x, k = 1]) => [on, 'glazed', x, y, T * k]);
  await take(at('tools/film/art/loose-ends.webp'), 'cast', 1536, 1024, [...row([['castle', 215], ['rocket', 480], ['whale', 760, 1.14], ['clock', 1040], ['cake', 1320, 1.06]], 470, 330), ['teapot', 'wound', 270, 965, 540], ['basket', '', 780, 985, 640], ['hen', 'wound', 1275, 968, 560]], {glow: [.5, .3], shelf: 462});
  await take(at('art/covers/loose-ends.webp'), 'cast', 960, 600, [...row([['castle', 130], ['rocket', 320], ['whale', 490, 1.1], ['clock', 655], ['cake', 830, 1.06]], 272, 205), ['teapot', 'wound', 165, 575, 340], ['basket', '', 485, 590, 420], ['hen', 'wound', 795, 578, 350]], {shelf: 267});
  await take(at('art/loose-ends.webp'), 'cast', 1920, 640, [...row([['whale', 960, 1.1], ['rocket', 1170], ['castle', 1370], ['clock', 1570], ['cake', 1775, 1.06]], 290, 235), ['teapot', 'wound', 985, 615, 370], ['basket', '', 1360, 628, 470], ['hen', 'wound', 1735, 618, 390]], {left: .5, glow: [.72, .3], shelf: 285});
}
await browser.close();
server.close();
