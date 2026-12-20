// Simulation coordinates are independent of the size and orientation of the screen.
export const WIDTH = 400, HEIGHT = 540, GRIND = 496, R = 14, STEP = 1 / 120;
export const CHARGE = 20;
export const MECHANIC_STAGE = 4;
const BUY_INTERVAL = 4 / STEP;
export const MAX_AWAY = 2 * 60 * 60;
const GRAVITY = 2050, LIMIT = 108;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const posInt = (x, max, min = 0) => Number.isSafeInteger(x) ? clamp(x, min, max) : min;

// Shelves alternate sides. Each floor keeps its motor when a new machine is fitted.
const plans = [
  // name, wall, first direction, feed, goal, [device, length, height]
  ['Brass Hill', 'mint', 1, 83, 50, ['belt', 254, 135], ['punch', 247, 272], ['belt', 235, 409]],
  ['Coral Quay', 'coral', -1, 98, 90, ['belt', 224, 139], ['fan', 276, 267], ['punch', 246, 403]],
  ['Bluebell Bay', 'blue', 1, 117, 150, ['punch', 264, 140], ['belt', 245, 277], ['speaker', 274, 412]],
  ['Lemon Grove', 'honey', -1, 103, 220, ['fan', 274, 124], ['punch', 220, 269], ['fan', 243, 404]],
  ['Iris Heights', 'violet', 1, 86, 320, ['speaker', 247, 136], ['fan', 262, 284], ['belt', 245, 417]],
  ['Piston Pier', 'mint', -1, 130, 440, ['punch', 277, 137], ['punch', 225, 277], ['punch', 272, 414]],
  ['Copper Canyon', 'coral', 1, 95, 600, ['belt', 284, 130], ['speaker', 255, 268], ['fan', 219, 416]],
  ['Jetstream', 'blue', -1, 98, 780, ['fan', 227, 128], ['belt', 280, 259], ['fan', 233, 398]],
  ['Sunset Strip', 'honey', 1, 115, 990, ['punch', 239, 144], ['speaker', 279, 276], ['belt', 267, 417]],
  ['Night Shift', 'violet', -1, 94, 1250, ['speaker', 281, 129], ['punch', 262, 279], ['speaker', 223, 416]],
  ['Turbo Town', 'blue', 1, 61, 1600, ['belt', 238, 132], ['belt', 276, 268], ['belt', 251, 413]],
  ['Crown Foundry', 'honey', -1, 125, 2000, ['speaker', 266, 136], ['fan', 271, 276], ['punch', 264, 413]],
];
// Bits 0, 1 and 2 add travelling star bumpers after their respective shelves.
const bumpers = [0,0,1,0,2,0,5,1,6,3,4,7];
export const STAGES = plans.map(([name, wall, direction, feed, goal, ...rows], stage) => ({
  name, wall, goal, pipe: direction > 0 ? feed : WIDTH - feed,
  rows: rows.map(([type, width, y], index) => ({type, width, y, dir: index === 1 ? -direction : direction,
    bumper: Boolean(bumpers[stage] & (1<<index))})),
}));
export const STAMPS = ['Star', 'Sun', 'Anchor', 'Bell', 'Leaf', 'Bloom', 'Bolt', 'Diamond', 'Wing', 'Heart', 'Moon', 'Gear', 'Crown'];
export const DEVICES = {belt: 'Conveyor', punch: 'Puncher', fan: 'Blower', speaker: 'Boom box'};

