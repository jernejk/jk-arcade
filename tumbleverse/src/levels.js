// Layouts are drawn from the tabletop upwards. All measurements are in toy blocks.
// A shelf is pinned to the scenery. A beam is loose. Pink bows pull every other bow.
const box = (kind, x, bottom, w, h, fixed = false, d = 1.25, z = 0) =>
  ({ kind, x, y: bottom + h / 2, z, w, h, d, fixed })
const star = (x, y) => box('star', x, y, 1.18, 1.18)
const bell = (x, y) => box('bell', x, y, 1, 1.08)
const cat = (x, y) => box('cat', x, y, 1, 1.22)
const moon = (x, y) => box('moon', x, y, 0.95, 1)
const leg = (x, h, bottom = 0, kind = 'wood', w = 1.18) => box(kind, x, bottom, w, h)
const post = (x, h, w = 1.28) => leg(x, h, 0, 'post', w)
const beam = (x, y, w, kind = 'wood') => box(kind, x, y, w, 0.77)
const shelf = (x, y, w, kind = 'wood') => box(kind, x, y, w, 0.85, true)
const spark = (x, y = 0) => box('spark', x, y, 1.1, 1.1)
const high = (x, y = 6.6) => ({ x, y, top: true })
const low = x => ({ x, y: 0.28, top: false })
const perch = (x, h = 1.5) => [post(x, h), cat(x, h)]
const nest = (x, h = 1.5) => [leg(x, h), moon(x, h)]
const tower = (x, h, kind = 'wood') => [leg(x, h, 0, kind, 1.35), star(x, h)]
const arch = (x, h, kind = 'wood') => [leg(x - 1, h), leg(x + 1, h), beam(x, h, 3.62, kind)]
const twins = (x, h) => [star(x - 0.86, h), star(x + 0.86, h)]
const spire = (x, rows, hue = 'wood') => [
  ...Array.from({ length: rows }, (_, i) => leg(x, 1, i, i === rows - 1 ? hue : 'wood', 1.46)),
  star(x, rows),
]

export const regions = [
  { name: 'Clover court', sky: 'meadow', colour: '#67d89e' },
  { name: 'Fuse canyon', sky: 'canyon', colour: '#ffaf61' },
  { name: 'Inverted isles', sky: 'ice', colour: '#5edbff' },
  { name: 'Moonlit circus', sky: 'space', colour: '#bc94ff' },
  { name: 'Sunball citadel', sky: 'mars', colour: '#ffcf64' },
]

function act(name, limit, par, intro, hint, pieces, { bonus, baskets = [] } = {}) {
  const height = Math.max(5.8, ...pieces.map(p => p.y + p.h / 2), ...baskets.map(b => b.y + 0.5))
  const width = Math.max(3.9, ...pieces.map(p => Math.abs(p.x) + p.w / 2)) * 2
  return { name, limit, par, intro, hint, pieces, baskets, bonus, width, height }
}

