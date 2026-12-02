/** Pixel pit renderer. Draws in a 360×500 world, scaled by whole pixels. */

import { FIELD_H, FIELD_W } from './levels.js';
import { MELD_TIME } from './session.js';
import { radiusFor } from './physics.js';
import { buildCoins, FONT, PAD_COLORS } from './sprites.js';

function rivet(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 3, 3);
  ctx.fillStyle = '#0c1016';
  ctx.fillRect(x + 1, y + 1, 1, 1);
}

function decor(ctx, level) {
  const theme = level.theme;
  if (level.decor === 'house') {
    ctx.fillStyle = '#6e3a30';
    for (let i = 0; i < 78; i++) {
      const half = 18 + Math.round((i / 78) * 150);
      ctx.fillRect(180 - half, 18 + i, half * 2, 1);
    }
    ctx.fillStyle = '#3a221c';
    ctx.fillRect(198, 6, 18, 26);
    ctx.fillStyle = theme.rivet;
    ctx.fillRect(202, 4, 10, 4);
    ctx.fillStyle = '#1a1210';
    ctx.fillRect(168, 108, 24, 34);
  } else   if (level.decor === 'vee') {
    ctx.fillStyle = theme.accent;
    ctx.fillRect(176, 70, 8, 8);
    ctx.fillRect(168, 86, 24, 6);
  } else if (level.decor === 'rail') {
    ctx.fillStyle = '#16352c';
    ctx.fillRect(24, 300, 312, 160);
    ctx.fillStyle = '#2a6a52';
    for (let i = 0; i < 8; i++) ctx.fillRect(40 + i * 36, 318, 8, 8);
  } else if (level.decor === 'vault') {
    ctx.fillStyle = '#14382e';
    for (let i = 0; i < 18; i++) {
      ctx.fillRect(48 + ((i * 47) % 250), 80 + ((i * 83) % 300), 4, 4);
    }
  } else if (level.decor === 'crown') {
    ctx.fillStyle = theme.accent;
    const crowns = [
      [150, 28],
      [166, 14],
      [182, 28],
      [198, 14],
      [214, 28],
    ];
    ctx.fillRect(146, 36, 72, 8);
    for (const [x, y] of crowns) ctx.fillRect(x, y, 10, 22);
    ctx.fillStyle = '#fff1c2';
    ctx.fillRect(168, 16, 4, 4);
    ctx.fillRect(200, 16, 4, 4);
  } else if (level.decor === 'switch') {
    ctx.fillStyle = '#3a3424';
    ctx.fillRect(30, 110, 300, 6);
    ctx.fillRect(30, 230, 300, 6);
    ctx.fillRect(30, 340, 300, 6);
  } else if (level.decor === 'mill') {
    ctx.strokeStyle = '#31445c';
    ctx.lineWidth = 4;
    for (const fan of level.fans) {
      ctx.beginPath();
      ctx.arc(fan.x, fan.y, fan.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function buildBackdrop(level) {
  const canvas = document.createElement('canvas');
  canvas.width = FIELD_W;
  canvas.height = FIELD_H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const theme = level.theme;
  ctx.fillStyle = theme.wash;
  ctx.fillRect(0, 0, FIELD_W, FIELD_H);
  const pattern = {
    cup: [40, 48],
    vee: [26, 36],
    house: [34, 56],
    rail: [48, 32],
    mill: [30, 44],
    vault: [22, 28],
    switch: [46, 64],
    crown: [36, 40],
  }[level.decor] || [40, 48];
  const band = pattern[0];
  const pitch = pattern[1];
  for (let y = 0; y < FIELD_H; y += band) {
    ctx.fillStyle = Math.floor(y / band) % 2 ? theme.plate : theme.wash;
    ctx.fillRect(0, y, FIELD_W, band - 2);
    ctx.fillStyle = theme.edge;
    ctx.fillRect(0, y, FIELD_W, 2);
    ctx.fillStyle = '#0c1016';
    ctx.fillRect(0, y + band - 3, FIELD_W, 2);
    const shift = level.decor === 'vee' || level.decor === 'switch' ? pitch / 2 : 0;
    for (let x = 8 + (Math.floor(y / band) % 2 ? shift : 0); x < FIELD_W; x += pitch) {
      rivet(ctx, x, y + 6, theme.rivet);
    }
  }
  ctx.fillStyle = 'rgba(6, 8, 12, 0.38)';
  ctx.fillRect(26, 34, FIELD_W - 52, FIELD_H - 70);
  decor(ctx, level);
  return canvas;
}

function role(seg, owned) {
  if (seg.pad == null) return seg.slide ? 'slide' : 'wall';
  if (seg.slot < owned) return 'pad';
  if (seg.slot === owned) return 'ghost';
  if (seg.blocking) return seg.slide ? 'slide' : 'wall';
  return 'hide';
}

function solidSeg(ctx, seg, colorA, colorB, thick, ghost) {
  const dx = seg.bx - seg.ax;
  const dy = seg.by - seg.ay;
  const len = Math.hypot(dx, dy) || 1;
  const vertical = Math.abs(dx) < 1.5;
  const horizontal = Math.abs(dy) < 1.5;
  if (vertical || horizontal) {
    const x = vertical ? Math.round(seg.ax - thick / 2) : Math.round(Math.min(seg.ax, seg.bx));
    const y = horizontal ? Math.round(seg.ay - thick / 2) : Math.round(Math.min(seg.ay, seg.by));
    const w = vertical ? thick : Math.round(Math.abs(dx));
    const h = horizontal ? thick : Math.round(Math.abs(dy));
    ctx.fillStyle = colorA;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = colorB;
    if (horizontal) {
      for (let i = 0; i < w; i += 8) ctx.fillRect(x + i, y, 4, h);
    } else {
      ctx.fillRect(x, y, 2, h);
    }
    return;
  }
  const steps = Math.round(len);
  for (let i = 0; i <= steps; i++) {
    if (ghost && i % 8 < 3) continue;
    const t = i / steps;
    const x = Math.round(seg.ax + dx * t);
    const y = Math.round(seg.ay + dy * t);
    ctx.fillStyle = Math.floor(i / 5) % 2 ? colorA : colorB;
    ctx.fillRect(x - (thick >> 1), y - (thick >> 1), thick, thick);
  }
}

function drawLauncher(ctx, launcher, time) {
  const x = Math.max(6, Math.min(FIELD_W - 62, Math.round(launcher.x) - 18));
  const y = Math.max(6, Math.round(launcher.y) - 20);
  ctx.fillStyle = '#121722';
  ctx.fillRect(x + 28, y + 10, 26, 10);
  ctx.fillStyle = '#3a4458';
  ctx.fillRect(x + 28, y + 10, 26, 3);
  ctx.fillStyle = '#2c3548';
  ctx.fillRect(x, y, 40, 28);
  ctx.fillStyle = '#7d8eae';
  ctx.fillRect(x, y, 40, 4);
  ctx.fillStyle = '#10141c';
  ctx.fillRect(x, y + 24, 40, 4);
  ctx.fillStyle = '#e4d2a8';
  ctx.fillRect(x + 3, y + 6, 3, 3);
  ctx.fillRect(x + 34, y + 6, 3, 3);
  const spin = Math.floor(time * 8) % 4;
  ctx.fillStyle = '#e0973e';
  ctx.fillRect(x + 12, y + 8, 16, 14);
  ctx.fillStyle = '#1a1208';
  ctx.fillRect(x + 15 + (spin % 2) * 6, y + 11 + (spin >> 1) * 4, 4, 4);
}

function stampRay(ctx, x, y, angle, length, color) {
  const steps = Math.max(2, Math.round(length / 4));
  ctx.fillStyle = color;
  for (let i = 1; i <= steps; i++) {
    const px = Math.round(x + Math.cos(angle) * i * 4);
    const py = Math.round(y + Math.sin(angle) * i * 4);
    ctx.fillRect(px - 2, py - 2, 4, 4);
  }
}

function drawFan(ctx, fan, time) {
  const x = Math.round(fan.x);
  const y = Math.round(fan.y);
  const r = Math.round(fan.r);
  ctx.fillStyle = '#8eb4d4';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = i % 2 ? '#d5e4f4' : '#243244';
    ctx.fillRect(x + Math.round(Math.cos(a) * r) - 2, y + Math.round(Math.sin(a) * r) - 2, 4, 4);
  }
  const step = Math.floor(time * 10) % 8;
  const base = (step * Math.PI) / 4;
  stampRay(ctx, x, y, base, r - 6, '#f4fbff');
  stampRay(ctx, x, y, base + Math.PI, r - 6, '#f4fbff');
  stampRay(ctx, x, y, base + Math.PI / 2, r - 8, '#8eb4d4');
  stampRay(ctx, x, y, base + (Math.PI * 3) / 2, r - 8, '#8eb4d4');
  ctx.fillStyle = '#e0973e';
  ctx.fillRect(x - 4, y - 4, 8, 8);
  ctx.fillStyle = '#1a1208';
  ctx.fillRect(x - 2, y - 2, 4, 4);
}

function drawWheel(ctx, wheel, time) {
  const x = Math.round(wheel.x);
  const y = Math.round(wheel.y);
  const r = Math.round(wheel.r);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    ctx.fillStyle = i % 2 ? '#e4d2a8' : '#6a5430';
    ctx.fillRect(x + Math.round(Math.cos(a) * r) - 2, y + Math.round(Math.sin(a) * r) - 2, 5, 5);
  }
  const step = Math.floor(time * 6) % 8;
  const base = (step * Math.PI) / 4;
  stampRay(ctx, x, y, base, r - 4, '#fff1c2');
  stampRay(ctx, x, y, base + Math.PI / 2, r - 4, '#c9a56a');
  stampRay(ctx, x, y, base + Math.PI, r - 4, '#fff1c2');
  stampRay(ctx, x, y, base + (Math.PI * 3) / 2, r - 4, '#c9a56a');
  ctx.fillStyle = '#f0b429';
  ctx.fillRect(x - 4, y - 4, 8, 8);
}

/** Stamps a ring of `size`-pixel squares. Used for tap rings, telegraph glows and the drip arc. */
function stampRing(ctx, cx, cy, radius, color, size, from = 0, to = Math.PI * 2) {
  const steps = Math.max(8, Math.ceil((Math.abs(to - from) * radius) / (size * 1.5)));
  ctx.fillStyle = color;
  const half = size / 2;
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    ctx.fillRect(Math.round(cx + Math.cos(a) * radius - half), Math.round(cy + Math.sin(a) * radius - half), size, size);
  }
}

/** One-pixel line drawn as squares, so the tether stays crisp at any scale. */
function stampLine(ctx, x0, y0, x1, y1, color) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.round(len / 2));
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i += 1) {
    if (i % 3 === 2) continue;
    const t = i / steps;
    ctx.fillRect(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), 1, 1);
  }
}

