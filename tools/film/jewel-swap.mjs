// The promo of Jewel Swap. Film the clips, then put them together:
//   node tools/film/jewel-swap.mjs <clips folder> [clip …]
//   node tools/film/promo.mjs tools/film/jewel-swap.mjs <clips folder> videos/jewel-swap.mp4
import {readFileSync} from 'node:fs';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const size = {width: 402, height: 874, scale: 2.7};
const board = {
  title: 'Jewel Swap', art: 'tools/film/art/jewel-swap.webp', focus: '62% 45%', logo: 'tools/film/art/jewel-swap-title.webp', logoWidth: .60, font: 'jewel-swap/fonts/fraunces.woff2',
  look: {night: '#06201f', ink: '#fff3dc', accent: '#ffc95c', on: '#2b1a08', weight: '800', track: '-.018em'},
  line: 'Match three. Every jewel flies home.', facts: 'Free in your browser. No ads, no accounts.', link: 'jernejk.github.io/jk-arcade/jewel-swap',
  clip: {width: Math.round(size.width * size.scale / 2) * 2, height: Math.round(size.height * size.scale / 2) * 2},
  music: {file: 'music.mp4', loud: 1.25, from: 1.12}, effects: .62, poster: 2.0, preview: {from: 2.9, for: 8.6, quality: 46}, crf: 26, rate: 2280,
  shots: [
    {kind: 'title', for: 2.6},
    {kind: 'phone', clip: 'match', from: .1, for: 3.6, text: 'Match jewels and\nthey fly home to\nyour *brooch.*'},
    {kind: 'phone', clip: 'moth', from: .15, for: 3.0, text: 'Four make a flare.\nA square makes\na *moth.*', zoom: [.5, .92, 1.32, 1.1]},
    {kind: 'phone', clip: 'cross', loud: .5, from: .15, for: 2.0, text: 'Swap two specials\nfor something\n*bigger.*'},
    {kind: 'phone', clip: 'prisms', loud: .38, from: .15, for: 2.5, text: 'Swap two specials\nfor something\n*bigger.*'},
    {kind: 'phone', clip: 'pour', loud: .42, from: .55, for: 5.7, text: 'A finished colour\nleaves the tray.\nThen it *pours.*'},
    {kind: 'phone', clip: 'pour', from: 7.0, for: 2.7, text: '120 brooches in\n*ten* collections.'},
    {kind: 'phone', clip: 'cases', loud: .4, from: .3, for: 2.8, text: '120 brooches in\n*ten* collections.'},
    {kind: 'phone', clip: 'tip', loud: .44, from: .7, for: 2.2, text: 'Trays that *tip,*'},
    {kind: 'phone', clip: 'geode', from: .15, for: 1.8, text: 'geodes to *crack,*', zoom: [.5, .92, 1.3, .9]},
    {kind: 'phone', clip: 'pearl', from: .15, for: 1.9, text: 'and pearls to\nbring *down.*', zoom: [.5, .96, 1.3, .9]},
    {kind: 'phone', clip: 'today', from: .15, for: 2.4, text: 'A new piece\nevery *day.*'},
    {kind: 'phone', clip: 'rush', from: .2, for: 2.9, text: 'Beat *closing*\ntime.', zoom: [.5, .0, 1.12, .9]},
    {kind: 'end', for: 3.8},
  ],
};
export default board;

