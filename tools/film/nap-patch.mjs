// The promo of Nap Patch. Film the clips, then put them together:
//   node tools/film/nap-patch.mjs <clips folder> [clip …]
//   node tools/film/promo.mjs tools/film/nap-patch.mjs <clips folder> videos/nap-patch.mp4
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const size = {width: 402, height: 874, scale: 2.7};
export default {
  title: 'Nap Patch', art: 'tools/film/art/nap-patch.webp', focus: '50% 42%', logo: 'nap-patch/art/title.webp', font: 'nap-patch/fonts/nunito-latin.woff2',
  look: {night: '#170d30', ink: '#fff1d6', accent: '#f7bb42', on: '#38203f', weight: '1000', track: '-.025em'},
  line: 'One quilt. Nine cats. Nobody likes to share.', facts: 'Free in your browser. No ads, no accounts.', link: 'jernejk.github.io/jk-arcade/nap-patch',
  clip: {width: Math.round(size.width * size.scale / 2) * 2, height: Math.round(size.height * size.scale / 2) * 2},
  music: {file: 'music.mp4', loud: 1.7}, effects: .55, poster: 1.9, preview: {from: 3.2, for: 8.4},
  shots: [
    {kind: 'title', for: 2.7},
    {kind: 'phone', clip: 'tuck', loud: .42, from: .1, for: 3.3, text: 'One cat in every\nrow, column\nand *patch.*'},
    {kind: 'phone', clip: 'clash', from: .3, for: 2.9, text: 'Cats never touch.\nCrowd one and\n*everybody* wakes.', zoom: [.92, .16, 1.55, 1.1]},
    {kind: 'phone', clip: 'hint', from: .2, for: 2.8, text: 'You never guess.\nHints tell you\n*why.*'},
    {kind: 'phone', clip: 'bowls', from: .5, for: 1.9, text: 'Goldfish want\n*company.*', zoom: [.1, .38, 1.7, .9]},
    {kind: 'phone', clip: 'cukes', from: .3, for: 2.3, text: 'Cucumbers\ndo *not.*', zoom: [.55, .42, 1.6, .9]},
    {kind: 'phone', clip: 'done', from: .55, for: 2.7, text: '120 quilts, sewn\ninto *ten* pictures.'},
    {kind: 'phone', clip: 'done', loud: .34, from: 4.75, for: 3.9, text: '120 quilts, sewn\ninto *ten* pictures.'},
    {kind: 'phone', clip: 'candle', loud: .42, from: .2, for: 2.7, text: 'Race a *candle.*', zoom: [.5, .02, 1.22, .8]},
    {kind: 'phone', clip: 'cats', from: .75, for: 2.1, text: 'Meet *twenty*\nsleepy cats.'},
    {kind: 'end', for: 3.5},
  ],
};

// ---------------------------------------------------------------- the clips
const quilts = (...rooms) => Object.fromEntries(rooms.flatMap(([room, n]) => Array.from({length: n}, (_, i) => [`${room}-${i + 1}`, [7, 7, 5, 7, 3][i % 5]])));
const all = ['cupboard', 'kitchen', 'bay', 'garden', 'hallway', 'attic', 'library', 'harbour', 'rooftops', 'moon'];
const met = ['ginger', 'smoke', 'tuxedo', 'calico', 'tabby', 'snow', 'siamese', 'tortie', 'cocoa', 'silver', 'fluff', 'marmalade', 'lilac', 'midnight', 'spots', 'jumper', 'stars', 'berry', 'cloud', 'patchwork'];
const player = (rooms, more = {}) => ({v: 2, quilts: rooms, nights: {'2026-12-21': 7, '2026-12-22': 7}, met, naps: {ginger: 31, stars: 12}, told: ['learn', 'drag', 'given', 'bowls', 'cukes', 'candle', 'boxes', 'twins', 'pairs'], room: 0, candle: {best: 74, runs: 12, total: 400}, set: {music: false}, ...more});
const filled = (n, more) => player(quilts(...all.slice(0, n).map(room => [room, 12])), more);

