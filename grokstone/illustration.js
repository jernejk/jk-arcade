// Painted scenery and small wooden pieces. Everything uses local canvas paths.
const skies = [
  ["#241335", "#92526a", "#f39864", "#ffd793", "#dd8070", "#875475", "#4a3e66", "#303452"],
  ["#152044", "#404476", "#958ac0", "#ffe2ad", "#807ba9", "#515580", "#333b64", "#252848"],
  ["#102643", "#326375", "#6ab7b0", "#ffedab", "#62a19e", "#387783", "#215565", "#163548"],
  ["#1f183e", "#523378", "#ce6d84", "#ffdc85", "#b66179", "#704071", "#472e5e", "#2e2246"],
];

function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}

function shape(ctx, d, color, edge, width = 2) {
  const path = new Path2D(d);
  ctx.fillStyle = color;
  ctx.fill(path);
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }
}

// Static scenery is repainted only when the table moves or the sky changes.
let backdrop;
let stamp = "";
export function drawValley(ctx, view, ground, sky, time) {
  const { w, h, dpr } = view;
  const key = [w, h, dpr, ground, sky].join("/");
  if (key !== stamp) {
    backdrop ??= document.createElement("canvas");
    backdrop.width = Math.ceil(w * dpr);
    backdrop.height = Math.ceil(h * dpr);
    const c = backdrop.getContext("2d");
    c.scale(dpr, dpr);
    paintHills(c, w, h, ground, sky);
    stamp = key;
  }
  ctx.drawImage(backdrop, 0, 0, w, h);
  if (!time) return;
  // Motes hang between the table and the cut-paper hills.
  for (let i = 0; i < 22; i++) {
    const glow = 0.45 + Math.sin(i * 23 + time * 0.002) * 0.35;
    const x = (i * 127 + time * 0.007) % (w + 16) - 8;
    const y = ground * (0.37 + (i * 0.17 % 0.6)) + 7 * Math.cos(i + time * 0.002);
    disc(ctx, x, y, i % 3 ? 1 : 1.7, "rgba(255,241,164," + glow + ")");
  }
}

function paintHills(c, w, h, ground, sky) {
  const [top, mid, sunset, light, far, ridge, trees, front] = skies[sky];
  const grad = c.createLinearGradient(0, 0, 0, Math.max(1, ground));
  grad.addColorStop(0, top);
  grad.addColorStop(0.44, mid);
  grad.addColorStop(0.78, sunset);
  grad.addColorStop(1, light);
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < w / 9; i++) {
    const x = (i * 137.71) % w;
    const y = (i * 79.28) % Math.max(1, ground * 0.49);
    disc(c, x, y, 0.65 + (i % 3) * 0.25, "#ffedc681");
    if (i % 9 === 0) {
      c.fillStyle = "#fff5d9a6";
      c.fillRect(x - 3, y - 0.5, 6, 1);
      c.fillRect(x - 0.5, y - 4, 1, 8);
    }
  }
  const sunX = w * (w > 740 ? 0.77 : 0.84), sunY = ground * 0.48;
  const radius = Math.max(18, Math.min(ground * 0.085, 48));
  const halo = c.createRadialGradient(sunX, sunY, radius, sunX, sunY, radius * 3.6);
  halo.addColorStop(0, light + "95");
  halo.addColorStop(1, light + "00");
  disc(c, sunX, sunY, radius * 3.6, halo);
  disc(c, sunX, sunY, radius * 1.36, light + "28");
  disc(c, sunX, sunY, radius * 1.16, light + "55");
  disc(c, sunX, sunY, radius, light);
  if (sky === 1 || sky === 3) disc(c, sunX - radius * 0.38, sunY - radius * 0.19, radius * 0.82, mid);
  for (let i = 0; i < 6; i++) {
    c.save();
    c.translate((i * 113.4 + 40) % w, ground * (0.32 + i * 0.065));
    c.scale(0.6 + i * 0.07, 0.6 + i * 0.07);
    shape(c, "M-99 1 Q-97 -5 -54 -4 Q-51 -17 -28 -14 Q-6 -45 23 -14 Q48 -16 58 -6 Q98 -5 104 1 Z", light + "33");
    c.restore();
  }
  for (let layer = 0; layer < 4; layer++) {
    const tint = [far, ridge, trees, front][layer];
    const depth = ground * (0.31 - layer * 0.074);
    const contour = x => ground - depth * (0.92 + Math.sin(x * 0.019 + layer * 8) * 0.2 +
      Math.cos(x * 0.033 + layer * 9) * 0.08) + 3 * Math.sin(x * 0.08);
    c.beginPath();
    c.moveTo(0, ground);
    for (let x = 0; x <= w + 5; x += 5) c.lineTo(x, contour(x));
    c.lineTo(w, ground);
    c.fillStyle = tint;
    c.fill();
    if (layer === 1) {
      for (let i = 0; i < 3; i++) {
        c.save();
        const x = w * [0.1, 0.45, 0.9][i];
        c.translate(x, contour(x) + 8);
        const factor = Math.min(ground / 570, 1.3) * (i === 1 ? 0.58 : 1);
        c.scale(factor, factor);
        shape(c, "M-33 4 V-32 L-39 -32 L-26 -62 L-13 -32 H-18 V-19 H-5 V-59 H-9 L3 -90 L16 -59 H11 V-26 H19 V-37 H15 L26 -56 L37 -37 H33 V9 Z", tint);
        shape(c, "M3 -88 V-102 L24 -98 L3 -94", tint, tint, 1.4);
        c.fillStyle = light + "9c";
        for (const [x, y] of [[-27,-31],[1,-49],[1,-36],[25,-29]]) c.fillRect(x, y, 3.8, 7.5);
        c.restore();
      }
    }
    if (layer >= 2) {
      for (let i = 0; i * 11 < w + 10; i++) {
        const x = i * 11;
        const y = contour(x) + 4;
        const ht = 9 + ((i * 17 + layer * 7) % 16);
        c.beginPath();
        c.moveTo(x - 8, y);
        c.lineTo(x, y - ht);
        c.lineTo(x + 9, y);
        c.fill();
      }
    }
  }
  const soil = c.createLinearGradient(0, ground, 0, Math.max(ground + 1, h));
  soil.addColorStop(0, "#684134");
  soil.addColorStop(0.42, "#382435");
  soil.addColorStop(1, "#1e142b");
  c.fillStyle = soil;
  c.fillRect(0, ground, w, h - ground);
  c.fillStyle = "#3a6650";
  c.fillRect(0, ground - 8, w, 11);
  c.fillStyle = "#89b16b";
  c.fillRect(0, ground - 8, w, 3);
  for (let i = 0; i * 11 < w; i++) {
    const x = i * 11;
    disc(c, x, ground - 8, 3 + i * 7 % 4, i % 3 === 1 ? "#79a768" : "#527f5c");
    disc(c, x + 2, ground + 6 + i * 9 % 13, 1 + i * 7 % 3, "#e3b17436");
  }
}

