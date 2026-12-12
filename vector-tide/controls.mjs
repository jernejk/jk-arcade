// Every input feeds the same normalized steering and pedal axes. The UI owns
// the render loop, menus and pause state, including sensor permission prompts.
const limit = (v, min = -1, max = 1) => Math.max(min, Math.min(max, v))
const radians = Math.PI / 180
const axis = (v, idle, full) => Math.sign(v) * limit((Math.abs(v) - idle) / (full - idle), 0, 1)
const angle = () => (screen.orientation?.angle ?? window.orientation ?? 0) * radians

function motionInput(onRotate) {
  const orientation = window.DeviceOrientationEvent
  const motion = window.DeviceMotionEvent
  const available = window.isSecureContext && (orientation || motion)
  let message = available ? 'Tilt off' : window.isSecureContext ? 'No sensor support' : 'HTTPS required'
  let current, neutral, sensor, listening, pending, finish
  let rotation = angle(), settling = 0

  function rotate() {
    if (rotation === angle()) return
    rotation = angle()
    // The browser often switches layouts partway through a quarter-turn.
    // Let that motion finish before choosing the new resting position.
    settling = current ? performance.now() + 320 : 0
    current = neutral = null
    onRotate()
  }

  // Express the vertical in screen coordinates before measuring the angles.
  // Using the gravity vector avoids Euler angle jumps near vertical grips.
  function sample(right, up, z) {
    rotate()
    const c = Math.cos(rotation), s = Math.sin(rotation)
    const roll = Math.asin(limit(right * c + up * s)) / radians
    current = {
      roll,
      pitch: Math.atan2(up * c - right * s, z) / radians
    }
    if (!neutral || settling) neutral = current
    if (settling && (performance.now() >= settling || Math.abs(roll) < 3)) settling = 0
    finish?.(true)
  }

  function orient({ beta, gamma }) {
    if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return
    sensor = 'orientation'
    const b = beta * radians, g = gamma * radians
    sample(Math.cos(b) * Math.sin(g), Math.sin(b), Math.cos(b) * Math.cos(g))
  }

  // Some browsers expose only accelerationIncludingGravity. Normalize its
  // sign at rest because some older phones return the inverse convention.
  let polarity
  function accelerate({ accelerationIncludingGravity: g }) {
    if (!g || ![g.x, g.y, g.z].every(Number.isFinite)) return
    const norm = Math.hypot(g.x, g.y, g.z)
    if (norm < 6 || norm > 14) return
    polarity ??= g.z < 0 ? -1 : 1
    sensor = 'motion'
    sample(-g.x * polarity / norm, g.y * polarity / norm, g.z * polarity / norm)
  }

  function stop() {
    listening?.abort()
    finish?.(false)
    pending = null
    settling = 0
    listening = sensor = current = neutral = polarity = null
    if (available) message = 'Tilt off'
  }

  async function connect() {
    if (!available) return false
    const { signal } = listening = new AbortController()
    const gate = orientation?.requestPermission ? orientation : motion
    try {
      // This call must happen in the Settings button's user gesture.
      if (gate?.requestPermission && await gate.requestPermission() !== 'granted') {
        if (!signal.aborted) message = 'Permission denied'
        return false
      }
    } catch {
      if (!signal.aborted) message = 'Permission denied'
      return false
    }
    if (signal.aborted) return false
    message = 'Waiting for sensor'
    return new Promise(resolve => {
      if (orientation) window.addEventListener('deviceorientation', orient, { signal })
      const fallback = setTimeout(() => {
        if (motion) window.addEventListener('devicemotion', accelerate, { signal })
      }, orientation ? 350 : 0)
      const expiry = setTimeout(() => finish(false), 1600)
      finish = ok => {
        finish = null
        clearTimeout(fallback)
        clearTimeout(expiry)
        if (sensor !== 'orientation') window.removeEventListener('deviceorientation', orient)
        if (sensor !== 'motion') window.removeEventListener('devicemotion', accelerate)
        message = ok ? 'Tilt ready' : 'No sensor data'
        resolve(ok)
      }
    })
  }

  return {
    rotate, stop,
    enable() {
      if (sensor) return Promise.resolve(true)
      if (!pending) {
        const request = connect().finally(() => {
          if (pending === request) pending = null
        })
        pending = request
      }
      return pending
    },
    status: () => message,
    calibrate() {
      if (!current) return false
      settling = 0
      neutral = current
      return true
    },
    get ready() { return !!current },
    get roll() { return current.roll - neutral.roll },
    get pitch() { return ((neutral.pitch - current.pitch + 540) % 360) - 180 }
  }
}

