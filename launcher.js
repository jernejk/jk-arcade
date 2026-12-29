const $ = selector => document.querySelector(selector);
const status = $('#status');
const theme = $('#theme');
const root = document.documentElement;
const favoriteKey = 'jk-arcade-favorites';
const recentKey = 'jk-arcade-recent';
const favorites = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(favoriteKey));
  if (Array.isArray(saved)) saved.forEach(id => favorites.add(id));
} catch { /* Keep working in memory. */ }
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const mouse = matchMedia('(hover: hover) and (pointer: fine)');
const frugal = () => !motion.matches || navigator.connection?.saveData === true;

function updateTheme() {
  const light = root.dataset.theme === 'light';
  theme.setAttribute('aria-label', 'Switch to ' + (light ? 'dark' : 'light') + ' theme');
  theme.querySelector('use').setAttribute('href', light ? '#i-moon' : '#i-sun');
  $('meta[name="theme-color"]').content = light ? '#f4f2fc' : '#0d0e1a';
}
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('jk-arcade-theme', root.dataset.theme); } catch {}
  updateTheme();
});
updateTheme();

const KEY = /(WASD|Arrows?|arrows?|Space|Esc|Enter|Shift|Cmd|Ctrl|\d\s?[–-]\s?\d|\b[A-Z]\b)/g;
function controlsNodes(text) {
  const frag = document.createDocumentFragment();
  text.split(KEY).forEach((part, i) => {
    if (!part) return;
    if (i % 2) { const k = document.createElement('kbd'); k.textContent = part; frag.append(k); }
    else frag.append(part);
  });
  return frag;
}

const ICONS = {
  touch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 11V5a2 2 0 1 1 4 0v6M13 10a2 2 0 1 1 4 0v3M17 12a2 2 0 1 1 4 0v3c0 4-3 7-7 7h-1c-2 0-3.5-1-4.5-2.5L5 15a2 2 0 0 1 3-2.5l1 1.5"/></svg>',
  keyboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>',
  mouse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/></svg>',
};
ICONS.gamepad = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 6h10q3 0 4 5l1 5q0 5-4 2l-3-3H9l-3 3q-4 3-4-2l1-5q1-5 4-5Z"/><path d="M6 10h4m-2-2v4m7-1h.1m2.8-2h.1"/></svg>';
const LABELS = { touch: 'Touch', keyboard: 'Keyboard', mouse: 'Mouse', gamepad: 'Controller' };
function playsOn(game) {
  if (Array.isArray(game.playsOn)) return game.playsOn.filter(p => LABELS[p]);
  const c = game.controls || '';
  const out = [];
  if (/\b(tap|drag|touch|pinch|swipe|long press|thumbstick|joystick|finger)/i.test(c)) out.push('touch');
  if (/(WASD|[Aa]rrows?|Space|Esc|Enter|Cmd|Ctrl|keyboard|\b[A-Z] [a-z]|\d\s?[–-]\s?\d)/.test(c)) out.push('keyboard');
  if (/\b(mouse|click|scroll|right-drag|hover)/i.test(c)) out.push('mouse');
  return out;
}
// Small icons for the ways a game plays. The words are in the game info.
function modeIcons(game) {
  const modes = playsOn(game);
  if (!modes.length) return null;
  const span = document.createElement('span');
  span.className = 'modes';
  span.setAttribute('aria-hidden', 'true');
  span.title = 'Plays with ' + modes.map(mode => LABELS[mode].toLowerCase()).join(', ');
  span.innerHTML = modes.map(mode => ICONS[mode]).join('');
  return span;
}
// Each game's light. Without its own accent, its genre lends one.
const TONES = { Puzzle: '#5ee9d6', Arcade: '#ffbd29', Action: '#ff8a5c', Strategy: '#b49bff', Racing: '#67ffe4', Story: '#f5a3ff' };
const tone = game => game.accent || TONES[game.genre] || '#ffcc4a';

const install = document.querySelector('#install');
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let deferredPrompt = null;
addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event;
  install.hidden = false;
});
install.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  install.hidden = true;
});
addEventListener('appinstalled', () => { install.hidden = true; });
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (iOS && !standalone) document.querySelector('#ios-hint').hidden = false;

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

