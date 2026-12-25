// Draws the arcade's share picture, icons/og.jpg at 1200×630, from share.html: the logo beside a wall of covers.
//   node tools/share/share.mjs [out.jpg]
// Needs ARCADE_MODULES set to a node_modules folder with Playwright. Draw it again when the covers change.
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {extname, isAbsolute, join, relative, resolve} from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const target = resolve(process.argv[2] || join(root, 'icons/og.jpg'));
const types = {'.html': 'text/html', '.webp': 'image/webp', '.ttf': 'font/ttf', '.woff2': 'font/woff2'};
// Only the repository is served, so the fonts load from the same origin as the page.
const server = createServer(async (req, res) => {
  const file = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const inside = relative(root, file);
  try {
    if (inside.startsWith('..') || isAbsolute(inside)) throw Error('outside');
    const body = await readFile(file);
    res.writeHead(200, {'content-type': types[extname(file)] ?? 'application/octet-stream'});
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const {chromium} = createRequire(resolve(process.env.ARCADE_MODULES, '../package.json'))('playwright');
const browser = await chromium.launch({args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--force-color-profile=srgb']});
const page = await (await browser.newContext({viewport: {width: 1200, height: 630}})).newPage();
await page.goto(`http://127.0.0.1:${server.address().port}/tools/share/share.html`, {waitUntil: 'networkidle'});
const fonts = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].every(font => font.status === 'loaded'); });
if (!fonts) throw Error('a font did not load');
await page.screenshot({path: target, type: 'jpeg', quality: 86});
await browser.close();
server.close();
console.log('wrote', target);
