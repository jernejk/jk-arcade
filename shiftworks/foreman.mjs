import {forecast,findOrder,label,matches} from './orders.mjs';

const api=window.__sw;
const tray=document.getElementById('sw-tray');
const board=document.getElementById('sw-board');
const game=document.getElementById('sw-game');
const sheet=document.getElementById('sw-msheet');
const bench=document.createElement('dialog');
bench.className='bench';
bench.setAttribute('aria-labelledby','bench-title');
document.body.append(bench);

const tickets=new WeakMap();
function ticket(run) {
  const state=run.state;
  // A reroll changes the attainable target, selecting a card does not.
  const id=state.shift+'-'+run.rerolls;
  const old=tickets.get(run);
  if (old?.id===id) return old.order;
  const key='shiftworks.order.v1';
  const canSave=!new URLSearchParams(location.search).has('fresh');
  let order=null;
  let runId;
  try {
    if (canSave) runId=JSON.parse(localStorage.getItem('shiftworks.run.v1'))?.runId;
    const saved=runId && JSON.parse(localStorage.getItem(key));
    if (saved?.runId===runId && runId && saved.id===id &&
        ['shipped','bestPkgValue','packagesShipped'].includes(saved.order?.key) &&
        Number.isSafeInteger(saved.order.goal)) order=saved.order;
  } catch { /* Storage is optional. */ }
  if (!order) {
    order=findOrder(run);
    try {
      if (runId) localStorage.setItem(key,JSON.stringify({runId,id,order}));
    } catch { /* Keep this ticket in memory. */ }
  }
  tickets.set(run,{id,order});
  return order;
}

function tag(name,cls,text) {
  const el=document.createElement(name);
  el.className=cls;
  if (text!=null) el.textContent=text;
  return el;
}

const signed=n=>n>0?'+'+n:String(n);
function graph({parcels,result},title) {
  const section=tag('section','shipment');
  const bar=tag('h3','',title);
  bar.append(tag('strong',result.cleared?'pass':'fail',result.shipped+' / '+result.quota));
  const plot=tag('div','parcel-chart');
  plot.setAttribute('role','img');
  plot.setAttribute('aria-label','Package values in order: '+parcels.join(', '));
  const max=Math.max(1,...parcels);
  for (const value of parcels) {
    const col=tag('span',value===max?'peak':'');
    col.style.height=Math.max(5,100*value/max)+'%';
    if (parcels.length<=12) col.textContent=value;
    col.title=String(value);
    plot.append(col);
  }
  section.append(bar,plot,tag('p','',result.packagesShipped+' shipped · best '+result.bestPkgValue+' · +'+result.coinsEarned+' coins'));
  return section;
}

function details(run,order,plan) {
  const {now,next,upgrades}=plan;
  const top=tag('header','');
  const h=tag('h2','','Test belt');
  h.id='bench-title';
  const close=tag('button','btn ghost','Done');
  close.onclick=()=>bench.close();
  top.append(h,close);
  bench.replaceChildren(top);
  if (order) {
    const met=matches(now.result,order);
    bench.append(tag('p','gold-order', '★ '+(met?'Gold order met':'Gold order')+' · '+label(order)+' and meet quota'));
  }
  bench.append(graph(now,'This shift'));
  if (next) bench.append(graph(next,'Next · same line'));
  if (now.work.length) {
    const list=tag('div','work-list');
    for (const m of now.work) {
      const upgrade=upgrades.find(u=>u.id===m.id);
      const btn=tag('button','work-item');
      const name=m.kind.slice(0,1).toUpperCase()+m.kind.slice(1);
      btn.append(tag('b','',String.fromCharCode(65+m.x)+(m.y+1)+' · '+name));
      const stats=[m.hits+' hits'];
      if (m.gate) stats.push(m.gate+' unsuitable');
      if (m.cooldown) stats.push(m.cooldown+' resting');
      if (m.kind==='booster') stats.splice(0,1,'Boosts neighbours');
      btn.append(tag('span','',stats.join(' · ')));
      if (upgrade) btn.append(tag('small','',signed(upgrade.delta)+' output for '+upgrade.cost+' coins'));
      btn.onclick=()=>{
        bench.close();
        if (api.run===run && run.state.phase==='ready') api.tapCell(m.x,m.y);
      };
      list.append(btn);
    }
    bench.append(tag('p','explain','Choose a machine to inspect it. Upgrade gains are for this shift, one change at a time.'),list);
  }
  bench.showModal();
  bench.scrollTop=0;
}