const rates = [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 7.5, 9, 11, 13, 15, 18, 20];
const values = [1, 2, 4, 7, 11, 16, 25, 36, 52, 78, 115, 170, 255, 380, 570, 850, 1250, 1900, 2800, 4200, 6300];
const stamps = [0, 1, 2, 4, 7, 11, 17, 25, 38, 57, 85, 130, 195, 290, 440, 660, 990, 1500, 2250, 3375, 5050];
const prices = {
  auto: [20, 55, 125, 350, 900, 2200, 5500, 13000, 32000, 80000, 200000, 500000, 1250000, 3100000, 7800000],
  value: [30, 110, 380, 1150, 3000, 7500, 18000, 42000, 95000, 210000, 460000, 990000, 2150000, 4700000,
    10200000, 22200000, 48000000, 104000000, 225000000, 490000000],
  multi: [60, 440, 2800, 18000, 110000, 660000, 4000000],
  motor: [24, 80, 250, 720, 1800, 4400, 10500, 25000, 57000, 125000, 275000, 590000, 1300000, 2800000,
    6000000, 13300000, 28000000, 62000000, 136000000, 295000000],
};
export const UPGRADES = ['auto', 'value', 'multi', 'top', 'middle', 'bottom'];
const names = ['Auto drop', 'Coin value', 'Multi-drop'];

export function compact(n) {
  if (n < 10000) return n.toLocaleString('en-US');
  const power = Math.min(5, Math.floor(Math.log10(n) / 3));
  const units = 1000 ** power, decimals = n / units >= 100 ? 1 : 10;
  return (Math.floor(n * decimals / units) / decimals) + ['', 'K', 'M', 'B', 'T', 'Q'][power];
}

function fresh() {
  return {
    started: false, gold: 0, earned: 0, collected: 0, stage: 1, progress: 0, taps: 0,
    produced: 0, levels: [0, 0, 0, 0, 0, 0], stamp: 0, muted: false,
    autoTime: 0, shower: 0, showerTicks: 0, seed: 4319, autoBuy: false, buyTicks: 0,
  };
}

function restore(raw) {
  const s = fresh();
  if (raw?.version !== 1 || !raw.state) return s;
  const p = raw.state;
  s.started = p.started === true;
  s.muted = p.muted === true;
  if (!s.started) return s;
  for (const key of ['gold','earned','collected','taps','produced','seed']) s[key] = posInt(p[key], Number.MAX_SAFE_INTEGER);
  s.levels = UPGRADES.map((key, i) => posInt(p.levels?.[i], (prices[key] ?? prices.motor).length));
  s.stage = posInt(p.stage, 10000000, 1);
  s.progress = posInt(p.progress, goalFor(s.stage) - 1);
  s.autoBuy = s.stage >= MECHANIC_STAGE && p.autoBuy === true;
  s.buyTicks = posInt(p.buyTicks, BUY_INTERVAL - 1);
  s.stamp = posInt(p.stamp, Math.min(s.stage - 1, STAMPS.length - 1));
  s.autoTime = Number.isFinite(p.autoTime) ? clamp(p.autoTime, 0, 1) : 0;
  s.shower = posInt(p.shower, 30);
  s.showerTicks = posInt(p.showerTicks, 8);
  return s;
}

function goalFor(stage) {
  return stage <= STAGES.length ? STAGES[stage - 1].goal : 2000 + Math.min(10000, (stage - STAGES.length) * 125);
}
// Mirroring is its own inverse.
const slot = (row, x) => row.dir === 1 ? x : WIDTH - x;
export const halfHeight = c => R - 7.5 * c.flat;
const validCoin = c => c &&
  Number.isFinite(c.x) && c.x >= -50 && c.x <= WIDTH + 50 &&
  Number.isFinite(c.y) && c.y >= -500 && c.y < GRIND &&
  [c.vx, c.vy, c.spin, c.angle, c.age, c.flip].every(n => Number.isFinite(n) && Math.abs(n) < 10000) &&
  Number.isFinite(c.flat) && c.flat >= 0 && c.flat <= 1 && typeof c.slide === 'boolean' &&
  Number.isInteger(c.floor) && c.floor >= -1 && c.floor < 3 &&
  [1, 3, 8].includes(c.kind) && Number.isSafeInteger(c.count) && c.count > 0 && c.count <= 100000 &&
  Number.isSafeInteger(c.worth) && c.worth > 0 && c.worth <= 1e10 && Number.isInteger(c.hits);

