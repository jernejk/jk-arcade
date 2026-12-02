/** Eight wells. Coordinates are a 360×500 pit, y growing downward. */

export const FIELD_W = 360;
export const FIELD_H = 500;

let seq = 1;

function seg(ax, ay, bx, by, gaze, props = {}) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  if (nx * (gaze[0] - mx) + ny * (gaze[1] - my) < 0) {
    nx = -nx;
    ny = -ny;
  }
  return {
    ax,
    ay,
    bx,
    by,
    nx,
    ny,
    gazeX: gaze[0],
    gazeY: gaze[1],
    both: !!props.both,
    rest: props.rest ?? (props.pad ? 0.92 : 0.42),
    friction: props.friction ?? (props.slide ? 0.2 : props.pad ? 0.45 : 2.4),
    slide: !!props.slide,
    pad: props.pad ?? null,
    slot: props.slot ?? null,
    blocking: props.blocking !== undefined ? props.blocking : props.slot == null,
    id: seq++,
  };
}

function chain(points, gaze, props) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    out.push(seg(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], gaze, props));
  }
  return out;
}

function bowl(cx, cy, rx, ry, steps) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI - (Math.PI * i) / steps;
    pts.push([
      Math.round((cx + Math.cos(a) * rx) * 10) / 10,
      Math.round((cy + Math.sin(a) * ry) * 10) / 10,
    ]);
  }
  return pts;
}

function lerp(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

const CUP = [180, 260];

function tinCup() {
  const floor = 456;
  return {
    id: 'tin-cup',
    name: 'Tin Cup',
    decor: 'cup',
    inside: CUP,
    launcher: { x: 58, y: 52, vx: 300, vy: 30 },
    fans: [],
    theme: { plate: '#243044', edge: '#41556f', rivet: '#e4d2a8', accent: '#e0973e', wash: '#1a2230' },
    segs: [
      seg(18, 28, 18, floor, CUP),
      seg(342, 28, 342, floor, CUP),
      seg(18, floor, 342, floor, CUP, { pad: 'chevron', slot: 0, blocking: true }),
      seg(36, 248, 118, 318, CUP, { pad: 'chevron', slot: 1, blocking: false }),
      seg(324, 248, 242, 318, CUP, { pad: 'kiln', slot: 2, blocking: false }),
      seg(132, 168, 228, 196, CUP, { pad: 'vein', slot: 3, blocking: false }),
    ],
  };
}

function splitV() {
  const L0 = [30, 48];
  const L1 = [152, 448];
  const R0 = [330, 48];
  const R1 = [208, 448];
  const gaze = [180, 200];
  const a = lerp(L0, L1, 0.34);
  const b = lerp(L0, L1, 0.68);
  const c = lerp(R0, R1, 0.34);
  const d = lerp(R0, R1, 0.68);
  return {
    id: 'split-v',
    name: 'Split V',
    decor: 'vee',
    inside: gaze,
    launcher: { x: 180, y: 40, vx: 20, vy: 80 },
    fans: [],
    theme: { plate: '#2a2838', edge: '#544e68', rivet: '#e4d2a8', accent: '#d97848', wash: '#1c1828' },
    segs: [
      seg(L0[0], L0[1], a[0], a[1], gaze, { slide: true }),
      seg(a[0], a[1], b[0], b[1], gaze, { pad: 'chevron', slot: 1, blocking: true }),
      seg(b[0], b[1], L1[0], L1[1], gaze, { pad: 'kiln', slot: 2, blocking: true }),
      seg(R0[0], R0[1], c[0], c[1], gaze, { slide: true }),
      seg(c[0], c[1], d[0], d[1], gaze, { pad: 'chevron', slot: 3, blocking: true }),
      seg(d[0], d[1], R1[0], R1[1], gaze, { pad: 'vein', slot: 4, blocking: true }),
      seg(152, 448, 208, 448, gaze, { pad: 'chevron', slot: 0, blocking: true }),
    ],
  };
}

function hopperHouse() {
  const gaze = [180, 300];
  const pts = bowl(180, 200, 158, 210, 16);
  const segs = [
    seg(pts[0][0], 26, pts[0][0], pts[0][1], gaze),
    seg(pts[pts.length - 1][0], 26, pts[pts.length - 1][0], pts[pts.length - 1][1], gaze),
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    const props = my > 340 ? { pad: 'chevron', slot: 0, blocking: true } : {};
    segs.push(seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], gaze, props));
  }
  segs.push(seg(48, 168, 112, 214, gaze, { pad: 'chevron', slot: 1, blocking: false }));
  segs.push(seg(312, 168, 248, 214, gaze, { pad: 'kiln', slot: 2, blocking: false }));
  segs.push(seg(140, 150, 220, 172, gaze, { pad: 'vein', slot: 3, blocking: false }));
  return {
    id: 'hopper-house',
    name: 'Hopper House',
    decor: 'house',
    inside: gaze,
    launcher: { x: 180, y: 42, vx: 10, vy: 70 },
    fans: [],
    theme: { plate: '#3a2a28', edge: '#6a463c', rivet: '#f0d7b0', accent: '#e2a23a', wash: '#241816' },
    segs,
  };
}

