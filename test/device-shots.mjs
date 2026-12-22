// See a page on the phones the arcade is built for. From the repository root, with ARCADE_MODULES set:
//
//   node test/device-shots.mjs coinworks/
//   node test/device-shots.mjs coinworks/ --tap '#pause' --only 'duo-app|pro' --out /tmp/pause
//
// --out     where the pictures go (a folder in the system's temporary directory by default)
// --tap     a selector to tap before the picture; repeat it for more taps
// --only    a pattern for the names in devices.mjs
// --storage a JSON file of localStorage entries, to start from a save
// --engine  webkit (default) or chromium
//
// It writes one picture for each pose and sheet.png with all of them. Red marks the safe-area
// insets. It also lists controls that are out of reach, under 44 px or partly covered, and the
// smallest text under 11 px. This is a desktop engine at a phone's size. It is not Mobile Safari.
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {TARGETS, serveInsets, setPose} from './devices.mjs';
import {site} from './play-site.mjs';

const {values: options, positionals: [path = '']} = parseArgs({allowPositionals: true, options: {
  out: {type: 'string', default: resolve(tmpdir(), 'jk-arcade-shots')}, only: {type: 'string', default: '.'}, engine: {type: 'string', default: 'webkit'},
  tap: {type: 'string', multiple: true, default: []}, storage: {type: 'string'},
}});
if (!process.env.ARCADE_MODULES) throw Error('Set ARCADE_MODULES to a node_modules directory with Playwright.');
const out = resolve(options.out), stops = [];
const base = await site({after: stop => stops.push(stop)});
const saved = options.storage ? JSON.parse(await readFile(options.storage, 'utf8')) : {};
const playwright = createRequire(import.meta.url)(resolve(process.env.ARCADE_MODULES, 'playwright'));
const browser = await playwright[options.engine].launch(), shots = [];
await mkdir(out, {recursive: true});