export class Mill {
  constructor(save = null) {
    this.state = restore(save);
    this.events = [];
    this.clock = 0;
    this.remainder = Number.isFinite(save?.remainder) ? clamp(save.remainder, 0, STEP) : 0;
    this.phase = [0.09, 0.79, 0.4];
    this.orbit = Number.isFinite(save?.orbit) ? clamp(save.orbit,0,2*Math.PI) : 0;
    this.pins = [];
    this.coins = [];
    this.setBoard();
    if (!this.state.started) {
      this.prime();
    } else {
      if (Array.isArray(save.coins)) this.coins = save.coins.slice(0, LIMIT).filter(validCoin).map(c => ({...c}));
      if (Array.isArray(save.phase)) this.phase = this.phase.map((p,i) =>
        Number.isFinite(save.phase[i]) ? clamp(save.phase[i], 0, 1) : p);
    }
  }

  snapshot(time = Date.now()) {
    return {version: 1, time, remainder: this.remainder, state: {...this.state, levels: [...this.state.levels]},
      coins: this.coins.map(c => ({...c})), phase: [...this.phase], orbit: this.orbit};
  }

  setBoard() {
    this.board = STAGES[(this.state.stage - 1) % STAGES.length];
    this.goal = goalFor(this.state.stage);
    this.pins = [];
    this.board.rows.forEach((row,i)=>{
      if (row.bumper) this.pins.push({i, y: row.y+(i===2?23:38)});
    });
    this.movePins();
  }

  movePins() {
    for(const pin of this.pins) {
      const row=this.board.rows[pin.i];
      const fraction=0.54 + 0.2*Math.sin(this.orbit+pin.i*2.16);
      pin.x=slot(row,row.width + (WIDTH-row.width)*fraction);
    }
  }

  random() {
    this.state.seed = (Math.imul(1664525, this.state.seed) + 1013904223) >>> 0;
    return this.state.seed / 4294967296;
  }

  get rate() { return rates[this.state.levels[0]]; }
  get value() { return values[this.state.levels[1]]; }
  get multi() { return this.state.levels[2] + 1; }
  bonus(i) { return stamps[this.state.levels[i + 3]]; }
  speed(i) { return 1 + 0.18 * Math.min(this.state.levels[i+3], 6) + 0.035 * Math.max(0, this.state.levels[i+3]-6); }

  upgrade(key) {
    const index = UPGRADES.indexOf(key);
    if (index < 0) return null;
    const level = this.state.levels[index];
    const motor = index >= 3;
    const base = (prices[key] ?? prices.motor)[level];
    const price = base === undefined ? null : Math.round(base * (motor ? 1 + (index - 3) / 3 : 1));
    const name = motor ? DEVICES[this.board.rows[index-3].type] : names[index];
    const stat = tier => {
      if (key === 'auto') return tier ? rates[tier] + '/s' : 'Off';
      if (key === 'value') return compact(values[tier]);
      if (key === 'multi') return '×' + (tier+1);
      return '+' + compact(stamps[tier]);
    };
    return {index, name, price, level: level + (key === 'auto' ? 0 : 1),
      canBuy: price !== null && this.state.gold >= price, now: stat(level), next: price === null ? null : stat(level+1)};
  }

  cheapest() {
    let next = null;
    for (const key of UPGRADES) {
      const spec = this.upgrade(key);
      if (spec.price !== null && (!next || spec.price < next.price)) next = spec;
    }
    return next;
  }

  setAutoBuy(enabled) {
    this.state.autoBuy = this.state.stage >= MECHANIC_STAGE && enabled === true;
    this.state.buyTicks = 0;
  }

  buy(key, automatic=false) {
    const spec = this.upgrade(key);
    if (!spec?.canBuy) return false;
    this.state.gold -= spec.price;
    this.state.levels[spec.index]++;
    this.events.push({type: 'upgrade', key, spec, automatic});
    if (key === 'auto' && spec.level === 0) this.drop(1);
    return true;
  }

