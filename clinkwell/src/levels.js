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

const CUP = [180, 260];

function tinCup() {
  const floor = 456;
  return {
    id: 'tin-cup',
    name: 'Tin Cup',
    decor: 'cup',
    inside: CUP,
    launcher: { x: 120, y: 70, vx: 40, vy: 30 },
    fans: [],
    theme: { plate: '#243044', edge: '#41556f', rivet: '#e4d2a8', accent: '#e0973e', wash: '#1a2230' },
    segs: [
      seg(18, 28, 18, floor, CUP),
      seg(342, 28, 342, floor, CUP),
      seg(18, floor, 342, floor, CUP, { pad: 'chevron', slot: 0, blocking: true }),
      seg(50, 250, 170, 292, [110, 210], { pad: 'chevron', slot: 1, blocking: false }),
      seg(324, 248, 242, 318, CUP, { pad: 'kiln', slot: 2, blocking: false }),
      seg(120, 108, 250, 128, [180, 70], { pad: 'vein', slot: 3, blocking: false }),
    ],
  };
}

function splitV() {
  const L0 = [30, 48];
  const L1 = [152, 448];
  const R0 = [330, 48];
  const R1 = [208, 448];
  const gaze = [180, 200];
  return {
    id: 'split-v',
    name: 'Split V',
    decor: 'vee',
    inside: gaze,
    launcher: { x: 180, y: 40, vx: 20, vy: 80 },
    fans: [],
    theme: { plate: '#2a2838', edge: '#544e68', rivet: '#e4d2a8', accent: '#d97848', wash: '#1c1828' },
    segs: [
      seg(30, 48, 106.9, 300, gaze, { slide: true }),
      seg(106.9, 300, 131.3, 380, gaze, { pad: 'kiln', slot: 2, blocking: true }),
      seg(131.3, 380, 152, 448, gaze, { pad: 'chevron', slot: 1, blocking: true }),
      seg(330, 48, 253.1, 300, gaze, { slide: true }),
      seg(253.1, 300, 234.8, 360, gaze, { slide: true }),
      seg(234.8, 360, 208, 448, gaze, { pad: 'vein', slot: 3, blocking: true }),
      seg(152, 448, 208, 448, gaze, { pad: 'chevron', slot: 0, blocking: true }),
    ],
  };
}

/**
 * Classic only. Fifty coins that never leave pile up in the narrow V and stop paying, so the
 * Classic V keeps the same pads in the same order but opens onto a floor three times as wide.
 */