// W3C standard gamepad mapping. Keep edge detection across menu transitions
// so the press that starts a race doesn't also drift or pause.
function gamepadInput(actions) {
  // Browsers can return new Gamepad objects each frame. Sample every slot,
  // even when a different controller owns this frame's actions.
  const states = new Map()
  const value = (p, i) => p.buttons[i]?.value || +!!p.buttons[i]?.pressed
  function reset() {
    for (const state of states.values()) {
      state.blocked = state.mask
      state.direction = null
      state.waitForRest = state.deflected
    }
  }
  function poll(dt, racing, suspended) {
    let pads
    try { pads = navigator.getGamepads?.() } catch { /* Embedded page with gamepad disabled. */ }
    const hadPad = states.size > 0
    for (const state of states.values()) state.pad = null
    let first, active
    for (let slot = 0; slot < (pads?.length ?? 0); slot++) {
      const p = pads[slot]
      if (!p || p.connected === false) continue
      const index = p.index ?? slot
      let state = states.get(index)
      if (!state || state.id !== p.id) {
        state = { id: p.id, mask: 0, blocked: 0, direction: null, repeat: 0, waitForRest: false }
        states.set(index, state)
      }
      state.pad = p
      let mask = 0
      for (let i = 0; i < 16; i++) if (value(p, i) >= 0.5) mask |= 1 << i
      state.pressed = mask & ~state.mask
      state.mask = mask
      state.blocked &= mask
      state.deflected = !!(mask & 0xf000) || Math.abs(p.axes[0]) > 0.55 || Math.abs(p.axes[1]) > 0.55
      if (!state.deflected) {
        state.waitForRest = false
        state.direction = null
      }
      first ??= state
      if (!active && (Math.abs(p.axes[0]) > 0.12 || Math.abs(p.axes[1]) > 0.55 ||
          p.buttons.some(b => b.pressed || b.value > 0.05))) active = state
    }
    for (const [index, state] of states) if (!state.pad) states.delete(index)
    if (hadPad && !first && racing) actions.notice?.('Controller disconnected')
    if (!first) return
    if (suspended) return reset()
    const state = active || first
    const { pad, pressed, mask, blocked, direction, waitForRest } = state
    const button = i => value(pad, i)
    const x = pad.axes[0] || 0, y = pad.axes[1] || 0
    if (!racing) {
      const horizontal = button(15) - button(14) || x
      const vertical = button(13) - button(12) || y
      const move = Math.abs(horizontal) > Math.abs(vertical)
        ? horizontal < -0.55 ? 'left' : horizontal > 0.55 ? 'right' : null
        : vertical < -0.55 ? 'up' : vertical > 0.55 ? 'down' : null
      state.repeat -= dt
      state.direction = move
      if (pressed & (1 << 1)) actions.menu('back')
      else if (pressed & (1 << 9)) actions.menu('start')
      else if (pressed & 1) actions.menu('accept')
      else if (!waitForRest && move && (direction !== move || state.repeat <= 0)) {
        state.repeat = direction === move ? 0.135 : 0.36
        actions.menu(move)
      }
      return
    }
    if (pressed & (1 << 9)) return actions.pause()
    if (pressed & (1 << 1 | 1 << 5)) actions.boost()
    if (pressed & (1 << 2 | 1 << 4)) actions.use()
    const steer = button(15) - button(14) || axis(x, 0.115, 0.97)
    const gas = axis(button(7), 0.04, 1), brake = axis(button(6), 0.04, 1)
    const drift = !!(mask & ~blocked & 1)
    if (steer || gas || brake || drift || pressed) return { steer, gas, brake, drift }
  }
  return { poll, reset, present: () => states.size > 0 }
}

const icons = {
  use: 'M12 1 23 12 12 23 1 12ZM8 12l4 4 4-4-4-4Z',
  boost: 'M13 1h8l-7 8h7L6 23l4-10H3Z',
  drift: 'M4 23c0-9 12-8 12-14H9l9-8 5 8h-4C19 17 7 16 7 23ZM1 20C1 12 9 14 9 10h3C12 16 4 15 4 20Z',
  brake: 'M4 3h6v18H4ZM14 3h6v18h-6Z',
  gas: 'M2 10 12 1l10 9v5L12 7 2 15Zm0 9 10-8 10 8v5l-10-8-10 8Z'
}
const arrow = 'M19 2h-6L3 12l10 10h6L9 12Z'
const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${path}"/></svg>`

