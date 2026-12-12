'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = value; };
  const on = (id, fn) => $(id).addEventListener('click', fn);
  const say = message => text('announce', message);
  const cap = value => value[0].toUpperCase() + value.slice(1);
  const board = $('board'), codes = $('codes'), field = $('code'), help = $('help');
  const sky = makeSky($('sky'), board);
  const frogSong = Forge.unpack('F1-HAVoCUZyb2cgU29uZwMBIRM1FVEWZRSDCBIAEwAjACQANQBFAEYAVgAHH4hEInc7gLrqqtU');
  const rules = {
    gather: 'Light each bell, then reach the arch.',
    toggle: 'Each visit flips a bell. Finish at the arch with all lit.',
    chorus: 'Each hop flips bells on and around your landing. Finish at the arch with all lit.'
  };
  const gates = {'': 'both ways', '+': 'sun only', '-': 'moon only', '!': 'one crossing', '>': 'one way'};
  let map, state, hasPhase, badLink;
  const moves = [];

  // Each round has its own output so a replay can cut off the last chord.
  let audio, output;
  function silence() {
    output?.disconnect();
    output = null;
  }
  function sound(degree, delay = 0) {
    if (!audio) return;
    if (!output) {
      output = audio.createGain();
      output.connect(audio.destination);
    }
    const at = audio.currentTime + delay;
    const pitch = 261.6256 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][degree - 1] / 12);
    for (const harmonic of [1, 2.001, 3.003]) {
      const osc = audio.createOscillator(), env = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = pitch * harmonic;
      env.gain.setValueAtTime(.0001, at);
      env.gain.exponentialRampToValueAtTime(.082 / harmonic ** 2, at + .014);
      env.gain.exponentialRampToValueAtTime(.0001, at + 1.28);
      osc.connect(env);
      env.connect(output);
      osc.start(at);
      osc.stop(at + 1.35);
    }
  }
  on('audio', async () => {
    $('audio').disabled = true;
    try {
      if (audio) {
        silence();
        await audio.close();
        audio = null;
      } else {
        const Context = window.AudioContext || window.webkitAudioContext;
        audio = new Context();
        await audio.resume();
        sound(4);
      }
    } catch {
      silence();
      audio = null;
      const message = 'Sound is unavailable in this browser. You can still play silently.';
      text('choices', message);
      say(message);
    }
    $('audio').setAttribute('aria-pressed', String(!!audio));
    $('audio').querySelector('use').setAttribute('href', audio ? '#volume' : '#muted');
    $('audio').disabled = false;
  });

  function label(id) {
    const kind = id === 1 ? 'start' : id === map.n ? 'arch' : !Forge.has(map.target, id) ?
      'waypoint' : Forge.has(state.lit, id) ? 'lit bell' : 'dark bell';
    return 'Island ' + id + ', ' + kind + (Forge.has(map.hold, id) ? ', holds the sky' : '');
  }
  function render(from = 0, hint = 0, message = '') {
    const {game, target, proof} = map;
    const won = Forge.won(map, state), choices = Forge.options(map, state);
    const left = game.limit - state.hops, perfect = state.hops === proof.route.length;
    const phase = state.moon ? 'Moon' : 'Sun';
    document.body.dataset.win = String(won);
    text('origin', won ? game.title : cap(game.world) + ' · ' + cap(game.rule));
    text('gameTitle', won ? 'Sky lit!' : game.title);
    $('phaseBox').hidden = !hasPhase;
    text('phase', phase);
    text('lit', Forge.count(state.lit) + '/' + Forge.count(target));
    text('left', left);
    let task = rules[game.rule];
    let detail = message || 'Tap a glowing island or press ' + choices.join(' or ') + '.';
    if (won) {
      task = state.hops + ' hops' + (perfect ? ' · Perfect route' : '');
      detail = perfect ? 'Your melody lit the constellation.' : 'Can you do it in ' + proof.route.length + ' hops?';
    } else if (!choices.length) {
      task = left ? 'No open path.' : 'Out of hops.';
      detail = 'Undo a hop or restart to try another route.';
    } else if (state.lit === target) {
      task = game.rule === 'chorus' ? 'All lit. Watch the arch’s neighbours.' : 'All lit! Reach the arch on ' + map.n + '.';
    }
    text('task', task);
    text('choices', detail);
    board.setAttribute('aria-label', 'Islands. You’re on ' + label(state.at) + '.');
    Array.from(board.children).forEach((button, index) => {
      const id = index + 1, enabled = choices.includes(id);
      button.disabled = !enabled;
      button.classList.toggle('reachable', enabled);
      button.classList.toggle('hint', id === hint);
      button.classList.toggle('current', id === state.at);
      button.setAttribute('aria-label', label(id) + (id === state.at ? ', you are here' : '') + (id === hint ? ', hint' : ''));
    });
    $('undo').disabled = !moves.length;
    $('hint').disabled = won || !choices.length;
    $('reset').querySelector('span').textContent = won ? 'Again' : 'Restart';
    say((won ? 'Sky lit! ' : label(state.at) + '. ' + left + ' hops left. ' + Forge.count(state.lit) +
      ' bells lit. ' + (hasPhase ? phase + ' sky. ' : '')) + task + ' ' + detail);
    sky.render(map, state, hint, from);
  }
  function fly(id) {
    const next = Forge.move(map, state, id);
    if (!next) {
      if (!Forge.won(map, state)) say('That crossing is closed. ' + $('choices').textContent);
      return;
    }
    const from = state.at;
    moves.push(state);
    state = next;
    sound(+map.game.notes[id - 1]);
    render(from);
    if (Forge.won(map, state)) {
      for (let k = 0; k < map.n; k++) sound(+map.game.notes[k], .43 + .138 * k);
      $('reset').focus({preventScroll: true});
    }
  }
  function restart() {
    silence();
    moves.length = 0;
    state = map.start;
    render();
  }
  on('reset', restart);
  on('undo', () => {
    if (!moves.length) return;
    silence();
    const from = state.at;
    state = moves.pop();
    render(from);
  });
  on('hint', () => {
    const proof = Forge.solve(map, state);
    const hint = proof ? +proof.route[0] : 0;
    render(0, hint, hint ? 'Try island ' + hint + ' next.' : 'No win from here. Undo a hop to try another path.');
  });

  on('guide', () => {
    const {game, edges} = map;
    text('goal', rules[game.rule] + ' Start on island 1. The arch is on island ' + map.n +
      '. You have ' + game.limit + ' hops.');
    const special = [];
    if (game.rule === 'chorus') special.push('The chorus crosses even closed and spent bridges.');
    if (hasPhase) special.push('Sun and moon bridges must match the sky. Start in sun. Each hop switches the sky' +
      (map.hold ? ' unless you land on a pause mark.' : '.'));
    if (edges.some(e => e.burn)) special.push('Cross a lightning bridge only once.');
    if (edges.some(e => e.gate === '>')) special.push('Arrows point the only way across.');
    text('bridges', special.join(' ') || 'You can visit the arch early and come back.');
    $('mapList').replaceChildren(...map.points.slice(1).map(({id}) => {
      const item = document.createElement('li');
      item.textContent = label(id) + (id === state.at ? ' (you)' : '') + '. ' + map.paths[id].map(edge => {
        const crossing = edge.gate === '>' && edge.b === id ? 'incoming only' :
          edge.burn & state.burnt ? 'spent' : gates[edge.gate];
        return Forge.other(edge, id) + ' (' + crossing + ')';
      }).join(', ') + '.';
      return item;
    }));
    help.querySelector('details').open = false;
    help.showModal();
    help.scrollTop = 0;
  });
  $('full').hidden = !document.fullscreenEnabled;
  on('full', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { say('Full screen is unavailable.'); }
  });
  document.addEventListener('fullscreenchange', () => {
    $('full').setAttribute('aria-label', document.fullscreenElement ? 'Exit full screen' : 'Full screen');
  });

  const prefix = '#play=', maxCode = 139;
  function decode(code) {
    if (code.length > maxCode || !code.startsWith('F1-')) return null;
    try { return Forge.unpack(code); }
    catch { return null; }
  }
  function problem(message = '') {
    text('problem', message);
    field.setAttribute('aria-invalid', String(!!message));
  }
  function showCodes() {
    field.value = '';
    problem();
    text('codeTitle', badLink ? 'This link didn’t work' : 'Play a puzzle');
    text('codeInfo', badLink ? 'Try the original link again, paste a complete F1- code or play Frog Song.' :
      'Paste a complete F1- code. Your puzzle opens on this device.');
    $('starter').hidden = !badLink;
    codes.querySelector('.close').hidden = badLink;
    codes.showModal();
    if (!badLink) field.focus();
  }
  function loadHash() {
    codes.close();
    help.close();
    field.value = '';
    $('mapList').replaceChildren();
    text('goal', '');
    text('bridges', '');
    const hash = location.hash;
    const next = !hash ? frogSong : hash.length <= prefix.length + maxCode && hash.startsWith(prefix) &&
      decode(hash.slice(prefix.length));
    badLink = !next;
    map = next || frogSong;
    hasPhase = map.edges.some(edge => edge.gate === '+' || edge.gate === '-');
    document.title = badLink ? 'Forge' : map.game.title + ' · Forge';
    board.replaceChildren(...map.points.slice(1).map(({id}) => {
      const button = document.createElement('button'), number = document.createElement('span');
      number.textContent = id;
      button.append(number);
      button.className = 'island';
      button.addEventListener('click', () => fly(id));
      return button;
    }));
    restart();
    sky.resize();
    if (badLink) showCodes();
  }
  function changePuzzle(hash) {
    if (hash !== location.hash) {
      const url = new URL(location.href);
      url.hash = hash;
      if (badLink) history.replaceState(null, '', url);
      else history.pushState(null, '', url);
    }
    loadHash();
  }
  on('enterCode', showCodes);
  on('starter', () => changePuzzle(''));
  on('play', () => {
    const code = field.value.trim();
    if (!decode(code)) {
      problem('That code didn’t work. Copy the whole code starting with F1- and try again.');
      field.focus();
      field.select();
      return;
    }
    changePuzzle(prefix + code);
  });
  field.addEventListener('input', () => problem());
  field.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      $('play').click();
    }
  });
  document.addEventListener('paste', event => {
    if (help.open || !event.clipboardData) return;
    const value = event.clipboardData.getData('text/plain');
    if (!codes.open && !value.slice(0, maxCode).trimStart().startsWith('F1-')) return;
    event.preventDefault();
    if (!codes.open) showCodes();
    if (value.length > maxCode + 2 || value.trim().length > maxCode) {
      field.value = '';
      problem('That’s too long. Copy only the F1- code.');
      return;
    }
    field.value = value.trim();
    problem();
  });
  for (const panel of [help, codes]) {
    panel.querySelector('.close').addEventListener('click', () => panel.close());
    panel.addEventListener('click', event => {
      if (event.target !== panel || badLink) return;
      const box = panel.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) panel.close();
    });
  }
  codes.addEventListener('cancel', event => {
    if (badLink) {
      event.preventDefault();
      changePuzzle('');
    }
  });
  codes.addEventListener('close', () => { if (!codes.open) field.value = ''; });

  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.repeat || codes.open || help.open ||
        event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (/^[1-9]$/.test(key)) fly(+key);
    else if (key === 'u' || key === 'backspace') $('undo').click();
    else if (key === 'h') $('hint').click();
    else if (key === 'r') restart();
    else if (key === 'm') $('audio').click();
    else if (key === '?') $('guide').click();
    else if (key === 'f' && !$('full').hidden) $('full').click();
    else return;
    event.preventDefault();
  });
  addEventListener('hashchange', loadHash);
  loadHash();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js', {scope: './', updateViaCache: 'none'}).catch(() => {
      // Browser storage may be unavailable. The current game still works.
    });
  }
})();
