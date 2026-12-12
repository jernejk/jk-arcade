import { TRICKS, MEDALS, CENTRE } from './tricks.js';
import { routeStamp } from './mint-art.js';

const el = id => document.getElementById(id);
const number = n => String(n).padStart(2, '0');
export const goldCount = records => records.filter(r => r?.medal === 3).length;

function medal(n, earned) {
  return `<i aria-hidden="true" class="medal m${n}">${earned ? '✓' : '✦'}</i>`;
}

export function shotList(records, date) {
  const pick = Math.floor(Date.parse(date) / 86400000) % TRICKS.length;
  return `<div class="trial-top"><button id="back-album" aria-label="Mint Trials">‹</button>
    <div><small>One coin / Practice</small><h2>Trick shots</h2></div>
    <strong>${goldCount(records)} / 6 gold</strong></div>
    <p>Hit the numbers in order, then land in the cup. The same drop always takes the same path.</p>
    <div class="shot-list">${TRICKS.map((board, i) => {
      const r = records[i];
      const status = r?.medal ? MEDALS[r.medal] : r ? r.lit + ' / ' + board.seals + ' seals' : 'Unplayed';
      return `<button data-trick="${i}" class="${pick === i ? 'pick' : ''}">
        ${routeStamp(board)}
        <span class="ticket-no">${number(i+1)}</span>
        <b>${board.name}</b>
        <small>${r?.medal ? medal(r.medal, true) : ''}${status}${pick === i ? '<span class="today">Today</span>' : ''}</small>
      </button>`;
    }).join('')}</div>
    <div class="legend">${['Seals','+ Catch','+ Centre'].map((label,i) =>
      `<span>${medal(i+1)}<small>${MEDALS[i+1]}</small>${label}</span>`).join('')}</div>`;
}

function margin(offset) {
  if (offset === null) return 'Time ran out';
  if (Math.abs(offset) < .05) return 'Dead centre';
  return Math.abs(offset).toFixed(1) + (offset < 0 ? ' left' : ' right');
}

function bestLine(best, board) {
  if (!best) return 'Light the seals in order';
  if (!best.medal) return 'Best · ' + best.lit + ' / ' + board.seals + ' seals';
  return 'Best · ' + MEDALS[best.medal] + ' · ' + margin(best.offset);
}

function cue(run, best) {
  const { phase, board, result, lit, replay } = run;
  const hint = lit.length === board.seals ? board.finish : board.tip;
  if (phase === 'focus') return ['Kick or resume', (run.ball.age / 120).toFixed(2) + ' s · Adjust timing'];
  if (phase === 'flight') {
    if (replay) return ['Best shot replay', replay[2] ? 'Kick ' + (replay[2] < 0 ? 'left' : 'right') + ' at ' + (replay[1]/120).toFixed(2) + ' s' : 'No kick'];
    return [lit.length < board.seals ? 'Hit ' + (lit.length + 1) + ' next' : 'Aim for the gold stripe',
      run.kicks ? 'Tap a side to kick up' : 'Kick used'];
  }
  if (phase === 'landed') {
    const title = result.medal ? MEDALS[result.medal] + ' · ' + margin(result.offset) : 'Missed seal ' + (lit.length + 1);
    if (replay) return ['Your best replay', title];
    return [title, result.medal >= 2 ? run.newBest ? 'New best · Replay it!' : bestLine(best, board) : hint];
  }
  return [best ? bestLine(best, board) : 'Drag to aim · ' + (board.seals === 2 ? '1 → 2' : '1 → 2 → 3'), board.tip];
}

export function aimLabel(run) {
  const wind = run.board.wind;
  const label = wind ? 'Wind ' + (wind > 0 ? '→' : '←') : 'Calm';
  const notch = Math.round((run.aim - 30) / 6) + 1;
  const text = 'Trick ' + number(run.board.trick) + ' / ' + label + ' / Aim ' + notch;
  if (el('serial').textContent !== text) el('serial').textContent = text;
}

export function shotHud(run, best) {
  const { board, phase, replay, result, lit } = run;
  const flight = phase === 'flight', focus = phase === 'focus';
  const playing = flight || focus;
  const medalCount = result?.medal ?? (lit.length === board.seals ? 1 : 0);
  aimLabel(run);
  el('targets').innerHTML = [lit.length + '/' + board.seals + ' seals','Catch','Centre'].map((label,i) => {
    const earned = medalCount > i;
    return `<div class="${earned ? 'won' : ''}">${medal(i+1, earned)}
      <span><small>${MEDALS[i+1]}${earned ? '<span class="sr"> earned</span>' : ''}</small>${label}</span></div>`;
  }).join('');
  el('reserve').textContent = focus ? (medalCount ? board.finish : board.tip) :
    flight && !best && medalCount ? 'All seals lit' : bestLine(best, board);
  el('summary').textContent = focus ? 'Orange left · Blue right' : best?.input[2] ? 'Ghost kick ' + (best.input[2] < 0 ? '←' : '→') + ' at ' + (best.input[1] / 120).toFixed(2) + ' s'
    : best ? 'Blue line · Your best drop' : 'One Sun coin · One kick';
  const [title, hint] = cue(run, best);
  const message = `<b>${title}</b><span>${hint}</span>`;
  if (el('tip').innerHTML !== message) el('tip').innerHTML = message;
  const back = el('replay'), next = el('next-trick');
  back.disabled = focus ? run.ball.age === 0 : flight || !best;
  back.textContent = focus ? 'Earlier' : 'Replay';
  back.setAttribute('aria-label', focus ? 'Move kick earlier' : 'Replay personal best');
  next.disabled = flight;
  next.textContent = focus ? 'Later' : board.trick === TRICKS.length ? 'Shots' : 'Next ›';
  next.setAttribute('aria-label', focus ? 'Move kick later' : board.trick === TRICKS.length ? 'All trick shots' : 'Next trick shot');
  el('drop').disabled = flight && !replay && !run.kicks;
  el('drop').textContent = focus ? 'Resume' : flight ? replay ? 'Stop' : run.kicks ? 'Focus' : 'In play' :
    result && !replay ? 'Retry' : 'Drop';
  for (const id of ['left','right']) {
    const label = playing ? 'Kick' : 'Aim';
    el(id).disabled = playing && (!run.kicks || !!replay);
    el(id).textContent = id === 'left' ? '◀ ' + label : label + ' ▶';
    el(id).setAttribute('aria-label', label + ' ' + id);
  }
  el('trial').classList.toggle('focusing', focus);
}

export const shotHelp = `<p>Drag or press ← → to aim. Drop with Space. Hit 1, 2 and so on, in order. The cup starts moving when you drop.</p>
  <p>Tap a side or press ← → in flight for one kick. Focus (Space) freezes the coin and shows both paths. Use Earlier / Later (↑ / ↓) to change the timing, then kick or resume.</p>
  <p>Light all seals for bronze. Add a catch for silver. Land within ${CENTRE} of centre for gold. The blue line traces your best shot. Replay repeats your kick too.</p>
  <p>M toggles sound. Esc pauses. Practice medals stay separate from stars and Daily mint.</p>`;