const template = $('#machine-t');
const modal = $('#info');
const feature = $('.feature');
const search = $('#search');
const header = $('.top');
const onSurge = location.hostname === 'jk-arcade.surge.sh';
let games = [];
let featured = [];
let slide = 0;
let savedOnly = false;
let genre = 'All';
let matches = [];
let shownFeature = null;
let shownInfo = null;

function destination(game) {
  // Keep hosted games on their original origins so they can still read old saves.
  return onSurge && game.surgeUrl ? game.surgeUrl : game.url;
}

// The last games somebody opened, newest first, so they can jump back in.
function recentPlays() {
  try {
    const list = JSON.parse(localStorage.getItem(recentKey));
    // A time from before the arcade or after tomorrow is a broken entry.
    const latest = Date.now() + 864e5;
    return Array.isArray(list) ? list.filter(entry => typeof entry?.id === 'string' && Number.isFinite(entry?.at) && entry.at > 15e11 && entry.at < latest) : [];
  } catch { return []; }
}
function remember(game) {
  const list = [{ id: game.id, at: Date.now() }, ...recentPlays().filter(entry => entry.id !== game.id)].slice(0, 8);
  try { localStorage.setItem(recentKey, JSON.stringify(list)); } catch {}
}
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function playedAgo(at) {
  const day = time => new Date(time).setHours(0, 0, 0, 0);
  const days = Math.max(0, Math.round((day(Date.now()) - day(at)) / 864e5));
  if (!Number.isFinite(days)) return 'Played before';
  const [n, unit] = days < 7 ? [days, 'day'] : days < 60 ? [Math.round(days / 7), 'week'] : [Math.round(days / 30), 'month'];
  return 'Played ' + relative.format(-n, unit);
}
function showRecent() {
  const list = $('#recent-list');
  if (!list) return;
  const items = recentPlays().map(entry => [games.find(game => game.id === entry.id), entry.at]).filter(([game]) => game).slice(0, 6);
  list.replaceChildren(...items.map(([game, at]) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = destination(game);
    link.style.setProperty('--tone', tone(game));
    const image = new Image(80, 50);
    image.alt = '';
    image.decoding = 'async';
    image.addEventListener('error', () => { image.src = game.shot; }, { once: true });
    image.src = 'art/covers/' + game.id + '.webp';
    const words = document.createElement('span');
    const title = document.createElement('b');
    title.textContent = game.title;
    const when = document.createElement('small');
    when.textContent = playedAgo(at);
    words.append(title, when);
    link.append(image, words);
    link.addEventListener('click', () => remember(game));
    item.append(link);
    return item;
  }));
}

function saveButton(button, game) {
  button.dataset.game = game.id;
  const active = favorites.has(game.id);
  button.setAttribute('aria-pressed', active);
  button.setAttribute('aria-label', 'Favorite ' + game.title);
  button.title = active ? 'Remove from favorites' : 'Add to favorites';
  button.onclick = () => {
    if (favorites.has(game.id)) favorites.delete(game.id);
    else favorites.add(game.id);
    try { localStorage.setItem(favoriteKey, JSON.stringify([...favorites])); } catch {}
    document.querySelectorAll('.save').forEach(other => {
      if (other.dataset.game === game.id) saveButton(other, game);
    });
    filterGames();
    if (!modal.open && savedOnly) focusResult();
  };
}
function tallyFavorites() {
  const tally = $('#saved-count');
  if (!tally) return;
  const n = games.filter(game => favorites.has(game.id)).length;
  tally.hidden = !n;
  tally.textContent = n;
}

function focusResult() {
  ($('#ready-list article:not([hidden]) .play') || $('#reset')).focus({ preventScroll: true });
}

// For a few minutes after a release a browser can pair this script with the page it had before.
// Whatever that page lacks is left out.
// Existing previews may start quietly; opt-in trailers stay paused until the video control is tapped.
const trailer = $('.trailer');
function stopTrailer() {
  if (!trailer) return;
  trailer.pause();
  trailer.removeAttribute('src');
  trailer.controls = false;
  trailer.load();
  trailer.hidden = true;
  $('.preview').hidden = false;
}
function showTrailer(game, loud) {
  stopTrailer();
  // Without a connection the screenshot does the job.
  if (!trailer || !game.video || navigator.onLine === false) return;
  trailer.poster = game.poster || game.shot;
  trailer.style.backgroundImage = 'url("' + game.shot + '")';
  trailer.src = game.video;
  trailer.setAttribute('aria-label', game.title + ' trailer');
  trailer.muted = !loud && !game.trailerOnTap;
  trailer.controls = true;
  trailer.hidden = false;
  $('.preview').hidden = true;
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  if (!game.trailerOnTap && (loud || !quiet)) trailer.play().catch(() => {});
}
// When it can't be fetched, the screenshot takes its place.
trailer?.addEventListener('error', () => { if (trailer.getAttribute('src')) stopTrailer(); });

