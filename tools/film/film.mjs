// Films a web page frame by frame on its own clock (see clock.js), with its sound, into an MP4.
//   const cam = await camera({ url, width: 390, height: 844, scale: 3 });
//   await cam.wait(1500);              // let the page load, nothing recorded
//   await cam.start('out.mp4');        // from here on every frame is kept
//   await cam.tap(195, 420); await cam.roll(1.2);
//   await cam.stop(); await cam.close();
import { spawn } from 'node:child_process';
import { readFile, writeFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { extname, isAbsolute, relative, resolve } from 'node:path';
import { existsSync, realpathSync } from 'node:fs';

const modules = process.env.ARCADE_MODULES;
if (!modules) throw new Error('Set ARCADE_MODULES to a node_modules directory that has playwright.');
const { chromium } = createRequire(resolve(modules, '../package.json'))('playwright');
const clock = await readFile(new URL('./clock.js', import.meta.url), 'utf8');

// The full Chromium draws WebGL on the graphics card; the headless shell does it in software.
const cached = homedir() + '/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const chrome = process.env.FILM_CHROME || (existsSync(cached) ? cached : undefined);

export async function camera({ url, width = 390, height = 844, scale = 3, fps = 60, touch = true, finger = true,
  seed = 7, epoch, quality = 94, storage, before, colorScheme = 'light' }) {
  const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--headless=new', '--use-angle=metal',
    '--ignore-gpu-blocklist', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--force-color-profile=srgb'] });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, hasTouch: touch,
    isMobile: touch, serviceWorkers: 'block', colorScheme, locale: 'en-AU', timezoneId: 'Australia/Brisbane' });
  await context.addInitScript(`window.__filmOptions=${JSON.stringify({ finger, seed, ...(epoch ? { epoch: +new Date(epoch) } : {}) })};\n${clock}`);
  if (storage) await context.addInitScript(`if(!sessionStorage.__seeded){sessionStorage.__seeded=1;const s=${JSON.stringify(storage)};for(const k in s)localStorage.setItem(k,typeof s[k]==='string'?s[k]:JSON.stringify(s[k]));}`);
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', e => problems.push(String(e.message || e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') problems.push(m.text().slice(0, 300)); });
  if (before) await before(page);
  await page.goto(url);
  const cdp = await context.newCDPSession(page);
  const dt = 1000 / fps;
  let film = null, frozen = false;

  const cam = {
    page, problems, fps,
    wait: ms => page.waitForTimeout(ms),
    async freeze() { if (!frozen) { await page.evaluate(() => __film.freeze()); frozen = true; } },
    async start(out) {
      await cam.freeze();
      const video = out + '.video.mp4';
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
        '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15',
        '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '6', video], { stdio: ['pipe', 'inherit', 'inherit'] });
      film = { out, video, ff, done: new Promise((ok, no) => ff.on('close', c => c ? no(new Error('ffmpeg ' + c)) : ok())), parts: [], frames: 0 };
    },
    async frame() {
      const t = await page.evaluate(d => { const p = __film.step(d); return p.then(() => __film.time); }, dt);
      if (!film) return;
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality, optimizeForSpeed: true, clip: { x: 0, y: 0, width, height, scale } });
      const last = film.parts.at(-1);
      if (last && Math.abs(last.to - (t - dt)) < 0.5) last.to = t; else film.parts.push({ from: t - dt, to: t });
      film.frames++;
      if (!film.ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => film.ff.stdin.once('drain', r));
    },
    async roll(seconds) { for (let i = 0, n = Math.round(seconds * fps); i < n; i++) await cam.frame(); },
    // The page only moves while frames are taken, so waiting for something means rolling until it shows.
    async rollUntil(selector, most = 8) { for (let i = 0; i < most * fps; i++) { if (i % 6 === 0 && await page.locator(selector).first().isVisible()) return i / fps; await cam.frame(); } throw new Error('never showed: ' + selector); },
    // Move the clock on without keeping the frames.
    async skip(seconds) { for (let i = 0, n = Math.round(seconds * fps); i < n; i++) await page.evaluate(d => __film.step(d), dt); },
    async down(x, y) { if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); else { await page.mouse.move(x, y); await page.mouse.down(); } },
    async move(x, y) { if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }); else await page.mouse.move(x, y); },
    async up() { if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await page.mouse.up(); },
    async tap(x, y, after = 0) { await cam.down(x, y); await cam.roll(0.07); await cam.up(); if (after) await cam.roll(after); },
    async drag(points, seconds = 0.4, { hold = 0, ease = true } = {}) {
      const len = [0];
      for (let i = 1; i < points.length; i++) len[i] = len[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      await cam.down(...points[0]);
      await cam.roll(0.05);
      const n = Math.max(2, Math.round(seconds * fps));
      for (let i = 1; i <= n; i++) {
        let k = i / n;
        if (ease) k = k * k * (3 - 2 * k);
        const d = k * len.at(-1);
        let j = 1;
        while (j < points.length - 1 && len[j] < d) j++;
        const u = (d - len[j - 1]) / Math.max(1e-6, len[j] - len[j - 1]);
        await cam.move(points[j - 1][0] + (points[j][0] - points[j - 1][0]) * u, points[j - 1][1] + (points[j][1] - points[j - 1][1]) * u);
        await cam.frame();
      }
      if (hold) await cam.roll(hold);
      await cam.up();
    },
    async at(selector) { const b = await page.locator(selector).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; },
    async press(selector, after = 0) { await cam.tap(...await cam.at(selector), after); },
    async still(path) { const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width, height, scale } }); await writeFile(path, Buffer.from(data, 'base64')); },
    async stop({ gain = 1 } = {}) {
      film.ff.stdin.end();
      await film.done;
      const pcm = [];
      for (const p of film.parts) pcm.push(Buffer.from(await page.evaluate(([a, b]) => __film.audio(a, b), [p.from, p.to]), 'base64'));
      const media = await page.evaluate(() => __film.media);
      const raw = film.out + '.pcm';
      await writeFile(raw, Buffer.concat(pcm));
      await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', film.video, '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', raw,
        '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', `volume=${gain}`, '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', film.out]);
      await rm(raw); await rm(film.video);
      const info = { out: film.out, frames: film.frames, seconds: +(film.frames / fps).toFixed(2), parts: film.parts.length, media, problems };
      film = null;
      return info;
    },
    close: () => browser.close(),
  };
  return cam;
}

// Is this file inside that folder? Links in between count for where they lead.
export function within(folder, file) {
  try { const way = relative(realpathSync(folder), realpathSync(file)); return !!way && !way.startsWith('..') && !isAbsolute(way); } catch { return false; }
}
// A small server for the repository, so a script can film the checkout it lives in.
export async function serve(root = resolve(import.meta.dirname, '../..')) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg',
    '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4' };
  const server = createServer(async (req, res) => {
    let file = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (file.endsWith('/')) file += 'index.html';
    file = resolve(root, '.' + file);
    try { if (!within(root, file)) throw Error('outside'); const body = await readFile(file); res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  return { url: `http://127.0.0.1:${server.address().port}/`, close() { server.closeAllConnections(); server.close(); } };
}

export function run(cmd, args) {
  return new Promise((ok, no) => spawn(cmd, args, { stdio: ['ignore', 'inherit', 'inherit'] }).on('close', c => c ? no(new Error(`${cmd} exited ${c}`)) : ok()));
}
