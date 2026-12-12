import { levels, regions, medal, nightly } from './levels.js'
import { HZ, Table, replay, targets } from './physics.js'
import { colourOf, Scene } from './scene.js'
import { readSave, storeSave } from './save.js'
import { unlock, note, chime } from './sound.js'

const byId = id => document.getElementById(id)
const canvas = document.querySelector('canvas')
const scene = new Scene(canvas)
const book = byId('book')
const save = readSave()
let table, level, moves, pointer, accumulator, lastTime, time = 0
let expiry = 0, film

const today = () => {
  const now = new Date()
  return new Date(+now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function layout() {
  const top = byId('task').getBoundingClientRect().bottom + 10
  scene.goalY = top
  document.body.style.setProperty('--message', top + 'px')
  const bottom = Math.max(78, Math.min(innerHeight * 0.19, 146)) +
    (innerHeight - byId('moves').getBoundingClientRect().bottom)
  scene.layout(innerWidth, innerHeight, top + (innerHeight < 470 ? 33 : 51), bottom, level)
}

function clearScene() {
  scene.aim = scene.focus = scene.flight = pointer = null
  scene.shake = scene.kick = accumulator = expiry = 0
  scene.bursts = []
  scene.awards = []
}
function start(next, history = []) {
  film = null
  document.body.classList.remove('watching')
  byId('film').hidden = true
  level = next
  moves = history
  table = history.length ? replay(next, history) : new Table(next)
  clearScene()
  if (book.open) book.close()
  document.body.style.setProperty('--sky', "url('./assets/backdrops/" + level.region.sky + ".jpg')")
  if (level.index !== undefined) save.last = level.index
  storeSave(save)
  byId('name').textContent = (level.date ? 'Daily' : String(level.index + 1).padStart(2, '0')) + ' · ' + level.name
  byId('finish').hidden = true
  document.body.classList.remove('ended')
  say(moves.length ? 'Move undone. Try another support.' : level.intro)
  update()
  layout()
}

function say(text, duration = 0) {
  expiry = duration ? time + duration : 0
  byId('tip').textContent = text
}
function goal(board, kind, word) {
  const all = board.pieces.filter(p => p.kind === kind)
  return all.length ? word + ' ' + all.filter(p => p.scored).length + '/' + all.length : ''
}
function update() {
  const board = film?.board || table
  const pip = level.pieces.some(p => p.kind === 'cat')
  const task = level.ordered ?
    [(board.collected === board.total ? 'All landed' : 'Next ' + (board.collected + 1)) +
      ' · ' + board.collected + '/' + board.total] :
    [goal(board, 'star', 'Land stars'), goal(board, 'bell', 'Catch bells')]
  if (pip) task.push(board.loss.startsWith('Pip') ? 'Pip woke!' : 'Spare Pip')
  byId('goal').textContent = task.filter(Boolean).join(' · ')
  const left = table.left - (scene.flight ? 1 : 0)
  byId('moves').textContent = left + (left === 1 ? ' move' : ' moves')
  byId('undo').disabled = !moves.length
  byId('sound').setAttribute('aria-pressed', String(save.sound))
  byId('flip').hidden = !table.canFlip || table.won || !!table.loss
  byId('flip').textContent = table.up ? 'Flip ↓' : 'Flip ↑'
  byId('flip').disabled = table.busy || !!scene.flight
  byId('sun').hidden = !level.sun || table.spent || table.won || !!table.loss
  byId('sun').disabled = table.busy || !!scene.flight
  byId('sun').textContent = table.charged ? 'Cancel' : 'Sunball'
  byId('sun').setAttribute('aria-pressed', String(table.charged))
}
function end() {
  if (table.won) {
    const id = level.date ?? level.index
    save.medals[id] = Math.max(save.medals[id] || 0, table.perfect ? 2 : 1)
    if (level.index !== undefined && levels[level.index + 1]) save.last = level.index + 1
    storeSave(save)
    if (save.sound) [0, 1, 2, 4].forEach((n, i) => chime(n, i * 0.083))
  } else if (save.sound) {
    note(350, 0.14, 290)
    note(238, 0.29, 165, 0.12)
  }
  const last = !levels[level.index + 1]
  const full = levels.every(l => save.medals[l.index])
  const detail = table.perfect ? 'Comet earned · ' + medal(level) : 'For the comet · ' + medal(level)
  byId('result').textContent = !table.won ? table.loss : level.date ? 'Daily complete!' :
    last && full ? 'All ' + levels.length + ' stages clear!' : table.perfect ? 'Brilliant!' : 'Stage clear!'
  byId('detail').textContent = table.won ? detail : level.hint
  byId('proceed').textContent = !table.won ? 'Retry' : last ? 'Stages' : 'Next ›'
  document.body.classList.add('ended')
  byId('finish').hidden = false
  say(table.won ? (table.longest > 1 ? table.longest + ' blocks in one shot!' : 'All safe!') : 'Undo a move or try again.')
  update()
}
function proceed() {
  if (table.busy || scene.flight) return
  if (table.loss) start(level)
  else if (table.won && levels[level.index + 1]) start(levels[level.index + 1])
  else if (table.won) openMap()
}
function react(board = table) {
  for (const event of board.events) {
    const { type, p, count } = event
    if (type === 'pop') {
      scene.burst(p.body.position, colourOf(p), p.kind === 'spark')
      if (count > 1 && !film) say('Chain × ' + count, 1.2)
      if (save.sound) {
        note(192 + count * 31, 0.14, 72 + 12 * count, 0, 0.16, 'triangle')
        if (p.kind === 'spark') note(128, 0.32, 36, 0, 0.28)
      }
    } else if (type === 'score') {
      scene.burst(p.body.position, '#ffda42', true)
      scene.collect(p)
      if (save.sound) chime(event.number)
      update()
    } else if (type === 'flip') {
      if (!film) say(event.up ? 'Bells rising ↑' : 'Bells falling ↓', 1.1)
      if (save.sound) note(event.up ? 220 : 880, 0.48, event.up ? 880 : 220)
    } else if (type === 'early') {
      scene.burst(p.body.position, '#ff6681', true)
      say(board.loss)
      if (save.sound) note(522, .24, 210)
    } else if (type === 'wake') {
      say('Pip moved! Watch the supports below the cat.')
      update()
    } else if (type === 'moon') {
      say('Moon moved · You can still clear the stage.', 2.1)
    } else if (type === 'end' && !film) {
      if (table.won || table.loss) end()
      else if (!table.disturbed) {
        const result = event.gain ? event.gain + ' landed' :
          table.canFlip ? 'Check the path to each basket' : 'Stars must touch the table'
        say((event.chain > 1 ? 'Chain × ' + event.chain + ' · ' : '') + result, 1.7)
      }
      update()
    }
  }
  board.events.length = 0
}

// The finished table, medals and next-stage save stay untouched while watching.
function seek(index, paused = false) {
  if (index < 0 || index >= moves.length) return
  const tip = film?.tip ?? byId('tip').textContent
  const board = replay(level, moves.slice(0, index))
  clearScene()
  const action = moves[index]
  const flip = action === 'flip'
  board.charged = String(action).startsWith('sun:')
  if (!flip) scene.focus = board.pieces[board.charged ? action.slice(4) : action]
  film = { index, board, tip, paused, delay: .62, done: false }
  document.body.classList.add('watching')
  byId('film').hidden = false
  byId('play').textContent = paused ? 'Play' : 'Pause'
  byId('back').disabled = !index
  byId('forward').disabled = index === moves.length - 1
  const label = flip ? (board.up ? 'Flip ↓' : 'Flip ↑') : board.charged ? 'Sunball' : 'Slow replay'
  say('Move ' + (index + 1) + '/' + moves.length + ' · ' + label)
  update()
}
function watch() {
  if (byId('finish').hidden) return
  seek(0)
  byId('play').focus({ preventScroll: true })
}
function pause() {
  if (film.done) return seek(0)
  film.paused = !film.paused
  byId('play').textContent = film.paused ? 'Play' : 'Pause'
}
function exit() {
  const { tip } = film
  clearScene()
  film = null
  document.body.classList.remove('watching')
  byId('film').hidden = true
  byId('watch').focus({ preventScroll: true })
  say(tip)
  update()
}
function advance(dt) {
  const { board, index } = film
  if (film.paused) return
  if (film.delay > 0) {
    film.delay -= dt
    if (film.delay > 0) return
    scene.focus = null
    board.start(moves[index])
  }
  const rate = board.tick > HZ ? 1.7 : .54
  time += dt * rate
  accumulator += dt * rate * HZ
  while (board.busy && accumulator >= 1) { accumulator--; board.step() }
  react(board)
  if (board.busy) return
  if (index < moves.length - 1) return seek(index + 1)
  film.paused = film.done = true
  byId('play').textContent = 'Again'
  say((board.loss || 'All landed!') + ' · Move ' + (index + 1) + '/' + moves.length)
}
function fire(p) {
  if (!table.canPlay || scene.flight) return
  scene.focus = null
  if (p === 'flip') {
    if (table.start('flip')) { moves.push('flip'); update() }
  } else if (p && targets.has(p.kind)) {
    if (table.charged && p.kind !== 'wood') {
      say('Use the Sunball on a blue block.', 2)
      return
    }
    const action = table.charged ? 'sun:' + p.id : p.id
    moves.push(action)
    scene.flight = { target: p, action, progress: 0 }
    if (!scene.motion.matches) scene.kick = 1
    if (save.sound) note(275, 0.18, 50, 0, 0.25, 'triangle')
    say('')
    update()
  } else {
    say(({ star: 'Drop the star by removing its supports.', cat: 'Shh! Leave Pip still.', post: 'Striped posts stay put.',
      moon: 'Keep the moon still for a comet.', bell: 'Use Flip to change bell gravity.' })[p?.kind] || 'Aim at a coloured support.', 2)
  }
}
function frame(now) {
  const dt = Math.min(0.1, Math.max(0, (now - (lastTime || now)) / 1000))
  lastTime = now
  if (film && !document.hidden) {
    advance(dt)
    scene.draw(film.board, time)
  } else if (!book.open && !document.hidden) {
    time += dt
    if (expiry && time > expiry) say(level.intro)
    const f = scene.flight
    if (f) {
      f.progress += dt * (scene.motion.matches ? 20 : 5.8)
      if (f.progress >= 1) {
        scene.flight = null
        table.start(f.action)
        update()
      }
    }
    if (table.busy) {
      accumulator += dt * HZ * (table.tick > HZ ? 2.2 : 1.17)
      while (table.busy && accumulator >= 1) { accumulator--; table.step() }
      if (!table.busy) accumulator = 0
      react()
    }
    scene.draw(table, time)
  }
  requestAnimationFrame(frame)
}
function openMap() {
  scene.focus = null
  byId('bookTitle').textContent = 'Starfall'
  const pages = byId('pages')
  const date = today()
  const evening = nightly(date)
  pages.replaceChildren()
  const daily = document.createElement('button')
  daily.className = 'gold'
  daily.id = 'daily'
  daily.textContent = (save.medals[date] ? '✓ ' : '') + 'Daily stage · ' + date
  daily.onclick = () => start(evening)
  pages.append(daily)
  for (const region of regions) {
    const h = document.createElement('h3')
    h.textContent = region.name
    h.style.color = region.colour
    const row = document.createElement('div')
    row.className = 'row'
    for (const l of levels.filter(item => item.region === region)) {
      const btn = document.createElement('button')
      const earned = save.medals[l.index]
      btn.classList.toggle('done', !!earned)
      btn.classList.toggle('gold', earned === 2)
      btn.classList.toggle('current', level === l)
      btn.title = l.name
      btn.setAttribute('aria-label', (l.index + 1) + ' ' + l.name + (earned === 2 ? ', comet' : earned ? ', cleared' : ''))
      btn.textContent = l.index + 1
      if (earned) {
        const mark = document.createElement('i')
        mark.textContent = earned === 2 ? '★' : '✓'
        btn.append(mark)
      }
      btn.onclick = () => start(l)
      row.append(btn)
    }
    pages.append(h, row)
  }
  book.showModal()
  book.scrollTop = 0
}
function hint() {
  scene.focus = null
  byId('bookTitle').textContent = level.name
  const pages = byId('pages')
  pages.innerHTML = '<p></p><p><b>Comet medal</b> · ' + medal(level) + '</p>' +
    '<p>Land red stars on the table. Keep Pip asleep. Striped blocks stay put.</p>' +
    '<p>Hold to aim. Release to shoot. Slide clear to cancel. A sun sets off nearby blocks. Pink bows pop together.</p>' +
    '<p>Flip changes gravity for bells alone. Every flip or shot uses one move.</p>' +
    (level.ordered ? '<p>Land in number order. A gold ring marks the next arrival. Ties count together.</p>' : '') +
    '<p>Choose Replay (P) after any finish. Step through moves with ← and →. Try here returns to the start of that move.</p>' +
    (level.sun ? '<p>Sunball (S) turns one blue block into a sun. Hold to check the reach before you let go.</p>' : '') +
    '<p>Arrows aim · Space fires · F flips · Z undoes · R retries · M toggles sound · Esc opens stages</p>'
  pages.firstChild.textContent = level.hint
  book.showModal()
  book.scrollTop = 0
}
function aim(e) {
  if (!table.canPlay || scene.flight || (pointer != null && e.pointerId !== pointer)) return
  scene.aim = { x: e.clientX, y: e.clientY }
  const p = scene.pick(table, scene.aim.x, scene.aim.y)
  scene.focus = targets.has(p?.kind) ? p : null
}
canvas.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button || !table.canPlay || scene.flight) return
  pointer = e.pointerId
  canvas.setPointerCapture(pointer)
  aim(e)
})
canvas.addEventListener('pointermove', aim)
canvas.addEventListener('pointerleave', () => { if (!film && pointer == null) scene.aim = scene.focus = null })
canvas.addEventListener('pointercancel', () => { pointer = scene.aim = scene.focus = null })
canvas.addEventListener('pointerup', e => {
  if (e.pointerId !== pointer) return
  pointer = null
  const p = scene.pick(table, e.clientX, e.clientY)
  scene.aim = null
  fire(p)
})
function undo() { if (moves.length) start(level, moves.slice(0, -1)) }
function charge() {
  if (!level.sun || !table.canPlay || table.spent || scene.flight) return
  table.charged = !table.charged
  say(table.charged ? 'Hold on blue to line up your one Sunball.' : level.intro)
  if (save.sound) note(360, 0.2, table.charged ? 810 : 225)
  update()
}
function mute() {
  save.sound = !save.sound
  if (save.sound) { unlock(); chime(1) }
  storeSave(save)
  update()
}
byId('close').onclick = () => book.close()
byId('proceed').onclick = proceed
byId('map').onclick = openMap
byId('hint').onclick = hint
byId('retry').onclick = () => start(level)
byId('undo').onclick = undo
byId('sound').onclick = mute
byId('watch').onclick = watch
byId('back').onclick = () => seek(film.index - 1, true)
byId('forward').onclick = () => seek(film.index + 1, true)
byId('play').onclick = pause
byId('exit').onclick = exit
byId('branch').onclick = () => {
  const index = film.index
  start(level, moves.slice(0, index))
  say('Back to move ' + (index + 1) + '. ' + level.intro)
}
byId('flip').onclick = () => fire('flip')
byId('sun').onclick = charge
window.addEventListener('pointerdown', () => { if (save.sound) unlock() }, true)
window.addEventListener('keydown', e => {
  if (book.open || e.altKey || e.ctrlKey || e.metaKey) return
  if (save.sound) unlock()
  const k = e.key.toLowerCase()
  if (film) {
    if (k === 'arrowleft') byId('back').click()
    else if (k === 'arrowright') byId('forward').click()
    else if (k === 'escape') exit()
    else if (k === 'm' && !e.repeat) mute()
    else if ((k === ' ' || k === 'p') && !e.repeat) pause()
    else return
    e.preventDefault()
    return
  }
  if (k.startsWith('arrow') && table.canPlay && !scene.flight) {
    const items = table.available.sort((a, b) => scene.center(a).x - scene.center(b).x)
    const i = items.indexOf(scene.focus)
    const step = k === 'arrowright' || k === 'arrowdown' ? 1 : -1
    scene.focus = items[i < 0 ? 0 : (i + step + items.length) % items.length]
    if (scene.focus) {
      canvas.focus()
      const p = scene.focus
      say('Aiming at ' + ({ wood: 'blue support', link: 'pink bow', spark: 'orange sun' })[p.kind] +
        ' · ' + (items.indexOf(p) + 1) + ' of ' + items.length, 2.5)
    }
  } else if (e.repeat) return
  else if (k === ' ' || k === 'enter') {
    if (e.target.closest('button, a')) return
    if (table.won || table.loss) proceed()
    else fire(scene.focus || table.available[0])
  } else if (k === 'p') watch()
  else if (k === 'z') undo()
  else if (k === 'f') fire('flip')
  else if (k === 's') charge()
  else if (k === 'r') start(level)
  else if (k === 'm') mute()
  else if (k === 'escape') openMap()
  else if (k === 'h') hint()
  else return
  e.preventDefault()
})
window.addEventListener('resize', layout)
new ResizeObserver(layout).observe(byId('task'))
function visit() {
  const match = /^#stage-(\d+)$/.exec(location.hash)
  const link = location.hash === '#daily' ? nightly(today()) : match && levels[Number(match[1]) - 1]
  if (link) history.replaceState(null, '', location.pathname + location.search)
  start(link || levels[save.last] || levels[0])
}
visit()
window.addEventListener('hashchange', visit)
requestAnimationFrame(frame)
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {})