export const levels = [
  act('First fall', 3, 1, 'Tap a blue beam to knock it out.', 'Try the long beam just under both stars.',
    [...arch(0, 2.5), ...twins(0, 3.27)]),

  act('Soft paws', 3, 2, 'Leave the little cat fast asleep.', 'The two outside legs can go. Leave the middle one.',
    [...tower(-2.35, 2.25), leg(0, 3.5), cat(0, 3.5), ...tower(2.35, 3.05)]),

  act('Three storeys', 3, 2, 'Stars count when they touch the table.', 'Try the top beam first, then take out the middle.',
    [...arch(0, 2.08), ...twins(0, 2.85), beam(0, 4.03, 3.35), star(0, 4.8)]),

  act('Pull a thread', 2, 1, 'Pink bows pop together.', 'The two pink legs share a thread. Pop either one.',
    [...tower(-2.48, 3.15, 'link'), ...perch(0, 2), ...tower(2.48, 1.9, 'link')]),

  act('The loose end', 3, 2, 'Check the other end of a thread first.', 'One bow holds Pip up. Shoot the blue plank and the right leg.',
    [leg(-2.5, 1.7, 0, 'link'), beam(-2.5, 1.7, 2.3), star(-2.5, 2.47),
      leg(0, 3.65, 0, 'link'), cat(0, 3.65), ...tower(2.5, 2.82)]),

  act('Curtain call', 3, 2, 'A still moon earns the comet medal.', 'Pluck both pink lintels. The centre has its own blue support.',
    [leg(-3.1, 2.35), beam(-3.1, 2.35, 2.2, 'link'), star(-3.1, 3.12), ...nest(-1.28, 1.55),
      ...tower(0.48, 4.1), ...perch(2.03, 1.2), leg(3.65, 2.2, 0, 'link'), star(3.65, 2.2)]),

  act('Sunburst', 3, 1, 'Hold an orange sun to see its reach.', 'The middle sun can throw both stars clear.',
    [...tower(-1.86, 2.42), spark(0), ...tower(1.86, 2.42)]),

  act('Cross the gap', 2, 1, 'One spark can light another.', 'The two suns can reach each other across the gap.',
    [...tower(-3.6, 2.3), post(-1.28, 1.3), spark(-1.28, 1.3), spark(1.28), ...tower(3.6, 3.95)]),

  act('Quiet please', 3, 2, 'Sparks can wake Pip through a wall.', 'The two long blue blocks are safe. Skip the sun for a comet.',
    [...tower(-2.3, 3.4), spark(-0.88), ...perch(0.6, 1.1), ...tower(2.44, 2.44)], { bonus: 'quiet' }),

  act('Signal fire', 2, 1, 'An orange sun can tug a pink bow.', 'The left sun reaches the first bow. Follow the thread.',
    [...tower(-3.8, 3.55), spark(-2), ...tower(-0.2, 2.4, 'link'), ...perch(1.58, 3.35),
      ...tower(3.44, 1.8, 'link')], { bonus: 'all' }),

  act('Paper moon', 3, 2, 'Can you keep the moon still as well?', 'Start with the left sun. Go around the right sun.',
    [...tower(-4.1, 2.3), spark(-2.44), ...tower(-0.86, 3.8), ...nest(0.86, 2.35),
      spark(2.54), ...tower(4.08, 1.5)]),

  act('Fireworks', 2, 1, 'The whole skyline in a single chain.', 'Start at the middle sun. Watch the chain run out to both sides.',
    [...tower(-4.4, 2.62), spark(-2.93), leg(-1.48, 2.5, 0, 'link'), star(-1.48, 2.5),
      spark(0), leg(1.46, 2.5, 0, 'link'), star(1.46, 2.5),
      spark(2.93), ...tower(4.4, 2.62)], { bonus: 'all' }),

  act('Up is home', 3, 2, 'Clear the gate, then flip the bell up.', 'Shoot the blue gate with the two pins. Flip only affects bells.',
    [post(0, 1.18, 2), bell(0, 1.18), shelf(0, 3.75, 2.65), ...perch(-2.64), ...nest(2.64)], { baskets: [high(0)] }),

  act('Downbeat', 3, 2, 'This basket opens upwards.', 'Remove the two blue shelves. Let the bell drop on its own.',
    [shelf(-1.8, 1.85, 2.3), shelf(-1.8, 3.95, 2.3), bell(-1.8, 4.8),
      leg(1.38, 3.5, 0, 'link'), cat(1.38, 3.5), ...nest(3.2)], { baskets: [low(-1.8)] }),

  act('Counterpoint', 3, 2, 'One thread, two directions.', 'Clear both pink gates before changing gravity.',
    [shelf(-2.42, 3.45, 2.25, 'link'), bell(-2.42, 4.3), ...perch(0, 2.3),
      post(2.42, 0.83), bell(2.42, 0.83), shelf(2.42, 3.15, 2.28, 'link')], { baskets: [low(-2.42), high(2.42)] }),

  act('Mousetrap', 4, 3, 'Bells rise. Stars always fall.', 'Pip shares the pink thread. The narrow upper blue shelf is the safe route.',
    [post(-2.5, 1.25), bell(-2.5, 1.25), shelf(-2.5, 3.27, 2.4),
      leg(-0.45, 3.35, 0, 'link'), cat(-0.45, 3.35), leg(2.2, 2.2, 0, 'link'),
      beam(2.2, 2.2, 3.05), ...twins(2.2, 2.97)], { baskets: [high(-2.5)] }),

  act('Two for tea', 3, 2, 'Find a spark that can open both gates.', 'The higher sun reaches both blue shelves and misses the moon.',
    [post(-2.18, 0.92), bell(-2.18, 0.92), shelf(-2.18, 4.22, 2.4),
      post(0, 3.72), spark(0, 3.72), post(2.18, 1.16), bell(2.18, 1.16), shelf(2.18, 4.22, 2.4),
      ...nest(-3.99, 2.3), spark(3.98)], { baskets: [high(-2.18), high(2.18)] }),

  act('The carillon', 4, 3, 'Catch the low bell before you flip.', 'First free the lower basket, then the pink gates. Let the stars fall.',
    [shelf(-3.48, 2.1, 2.2), shelf(-3.48, 4.12, 2.2, 'link'), bell(-3.48, 4.97),
      ...tower(-1.14, 3.3, 'link'), ...perch(0.65, 1.9),
      post(3.05, 1.1), bell(3.05, 1.1), shelf(3.05, 3.8, 2.45, 'link')], { baskets: [high(3.05), low(-3.48)] }),

  act('Sleeping giant', 3, 2, 'Every bow hides a consequence.', 'Avoid the pink legs. Remove the blue beam on each side.',
    [leg(-2.95, 2.5, 0, 'link'), beam(-2.95, 2.5, 3.3), ...twins(-2.95, 3.27),
      leg(0, 4.3, 0, 'link'), cat(0, 4.3), leg(2.95, 2.5, 0, 'link'), beam(2.95, 2.5, 3.3), ...twins(2.95, 3.27)]),

  act('The quiet side', 3, 2, 'Pop the skyline without waking Pip.', 'A sun under the cat is too close. Try the other side, then the far left.',
    [...tower(-4.1, 2), spark(-2.64), ...perch(-1.23, 1.28),
      ...tower(0.8, 2.6), post(2.35, 1.15), spark(2.35, 1.15), ...tower(4.05, 4.1)]),

  act('Eclipse', 3, 2, 'Can one thread save the moon?', 'A sun will shake the moon. Take the blue crossbar and the pink legs.',
    [...tower(-3.9, 2.4, 'link'), spark(-2.33), ...nest(-0.81, 1.6),
      leg(1, 3.7), beam(1, 3.7, 2.5), star(1, 4.47), ...tower(3.8, 2.4, 'link')], { bonus: 'quiet' }),

  act('Split decision', 3, 2, 'The top gates must go. Leave the feet.', 'Use the high sun to release both bells. The low sun hits Pip.',
    [shelf(-2.18, 4.14, 2.34), bell(-2.18, 4.99), post(0, 3.64), spark(0, 3.64),
      post(2.17, 0.9), bell(2.17, 0.9), shelf(2.17, 4.14, 2.36), spark(3.57), ...perch(4.98, 1)],
    { baskets: [low(-2.18), high(2.17)] }),

  act('Last train', 4, 3, 'Let the falling bell lead the way.', 'Remove the low shelf. The left sun frees two stars and pulls the upper bow.',
    [...tower(-4.2, 3.62), spark(-2.72), ...tower(-1.27, 2.38, 'link'),
      shelf(0.96, 2.86, 2.04), bell(0.96, 3.71), post(3.65, 1.5), bell(3.65, 1.5), shelf(3.65, 4, 2.45, 'link')],
    { baskets: [low(0.96), high(3.65)], bonus: 'all' }),

  act('A sky full of stars', 4, 3, 'Let Pip sleep through the show.', 'Light the left sun. Keep the middle quiet and cut the far right beam. Flip last.',
    [...tower(-5.15, 2.62), spark(-3.68), ...tower(-2.25, 3.58, 'link'),
      post(0, 0.9), bell(0, 0.9), shelf(0, 4.2, 2.45, 'link'),
      leg(1.7, 2.5), cat(1.7, 2.5), spark(3.03), leg(4.78, 2.5), beam(4.78, 2.5, 3.25), ...twins(4.78, 3.27)],
    { baskets: [high(0)] }),

  act('Sunball school', 3, 1, 'Choose Sunball, then turn one blue block into a sun.',
    'Charge the centre tower near its middle. Hold to preview your blast.',
    [...spire(-2, 3), ...spire(0, 5), ...spire(2, 3)]),

  act('The parapet', 3, 2, 'Pick a side for your one Sunball.',
    'Level the close pair together. Take the last star from just underneath.',
    [...spire(-3.68, 4), ...spire(-1.83, 5), ...perch(0.58, 2.46), ...spire(3.13, 4)]),

  act('Needle and thread', 3, 1, 'Can you cross the courtyard in one shot?',
    'Try a high blast on the left. Reach the bow and stay above the cat.',
    [...spire(-4.25, 5), ...spire(-2.29, 5, 'link'), ...perch(0, 1.05),
      ...tower(2.06, 3.63, 'link'), ...tower(3.93, 2.4, 'link')]),

  act('Lunar library', 4, 2, 'A high blast can spare the moon.',
    'Two pink towers share a thread. The taller pair have a safe perch for a Sunball.',
    [...tower(-4.24, 2.7, 'link'), ...tower(-2.28, 4.4, 'link'), ...nest(-0.4, 1.04),
      ...spire(1.58, 5), ...spire(3.48, 5)]),

  act('Smuggler’s arch', 4, 3, 'The bows are a trap. Find another way in.',
    'Use a Sunball in the left pair. Take the right two blue beams separately.',
    [...spire(-4.78, 5), ...spire(-2.95, 4), leg(-0.57, 2.9, 0, 'link'), cat(-0.57, 2.9),
      leg(1.84, 2.7, 0, 'link'), beam(1.84, 2.7, 1.88), star(1.84, 3.47),
      leg(4.11, 3.6, 0, 'link'), beam(4.11, 3.6, 1.88), star(4.11, 4.37)]),

  act('The last sunrise', 3, 2, 'Five stars. One Sunball. Let Pip sleep.',
    'Take the high centre of the tall trio. Light the far sun separately.',
    [...spire(-5.18, 4), ...spire(-3.43, 5), ...spire(-1.68, 4), ...perch(0.1, 1.94),
      ...tower(2.02, 3.9), post(3.68, 1.8), spark(3.68, 1.8), ...tower(5.28, 3.05)], { bonus: 'all' }),
].map((level, index) => ({ ...level, index, sun: index >= 24, region: regions[Math.floor(index / 6)] }))

