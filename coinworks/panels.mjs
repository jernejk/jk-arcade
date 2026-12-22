// Every dialog. Each one reads the current mill, so a melt down or a second tab can replace it.
import {
  DISTRICT, FLOORS, GADGETS, POLISH_CARD, STAMPS, TOP_LEVEL, WORKSHOP, compact, hasCapsule, ingotsFor, isVault, vaultName, workPrice,
} from './economy.mjs';
import {coinSprite, icon} from './art.mjs';

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('on')) el[key] = value;
    else if (key === 'class') el.className = value;
    else if (value !== false && value !== null && value !== undefined) el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat(2).filter(x => x !== null && x !== undefined && x !== false && x !== ''));
  return el;
}
const plural = (n, word) => compact(n) + ' ' + word + (n === 1 ? '' : 's');
const span = seconds => {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return plural(minutes, 'minute');
  return minutes < 60 * 48 ? plural(Math.round(minutes / 6) / 10, 'hour') : plural(Math.round(minutes / 1440), 'day');
};
const pips = level => h('span', {class: 'pips', 'aria-hidden': 'true'}, Array.from({length: TOP_LEVEL}, (_, i) => h('i', {class: i < level ? 'on' : ''})));

export function panels(app) {
  const {open, close} = app;
  const button = (label, onclick, style = '') => h('button', {class: 'menu-button ' + style, onclick}, label);
  const link = (label, onclick) => h('button', {class: 'under', onclick}, label);
  const ingots = (n, sign = '') => h('span', {class: 'ingots'}, icon('ingot'), sign + compact(n));
  // One column, or side by side on a phone lying down.
  const halves = (...sides) => h('div', {class: 'halves'}, sides.map(side => h('div', {}, side)));

  // ---- Gadgets ------------------------------------------------------------
  function capsule() {
    const {mill} = app, offer = mill.openCapsule(), {run, bonus} = mill;
    if (!offer) return gadgets();
    app.sound.play('open');
    app.save();
    open(run.capsules > 1 ? 'Capsule · ' + run.capsules + ' left' : 'Pick a gadget', [
      h('div', {class: 'cards'}, offer.map(id => {
        const {level, floors} = mill.card(id), polish = id === 'polish', spec = polish ? POLISH_CARD : GADGETS[id];
        const tag = polish ? '' : level > 1 ? 'LV ' + (level - 1) + ' → ' + level : 'NEW';
        return h('button', {class: 'card' + (level > 1 && !polish ? ' owned' : ''), 'data-id': id, onclick: () => {
          if (!app.mill.pick(id)) return;
          app.settle();
          if (app.mill.run.capsules) capsule();
          else close();
        }}, icon(id), h('span', {class: 'card-text'},
          h('b', {}, spec.name, tag && h('em', {}, tag)), h('small', {}, spec.text(level, floors)), !polish && pips(level)));
      })),
      h('p', {class: 'foot'}, run.gadgets.length < bonus.slots ? plural(bonus.slots - run.gadgets.length, 'free bracket') + '. Gadgets last until you melt down.'
        : 'Every bracket is full, so capsules now upgrade what you have.'),
    ], {style: 'capsules'});
  }
  function gadgetRow(g) {
    const {run} = app.mill, spec = GADGETS[g.id];
    const floors = spec.device ? FLOORS.map((_, i) => i).filter(i => run.fitted[i] === spec.device) : [];
    return h('li', {}, icon(g.id), h('span', {class: 'card-text'}, h('b', {}, spec.name), h('small', {}, spec.text(g.level, floors)), pips(g.level)));
  }
  function gadgets() {
    const {mill} = app, {run, bonus} = mill;
    let next = run.stage;
    while (!hasCapsule(next)) next++;
    open('Gadgets', [
      run.gadgets.length ? h('ul', {class: 'cards rows'}, run.gadgets.map(gadgetRow)) : h('p', {}, 'No gadgets yet. They come out of capsules, and each one changes how your factory earns.'),
      h('p', {class: 'foot'}, run.gadgets.length + ' of ' + bonus.slots + ' brackets in use. Clear Stage ' + next + ' for the next capsule.'),
      run.capsules ? button('Open a capsule', capsule, 'go') : button('Back to the factory', close, 'go'),
    ]);
  }

  // ---- Workshop -----------------------------------------------------------
  let chosen = 'twin';
  const cheapestWork = () => {
    const {ever} = app.mill;
    return Object.keys(WORKSHOP).filter(id => ever.work[id] < WORKSHOP[id].max && workPrice(id, ever.work[id]) <= ever.ingots)
      .sort((a, b) => workPrice(a, ever.work[a]) - workPrice(b, ever.work[b]))[0];
  };
  function workshop(keep = false) {
    const {mill} = app, {ever} = mill, fresh = mill.fresh && ever.melts > 0;
    if (keep !== true) chosen = cheapestWork() ?? chosen;
    const groups = [...new Set(Object.values(WORKSHOP).map(w => w.group))];
    const node = id => {
      const spec = WORKSHOP[id], level = ever.work[id], max = level >= spec.max, price = workPrice(id, level);
      return h('button', {class: ['node', max ? 'max' : ever.ingots >= price ? 'ready' : '', level ? 'built' : ''].join(' '), 'data-id': id,
        'aria-pressed': String(id === chosen), 'aria-label': spec.name + ', level ' + level + (max ? ', complete' : ', next level costs ' + plural(price, 'ingot')),
        onclick: () => { chosen = id; app.sound.play('click'); workshop(true); }},
      icon(id), h('span', {class: 'node-level'}, max && spec.max < 99 ? 'MAX' : level), h('span', {class: 'node-price'}, max ? 'Done' : ingots(price)));
    };
    const spec = WORKSHOP[chosen], level = ever.work[chosen], price = workPrice(chosen, level), max = level >= spec.max;
    open(fresh ? 'Before run ' + (ever.melts + 1) : 'Workshop', [
      h('div', {class: 'bank'}, h('span', {}, 'To spend'), ingots(ever.ingots)),
      h('div', {class: 'bench'},
        h('div', {class: 'blueprint'}, groups.map(name => h('section', {}, h('h3', {}, name),
          h('div', {class: 'nodes'}, Object.keys(WORKSHOP).filter(id => WORKSHOP[id].group === name).map(node))))),
        h('div', {class: 'detail', role: 'status'}, h('b', {}, spec.name), h('small', {}, spec.text(level)),
          !max && h('small', {class: 'next'}, spec.text(level + 1)),
          max ? h('small', {class: 'next'}, 'Fully built.') : h('button', {class: 'menu-button buy ' + (ever.ingots >= price ? 'go' : 'short'), 'data-id': 'buy',
            'aria-disabled': String(ever.ingots < price), onclick: () => {
              if (!app.mill.work(chosen)) { app.sound.play('dry'); return; }
              app.settle();
              workshop(true);
            }}, 'Build for ', ingots(price)))),
      fresh ? h('div', {class: 'launch'},
        h('button', {class: 'menu-button stamp-choice', onclick: route}, coinSprite(0, ever.stamp), h('span', {}, STAMPS[ever.stamp].name + ' stamp',
          h('small', {}, STAMPS[ever.stamp].perk))),
        button('Start run ' + (ever.melts + 1), close, 'go'),
      ) : [
        h('p', {class: 'foot'}, 'Everything you build here is yours for good.'),
        mill.canMelt ? h('button', {class: 'menu-button hot', onclick: melt}, 'Melt down for ', ingots(mill.ingots, '+')) :
          h('p', {class: 'foot'}, 'Open a vault to earn ingots. The next one is at Stage ' + Math.ceil(mill.run.stage / DISTRICT) * DISTRICT + '.'),
      ],
    ], {style: 'workshop', freeze: fresh, keep: keep === true, onclose: fresh ? app.start : null});
  }

  // ---- Melting down -------------------------------------------------------
  let keepsakes = [];
  function melt() {
    const {mill} = app, {run, ever} = mill;
    if (!mill.canMelt) return workshop();
    const limit = mill.keepsakes, best = [...run.gadgets].sort((a, b) => b.level - a.level).slice(0, limit).map(g => g.id);
    keepsakes = best;
    const vault = Math.ceil(run.stage / DISTRICT), more = Math.round((run.ingots + ingotsFor(vault) * (vault > ever.vault ? 2 : 1)) * mill.bonus.ingots) - mill.ingots;
    const choice = run.gadgets.length > 0 && h('div', {class: 'keep', role: 'group', 'aria-label': 'Gadget to keep'}, run.gadgets.map(g =>
      h('button', {'data-id': g.id, 'aria-pressed': String(keepsakes.includes(g.id)), 'aria-label': 'Keep ' + GADGETS[g.id].name, onclick: e => {
        const on = keepsakes.includes(g.id);
        keepsakes = on ? keepsakes.filter(id => id !== g.id) : [...keepsakes, g.id].slice(-limit);
        for (const el of e.currentTarget.parentElement.children) el.setAttribute('aria-pressed', String(keepsakes.includes(el.dataset.id)));
        app.sound.play('click');
      }}, icon(g.id), GADGETS[g.id].name)));
    open('Melt it all down?', [
      halves([
        h('div', {class: 'haul'}, icon('furnace'), h('span', {}, ingots(mill.ingots, '+'), h('small', {}, 'from ' + plural(run.vaults, 'vault') + ' this run'))),
        h('p', {}, 'The factory starts over at ', h('b', {}, 'Stage ' + (1 + Math.min(ever.work.head, Math.floor(ever.best / DISTRICT)) * DISTRICT)),
          '. Gold, upgrades and gadgets melt. Your workshop and stamps stay, and ingots buy boosts that last forever.'),
      ], [
        choice && [h('p', {class: 'label'}, limit > 1 ? 'Keep two gadgets' : 'Keep one gadget', h('small', {}, (ever.work.shelf ? 'up to level ' : 'back at level ') + (1 + ever.work.shelf))), choice],
        h('button', {class: 'menu-button hot', onclick: () => app.melt(keepsakes)}, 'Melt down for ', ingots(mill.ingots, '+')),
        button('Keep running', close),
      ]),
      h('p', {class: 'foot'}, vaultName(vault) + ' at Stage ' + vault * DISTRICT + ' would add ' + plural(more, 'ingot') + (vault > ever.vault ? ', doubled the first time.' : '.')),
    ], {style: 'lean'});
  }

  // ---- Stages and stamps --------------------------------------------------
  function route() {
    const {mill} = app, {run, ever, board} = mill, first = Math.floor((run.stage - 1) / DISTRICT) * DISTRICT + 1, vault = first / DISTRICT + .8;
    const fresh = mill.fresh && ever.melts > 0;
    const status = h('small', {class: 'perk', role: 'status'});
    const describe = i => {
      const locked = STAMPS[i].stage > ever.best;
      status.replaceChildren(h('b', {}, STAMPS[i].name + ' · '), STAMPS[i].perk, h('br'),
        locked ? 'Clear Stage ' + STAMPS[i].stage + ' to earn it.' : i === run.stamp ? 'Struck into this run’s coins.' : 'Your next run will use it.');
    };
    const grid = h('div', {class: 'stamps'}, STAMPS.map((s, i) => {
      const locked = s.stage > ever.best;
      return h('button', {'data-id': s.name, 'aria-pressed': String(ever.stamp === i), 'aria-disabled': String(locked), 'aria-label': s.name + (locked ? ', clear Stage ' + s.stage : ' stamp'), onclick: () => {
        app.sound.play('click');
        if (app.mill.setStamp(i)) {
          for (const [n, el] of [...grid.children].entries()) el.setAttribute('aria-pressed', String(n === i));
          app.settle();
        }
        describe(i);
      }}, coinSprite(locked ? -1 : 0, i), locked ? 'Stage ' + s.stage : s.name);
    }));
    describe(ever.stamp);
    open('Stage ' + compact(run.stage), [halves([
      h('p', {class: 'lead'}, board.name),
      h('ol', {class: 'route', 'aria-label': 'Stages to the next vault'}, Array.from({length: DISTRICT}, (_, i) => {
        const n = first + i, kind = isVault(n) ? 'vault' : hasCapsule(n) ? 'capsule' : null;
        return h('li', {class: (n < run.stage ? 'done' : n === run.stage ? 'here' : '') + (kind ? '' : ' plain'), 'aria-label': 'Stage ' + n + (kind ? ', ' + kind : '')}, kind && icon(kind), h('span', {}, compact(n)));
      })),
      h('p', {}, board.vault ? 'A vault leaks. The white notch shows how far your current pace can fill it, so earn faster rather than longer.'
        : vaultName(vault) + ' waits at Stage ' + vault * DISTRICT + ' with ' + plural(ingotsFor(vault) * (vault > ever.vault ? 2 : 1), 'ingot') + ' inside.'),
    ], [
      h('p', {class: 'label'}, 'Stamps', h('small', {}, 'Struck into every coin for a whole run')),
      grid, status,
    ]),
      fresh ? button('Back to the workshop', () => workshop(true), 'go') : button('Play', close, 'go'),
    ], {style: 'lean', freeze: fresh, onclose: fresh ? app.start : null});
  }

  // ---- Pause and help -----------------------------------------------------
  function paused() {
    const {mill} = app, {run, ever} = mill;
    const toggle = (label, key, after) => h('button', {class: 'menu-button', 'data-id': key, onclick: () => {
      ever[key] = !ever[key];
      after?.();
      app.save();
      paused();
    }}, label + ' · ' + (key === 'muted' ? ever.muted ? 'Off' : 'On' : ever[key] ? 'On' : 'Off'));
    open('Paused', [halves([
      h('div', {class: 'stats'}, [['Best stage', compact(ever.best + 1)], ['Runs', compact(ever.melts + 1)], ['Played', span(ever.time)],
        ['This run', span(run.time)], ['Coins ground', compact(ever.ground)], ['Perfect strikes', compact(ever.perfects)]].map(([label, n]) => h('span', {}, label, h('b', {}, n)))),
      button('Resume', close, 'go'),
    ], [
      h('div', {class: 'pair'}, toggle('Sound', 'muted', app.sync), navigator.vibrate ? toggle('Vibration', 'buzz') : button('How to play', help)),
      h('div', {class: 'pair'}, button('Workshop', workshop), button('Stamps', route)),
      navigator.vibrate && button('How to play', help),
      h('a', {class: 'menu-button', href: '../#coinworks'}, 'Back to JK’s Arcade'),
      h('small', {}, app.persistent ? 'Progress saves automatically in this browser.' : 'Storage is unavailable. Progress lasts for this visit.'),
      link('Start over', reset),
    ])], {freeze: true, keep: true});
  }
  function help() {
    const line = (id, ...text) => h('li', {}, icon(id), h('span', {}, ...text));
    open('How to play', [
      h('ul', {class: 'rules'},
        line('press', h('b', {}, 'Hold, then let go. '), 'Loaded coins fuse into one heavy coin worth far more than loose change. Let go as the bell rings for a perfect strike. Five of those bring a coin shower.'),
        line('floors', h('b', {}, 'Spend gold. '), 'Every tenth level of Coin value or a floor doubles its bonus. Hold a price to keep buying.'),
        line('capsule', h('b', {}, 'Draft gadgets. '), 'Each capsule offers a choice. You only have a few brackets, so build around what you find.'),
        line('vault', h('b', {}, 'Crack vaults. '), 'Every fifth stage is a vault, and vaults leak. A weak factory can run all night and never fill one.'),
        line('furnace', h('b', {}, 'Melt down. '), 'Vaults pay ingots. When one stops you, melt the factory down and spend them on boosts that last forever.'),
        line('night', h('b', {}, 'Leave it running. '), 'Auto drop earns gold while you’re away. The stages wait for you.')),
      h('p', {class: 'foot keys'}, 'Hold Space to load. 1 to 6 buy upgrades, C opens capsules and W the workshop. M is sound and Esc pauses.'),
      button('Back', paused, 'go'),
    ], {freeze: true});
  }
  function reset() {
    open('Start over?', [
      h('p', {}, 'This clears your workshop, ingots, stamps and factory on this device. To keep your boosts, melt down instead.'),
      button('Keep playing', close, 'go'),
      button('Clear everything', app.wipe, 'danger'),
    ], {freeze: true});
  }

  // ---- Occasions ----------------------------------------------------------
  function welcome(gold, seconds) {
    const {bonus} = app.mill, cap = bonus.hours * 3600;
    open('While you were away', [
      h('div', {class: 'haul'}, icon('night'), h('span', {}, h('b', {}, '+' + compact(gold)), h('small', {}, 'gold from ' + span(Math.min(seconds, cap)) + ' of auto drop'))),
      seconds > cap && h('p', {class: 'foot'}, 'The factory runs for ' + plural(bonus.hours, 'hour') + ' without you. Build Night shift in the workshop for longer.'),
      button('Collect', close, 'go'),
    ], {freeze: true});
  }
  function legacy() {
    const {ever} = app.mill;
    open('Coinworks, rebuilt', [
      h('div', {class: 'haul'}, icon('furnace'), h('span', {}, ingots(ever.ingots, '+'), h('small', {}, 'from your old factory'))),
      h('p', {}, 'Your first factory has been melted down. Spend the ingots in the new workshop on boosts that last forever.'),
      h('p', {}, h('b', {}, 'What’s new: '), 'hold to load one heavy coin, draft gadgets from capsules, crack vaults that leak, and melt down whenever you want a stronger start.'),
      button('Open the workshop', workshop, 'go'),
      link('How to play', help),
    ], {freeze: true});
  }
  function finale() {
    const {ever} = app.mill;
    open('The Royal Mint is open!', [
      h('div', {class: 'haul'}, icon('vault'), h('span', {}, h('b', {}, 'Stage 100'), h('small', {}, 'and every vault in the city'))),
      h('p', {}, 'It took ' + plural(ever.melts + 1, 'run') + ', ' + span(ever.time) + ' at the press and ' + compact(ever.ground) + ' coins. Take a bow.'),
      h('p', {}, 'The Crown stamp is yours: melt down for 50% more ingots. The stages carry on for as long as you do.'),
      button('Keep the presses rolling', close, 'go'),
    ], {freeze: true});
  }

  return {capsule, gadgets, workshop, melt, route, paused, help, reset, welcome, legacy, finale};
}