export function portrait(canvas, id, tint) {
  const c = canvas.getContext("2d");
  c.save();
  c.clearRect(0, 0, 120, 120);
  c.scale(2, 2);
  c.translate(30, 31);
  c.lineJoin = "round";
  const ink = "#29192c", gold = "#ffdc89";
  const crown = id === "crown", mask = id === "rook";
  const skin = ["patch", "kiln", "crown"].includes(id) ? "#b96746" : "#f3ad72";
  disc(c, 0, 0, 28, gold);
  disc(c, 0, 0, 26.5, ink);
  disc(c, 0, 0, 23, tint);
  shape(c, "M-18 14 Q-20 -24 1 -21 Q23 -25 19 14 L14 18 L-14 18Z", ink);
  shape(c, "M-16 16 Q0 9 16 16 L17 19 Q0 33 -17 19Z", "#3d3155", ink);
  disc(c, 0, 1, 15, skin);
  disc(c, -6, 0, 1.8, ink);
  disc(c, 6, 0, 1.8, ink);
  disc(c, 1, 4, 3.4, "#a23b3e99");
  if (id === "pip") {
    shape(c, "M-18 -6 Q-6 -26 11 -18 L18 -8 L0 -10Z", "#815037", ink);
    shape(c, "M2 -11 Q8 -28 20 -23 L12 -14Z", "#fff7dc", ink);
    shape(c, "M-5 9 Q0 15 5 9", ink, ink);
  } else if (id === "thorn") {
    shape(c, "M-20 8 Q-23 -18 -1 -26 Q23 -17 20 11 Q9 -4 0 -9 Q-10 -3 -20 8Z", "#7e365e", ink);
    shape(c, "M-16 4 L0 8 L15 3 L8 17 L-3 21 L-11 16Z", "#aa4571", ink);
  } else if (crown) {
    shape(c, "M-15 -7 L-20 -22 L-8 -16 L0 -27 L9 -16 L19 -22 L14 -6Z", gold, ink);
    disc(c, 0, -15, 4, "#c7455f");
    shape(c, "M-5 10 L6 7 Q1 15 -5 10", ink);
  } else {
    shape(c, "M-18 -4 Q-16 -25 2 -23 Q16 -21 18 -5 Z", mask ? "#4c5076" : "#586779", ink);
    shape(c, "M-19 -4 L-18 -10 L19 -10 L20 -5Z", gold, ink);
    if (id === "patch") {
      shape(c, "M-15 3 Q-9 0 0 8 Q9 0 15 3 Q16 16 0 23 Q-15 16 -15 3Z", "#fff0ca", ink);
    } else if (mask) {
      shape(c, "M-18 -2 L1 4 L18 -2 L13 14 L0 21 L-14 14Z", "#696f95", ink);
      c.fillStyle = ink;
      for (let x = -6; x <= 6; x += 6) c.fillRect(x, 7, 2, 7);
    } else {
      disc(c, 6, 0, 5, ink);
      disc(c, -6, 0, 5, ink);
      disc(c, 7, -1, 2.8, gold);
      disc(c, -5, -1, 2.8, gold);
      shape(c, "M-10 7 Q0 15 10 7 Q0 27 -10 7", "#8b392c", ink);
    }
  }
  c.restore();
}

