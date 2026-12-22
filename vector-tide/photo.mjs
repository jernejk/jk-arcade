import { PerspectiveCamera, Vector3 } from './three.mjs'

const paths = {
  back: 'M20 12H4m7-7-7 7 7 7',
  hide: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM4 20 20 4',
  reset: 'M4 10a8 8 0 1 1 .5 6M4 4v6h6',
  prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7',
  minus: 'M5 12h14', plus: 'M5 12h14M12 5v14',
  save: 'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z'
}
function button(key, title, text = '') {
  return `<button type="button" data-photo="${key}" title="${title}" aria-label="${title}"${key === 'save' ? ' class="primary"' : ''}>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>${text}</button>`
}

// The chase camera culls ships behind the player. In nose view even the
// player's pose can be stale. Pose those ships once without ticking the race.
function freezeCrew(vis, race) {
  const poses = []
  vis.crew.traverse(node => {
    poses.push({
      node, visible: node.visible, position: node.position.clone(),
      quaternion: node.quaternion.clone(), scale: node.scale.clone(),
      opacity: node.material?.opacity
    })
  })
  const t = vis.clock
  vis.objects.forEach(({ group, body, ring, veil, glow }, i) => {
    if (group.visible) return
    const a = race.racers[i], f = race.course.at(a.s, a.x)
    group.visible = true
    group.position.copy(f.p)
    group.quaternion.copy(f.q)
    vis.objects[i].ground(a.s)
    body.position.y = 1.29 + .077 * Math.sin(t * 3.4 + i)
    body.rotation.set(
      (a.boost > 0 ? .042 : .012) * Math.min(1, a.speed / 32),
      -a.vx * .011 - a.steer * (a.drifting ? .28 : .055),
      -a.steer * (a.drifting ? .43 : .29) * Math.min(1, a.speed / 38) + Math.sin(t * 3 + i) * .018
    )
    const thrust = Math.min(1, a.boost * 4)
    body.userData.update(t, Math.min(1, a.speed / 101), thrust, a.steer)
    glow.material.opacity = .35 + .2 * thrust
    veil.visible = a.guard > 0
    veil.rotation.y = t * .57
    ring.visible = a.pulse > 0
    ring.scale.setScalar(2 + (.56 - a.pulse) * 75)
    ring.material.opacity = a.pulse * 1.6
  })
  // Keep the world-space wakes. The streaks and confetti were drawn for the
  // original camera and the time-trial ghost is a driving aid.
  for (const mesh of [vis.crew.getObjectByName('Sparks'), vis.crew.getObjectByName('Confetti'), vis.crew.getObjectByName('Power-ups'), vis.ghost?.mesh]) {
    if (mesh) mesh.visible = false
  }
  return () => {
    for (const { node, visible, position, quaternion, scale, opacity } of poses) {
      node.visible = visible
      node.position.copy(position)
      node.quaternion.copy(quaternion)
      node.scale.copy(scale)
      if (opacity !== undefined) node.material.opacity = opacity
    }
  }
}

