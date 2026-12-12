// Starfall runs at fixed ticks. The camera and particle clock never feed back into the puzzle.
import { Body, Box, Vec3, World } from '../vendor/cannon-es.js'

export const HZ = 90
export const RADIUS = 2.48
export const targets = new Set(['wood', 'spark', 'link'])
export const treasures = new Set(['star', 'bell'])
const G = 23
const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

// Distance from a fuse to the edge of a block, including when a beam has tilted.
export function reaches(source, other) {
  const local = other.body.pointToLocalFrame(source.body.position)
  const { w, h, d } = other
  return Math.hypot(Math.max(0, Math.abs(local.x) - w / 2),
    Math.max(0, Math.abs(local.y) - h / 2), Math.max(0, Math.abs(local.z) - d / 2)) < RADIUS
}

export class Table {
  constructor(level) {
    this.level = level
    const world = this.world = new World({ gravity: new Vec3(0, -G, 0), allowSleep: true })
    world.defaultContactMaterial.friction = 0.54
    world.defaultContactMaterial.restitution = 0.03
    world.solver.iterations = 14
    this.ground = new Body({ shape: new Box(new Vec3(50, 1, 50)), position: new Vec3(0, -1, 0) })
    world.addBody(this.ground)
    // Contain rebounds within the gilt rim, including in a narrow phone view.
    for (const sign of [-1, 1]) {
      world.addBody(new Body({ shape: new Box(new Vec3(1, 16, 7)),
        position: new Vec3(sign * (level.width / 2 + 1.36), 0, 0) }))
      world.addBody(new Body({ shape: new Box(new Vec3(10, 16, 1)),
        position: new Vec3(0, 0, sign * 4.94) }))
    }
    this.pieces = level.pieces.map((spec, id) => {
      const { kind, x, y, z, w, h, d } = spec
      const body = new Body({
        mass: kind === 'post' || spec.fixed ? 0 : Math.max(0.58, w * h * d * 0.54),
        position: new Vec3(x, y, z), shape: new Box(new Vec3(w / 2, h / 2, d / 2)),
        sleepSpeedLimit: 0.11, sleepTimeLimit: 0.25, angularDamping: 0.32, linearDamping: 0.12,
      })
      world.addBody(body)
      body.sleep()
      return { ...spec, id, body, home: body.position.clone(), gone: false, scored: false }
    })
    this.total = this.pieces.filter(p => treasures.has(p.kind)).length
    this.collected = this.shots = this.bursts = this.longest = this.tick = 0
    this.up = this.busy = this.won = this.disturbed = this.charged = this.spent = false
    this.loss = ''
    this.events = []
    this.queue = new Map()
  }

  get left() { return this.level.limit - this.shots }
  get canFlip() { return this.pieces.some(p => p.kind === 'bell' && !p.scored) }
  get canPlay() { return !this.won && !this.busy && !this.loss }
  get available() { return this.pieces.filter(p => targets.has(p.kind) && !p.gone) }
  get perfect() {
    const { par, bonus } = this.level
    return this.won && this.shots <= par && !this.disturbed &&
      (bonus !== 'quiet' || !this.bursts) &&
      (bonus !== 'all' || !this.pieces.some(p => p.kind === 'spark' && !p.gone))
  }

  // Both the reticle and the shot use this graph. A moving fuse can still fall out of reach.
  neighbours(source, powered = false) {
    if (source.kind === 'link') return this.available.filter(p => p.kind === 'link' && p !== source)
    if (source.kind !== 'spark' && !powered) return []
    return this.available.filter(p => p !== source && reaches(source, p))
  }

  preview(target) {
    const seen = new Set([target])
    for (const p of seen) {
      const powered = this.charged && p === target && p.kind === 'wood'
      for (const other of this.neighbours(p, powered)) seen.add(other)
    }
    return seen
  }

  start(id) {
    if (!this.canPlay) return false
    if (id === 'flip') {
      if (!this.canFlip) return false
      this.up = !this.up
      this.events.push({ type: 'flip', up: this.up })
    } else {
      const boosted = typeof id === 'string' && id.startsWith('sun:')
      const piece = this.pieces[boosted ? id.slice(4) : id]
      if (!piece || piece.gone || !targets.has(piece.kind)) return false
      if (boosted) {
        if (!this.level.sun || this.spent || piece.kind !== 'wood') return false
        this.spent = true
        piece.kind = 'spark'
      }
      this.charged = false
      this.queue.set(piece, 0)
    }
    this.busy = true
    this.shots++
    this.chain = this.tick = 0
    this.previous = this.collected
    for (const p of this.pieces) if (!p.gone && p.body.mass) p.body.wakeUp()
    return true
  }

