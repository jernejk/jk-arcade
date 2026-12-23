// Puts filmed clips together into a promo: name, captioned play, address. See promo.html for the look.
// Next to a wide film it leaves a poster (.webp) and a short moving preview for the README (-preview.webp).
//   node tools/film/promo.mjs <storyboard.mjs> <clips folder> <out.mp4> [tall] [--stills 1,4.5,12 | --sound]
// The pictures stay in the clips folder, so `--sound` can mix the sound again without drawing them.
// The storyboard is a module: {title, art, logo, font, look, line, facts, link, clip: {width, height},
// music, effects, shots: [{kind: 'title'|'phone'|'full'|'end', for: seconds, clip, from, speed, zoom, text, loud}]}.
import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {homedir, tmpdir} from 'node:os';
import {extname, join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {run, within} from './film.mjs';

const [,, storyboard, clips, target, ...more] = process.argv, tall = more.includes('tall'), stills = more.includes('--stills') && more[more.indexOf('--stills') + 1].split(',').map(Number);
const board = (await import(pathToFileURL(resolve(storyboard)))).default, root = resolve(import.meta.dirname, '../..'), fps = 60, [width, height] = tall ? [1080, 1920] : [1920, 1080];
const work = join(tmpdir(), 'promo-' + process.pid), count = {};
const types = {'.html': 'text/html', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.js': 'text/javascript', '.svg': 'image/svg+xml'};
for (const clip of new Set(board.shots.map(s => s.clip).filter(Boolean))) {
  await mkdir(join(work, clip), {recursive: true});
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(clips, clip + '.mp4'), '-q:v', '2', '-start_number', '1', join(work, clip, '%05d.jpg')]);
  count[clip] = (await readdir(join(work, clip))).length;
}
// `/site/` is the repository, `/frames/` the clips in pieces. Nothing else on this machine is served.
const server = createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname), [folder, file] = url.startsWith('/frames/') ? [work, join(work, url.slice(8))] : [root, join(root, url.startsWith('/site/') ? url.slice(6) : 'tools/film/promo.html')];
  try { if (!within(folder, file)) throw Error('outside'); const body = await readFile(file); res.writeHead(200, {'content-type': types[extname(file)] ?? 'application/octet-stream'}); res.end(body); } catch { res.writeHead(404); res.end(); }
});
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const {chromium} = createRequire(resolve(process.env.ARCADE_MODULES, '../package.json'))('playwright');
const cached = homedir() + '/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const browser = await chromium.launch({executablePath: process.env.FILM_CHROME || (existsSync(cached) ? cached : undefined), args: ['--headless=new', '--use-angle=metal', '--ignore-gpu-blocklist', '--hide-scrollbars', '--force-color-profile=srgb']});
const page = await (await browser.newContext({viewport: {width, height}, deviceScaleFactor: 1})).newPage();
page.on('pageerror', e => console.log('page:', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('page:', m.text()); });
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.waitForFunction(() => window.setup);
const seconds = await page.evaluate(config => setup(config), {board, width, height, count}), cdp = await page.context().newCDPSession(page);
const picture = async (t, format = 'jpeg') => { await page.evaluate(t => draw(t), t); return Buffer.from((await cdp.send('Page.captureScreenshot', {format, ...(format === 'jpeg' ? {quality: 95} : {}), optimizeForSpeed: true})).data, 'base64'); };
const finish = async () => { await browser.close(); server.closeAllConnections(); server.close(); await rm(work, {recursive: true, force: true}); };
if (stills) {
  for (const t of stills) await writeFile(target.replace(/\.\w+$/, '') + `-${t}.png`, await picture(t, 'png'));
  await finish();
  process.exit(0);
}
const silent = join(clips, `picture-${tall ? 'tall' : 'wide'}.mp4`);
if (!more.includes('--sound')) {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '8', silent], {stdio: ['pipe', 'inherit', 'inherit']});
  const done = new Promise((ok, no) => ff.on('close', c => c ? no(Error('ffmpeg ' + c)) : ok()));
  for (let i = 0, n = Math.round(seconds * fps); i < n; i++) if (!ff.stdin.write(await picture(i / fps))) await new Promise(ok => ff.stdin.once('drain', ok));
  ff.stdin.end();
  await done;
}
// The music runs under the whole film; each clip brings its own effects.
const inputs = [], graph = [], mix = [], add = file => { inputs.push('-i', file); return inputs.length / 2 - 1; };
add(silent);
let at = 0;
for (const shot of board.shots) {
  if (shot.clip && shot.loud !== 0) {
    const n = add(join(clips, shot.clip + '.mp4')), from = shot.from, speed = shot.speed ?? 1;
    graph.push(`[${n}:a]atrim=${from}:${from + shot.for * speed + .25},asetpts=PTS-STARTPTS${speed !== 1 ? `,atempo=${speed}` : ''},afade=t=in:d=0.04,afade=t=out:st=${shot.for}:d=0.25,volume=${shot.loud ?? board.effects ?? 1},adelay=${Math.round(at * 1000)}:all=1[s${n}]`);
    mix.push(`[s${n}]`);
  }
  at += shot.for;
}
for (const cue of board.sounds ?? []) { const n = add(resolve(root, cue.file)); graph.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${cue.loud ?? 1},adelay=${Math.round(cue.at * 1000)}:all=1[s${n}]`); mix.push(`[s${n}]`); }
if (board.music) { const n = add(resolve(clips, board.music.file)); graph.push(`[${n}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=${board.music.from ?? 0},asetpts=PTS-STARTPTS,volume=${board.music.loud ?? 0.8},afade=t=in:d=${board.music.in ?? 0.3},afade=t=out:st=${seconds - 1.6}:d=1.6[m]`); mix.push('[m]'); }
graph.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:duration=longest,atrim=0:${seconds},apad=whole_dur=${seconds}[pre]`);
const raw = join(work, 'mix.wav');
await run('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', graph.join(';'), '-map', '[pre]', '-c:a', 'pcm_f32le', raw]);
// Measure first, then set the level in one straight move, so quiet moments stay quiet.
const report = await new Promise(ok => { let text = ''; const m = spawn('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=20:print_format=json', '-f', 'null', '-'], {stdio: ['ignore', 'ignore', 'pipe']}); m.stderr.on('data', d => text += d); m.on('close', () => ok(JSON.parse(/\{[^{}]*\}/.exec(text.slice(text.lastIndexOf('{')))[0]))); });
const gain = -15 - +report.input_i;
await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', raw, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slower', '-crf', String(board.crf ?? 24), '-maxrate', (board.rate ?? 3500) + 'k', '-bufsize', 2 * (board.rate ?? 3500) + 'k', '-pix_fmt', 'yuv420p', '-threads', '8', '-af', `volume=${gain}dB,alimiter=limit=0.8:level=0:attack=3:release=60`, '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', target]);
if (!tall) {
  const base = target.replace(/\.\w+$/, ''), look = board.preview ?? {from: 3, for: 7};
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(board.poster ?? 1.9), '-i', silent, '-frames:v', '1', '-vf', 'scale=1280:-2', '-c:v', 'libwebp', '-quality', '86', base + '.webp']);
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(look.from), '-t', String(look.for), '-i', silent, '-vf', `fps=${look.fps ?? 15},scale=${look.width ?? 560}:-2:flags=lanczos`, '-c:v', 'libwebp_anim', '-loop', '0', '-quality', String(look.quality ?? 62), '-compression_level', '6', base + '-preview.webp']);
}
await finish();
console.log(JSON.stringify({out: target, seconds, was: +report.input_i, gain: +gain.toFixed(1)}));
