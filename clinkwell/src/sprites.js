/** Procedural pixel coins. Each tier is a 32×32 sprite with its own stamp. */

const LOOK = [
  { face: '#e39a56', rim: '#8a4e28', dark: '#5c3016', lite: '#ffd7a8', ink: '#3d2412' },
  { face: '#d5dee6', rim: '#7d8b98', dark: '#4d5966', lite: '#f7fbff', ink: '#2c3640' },
  { face: '#e6c15a', rim: '#8d6824', dark: '#5c4012', lite: '#ffe7a0', ink: '#3a280c' },
  { face: '#eef3f6', rim: '#9aa6b2', dark: '#667484', lite: '#ffffff', ink: '#3e4a58' },
  { face: '#ffd45a', rim: '#b88614', dark: '#7a5810', lite: '#fff1b0', ink: '#4a3208' },
  { face: '#dff8f0', rim: '#6f9c94', dark: '#3e645c', lite: '#ffffff', ink: '#1c3834' },
  { face: '#3dce8a', rim: '#12784c', dark: '#0c4a30', lite: '#b6ffd8', ink: '#063222' },
  { face: '#ff4d67', rim: '#9a2040', dark: '#5c1024', lite: '#ffc0c8', ink: '#3a0814' },
  { face: '#4aa3ff', rim: '#1d4e9a', dark: '#12326e', lite: '#d4e8ff', ink: '#0c1e44' },
  { face: '#f6ecff', rim: '#b7a0d4', dark: '#6c548c', lite: '#ffffff', ink: '#3a2858' },
];

function stamp(tier, dx, dy) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const dist = Math.hypot(dx, dy);
  if (tier === 0) return ax <= 2 && ay <= 2;
  if (tier === 1) return dist < 4.2;
  if (tier === 2) return ay <= 2.2 && ax <= 7 && ax > 1.5;
  if (tier === 3) return dist < 3.4 || (ay <= 1.2 && ax > 4 && ax < 8) || (ax <= 1.2 && ay > 4 && ay < 8);
  if (tier === 4) {
    if (dy > 1.5 && dy < 5 && ax < 7) return true;
    if (dy <= 1.5 && dy > -6 && ax < 1.6) return true;
    if (dy <= 1.5 && dy > -4 && Math.abs(ax - 5) < 1.5) return true;
    return false;
  }
  if (tier === 5) return dist > 4.2 && dist < 8;
  if (tier === 6) return ax < 6.5 && ay < 5.5 && ax * 0.55 + ay < 6.2;
  if (tier === 7) return ax < 4.5 && ay < 6.5 && ax * 0.4 + ay * 0.3 < 3.4;
  if (tier === 8) {
    if (ax < 1.3 && ay < 7) return true;
    if (ay < 1.3 && ax < 7) return true;
    return Math.abs(ax - ay) < 1.15 && ax < 5;
  }
  const band = Math.floor((Math.atan2(dy, dx) * 3) / Math.PI + 3) % 3;
  return dist > 3 && dist < 8 && (Math.floor(dist) + band) % 2 === 0;
}

function hex(color) {
  const n = parseInt(color.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

export function buildCoins(diameters) {
  return LOOK.map((look, tier) => {
    const size = diameters[tier];
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(size, size);
    const data = img.data;
    const face = hex(look.face);
    const rim = hex(look.rim);
    const dark = hex(look.dark);
    const lite = hex(look.lite);
    const ink = hex(look.ink);
    const center = (size - 1) / 2;
    const scale = 32 / size;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - center;
        const dy = y - center;
        const dist = Math.hypot(dx, dy);
        const rad = size / 2;
        if (dist > rad - 0.2) continue;
        const sx = dx * scale;
        const sy = dy * scale;
        const sd = dist * scale;
        let px = face;
        if (sd > 13.2) px = sx + sy > 8 ? dark : rim;
        else if (sx + sy < -10 && sd > 9) px = lite;
        if (sd <= 13.2 && stamp(tier, sx, sy)) {
          if (tier === 1 || tier === 5) px = [0, 0, 0, 0];
          else if (tier === 9) {
            const band = Math.floor((Math.atan2(dy, dx) * 3) / Math.PI + 6) % 3;
            px = hex(['#ff9ec8', '#7af0d2', '#ffe08a'][band]);
          } else px = ink;
        }
        const i = (y * size + x) * 4;
        data[i] = px[0];
        data[i + 1] = px[1];
        data[i + 2] = px[2];
        data[i + 3] = px[3];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  });
}

export const PAD_COLORS = {
  chevron: ['#f0b429', '#1a1208'],
  kiln: ['#ff5d3a', '#2a100c'],
  vein: ['#3dce97', '#10261c'],
};

export const FONT = {
  0: ['111', '101', '101', '101', '111'],
  1: ['010', '110', '010', '010', '111'],
  2: ['111', '001', '111', '100', '111'],
  3: ['111', '001', '111', '001', '111'],
  4: ['101', '101', '111', '001', '001'],
  5: ['111', '100', '111', '001', '111'],
  6: ['111', '100', '111', '101', '111'],
  7: ['111', '001', '010', '010', '010'],
  8: ['111', '101', '111', '101', '111'],
  9: ['111', '101', '111', '001', '111'],
  '+': ['000', '010', '111', '010', '000'],
  x: ['101', '101', '010', '101', '101'],
  $: ['010', '111', '110', '011', '111'],
  k: ['100', '101', '110', '101', '100'],
  m: ['000', '101', '111', '101', '101'],
  b: ['100', '100', '110', '101', '110'],
  '.': ['000', '000', '000', '000', '010'],
  '◆': ['010', '111', '010', '000', '000'],
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  L: ['100', '100', '100', '100', '111'],
  N: ['110', '101', '101', '101', '101'],
  O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '010'],
  W: ['101', '101', '101', '111', '101'],
};
