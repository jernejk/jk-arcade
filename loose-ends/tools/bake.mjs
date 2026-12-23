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
if (all || want.includes('cards')) { for (const k of ['bow', 'lock', 'hem', 'thick']) await take(k + '.webp', 'close', k); await take('basket.webp', 'basket'); for (const k of ['pull', 'spool', 'peg', 'turn', 'back']) await take(`how-${k}.webp`, 'how', k); }
if (all || want.includes('icons')) { await take('icon-512.png', 'icon', 512); await take('icon-192.png', 'icon', 192); await take('icon-180.png', 'icon', 180); await take('icon-mask.png', 'icon', 512, .74); }
await browser.close();
server.close();