  pop(p) {
    this.queue.delete(p)
    const spark = p.kind === 'spark'
    if (spark) this.bursts++
    for (const other of this.neighbours(p)) {
      if (!this.queue.has(other)) this.queue.set(other, this.tick + (other.kind === 'spark' ? 13 : 6))
    }
    const at = p.body.position
    this.chain++
    this.longest = Math.max(this.chain, this.longest)
    this.events.push({ type: 'pop', p, count: this.chain })
    this.remove(p)

    for (const other of this.pieces) {
      if (other.gone || !other.body.mass) continue
      const body = other.body
      const b = body.position
      const onTop = Math.abs(b.x - at.x) < (p.w + other.w) / 2 && Math.abs(b.y - at.y - (p.h + other.h) / 2) < 0.1
      if (spark && reaches(p, other)) {
        // The orange toy sends its neighbours up and out. The bell has a weighted clapper.
        const force = other.kind === 'bell' ? 0.28 : 1
        body.velocity.x += force * (b.x - at.x) * 2
        body.velocity.y += 3.6 * force
        body.velocity.z += (2 + (other.id % 3)) * force
        body.angularVelocity.set(2 * force, 1.8 * force, (b.x - at.x) * force)
      } else if (onTop && other.kind !== 'bell') {
        // The centre of the blow is slightly below the lip. Unsupported stacks tumble towards the player.
        body.velocity.z += 5.2
        body.angularVelocity.x += 3.2
      }
    }
  }

  remove(p) {
    p.gone = true
    this.world.removeBody(p.body)
  }

  score(p, basket) {
    if (p.order && p.order !== this.collected + 1) {
      if (!this.loss) {
        this.loss = p.order + ' arrived before ' + (this.collected + 1)
        this.events.push({ type: 'early', p })
      }
      this.remove(p)
      return
    }
    p.scored = true
    this.collected++
    this.events.push({ type: 'score', p, basket, number: this.collected })
    // A collected star must not become a new support under the next one.
    this.remove(p)
  }

  step() {
    if (!this.busy) return
    for (const [piece, when] of this.queue) if (this.tick >= when) this.pop(piece)
    for (const p of this.pieces) {
      if (p.gone || p.kind !== 'bell') continue
      // Only bells respond to the polarity switch.
      if (this.up) p.body.force.y += 2 * G * p.body.mass
    }
    this.world.step(1 / HZ)
    this.tick++
    let moving = false
    const arrivals = []
    for (const p of this.pieces) {
      if (p.gone) continue
      const { body, kind } = p
      const b = body.position
      if (body.mass && body.sleepState !== Body.SLEEPING) moving = true
      if ((kind === 'cat' || kind === 'moon') &&
          (length(b, p.home) > 0.28 || Math.abs(body.quaternion.w) < 0.968)) {
        if (kind === 'cat' && !this.loss) {
          this.loss = 'Pip woke up!'
          this.events.push({ type: 'wake', p })
        }
        if (kind === 'moon' && !this.disturbed) {
          this.disturbed = true
          this.events.push({ type: 'moon', p })
        }
      }
      if (kind === 'star' && !p.scored && this.world.contacts.some(c =>
        (c.bi === body && c.bj === this.ground) || (c.bj === body && c.bi === this.ground))) {
        arrivals.push({ p })
      }
      if (kind === 'bell') {
        const basket = this.level.baskets.find(basket =>
          !this.caught?.has(basket) && Math.abs(b.x - basket.x) < 1.02 && Math.abs(b.z) < 1.18 &&
          (basket.top ? b.y >= basket.y - 0.4 : b.y <= basket.y + 0.4))
        if (basket) {
          this.caught ??= new Set()
          this.caught.add(basket)
          arrivals.push({ p, basket })
        } else if (b.y > this.level.height + 1.5 && !this.loss) this.loss = 'The bell missed its basket'
      }
    }
    // A photo finish inside the same 1/90 second counts as a tie.
    if (this.level.ordered) arrivals.sort((a, b) => a.p.order - b.p.order)
    for (const { p, basket } of arrivals) this.score(p, basket)
    // A slow wobble is allowed to resolve. No turn consumes real time while the map is open.
    if (!this.queue.size && ((!moving && this.tick >= 35) || this.tick >= 252 || (this.loss && this.tick >= 86))) {
      this.busy = false
      if (!this.loss && this.collected === this.total) this.won = true
      if (!this.loss && !this.won && !this.left) {
        this.loss = this.canFlip ? 'A bell is still loose' : 'Stars still off the table'
      }
      if (!this.won && !this.loss && !this.available.length && !this.canFlip) this.loss = 'No supports left'
      this.events.push({ type: 'end', gain: this.collected - this.previous, chain: this.chain })
    }
  }
}

// Reconstruct an earlier decision point with the exact same tick boundaries.
export function replay(level, history) {
  const table = new Table(level)
  for (const id of history) {
    if (!table.start(id)) throw new Error('Invalid turn ' + id + ' in ' + level.name)
    while (table.busy) table.step()
    table.events.length = 0
  }
  return table
}