function verdigris() {
  const rail = [
    [40, 86],
    [118, 108],
    [196, 156],
    [268, 226],
    [312, 308],
    [292, 378],
    [214, 428],
  ];
  const segs = [];
  for (let i = 0; i < rail.length - 1; i++) {
    const mid = [(rail[i][0] + rail[i + 1][0]) / 2, (rail[i][1] + rail[i + 1][1]) / 2 - 36];
    segs.push(seg(rail[i][0], rail[i][1], rail[i + 1][0], rail[i + 1][1], mid, { slide: true }));
  }
  const gaze = [180, 300];
  segs.push(
    seg(16, 36, 16, 470, gaze),
    seg(344, 36, 344, 470, gaze),
    seg(16, 470, 344, 470, gaze, { pad: 'chevron', slot: 0, blocking: true }),
    seg(150, 400, 250, 424, gaze, { pad: 'kiln', slot: 1, blocking: false }),
    seg(230, 360, 300, 392, [260, 420], { pad: 'vein', slot: 2, blocking: false }),
  );
  return {
    id: 'verdigris',
    name: 'Verdigris Rail',
    decor: 'rail',
    inside: gaze,
    launcher: { x: 52, y: 58, vx: 200, vy: 16 },
    fans: [],
    theme: { plate: '#1c3330', edge: '#2f6d5c', rivet: '#d5ecdf', accent: '#3dce97', wash: '#10211e' },
    segs,
  };
}

function fanMill() {
  const gaze = [180, 280];
  const floor = 458;
  return {
    id: 'fan-mill',
    name: 'Fan Mill',
    decor: 'mill',
    inside: gaze,
    launcher: { x: 180, y: 46, vx: 0, vy: 60 },
    fans: [
      { x: 96, y: 360, r: 52, ax: 80, ay: -2300 },
      { x: 264, y: 360, r: 52, ax: -80, ay: -2300 },
    ],
    theme: { plate: '#243044', edge: '#4d6278', rivet: '#e4d2a8', accent: '#8eb4d4', wash: '#161d2a' },
    segs: [
      seg(18, 28, 18, floor, gaze),
      seg(342, 28, 342, floor, gaze),
      seg(18, floor, 342, floor, gaze, { pad: 'chevron', slot: 0, blocking: true }),
      seg(28, 168, 150, 206, [90, 250], { pad: 'chevron', slot: 1, blocking: false }),
      seg(332, 168, 210, 206, [270, 250], { pad: 'kiln', slot: 2, blocking: false }),
      seg(130, 108, 230, 132, [180, 190], { pad: 'vein', slot: 3, blocking: false }),
    ],
  };
}

function gemVault() {
  const gaze = [180, 260];
  return {
    id: 'gem-vault',
    name: 'Gem Vault',
    decor: 'vault',
    inside: gaze,
    launcher: { x: 180, y: 42, vx: 0, vy: 70 },
    fans: [],
    theme: { plate: '#1a2830', edge: '#2a6a58', rivet: '#b7f0d8', accent: '#3dce97', wash: '#101c20' },
    segs: [
      seg(36, 28, 36, 468, gaze),
      seg(324, 28, 324, 468, gaze),
      seg(36, 468, 324, 468, gaze, { pad: 'chevron', slot: 0, blocking: true }),
      seg(36, 156, 168, 174, [100, 110], { pad: 'vein', slot: 1, blocking: false }),
      seg(190, 246, 324, 264, [260, 200], { pad: 'vein', slot: 2, blocking: false }),
      seg(36, 332, 176, 350, [100, 290], { pad: 'kiln', slot: 3, blocking: false }),
      seg(200, 392, 324, 408, [260, 350], { pad: 'vein', slot: 4, blocking: false }),
    ],
  };
}

