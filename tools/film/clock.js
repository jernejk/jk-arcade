// Injected before a page's own scripts. The page then lives on a clock that only moves when the
// recorder says so: timers, animation frames, CSS animations and Web Audio all step together, so a
// recording is smooth and in sync however busy the computer is.
(() => {
  if (window.__film) return;
  const opt = Object.assign({ epoch: Date.now(), maxAudio: 240, finger: true, seed: 0 }, window.__filmOptions);
  const realRAF = window.requestAnimationFrame.bind(window);
  const realTimeout = window.setTimeout.bind(window);
  const RealDate = Date;
  let T = 0, ids = 1;
  const frames = new Map(), timers = new Map();

  performance.now = () => T;
  window.Date = class Date extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(opt.epoch + T); }
    static now() { return opt.epoch + T; }
  };
  Object.defineProperty(Event.prototype, 'timeStamp', { get: () => T, configurable: true });
  window.requestAnimationFrame = fn => { frames.set(ids, fn); return ids++; };
  window.cancelAnimationFrame = id => { frames.delete(id); };
  const later = every => (fn, ms = 0, ...args) => {
    const wait = Math.max(every ? 1 : 0, +ms || 0);
    timers.set(ids, { at: T + wait, fn, args, every: every ? wait : 0 });
    return ids++;
  };
  window.setTimeout = later(false);
  window.setInterval = later(true);
  window.clearTimeout = window.clearInterval = id => { timers.delete(id); };
  window.requestIdleCallback = fn => window.setTimeout(() => fn({ didTimeout: false, timeRemaining: () => 8 }), 1);
  window.cancelIdleCallback = window.clearTimeout;

  if (opt.seed) {
    let s = opt.seed >>> 0;
    Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  // CSS transitions and animations, and element.animate().
  const born = new WeakMap();
  function animations() {
    for (const a of document.getAnimations()) {
      let b = born.get(a);
      if (!b) {
        if (a.playState === 'paused' || a.playState === 'finished') continue;
        b = { at: T, from: 0 };
        born.set(a, b);
        a.pause();
        a.currentTime = 0;
      }
      if (b.done) continue;
      const end = a.effect ? a.effect.getComputedTiming().endTime : 0;
      const t = (T - b.at) * Math.abs(a.playbackRate || 1);
      if (t >= end) { b.done = true; try { a.finish(); } catch { a.cancel(); } }
      else a.currentTime = t;
    }
  }

  // An offline audio context that renders exactly as far as the page's clock has moved.
  const Offline = window.OfflineAudioContext, sound = [];
  const media = [];
  if (Offline) {
    const { suspend, resume, startRendering } = Offline.prototype;
    class FilmAudio extends Offline {
      constructor(o = {}) {
        const rate = o.sampleRate || 48000;
        super({ numberOfChannels: 2, length: Math.ceil(rate * opt.maxAudio), sampleRate: rate });
        this.zero = T;
        this.ready = suspend.call(this, 0);
        this.whole = startRendering.call(this);
        sound.push(this);
      }
      get state() { return 'running'; }
      get baseLatency() { return 0.005; }
      get outputLatency() { return 0.01; }
      getOutputTimestamp() { return { contextTime: this.currentTime, performanceTime: T }; }
      resume() { return Promise.resolve(); }
      suspend() { return Promise.resolve(); }
      close() { return Promise.resolve(); }
      createMediaElementSource() { return this.createGain(); }
      async roll() {
        await this.ready;
        const to = (T - this.zero) / 1000;
        if (to <= this.currentTime + 0.0027 || to >= opt.maxAudio - 0.1) return;
        this.ready = suspend.call(this, to);
        resume.call(this);
        await this.ready;
      }
      async finish() { if (!this.ended) { this.ended = true; await this.ready; resume.call(this).catch(() => {}); } return this.whole; }
    }
    window.AudioContext = window.webkitAudioContext = FilmAudio;
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (this.tagName === 'AUDIO') { media.push({ src: this.currentSrc || this.src, at: T, volume: this.volume, loop: this.loop }); return Promise.resolve(); }
    return play.call(this);
  };

  // A fingertip, so a viewer can see what was touched.
  let tip, ring, touch = null, wake = 0;
  addEventListener('pointerdown', e => { touch = { x: e.clientX, y: e.clientY, down: T, up: 0 }; }, true);
  addEventListener('pointermove', e => { if (touch && !touch.up) { touch.x = e.clientX; touch.y = e.clientY; } }, true);
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { if (touch) touch.up ||= T; }, true);
  function finger() {
    if (!opt.finger || !document.body) return;
    if (!tip) {
      tip = document.createElement('div');
      tip.setAttribute('popover', 'manual');
      tip.setAttribute('aria-hidden', 'true');
      tip.style.cssText = 'all:initial;position:fixed;inset:auto;margin:0;border:0;padding:0;background:none;overflow:visible;left:0;top:0;width:0;height:0;pointer-events:none;z-index:2147483647;display:block';
      ring = document.createElement('i');
      ring.style.cssText = 'all:initial;position:absolute;display:block;box-sizing:border-box;border-radius:50%;pointer-events:none';
      const dot = document.createElement('i');
      dot.style.cssText = 'all:initial;position:absolute;display:block;box-sizing:border-box;width:44px;height:44px;left:-22px;top:-22px;border-radius:50%;background:rgba(255,255,255,.34);border:2.5px solid rgba(255,255,255,.92);box-shadow:0 2px 10px rgba(0,0,0,.42);pointer-events:none';
      tip.append(ring, dot);
      document.documentElement.append(tip);
    }
    const open = document.querySelectorAll('dialog[open]').length;
    if (tip.showPopover && open !== wake) { try { if (tip.matches(':popover-open')) tip.hidePopover(); if (open) tip.showPopover(); } catch {} wake = open; }
    if (!touch) { tip.style.opacity = '0'; return; }
    const held = T - touch.down, gone = touch.up ? T - touch.up : 0;
    const a = Math.min(1, held / 40) * (touch.up ? Math.max(0, 1 - Math.max(0, gone - 120) / 220) : 1);
    tip.style.opacity = a;
    tip.style.transform = `translate(${touch.x}px,${touch.y}px)`;
    const press = touch.up ? 1 + Math.min(1, gone / 200) * 0.25 : 1.25 - Math.min(1, held / 90) * 0.25;
    ring.nextSibling.style.transform = `scale(${press})`;
    const r = 22 + Math.min(1, held / 380) * 26;
    ring.style.cssText += `;width:${2 * r}px;height:${2 * r}px;left:${-r}px;top:${-r}px;border:2px solid rgba(255,255,255,${0.7 * Math.max(0, 1 - held / 380)})`;
    if (touch.up && a <= 0) touch = null;
  }

  function tick(dt) {
    const until = T + dt;
    for (let guard = 0; guard < 5000; guard++) {
      let next = null, id = 0;
      for (const [key, t] of timers) if (t.at <= until && (!next || t.at < next.at || (t.at === next.at && key < id))) { next = t; id = key; }
      if (!next) break;
      T = Math.max(T, next.at);
      if (next.every) next.at += next.every; else timers.delete(id);
      try { typeof next.fn === 'function' ? next.fn(...next.args) : (0, eval)(next.fn); } catch (e) { console.error(e); }
    }
    T = until;
    animations();
    const due = [...frames.values()];
    frames.clear();
    for (const fn of due) { try { fn(T); } catch (e) { console.error(e); } }
    animations();
    finger();
  }

  let live = true;
  async function idle() {
    // Until filming starts the clock follows real time, so a page can load.
    let last = 0;
    const loop = at => {
      if (!live) return;
      const dt = last ? Math.min(50, Math.max(4, at - last)) : 16;
      last = at;
      tick(dt);
      Promise.all(sound.map(s => s.roll())).then(() => realRAF(loop));
    };
    realRAF(loop);
  }
  idle();

  window.__film = {
    get time() { return T; },
    freeze() { live = false; return new Promise(r => realRAF(() => realTimeout(r, 0))); },
    thaw() { if (!live) { live = true; idle(); } },
    step(dt) {
      return new Promise(done => realRAF(async () => {
        tick(dt);
        await Promise.all(sound.map(s => s.roll()));
        done();
      }));
    },
    hideFinger() { opt.finger = false; if (tip) tip.style.opacity = '0'; },
    media,
    async audio(from, to) {
      const rate = 48000, n = Math.round((to - from) * rate / 1000);
      const mix = [new Float32Array(n), new Float32Array(n)];
      for (const s of sound) {
        const buf = await s.finish();
        const k = buf.sampleRate / rate, shift = (from - s.zero) / 1000 * buf.sampleRate;
        for (let c = 0; c < 2; c++) {
          const data = buf.getChannelData(Math.min(c, buf.numberOfChannels - 1));
          for (let i = 0; i < n; i++) {
            const at = shift + i * k;
            if (at < 0 || at >= data.length - 1) continue;
            const j = at | 0;
            mix[c][i] += data[j] + (data[j + 1] - data[j]) * (at - j);
          }
        }
      }
      const pcm = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) pcm[i * 2 + c] = Math.max(-1, Math.min(1, mix[c][i])) * 32767;
      const bytes = new Uint8Array(pcm.buffer);
      let out = '';
      for (let i = 0; i < bytes.length; i += 32766) out += btoa(String.fromCharCode(...bytes.subarray(i, i + 32766)));
      return out;
    },
  };
})();