  // An unopened cabinet is a loaded demonstration, never a source of idle income.
  prime() {
    const rest = [[58, 125, 157, 195], [128, 157, 187], [103, 166, 198]];
    for (const [i, row] of this.board.rows.entries()) {
      rest[i].forEach((x, j) => {
        const coin = this.addCoin(slot(row, x), row.y - R, 0, 0, i === 1 && j === 1 ? 3 : 1);
        coin.flip = [0.13, 0.58, 0.28, 0.87][(j + i) % 4];
        coin.angle = 0.52 * (this.random() - 0.5);
        coin.slide = (i === 0 && j === 2) || (i === 1 && j === 0) || (i === 2 && j === 1);
        coin.flat = Number(coin.slide);
        coin.y = row.y - halfHeight(coin);
        coin.floor = i;
      });
    }
    // Leave two coins partway through a drop, ready to move on the first tap.
    Object.assign(this.coins[0], {x:this.board.pipe, y:84, floor:-1, angle:-.2});
    Object.assign(this.coins[3], {x:289, y:163, floor:-1, vx:116, flip:1.04, angle:0.67});
  }

  tap() {
    this.state.started = true;
    this.state.taps++;
    this.drop(this.multi);
    if (this.state.taps % CHARGE === 0) {
      this.state.shower = Math.min(30, this.state.shower + 10);
      this.events.push({type: 'shower'});
    }
  }

  drop(number) {
    this.events.push({type: 'drop'});
    for (let j = 0; j < number; j++) {
      const n = ++this.state.produced;
      const kind = n % 50 === 0 ? 8 : n % 10 === 0 ? 3 : 1;
      const x = this.board.pipe + 8 * (this.random() - 0.5);
      this.addCoin(x, 54 - j*15, (this.random() - 0.5) * 135, 100 + this.random()*70, kind);
    }
  }

  addCoin(x, y, vx, vy, kind) {
    // At a very high feed rate, carry several of the same coins in one stack.
    // Preserve both the payout and count without unbounded work or a blocked pipe.
    if (this.coins.length >= LIMIT) {
      const target = this.coins.findLast(c => c.kind === kind && c.hits === 0)
        ?? this.coins.findLast(c => c.kind === kind) ?? this.coins.at(-1);
      target.worth += this.value * kind;
      target.count++;
      return target;
    }
    const c = {x, y, vx, vy, angle: this.random() * 1.8 - 0.9, flip: this.random() * 0.7, spin: (this.random() - 0.5)*8,
      flat: 0, slide: kind === 1 && this.random() < .48,
      floor: -1, age: 0, kind, count: 1, worth: this.value * kind, hits: 0};
    this.coins.push(c);
    return c;
  }

  credit(amount) {
    this.state.gold = Math.min(Number.MAX_SAFE_INTEGER, this.state.gold + amount);
    this.state.earned = Math.min(Number.MAX_SAFE_INTEGER, this.state.earned + amount);
  }

  // Saved in-flight coins resume exactly where they were. Away time produces
  // ordinary coins separately and never skips a layout the player hasn't seen.
  away(seconds) {
    if (!this.rate || !Number.isFinite(seconds) || seconds <= 0) return 0;
    const produced = this.rate * Math.min(seconds, MAX_AWAY) + this.state.autoTime;
    const count = Math.floor(produced);
    this.state.autoTime = produced - count;
    const amount = count * (this.value + this.bonus(0) + this.bonus(1) + this.bonus(2));
    if (amount) this.credit(amount);
    return amount;
  }

  // All machinery advances in small fixed increments, even on a slow display.
  advance(seconds) {
    if (seconds < 0 || !Number.isFinite(seconds)) return;
    this.remainder += seconds;
    while (this.remainder + 1e-10 >= STEP) {
      this.tick();
      this.remainder -= STEP;
    }
  }

  tick() {
    this.clock += STEP;
    if (!this.state.started) return;
    const s = this.state;
    if (s.autoBuy && ++s.buyTicks >= BUY_INTERVAL) {
      s.buyTicks = 0;
      const next = this.cheapest();
      if (next?.canBuy) this.buy(UPGRADES[next.index], true);
    }
    s.autoTime += this.rate * STEP;
    if (s.autoTime >= 1 - 1e-10) {
      s.autoTime = Math.max(0, s.autoTime - 1);
      this.drop(1);
    }
    if (s.shower > 0 && --s.showerTicks <= 0) {
      s.showerTicks = 8;
      this.addCoin(38 + this.random() * 324, -12, 120*(this.random()-0.5), 115, 3);
      s.shower--;
    }
    for (let i = 0; i < 3; i++) {
      const row = this.board.rows[i];
      const last = this.phase[i];
      this.phase[i] = (last + STEP * this.speed(i) / PERIOD[row.type]) % 1;
      if (last > this.phase[i] && row.type !== 'belt') this.events.push({type: 'pulse', i});
    }
    if (this.pins.length) {
      this.orbit = (this.orbit + STEP*1.8) % (2*Math.PI);
      this.movePins();
    }
    if (this.coins.length) this.simulate();
  }

