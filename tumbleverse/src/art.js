// Hand-drawn toy faces in local coordinates. The renderer aligns them with the rigid bodies.
export const ink = '#242054'
export function disk(c, x, y, r, fill, line, width = 1, h = r) {
  c.beginPath()
  c.ellipse(x, y, r, h, 0, 0, Math.PI * 2)
  paint(c, fill, line, width)
}
export function paint(c, fill, line, width = 1) {
  if (fill) { c.fillStyle = fill; c.fill() }
  if (line) { c.lineWidth = width; c.strokeStyle = line; c.stroke() }
}
export function round(c, x, y, w, h, r, fill, line, width = 1) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  paint(c, fill, line, width)
}
export function path(c, points, fill, line, width = 1) {
  c.beginPath()
  for (const [i, p] of points.entries()) {
    if (!i) c.moveTo(...p)
    else if (p.length === 2) c.lineTo(...p)
    else if (p.length === 4) c.quadraticCurveTo(...p)
    else c.bezierCurveTo(...p)
  }
  paint(c, fill, line, width)
}
export function sheen(c, x1, y1, x2, y2, ...stops) {
  const gradient = c.createLinearGradient(x1, y1, x2, y2)
  stops.forEach((stop, i) => gradient.addColorStop(i / (stops.length - 1), stop))
  return gradient
}
export function star(c, x, y, r, fill, line, w, n = 5, inner = 0.54) {
  const pts = []
  for (let i = 0; i <= 2 * n; i++) {
    const a = i * Math.PI / n
    const d = i % 2 ? r * inner : r
    pts.push([x + Math.sin(a) * d, y - Math.cos(a) * d])
  }
  path(c, pts, fill, line, w)
}

function bow(c) {
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    path(c, [[0, 0], [11, 8], [26, 29], [15, 27], [12, 36], [-1, 8]], '#fff0c2', '#a21663', 3)
    path(c, [[0, 0], [28, -38, 38, -22, 34, 3], [32, 27, 9, 7, 0, 0]], '#fff6d7', '#99114b', 3)
    path(c, [[7, 0], [32, -22, 27, 14, 7, 0]], '#ed749f')
    c.restore()
  }
  disk(c, 0, 0, 10, '#ffcc36', '#ad344c', 3)
  disk(c, -2, -3, 4, '#fffbe9')
}

export function badge(c, kind, scored) {
  if (kind === 'star') {
    disk(c, 0, 1, 39, scored ? '#188378' : '#c51e48', '#fff3bd', 3)
    star(c, 0, 3, 32, '#98193a', '#98193a', 5)
    star(c, 0, 0, 32, sheen(c, 0, -25, 0, 32, '#ffffcb', '#ffda13', '#ff9726'), '#fffcda', 4)
    path(c, [[-13, -6], [-6, -6], [0, -19]], null, '#fff', 3)
  } else if (kind === 'link') {
    bow(c)
  } else if (kind === 'spark') {
    star(c, 0, 0, 39, '#fff4ad', '#c93c22', 3, 10, 0.71)
    disk(c, 0, 0, 19, '#ff6525', '#e15117', 2)
    star(c, 0, 0, 15, '#fffde4', null, 0, 4, 0.4)
  } else if (kind === 'moon') {
    disk(c, 0, 0, 39, '#5632b9', '#e2baff', 3)
    path(c, [[9, -26], [-38, -30, -37, 31, 5, 27], [18, 26, 28, 11, 28, 5],
      [0, 16, -14, -9, 9, -26]], '#fff5aa', '#fff', 2)
    star(c, 15, -11, 10, '#fff', null, 1, 4, 0.34)
  }
}