function touchInput(container, actions, signal) {
  container.classList.add('vt-controls')
  container.innerHTML = `
    <button class="vt-steer" data-drive="steer" type="button" tabindex="-1" aria-label="Slide to steer">
      ${icon(arrow)}<span class="vt-rail"><i></i></span>${icon(arrow)}
    </button>
    <div class="vt-pedals">${Object.entries(icons).map(([key, path]) =>
      `<button data-drive="${key}" type="button" tabindex="-1">${icon(path)}<span>${key}</span></button>`
    ).join('')}</div>`
  const rail = container.querySelector('.vt-rail')
  const held = new Map()
  let active = false, shown = false, cursor = 0
  const taps = new Map()
  let touch = matchMedia('(pointer: coarse)').matches ||
    (navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches)
  function show() {
    shown = active && touch
    container.hidden = !shown
  }
  function steerAt(press, x) {
    press.x = x
    const { left, width } = press.bounds
    press.steer = width ? axis((x - left) / width - 0.5, 0.025, 0.35) : 0
  }
  function track(e) {
    const press = held.get(e.pointerId)
    if (press?.key === 'steer') steerAt(press, e.clientX)
  }
  function refreshBounds() {
    for (const press of held.values()) if (press.key === 'steer') {
      press.bounds = press.button.getBoundingClientRect()
      steerAt(press, press.x)
    }
  }
  window.addEventListener('resize', refreshBounds, { signal })
  window.visualViewport?.addEventListener('resize', refreshBounds, { signal })
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(refreshBounds)
    observer.observe(container.querySelector('.vt-steer'))
    signal.addEventListener('abort', () => observer.disconnect(), { once: true })
  }
  function end(e) {
    const press = held.get(e.pointerId)
    if (!press) return
    // A short tap can fall entirely between physics steps, even with a render in between.
    if (e.type === 'pointerup' && !press.sampled) {
      if (press.steer) taps.set('steer', press.steer)
      if (press.key === 'brake' || press.key === 'gas') taps.set(press.key, 1)
    }
    held.delete(e.pointerId)
    if (![...held.values()].some(h => h.button === press.button)) press.button.classList.remove('vt-held')
  }
  function reset() {
    for (const [id, { button }] of held) {
      button.classList.remove('vt-held')
      if (button.hasPointerCapture(id)) button.releasePointerCapture(id)
    }
    held.clear()
    taps.clear()
    cursor = 0
    rail.style.removeProperty('--vt-turn')
  }
  window.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' && !touch) { touch = true; show() }
  }, { capture: true, signal })
  container.addEventListener('pointerdown', e => {
    const button = e.target.closest('[data-drive]')
    if (!shown || !button || e.button !== 0) return
    e.preventDefault()
    const key = button.dataset.drive
    const bounds = key === 'steer' ? button.getBoundingClientRect() : null
    held.set(e.pointerId, { button, key, bounds })
    button.classList.add('vt-held')
    try { button.setPointerCapture(e.pointerId) } catch { /* Released already. */ }
    track(e)
    if (key === 'use' || key === 'boost') actions[key]()
  }, { signal })
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    window.addEventListener(event, end, { capture: true, signal })
  }
  window.addEventListener('pointermove', track, { signal })
  container.addEventListener('contextmenu', e => e.preventDefault(), { signal })
  show()
  return {
    reset,
    setActive(value) { active = value; show() },
    get available() { return touch },
    read(consume) {
      const result = {}
      if (consume && taps.size) {
        for (const [key, value] of taps) result[key] = value
        taps.clear()
      }
      for (const press of held.values()) {
        result[press.key] = press.key === 'steer' ? press.steer : 1
        if (consume) press.sampled = true
      }
      return result
    },
    display(steer) {
      const next = Math.round(steer * 48)
      if (!shown || cursor === next) return
      cursor = next
      rail.style.setProperty('--vt-turn', next + '%')
    }
  }
}

const bindings = {
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  KeyW: 'gas', ArrowUp: 'gas', KeyS: 'brake', ArrowDown: 'brake',
  Space: 'drift', ShiftLeft: 'boost', ShiftRight: 'boost', KeyE: 'use', KeyX: 'use',
  Escape: 'pause', KeyP: 'pause'
}

