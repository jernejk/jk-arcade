import {colours, names, groups, rack} from './switchyard.mjs';
import {el, calm} from '../../arcade-kit.mjs';

const paints = [
  ['#ffbe9a','#ff626c','#c52e54','#971c46'],
  ['#bcfff9','#36dcef','#1882da','#125291'],
  ['#ffffb4','#ffce46','#f68b2b','#b34d24'],
  ['#ffd1ff','#c985ff','#8540d5','#5620a0'],
  ['#fff','#fffdd2','#a6fff6','#3291be'],
];
const shapes = [
  'M0 -10 11 8H-11Z', 'M0 -11 11 0 0 11 -11 0Z',
  'M-10 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0',
  'M-4 -11H4V-4H11V4H4V11H-4V4H-11V-4H-4Z',
  'M0 -14 4 -4 14 0 4 4 0 14 -4 4 -14 0 -4 -4Z',
];
const defs = paints.map(([shine,body,dark,ink],i) =>
  `<linearGradient id="g${i}" x2="0" y2="1"><stop stop-color="${shine}"/><stop offset=".33" stop-color="${body}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
  <g id="tile${i}">
    <rect x="-21" y="-20" width="42" height="44" rx="12" fill="${ink}" stroke="#0d122f" stroke-width="2.5"/>
    <rect x="-20" y="-21" width="40" height="39" rx="11" fill="url(#g${i})" stroke="${shine}" stroke-width="1.4"/>
    <path d="M-15 -10 Q-15 -17 -8 -17H5" stroke="#fff" opacity=".72" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="${shapes[i]}" fill-rule="evenodd" fill="${ink}" transform="translate(0 -1)"/>
  </g>`).join('');

export function skyline() {
  let city = '';
  for (let layer=0;layer<3;layer++) {
    for (let i=0; i<37;i++) {
      const x = i*48-35, h = 70+(i*37+layer*41)%151+(2-layer)*85;
      const w = 26+i*45%45 + (i%2)*23;
      city += `<g transform="translate(${x} ${810-h})">
        <path d="M0 0H9V-9H14V-36H16V-9H29V0H${w}V${h}H0Z" fill="${['#4d3675','#281e50','#101633'][layer]}"/>
        <circle cx="15" cy="-36" r="2" fill="#ff8b97"/>`;
      for (let j=0;j<9;j++) city += `<path d="M5 ${9+j*11} h${w-9}" stroke="${(i+j)%3?'#8f6fd7':'#ffaf85'}" stroke-width="4" stroke-dasharray="4 ${5+j*7%13}" opacity=".48"/>`;
      city += '</g>';
    }
  }
  el('city').innerHTML = `<svg viewBox="0 0 1640 800" preserveAspectRatio="xMidYMax slice" width="100%" height="100%">
    <path d="M0 152Q563 555 1210 91T1712 112M0 178Q563 581 1210 117T1712 138" fill="none" stroke="#151a48" stroke-width="6"/>
    <circle cx="387" cy="310" r="116" fill="#ffd482"/><path d="M251 299H512M251 312H512M251 330H512M251 352H512M251 379H512" stroke="#ff98a1" stroke-width="6"/>${city}
    <path d="M-10 459 450 665H1220L1670 420" fill="none" stroke="#091334" stroke-width="44"/>
    <path d="M-10 452 450 658H1220L1670 413" fill="none" stroke="#97ecff" stroke-width="7" stroke-dasharray="13 6"/>
    </svg>`;
}

function pathFor(one, variant) {
  if (one) return 'M176 378C-42 330 36 45 210 45S462 330 244 378';
  return [
    'M169 201C-17 205 5 38 156 38H264C415 38 437 205 251 201',
    'M169 201C124 200 38 189 38 137S61 36 111 36H309C407 36 419 198 251 201',
    'M169 201C-20 185 28 6 145 49Q210 77 275 49C392 6 440 185 251 201',
    'M169 201C58 130 32 188 39 109C54 -11 377 -6 381 109C385 188 362 130 251 201',
    'M169 201C75 200 -7 85 80 60C151 39 136 97 210 55S375 25 381 116Q383 182 251 201',
    'M169 201C66 190 29 162 39 87Q43 27 121 48C199 72 219 72 299 48Q377 27 381 87C391 162 354 190 251 201',
  ][variant];
}