function showInfo(game, { loud = false } = {}) {
  cancelSpin();
  shownInfo = game;
  modal.style.setProperty('--tone', tone(game));
  $('#info-title').textContent = game.title;
  $('.preview').src = game.shot;
  $('.preview').alt = game.title + ' gameplay';
  showTrailer(game, loud);
  $('.pitch').textContent = game.pitch;
  $('.note').hidden = !game.note;
  $('.note').textContent = game.note || '';
  $('.controls').replaceChildren(controlsNodes(game.controls));
  const plays = $('.plays');
  plays.replaceChildren();
  for (const mode of playsOn(game)) {
    const item = document.createElement('li');
    item.innerHTML = ICONS[mode];
    item.append(LABELS[mode]);
    plays.append(item);
  }
  const url = new URL(destination(game), location.href);
  $('#play-info').href = url.href;
  $('#play-info').setAttribute('aria-label', 'Play ' + game.title);
  $('.where').textContent = url.origin === location.origin ? 'Plays here in your browser.' : 'Opens on ' + url.hostname;
  const alternate = $('#classic-saves');
  alternate.hidden = !(game.starRushUrl || game.classicUrl);
  if (game.starRushUrl) {
    alternate.href = game.starRushUrl;
    alternate.textContent = 'Star Rush · 60s ↗';
    $('.where').textContent = 'For a 60-second run, open the Star Rush edition and tap Star Rush on the title screen. Each edition has its own saves.';
  } else if (game.classicUrl) {
    alternate.href = game.classicUrl;
    alternate.textContent = 'Open original Classic ↗';
    $('.where').textContent = 'Played Classic on Surge before? Your earlier saves are on the original site.';
  }
  // The first edition of a remade game lives in its v1 folder, next to the new one, saves included.
  const first = $('#version-1');
  if (first) first.hidden = !game.v1;
  if (first && game.v1) first.href = new URL('v1/', url).href;
  saveButton($('#info .save'), game);
  modal.showModal();
  const guide = $('.guide');
  if (guide) guide.scrollTop = 0;
  else modal.scrollTop = 0;
}
$('#close').onclick = () => modal.close();
$('#play-info').addEventListener('click', () => { if (shownInfo) remember(shownInfo); });
modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const b = modal.getBoundingClientRect();
  if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) modal.close();
});
modal.addEventListener('close', () => {
  stopTrailer();
  if (document.activeElement === document.body && savedOnly) focusResult();
});

function badge(text, kind) {
  const span = document.createElement('span');
  span.className = 'badge' + (kind ? ' ' + kind : '');
  span.textContent = text;
  return span;
}

// A short moving preview where a game has one, only for a mouse that lingers.
function peek(card, game) {
  const cover = card.querySelector('.cover');
  let timer = 0;
  let clip = null;
  card.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || frugal()) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      // Reduced motion can arrive between the hover and this moment.
      if (frugal()) return;
      if (!clip) {
        clip = new Image();
        clip.className = 'peek';
        clip.alt = '';
        clip.decoding = 'async';
        clip.addEventListener('load', () => { if (card.matches(':hover') && !frugal()) clip.classList.add('on'); });
        cover.querySelector('img').after(clip);
      }
      if (clip.getAttribute('src') !== game.preview) clip.src = game.preview;
      else if (clip.complete && clip.naturalWidth) clip.classList.add('on');
    }, 180);
  });
  card.addEventListener('pointerleave', () => {
    clearTimeout(timer);
    if (!clip) return;
    clip.classList.remove('on');
    // Let it fade, then stop decoding frames nobody sees.
    timer = setTimeout(() => clip.removeAttribute('src'), 400);
  });
}

