// The promo of Loose Ends. Film the clips, then put them together:
//   node tools/film/loose-ends.mjs <clips folder> [clip …]
//   node tools/film/promo.mjs tools/film/loose-ends.mjs <clips folder> videos/loose-ends.mp4
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';

const size = {width: 402, height: 874, scale: 2.7};
const board = {
  title: 'Loose Ends', art: 'tools/film/art/loose-ends.webp', focus: '50% 46%', logo: 'loose-ends/art/title.webp', logoWidth: .56, font: 'loose-ends/fonts/calistoga.woff2',
  look: {night: '#2b2019', ink: '#fff6e6', accent: '#ffb84d', on: '#33200c', weight: '400', track: '-.005em'},
  line: 'Pull the right cord first.', facts: 'Free in your browser. No ads, no accounts.', link: 'jernejk.github.io/jk-arcade/loose-ends',
  clip: {width: Math.round(size.width * size.scale / 2) * 2, height: Math.round(size.height * size.scale / 2) * 2},
  music: {file: 'music.mp4', loud: 1.25, from: 1.1}, effects: .8, poster: 1.9, preview: {from: 2.8, for: 8.4, quality: 50}, crf: 25, rate: 2600,
  shots: [
    {kind: 'title', for: 2.6},
    {kind: 'phone', clip: 'pull', from: .15, for: 4.0, text: 'Tap a cord and\nit slides *off.*'},
    {kind: 'phone', clip: 'turn', from: .1, for: 3.3, text: 'Turn it round.\nThere’s more at\nthe *back.*'},
    {kind: 'phone', clip: 'peg', from: .1, for: 2.9, text: 'No spool for it?\nIt waits on a *peg.*', zoom: [.5, .1, 1.22, 1]},
    {kind: 'phone', clip: 'stuck', from: .3, for: 3.6, text: 'Out of pegs?\nJust go *back.*'},
    {kind: 'phone', clip: 'twins', from: .15, for: 2.0, text: 'Cords tied\n*together,*'},
    {kind: 'phone', clip: 'locks', from: .15, for: 2.4, text: 'cords under\n*lock,*'},
    {kind: 'phone', clip: 'hems', from: .15, for: 2.0, text: 'edges that\n*hold.*'},
    {kind: 'phone', clip: 'last', from: .3, for: 5.2, text: 'The last cord\nbrings out the\n*glaze.*'},
    {kind: 'phone', clip: 'shelves', loud: .5, from: .1, for: 3.2, text: '36 figures.\n*108* knots.'},
    {kind: 'phone', clip: 'today', from: .15, for: 2.6, text: 'A new knot\nevery *day.*'},
    {kind: 'end', for: 3.9},
  ],
};
export default board;