function splitVClassic() {
  const base = splitV();
  const gaze = [180, 200];
  return {
    ...base,
    segs: [
      seg(30, 48, 67.8, 300, gaze, { slide: true }),
      seg(67.8, 300, 79.8, 380, gaze, { pad: 'kiln', slot: 2, blocking: true }),
      seg(79.8, 380, 90, 448, gaze, { pad: 'chevron', slot: 1, blocking: true }),
      seg(330, 48, 292.2, 300, gaze, { slide: true }),
      seg(292.2, 300, 283.2, 360, gaze, { slide: true }),
      seg(283.2, 360, 270, 448, gaze, { pad: 'vein', slot: 3, blocking: true }),
      seg(90, 448, 270, 448, gaze, { pad: 'chevron', slot: 0, blocking: true }),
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
  segs.push(seg(70, 145, 200, 182, [130, 110], { pad: 'chevron', slot: 1, blocking: false }));
  segs.push(seg(110, 220, 250, 258, [180, 180], { pad: 'kiln', slot: 2, blocking: false }));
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
    launcher: { x: 180, y: 36, vx: 0, vy: 30 },
    fans: [
      { x: 48, y: 390, r: 34, ax: 40, ay: -2200 },
      { x: 312, y: 390, r: 34, ax: -40, ay: -2200 },
    ],
    wheels: [{ x: 180, y: 248, r: 44, omega: 2.2 }],
    theme: { plate: '#243044', edge: '#4d6278', rivet: '#e4d2a8', accent: '#8eb4d4', wash: '#161d2a' },
    segs: [
      seg(18, 20, 18, floor, gaze),
      seg(342, 20, 342, floor, gaze),
      seg(18, 390, 78, floor, [180, 300], { slide: true }),
      seg(78, floor, 282, floor, gaze, { pad: 'chevron', slot: 0, blocking: true }),
      seg(282, floor, 342, 390, [180, 300], { slide: true }),
      seg(155, 42, 185, 155, [160, 28], { slide: true, pad: 'vein', slot: 3, blocking: false }),
      seg(145, 305, 215, 390, [165, 270], { slide: true, pad: 'kiln', slot: 2, blocking: false }),
      seg(215, 390, 268, 455, [230, 360], { slide: true, pad: 'chevron', slot: 1, blocking: false }),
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
    launcher: { x: 70, y: 40, vx: 20, vy: 24 },
    fans: [],
    theme: { plate: '#1a2830', edge: '#2a6a58', rivet: '#b7f0d8', accent: '#3dce97', wash: '#101c20' },
    segs: [
      seg(36, 28, 36, 468, gaze),
      seg(324, 28, 324, 468, gaze),
      seg(36, 468, 324, 468, gaze, { pad: 'chevron', slot: 0, blocking: true }),
      seg(55, 55, 100, 140, [65, 30], { slide: true, pad: 'vein', slot: 1, blocking: false }),
      seg(100, 140, 145, 230, [110, 100], { slide: true, pad: 'vein', slot: 2, blocking: false }),
      seg(145, 230, 190, 330, [155, 190], { slide: true, pad: 'kiln', slot: 3, blocking: false }),
      seg(190, 330, 240, 450, [200, 290], { slide: true, pad: 'vein', slot: 4, blocking: false }),
    ],
  };
}

function switchback() {
  const walls = [180, 250];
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
      seg(36, 100, 120, 170, [80, 60], { slide: true }),
      seg(120, 170, 210, 250, [160, 130], { slide: true, pad: 'chevron', slot: 1, blocking: true }),
      seg(210, 250, 300, 330, [250, 210], { slide: true, pad: 'kiln', slot: 2, blocking: true }),
      seg(300, 330, 200, 420, [250, 290], { slide: true, pad: 'vein', slot: 3, blocking: true }),
      seg(16, 474, 344, 474, [180, 420], { pad: 'chevron', slot: 0, blocking: true }),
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
    launcher: { x: 80, y: 36, vx: 12, vy: 20 },
    fans: [{ x: 40, y: 240, r: 18, ax: 40, ay: -160 }],
    theme: { plate: '#2a2418', edge: '#7a6232', rivet: '#ffe7a8', accent: '#f0b429', wash: '#1a140c' },
    segs: [
      seg(28, 26, 28, 472, gaze),
      seg(332, 26, 332, 472, gaze),
      seg(28, 472, 332, 472, gaze, { pad: 'chevron', slot: 0, blocking: true }),
      seg(36, 48, 165, 216, [90, 20], { slide: true, pad: 'kiln', slot: 1, blocking: false }),
      seg(165, 216, 206, 269, [170, 180], { slide: true, pad: 'vein', slot: 2, blocking: false }),
      seg(206, 269, 247, 323, [210, 230], { slide: true, pad: 'chevron', slot: 3, blocking: false }),
      seg(247, 323, 289, 376, [255, 290], { slide: true, pad: 'kiln', slot: 4, blocking: false }),
      seg(289, 376, 300, 452, [280, 360], { slide: true, pad: 'kiln', slot: 5, blocking: false }),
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

/**
 * Classic only. With forty coins on the floor, the two lower slides sat inside the pile and
 * buying them lowered income. They become shorter bumpers on the same line, which pay
 * whatever rests on them.
 */
function fanMillClassic() {
  const base = fanMill();
  const segs = base.segs.filter((s) => s.slot !== 1 && s.slot !== 2);
  segs.push(
    seg(145, 305, 205, 378, [165, 270], { pad: 'kiln', slot: 2, blocking: false }),
    seg(205, 378, 250, 425, [230, 360], { pad: 'chevron', slot: 1, blocking: false }),
  );
  return { ...base, segs };
}

/**
 * Classic only. The last vein slide ended 18px above the floor and steered the pile into the
 * right-hand corner. It now ends at y 420, so coins leave it in the air and land on the floor.
 */
function gemVaultClassic() {
  const base = gemVault();
  const segs = base.segs.filter((s) => s.slot !== 4);
  segs.push(seg(190, 330, 227.5, 420, [200, 290], { slide: true, pad: 'vein', slot: 4, blocking: false }));
  return { ...base, segs };
}

const CLASSIC_SHAPES = { 'split-v': splitVClassic, 'fan-mill': fanMillClassic, 'gem-vault': gemVaultClassic };

/** Classic swaps in these shapes by well id. Everything else is shared with Continuous. */
export const CLASSIC_LEVELS = LEVELS.map((level) => (CLASSIC_SHAPES[level.id] ? CLASSIC_SHAPES[level.id]() : level));

const ROMAN = ['', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function layoutFor(index, mode) {
  const table = mode === 'classic' ? CLASSIC_LEVELS : LEVELS;
  const base = table[index % table.length];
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