if (import.meta.main) {
  const {camera, serve} = await import('./film.mjs');
  const folder = process.argv[2], wanted = process.argv.slice(3), site = await serve();
  await mkdir(folder, {recursive: true});
  const film = async (name, {hash = '', save, look = size}, act) => {
    if (wanted.length && !wanted.includes(name)) return;
    const cam = await camera({url: site.url + 'nap-patch/?debug' + hash, ...look, epoch: '2026-12-23T20:10:00+10:00', colorScheme: 'dark', storage: {'nap-patch.v2': save}});
    await cam.page.waitForFunction(() => globalThis.__nap && !__nap.moving && __nap.view !== 'wait', null, {timeout: 60000});
    await cam.wait(600);
    // Sound starts with the first touch.
    await cam.down(size.width / 2, 12); await cam.up();
    await cam.wait(2200);
    const spot = c => cam.page.evaluate(c => __nap.spot(c), c), left = () => cam.page.evaluate(() => __nap.left());
    const call = async (c, after = .5) => { const [x, y] = await spot(c); await cam.tap(x, y, .09); await cam.tap(x, y, after); };
    // Carry a cat over from the basket. A finger covers it, so the game holds it a little higher.
    const carry = async c => {
      const [from, to] = await cam.page.evaluate(c => { const {scene} = __nap, cat = scene.cats.filter(cat => cat.state === 'basket').sort((a, b) => b.x - a.x)[0], [x, y] = __nap.spot(c); return [[cat.x, cat.y], [x, y + scene.cell * .3]]; }, c);
      await cam.drag([from, [(from[0] + to[0]) / 2 + 30, (from[1] + to[1]) / 2], to], .8, {hold: .12});
    };
    const put = cells => cam.page.evaluate(cells => { for (const c of cells) __nap.play.tuck(c); }, cells);
    await act({cam, spot, left, call, carry, put, start: () => cam.start(join(folder, name + '.mp4'))});
    console.log(name, JSON.stringify(await cam.stop()));
    await cam.close();
  };
  await film('tuck', {hash: '#cupboard-9', save: filled(1)}, async ({cam, left, call, start}) => {
    const cells = await left();
    await start(); await cam.roll(.35);
    for (const c of cells.slice(0, 5)) await call(c, .46);
    await cam.roll(1.2);
  });
  await film('clash', {hash: '#kitchen-5', save: filled(2)}, async ({cam, left, carry, put, start}) => {
    const cells = await left(), n = await cam.page.evaluate(() => __nap.play.m.n);
    await put(cells.slice(0, 3)); await cam.wait(3500);
    const cats = cells.slice(0, 3), beside = await cam.page.evaluate(([cats, n]) => { const near = c => [-1, 0, 1].flatMap(y => [-1, 0, 1].map(x => [c % n + x, Math.floor(c / n) + y])).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n).map(([x, y]) => y * n + x); const {play} = __nap; return near(cats[2]).find(c => !cats.includes(c) && Math.floor(c / n) !== Math.floor(cats[2] / n) && c % n !== cats[2] % n && !play.m.given.includes(c)); }, [cats, n]);
    await start(); await cam.roll(.25);
    await carry(beside);
    await cam.roll(2.9);
  });
  await film('hint', {hash: '#library-3', save: filled(7)}, async ({cam, left, put, start}) => {
    await put((await left()).slice(0, 2)); await cam.wait(3000);
    await start(); await cam.roll(.35);
    await cam.press('#hint', 2.3);
    await cam.press('#coach .gold', 1.4);
  });
  await film('bowls', {hash: '#bay-6', save: filled(3)}, async ({cam, call, put, start}) => {
    const plan = await cam.page.evaluate(() => { const {play} = __nap, s = play.p.s, n = play.m.n, near = (a, b) => Math.abs(a % n - b % n) < 2 && Math.abs(Math.floor(a / n) - Math.floor(b / n)) < 2, bowl = play.p.bowls[0][0], by = s.filter(c => near(c, bowl)); return {by, rest: s.filter(c => !by.includes(c)).slice(0, 2)}; });
    await put(plan.rest); await cam.wait(3000);
    await start(); await cam.roll(.3);
    for (const c of plan.by) await call(c, .62);
    await cam.roll(1.4);
  });
  await film('cukes', {hash: '#garden-4', save: filled(4)}, async ({cam, carry, put, start}) => {
    // A square next to the lower cucumber, clear of every other cat.
    const plan = await cam.page.evaluate(() => {
      const {play} = __nap, {s, cukes} = play.p, n = play.m.n, cuke = Math.max(...cukes), at = c => [c % n, Math.floor(c / n)], far = (a, b) => Math.max(Math.abs(at(a)[0] - at(b)[0]), Math.abs(at(a)[1] - at(b)[1]));
      const rest = s.filter(c => far(c, cuke) > 2).slice(0, 2), free = Array.from({length: n * n}, (_, c) => c).filter(c => far(c, cuke) === 1 && rest.every(r => at(r)[0] !== at(c)[0] && at(r)[1] !== at(c)[1] && play.m.patchOf[r] !== play.m.patchOf[c]));
      return {beside: free[0], rest};
    });
    await put(plan.rest); await cam.wait(3000);
    await start(); await cam.roll(.2);
    await carry(plan.beside);
    await cam.roll(2.4);
  });
  await film('done', {hash: '#kitchen-12', save: player({...quilts(['cupboard', 12], ['kitchen', 11])})}, async ({cam, left, call, put, start}) => {
    const cells = await left();
    await put(cells.slice(0, -2)); await cam.wait(4500);
    await start(); await cam.roll(.25);
    await call(cells.at(-2), .45);
    await call(cells.at(-1), .1);
    await cam.rollUntil('#done-row .gold'); await cam.roll(1.0);
    await cam.press('#done-row .gold', 6.5);
  });
  await film('candle', {hash: '#candle', save: filled(3)}, async ({cam, left, call, start}) => {
    await cam.page.evaluate(() => __nap.burn(31));
    await start(); await cam.roll(.2);
    for (let q = 0; q < 3; q++) {
      for (const c of await left()) await call(c, .05);
      await cam.roll(1.7);
    }
  });
  await film('cats', {save: filled(10, {room: 9})}, async ({cam, start}) => {
    await start(); await cam.roll(.3);
    await cam.press('#album', 1.0);
    for (const n of [7, 17, 20]) await cam.press(`.album button:nth-child(${n})`, .62);
    await cam.roll(.6);
  });
  await film('rooms', {save: filled(10, {room: 1})}, async ({cam, start}) => {
    await start(); await cam.roll(.4);
    for (let i = 0; i < 6; i++) await cam.press('#room-next', .85);
  });
  await film('music', {save: filled(10, {room: 0, set: {sfx: false}})}, async ({cam, start}) => {
    await cam.page.evaluate(() => { __nap.lullaby.stop(); });
    await cam.wait(2500);
    await cam.page.evaluate(() => { __nap.lullaby.start({shift: 0, pace: .34, parts: .2}); });
    await start();
    for (const [parts, seconds] of [[.2, 3], [.55, 6], [.8, 9], [1, 18]]) { await cam.page.evaluate(p => { __nap.lullaby.parts = p; }, parts); await cam.roll(seconds); }
  });
  site.close();
}