export function draw(state,variant) {
  const svg = el('rails'), one = state.tracks.length===1;
  const station = one ? 379 : 220;
  const path = pathFor(one,variant);
  const lines = state.tracks.map((track,i) => {
    const tint = i?'#f890ff':'#75f4ff';
    return `<g transform="${i?'translate(0 440) scale(1 -1)':''}">
      <g stroke="#090e28" stroke-width="34"><path id="rail${i}" d="${path}" fill="none"/></g>
      <use href="#rail${i}" stroke="${tint}" stroke-width="24"/>
      <use href="#rail${i}" stroke="#26335c" stroke-width="20"/>
      <use href="#rail${i}" stroke="#566094" stroke-dasharray="4 9" stroke-width="13"/>
      <use href="#rail${i}" stroke="${tint}" stroke-width="3" stroke-dasharray="16 30" class="signal"/>
      <path transform="translate(163 ${one?377:201})" d="M7 -8 -6 0 7 8" stroke="${tint}" stroke-width="5" fill="none"/>
      <path transform="translate(256 ${one?377:201})" d="M-4 -8V8M2 -8V8" stroke="${tint}" stroke-width="3"/>
    </g>`;
  }).join('');
  svg.innerHTML = `<defs>${defs}</defs>${lines}
    <g transform="translate(210 ${station})">
      <circle r="36" fill="#121d43" stroke="#455999" stroke-width="6"/>
      <circle r="29" stroke="#81ddeb" stroke-dasharray="3 7" fill="none" stroke-width="3"/>
      <circle r="21" fill="#24365a" stroke="#161730" stroke-width="3"/>
      <path d="M-11 10V-5Q0 -19 11 -5V10Z" fill="#b1fff6"/>
      <rect x="-8" y="-5" width="16" height="10" rx="4" fill="#13294a"/>
      <path d="M-4 -2V2M4 -2V2" stroke="#91ffaa" stroke-width="3"/>
    </g>`;
  let blocks = '';
  const positions = [];
  for (const [lane,track] of state.tracks.entries()) {
    const rail = el('rail'+lane);
    const length = rail.getTotalLength();
    const spacing = Math.min(one?72:60,(length-58)/Math.max(1,track.length-1));
    const scale = Math.min(one?1.45:1.17,spacing/47);
    positions.push([]);
    for (const g of groups(track)) {
      const c = colours.indexOf(g.colour);
      let tiles = '';
      for (let j=g.first; j<g.first+g.count; j++) {
        const p = rail.getPointAtLength(length/2 + (j-(track.length-1)/2)*spacing);
        const x = p.x, y = lane ? 440-p.y : p.y;
        positions[lane][j] = {x,y};
        const glass = g.glass ? '<rect x="-21" y="-22" width="42" height="44" rx="8" fill="#cffbff66" stroke="white" stroke-width="2"/><path d="M-18 5 5 -18M-13 17 17 -13M-3 18 17 -2" stroke="white" stroke-width="4" opacity=".85"/>' : '';
        tiles += `<g transform="translate(${x} ${y}) scale(${scale})"><rect x="-24" y="-24" width="48" height="48" fill="transparent"/>
          <rect class="halo" x="-23" y="-24" width="46" height="49" rx="13" fill="none" stroke-width="3"/>
          <use href="#tile${c}"/>${glass}</g>`;
      }
      // The gap between adjacent tiles of a single charge is also a target.
      if (g.count>1) {
        const points=positions[lane].slice(g.first).map(({x,y})=>x+','+y).join(' ');
        tiles+=`<polyline points="${points}" fill="none" stroke="transparent" stroke-width="${38*scale}"/>`;
      }
      blocks += `<g id="b${lane}-${g.first}" class="block" data-lane="${lane}" data-at="${g.first}" role="button" aria-label="Branch ${lane+1}, ${names[c]} × ${g.count}${g.glass?', glass':''}">${tiles}</g>`;
    }
  }
  svg.insertAdjacentHTML('beforeend',blocks);
  drawRack(state);
  return {positions,station};
}

export function drawRack(state, reverse=false) {
  el('rack').classList.toggle('ordered',state.ordered);
  el('ammo').innerHTML = [...rack(state,reverse)].map((c,position)=>{
    const i = (colours+'*').indexOf(c);
    const tag = !state.ordered?'':position ? (position+1)+'. ' : 'Next · ';
    return `<svg viewBox="-25 -24 50 51" role="img" aria-label="${tag}${names[i]||'Wild'}"><use href="#tile${i}"/></svg>`;
  }).join('');
}

export function highlight(hits) {
  for (const b of el('rails').querySelectorAll('.block')) b.classList.remove('target','chain');
  hits?.forEach(({waves},lane)=>waves.forEach((wave,i)=>wave.forEach(g=>{
    el('b'+lane+'-'+g.first).classList.add(i?'chain':'target');
  })));
}

export function burst({positions,station},hits,sound) {
  const svg = el('rails');
  let time = 0;
  hits.forEach(({waves},lane) => {
    const origin = positions[lane][waves[0][0].first];
    const ray = document.createElementNS(svg.namespaceURI,'path');
    ray.setAttribute('d',`M210 ${station}L${origin.x} ${origin.y}`);
    ray.setAttribute('stroke','#fffcd8');
    ray.setAttribute('stroke-width',7);
    ray.setAttribute('class','ray');
    svg.append(ray);
    ray.animate([{opacity:1},{opacity:0}],{duration:190,fill:'forwards'});
    waves.forEach((wave,i)=>{
      const delay = calm.matches?0:90+158*i;
      time = Math.max(time,delay+165);
      sound([330,440,554,660,880,1108,1320][i%7]*(lane?1.5:1),.29,.07,'triangle',delay/1000);
      for (const g of wave) {
        const b = el('b'+lane+'-'+g.first);
        const from = positions[lane][g.first];
        const x = origin.x-from.x, y = origin.y-from.y;
        const transform = calm.matches?'none':`translate(${x*.78}px,${y*.78}px)`;
        b.animate([{opacity:1},{transform,opacity:1,offset:.7},{opacity:0,transform}],{delay,duration:165,fill:'forwards'});
        if (!calm.matches) for (let k=0;k<9;k++) {
          const p = document.createElementNS(svg.namespaceURI,'circle');
          p.setAttribute('cx',from.x+x*.78); p.setAttribute('cy',from.y+y*.78);
          p.setAttribute('r',k%3+2);
          p.setAttribute('fill',paints[colours.indexOf(g.colour)][k%2]);
          p.setAttribute('opacity',0);
          svg.append(p);
          p.animate([{opacity:1},{opacity:0,transform:`translate(${Math.cos(k*2.4)*70}px,${Math.sin(k*2.4)*70}px)`}],{delay:delay+75,duration:300});
        }
      }
    });
  });
  return time;
}