// A light tilt toward the mouse. Only one card is under it at a time, so one measurement serves.
let tiltBox = null;
addEventListener('scroll', () => { tiltBox = null; }, { passive: true });
function tilt(card) {
  let frame = 0;
  let last = null;
  card.addEventListener('pointerenter', () => { tiltBox = null; });
  card.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motion.matches) return;
    last = event;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = tiltBox ??= card.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (last.clientX - box.left) / box.width));
      const y = Math.min(1, Math.max(0, (last.clientY - box.top) / box.height));
      card.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg');
      card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      card.classList.add('tilt');
    });
  });
  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    tiltBox = null;
    card.classList.remove('tilt');
  });
}

function machine(game, index) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.id = game.id;
  card.style.setProperty('--tone', tone(game));
  card.style.setProperty('--i', index);
  if (motion.matches) {
    card.classList.add('intro');
    card.addEventListener('animationend', () => card.classList.remove('intro'), { once: true });
  }
  const play = card.querySelector('.play');
  play.href = destination(game);
  play.setAttribute('aria-label', 'Play ' + game.title);
  play.addEventListener('click', () => remember(game));
  const image = card.querySelector('img');
  image.loading = index < 5 ? 'eager' : 'lazy';
  image.addEventListener('error', () => { image.src = game.shot; }, { once: true });
  image.src = 'art/covers/' + game.id + '.webp';
  card.querySelector('.marquee').textContent = game.title;
  const line = card.querySelector('.genre');
  const badges = card.querySelector('.badges');
  if (badges) {
    // An edition or a remake wears a badge on its cover; the line keeps the genre and how it plays.
    line.textContent = game.genre;
    const modes = modeIcons(game);
    if (modes) line.append(modes);
    const label = game.edition || (game.v1 ? 'New version' : '');
    if (label) badges.append(badge(label, 'fresh'));
  } else {
    line.textContent = game.genre + (game.edition ? ' · ' + game.edition : game.v1 ? ' · New version' : '');
  }
  saveButton(card.querySelector('.save'), game);
  const about = card.querySelector('.about');
  about.setAttribute('aria-label', 'About ' + game.title);
  about.title = game.video ? 'Trailer and game info' : 'Game info';
  if (game.video && $('#i-film')) about.querySelector('use').setAttribute('href', '#i-film');
  about.onclick = () => showInfo(game);
  if (mouse.matches) {
    if (game.preview) peek(card, game);
    tilt(card);
  }
  return card;
}

// Featured games: the art fades from one to the next while its light spills onto the page.
const ambient = $('.ambient');
let layered = null;
let artToken = 0;
function paintArt(game) {
  const holder = $('.feature-art');
  const url = 'url("art/' + game.id + '.webp")';
  if (ambient) ambient.style.backgroundImage = url;
  // An older stylesheet has no layers; it gets the picture directly, as it always did.
  layered ??= getComputedStyle(holder).getPropertyValue('--layers').trim() === '1';
  if (!layered) { holder.style.backgroundImage = url; return; }
  const token = ++artToken;
  const layer = document.createElement('div');
  layer.className = 'art-layer';
  layer.style.backgroundImage = url;
  holder.append(layer);
  const reveal = () => {
    if (token !== artToken) { layer.remove(); return; }
    layer.classList.add('in');
    const older = [...holder.children].filter(child => child !== layer);
    setTimeout(() => older.forEach(child => child.remove()), motion.matches ? 1000 : 0);
  };
  const probe = new Image();
  probe.src = 'art/' + game.id + '.webp';
  probe.decode().then(reveal, reveal);
}
function featureMeta(game) {
  const kind = document.createElement('span');
  kind.className = 'pill tone';
  kind.textContent = game.genre;
  return [kind];
}
function showFeature(index) {
  slide = (index + featured.length) % featured.length;
  const game = featured[slide];
  shownFeature = game;
  paintArt(game);
  root.style.setProperty('--glow', tone(game));
  feature.classList.toggle('long', game.title.length > 9);
  $('#featured-title').textContent = game.title;
  $('#featured-meta')?.replaceChildren(...featureMeta(game));
  $('#featured-pitch').textContent = game.feature;
  $('#play-feature').href = destination(game);
  $('#play-feature').setAttribute('aria-label', 'Play ' + game.title);
  const label = $('#about-feature span');
  if (label) {
    label.textContent = game.video ? 'Watch trailer' : 'Game info';
    $('#about-feature use').setAttribute('href', game.video ? '#i-film' : '#i-info');
  }
  $('#about-feature').onclick = () => showInfo(game, { loud: true });
  [...$('#dots').children].forEach((dot, i) => dot.setAttribute('aria-pressed', i === slide));
  const place = $('#slide-count');
  if (place) place.textContent = slide + 1 + ' / ' + featured.length;
  // Phones hide the dots, so the live region says where in the carousel this game is.
  const position = $('#featured-pos');
  if (position) position.textContent = slide + 1 + ' of ' + featured.length;
  const body = $('.feature-body');
  body.classList.remove('enter');
  void body.offsetWidth;
  body.classList.add('enter');
}