const outlines = new Map();

/** Cached 1px outline sprite for a coin radius. */
function outlineSprite(r, color) {
  const key = r + color;
  let sprite = outlines.get(key);
  if (sprite) return sprite;
  sprite = document.createElement('canvas');
  const size = r * 2 + 4;
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext('2d');
  stampRing(ctx, size / 2, size / 2, r + 0.5, color, 1);
  outlines.set(key, sprite);
  return sprite;
}

function drawText(ctx, text, x, y, color, scale) {
  const glyphs = [...text].map((ch) => FONT[ch] || FONT[' ']).filter(Boolean);
  const width = glyphs.reduce((sum, glyph) => sum + glyph[0].length * scale + scale, 0);
  let pen = Math.round(x - width / 2);
  const top = Math.round(y);
  ctx.fillStyle = color;
  for (const glyph of glyphs) {
    for (let row = 0; row < glyph.length; row++) {
      for (let col = 0; col < glyph[row].length; col++) {
        if (glyph[row][col] === '1') ctx.fillRect(pen + col * scale, top + row * scale, scale, scale);
      }
    }
    pen += glyph[0].length * scale + scale;
  }
}

export class PitView {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.coins = [];
    this.level = null;
    this.owned = 1;
    this.floats = [];
    this.bits = [];
    this.flash = new Map();
    this.time = 0;
    this.shake = 0;
    this.reduced = false;
    this.chain = 1;
    this.queue = 0;
    this.back = null;
    this.backId = '';
    this.atlas = null;
    this.scale = 1;
    // Classic extras. The page fills these in from the session each tick.
    this.classic = false;
    this.ripeAge = 10;
    this.telegraph = null;
    this.lid = false;
    this.drip = 0;
    this.rings = [];
    this.ghosts = [];
    this.maxFloats = 18;
  }

  /** A 48px ring where the player tapped the pit. */
  ring(x, y, radius) {
    this.rings.push({ x, y, r: radius, life: 0.3 });
    if (this.rings.length > 8) this.rings.shift();
  }

  /** A coin fading up out of a jam before it drops again from the launcher. */
  ghost(x, y, tier) {
    if (this.ghosts.length > 12) this.ghosts.shift();
    this.ghosts.push({ x, y, tier, life: 0.2 });
  }

  resize() {
    const stage = this.canvas.parentElement;
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const fit = Math.min(rect.width / FIELD_W, rect.height / FIELD_H);
    // Whole device pixels only. The stage centers the canvas, which letterboxes the rest.
    const scale = Math.max(1, Math.floor(fit * dpr));
    this.scale = scale;
    this.canvas.width = FIELD_W * scale;
    this.canvas.height = FIELD_H * scale;
    this.canvas.style.width = (FIELD_W * scale) / dpr + 'px';
    this.canvas.style.height = (FIELD_H * scale) / dpr + 'px';
  }

  setLevel(level, owned) {
    this.level = level;
    this.owned = owned;
    const key = level.id + ':' + (level.loop || 0);
    if (key !== this.backId) {
      this.backId = key;
      this.back = buildBackdrop(level);
    }
    if (!this.atlas) this.atlas = buildCoins(Array.from({ length: 10 }, (_, tier) => radiusFor(tier) * 2));
  }

  float(x, y, text, color) {
    for (const item of this.floats) {
      if (item.life > 0.4 && Math.hypot(item.x - x, item.y - y) < 36) return;
    }
    while (this.floats.length >= this.maxFloats) this.floats.shift();
    this.floats.push({ x, y, text, color, life: 0.85 });
  }

  burst(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.bits.push({
        x,
        y,
        vx: Math.cos(a) * 70,
        vy: Math.sin(a) * 70 - 30,
        life: 0.35,
        color,
      });
    }
  }

  bump(amount) {
    if (this.reduced) return;
    this.shake = Math.max(this.shake, amount);
  }

  draw(dt) {
    const ctx = this.ctx;
    if (!this.level || !this.back) return;
    this.time += dt;
    const scale = this.scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    let ox = 0;
    let oy = 0;
    if (!this.reduced && this.shake > 0.2) {
      ox = Math.round(Math.sin(this.time * 40) * Math.min(3, this.shake));
      oy = Math.round(Math.cos(this.time * 33) * Math.min(2, this.shake * 0.6));
      this.shake *= Math.max(0, 1 - dt * 6);
    } else this.shake = 0;
    ctx.translate(ox, oy);
    ctx.drawImage(this.back, 0, 0);
    const owned = this.owned;
    for (const seg of this.level.segs) {
      const kind = role(seg, owned);
      if (kind === 'slide') solidSeg(ctx, seg, '#14382c', '#8ee0b8', 8, false);
      else if (kind === 'wall') solidSeg(ctx, seg, '#46536c', '#1a2030', 8, false);
    }
    for (const seg of this.level.segs) {
      const kind = role(seg, owned);
      if (kind !== 'pad' && kind !== 'ghost') continue;
      const colors = PAD_COLORS[seg.pad] || PAD_COLORS.chevron;
      const hot = this.flash.get(seg.slot) || 0;
      ctx.save();
      if (kind === 'ghost') ctx.globalAlpha = 0.45;
      const a = hot > 0 ? '#fff4c2' : colors[0];
      const b = hot > 0 ? colors[0] : colors[1];
      solidSeg(ctx, seg, a, b, kind === 'ghost' ? 6 : 10, kind === 'ghost');
      ctx.restore();
    }
    for (const [slot, hot] of this.flash) {
      if (hot <= dt) this.flash.delete(slot);
      else this.flash.set(slot, hot - dt);
    }
    for (const fan of this.level.fans || []) drawFan(ctx, fan, this.time);
    for (const wheel of this.level.wheels || []) drawWheel(ctx, wheel, this.time);
    drawLauncher(ctx, this.level.launcher, this.time);
    if (this.classic) this.drawHopperState(ctx);
    if (this.queue > 0) {
      const lx = Math.max(18, Math.min(FIELD_W - 36, Math.round(this.level.launcher.x)));
      const ly = Math.max(18, Math.round(this.level.launcher.y));
      drawText(ctx, 'x' + this.queue, lx + 28, ly - 14, '#fff1c2', 2);
      const stack = Math.min(4, this.queue);
      for (let i = 0; i < stack; i++) {
        ctx.fillStyle = i % 2 ? '#e39a56' : '#c47a3a';
        ctx.fillRect(lx - 16, ly - 6 - i * 3, 8, 3);
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    for (const coin of this.coins) {
      ctx.fillRect(Math.round(coin.x - coin.r * 0.55), Math.round(coin.y + coin.r * 0.62), Math.round(coin.r * 1.1), 3);
    }
    for (const coin of this.coins) {
      if (coin.melding) continue;
      const sprite = this.atlas[coin.tier] || this.atlas[0];
      const d = coin.r * 2;
      ctx.save();
      ctx.translate(Math.round(coin.x), Math.round(coin.y));
      const squash = this.reduced ? 0 : coin.squash || 0;
      if (squash) ctx.scale(1 + squash * 0.2, 1 - squash * 0.26);
      ctx.drawImage(sprite, Math.round(-d / 2), Math.round(-d / 2), d, d);
      ctx.restore();
      if (this.classic && (coin.age ?? 0) >= this.ripeAge) {
        const ring = outlineSprite(coin.r, 'rgba(255, 244, 214, 0.55)');
        ctx.drawImage(ring, Math.round(coin.x - ring.width / 2), Math.round(coin.y - ring.height / 2));
      }
    }
    if (this.classic) this.drawClassicMarks(ctx, dt);
    if (this.meld && this.atlas) {
      const meld = this.meld;
      const u = Math.min(1, meld.t / (meld.dur || MELD_TIME));
      const hold = u < 0.28 ? 0 : (u - 0.28) / 0.72;
      const ease = hold * hold * (3 - 2 * hold);
      const sprite = this.atlas[Math.max(0, meld.tier - 1)] || this.atlas[0];
      const d = (sprite.width);
      for (const [sx, sy] of [
        [meld.x0, meld.y0],
        [meld.x1, meld.y1],
      ]) {
        const x = Math.round(sx + (meld.mx - sx) * ease);
        const y = Math.round(sy + (meld.my - sy) * ease);
        ctx.drawImage(sprite, x - d / 2, y - d / 2, d, d);
      }
    }
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const bit = this.bits[i];
      bit.life -= dt;
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.vy += 400 * dt;
      if (bit.life <= 0) {
        this.bits.splice(i, 1);
        continue;
      }
      ctx.fillStyle = bit.color;
      ctx.fillRect(Math.round(bit.x), Math.round(bit.y), 3, 3);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const item = this.floats[i];
      item.life -= dt;
      item.y -= 28 * dt;
      if (item.life <= 0) {
        this.floats.splice(i, 1);
        continue;
      }
      drawText(ctx, item.text, item.x, item.y, item.color, 2);
    }
    if (this.chainText && !this.classic) {
      drawText(ctx, this.chainText, FIELD_W - 46, 18, '#fff1c2', 2);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /** Lid over the launcher when the board is full, and the drip countdown arc while it is open. */
  drawHopperState(ctx) {
    const L = this.level.launcher;
    const x = Math.max(6, Math.min(FIELD_W - 62, Math.round(L.x) - 18));
    const y = Math.max(6, Math.round(L.y) - 20);
    if (this.lid) {
      ctx.fillStyle = '#7a1e18';
      ctx.fillRect(x - 3, y - 5, 46, 7);
      ctx.fillStyle = '#e0503c';
      ctx.fillRect(x - 3, y - 5, 46, 2);
      ctx.fillStyle = '#ffd7c8';
      ctx.fillRect(x, y - 3, 2, 2);
      ctx.fillRect(x + 38, y - 3, 2, 2);
      return;
    }
    const frac = Math.max(0, Math.min(1, this.drip || 0));
    if (frac > 0) {
      const start = -Math.PI / 2;
      stampRing(ctx, x + 20, y + 14, 23, '#3a4458', 2);
      stampRing(ctx, x + 20, y + 14, 23, '#fff1c2', 2, start, start + frac * Math.PI * 2);
    }
  }

  /** Telegraph glow and tether, lift ghosts, and tap rings. */
  drawClassicMarks(ctx, dt) {
    const tele = this.telegraph;
    if (tele) {
      let a = null;
      let b = null;
      for (const coin of this.coins) {
        if (coin.id === tele.a) a = coin;
        else if (coin.id === tele.b) b = coin;
      }
      if (a && b) {
        const pulse = Math.floor(this.time * 12) % 2 ? '#fff4c2' : '#f0b429';
        stampLine(ctx, a.x, a.y, b.x, b.y, '#fff4c2');
        stampRing(ctx, a.x, a.y, a.r + 3, pulse, 2);
        stampRing(ctx, b.x, b.y, b.r + 3, pulse, 2);
      }
    }
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const ghost = this.ghosts[i];
      ghost.life -= dt;
      if (ghost.life <= 0) {
        this.ghosts.splice(i, 1);
        continue;
      }
      const sprite = this.atlas[ghost.tier] || this.atlas[0];
      const rise = (0.2 - ghost.life) * 120;
      ctx.save();
      ctx.globalAlpha = Math.max(0, ghost.life / 0.2);
      ctx.drawImage(sprite, Math.round(ghost.x - sprite.width / 2), Math.round(ghost.y - rise - sprite.height / 2));
      ctx.restore();
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i];
      ring.life -= dt;
      if (ring.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const grow = this.reduced ? 1 : 0.7 + (0.3 - ring.life);
      ctx.save();
      ctx.globalAlpha = Math.max(0, ring.life / 0.3);
      stampRing(ctx, ring.x, ring.y, ring.r * grow, '#fff1c2', 2);
      ctx.restore();
    }
  }
}
