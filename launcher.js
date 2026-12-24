const $ = selector => document.querySelector(selector);
const status = $('#status');
const theme = $('#theme');
const root = document.documentElement;
const favoriteKey = 'jk-arcade-favorites';
const favorites = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(favoriteKey));
  if (Array.isArray(saved)) saved.forEach(id => favorites.add(id));
} catch { /* Keep working in memory. */ }

function updateTheme() {
  const light = root.dataset.theme === 'light';
  theme.setAttribute('aria-label', 'Switch to ' + (light ? 'dark' : 'light') + ' theme');
  theme.querySelector('use').setAttribute('href', light ? '#i-moon' : '#i-sun');
  $('meta[name="theme-color"]').content = light ? '#f4f3fb' : '#10111c';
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
const onSurge = location.hostname === 'jk-arcade.surge.sh';
let games = [];
let featured = [];
let slide = 0;
let savedOnly = false;
let genre = 'All';
let matches = [];

function destination(game) {
  // Keep hosted games on their original origins so they can still read old saves.
  return onSurge && game.surgeUrl ? game.surgeUrl : game.url;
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
  $('#classic-saves').hidden = !game.classicUrl;
  if (game.classicUrl) {
    $('#classic-saves').href = game.classicUrl;
    $('.where').textContent = 'Played Classic on Surge before? Your earlier saves are on the original site.';
  }
  // The first edition of a remade game lives in its v1 folder, next to the new one, saves included.
  const first = $('#version-1');
  if (first) first.hidden = !game.v1;
  if (first && game.v1) first.href = new URL('v1/', url).href;
  saveButton($('#info .save'), game);
  modal.showModal();
  $('.guide').scrollTop = 0;
}
$('#close').onclick = () => modal.close();
modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const b = modal.getBoundingClientRect();
  if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) modal.close();
});
modal.addEventListener('close', () => {
  stopTrailer();
  if (document.activeElement === document.body && savedOnly) focusResult();
});

function machine(game, index) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.id = game.id;
  const play = card.querySelector('.play');
  play.href = destination(game);
  play.setAttribute('aria-label', 'Play ' + game.title);
  const image = card.querySelector('img');
  image.loading = index < 4 ? 'eager' : 'lazy';
  image.addEventListener('error', () => { image.src = game.shot; }, { once: true });
  image.src = 'art/covers/' + game.id + '.webp';
  card.querySelector('.marquee').textContent = game.title;
  card.querySelector('.genre').textContent = game.genre + (game.edition ? ' · ' + game.edition : game.v1 ? ' · New version' : '');
  saveButton(card.querySelector('.save'), game);
  const about = card.querySelector('.about');
  about.setAttribute('aria-label', 'About ' + game.title);
  about.title = game.video ? 'Trailer and game info' : 'Game info';
  if (game.video && $('#i-film')) about.querySelector('use').setAttribute('href', '#i-film');
  about.onclick = () => showInfo(game);
  return card;
}

function showFeature(index) {
  slide = (index + featured.length) % featured.length;
  const game = featured[slide];
  $('.feature-art').style.backgroundImage = 'url("art/' + game.id + '.webp")';
  feature.classList.toggle('long', game.title.length > 9);
  $('#featured-title').textContent = game.title;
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
}

function setupFeatures() {
  featured = games.filter(game => game.feature);
  $('.paging').hidden = featured.length < 2;
  featured.forEach((game, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Feature ' + game.title);
    dot.onclick = () => showFeature(i);
    $('#dots').append(dot);
  });
  $('#prev').onclick = () => showFeature(slide - 1);
  $('#next').onclick = () => showFeature(slide + 1);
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
    if (Math.abs(dx) > Math.max(50, Math.abs(dy))) showFeature(slide - Math.sign(dx));
  });
  if (featured.length) showFeature(0);
}

function filterGames() {
  const query = search.value.trim().toLowerCase();
  feature.hidden = !featured.length || savedOnly || !!query;
  $('#view-name').textContent = query ? 'Results' : savedOnly ? 'Favorites' : 'All games';
  $('#library').setAttribute('aria-pressed', !savedOnly);
  $('#favorites').setAttribute('aria-pressed', savedOnly);
  document.querySelectorAll('.filters button').forEach(button => {
    button.setAttribute('aria-pressed', button.textContent === genre);
  });
  matches = games.filter(game => {
    const show = (!savedOnly || favorites.has(game.id)) && (genre === 'All' || game.genre === genre)
      && (!query || [game.title, game.genre, game.edition, game.feature].join(' ').toLowerCase().includes(query));
    document.getElementById(game.id).hidden = !show;
    return show;
  });
  const n = matches.length;
  $('#count').textContent = n;
  $('#results').textContent = n + (n === 1 ? ' game' : ' games') + (savedOnly ? ' in favorites' : '');
  $('#random').disabled = !n;
  $('.empty').hidden = !!n;
  if (!n) {
    const noFavorites = savedOnly && !games.some(game => favorites.has(game.id));
    $('.empty h3').textContent = noFavorites ? 'No favorites yet' : 'No games found';
    $('.empty p').textContent = noFavorites ? 'Tap the heart on a game to keep it here.' : 'Try a different title or genre.';
  }
}

function view(onlyFavorites, keepHash = false) {
  savedOnly = onlyFavorites;
  genre = 'All';
  search.value = '';
  $('.filters').scrollLeft = 0;
  if (location.hash && !keepHash) history.replaceState(null, '', location.pathname + location.search);
  filterGames();
}
function setupLibrary() {
  games.forEach((game, index) => $('#ready-list').append(machine(game, index)));
  for (const name of ['All', ...new Set(games.map(game => game.genre))]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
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
    if (matches.length) location.assign(destination(matches[Math.floor(Math.random() * matches.length)]));
  };
  search.addEventListener('input', filterGames);
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || modal.open || event.target === search || event.ctrlKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    search.focus();
  });
  filterGames();
  $('#ready').hidden = false;
}

// The browser can follow the fragment before the asynchronously loaded cards exist.
let jump;
function alignCard(card) {
  card.scrollIntoView({ behavior: 'instant' });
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