export function openPhoto(vis, race, onExit) {
  const { canvas, renderer, scene } = vis
  const camera = new PerspectiveCamera(45, 1, .5, vis.cam.far)
  const skyTime = vis.sky.uniforms.time.value
  const restore = freezeCrew(vis, race)
  const controller = new AbortController()
  const { signal } = controller
  const contacts = new Map()
  const order = race.ladder.slice()
  const panel = document.createElement('section')
  panel.className = 'vt-photo'
  panel.tabIndex = -1
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-modal', 'true')
  panel.setAttribute('aria-label', 'Photo mode')
  panel.innerHTML = `
    <div class="vp-tools">
      <div class="vp-top">
        ${button('back', 'Back to pause (Esc)', 'Back')}
        <div class="vp-title">Photo mode</div>
        <div class="vp-icons">
          ${button('reset', 'Reset camera (R)')}${button('hide', 'Hide controls (H). Tap to show again.')}
        </div>
      </div>
      <div class="vp-bottom">
        <div class="vp-pilot" aria-label="Selected pilot">
          ${order.length > 1 ? button('prev', 'Previous pilot (Q)') : ''}
          <div class="vp-name" aria-live="polite"><small></small><strong></strong></div>
          ${order.length > 1 ? button('next', 'Next pilot (E)') : ''}
        </div>
        <div class="vp-actions">
          <div class="vp-zoom">${button('minus', 'Zoom out (−)')}<output></output>${button('plus', 'Zoom in (+)')}</div>
          ${button('save', 'Save PNG (Enter)', 'Save PNG')}
        </div>
      </div>
      <div class="vp-hint"><span>Drag or use arrows to orbit · Scroll to zoom</span><span>Drag to orbit · Pinch to zoom</span></div>
    </div>
    <div class="vp-note" role="status"></div>`
  document.body.append(panel)
  document.body.classList.add('vt-photo-open')
  panel.focus({ preventScroll: true })

  const tools = panel.querySelector('.vp-tools')
  const name = panel.querySelector('.vp-name')
  const output = panel.querySelector('output')
  const note = panel.querySelector('.vp-note')
  const save = panel.querySelector('[data-photo="save"]')
  let index = order.indexOf(race.me)
  let frame, azimuth, pitch, zoom, pending, noteTimer, tapped
  const target = new Vector3(), direction = new Vector3()
  // The leader may be 300 m ahead of the driver. What gathers around the camera of
  // the race, its two shadow maps to begin with, has to come along. The race gets
  // its own back at the end.
  const { close: fine, wide } = vis
  vis.close = { centre: new Vector3(), reach: 40 }
  vis.wide = { centre: new Vector3(), reach: 200 }
  function draw() {
    pending = 0
    if (signal.aborted || renderer.getContext().isContextLost()) return
    const { w, h, seam } = vis
    const aspect = w / h
    // On a hinged display keep the default subject inside one panel.
    const fit = seam === 'vertical' ? Math.max(8, 15 / aspect) :
      Math.max(seam === 'horizontal' ? 9.5 : 8, 6.5 / aspect)
    const distance = Math.max(3.4, Math.min(35, fit / zoom))
    camera.clearViewOffset()
    camera.aspect = aspect
    camera.fov = aspect < 1 ? 55 : 45
    target.copy(frame.p).addScaledVector(frame.up, 1.6)
    direction.copy(frame.forward).multiplyScalar(Math.cos(azimuth)).addScaledVector(frame.right, Math.sin(azimuth))
    camera.position.copy(target).addScaledVector(direction, Math.cos(pitch) * distance)
      .addScaledVector(frame.up, Math.sin(pitch) * distance)
    camera.up.set(0, 1, 0).lerp(frame.up, .65).normalize()
    camera.lookAt(target)
    if (seam === 'vertical') camera.setViewOffset(w, h, .25 * w, 0, w, h)
    if (seam === 'horizontal') camera.setViewOffset(w, h, 0, .23 * h, w, h)
    camera.updateProjectionMatrix()
    vis.sky(camera, skyTime)
    // Recheck distant actors for this pilot without advancing timed events.
    vis.scenery?.waterfront?.(skyTime,camera)
    vis.water?.update(camera,vis.quality,vis.pixel,'photo')
    // The rain around this camera, and the four lights that matter most from here.
    vis.surfaces?.update(skyTime, vis.extras.glow, camera)
    // A portrait: the closer the pilot, the softer the world behind. A step back
    // shows all of it sharp.
    vis.portrait.focus = distance
    vis.portrait.soft = Math.max(0, Math.min(1, (zoom - .6) / 1.2))
    // The fine shadows surround that pilot, the wide ones cover what lies behind.
    vis.close.centre.copy(target)
    vis.close.reach = Math.round(Math.max(12, Math.min(40, distance * 1.5)))
    camera.getWorldDirection(direction).setY(0).normalize()
    vis.wide.centre.copy(camera.position).addScaledVector(direction, 150)
    renderer.render(scene, camera)
  }
  function change(dx, dy, factor = 1) {
    azimuth += dx
    pitch = Math.max(.045, Math.min(1.25, pitch + dy))
    zoom = Math.max(.5, Math.min(2.25, zoom * factor))
    output.value = zoom.toFixed(1) + '×'
    if (!pending) pending = requestAnimationFrame(draw)
  }
  function reset() {
    const x = order[index].x
    azimuth = .78 * (Math.abs(x) > 5 ? -1 : 1) * (Math.sign(x) || 1)
    pitch = .24
    zoom = 1
    change(0, 0)
  }
  function select(delta) {
    index = (index + delta + order.length) % order.length
    const a = order[index], pilot = race.pilots[a.id]
    frame = race.course.at(a.s, a.x)
    vis.pickups(vis.clock, a.s)
    // Keep boost lanes in the road. A floating collectible close to the
    // lens can fill the whole shot when orbiting around a ship.
    vis.crew.traverse(node => {
      const shape = node.geometry?.type
      if (shape === 'BoxGeometry' || shape === 'OctahedronGeometry') node.parent.visible = false
    })
    name.style.setProperty('--pilot', pilot.color)
    name.querySelector('strong').textContent = pilot.name
    name.querySelector('small').textContent = order.length > 1 ? `Pilot ${index + 1} / ${order.length}` : race.relay ? 'Light Relay' : race.format === 'tour' ? 'Scenic tour' : 'Time trial'
    if (delta) change(0, 0)
    else reset()
  }
  function message(text) {
    clearTimeout(noteTimer)
    note.textContent = text
    noteTimer = setTimeout(() => { note.textContent = '' }, 2000)
  }
  function toggle() {
    tools.hidden = !tools.hidden
    note.textContent = ''
    panel.focus({ preventScroll: true })
  }
  function capture() {
    if (save.disabled) return
    if (renderer.getContext().isContextLost()) return message('Waiting for graphics recovery')
    const pilot = race.pilots[order[index].id]
    const filename = `vector-tide-${race.course.id}-${pilot.id}.png`
    save.disabled = true
    cancelAnimationFrame(pending)
    draw()
    // WebGL clears the drawing buffer after presentation. Read immediately
    // after this draw and keep all HTML controls out of the exported image.
    canvas.toBlob(blob => {
      if (signal.aborted) return
      save.disabled = false
      if (!blob) return message('Could not capture this frame')
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = filename
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      message('PNG ready')
    }, 'image/png')
  }
  function close() {
    if (signal.aborted) return
    controller.abort()
    clearTimeout(noteTimer)
    cancelAnimationFrame(pending)
    contacts.clear()
    panel.remove()
    document.body.classList.remove('vt-photo-open')
    restore()
    vis.portrait.soft = 0
    vis.close = fine
    vis.wide = wide
    vis.sky(vis.cam, skyTime)
    vis.scenery?.waterfront?.(skyTime,vis.cam)
    vis.surfaces?.update(skyTime, vis.extras.glow, vis.cam)
    if (!renderer.getContext().isContextLost()) {
      vis.water?.update(vis.cam,vis.quality,vis.pixel,'photo')
      renderer.render(scene, vis.cam)
    }
    onExit()
  }
  const actions = {
    back: close, reset, hide: toggle, save: capture,
    next: () => select(1), prev: () => select(-1),
    plus: () => change(0, 0, 1.16), minus: () => change(0, 0, 1 / 1.16)
  }
  // A browser may suppress the click immediately following a pinch. Handle
  // direct touch releases, retaining native clicks for keyboard and mouse.
  let lastTouch
  panel.addEventListener('pointerup', e => {
    const btn = e.target.closest('button[data-photo]')
    if (!btn || e.pointerType !== 'touch' || btn.disabled) return
    if (!btn.contains(document.elementFromPoint(e.clientX, e.clientY))) return
    lastTouch = { btn, time: e.timeStamp }
    actions[btn.dataset.photo]()
  }, { signal })
  panel.addEventListener('click', event => {
    const btn = event.target.closest('button[data-photo]')
    if (btn && lastTouch?.btn === btn && event.detail && event.timeStamp - lastTouch.time < 500) return
    if (btn) actions[btn.dataset.photo]()
  }, { signal })
  const keys = {
    Escape: 'back', KeyR: 'reset', KeyH: 'hide', KeyQ: 'prev', KeyE: 'next',
    Equal: 'plus', NumpadAdd: 'plus', Minus: 'minus', NumpadSubtract: 'minus',
    Enter: 'save', NumpadEnter: 'save'
  }
  const orbit = { ArrowLeft: [-.078, 0], ArrowRight: [.078, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const code = event.code
    event.stopPropagation()
    if (code === 'Tab') {
      event.preventDefault()
      const buttons = [...tools.querySelectorAll('button:not(:disabled)')].filter(b => b.getClientRects().length)
      if (!buttons.length) return
      const i = buttons.indexOf(document.activeElement)
      const next = event.shiftKey ? Math.max(i, 0) - 1 : i + 1
      buttons[(next + buttons.length) % buttons.length].focus()
      return
    }
    if (code === 'Enter' && event.target.closest?.('button')) return
    if (!orbit[code] && !keys[code]) return
    event.preventDefault()
    if (orbit[code]) change(...orbit[code])
    else if (!event.repeat || keys[code] === 'plus' || keys[code] === 'minus') actions[keys[code]]()
  }, { signal, capture: true })

  function span() {
    const [a, b] = contacts.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }
  panel.addEventListener('pointerdown', e => {
    // Back closes on touch release. Suppress the follow-up mouse press that
    // would steal focus from the restored pause menu.
    if (e.pointerType === 'touch' && e.target.closest('[data-photo="back"]')) e.preventDefault()
    if (e.target !== panel || e.button !== 0 || contacts.size === 2) return
    e.preventDefault()
    panel.focus({ preventScroll: true })
    panel.setPointerCapture(e.pointerId)
    const point = { x: e.clientX, y: e.clientY }
    contacts.set(e.pointerId, point)
    tapped = contacts.size === 1 ? point : null
  }, { signal })
  panel.addEventListener('pointermove', e => {
    const prev = contacts.get(e.pointerId)
    if (!prev) return
    const before = contacts.size === 2 ? span() : 0
    const x = e.clientX, y = e.clientY
    contacts.set(e.pointerId, { x, y })
    if (tapped && Math.hypot(x - tapped.x, y - tapped.y) > 6) tapped = null
    if (before) change(0, 0, span() / before)
    else change((x - prev.x) * 5 / vis.w, (y - prev.y) * 2 / vis.h)
  }, { signal })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    panel.addEventListener(type, e => {
      if (!contacts.delete(e.pointerId)) return
      if (type === 'pointerup' && tapped && tools.hidden) toggle()
      tapped = null
    }, { signal })
  }
  panel.addEventListener('wheel', event => {
    event.preventDefault()
    change(0, 0, Math.exp(-event.deltaY * (event.deltaMode ? .045 : .0016)))
  }, { signal, passive: false })
  function resize() {
    if (vis.w !== canvas.clientWidth || vis.h !== canvas.clientHeight ||
        vis.seam !== getComputedStyle(canvas).getPropertyValue('--seam').trim()) vis.resize()
    change(0, 0)
  }
  window.addEventListener('resize', resize, { signal })
  for (const axis of ['horizontal', 'vertical']) {
    matchMedia(`(${axis}-viewport-segments: 2)`).addEventListener?.('change', resize, { signal })
  }
  window.visualViewport?.addEventListener('resize', resize, { signal })
  canvas.addEventListener('webglcontextrestored', resize, { signal })
  document.addEventListener('visibilitychange', () => { if (!document.hidden) resize() }, { signal })
  select(0)
  return close
}
