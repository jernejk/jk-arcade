(function () {
  'use strict'
  if (window.__smBootFailed) return
  const R = window.PalsRules
  const { caps, icon, names, pip, screw } = window.PalsArt
  const $ = id => document.getElementById(id)
  const key = 'squash-merge:key-pals:v1'
  const dateKey = () => {
    const d=new Date()
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
  }
  const valid = id=>typeof id==='string' && /^(?:[1-9]|1[012]|\d{4}-\d\d-\d\d|extra[1-9]\d{0,7})$/.test(id)
  let data
  try { data=JSON.parse(localStorage.getItem(key)) } catch {}
  if (!data || typeof data!=='object' || Array.isArray(data)) data={}
  if (!data.games || typeof data.games!=='object' || Array.isArray(data.games)) data.games={}
  let saved=true
  function save() {
    try { localStorage.setItem(key,JSON.stringify(data)) }
    catch { saved=false }
  }
  let audio, volume
  function sound(...notes) {
    if (data.mute) return
    try {
      if (!audio) {
        audio=new (window.AudioContext||window.webkitAudioContext)()
        volume=audio.createGain()
        volume.connect(audio.destination)
      }
      if (audio.state!=='running') audio.resume().catch(()=>{})
      volume.gain.value=.12
      notes.forEach((hz,i)=>{
        const osc=audio.createOscillator(), gain=audio.createGain()
        const t=audio.currentTime+i*.072
        osc.type=i%2?'sine':'triangle'
        osc.frequency.setValueAtTime(hz*1.045,t)
        osc.frequency.exponentialRampToValueAtTime(hz,t+.035)
        gain.gain.setValueAtTime(.001,t)
        gain.gain.exponentialRampToValueAtTime(.8,t+.006)
        gain.gain.exponentialRampToValueAtTime(.001,t+.21)
        osc.connect(gain).connect(volume)
        osc.start(t)
        osc.stop(t+.22)
      })
    } catch {}
  }
  const tool=(id,label,glyph,text='')=>`<button id="${id}" aria-label="${label}" title="${label}">${icon(glyph)}${text}</button>`
  document.title='Key Pals · Squash & Merge'
  document.querySelector('meta[name=theme-color]').content='#235555'
  $('app').innerHTML=`
    <header>
      <a id="classic" href="./index.html">${icon('branch')} Classic</a>
      <div class="utils">${tool('sound','Mute sound','sound')}${tool('help','How to play','help')}</div>
    </header>
    <main>
      <aside>
        <h1>Key <span>Pals</span></h1>
        <div id="pip">${pip}</div>
        <section id="ticket">
          <small id="edition"></small><h2 id="shift"></h2>
          <div id="tip" role="status"></div>
        </section>
        <nav>${tool('shifts','Choose a shift','shifts','Shifts')}${tool('daily','Daily puzzle','day','Daily')}</nav>
      </aside>
      <article>
        <div id="readout">
          <div><small>Pairs</small><strong id="pairs"></strong></div>
          <div><small>Points</small><strong id="points"></strong><span id="goal"></span></div>
          <div><small>Slide</small><span id="flow"></span></div>
        </div>
        <div id="board" role="group" aria-label="Match two identical bots in one row or column">
          <div id="slots"></div>
          <svg id="wire" viewBox="0 0 100 100" aria-hidden="true"></svg>
        </div>
        <footer>
          ${tool('undo','Undo last pair','undo','Undo')}
          ${tool('hint','Show a winning move','hint','Hint')}
          ${tool('reset','Restart shift','reset','Reset')}
        </footer>
      </article>
    </main>
    <dialog aria-labelledby="heading"><button id="close" aria-label="Close">${icon('close')}</button><div id="sheet"></div></dialog>`
  const board=$('board'), modal=document.querySelector('dialog')
  // Touch can retarget the compatibility click to Replay if the final
  // pair opens the result sheet under a finger during pointerup.
  let pressedInDialog=false
  document.addEventListener('pointerdown',e=>{pressedInDialog=modal.open && modal.contains(e.target)},true)
  modal.addEventListener('click',e=>{
    if (!pressedInDialog && (e.detail || e.pointerType || e.sourceCapabilities?.firesTouchEvents)) {
      e.preventDefault()
      e.stopImmediatePropagation()
    }
  },true)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const arrows={D:0,L:90,U:180,R:270}
  const dirs={D:'down',L:'left',U:'up',R:'right'}
  let deal, game, record, selected, suggestion, cursor, drag, stuck, completed, recovery
  let history=[], moves=[]
  function modeTitle(id) {
    if (id.startsWith('extra')) return 'Overtime '+id.slice(5)
    if (id.includes('-')) return 'Daily · '+id.slice(5).split('-').reverse().join('/')
    return 'Shift '+id.padStart(2,'0')+' / 12'
  }
  function persist() {
    record.moves=moves
    data.current=deal.key
    data.games[deal.key]=record
    save()
  }
  function open(id,reset=false) {
    recovery=null
    if (!valid(id)) id='1'
    deal=R.generate(id)
    record=data.games[id]
    if (!record || typeof record!=='object'||Array.isArray(record)) record={}
    if (!Number.isInteger(record.best)) record.best=0
    game=deal.start
    history=[]
    moves=[]
    if (!reset && Array.isArray(record.moves)) {
      for(const pair of record.moves) {
        if (!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isInteger)) break
        const next=R.play(game,...pair)
        if (!next) break
        moves.push(pair)
        history.push(game)
        game=next
      }
    }
    board.style.setProperty('--n',game.n)
    $('slots').innerHTML=game.cells.map((v,i)=>`<button class="slot" tabindex="-1" data-index="${i}"></button>`).join('')
    cursor=game.cells.findIndex(x=>x>0)
    $('edition').textContent=modeTitle(id)
    $('shift').textContent=deal.name
    $('daily').classList.toggle('active',id===dateKey())
    persist()
    render()
    if (!game.left) finish()
  }
  const slot=i=>$('slots').children[i]
  const center=i=>[(i%game.n+.5)*100/game.n,(Math.floor(i/game.n)+.5)*100/game.n]
  function wire(a,b) {
    if (a==null || b==null) { $('wire').innerHTML=''; return }
    const [x,y]=center(a), [u,v]=center(b)
    const size=3.3/game.n
    $('wire').innerHTML=`<path d="M${x} ${y}L${u} ${v}" stroke="#392139" stroke-width="${size*3}"/>
      <path d="M${x} ${y}L${u} ${v}" stroke="#ffef90" stroke-width="${size*1.8}"/>
      <circle cx="${x}" cy="${y}" r="${size*2}" fill="#fff4ad" stroke="#392139"/>
      <circle cx="${u}" cy="${v}" r="${size*2}" fill="#fff4ad" stroke="#392139"/>`
  }
  function feedback(text) {
    $('tip').textContent=text || (stuck ? 'No pairs left. Hint can find a way back.' :
      game.turn ? (game.cells.includes(-1)?'Screws stop slides. Wires pass through.':'Longer wires earn more points.') :
      'Pair matching bots in a row or column.')
  }
  function mark(text,hover) {
    wire(selected,hover??suggestion)
    const after=hover!=null && R.play(game,selected,hover)
    board.classList.toggle('forecast',!!after)
    if (after) {
      const count=R.options(after).length
      text='+'+(after.score-game.score)+' · '+(!after.left?'Desk cleared!':
        count?count+(count===1?' wire next':' wires next'):'No pairs left!')
      board.classList.toggle('stranded',!!after.left&&!count)
    }
    for(const cell of $('slots').children) {
      const i=Number(cell.dataset.index)
      const value=R.link(game,selected,i)
      cell.classList.toggle('chosen',i===selected)
      cell.classList.toggle('option',!!value)
      cell.classList.toggle('hinted',i===suggestion||i===hover)
      cell.setAttribute('aria-pressed',String(i===selected))
      if(value) {
        const next=R.play(game,selected,i)
        const dead=next.left>0 && !R.options(next).length
        cell.dataset.worth=dead?'×':'+'+value
        cell.setAttribute('aria-description',dead?'No pairs after this slide':value+' points')
      } else {
        delete cell.dataset.worth
        cell.removeAttribute('aria-description')
      }
      if (after && game.cells[i]>0) {
        const dest=after.ids.indexOf(game.ids[i])
        if (dest<0) cell.style.setProperty('--land','scale(.54)')
        else {
          const x=(dest%game.n-i%game.n)*102.04
          const y=(Math.floor(dest/game.n)-Math.floor(i/game.n))*102.04
          cell.style.setProperty('--land','translate('+x+'%,'+y+'%)')
        }
      }
    }
    feedback(text)
  }
  function render(previous) {
    drag=null
    selected=suggestion=null
    completed=!game.left
    stuck=!completed&&!R.options(game).length
    $('pairs').textContent=game.turn+'/'+deal.start.left
    $('points').textContent=game.score
    $('goal').innerHTML=icon('star')+deal.target
    const d=game.pattern[game.turn%game.pattern.length]
    const after=game.pattern[(game.turn+1)%game.pattern.length]
    $('flow').innerHTML=icon('arrow')+(after===d?'':icon('arrow'))
    $('flow').firstChild.style.transform='rotate('+arrows[d]+'deg)'
    $('flow').lastChild.style.transform='rotate('+arrows[after]+'deg)'
    $('flow').setAttribute('aria-label',dirs[d]+(d===after?'':', then '+dirs[after]))
    $('undo').disabled=!moves.length
    $('reset').disabled=!moves.length
    if (!(game.cells[cursor]>0)) cursor=game.cells.findIndex(x=>x>0)
    game.cells.forEach((species,i)=>{
      const cell=slot(i)
      const label=names[species]|| (species?'Screw':'Empty')
      cell.setAttribute('aria-label',label+', row '+(Math.floor(i/game.n)+1)+', column '+(i%game.n+1))
      cell.disabled=species<=0
      cell.tabIndex=i===cursor?0:-1
      const old=previous && species>0 ? previous.ids.indexOf(game.ids[i]) : i
      if (old===i && cell.dataset.bot===String(species)) return
      cell.dataset.bot=species
      cell.innerHTML=species<0?screw:(species>0?caps[species]:'')
      if (species>0) cell.firstChild.style.setProperty('--delay',(-game.ids[i]*.37)+'s')
      if (old>=0 && old!==i && !reduce.matches) {
        const x=(old%game.n-i%game.n)*100
        const y=(Math.floor(old/game.n)-Math.floor(i/game.n))*100
        cell.animate([{transform:'translate('+x+'%,'+y+'%)'},{transform:'translate(0,0)'}],
          {duration:290,easing:'cubic-bezier(.2,.8,.3,1.16)'})
      }
    })
    mark()
  }
  function burst(i,value) {
    const [x,y]=center(i)
    const badge=document.createElement('b')
    badge.className='pop'
    badge.style.left=x+'%'
    badge.style.top=y+'%'
    badge.textContent='+'+value
    board.append(badge)
    setTimeout(()=>badge.remove(),700)
    if (reduce.matches) return
    for(let j=0;j<10;j++) {
      const dot=document.createElement('i')
      const angle=j*Math.PI/5, r=25+(j%3)*13
      dot.className='confetti'
      dot.style.cssText='left:'+x+'%;top:'+y+'%;background:'+['#ffca49','#ff8878','#a6ffca'][j%3]
      board.append(dot)
      dot.animate([{transform:'scale(1)'},{transform:'translate('+Math.cos(angle)*r+'px,'+Math.sin(angle)*r+'px) rotate(200deg) scale(.15)',opacity:0}],{duration:440,easing:'ease-out'}).onfinish=()=>dot.remove()
    }
  }
  function choose(i) {
    if (completed || !(game.cells[i]>0)) return
    cursor=i
    const prev=selected
    if (i===prev) { selected=suggestion=null;mark();return }
    const next=R.play(game,prev,i)
    if (next) {
      history.push(game)
      moves.push([prev,i])
      const value=next.score-game.score
      game=next
      if (!game.left) record.best=Math.max(record.best,game.score)
      persist()
      render(history.at(-1))
      burst(i,value)
      sound(392,523,523+value*78)
      if (!game.left) finish()
      else if (!stuck) feedback('+'+value+' points · '+(game.left===1?'Last pair!':'Next slide '+dirs[game.pattern[game.turn%game.pattern.length]]))
      return
    }
    suggestion=null
    selected=i
    sound(300+game.cells[i]*55)
    const matches=game.cells.filter((_,j)=>R.link(game,i,j))
    mark(!matches.length?'No twin in line. Pick another bot.':'Drag to preview. × leaves no pairs.')
  }
  function undo() {
    if (!history.length) return
    const previous=game
    game=history.pop()
    moves.pop()
    persist()
    render(previous)
    sound(520,330)
  }
  function hint() {
    if (!game.left) return
    recovery=R.rescue(deal,history,game,moves)
    if (recovery.turn!==game.turn) {
      const n=game.turn-recovery.turn
      const kept=history[recovery.turn].score
      show('Recover a route?',`
        <p>${recovery.uncertain?'Pip found a clear route from earlier in this shift.':'No route clears the desk from here.'}</p>
        <p>Go back ${n} ${n===1?'wire':'wires'} and keep ${kept} points. Pip will mark the next pair.</p>
        <div class="choices"><button>Stay</button><button class="active" data-action="recover">Go back</button></div>`)
      sound(240,180)
    } else follow()
  }
  function follow() {
    if (!recovery) return
    if (recovery.turn!==game.turn) {
      const before=game
      game=history[recovery.turn]
      moves.length=history.length=game.turn
      persist()
      render(before)
    }
    ;[selected,suggestion]=recovery.move
    recovery=null
    cursor=selected
    mark('Tap the other end of the wire.')
    sound(600,800)
  }
  const targetAt=e=>Number(document.elementFromPoint(e.clientX,e.clientY)?.closest('.slot')?.dataset.index)
  board.addEventListener('pointerdown',e=>{
    if (e.button!==0||!e.isPrimary) return
    const i=targetAt(e)
    if (!(game.cells[i]>0)) return
    e.preventDefault()
    board.setPointerCapture(e.pointerId)
    drag={i,x:e.clientX,y:e.clientY,from:selected,tip:suggestion}
    selected=i
    suggestion=null
    mark('Drag to a glowing twin or tap to select.')
  })
  board.addEventListener('pointermove',e=>{
    if (!drag||!e.isPrimary) return
    if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7) return
    drag.moved=true
    const i=targetAt(e), value=R.link(game,drag.i,i)
    if (drag.last===i) return
    drag.last=i
    mark(value?'Release for +'+value+' points':'Drag to a glowing twin.',value?i:null)
  })
  function cancel() {
    drag=null
    selected=suggestion=null
    mark()
  }
  board.addEventListener('pointercancel',cancel)
  board.addEventListener('pointerup',e=>{
    if (!drag||!e.isPrimary) return
    const d=drag, i=targetAt(e)
    drag=null
    if (R.link(game,d.i,i)) choose(i)
    else if (d.i===i && !d.moved) {selected=d.from;suggestion=d.tip;choose(i)}
    else cancel()
  })
  board.addEventListener('click',e=>{
    if (!e.detail) choose(Number(e.target.closest('.slot')?.dataset.index))
  })
  window.addEventListener('resize',()=>{if(drag) cancel()})
  function show(title,html) {
    $('sheet').innerHTML='<h2 id="heading">'+title+'</h2>'+html
    if (!modal.open) modal.showModal()
    modal.scrollTop=0
  }
  function close() { modal.close() }
  $('close').onclick=close
  function rating(n) {
    return [1,2,3].map(i=>`<span class="${n>=i?'lit':''}">${icon('star')}</span>`).join('')
  }
  function chooseShift() {
    const done=Object.values(data.games).filter(g=>g?.best>0).length
    const extra=Object.keys(data.games).filter(id=>id.startsWith('extra')&&valid(id)).map(id=>Number(id.slice(5)))
    const latest=Math.max(1,...extra)
    const tile=(id,label)=>{
      const best=data.games[id]?.best
      const progress=data.games[id]?.moves?.length
      return `<button data-deal="${id}" class="${id===deal.key?'active':''}">${label}
        <small>${best?rating(R.stars(R.generate(id),best)):progress?'Resume':'Play'}</small></button>`
    }
    show('Shifts',`<p>${done} keyboards cleared · ${saved?'Best scores saved':'Session only'}</p>
      <div class="grid">${R.shifts.map((_,i)=>tile(String(i+1),String(i+1).padStart(2,'0'))).join('')}</div>
      <div class="choices">${tile(dateKey(),'Daily')}${tile('extra'+latest,'Overtime '+latest)}</div>
      ${latest>1?'<button data-deal="extra'+(latest-1)+'">Previous overtime</button>':''}`)
  }
  function finish() {
    const id=deal.key
    const next=id.includes('-')||id==='12'?'extra1':id.startsWith('extra')?'extra'+(Number(id.slice(5))+1):String(Number(id)+1)
    const qty=R.stars(deal,game.score)
    const end=R.shifts.every((_,i)=>data.games[i+1]?.best)
    show(end&&id==='12'?'All shifts shipped!':'Keyboard clear!',`
      <div class="rating">${rating(qty)}</div>
      <h3>${game.score} points · Best ${record.best}</h3>
      <p>${qty===3?'Pip approves this pull request.':'Reach '+deal.target+' points for three stars.'}</p>
      <button class="active" data-deal="${next}">${modeTitle(next)} ${icon('next')}</button>
      <div class="choices"><button data-action="again">Replay</button><button data-action="list">Shifts</button></div>`)
    sound(523,659,784,1046)
  }
  modal.addEventListener('close',()=>{
    if (completed) feedback('Cleared! Reset to replay or pick Shifts.')
  })
  $('sheet').onclick=e=>{
    const button=e.target.closest('button')
    if (!button) return
    const {action,deal:id}=button.dataset
    if (action==='list') return chooseShift()
    close()
    if (id) open(id)
    if (action==='again') open(deal.key,true)
    if (action==='recover') follow()
  }
  $('shifts').onclick=chooseShift
  $('help').onclick=()=>show('Wire the twins',`
    <div class="demo">${caps[1]}<span></span>${caps[2]}<span></span>${caps[1]}</div>
    <p>Tap two matching bots in one row or column, or drag between them. Wires can cross anything.</p>
    <p>Each socket along the wire is worth one point, including both ends. The remaining keys slide with the large arrow. A small arrow previews the next slide.</p>
    <p>Drag to a twin and hold to preview the slide. A × means that wire leaves no pairs. Slide off to cancel.</p>
    <p>Clear all pairs. Earn two stars at ${deal.silver} and three at ${deal.target}. If you get stuck, Hint can find a way back.</p>
    <small>Arrows to move · Enter or Space to pair<br>Z undo · H hint · M mute · Esc cancel</small>
    <p>${saved?'Daily changes at local midnight. Progress stays in this browser.':'Storage is unavailable. Progress lasts for this session.'}</p>
    <button class="active">Got it</button>`)
  $('daily').onclick=()=>open(dateKey())
  $('reset').onclick=()=>show('Reset this shift?', '<p>Your best score stays.</p><div class="choices"><button>Cancel</button><button class="active" data-action="again">Reset</button></div>')
  $('undo').onclick=undo
  $('hint').onclick=hint
  function updateMute() {
    const label=data.mute?'Enable sound':'Mute sound'
    $('sound').innerHTML=icon(data.mute?'muted':'sound')
    $('sound').setAttribute('aria-label',label)
    $('sound').title=label
    if (volume&&data.mute) volume.gain.value=0
  }
  $('sound').onclick=()=>{data.mute=!data.mute;save();updateMute();sound(523,784)}
  window.addEventListener('keydown',e=>{
    if (modal.open||e.ctrlKey||e.metaKey||e.altKey) return
    const k=e.key.toLowerCase()
    const dir={arrowleft:-1,arrowright:1,arrowdown:game.n,arrowup:-game.n}[k]
    if (dir && !completed) {
      const n=game.n
      for(let j=0;j<n*n;++j) {
        const trial=(cursor+dir+n*n)%(n*n)
        cursor=trial
        if (game.cells[trial]>0) break
      }
      if (selected!=null) mark('Choose a glowing twin.',R.link(game,selected,cursor)?cursor:null)
    } else if (k==='z') undo()
    else if (k==='m') return $('sound').click()
    else if (k==='escape') cancel()
    else if (k==='h') hint()
    else if ((k==='enter'||k===' ')&&(e.target===document.body||board.contains(e.target))) choose(cursor)
    else return
    e.preventDefault()
    for(const el of $('slots').children) el.tabIndex=-1
    if (!completed) {slot(cursor).tabIndex=0;slot(cursor).focus({preventScroll:true})}
  })
  updateMute()
  open(location.hash === '#daily' ? dateKey() : data.current)
  if (location.protocol!=='file:' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then(reg=>{
      function update() {
        if (!reg.waiting || !navigator.serviceWorker.controller) return
        const channel=new MessageChannel()
        const timer=setTimeout(()=>channel.port1.close(),4000)
        channel.port1.onmessage=()=>{ clearTimeout(timer); channel.port1.close() }
        reg.waiting.postMessage({t:'sm-take-over'},[channel.port2])
      }
      update()
      reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',update))
      if (navigator.serviceWorker.controller)
        navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})
    }).catch(()=>{})
  }
})()