export function bell(c, swing) {
  c.save();
  c.rotate(swing);
  disc(c, 0, 0, 10.8, "#502135");
  disc(c, 0, 5, 3.5, "#ffb442");
  disc(c, 0, -7, 2.5, "#f6aa35");
  shape(c, "M-8 5 C-3 1 -8 -7 0 -7 C8 -7 3 1 8 5 Z", "#ffcc48", "#7b3e29", 1.2);
  shape(c, "M-2 -5 Q-4 -4 -4 1 L-1 1Z", "#fff4ba");
  c.restore();
}

export function support(c) {
  shape(c, "M0 -7 L7 0 L0 7 L-7 0Z", "#592639", "#ffe99c", 1.7);
  shape(c, "M0 -3.4 L3.4 0 L0 3.4 L-3.4 0Z", "#ffcc57");
}

export function dangerMark(c, mode, radius) {
  c.save();
  const tint = mode === "mend" ? "#94ffbc" : mode === "guard" ? "#70ffed" : "#ff694d";
  if (mode === "guard") {
    shape(c, "M-12 -8 Q0 -9 0 -13 Q6 -9 12 -8 Q13 5 0 14 Q-13 5 -12 -8Z", "#106563", tint);
    shape(c, "M-7 -1 L-2 4 L7 -5", "transparent", "#fdf7d9", 2.7);
  } else if (mode === "mend") {
    disc(c, 0, 0, 9, "#294746");
    c.fillStyle = tint;
    c.fillRect(-6, -2, 12, 4);
    c.fillRect(-2, -6, 4, 12);
  } else {
    c.beginPath();
    c.arc(0, 0, radius, 0, Math.PI * 2);
    for (let i = 0; i < 4; i++) {
      c.moveTo(0, radius - 4);
      c.lineTo(0, radius + 4);
      c.rotate(Math.PI / 2);
    }
    c.strokeStyle = "#581f34";
    c.lineWidth = 3.6;
    c.stroke();
    c.lineWidth = 1.8;
    c.strokeStyle = tint;
    c.stroke();
    disc(c, 0, 0, 2.4, "#811f32");
  }
  c.restore();
}

// Pegs and shadows show how the pieces fit before a collapse.
export function joinery(c, blocks) {
  for (const b of blocks) {
    if (b.loose || b.shot || b.shard != null || b.material === "banner") continue;
    c.save();
    c.translate(b.x, b.y);
    if (b.pin && b.arch && b.material === "keystone") {
      shape(c, "M-35 56 V18 A35 26 0 0 1 35 18 V56 H17 V20 A17 12 0 0 0 -17 20 V56Z", "#76514b", "#38253b");
      shape(c, "M-25 56 V18 A25 19 0 0 1 25 18 V56Z", "#30233a", "#ad7860", 4);
      c.fillStyle = "#64403f";
      for (const dx of [-15, -5, 5, 15]) c.fillRect(dx - 2, 15, 4, 38);
      c.fillRect(-21, 27, 42, 4);
      c.fillRect(-21, 42, 42, 4);
      disc(c, 0, 29, 4, "#ffc064");
    } else if (b.id.endsWith("footb") || b.id.startsWith("eprop")) {
      c.save();
      if (b.side === "player") c.scale(-1, 1);
      const length = b.material === "timber" ? 62 : 37;
      shape(c, "M-8 6 L" + length + " 6 V38 L-8 11 Z", "#6c4337", "#38233a", 1.5);
      shape(c, "M-10 7 L" + length + " 7 V11 H-10 Z", "#b97448");
      c.restore();
    }
    c.fillStyle = "#39243a88";
    c.fillRect(-b.w / 2, -b.h / 2 + 1, b.w, b.h + 1.5);
    c.restore();
  }
}