export function createControls(container, actions) {
  const controller = new AbortController()
  const { signal } = controller
  const settings = { mode: 'touch', throttle: 'auto', sensitivity: 1, hand: 'right' }
  const keys = new Set()
  const pad = gamepadInput(actions)
  const touch = touchInput(container, actions, signal)
  let active = false, suspended = document.hidden, steer = 0, pitch = 0
  let source = touch.available ? 'touch' : 'keyboard'
  const tilt = motionInput(() => {
    touch.reset()
    steer = pitch = 0
  })

  function reset() {
    keys.clear()
    touch.reset()
    pad.reset()
    steer = pitch = 0
  }
  function suspend() { suspended = true; reset() }
  function resume() { suspended = false }
  window.addEventListener('blur', suspend, { signal })
  window.addEventListener('pagehide', suspend, { signal })
  window.addEventListener('focus', resume, { signal })
  window.addEventListener('pageshow', resume, { signal })
  document.addEventListener('visibilitychange', () => document.hidden ? suspend() : resume(), { signal })
  screen.orientation?.addEventListener?.('change', tilt.rotate, { signal })
  window.addEventListener('orientationchange', tilt.rotate, { signal })
  window.addEventListener('keydown', e => {
    const key = bindings[e.code]
    if (e.defaultPrevented || !active || suspended || !key || e.metaKey || e.altKey || e.ctrlKey ||
        e.target.closest?.('input,select,textarea,[contenteditable="true"]')) return
    e.preventDefault()
    if (e.repeat || keys.has(e.code)) return
    keys.add(e.code)
    source = 'keyboard'
    if (key === 'boost' || key === 'use' || key === 'pause') actions[key]()
  }, { signal })
  window.addEventListener('keyup', e => keys.delete(e.code), { signal })

  function configure(next) {
    if (next.mode === 'touch') {
      tilt.stop()
      if (source === 'tilt') source = touch.available ? 'touch' : 'keyboard'
    }
    if ((next.hand && next.hand !== settings.hand) ||
        (next.throttle && next.throttle !== settings.throttle)) touch.reset()
    if (next.mode && next.mode !== settings.mode) steer = pitch = 0
    Object.assign(settings, next)
    container.dataset.hand = settings.hand
    container.dataset.throttle = settings.throttle
  }
  configure(settings)

  function read(dt = 1 / 60, consume = true) {
    dt = limit(dt, 0, 0.1)
    const p = pad.poll(dt, active, suspended)
    if (!active || suspended) return { steer: 0, gas: 0, brake: 0, drift: false, source }
    tilt.rotate()
    const t = touch.read(consume)
    const k = {}
    for (const code of keys) k[bindings[code]] = 1
    const digital = (k.right || 0) - (k.left || 0)
    const motion = settings.mode !== 'touch' && tilt.ready
    const auto = settings.throttle === 'auto'
    const gain = limit(settings.sensitivity, 0.5, 1.6)
    let target = t.steer ?? digital
    if (t.steer != null) source = 'touch'
    else if (k.left || k.right) source = 'keyboard'
    else if (p?.steer) { target = p.steer; source = 'gamepad' }
    else if (motion) { target = axis(tilt.roll, 1.1, 1.1 + 17 / gain); source = 'tilt' }
    else if (t.gas || t.brake || t.drift || t.use || t.boost) source = 'touch'
    else if (p) source = 'gamepad'

    // Preserve full lock even with a low gain on finite-travel controls.
    if (source !== 'tilt') target = limit(target * (gain + (1 - gain) * Math.abs(target)))
    const response = source === 'keyboard' ? 15 * gain : source === 'tilt' ? 24 : 34
    steer += (target - steer) * (1 - Math.exp(-response * dt))
    if (Math.abs(target - steer) < 0.002) steer = target
    touch.display(steer)

    const both = motion && settings.mode === 'tiltBoth'
    const demand = both ? axis(tilt.pitch, 2, 15) : 0
    pitch += (demand - pitch) * (1 - Math.exp(-19 * dt))
    if (Math.abs(demand - pitch) < 0.002) pitch = demand
    let gas = t.gas || k.gas || p?.gas || 0
    let brake = t.brake || k.brake || p?.brake || 0
    if (!gas && !brake) {
      gas = auto ? limit(1 + pitch * 3, 0, 1) : Math.max(0, pitch)
      brake = auto ? Math.max(0, (-pitch * 3 - 1) / 2) : Math.max(0, -pitch)
    }
    return { steer, gas: brake ? 0 : gas, brake, drift: !!(t.drift || k.drift || p?.drift), source }
  }

  return {
    configure, read, hasPad: pad.present, status: tilt.status, enableTilt: tilt.enable,
    calibrate() {
      steer = pitch = 0
      return tilt.calibrate()
    },
    setActive(value) {
      if (active === value) return
      active = value
      reset()
      touch.setActive(value)
    },
    destroy() {
      controller.abort()
      tilt.stop()
      reset()
      container.replaceChildren()
      container.classList.remove('vt-controls')
    }
  }
}
