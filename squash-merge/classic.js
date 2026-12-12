// Classic enhancement. Read only information exposed by the existing controls.
// Sends still go through the original button handler, including drafts and Rebase.
(() => {
  const root = document.getElementById('app')
  const find = selector => document.querySelector('.stage:not(.ghost) '+selector)
  const lanes = () => [...document.querySelectorAll('.stage:not(.ghost) .sm-wt')]
  const totalsKey='squash-merge:clean-builds:v1'
  let records={}
  try {
    const stored=JSON.parse(localStorage.getItem(totalsKey))
    if (stored && typeof stored==='object'&&!Array.isArray(stored)) records=stored
  } catch {}
  const ribbon=document.createElement('div')
  ribbon.id='scout'
  ribbon.hidden=true
  ribbon.setAttribute('role','status')
  document.body.append(ribbon)
  const topOf = el=>el?.getAttribute('aria-label')?.match(/send the top (.+?) PR, (\d+) left/i)
  let held, current, keyboard
  function clear() {
    held=current=keyboard=null
    ribbon.hidden=true
    for (const item of lanes()) item.removeAttribute('data-scout')
  }
  function inspect(item) {
    if (current===item) return
    current=item
    const stack=lanes()
    const top=topOf(item)
    for (const other of stack) {
      const pair=top && top[1].toLowerCase()!=='draft' && topOf(other)?.[1]===top[1]
      if (other===item) other.dataset.scout='active'
      else if (pair) other.dataset.scout='twin'
      else other.removeAttribute('data-scout')
    }
    if (!item) { ribbon.hidden=true;return }
    const left=stack[0].getBoundingClientRect(), end=stack.at(-1).getBoundingClientRect()
    const word=find('.is-rebasing')?'Rebase':keyboard?'Enter to send':'Release to send'
    ribbon.textContent=top ? top[1]+' · '+top[2]+' left  /  '+word : 'Draft · '+word
    ribbon.style.left=(left.left+end.right)/2+'px'
    ribbon.style.top=Math.max(0,left.top-30)+'px'
    ribbon.hidden=false
  }
  const enabled = item=>item&&!item.disabled&&item.getAttribute('aria-disabled')!=='true'
  function at(e) {
    const item=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sm-wt')
    return enabled(item)?item:null
  }
  function send(item) {
    clear()
    if (!enabled(item)||!item.isConnected) return
    item.click()
    if (document.documentElement.dataset.motion!=='reduce'&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
      item.animate([{boxShadow:'inset 0 0 0 3px #69ffd0, inset 0 0 34px #53f4bc88'},{boxShadow:'inset 0 0 0 0 transparent'}],{duration:370})
  }
  window.addEventListener('pointerdown',e=>{
    const item=e.target.closest?.('.stage:not(.ghost) .sm-wt')
    if (!item) {clear();return}
    if (e.button!==0||!e.isPrimary||!enabled(item)) return
    e.preventDefault()
    e.stopPropagation()
    clear()
    held=e.pointerId
    item.setPointerCapture(held)
    inspect(item)
  },true)
  window.addEventListener('pointermove',e=>{
    if (held===e.pointerId) inspect(at(e))
  },true)
  window.addEventListener('pointerup',e=>{
    if (held===e.pointerId) send(at(e))
  },true)
  for(const event of ['resize','blur','pointercancel']) window.addEventListener(event,clear)
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey) return
    if (find('.title-screen')&&(e.key==='Enter'||e.key===' ')&&e.target===document.body) {
      e.preventDefault()
      find('[data-testid=play]')?.click()
      return
    }
    const stack=lanes().filter(enabled)
    if (!stack.length) return
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault()
      const step=e.key==='ArrowLeft'?-1:1
      const i=stack.indexOf(current)
      keyboard=true
      const item=stack[(i<0?(step===1?0:stack.length-1):i+step+stack.length)%stack.length]
      item.focus({preventScroll:true})
      inspect(item)
    } else if (keyboard&&(e.key==='Enter'||e.key===' ')) {
      e.preventDefault()
      if (!e.repeat) send(current)
    } else if(e.key.toLowerCase()==='m') {
      find('.sm-header .sm-icon:last-child')?.click()
    } else if(e.key!=='Shift') clear()
  })
  function refresh() {
    const menu=find('.title-menu')
    if (menu&&!menu.querySelector('.pals-link')) {
      const link=document.createElement('a')
      link.className='pals-link'
      link.id='to-pals'
      link.href='?pals'
      link.innerHTML='<span class="mini-bot" aria-hidden="true"><i></i></span><span>Key Pals<small>Pair the desk bots</small></span><b>›</b>'
      menu.insertBefore(link,menu.querySelector('.title-row'))
      const tagline=find('.tagline')
      if (tagline) tagline.textContent=Object.keys(records).length ? Object.keys(records).length+' clean build'+(Object.keys(records).length===1?'':'s')+' · no tools' : 'Send four matching PRs to a bot.'
    }
    if(current&&!current.isConnected) clear()
    for(const item of lanes()) {
      const label=String(Number(item.dataset.wt)+1)
      if(item.dataset.shortcut!==label) {
        item.dataset.shortcut=label
        item.setAttribute('aria-keyshortcuts',label)
      }
      const top=topOf(item)
      const value=top ? top[2] : ''
      if(item.dataset.remaining!==value) item.dataset.remaining=value
    }
    const results=find('[data-screen="results"] .stats')
    if (results&&!results.parentNode.querySelector('.clean-build')) {
      const [peak,,tools]=[...results.querySelectorAll('dd')].map(d=>parseInt(d.textContent,10))
      if (!Number.isFinite(peak)||!Number.isFinite(tools)) return
      const label=find('.results-kicker').textContent
      const note=document.createElement('div')
      note.className='clean-build'
      if (tools===0) {
        const record=records[label]
        const better=record==null||peak<record
        if (better) {
          records[label]=peak
          try {localStorage.setItem(totalsKey,JSON.stringify(records))} catch {}
        }
        note.textContent=(better?'★ New clean build':'✓ Clean build')+' · best peak '+records[label]
      } else {
        note.textContent=records[label]!=null?'Clean build record · peak '+records[label]:'Try a clean build · win without tools'
      }
      results.after(note)
    }
  }
  new MutationObserver(refresh).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-label','disabled']})
  refresh()
})()