// The featured games take turns until somebody steers. Hover, focus, an open dialog or the
// pause button holds the current one; the stylesheet runs the clock.
const live = $('.feature-body [aria-live]');
// The clock runs in the dots, which phones and short landscape swap for a counter (the same two
// media queries hide them in launcher.css). There the banner holds still, ready to turn again on a
// wider screen, so screen readers should still hear each change.
const cramped = matchMedia('(max-width: 830px), (min-width: 551px) and (max-height: 480px)');
const syncLive = () => live?.setAttribute('aria-live', feature.classList.contains('auto') && !cramped.matches ? 'off' : 'polite');
function stopAutoplay() {
  feature.classList.remove('auto');
  $('#autoplay')?.setAttribute('hidden', '');
  syncLive();
}
function setupAutoplay() {
  // Nothing turns by itself without a pause button, and the last release's page, which the HTTP
  // cache may still serve for a few minutes, has none.
  const toggle = $('#autoplay');
  if (featured.length < 2 || frugal() || !toggle) return;
  feature.classList.add('auto');
  syncLive();
  cramped.addEventListener?.('change', syncLive);
  toggle.hidden = false;
  toggle.onclick = () => {
    const held = feature.classList.toggle('held');
    // Play means play: focus left on this button no longer holds the slide, until focus moves on.
    feature.classList.toggle('resumed', !held);
    toggle.setAttribute('aria-pressed', held);
    toggle.setAttribute('aria-label', (held ? 'Play' : 'Pause') + ' the featured games');
  };
  toggle.addEventListener('blur', () => feature.classList.remove('resumed'));
  feature.addEventListener('focusin', event => { if (event.target !== toggle) feature.classList.remove('resumed'); });
  $('#dots').addEventListener('animationend', event => {
    if (event.animationName === 'fill' && feature.classList.contains('auto')) showFeature(slide + 1);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => feature.classList.toggle('away', !entry.isIntersecting)).observe(feature);
  }
  // The page may already be in a background tab by the time the catalog arrives.
  const sleep = () => feature.classList.toggle('asleep', document.hidden);
  sleep();
  document.addEventListener('visibilitychange', sleep);
}
motion.addEventListener?.('change', () => {
  if (motion.matches) return;
  stopAutoplay();
  document.querySelectorAll('.peek').forEach(clip => { clip.classList.remove('on'); clip.removeAttribute('src'); });
});

function setupFeatures() {
  featured = games.filter(game => game.feature);
  $('.paging').hidden = featured.length < 2;
  featured.forEach((game, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Feature ' + game.title);
    // Wide screens show the cover in place of the dot. WebKit never paints a url() that arrives
    // through a custom property, so the cover sits on its own span; narrower layouts hide it.
    const thumb = document.createElement('span');
    thumb.className = 'thumb';
    thumb.style.backgroundImage = 'url("art/covers/' + game.id + '.webp")';
    const meter = document.createElement('span');
    meter.className = 'meter';
    dot.append(thumb, meter);
    dot.onclick = () => { stopAutoplay(); showFeature(i); };
    $('#dots').append(dot);
  });
  $('#prev').onclick = () => { stopAutoplay(); showFeature(slide - 1); };
  $('#next').onclick = () => { stopAutoplay(); showFeature(slide + 1); };
  let swipe;
  feature.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && !event.target.closest('a, button')) swipe = event;
  });
  feature.addEventListener('pointercancel', () => { swipe = null; });
  feature.addEventListener('pointerup', event => {
    if (swipe?.pointerId !== event.pointerId) return;
    const dx = event.clientX - swipe.clientX;
    const dy = event.clientY - swipe.clientY;
    swipe = null;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy))) { stopAutoplay(); showFeature(slide - Math.sign(dx)); }
  });
  $('#play-feature').addEventListener('click', () => { if (shownFeature) remember(shownFeature); });
  if (featured.length) showFeature(0);
  setupAutoplay();
}