export function medal(level) {
  const rules = [level.par + (level.par === 1 ? ' move' : ' moves')]
  if (level.pieces.some(p => p.kind === 'moon')) rules.push('still moon')
  if (level.bonus === 'all') rules.push('light every sun')
  if (level.bonus === 'quiet') rules.push('no sparks')
  return rules.join(' + ')
}

// Alternate the two skills. In the citadel, one Sunball can clear the
// close trio. Decide whether the threads across the courtyard are safe.
function citadel(roll) {
  const side = roll(2) ? 1 : -1
  const trap = roll(2)
  const pieces = []
  for (let i = 1; i <= 3; i++) pieces.push(...spire(side * i * 1.83, 3 + roll(3)))
  const h = 1.5 + roll(4) * 0.62
  pieces.push(leg(0, h, 0, trap ? 'link' : 'wood'), cat(0, h))
  for (const i of [1, 2]) {
    const x = -side * i * 2.23
    const height = 1.4 + roll(6) * 0.51
    pieces.push(leg(x, height, 0, trap ? 'link' : 'wood'),
      beam(x, height, 1.98, trap ? 'wood' : 'link'), star(x, height + 0.77))
  }
  return { ...act('Sunset parade', 4, trap ? 3 : 2,
    'Check the colour under Pip before you shoot.',
    'Use your Sunball at the heart of the three towers. Cut the crossbars on the other side.',
    pieces), sun: true, region: regions[roll(regions.length)] }
}

