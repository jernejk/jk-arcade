import { Vec3 } from '../vendor/cannon-es.js'
import { RADIUS } from './physics.js'
import { ink, path, star, round, disk, sheen, pip, brass, basket, badge, cannon } from './art.js'

const colours = {
  wood: ['#1186e9', '#72edff', '#2540bb', '#123482'],
  star: ['#fd384e', '#ff9375', '#bd184c', '#8b143b'],
  lit: ['#0bc38d', '#b9ffb5', '#068484', '#075263'],
  spark: ['#ff841b', '#ffdd53', '#e34422', '#9c2526'],
  link: ['#f43191', '#ff91cb', '#af1762', '#821855'],
  moon: ['#9756fb', '#debaff', '#5f39c7', '#3f247d'],
  post: ['#6857a0', '#b9b7df', '#454078', '#252252'],
}

function panel(c, p, w, h, light, marked, focus, queued) {
  const k = p.scored ? 'lit' : p.kind
  const [base, hi, side, edge] = colours[k]
  const l = -w / 2, u = -h / 2, a = Math.min(w, h)
  const bevel = Math.min(a * 0.12, 9)
  round(c, l, u, w, h, bevel, light > 0.65 ? hi : side, focus ? '#ffffed' : edge, focus ? 4 : 2.1)
  round(c, l + 1.6, u + 1.8, w - 3.2, h - 4, bevel * 0.84,
    sheen(c, l, u, l + w * 0.22, -u, light > 0.2 ? hi : base, light > -0.2 ? base : side, side))
  if (queued) round(c, l, u, w, h, bevel, '#fff6bd88', '#fffa94', 3)
  if (!marked) return
  path(c, [[l + 5, u + 9], [l + 5, u + 4, l + 9, u + 4], [-l - 7, u + 4]], null, '#ffffff80', 1.9)
  if (p.kind === 'wood' || p.kind === 'post') {
    const upright = h > w
    c.save()
    if (upright) c.rotate(Math.PI / 2)
    const end = Math.max(w, h) / 2
    if (p.kind === 'wood') {
      for (let i = -1; i < 2; i++) {
        const y = i * a / 5
        path(c, [[-end + 10, y + 2], [-end * 0.4, y - 4, 0, y + 4, end - 10, y - 1]], null, '#19329244', 1.8)
      }
      for (const sign of [-1, 1]) {
        const x = sign * (end - a * 0.36)
        disk(c, x, 0, a * 0.135, p.fixed ? '#ffcd49' : '#2682c3', edge, 1.4)
        disk(c, x - 1, -1.4, a * 0.064, p.fixed ? '#fff' : '#91eaff')
      }
    } else {
      round(c, -end + 7, -a / 2 + 6, 2 * end - 14, a - 12, 3, '#302c64aa', '#c8bcf099', 1.6)
      for (let i = -end + 18; i < end - 11; i += 14) {
        path(c, [[i + 5, -a * 0.23], [i - 5, a * 0.23]], null, '#aba4e58c', 6)
      }
    }
    c.restore()
  } else {
    if (p.kind === 'link') {
      round(c, -a * 0.15, u + 1, a * 0.3, h - 2, 2, '#ffcab4', '#b5195b', 1.4)
      round(c, l + 1, -a * 0.12, w - 2, a * 0.24, 2, '#ffcab4', '#b5195b', 1.4)
    }
    c.scale(a / 100, a / 100)
    badge(c, p.kind, p.scored)
  }
}

// Three positive local axes for each face. Back faces are culled after projecting the basis.
const basis = [new Vec3(1, 0, 0), new Vec3(0, 1, 0), new Vec3(0, 0, 1)]
const faces = [[0, 1, 2], [2, 0, 1], [1, 2, 0]]

