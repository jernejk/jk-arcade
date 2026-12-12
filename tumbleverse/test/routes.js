// Played via real inputs in the browser test. None of these routes ship in the game bundle.
export const routes = [
  [2], [0, 4], [5, 2], [0], [1, 5], [1, 5],
  [2], [3], [0, 5], [2], [2, 8], [2],
  [2, 'flip'], [0, 1], [0, 'flip'], [2, 6, 'flip'], [4, 'flip'], [0, 1, 'flip'],
  [1, 7], [0, 8], [0, 6], [3, 'flip'], [2, 5, 'flip'], [2, 12, 'flip'],
  ['sun:6'], ['sun:2', 15], ['sun:4'], [0, 'sun:10'], ['sun:2', 14, 17], ['sun:8', 21],
  [4, 0], [4, 2], [1, 5], [7, 2], [9, 0, 2], [12, 'sun:3'],
  [2, 'flip', 3], ['flip', 5, 'flip'], ['flip', 5, 'flip'],
  [3, 2, 'flip', 7], [7, 'flip', 2, 'flip'], [9, 'flip', 5, 0, 'flip'],
]

// Derive a legal solution from the visible supports, independent of the generator's RNG.
export function dailyRoute(level) {
  if (level.sun) {
    const charge = level.pieces.findIndex(p => Math.abs(p.x) === 3.66 && p.y === 2.5)
    const beams = level.pieces.map((p, i) => p.w === 1.98 ? i : -1).filter(i => i >= 0)
    return ['sun:' + charge, ...beams.slice(0, level.pieces[beams[0]].kind === 'link' ? 1 : 2)]
  }
  const actions = []
  let bows = false
  for (const goal of level.pieces.filter(p => ['star', 'bell'].includes(p.kind))) {
    const high = level.baskets.find(b => b.x === goal.x)?.top
    const id = level.pieces.findIndex(p => p.x === goal.x && (high ? p.y > goal.y : p.y < goal.y))
    if (level.pieces[id].kind === 'link') {
      if (bows) continue
      bows = true
    }
    actions.push(id)
  }
  return [...actions, 'flip']
}