function switchback() {
  const walls = [180, 250];
  const r1a = [36, 124];
  const r1b = [292, 188];
  const r2a = [320, 236];
  const r2b = [64, 308];
  const r3a = [36, 348];
  const r3b = [286, 418];
  return {
    id: 'switchback',
    name: 'Switchback',
    decor: 'switch',
    inside: walls,
    launcher: { x: 52, y: 70, vx: 160, vy: 8 },
    fans: [],
    theme: { plate: '#2c2a24', edge: '#6a5a3a', rivet: '#f0e0b8', accent: '#e2b04a', wash: '#1a1814' },
    segs: [
      seg(16, 28, 16, 474, walls),
      seg(344, 28, 344, 474, walls),
      seg(r1a[0], r1a[1], r1b[0], r1b[1], [160, 80], { slide: true }),
      seg(r2a[0], r2a[1], r2b[0], r2b[1], [180, 190], { slide: true }),
      seg(r3a[0], r3a[1], r3b[0], r3b[1], [160, 300], { slide: true }),
      seg(16, 474, 344, 474, [180, 420], { pad: 'chevron', slot: 0, blocking: true }),
      seg(210, 156, 280, 176, [240, 220], { pad: 'chevron', slot: 1, blocking: false }),
      seg(70, 268, 150, 292, [110, 330], { pad: 'kiln', slot: 2, blocking: false }),
      seg(180, 386, 270, 408, [220, 450], { pad: 'vein', slot: 3, blocking: false }),
    ],
  };
}

function crownWell() {
  const gaze = [180, 260];
  return {
    id: 'crown-well',
    name: 'Crown Well',
    decor: 'crown',
    inside: gaze,
    launcher: { x: 180, y: 40, vx: 0, vy: 50 },
    fans: [{ x: 180, y: 430, r: 70, ax: 0, ay: -2100 }],
    theme: { plate: '#2a2418', edge: '#7a6232', rivet: '#ffe7a8', accent: '#f0b429', wash: '#1a140c' },
    segs: [
      seg(28, 26, 28, 472, gaze),
      seg(332, 26, 332, 472, gaze),
      seg(28, 472, 332, 472, gaze, { pad: 'chevron', slot: 0, blocking: true }),
      seg(28, 150, 156, 168, [90, 110], { pad: 'kiln', slot: 1, blocking: false }),
      seg(204, 214, 332, 232, [270, 170], { pad: 'vein', slot: 2, blocking: false }),
      seg(28, 286, 164, 304, [90, 246], { pad: 'chevron', slot: 3, blocking: false }),
      seg(196, 352, 332, 370, [270, 312], { pad: 'kiln', slot: 4, blocking: false }),
      seg(120, 96, 240, 112, [180, 150], { pad: 'vein', slot: 5, blocking: false }),
    ],
  };
}

export const LEVELS = [
  tinCup(),
  splitV(),
  hopperHouse(),
  verdigris(),
  fanMill(),
  gemVault(),
  switchback(),
  crownWell(),
];

const ROMAN = ['', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function layoutFor(index) {
  const base = LEVELS[index % LEVELS.length];
  const loop = Math.floor(index / LEVELS.length);
  if (!loop) return base;
  return { ...base, name: levelTitle(index), loop };
}

export function levelTitle(index) {
  const base = LEVELS[index % LEVELS.length].name;
  const loop = Math.floor(index / LEVELS.length);
  if (!loop) return base;
  return base + ' ' + (ROMAN[loop + 1] || String(loop + 1));
}

export function slotCount(level) {
  let n = 0;
  for (const s of level.segs) if (s.slot != null && s.slot + 1 > n) n = s.slot + 1;
  return n;
}

function extend(s, eps) {
  const dx = s.bx - s.ax;
  const dy = s.by - s.ay;
  const len = Math.hypot(dx, dy) || 1;
  const ux = (dx / len) * eps;
  const uy = (dy / len) * eps;
  return { ...s, ax: s.ax - ux, ay: s.ay - uy, bx: s.bx + ux, by: s.by + uy };
}

/** Segments that actually collide, given how many pads the player owns. */
export function compileLevel(level, owned) {
  const segs = [];
  for (const s of level.segs) {
    let use = s;
    if (s.slot != null && s.slot >= owned) {
      if (!s.blocking) continue;
      use = { ...s, pad: null };
    }
    segs.push(s.pad ? use : extend(use, 1));
  }
  return segs;
}