export class Scene {
  constructor(canvas) {
    this.canvas = canvas
    this.c = canvas.getContext('2d')
    this.motion = matchMedia('(prefers-reduced-motion: reduce)')
    this.bursts = []
    this.awards = []
    this.flight = null
    this.aim = null
    this.focus = null
    this.clock = this.kick = this.shake = 0
  }
  layout(w, h, top, bottom, level) {
    this.w = w
    this.h = h
    this.dpr = Math.min(devicePixelRatio || 1, 2)
    this.canvas.width = Math.round(w * this.dpr)
    this.canvas.height = Math.round(h * this.dpr)
    this.unit = Math.min(w / (level.width + 1.4), (h - top - bottom) / (level.height + 1.18), 108)
    this.cx = w / 2
    this.cy = top + (h - top - bottom) / 2 + (level.height - 1.2) * this.unit / 2
    this.hw = (level.width / 2 + 0.48) * this.unit
    this.base = h - bottom * 0.39
    this.gun = Math.min(bottom / 114, w / 620, 1.13)
    this.pitch = 0.19
    this.yaw = 0.125
  }
  project({ x, y, z = 0 }, delta = false) {
    const sx = Math.sin(this.yaw), cx = Math.cos(this.yaw)
    const sy = Math.sin(this.pitch), cy = Math.cos(this.pitch)
    const depth = sx * x + cx * z
    return { x: (x * cx - z * sx) * this.unit + (delta ? 0 : this.cx),
      y: (depth * sy - y * cy) * this.unit + (delta ? 0 : this.cy), depth: depth * cy + y * sy }
  }
  center(p) { return this.project(p.body.position) }
  pick(table, x, y) {
    let best = null, distance = Infinity
    // Project each oriented box to a screen rectangle, with a little margin for thumbs.
    for (const p of table.pieces) {
      if (p.gone || p.scored) continue
      const pt = this.center(p)
      const axis = basis.map(v => this.project(p.body.quaternion.vmult(v), true))
      const dims = [p.w, p.h, p.d]
      const spread = key => axis.reduce((sum, a, i) => sum + Math.abs(a[key]) * dims[i], 0) / 2
      const dx = Math.abs(pt.x - x), dy = Math.abs(pt.y - y)
      const gap = Math.hypot(Math.max(0, dx - spread('x')), Math.max(0, dy - spread('y')))
      if (gap > 10) continue
      const rank = gap * 40 + Math.hypot(dx / spread('x'), dy / spread('y')) - pt.depth * 0.08
      if (rank < distance) { distance = rank; best = p }
    }
    return best
  }
  burst(at, colour, big = false) {
    if (this.motion.matches) return
    this.bursts.push({ at: { x: at.x, y: at.y, z: at.z }, birth: this.clock, colour, big })
    this.shake = big ? 1 : 0.42
  }
  collect(piece) {
    if (piece.kind === 'star' && !this.motion.matches) this.awards.push({ piece, birth: this.clock })
  }
  table(level) {
    const { c, unit: u, cx: x, cy: y, hw: r } = this
    const h = u * 0.84
    c.save()
    c.translate(x, y)
    c.transform(1, 0.024, -0.126, 1, 0, 0)
    disk(c, 4, h + u * 0.52, r * 1.04, '#20104744', null, 0, h * 0.58)
    const side = sheen(c, -r, 0, r, 0, '#403371', '#6762b9', '#282150', '#6354b1', '#2c205f')
    round(c, -r, -h, r * 2, 2 * h + u * 0.56, h * 0.62, side, ink, 3)
    round(c, -r, -h, r * 2, 2 * h + u * 0.26, h * 0.62, '#ef8d21', ink, 2)
    round(c, -r, -h, r * 2, 2 * h + u * 0.14, h * 0.62, '#ffe273', '#863626', 2)
    round(c, -r, -h, r * 2, 2 * h, h * 0.58,
      sheen(c, 0, -h, 0, h, '#fffcd8', '#ffdf8b', '#fcb059'), '#fffbb4', 3)
    round(c, -r + 6, -h + 4, 2 * r - 12, 2 * h - 9, h * 0.48,
      sheen(c, 0, -h, 0, h, '#318aa7', '#53bdd1', '#7be7e3'), '#bf6b37', 2)
    c.setLineDash([5, 6])
    round(c, -r + 13, -h + 9, 2 * r - 26, 2 * h - 19, h * 0.45, null, '#ebffffb0', 1.4)
    c.setLineDash([])
    for (let i = 0; i < 11; i++) {
      const left = (i - 5) * r * 0.171
      disk(c, left, h + u * 0.398, u * 0.055, '#ffda5c', '#2d194d', 1.6)
    }
    c.restore()
    // Small polished brass corner posts anchor the stage.
    for (const sign of [-1, 1]) {
      const px = x + sign * (r - h * 0.31), py = y - h * 0.52 + sign * r * 0.024
      round(c, px - u * 0.1, py - u * 0.56, u * 0.2, u * 0.58, 4, '#fac334', ink, 2)
      disk(c, px, py - u * 0.53, u * 0.18, level.region.colour, ink, 2.2)
      disk(c, px - u * 0.04, py - u * 0.6, u * 0.05, '#fff')
    }
  }
  piece(p, focus, queued, awake) {
    const { c, unit: u } = this
    const pos = this.center(p)
    c.save()
    c.translate(pos.x, pos.y)
    if (p.kind === 'cat' || p.kind === 'bell') {
      const v = this.project(p.body.quaternion.vmult(basis[0]), true)
      c.rotate(Math.atan2(v.y, v.x))
      c.scale(u / 100, u / 100)
      if (p.kind === 'cat') pip(c, awake, this.clock)
      else brass(c)
    } else {
      const axes = basis.map(v => this.project(p.body.quaternion.vmult(v), true))
      const dims = [p.w, p.h, p.d]
      for (const [i, j, k] of faces) {
        const a = axes[i], b = axes[j], n = axes[k], side = Math.sign(n.depth)
        if (Math.abs(n.depth) < 0.01) continue
        c.save()
        c.transform(side * a.x / u, side * a.y / u, -b.x / u, -b.y / u,
          side * n.x * dims[k] / 2, side * n.y * dims[k] / 2)
        panel(c, p, dims[i] * u, dims[j] * u, (-n.y - n.x * 0.37) * side / u,
          k === 2 || p.kind === 'star', focus, queued)
        c.restore()
      }
    }
    c.restore()
  }
  effects() {
    const { c, clock, unit: u } = this
    this.bursts = this.bursts.filter(b => clock - b.birth < 0.84)
    for (const b of this.bursts) {
      const t = (clock - b.birth) / 0.84
      const pt = this.project(b.at)
      c.save()
      c.translate(pt.x, pt.y)
      c.globalAlpha = 1 - t * t
      if (t < 0.38) {
        disk(c, 0, 0, (0.15 + t * 2.5) * u, '#fffab656', '#fff', (1 - t * 2.6) * 8)
        star(c, 0, 0, u * (1 - t * 2.6), '#fffcc7', null, 1, 9, 0.45)
      }
      for (let i = 0; i < (b.big ? 30 : 14); i++) {
        c.save()
        const a = i * 2.39996
        const d = u * t * (1.1 + (i % 7) * 0.42) * (b.big ? 1.6 : 1)
        c.translate(Math.cos(a) * d, Math.sin(a) * d + u * (4.6 * t * t - 2.6 * t))
        c.rotate(a + t * 9)
        const r = u * (0.07 + 0.044 * Math.cos(i * 0.47))
        if (i % 4) round(c, -r, -r * 0.6, r * 2, r * 1.2, r / 3, i % 3 ? b.colour : '#ffde55', '#fff8', 1)
        else star(c, 0, 0, 2 * r, '#ffffdb', '#ffa748', 1, 4, 0.4)
        c.restore()
      }
      c.restore()
    }
    this.awards = this.awards.filter(item => clock - item.birth < 0.76)
    for (const { piece, birth } of this.awards) {
      const t = (clock - birth) / 0.76
      const from = this.center(piece)
      const lift = Math.max(0, (t - 0.22) / 0.78)
      const k = lift * lift
      const scale = 1 - 0.84 * lift
      const x = (this.cx - from.x) * k + Math.sin(lift * Math.PI) * u * (piece.id % 2 ? 1 : -1)
      const y = (this.goalY - from.y) * k - u * lift
      c.save()
      c.translate(x + from.x, y + from.y)
      c.scale(scale, scale)
      c.translate(-from.x, -from.y)
      this.piece(piece, false, false, false)
      c.restore()
    }
  }
  draw(table, seconds) {
    const { c, unit: u, w, h, dpr, flight } = this
    const still = this.motion.matches
    this.clock = seconds
    this.yaw = still ? 0.125 : 0.125 + Math.sin(seconds * 0.59) * 0.025
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.clearRect(0, 0, w, h)
    c.lineCap = c.lineJoin = 'round'
    c.save()
    c.translate(this.shake * Math.sin(seconds * 63) * 3, this.shake * Math.cos(seconds * 79) * 4)
    this.shake *= 0.78
    this.table(table.level)
    const focus = !table.busy && this.focus
    const highlight = focus && table.preview(focus)
    if (focus && (focus.kind === 'spark' || (table.charged && focus.kind === 'wood'))) {
      const pt = this.center(focus)
      c.setLineDash([8, 5])
      disk(c, pt.x, pt.y, RADIUS * u, '#ffab3740', '#fffbd5', 3)
      c.setLineDash([])
    }
    for (const b of table.level.baskets) {
      const pt = this.project(b)
      c.save()
      c.translate(pt.x, pt.y)
      c.scale(u / 100, (b.top ? -1 : 1) * u / 100)
      basket(c, table.caught?.has(b))
      c.restore()
    }
    const active = table.pieces.filter(p => !p.gone)
    for (const p of active) {
      const { x, y, z } = p.body.position
      const pt = this.project({ x, y: 0, z })
      if (Math.abs(z) < 4 && Math.abs(x) * u < this.hw)
        disk(c, pt.x, pt.y, u * p.w * 0.61, y - p.h / 2 < 0.12 ? '#1d245880' : '#29306b20', null, 1, u * 0.165)
    }
    const ties = active.filter(p => p.kind === 'link')
    if (ties.length > 1) {
      const pts = ties.map(p => this.center(p)).sort((a, b) => a.x - b.x)
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i]
        const line = [[a.x, a.y], [(a.x + b.x) / 2, Math.max(a.y, b.y) + 0.9 * u, b.x, b.y]]
        path(c, line, null, '#9b225a', 5)
        path(c, line, null, '#ffb2d5', 2.5)
      }
    }
    active.sort((a, b) => this.center(a).depth - this.center(b).depth)
    for (const p of active) {
      this.piece(p, focus === p, table.queue.has(p) || (highlight && p !== focus && highlight.has(p)),
        table.loss.startsWith('Pip'))
    }
    if (table.level.ordered) {
      // Keep each race number upright even while its block turns over.
      const r = Math.min(19, Math.max(9.5, .255 * u))
      c.save()
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '700 ' + Math.round(r * 1.56) + 'px Fredoka, sans-serif'
      for (const p of active) {
        if (!p.order) continue
        const at = this.center(p)
        const x = at.x + .39 * u, y = at.y - .36 * u
        const next = p.order === table.collected + 1
        if (next) disk(c, x, y, r + 3.5, ink, '#ffce21', 3.5)
        disk(c, x, y, r, next ? '#fff075' : ink, '#fff', 2)
        c.fillStyle = next ? ink : '#fff'
        c.fillText(p.order, x, y + .7)
      }
      c.restore()
    }
    this.effects()
    c.restore()

    const target = flight?.target || focus
    const pt = target ? this.center(target) : this.aim
    const angle = pt ? Math.atan2(pt.x - w / 2, Math.max(10, this.base - pt.y)) * 0.68 : 0
    const x = w / 2 + Math.sin(angle) * this.gun * 65, y = this.base - Math.cos(angle) * this.gun * 65
    if (pt && focus && !flight) {
      c.setLineDash([2, 11])
      path(c, [[x, y], [pt.x, pt.y]], null, '#fffefa', 4)
      c.setLineDash([])
      const r = Math.max(13, Math.min(25, u * 0.39))
      disk(c, pt.x, pt.y, r, null, ink, 5)
      disk(c, pt.x, pt.y, r, null, '#fff', 2.5)
      disk(c, pt.x, pt.y, 4, '#ffe537', ink, 2)
    }
    if (flight) {
      const t = flight.progress
      const tx = x + (pt.x - x) * t, ty = y + (pt.y - y) * t
      path(c, [[x, y], [tx, ty]], null, sheen(c, x, y, tx, ty, '#fff0', '#fffeca'), 6)
      disk(c, tx, ty, 13 - 5 * t, '#fc4558', ink, 2.5)
      disk(c, tx - 3, ty - 4, 3, '#fff')
    }
    cannon(c, w / 2, this.base, this.gun, angle, this.kick)
    if (table.charged) {
      star(c, x, y, 22 * this.gun, '#ffbd00', '#ffedba', 2, 10, 0.65)
      disk(c, x, y, 9 * this.gun, '#ff6b00')
    }
    this.kick *= 0.78
  }
}
export function colourOf(p) { return colours[p.kind]?.[0] || '#fff' }
