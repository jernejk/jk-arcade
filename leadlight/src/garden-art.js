import {cells,dyes,hues} from './garden.js';
import {cornerPoints,DIR_NAMES,dirVector,key,toPixel} from './hex.js';
import {el,calm} from '../../arcade-kit.mjs';

const size=38;
const point=c=>toPixel(...c,size);
const shift=({x,y})=>'translate('+x+' '+y+')';
const hex=cornerPoints(0,0,size).map(pair=>pair.join(',')).join(' ');
const repeat=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join('');
const lines=(count,inside)=>repeat(count,i=>`<g transform="rotate(${i*360/count})">${inside}</g>`);
const defs=`<defs>
  <polygon id="hex" points="${hex}"/>
  <linearGradient id="lead" x2=".2" y2="1"><stop stop-color="#f7d698"/><stop offset=".5" stop-color="#a26e47"/><stop offset="1" stop-color="#53352e"/></linearGradient>
  <radialGradient id="clear"><stop stop-color="#d5b78e" stop-opacity=".53"/><stop offset="1" stop-color="#345869" stop-opacity=".26"/></radialGradient>
  ${dyes.map((c,i)=>`<linearGradient id="p${i}" x1="0" x2=".45" y2="1">
    <stop stop-color="#fff0c7"/><stop offset=".3" stop-color="${c}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="#331832"/></linearGradient>`).join('')}
  <g id="sun">
    ${lines(12,'<path d="M-2 -17 0 -27 2 -17" fill="#ffdf8b"/>')}
    <circle r="15" fill="#ec963b" stroke="#fff6b1" stroke-width="2.5"/>
    <circle r="9" fill="#fff5ad"/>
  </g>
  <g id="facets">
    ${lines(6,'<path d="M0 -35 30 -17 14 -8Z" fill="#fff" opacity=".13"/><path d="M0 -35 14 -8 0 0Z" fill="#171325" opacity=".095"/>')}
    <path d="M-27 1V-15L-1 -30" fill="none" stroke="#fff8d6" opacity=".62" stroke-width="2.5" stroke-linecap="round"/>
  </g>
  <g id="rosette">${lines(6,'<path d="M0 0Q-15 -14 0 -30Q15 -14 0 0" fill="#618e9d" stroke="#c6ac87" stroke-width="1.3"/>')}</g>
  <g id="blade">
    <path d="M-15 -3H3V-10L18 0 3 10V3H-15Z" fill="#fff1b0" stroke="#372123" stroke-linejoin="round" stroke-width="2.7"/>
  </g>