// Sky theatre has four independent bays. The opposite gates cost a move.
// At least one high and one low bell, plus two variable bays. Pairing
// only the exit gates guarantees that the low bells can be freed first.
export function nightly(date) {
  const day = Math.floor(Date.parse(date + 'T00:00Z') / 86400000)
  let seed = Math.imul(day, 0x9e3779b9)
  const roll = n => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor(seed * n / 4294967296)
  }
  if (day % 2) return { ...citadel(roll), date }
  const slots = [-4.48, -2.24, 0, 2.24, 4.48]
  const pieces = [], baskets = []
  const take = () => slots.splice(roll(slots.length), 1)[0]
  const perchX = take()
  pieces.push(...(roll(2) ? nest : perch)(perchX, 1.5 + roll(4) * 0.55))
  const tied = 2 + roll(2)
  for (let i = 0; i < 4; i++) {
    const x = take()
    const up = i === 0 || (i > 1 && roll(2))
    const h = 1.52 + roll(6) * 0.29
    const kind = i < tied ? 'link' : 'wood'
    if (i > 1 && roll(2)) {
      pieces.push(...tower(x, h + 1 + roll(2), kind))
      continue
    }
    pieces.push(shelf(x, h, 1.94, up ? 'wood' : kind), bell(x, h + 0.85),
      shelf(x, h + 2.28, 1.94, up ? kind : 'wood'))
    baskets.push(up ? high(x, 7.1) : low(x))
  }
  const board = act('Sky theatre', 7 - tied, 6 - tied,
    'Free the low bells before you flip.', 'Open only the gates facing a basket. Pink bows open together. Flip last.',
    pieces, { baskets })
  return { ...board, date, region: { ...regions[3], sky: ['jupiter', 'moon', 'zen', 'station'][roll(4)] } }
}