// ---------------------------------------------------------------- the clips
if (import.meta.main) {
  const {camera, serve} = await import('./film.mjs'), {SHELVES} = await import('../../loose-ends/bodies.js');
  const folder = process.argv[2], wanted = process.argv.slice(3), site = await serve(), things = SHELVES.flatMap(s => s.things);
  await mkdir(folder, {recursive: true});
  // Somebody who has played for a few weeks.
  const player = ({figures = 20, ...more} = {}) => {
    const done = {}, days = {};
    things.slice(0, figures).forEach((on, i) => { for (let w = 0; w < (i % 4 === 3 ? 1 : i % 3 ? 2 : 3); w++) done[on + '-' + w] = {s: [7, 7, 5, 7, 3][(i + w) % 5]}; });
    for (let d = 1; d <= 22; d++) if (d % 6 !== 4) days['2026-12-' + String(d).padStart(2, '0')] = {s: [7, 5, 7, 3][d % 4]};
    return {v: 1, done, days, open: {}, basket: {best: 214, figures: 9, runs: 12}, trip: null, sum: {cords: 2840, spools: 902, backs: 310}, told: ['learn', 'blocked', 'peg', 'full', 'tight', 'lamp', 'turn', 'twins', 'hems', 'locks', 'thick', 'locked', 'crowded', 'peek', 'spool', 'up1', 'up2'], shelf: 0, last: '', set: {sfx: true, music: false, ropes: 'classic', shine: 'never'}, ...more};
  };
  const film = async (name, {save = player(), look = size, knot = null, before = null, keep = .4, epoch = '2026-12-23T19:40:00+10:00'}, act) => {
    if (wanted.length && !wanted.includes(name)) return;
    if (knot) delete save.done[knot];
    const cam = await camera({url: site.url + 'loose-ends/?debug', ...look, epoch, storage: {'loose-ends.v2': save}}), js = (f, a) => cam.page.evaluate(f, a);
    await cam.page.waitForFunction(() => globalThis.__looseEnds && document.documentElement.dataset.ready !== undefined && __looseEnds.view === 'home' && !__looseEnds.moving, null, {timeout: 60000});
    // Sound starts with the first touch, and every one of them is there before the camera runs.
    await cam.down(look.width / 2, 5); await cam.up();
    await cam.wait(1500);
    await js(() => {
      const spot = globalThis.spot = i => {
        const {play} = __looseEnds, {knot, show, stage} = play, {line, step, length} = show.tracks[i], {area} = play.places;
        let best = null;
        for (let k = 2; k < length / step - 2; k += 2) {
          const p = [line[k * 6], line[k * 6 + 1], line[k * 6 + 2]];
          if (!play.seen(p)) continue;
          const [x, y] = stage.project(p);
          if (y < area.y || document.elementFromPoint(x, y)?.id !== 'stage' || play.onShelf(x, y) || play.at(x, y) !== i) continue;
          const far = Math.hypot(x - area.x - area.width / 2, (y - area.y - area.height / 2) * .8);
          if (!best || far < best.far) best = {i, far, at: [x, y]};
        }
        return best;
      };
      // Cords that can go and leave a way out, the ones in plain sight. `want` says which kind of cord it should be.
      globalThis.pick = async (want = 'spool') => {
        const {Quick, solve} = await import('./solver.js'), {play} = __looseEnds, {knot} = play, q = new Quick(knot);
        play.camera();
        const fits = i => want === 'any' || (want === 'spool' ? !!knot.spoolFor(i) : want === 'peg' ? !knot.spoolFor(i) : want === 'twin' ? knot.cords[i].twin >= 0 : want === 'key' ? knot.cords.some(c => c.lock === i) : want === i);
        const list = knot.moves().filter(fits).map(spot).filter(Boolean).sort((a, b) => a.far - b.far);
        for (const one of list) { q.reset(); for (const i of [...knot.log, one.i]) q.pull(q.unit[i]); if (!q.left || solve(q, 60000).path) return one; }
        return null;
      };
    });
    if (knot) {
      await js(id => { __looseEnds.playKnot(id); }, knot);
      await cam.page.waitForFunction(id => __looseEnds.play.job?.id === id && __looseEnds.view === 'play' && !__looseEnds.moving, knot);
      if (before) await js(before);
      await cam.page.waitForFunction(() => __looseEnds.still);
    }
    await cam.wait(keep * 1000);
    // A finger takes the next cord. Nothing in sight: it turns the figure first.
    const pull = async (want = 'spool', after = .32) => {
      for (let n = 0; n < 5; n++) {
        const one = await js(w => pick(w), want) ?? (want === 'spool' && n > 1 ? await js(() => pick('any')) : null);
        if (one) { await cam.tap(...one.at, after); return one.i; }
        await turn(.9);
      }
      throw Error(name + ': no cord to take: ' + want);
    };
    const turn = async (by = 1, seconds = .5) => { const y = look.height * .60, x = look.width / 2 - by * 75; await cam.drag([[x, y], [x + by * 150, y - 6]], seconds); await cam.roll(.16); };
    const settle = async (most = 6) => { for (let k = 0; k < most * 15 && !await js(() => __looseEnds.still); k++) await cam.roll(1 / 15); };
    await act({cam, js, pull, turn, settle, start: () => cam.start(join(folder, name + '.mp4'))});
    console.log(name, JSON.stringify(await cam.stop()));
    await cam.close();
  };
  // Pulls along the way out until `left` cords are on, without showing it.
  const down = left => `(async () => { const {Quick, solve} = await import('./solver.js'), {play} = __looseEnds, {knot} = play, q = new Quick(knot).match(knot); for (const u of solve(q, 400000).path) { if (knot.left <= ${left}) break; play.pull(q.units[u][0]); for (let n = 0; n < 600 && play.show.busy; n++) play.step(1 / 60); } })()`;
  // Along the way out until a key is next, and that one in front.
  const toKey = `(async () => { const {Quick, solve} = await import('./solver.js'), {play} = __looseEnds, {knot} = play, q = new Quick(knot).match(knot); for (const u of solve(q, 400000).path) { const i = q.units[u][0]; if (knot.cords.some(c => c.lock === i)) { play.look(i); break; } play.pull(i); for (let n = 0; n < 600 && play.show.busy; n++) play.step(1 / 60); } })()`;

  // The same for a cord that goes round a gold edge on its way.
  const toHem = `(async () => {
    const {Quick, solve} = await import('./solver.js'), {EDGE, WALL} = await import('./rules.js'), {play} = __looseEnds, {knot} = play, {body, hems} = knot, q = new Quick(knot).match(knot);
    const round = i => { let t = knot.cords[i].path.at(-1), d = knot.cords[i].d; for (let n = 0; n < 60; n++) { const e = t * 6 + d; if (body.over[e] === WALL) return false; if (body.over[e] === EDGE) return !!hems?.has(e); d = body.turn[e]; t = body.to[e]; } return false; };
    for (const u of solve(q, 400000).path) { const i = q.units[u][0]; if (round(i) && knot.ways[i].on.length > 2) { globalThis.next = i; play.look(i); break; } play.pull(i); for (let n = 0; n < 600 && play.show.busy; n++) play.step(1 / 60); }
  })()`;
  await film('pull', {knot: 'hen-1'}, async ({cam, pull, start}) => { await start(); await cam.roll(.4); for (let i = 0; i < 6; i++) await pull('spool', .36); await cam.roll(1.2); });
  await film('turn', {knot: 'elephant-1', before: down(20)}, async ({cam, pull, turn, start}) => { await start(); await cam.roll(.3); await turn(1.15, .7); await pull('spool', .4); await turn(1.1, .6); await pull('spool', .3); await pull('spool', .3); await cam.roll(1.2); });
  await film('peg', {knot: 'burger-1'}, async ({cam, pull, start}) => { await start(); await cam.roll(.3); await pull('peg', .55); await pull('peg', .5); await pull('spool', .4); await cam.roll(1.4); });
  // One cord away from a dead end: that one, and then a step back.
  await film('stuck', {knot: 'castle-2', before: `(async () => { const {play} = __looseEnds, {knot} = play, bad = () => knot.moves().find(i => !knot.spoolFor(i)) ?? knot.moves()[0]; while (knot.moves().length) play.pull(bad()); play.back(1); for (let n = 0; n < 900 && play.show.busy; n++) play.step(1 / 60); play.look(bad(), {}); })()`}, async ({cam, js, start}) => {
    await cam.wait(900);
    await start(); await cam.roll(.35);
    const one = await js(() => { const {play} = __looseEnds; play.camera(); return play.knot.moves().map(spot).filter(Boolean)[0]; });
    await cam.tap(...one.at, .2);
    await cam.rollUntil('#note button', 6);
    await cam.roll(.75);
    await cam.press('#note button', 1.6);
  });
  await film('twins', {knot: 'pig-1'}, async ({cam, pull, start}) => { await start(); await cam.roll(.35); await pull('twin', 1.2); await cam.roll(1.2); });
  await film('locks', {knot: 'whale-1', before: toKey, keep: 1}, async ({cam, pull, start}) => { await start(); await cam.roll(.35); await pull('key', 1.4); await cam.roll(1.2); });
  await film('hems', {knot: 'house-1', before: toHem, keep: 1}, async ({cam, js, pull, start}) => { const next = await js(() => next); await start(); await cam.roll(.35); await pull(next, 1.4); await cam.roll(1.2); });
  await film('last', {knot: 'teapot-1', before: down(2)}, async ({cam, pull, start}) => { await start(); await cam.roll(.4); while (await cam.page.evaluate(() => !__looseEnds.play.knot.done)) await pull('any', .3); await cam.rollUntil('#done h2', 9); await cam.roll(2.6); });
  await film('shelves', {save: player({figures: 32})}, async ({cam, start}) => {
    await start(); await cam.roll(.3);
    for (let i = 0; i < 3; i++) { await cam.drag([[201, 640], [201, 250]], .42); await cam.roll(.4); }
    await cam.roll(.8);
  });
  // A month in, with hardly a day missed.
  const month = Object.fromEntries(Array.from({length: 37}, (_, i) => [new Date(Date.UTC(2026, 11, 21 + i)).toISOString().slice(0, 10), {s: [7, 5, 7, 3, 7][i % 5]}]).filter((_, i) => i % 11 !== 6));
  await film('today', {save: player({figures: 20, days: month}), epoch: '2027-01-27T19:40:00+10:00'}, async ({cam, start}) => {
    await start(); await cam.roll(.3);
    await cam.press('#today', .1);
    await cam.rollUntil('dialog[open] .today-card');
    await cam.roll(.9);
    await cam.press('dialog[open] .plate.main', 2.4);
  });
  // The band on its own. A player joins every few bars, and the last chord falls on the last card.
  const last = board.shots.slice(0, -1).reduce((n, s) => n + s.for, 0);
  await film('music', {save: player({set: {sfx: false, music: true, ropes: 'classic', shine: 'never'}})}, async ({cam, js, start}) => {
    await js(() => __looseEnds.music.stop());
    await cam.wait(4500);
    await start();
    await js(() => __looseEnds.music.start({shelf: 0, mode: 'shelf', part: .1}));
    // It counts itself in for 1.1 seconds, and going up the strings to the end takes 1.9.
    const bar = 4 * .46, bars = Math.floor((last - 1.9) / bar), wait = last - 1.95 - bars * bar;
    for (const [from, to, part] of [[0, 2, .2], [2, 6, .45], [6, 10, .66], [10, 99, .9]]) { if (from >= bars) break; await js(p => __looseEnds.music.part(p), part); await cam.roll((Math.min(to, bars) - from) * bar + (from ? 0 : 1.1)); }
    await cam.roll(Math.max(0, wait));
    await js(() => __looseEnds.music.finish(1.9));
    await cam.roll(6);
  });
  site.close();
}