</defs>`;

function blossom(beam,index,opened,mode) {
  const col=dyes[beam.goal];
  const text=mode==='order'?index+1:opened?'✓':mode==='duet'?(index<2?'A':'B'):'';
  return `<g transform="${shift(point(beam.end))}" data-flower="${index}">
    <g class="${opened?'bloom':'bud'}">
      <circle r="27" fill="#1f1519" stroke="${opened?'#ffdc81':'#8a684b'}" stroke-width="2.4"/>
      ${lines(8,`<path d="M0 0C-10 -12 -7 -23 0 -25C7 -23 10 -12 0 0" stroke="${opened?'#fff8cc':'#fcdc9c'}" stroke-width="1.3" fill="${col}"/>`)}
      <circle r="${text?12:7}" fill="${text?'#231827':col}" stroke="#ffe799" stroke-width="2"/>
      ${text?`<text text-anchor="middle" y="6" font-size="17" font-weight="bold" fill="#fff1c5">${text}</text>`:''}
    </g>
  </g>`;
}
export function paint(w,state,previous=state.lit) {
  const svg=el('glass'), radius=(w.radius+1.52)*size*Math.sqrt(3);
  svg.setAttribute('viewBox',[-radius,-radius,radius*2,radius*2].join(' '));
  const board=cells(w.radius).map(point);
  let scene=defs+`<circle r="${radius-6}" fill="#17172280" stroke="#e3b7654d" stroke-width="2"/>
    <circle r="${radius-12}" fill="none" stroke="#e8bf70a3" stroke-width="3" stroke-dasharray="1 9"/>
    ${lines(24,`<path d="M0 -${radius-22}Q-25 -${radius*.61} 0 -${radius*.23}Q25 -${radius*.61} 0 -${radius-22}" stroke="#dfbf7840" stroke-width="1.2" fill="#3a567134"/>`)}`;
  for (const [width,colour] of [[22,'#170f13'],[17,'url(#lead)'],[9,'#483032']]) {
    scene+=board.map(c=>`<use href="#hex" transform="${shift(c)}" fill="#302734" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round"/>`).join('');
  }
  scene+=board.map(c=>`<g transform="${shift(c)}">
    <use href="#hex" fill="url(#clear)" stroke="#1b131c" stroke-width="3"/>
    <use href="#rosette" opacity=".32"/><circle r="3.5" fill="#b09165"/>
  </g>`).join('');
  const pigments=new Map();
  const arrows=[];
  for(const p of w.panes) {
    if (!(state.left & 1<<p.i)) continue;
    const at=point([p.q,p.r]);
    pigments.set(key(p.q,p.r),p.hue);
    scene+=`<g transform="${shift(at)}" data-piece="${p.i}">
      <use href="#hex" fill="url(#p${p.hue})" stroke="#160f1b" stroke-width="3.5"/>
      <use href="#facets"/>
      ${p.hue===8?'<path d="M-20 -16H20M-20 -9H20M-20 11H20M-20 18H20" stroke="#bccbcd" stroke-width="3"/>':''}
    </g>`;
    arrows.push(`<g transform="${shift(at)}" class="pane" id="pane-${p.i}" data-index="${p.i}" role="button"
      aria-label="${hues[p.hue]} · ${DIR_NAMES[p.d]}${p.blockers & state.left?' · blocked':''}">
      <use href="#hex" fill="transparent" class="rim"/>
      <use href="#blade" transform="rotate(${-60*p.d})"/>
    </g>`);
  }
  for (const [i,beam] of w.rays.entries()) {
    const points=[beam.start,...beam.line,beam.end];
    let mix=0;
    scene+=`<g id="light-${i}" class="light"><use href="#sun" transform="${shift(point(beam.start))}"/>`;
    for(let j=1;j<points.length;j++) {
      const a=point(points[j-1]),b=point(points[j]);
      mix|=pigments.get(key(...points[j-1]))||0;
      if (mix>=8) break;
      const d=`M${a.x} ${a.y}L${b.x} ${b.y}`;
      scene+=`<path d="${d}" stroke="#24172f" opacity=".68" stroke-width="11"/>
        <path d="${d}" stroke="${dyes[mix]}" stroke-width="7"/>
        <path class="shine" d="${d}" stroke="#fffef2" stroke-dasharray="5 15" stroke-width="2"/>`;
    }
    scene+=blossom(beam,i,state.lit & 1<<i,w.mode)+'</g>';
  }
  svg.innerHTML=scene+arrows.join('');
  if (!calm.matches) for(const [i] of w.rays.entries()) {
    if ((state.lit & 1<<i) && !(previous & 1<<i)) {
      svg.querySelector('#light-'+i+' .bloom').animate([
        {transform:'scale(.58) rotate(-45deg)'},{transform:'scale(1.28)'},{transform:'scale(1)'}],{duration:620});
    }
  }
}

export function fly(p) {
  if (calm.matches) return;
  const at=point([p.q,p.r]), u=dirVector(p.d);
  const g=document.querySelector('[data-piece="'+p.i+'"]');
  g.classList.add('flying');
  g.append(el('pane-'+p.i));
  el('pane-'+p.i).removeAttribute('transform');
  g.animate([{transform:`translate(${at.x}px,${at.y}px)`},
    {transform:`translate(${at.x+u.x*225}px,${at.y+u.y*225}px)`,opacity:0}],{duration:265,fill:'forwards'});
}