// ---------------------------------------------------------------- the clips
if (import.meta.main) {
  const {camera, serve} = await import('./film.mjs');
  const {Tray, best} = await import('../../jewel-swap/rules.js'), {COLLECTIONS, jobOf, unspell} = await import('../../jewel-swap/pieces.js'), {packLog} = await import('../../jewel-swap/save.js');
  const book = JSON.parse(readFileSync(new URL('../../jewel-swap/pieces.json', import.meta.url))), folder = process.argv[2], wanted = process.argv.slice(3), site = await serve();
  await mkdir(folder, {recursive: true});
  // Somebody who has played for a few weeks.
  const player = ({rooms = 9, extra = 4, ...more} = {}) => {
    const made = {}, days = {};
    for (let c = 0; c <= rooms; c++) for (let i = 0; i < (c < rooms ? 12 : extra); i++) made[`${COLLECTIONS[c].id}-${i + 1}`] = {m: 18 + i, s: 1 + (i * 7 + c) % 3};
    for (let d = 1; d <= 22; d++) if (d % 6 !== 4) days['2026-12-' + String(d).padStart(2, '0')] = {m: 17, s: 1 + d % 3};
    return {v: 1, made, days, open: {}, rush: {best: 214, runs: 9}, sum: {jewels: 6240, chain: 23, specials: 512}, told: ['learn', 'match', 'no', 'colour', 'flare', 'burst', 'moth', 'prism', 'marks', 'rush', ...COLLECTIONS.map(c => c.id)], room: rooms, set: {sfx: true, music: false, metal: 'gold'}, ...more};
  };
  // The same swaps always give the same game, so a clip can start in the middle of one: tray `r` of
  // a piece after so many good swaps.
  const carryOn = (id, r, swaps) => {
    const [name, n] = id.split('-'), c = COLLECTIONS.findIndex(c => c.id === name), tray = new Tray(jobOf(COLLECTIONS[c], n - 1, unspell(book[name][n - 1].set), id + '.' + r)), log = [];
    const rest = () => { while (!tray.quiet || !tray.still) tray.step(); tray.events.length = 0; };
    for (rest(); log.length < swaps; rest()) { const pair = best(tray); tray.swap(...pair); log.push([tray.tick, ...pair]); }
    const save = player({rooms: Math.min(9, c + 1)});
    delete save.made[id];
    return {hash: '#' + id, save: {...save, room: c, open: log.length ? {[id]: {r, log: packLog(log), f: tray.total.map((n, k) => n - tray.need[k])}} : {}}, r};
  };
  const film = async (name, {hash = '', save = player(), look = size, r = null, keep = 1.6}, act) => {
    if (wanted.length && !wanted.includes(name)) return;
    const cam = await camera({url: site.url + 'jewel-swap/?debug' + hash, ...look, epoch: '2026-12-23T19:40:00+10:00', colorScheme: 'dark', storage: {'jewel-swap.v2': save}});
    await cam.page.waitForFunction(() => globalThis.__jewel && !__jewel.moving && ['home', 'bench'].includes(__jewel.view), null, {timeout: 60000});
    // Sound starts with the first touch. The jewels ring in the key of the trailer's music.
    await cam.down(look.width / 2, 5); await cam.up();
    await cam.wait(900);
    const js = (f, a) => cam.page.evaluate(f, a);
    await js(() => __jewel.music.key(0));
    if (r !== null && !Object.keys(save.open).length) { await js(async r => { const real = Math.random; Math.random = () => (r + .5) / 1000; const {job} = __jewel.play; await __jewel.again(job); Math.random = real; }, r); await cam.page.waitForFunction(() => !__jewel.moving && __jewel.view === 'bench'); }
    await cam.wait(keep * 1000);
    const idle = () => js(() => __jewel.play.tray.quiet || __jewel.play.tray.over), settle = async (most = 9) => { for (let k = 0; k < most * 30 && !await idle(); k++) await cam.roll(1 / 30); };
    // A finger drags the best jewel onto its neighbour.
    const swap = async ({after = .1, wait = true, pace = .24} = {}) => {
      const pair = await js(() => { const {play, show, best} = __jewel; return best(play.tray)?.map(c => show.middle(c)); });
      if (!pair) return;
      const [[ax, ay], [bx, by]] = pair;
      await cam.drag([[ax, ay], [ax + (bx - ax) * 1.05, ay + (by - ay) * 1.05]], pace);
      if (wait) { await cam.roll(.2); await settle(); }
      await cam.roll(after);
    };
    await act({cam, js, swap, settle, start: () => cam.start(join(folder, name + '.mp4'))});
    console.log(name, JSON.stringify(await cam.stop()));
    await cam.close();
  };
  const bench = async (name, id, r, swaps, act) => film(name, carryOn(id, r, swaps), act);

  await bench('match', 'garden-11', 36, 0, async ({cam, swap, start}) => { await start(); await cam.roll(.35); for (let i = 0; i < 4; i++) await swap({after: .05}); await cam.roll(.6); });
  await bench('moth', 'wings-6', 2, 10, async ({cam, swap, start}) => { await start(); await cam.roll(.35); await swap({after: .15}); await swap(); await cam.roll(1); });
  await bench('cross', 'aviary-9', 23, 12, async ({cam, swap, start}) => { await start(); await cam.roll(.35); await swap(); await cam.roll(1); });
  await bench('prisms', 'aviary-11', 1, 2, async ({cam, swap, start}) => { await start(); await cam.roll(.35); await swap(); await cam.roll(1.2); });
  await bench('pour', 'aviary-11', 11, 19, async ({cam, swap, start}) => {
    await start(); await cam.roll(.35);
    await swap();
    await cam.rollUntil('#row .brass', 12);
    await cam.roll(2.6);
  });
  await film('cases', {save: player({rooms: 9, extra: 12, room: 1})}, async ({cam, start}) => {
    await start(); await cam.roll(.35);
    for (let i = 0; i < 6; i++) { await cam.press('#room-next', .62); }
    await cam.roll(.5);
  });
  await bench('tip', 'toybox-9', 22, 10, async ({cam, swap, start}) => { await start(); await cam.roll(.35); await swap(); await cam.roll(.8); });
  await bench('geode', 'forest-12', 11, 19, async ({cam, swap, start}) => { await start(); await cam.roll(.35); await swap(); await cam.roll(.8); });
  await bench('pearl', 'sea-3', 3, 8, async ({cam, swap, start}) => { await start(); await cam.roll(.35); await swap(); await cam.roll(.8); });
  await film('today', {save: player({rooms: 5, extra: 5, room: 5})}, async ({cam, start}) => {
    await start(); await cam.roll(.3);
    await cam.press('#today', .1);
    await cam.rollUntil('dialog[open] .today-card');
    await cam.roll(.75);
    await cam.press('dialog[open] .brass', 2.4);
  });
  await film('rush', {save: player({rooms: 5, extra: 5, room: 5, rush: {best: 60, runs: 9}}), hash: '#rush', keep: .1}, async ({cam, js, swap, settle, start}) => {
    // Straight to the last few jewels of a trinket, with the clock nearly out.
    await cam.freeze();
    for (let i = 0; i < 40; i++) {
      const left = await js(() => __jewel.play.tray.left);
      if (left < 12) break;
      await js(() => { __jewel.rush.left = 60; __jewel.auto(); });
      await cam.skip(.3); for (let k = 0; k < 200 && !await js(() => __jewel.play.tray.quiet || __jewel.play.tray.over); k++) await cam.skip(1 / 30);
    }
    await js(() => { __jewel.rush.left = 7.4; __jewel.rush.jewels = 171; });
    await cam.skip(.4);
    await start(); await cam.roll(.25);
    for (let i = 0; i < 3 && !await js(() => __jewel.play.tray.over); i++) await swap({after: 0, pace: .18});
    await cam.roll(2.6);
  });
  // The band on its own. A player joins every few bars, and the last chord falls on the last card.
  const last = board.shots.slice(0, -1).reduce((n, s) => n + s.for, 0);
  await film('music', {save: player({rooms: 5, set: {sfx: false, music: true, metal: 'gold'}})}, async ({cam, js, start}) => {
    await js(() => __jewel.music.stop());
    await cam.wait(6000);
    await start();
    await js(() => __jewel.music.start({room: 0, mode: 'piece', parts: 1, all: 6, turn: 0}));
    const bar = 3.01 * .44, bars = Math.round((last - .35) / bar);
    for (const [from, to, parts] of [[0, 2, 1], [2, 6, 3], [6, 11, 4], [11, 99, 6]]) { if (from >= bars) break; await js(n => __jewel.music.open(n), parts); await cam.roll((Math.min(to, bars) - from) * bar + (from ? 0 : 1.12)); }
    await js(() => __jewel.music.finish(3));
    await cam.roll(5);
  });
  site.close();
}