  simulate() {
    const coins = this.coins;
    for (const c of coins) {
      c.age += STEP;
      // Some coins settle on a face and slide. Hold the bottom at the surface
      // while tipping, then let gravity and angular momentum take over at the lip.
      if (c.slide) {
        const h = halfHeight(c);
        if (c.floor >= 0) c.flat = Math.min(1, c.flat + STEP * 9);
        else if (Math.abs(c.vy) > 125) c.flat = Math.max(0, c.flat - STEP * 5.5);
        c.y += h - halfHeight(c);
      }
      c.vy += GRAVITY * STEP;
      c.x += c.vx * STEP;
      c.y += c.vy * STEP;
      c.angle = (c.angle + c.spin * STEP) % (2*Math.PI);
      if (c.floor === -1) c.flip = (c.flip + STEP * (4.5 + 0.02 * Math.abs(c.spin))) % (2*Math.PI);
      else c.flip *= 0.96;
    }

    // Each collision transfers normal momentum and separates overlapping coins.
    // A little depth in the tray lets the round faces partly overlap.
    for (let i = 0; i < coins.length; i++) {
      const a = coins[i];
      for (let j = i+1; j < coins.length; j++) {
        const b = coins[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        if (Math.abs(dx) > 25 || Math.abs(dy) > 25) continue;
        dy *= 2*R/(halfHeight(a)+halfHeight(b));
        if (Math.abs(dx) < 0.01) dx = (i % 2 === 0 ? -1 : 1)*0.08;
        const dist2 = dx*dx + dy*dy;
        if (dist2 >= 625) continue;
        const d = Math.sqrt(dist2);
        const nx = dx/d, ny = dy/d;
        const overlap = Math.min(5, (25 - d) * 0.36);
        a.x -= nx*overlap; b.x += nx*overlap;
        if (a.floor === -1 || ny > 0) a.y -= ny*overlap;
        if (b.floor === -1 || ny < 0) b.y += ny*overlap;
        const speed = (a.vx-b.vx)*nx + (a.vy-b.vy)*ny;
        if (speed > 0) {
          const impulse = speed * 0.54;
          a.vx -= nx*impulse; b.vx += nx*impulse;
          a.vy -= ny*impulse; b.vy += ny*impulse;
        }
      }
    }

    for (let j = coins.length - 1; j >= 0; j--) {
      const c = coins[j];
      if (c.x < R || c.x > WIDTH - R) {
        c.x = clamp(c.x,R,WIDTH-R);
        c.vx = (c.x === R ? 1 : -1) * Math.abs(c.vx) * 0.35;
        c.spin *= -0.5;
      }
      for (const pin of this.pins) {
        const mask = 1 << (pin.i+3);
        if (c.hits & mask) continue;
        const dx = c.x - pin.x, dy = c.y - pin.y;
        if (dx*dx+dy*dy >= (17+halfHeight(c))**2) continue;
        // Spring away from the star. A single crossing is worth one colour
        // promotion, including for a stack, even if it bounces back through.
        c.hits |= mask;
        c.vx = (dx < 0 ? -1 : 1) * 270;
        c.vy = dy < 0 ? -165 : 220;
        c.spin = -c.vx / R;
        const next = c.kind === 1 ? 3 : 8;
        c.worth = Math.round(c.worth * next / c.kind);
        c.kind = next;
        this.events.push({type:'bump', x:pin.x, y:pin.y, i:pin.i, kind:next});
      }
      const lastFloor = c.floor;
      c.floor = -1;
      for (let i = 0; i < 3; i++) {
        const row = this.board.rows[i];
        if (c.y < row.y - 60 || c.y > row.y + 4) continue;
        const x = slot(row, c.x);
        if (x > row.width) continue;
        if (c.y + halfHeight(c) >= row.y && c.vy >= 0) {
          if (lastFloor !== i && c.vy > 220) {
            this.events.push({type: 'bounce', i, x: c.x, y: row.y});
            c.vy = -Math.min(145, c.vy * 0.235);
            c.spin = (this.random() - 0.5)*8;
          } else {
            c.floor = i;
            c.vy = 0;
          }
          c.y = row.y-halfHeight(c);
          if (!(c.hits & (1 << i))) {
            const bonus = this.bonus(i) * c.kind * c.count;
            c.worth += bonus;
            if (bonus) this.events.push({type: 'stamp', x: c.x, y: c.y, amount: bonus});
            c.hits |= (1 << i);
          }
        }
        this.drive(c, row, i, x);
      }
      c.vx = clamp(c.vx, -590, 590);
      c.vy = clamp(c.vy, -420, 850);
      if (c.y + halfHeight(c) >= GRIND) {
        coins.splice(j, 1);
        this.credit(c.worth);
        this.state.progress += c.count;
        this.state.collected += c.count;
        this.events.push({type: 'grind', x: c.x, amount: c.worth, kind: c.kind});
      }
    }

    while (this.state.progress >= this.goal) {
      this.state.progress -= this.goal;
      this.state.stage++;
      this.setBoard();
      // In-flight coins are carried over. Each height can only stamp a coin once.
      for (const c of coins) {
        c.floor = -1;
        for (const row of this.board.rows) {
          if (slot(row,c.x) < row.width && c.y > row.y-halfHeight(c) && c.y < row.y+45) {
            c.y = row.y - halfHeight(c);
          }
        }
      }
      this.events.push({type: 'stage', stage: this.state.stage});
    }
  }

  drive(c, row, i, x) {
    const speed = this.speed(i), phase = this.phase[i], dir = row.dir;
    const resting = c.floor === i;
    if (row.type === 'belt') {
      if (resting) {
        c.vx += (dir * 255 * speed - c.vx) * 0.18;
        c.spin += (c.vx / R * (0.55 - c.flat*.52) - c.spin) * 0.18;
      }
      return;
    }

    if (resting) {
      c.vx *= 0.956;
      c.spin = c.vx/R;
    }
    if (row.type === 'punch') {
      if (c.y < row.y - 49) return;
      const front = punchX(row.width, phase);
      // The scissor linkage is behind the coins. A coin that lands behind an
      // extended glove stays on the shelf until the next outward stroke.
      if (phase < .23 && x >= front - 24 && x < front + R) {
        c.x = slot(row, Math.min(x + 24, front + R));
        c.vx = dir * Math.max(365, dir*c.vx);
        if (resting) {
          c.vy = -85;
          c.spin = -dir * 7;
        }
      } else if (x < 65 + R) {
        c.x = slot(row, Math.min(x + 5, 65 + R));
        c.vx = dir * Math.max(85, dir*c.vx);
      }
    } else {
      if (x < 45+R) {
        c.x = slot(row, Math.min(x + 5, 45+R));
        c.vx = dir * 50;
      }
      if (row.type === 'fan') {
        const wind = (phase < 0.43 ? 1 : 0.14) * speed;
        c.vx += dir * 33 * wind;
        c.spin += dir * 0.35 * wind;
      } else if (phase < 0.24 && resting && dir*c.vx < 180) {
        c.vx = dir * (340 + 45*speed);
        c.vy = -285;
        c.spin = -dir * 9;
      }
    }
  }
}

export const PERIOD = {belt: 1, punch: 1.45, fan: 1.2, speaker: 1.31};
export function punchX(width, phase) {
  const reach = phase < 0.2 ? 1 - (1 - phase / 0.2)**2
    : phase < 0.23 ? 1 : Math.max(0, 1 - (phase-0.23)/0.35) ** 2;
  return 65 + (width - 72) * reach;
}