// Everything a finger may want, unless it is hidden, scrolled away or belongs to a page behind a dialog.
function reach({top, right, bottom, left}) {
  const scope = document.querySelector('dialog[open]') ?? document, lost = [];
  // Whatever lies on the part of a control that is scrolled into view, such as a sticky card.
  const covering = (el, r) => {
    let x1 = Math.max(0, r.left), x2 = Math.min(innerWidth, r.right), y1 = Math.max(0, r.top), y2 = Math.min(innerHeight, r.bottom);
    for (let up = el.parentElement; up; up = up.parentElement) if (getComputedStyle(up).overflow !== 'visible') {
      const box = up.getBoundingClientRect();
      [x1, x2, y1, y2] = [Math.max(x1, box.left), Math.min(x2, box.right), Math.max(y1, box.top), Math.min(y2, box.bottom)];
    }
    // A few pixels at the edge do no harm, and a drawn shape seldom fills its box.
    if (x2 - x1 < 20 || y2 - y1 < 20 || el instanceof SVGElement) return;
    const x = (x1 + x2) / 2, y = (y1 + y2) / 2;
    return [[x, y], [x, y1 + 8], [x, y2 - 8], [x1 + 8, y], [x2 - 8, y]].map(at => document.elementFromPoint(...at)).find(at => at && !el.contains(at) && !at.contains(el));
  };
  for (const el of scope.querySelectorAll('button, a[href], input, select, [role=button]')) {
    const r = el.getBoundingClientRect(), style = getComputedStyle(el);
    if (!r.width || !r.height || style.visibility === 'hidden' || style.opacity === '0' || el.closest('[inert],[aria-hidden=true]')) continue;
    let scrolls = false;
    for (let up = el.parentElement; up; up = up.parentElement) scrolls ||= up.scrollHeight > up.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(up).overflowY);
    scrolls ||= document.documentElement.scrollHeight > innerHeight + 1;
    const sideways = r.left < left - 1 || r.right > innerWidth - right + 1, upright = r.top < top - 1 || r.bottom > innerHeight - bottom + 1;
    const cover = covering(el, r);
    const why = sideways || upright && !scrolls ? 'outside the safe area' : r.width < 43.9 || r.height < 43.9 ? Math.round(r.width) + ' × ' + Math.round(r.height) + ' px'
      : cover ? 'partly under ' + (cover.id ? '#' + cover.id : cover.getAttribute('class') || cover.tagName) : '';
    if (why) lost.push((el.id ? '#' + el.id : el.getAttribute('aria-label') || el.textContent.trim().slice(0, 24) || el.className) + ' ' + why);
  }
  let smallest = 10.95, words = '';
  for (const walk = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT); walk.nextNode();) {
    const text = walk.currentNode.data.trim(), el = walk.currentNode.parentElement, size = parseFloat(getComputedStyle(el).fontSize);
    // A box a pixel or two wide, or text with no size, holds words for screen readers.
    if (text && size && size < smallest && el.getBoundingClientRect().width > 2 && el.checkVisibility({opacityProperty: true, visibilityProperty: true})) [smallest, words] = [size, text];
  }
  if (words) lost.push('text at ' + smallest.toFixed(1) + ' px, ' + words.slice(0, 24));
  return lost;
}
for (const target of TARGETS.filter(t => new RegExp(options.only).test(t.name))) {
  const context = await browser.newContext({viewport: {width: target.width, height: target.height}, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block'});
  const page = await context.newPage(), notes = [];
  page.on('pageerror', e => notes.push('page error: ' + e.message));
  await serveInsets(page, base);
  await page.addInitScript(entries => { for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, saved);
  await page.goto(base + path);
  const inset = await setPose(page, target), covers = inset === target.inset;
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  for (const selector of options.tap) {
    const target = page.locator(selector).first();
    const hit = await target.evaluate(el => { const r = el.getBoundingClientRect(), at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return el.contains(at) || (at?.id || at?.className || 'nothing'); }, null, {timeout: 5000});
    if (hit !== true) notes.push('the tap on ' + selector + ' landed on ' + hit);
    // Forced, because a button that pulses for attention never holds still.
    await target.tap({force: true, timeout: 5000});
    await page.waitForTimeout(500);
  }
  notes.push(...await page.evaluate(reach, inset));
  const image = await page.screenshot({path: resolve(out, target.name + '.png')});
  shots.push({...target, covers, image: image.toString('base64')});
  console.log((target.name + (target.estimate ? ' (estimated insets)' : '')).padEnd(46), notes.length ? notes.join(' · ') : 'ok');
  await context.close();
}
const sheet = await browser.newPage({viewport: {width: 1500, height: 900}});
await sheet.setContent('<body style="margin:16px;background:#1b1d26;color:#fff;font:13px system-ui;display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">' + shots.map(({name, width, height, inset: i, estimate, covers, image}) =>
  `<figure style="margin:0"><div style="position:relative;box-sizing:border-box;width:${width / 2}px;height:${height / 2}px;padding:${covers ? 0 : [i.top, i.right, i.bottom, i.left].map(n => n / 2 + 'px').join(' ')}"><img style="width:100%;display:block" src="data:image/png;base64,${image}">` +
  [[i.top, 'left:0;right:0;top:0;height:'], [i.bottom, 'left:0;right:0;bottom:0;height:'], [i.left, 'top:0;bottom:0;left:0;width:'], [i.right, 'top:0;bottom:0;right:0;width:']]
    .filter(([n]) => n).map(([n, css]) => `<i style="position:absolute;background:#ff2d5559;${css}${n / 2}px"></i>`).join('') +
  `</div><figcaption style="padding-top:5px">${name}${estimate ? ' *' : ''}<br><span style="opacity:.6">${width} × ${height}</span></figcaption></figure>`).join(''));
await sheet.evaluate(() => Promise.all([...document.images].map(image => image.decode())));
await writeFile(resolve(out, 'sheet.png'), await sheet.screenshot({fullPage: true}));
console.log(resolve(out, 'sheet.png'));
await browser.close();
for (const stop of stops) stop();