export function standard(c, b, wave) {
  c.save();
  c.translate(b.x, b.y);
  c.rotate(b.angle || 0);
  const home = b.side === "player";
  c.fillStyle = "#ffdfaf";
  c.fillRect(-1.7, -b.h / 2, 3.4, b.h);
  c.fillStyle = "#9b5934";
  c.fillRect(-2, -b.h / 2, 1.2, b.h);
  c.translate(0, -b.h / 2);
  disc(c, 0, 0, 3.7, "#7c3b30");
  disc(c, 0, -1, 3, "#ffd67d");
  if (!home) c.scale(-1, 1);
  c.transform(1, wave * 0.018, 0, 1, 0, 0);
  shape(c, "M2 3 Q10 -1 20 3 L33 1 L26 10 L33 18 Q24 21 16 17 Q9 14 2 18Z",
    home ? "#20b6a4" : "#f85e51", home ? "#145568" : "#963445", 1.5);
  shape(c, "M2 3 Q10 -1 20 3 L32 1 L29 5 L19 7 Q9 3 2 7Z", "#fff0c855");
  shape(c, "M8 10 L13 5 L18 10 L13 15Z", "#fff2c8");
  disc(c, 13, 10, 1.8, home ? "#189181" : "#df4545");
  c.restore();
}

export function cart(c, cannon, angle, recoil, spacing) {
  const home = cannon.side === "player";
  const side = home ? 1 : -1;
  const paint = home ? "#21978f" : "#ce4943";
  const ink = "#321f34";
  c.save();
  c.translate(cannon.x - side * Math.max(0, (55 - spacing) / 2), cannon.y + 8);
  c.fillStyle = "#150f2899";
  c.beginPath();
  c.ellipse(0, 18, 24, 4, 0, 0, Math.PI * 2);
  c.fill();
  shape(c, "M-17 0 L-12 -7 H12 L17 0 L18 10 H-18Z", "#a8663e", ink, 2);
  c.save();
  c.translate(-side * recoil * 6, -3);
  c.rotate(angle);
  shape(c, "M-3 -8 Q-14 0 -3 8 L23 5 V-5Z", "#425063", ink, 2);
  shape(c, "M-3 -6 L23 -5 V-2 L-3 -3Z", "#8194a3");
  c.fillStyle = "#ffd378";
  c.fillRect(4, -6.5, 3, 13);
  c.fillRect(20, -7, 5, 14);
  c.restore();
  c.fillStyle = paint;
  c.fillRect(-17, 0, 34, 6);
  for (const x of [-11, 11]) {
    disc(c, x, 10, 9, ink);
    disc(c, x, 10, 7.5, "#ab6642");
    disc(c, x, 10, 5, "#713f35");
    disc(c, x, 10, 2.5, "#ffe495");
  }
  disc(c, 0, 0, 6, ink);
  disc(c, 0, 0, 4.5, paint);
  disc(c, -1, -1, 1.6, "#ffe495");
  c.restore();
}

const pieces = {
  roundshot: '<circle cx="16" cy="17" r="12" fill="#4d5268"/><circle cx="16" cy="17" r="8.8" fill="#2b2b43"/><ellipse cx="12" cy="12" rx="4.3" ry="3" fill="#f9e3bc"/>',
  keg: '<path fill="#ab4438" d="M8 6h16l3 11-3 11H8L5 17Z"/><path stroke="#ffe48b" stroke-width="3" d="M6 11h20M6 23h20"/><path fill="#ffcf69" d="m15 12 4 6-3 5-4-5z"/>',
  harpoon: '<path fill="#afcdde" d="M20 1v19q-4 12-11-1h5L4 10v10q11 20 21 1V1Z"/><path stroke="#e8a24d" stroke-width="3" d="M16 5h13M16 10h13"/>',
  boulder: '<path fill="#a7877d" d="m3 20 6-15 16-1 6 16-8 9H9Z"/><path fill="#e2c8ad" d="M9 6 23 4l-7 10L4 19Z"/><path fill="#684b51" d="m15 15 15 4-8 9H12Z"/>',
};
export function pieceArt(id) {
  return '<svg viewBox="0 0 32 32" role="presentation" aria-hidden="true">' + pieces[id] + '</svg>';
}
