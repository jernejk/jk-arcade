// Vector Tide • Where a thing is that you can hear. Each of these makes a function (at, t, eye, s) that writes the point
// into `at`. t is the clock of the scenery, the one that moves the ferries and stands at 0 when motion is off, eye is the
// camera, and s says how many metres a story has come.
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x))

export const put = (at, x, y, z) => { at[0] = x; at[1] = y; at[2] = z }
export const spot = (x, y, z) => at => put(at, x, y, z)

// The nearest point of something long, from the first of these points to the last…
export const line = (...points) => (at, t, eye) => {
  let least = Infinity
  for (let i = 1; i < points.length; i++) {
    const [x, y, z] = points[i - 1], dx = points[i][0] - x, dy = points[i][1] - y, dz = points[i][2] - z
    const k = clamp(((eye.x - x) * dx + (eye.y - y) * dy + (eye.z - z) * dz) / (dx * dx + dy * dy + dz * dz))
    const px = x + k * dx, py = y + k * dy, pz = z + k * dz, d = Math.hypot(px - eye.x, py - eye.y, pz - eye.z)
    if (d < least) { least = d; put(at, px, py, pz) }
  }
}
// …of something round and flat…
export const disc = (x, y, z, r) => (at, t, eye) => {
  const dx = eye.x - x, dz = eye.z - z, k = Math.min(1, r / (Math.hypot(dx, dz) || 1))
  put(at, x + k * dx, y, z + k * dz)
}
// …and the nearest of several.
export const nearest = (...points) => (at, t, eye) => {
  let least = Infinity
  for (const [x, y, z] of points) {
    const d = Math.hypot(x - eye.x, y - eye.y, z - eye.z)
    if (d < least) { least = d; put(at, x, y, z) }
  }
}
// What moves with the story: where it is when the ride has come so far, [s, x, y, z], and straight on to the next.
export const way = (...stops) => (at, t, eye, s) => {
  let i = 1
  while (i < stops.length - 1 && stops[i][0] < s) i++
  const a = stops[i - 1], b = stops[i], k = clamp((s - a[0]) / (b[0] - a[0]))
  put(at, a[1] + k * (b[1] - a[1]), a[2] + k * (b[2] - a[2]), a[3] + k * (b[3] - a[3]))
}