function render() {
  hideCursor();
  const run=api.run;
  if (!run || game.hidden || !tray.firstElementChild || tray.firstElementChild.dataset.planned) return;
  const phase=tray.dataset.phase;
  if (phase!==run.state.phase) return;
  tray.firstElementChild.dataset.planned='1';
  const order=ticket(run);
  const title=tray.querySelector('.tray-title');
  if (phase==='ready') {
    const plan=forecast(run);
    const {result}=plan.now;
    const tip=tray.querySelector('.tray-tip');
    if (!tip || !title) return;
    title.firstElementChild.textContent='Test belt';
    const button=tag('button','test-line');
    const status=tag('span','');
    status.append(tag('b',result.cleared?'pass':'fail',result.shipped+' / '+result.quota),
      tag('small','',result.cleared?'+'+result.coinsEarned+' coins':(result.quota-result.shipped)+' short'));
    button.append(status);
    if (plan.next) {
      const n=plan.next.result;
      const preview=tag('span','');
      preview.append(tag('b',n.cleared?'pass':'fail',n.shipped+' / '+n.quota),tag('small','','Next · same line'));
      button.append(preview);
    }
    button.append(tag('strong','','Details ›'));
    button.onclick=()=>details(run,order,plan);
    tip.replaceWith(button);
  }
  if (order && title && phase!=='place') {
    const desc=title.querySelector('small');
    if (!desc) return;
    desc.className='gold-order';
    desc.textContent='★ Bonus · '+label(order);
    desc.title='Optional gold order · Meet quota too';
  }
  if (order && (phase==='shiftEnd'||phase==='over')) {
    const earned=matches(run.state.results.at(-1),order);
    const stamp=tray.querySelector('.stamp');
    if (stamp && earned) {
      stamp.classList.add('gold-stamp');
      stamp.prepend('★ ');
      stamp.title='Gold order filled · '+label(order);
    }
  }
}

// The classic canvas centres a 6×8 grid with a four-pixel border and
// two 0.4-cell belt ends. Use its CSS pixels, independent of device scale.
const cursor=tag('div','sw-focus');
cursor.hidden=true;
board.parentElement.append(cursor);
let focused;
function hideCursor() {
  cursor.hidden=true;
  focused=null;
}
function drawCursor() {
  if (!focused) return;
  const {cols,rows}=api.run.layout;
  const size=Math.min((board.clientWidth-8)/cols,(board.clientHeight-8)/(rows+0.8));
  const x=board.offsetLeft+(board.clientWidth-size*cols)/2+size*focused.x;
  const y=board.offsetTop+(board.clientHeight-size*rows)/2+size*focused.y;
  Object.assign(cursor.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'});
  cursor.hidden=false;
}
new ResizeObserver(drawCursor).observe(board);
document.addEventListener('pointerdown',hideCursor);
document.addEventListener('keydown',event=>{
  if (!api.run || game.hidden || bench.open || event.ctrlKey || event.altKey || event.metaKey) return;
  const run=api.run;
  const phase=run.state.phase;
  const action=id=>tray.querySelector('[data-action="'+id+'"]')?.click();
  const key=event.key;
  if (!sheet.hidden) {
    if (key==='Escape') sheet.querySelector('[data-action="close-sheet"]')?.click();
    return;
  }
  if (phase==='draft' && /^[1-4]$/.test(key)) action('offer-'+(Number(key)-1));
  else if (phase==='place' && key==='Escape') action('cancel-pick');
  else if (phase==='ready' && key.toLowerCase()==='u') action('undo');
  else if (phase==='place' && key.startsWith('Arrow')) {
    const {cols,rows}=run.layout;
    if (!focused) focused={x:Math.floor(cols/2),y:Math.floor(rows/2)};
    focused.x=Math.max(0,Math.min(cols-1,focused.x+(key==='ArrowRight')-(key==='ArrowLeft')));
    focused.y=Math.max(0,Math.min(rows-1,focused.y+(key==='ArrowDown')-(key==='ArrowUp')));
    drawCursor();
  } else if (phase==='place' && focused && key==='Enter') api.tapCell(focused.x,focused.y);
  else if (key==='Tab') return hideCursor();
  else return;
  event.preventDefault();
});
const observer=new MutationObserver(render);
observer.observe(tray,{childList:true});
observer.observe(game,{attributes:true,attributeFilter:['hidden']});
render();