export function pip(c, awake, t) {
  const blush = '#ff9d9e', glaze = sheen(c, -34, -48, 30, 43, '#fff', '#fffbec', '#efdbf8', '#b2b6f0')
  disk(c, 0, 49, 41, '#42247155', null, 1, 8)
  path(c, [[20, 30], [54, 42, 57, 13, 45, 10]], null, ink, 18)
  path(c, [[20, 30], [54, 42, 57, 13, 45, 10]], null, '#ffc365', 12)
  disk(c, 0, 18, 34, glaze, ink, 4, 32)
  round(c, -32, 9, 64, 12, 5, '#fc4562', ink, 3)
  disk(c, 0, 25, 9, '#ffcb3e', '#a74527', 2)
  disk(c, 0, 27, 3, '#744340')
  c.save()
  c.translate(0, awake ? -6 : 1.8 * Math.sin(t * 2.7))
  path(c, [[-38, -14], [-45, -63, -40, -71, -15, -46], [0, -50, 15, -46],
    [40, -71, 45, -63, 38, -14], [46, 23, -46, 23, -38, -14]], glaze, ink, 4)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    path(c, [[25, -41], [35, -53, 37, -55, 33, -34]], blush)
    disk(c, 27, -9, 7, blush, null, 1, 4)
    if (awake) {
      disk(c, 17, -19, 6, ink, null, 1, 8)
      disk(c, 15, -22, 2.2, '#fff')
    } else path(c, [[10, -19], [16, -12, 23, -19]], null, ink, 3.8)
    path(c, [[0, -10], [3, -5, 7, -9]], null, ink, 2.6)
    c.restore()
  }
  disk(c, 0, -13, 4, '#c85066', null, 0, 2.8)
  c.restore()
  for (const s of [-1, 1]) disk(c, 19 * s, 42, 13, glaze, ink, 3, 9)
  c.font = '700 28px Fredoka, sans-serif'
  c.fillStyle = '#fff'
  c.strokeStyle = ink
  c.lineWidth = 6
  const sym = awake ? '!' : 'z'
  c.strokeText(sym, 52, Math.sin(2 * t) * 4 - 42)
  c.fillText(sym, 52, Math.sin(2 * t) * 4 - 42)
}

// A brass handbell with a glass clapper.
export function brass(c) {
  const gold = sheen(c, -38, 0, 38, 0, '#fb8523', '#fff79c', '#ffc21d', '#e5771d')
  disk(c, 0, -39, 13, gold, ink, 4)
  disk(c, 0, -39, 5, '#a04d3e')
  disk(c, 0, 34, 13, '#f85153', ink, 4)
  path(c, [[-41, 24], [-24, 11, -37, -33, 0, -33], [37, -33, 24, 11, 41, 24], [-41, 24]], gold, ink, 4)
  round(c, -44, 17, 88, 15, 7, gold, ink, 4)
  path(c, [[-20, -5], [-17, -17, -11, -19]], null, '#fffde7', 5)
  star(c, 7, -4, 12, '#fffbc4', '#dc7023', 1.6, 4, 0.43)
}
export function basket(c, caught) {
  const rim = sheen(c, -100, 0, 100, 0, '#994116', '#ffd163', '#fff0a5', '#f69b30', '#993122')
  disk(c, 0, -8, 94, '#803819', ink, 5, 17)
  path(c, [[-89, -5], [-74, 34], [-58, 47, 59, 47, 74, 34], [89, -5]], '#e79032', ink, 5)
  for (let i = -60; i <= 60; i += 20) path(c, [[i, 2], [i * 0.84, 34]], null, '#aa5026', 5)
  path(c, [[-74, 18], [0, 28, 74, 18]], null, '#fff08e', 5)
  round(c, -99, -14, 198, 20, 8, rim, ink, 4)
  disk(c, 0, 11, 21, caught ? '#2ad99e' : '#fe4749', ink, 3)
  if (caught) path(c, [[-10, 10], [-1, 19], [12, 1]], null, 'white', 6)
  else star(c, 0, 12, 15, '#fff6a7', null, 0, 4, 0.5)
}

export function cannon(c, x, y, scale, angle, kick) {
  const trim = sheen(c, -30, 0, 30, 0, '#c45a11', '#ffbd13', '#fffba2', '#ffa411', '#f87e07')
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  disk(c, 0, 17, 69, '#262067', ink, 5, 22)
  disk(c, 0, 11, 68, '#ffc921', ink, 3, 22)
  disk(c, 0, 8, 52, '#5136c7', ink, 3, 18)
  round(c, -40, -20, 80, 36, 12, '#3057e5', ink, 4)
  c.save()
  c.rotate(angle)
  c.translate(0, kick * 11)
  round(c, -22, -64, 44, 55, 9, sheen(c, -22, 0, 22, 0, '#1845b5', '#458ffd', '#314eda', '#151580'), ink, 4)
  round(c, -31, -69, 62, 16, 7, trim, ink, 3.5)
  star(c, 0, -42, 11, '#ffda38', '#ffed81', 2)
  round(c, -30, -31, 60, 20, 10, trim, ink, 3.5)
  disk(c, 0, -7, 28, sheen(c, -21, -28, 12, 23, '#ffb285', '#ff4542', '#b40c4b'), ink, 4)
  disk(c, -9, -17, 8, '#ffffffad', null, 0, 4)
  c.restore()
  for (const i of [-1, 1]) disk(c, i * 37, -8, 9, trim, ink, 3)
  c.restore()
}