// Words that find the Night Train ticket, matched from the start of each word.
const ticketWords = ['night', 'train', 'trains', 'railway', 'railways', 'rail', 'islands', 'journey', 'ticket', 'sparks'];
// Search reads every word anywhere in a game's words; titles that start with the search come first.
const fold = text => String(text || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ');
const haystacks = new Map();
function haystack(game) {
  if (!haystacks.has(game.id)) {
    const title = fold(game.title);
    const tags = fold([game.genre, game.edition, ...(game.searchAliases || [])].join(' '));
    haystacks.set(game.id, { title, words: title.split(/[^a-z0-9]+/), tags, all: [title, tags, fold(game.feature), fold(game.pitch)].join(' ') });
  }
  return haystacks.get(game.id);
}
function relevance(game, words, phrase) {
  const text = haystack(game);
  if (!words.every(word => text.all.includes(word))) return 0;
  if (text.title.startsWith(phrase)) return 6;
  if (text.words.some(word => word.startsWith(phrase))) return 5;
  if (text.title.includes(phrase)) return 4;
  if (words.every(word => text.title.includes(word))) return 3;
  if (words.every(word => text.tags.includes(word))) return 2;
  return 1;
}

function filterGames() {
  cancelSpin();
  const phrase = fold(search.value).trim().replace(/\s+/g, ' ');
  const words = phrase ? phrase.split(' ') : [];
  const quiet = savedOnly || !!phrase;
  feature.hidden = !featured.length || quiet;
  // Night Train is not a card, but a search for it still finds its ticket.
  const train = !savedOnly && words.length > 0 && words.every(word => ticketWords.some(name => name.startsWith(word)));
  const ticket = $('.night-ticket');
  if (ticket) ticket.hidden = quiet && !train;
  $('#view-name').textContent = phrase ? 'Results' : savedOnly ? 'Favorites' : 'All games';
  $('#library').setAttribute('aria-pressed', !savedOnly);
  $('#favorites').setAttribute('aria-pressed', savedOnly);
  const scored = games.map((game, i) => ({ game, i, score: phrase ? relevance(game, words, phrase) : 1 }))
    .filter(({ game, score }) => score && (!savedOnly || favorites.has(game.id)));
  // Each genre counts what it would show for this search and view.
  const tally = new Map([['All', scored.length]]);
  for (const { game } of scored) tally.set(game.genre, (tally.get(game.genre) || 0) + 1);
  document.querySelectorAll('.filters button').forEach(button => {
    const name = button.dataset.genre ?? button.textContent;
    button.setAttribute('aria-pressed', name === genre);
    const count = button.querySelector('small');
    if (count) {
      count.textContent = tally.get(name) || 0;
      button.classList.toggle('none', !tally.get(name));
    }
  });
  const ranked = scored.filter(({ game }) => genre === 'All' || game.genre === genre)
    .sort((a, b) => b.score - a.score || a.i - b.i);
  matches = ranked.map(({ game }) => game);
  const shown = new Set(matches.map(game => game.id));
  for (const game of games) document.getElementById(game.id).hidden = !shown.has(game.id);
  // The best match leads while searching; otherwise the catalog order stands.
  const list = $('#ready-list');
  const order = phrase ? [...matches, ...games.filter(game => !shown.has(game.id))] : games;
  if (order.some((game, i) => list.children[i]?.id !== game.id)) order.forEach(game => list.append(document.getElementById(game.id)));
  const n = matches.length;
  const best = phrase ? (n ? matches[0].title : train ? 'Night Train' : '') : '';
  const enter = mouse.matches ? 'Press Enter to play ' : 'Press Go to play ';
  $('#count').textContent = n;
  const count = n + (n === 1 ? ' game' : ' games') + (savedOnly ? ' in favorites' : '');
  $('#results').textContent = (n || !train ? count : 'Night Train matches') + (best ? '. ' + enter + best + '.' : '');
  $('#random').disabled = !n;
  $('.empty').hidden = !!n || train;
  if (!n) {
    const noFavorites = savedOnly && !games.some(game => favorites.has(game.id));
    $('.empty h3').textContent = noFavorites ? 'No favorites yet' : 'No games found';
    $('.empty p').textContent = noFavorites ? 'Tap the heart on a game to keep it here.' : 'Try a different title or genre.';
  }
  const hint = $('#search-hint');
  if (hint) {
    hint.hidden = !best;
    if (best) {
      const name = document.createElement('b');
      name.textContent = best;
      hint.replaceChildren(enter, name, n > 1 && mouse.matches ? ' · ↓ to look through the rest' : '');
    } else hint.replaceChildren();
  }
  const recent = $('#recent');
  const recentList = $('#recent-list');
  if (recent) recent.hidden = quiet || genre !== 'All' || !recentList?.children.length;
  tallyFavorites();
}

function view(onlyFavorites, keepHash = false) {
  savedOnly = onlyFavorites;
  genre = 'All';
  search.value = '';
  $('.filters').scrollLeft = 0;
  if (location.hash && !keepHash) history.replaceState(null, '', location.pathname + location.search);
  filterGames();
}

// Surprise me lights a few games in turn before it settles on one. A new search, a filter, a dialog,
// Escape or leaving the page cancels it, so it never goes somewhere the player has moved on from.
let spinning = null;
function cancelSpin() {
  if (!spinning) return;
  clearTimeout(spinning.timer);
  spinning = null;
  document.querySelectorAll('.lit, .was').forEach(card => card.classList.remove('lit', 'was'));
  $('#random').disabled = !matches.length;
}
function spin(pick, go) {
  cancelSpin();
  const cards = matches.map(game => document.getElementById(game.id));
  const target = document.getElementById(pick.id);
  const seen = cards.filter(card => { const r = card.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
  const pool = seen.length > 1 ? seen : cards;
  const steps = 9 + Math.floor(Math.random() * 3);
  const run = spinning = { timer: 0 };
  const later = (next, ms) => { run.timer = setTimeout(() => { if (spinning === run) next(); }, ms); };
  let step = 0;
  $('#random').disabled = true;
  const tick = () => {
    pool.forEach(card => card.classList.remove('lit'));
    target.classList.remove('lit');
    if (step >= steps) {
      target.classList.add('lit');
      target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      later(() => { spinning = null; go(); }, 520);
      return;
    }
    let card = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && card.classList.contains('was')) card = pool[(pool.indexOf(card) + 1) % pool.length];
    pool.forEach(other => other.classList.remove('was'));
    card.classList.add('lit', 'was');
    step++;
    later(tick, 46 + step * step * 1.9);
  };
  tick();
}
addEventListener('pagehide', cancelSpin);
// A click or tap on anything else, or a turn to the search box, is a change of mind too. A link
// that is still loading would otherwise lose to the spin, and pagehide comes too late for it.
document.addEventListener('click', () => { if (spinning) cancelSpin(); }, true);
search.addEventListener('focus', cancelSpin);
addEventListener('pageshow', event => {
  // Coming back from a game through the back button restores this page as it was left.
  if (!event.persisted) return;
  document.querySelectorAll('.lit, .was').forEach(card => card.classList.remove('lit', 'was'));
  $('#random').disabled = !matches.length;
  showRecent();
  filterGames();
});

function focusSearch() {
  header?.classList.remove('away');
  search.focus();
  search.select();
}
function setupLibrary() {
  games.forEach((game, index) => $('#ready-list').append(machine(game, index)));
  const counts = new Map();
  for (const game of games) counts.set(game.genre, (counts.get(game.genre) || 0) + 1);
  const genres = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  for (const [name, n] of [['All', games.length], ...genres]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.genre = name;
    const label = document.createElement('span');
    label.textContent = name;
    const count = document.createElement('small');
    count.textContent = n;
    button.append(label, ' ', count);
    button.onclick = () => {
      genre = name;
      filterGames();
      button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    $('.filters').append(button);
  }
  $('#library').onclick = () => view(false);
  $('#favorites').onclick = () => view(true);
  $('#reset').onclick = () => { view(false); $('#library').focus(); };
  $('#random').onclick = () => {
    if (!matches.length) return;
    const pick = matches[Math.floor(Math.random() * matches.length)];
    const go = () => { remember(pick); location.assign(destination(pick)); };
    if (frugal() || matches.length < 2) go();
    else spin(pick, go);
  };
  search.addEventListener('input', () => {
    filterGames();
    // Keep the results in sight while typing further down the page.
    const heading = $('#ready-h');
    const top = heading.getBoundingClientRect().top;
    if (search.value && (top < 0 || top > innerHeight * .6)) {
      scrollTo({ top: scrollY + top - (header?.offsetHeight || 0) - 16, behavior: 'instant' });
    }
  });
  search.addEventListener('keydown', event => {
    if (event.isComposing) return;
    // When the search finds only Night Train, Enter and ↓ go to its ticket.
    const ticket = $('.night-ticket');
    const onlyTrain = !matches.length && search.value.trim() && ticket && !ticket.hidden;
    if (event.key === 'Enter' && search.value.trim() && matches.length) {
      event.preventDefault();
      remember(matches[0]);
      location.assign(destination(matches[0]));
    } else if (event.key === 'Enter' && onlyTrain) {
      event.preventDefault();
      location.assign(ticket.href);
    } else if (event.key === 'Escape' && search.value) {
      event.preventDefault();
      search.value = '';
      filterGames();
    } else if (event.key === 'ArrowDown' && matches.length) {
      event.preventDefault();
      document.getElementById(matches[0].id).querySelector('.play').focus();
    } else if (event.key === 'ArrowDown' && onlyTrain) {
      event.preventDefault();
      ticket.focus();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && spinning) { cancelSpin(); return; }
    const slash = event.key === '/' && !event.ctrlKey && !event.altKey && !event.metaKey;
    const palette = event.key.toLowerCase?.() === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey;
    if ((!slash && !palette) || modal.open || event.target === search) return;
    event.preventDefault();
    focusSearch();
  });
  showRecent();
  filterGames();
  $('#ready').hidden = false;
}

// The header slips away while you scroll down and returns when you scroll back up.
let lastY = scrollY;
let holdHeader = 0;
function followScroll() {
  if (!header) return;
  const y = scrollY;
  const dy = y - lastY;
  lastY = y;
  header.classList.toggle('stuck', y > 2);
  if (y <= header.offsetHeight || header.contains(document.activeElement)) { header.classList.remove('away'); return; }
  // A bounce at the bottom of the page is not a change of mind.
  if (performance.now() < holdHeader || y + innerHeight >= document.documentElement.scrollHeight - 2) return;
  if (dy > 4) header.classList.add('away');
  else if (dy < -8) header.classList.remove('away');
}
addEventListener('scroll', followScroll, { passive: true });
header?.addEventListener('focusin', () => header.classList.remove('away'));

// The browser can follow the fragment before the asynchronously loaded cards exist.
let jump;
function alignCard(card) {
  card.scrollIntoView({ behavior: 'instant' });
  // Make room for the card the link asked for.
  if (header && scrollY > header.offsetHeight) {
    header.classList.add('away');
    holdHeader = performance.now() + 500;
    lastY = scrollY;
  }
  jump = { card, hash: location.hash, width: innerWidth, y: scrollY };
}

// Keep a shared link in view on rotation or a fold, until the player scrolls away.
window.addEventListener('scroll', () => {
  if (jump?.width === innerWidth && Math.abs(scrollY - jump.y) > 60) jump = null;
}, { passive: true });
function followResize() {
  if (jump && jump.width !== innerWidth && !jump.card.hidden && jump.hash === location.hash) {
    // A flick can reach the top before the scroll event releases the anchor.
    if (scrollY === 0 && jump.y > 60) jump = null;
    else alignCard(jump.card);
  }
}
window.addEventListener('resize', followResize);
// On a fold the layout viewport can settle before WebKit's resize event.
if ('ResizeObserver' in window) new ResizeObserver(followResize).observe(document.documentElement);

function followLink() {
  jump = null;
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  if (!games.some(game => game.id === id)) return;
  const card = document.getElementById(id);
  if (modal.open) modal.close();
  if (card.hidden) view(false, true);
  alignCard(card);
  card.querySelector('.play').focus({ preventScroll: true });
}

try {
  const response = await fetch('./games.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error('games.json returned ' + response.status);
  games = await response.json();
  setupFeatures();
  setupLibrary();
  status.textContent = '';
  if (document.activeElement === document.body) followLink();
  window.addEventListener('hashchange', followLink);
} catch (error) {
  status.textContent = "Couldn't load the game list (" + error.message + "). Refresh to try again.";
}
