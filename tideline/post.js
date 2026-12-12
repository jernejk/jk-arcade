// The same inlet carries a single letter in, and both boats home.
const Post = (() => {
  'use strict';
  const {icon} = Ink;
  const glass = `<g stroke-linecap="round" stroke-linejoin="round">
    <path fill="#b66131" stroke="#472940" stroke-width="3" d="M38 13L36 1H64L62 13Z"/>
    <path fill="#ffb65c" d="M38 3H61L60 6H39Z"/>
    <path fill="#532b3c" d="M45 5h2v3h-2zm10 1h3v2h-3z"/>
    <path fill="#2fc1ac" stroke="#093647" stroke-width="4" d="M40 15V32C40 39 25 38 24 53L23 84Q23 94 34 94H66Q77 94 77 84L76 53C75 38 60 39 60 32V15Z"/>
    <path fill="#95ffdc" d="M42 17V32C43 43 28 39 27 55L26 84Q26 91 34 91H55L58 89H33L34 57C33 42 50 45 50 33V17Z"/>
    <path fill="#146380" d="M57 18V33C58 42 72 42 73 55V83Q73 90 65 90H42Q62 86 63 77L65 53C65 42 53 43 54 31V18Z"/>
    <rect x="34" y="10" width="32" height="10" rx="4" fill="#66ead5" stroke="#0d4752" stroke-width="3"/>
    <path stroke="#fffdd6" stroke-width="3.5" fill="none" d="M39 14H53M45 25V30M38 42Q30 46 30 57M30 67L30 70"/>
    <path stroke="#ac6133" stroke-width="7" d="M40 26L61 23"/>
    <path stroke="#ffe39a" stroke-width="3" d="M40 25L61 22"/>
    <g transform="rotate(8 50 65)">
      <path fill="#ffce70" stroke="#96513b" stroke-width="2" d="M36 42Q45 46 63 42V80Q53 86 36 82Z"/>
      <path fill="#fff5c3" d="M37 44Q43 47 54 45L54 79Q45 82 37 81Z"/>
      <path fill="#b0683f" d="M58 45L58 73Q60 69 62 69V43ZM38 80Q59 76 62 80Q56 84 38 82Z"/>
      <path stroke="#c05038" stroke-width="4" d="M35 62H64"/>
      <path d="M47 65L44 76L50 72L55 76V65Z" fill="#b82e42"/>
      <circle cx="50" cy="62" r="8" fill="#f65345" stroke="#a52c38" stroke-width="2"/>
      <use href="#marker" transform="translate(44.5 56.5) scale(.46)" fill="#ffd766"/>
    </g>
    <path fill="none" stroke="#c3ffda" stroke-width="3" d="M69 59V75M29 85Q30 88 40 88"/>
    <use href="#glint" transform="translate(29 50) scale(1.3)" color="#fffde1"/>
  </g>`;
  const bottle = `<svg class="flask" viewBox="0 0 100 100" aria-hidden="true">
    <g transform="rotate(32 50 50)">${glass}</g></svg>`;
  const paints = ['#ffab61','#72f5d4'];
  function boat(i, x) {
    return `<g fill="${paints[i]}" class="skipper" style="transform:translateX(${x}px)">
      <path fill="#d6ffed" d="M-33 4L10 2L26 4L10 5L14 7L-18 6L-4 5ZM-46 7L-24 7L-32 9Z"/>
      <path fill="#103445" d="M-21 -3L22 -5L15 4H-13ZM-2 -29H0V0H-2Z"/>
      <path d="M-4 -27Q-6 -21 -19 -6L-4 -6ZM1 -31L12 -29L1 -26ZM-16 -1L18 -3L15 0L-10 1Z"/>
      <path fill="#fff2bf" d="M1 -25L17 -8L1 -6Z"/>
      <path fill="#0a3148" opacity=".4" d="M-4 -25L-8 -6H-4ZM2 -23L6 -7H2Z"/>
    </g>`;
  }
  const distance = (score, best) => 29 + 303 * score / best;
  function inlet(runs) {
    const best = runs && Math.max(...runs.map(r=>r.final.score));
    const random = Sea.random(814);
    const ripples = Array.from({length:54},(_,i)=>{
      const x = random(360), y = 53 + random(60);
      return `<path fill="${i%3?'#81ffe8':'#fff4b1'}" opacity=".43" d="M${x} ${y}l${5+random(28)} -1l-5 2Z"/>`;
    }).join('');
    return `<svg class="inlet" viewBox="0 0 360 118" aria-hidden="true">
      <defs>
        <linearGradient id="post-sky" x2="0" y2="1"><stop stop-color="#eb706e"/><stop offset="1" stop-color="#ffd66c"/></linearGradient>
        <linearGradient id="post-sea" x2=".07" y2="1"><stop stop-color="#ffd782"/><stop offset=".24" stop-color="#31b8b7"/><stop offset="1" stop-color="#145171"/></linearGradient>
      </defs>
      <path fill="url(#post-sky)" d="M0 0H360V66H0Z"/>
      <circle fill="#ffbb65" opacity=".58" cx="234" cy="45" r="42"/>
      <circle fill="#fff5ae" cx="234" cy="45" r="29"/>
      <path fill="#ffe69e" d="M-6 16L31 14Q42 5 52 13Q64 10 72 16L118 18H0ZM39 26L97 22L148 26ZM236 25L264 22Q277 14 289 19Q296 17 302 22L341 24ZM181 37L216 34L234 37Z"/>
      <path fill="#c96361" d="M0 25L46 23L61 32L79 28L133 41L158 40L199 52H216L265 42L282 33L311 37L343 19L360 20V60H0Z"/>
      <path fill="#704563" d="M0 30L37 26L78 43L111 42L128 50L182 53L234 58L294 42L327 44L350 29H360V64H0Z"/>
      <path fill="url(#post-sea)" d="M0 50H360V118H0Z"/>
      <path fill="#ffffb1" d="M175 51H283L257 52L266 54L213 55L233 57L206 60L240 61L222 63L231 66L256 63L238 59L253 58L203 53Z"/>
      <g color="#143546" fill="currentColor">
        <path d="M0 18L18 22L37 43L58 45L71 51L96 53L67 55L88 57H0ZM360 26L329 33L315 47L292 49L278 53L314 56H360Z"/>
        <use href="#pine" transform="translate(13 31) scale(.94)"/>
        <use href="#pine" transform="translate(22 34) scale(.64)"/>
        <use href="#pine" transform="translate(32 42) scale(.47)"/>
        <use href="#pine" transform="translate(349 39) scale(.92)"/>
        <use href="#pine" transform="translate(336 37) scale(.61)"/>
        <use href="#tern" transform="translate(116 17) scale(.73) rotate(-9)"/>
        <use href="#tern" transform="translate(96 12) scale(.48) rotate(11)"/>
        <use href="#tern" transform="translate(282 31) scale(.52) rotate(-12)"/>
      </g>
      ${ripples}
      ${runs ? runs.map(({final},i)=>`<g transform="translate(0 ${70+i*36})">
        <path d="M0 5H360" stroke="${paints[i]}" stroke-opacity=".45" stroke-dasharray="4 6"/>
        ${boat(i,distance(final.score,best))}</g>`).join('') : `
        <path fill="#0c6876" d="M0 76Q43 66 95 78T198 74T290 74T360 69V118H0Z"/>
        <ellipse cx="177" cy="86" rx="70" ry="10" fill="#0c4255"/>
        <g class="afloat"><g transform="rotate(40 179 57) translate(125 5) scale(1.07)">${glass}</g></g>
        <path fill="#67e8cf" d="M0 90Q35 77 58 86T110 88Q127 78 148 86T196 88Q215 79 236 83T300 88Q340 79 360 90V118H0Z"/>
        <path fill="#158498" d="M0 92Q27 80 64 92T112 92Q138 85 161 93T211 91T267 92T323 93L360 88V118H0Z"/>
        <path fill="#0e576c" d="M0 94Q27 112 77 103T146 102T209 102T273 103T360 98V118H0Z"/>
        <path fill="#faffd4" d="M93 91L122 84L154 87L128 87ZM178 94L220 82L253 86L223 85ZM262 102L313 97L291 102ZM15 101L56 101L73 104Z"/>
        <g color="#fffec9">
          <use href="#glint" x="106" y="71"/><use href="#glint" x="229" y="68"/>
          <use href="#glint" transform="translate(197 103) scale(.52)"/>
          <use href="#glint" transform="translate(293 75) scale(.63)"/>
        </g>`}
    </svg>`;
  }
  function compare(chart, friend, you) {
    return [friend, you].map((moves,i)=>{
      const history = Sea.replay(chart, moves);
      const casts = moves.map((at,n)=>Sea.sweep(chart, history[n], at));
      const best = moves.map((_,n)=>n).sort((a,b)=>
        casts[b].points-casts[a].points || casts[b].pearls-casts[a].pearls || a-b).slice(0,3);
      return {name:i?'You':'Friend', history, casts, best, final:history.at(-1)};
    });
  }
  function sail(page, runs) {
    const top = Math.max(...runs.map(r=>r.final.score));
    page.querySelectorAll('.skipper').forEach((skiff,i)=>{
      skiff.animate(runs[i].history.map((s,n)=>({
        transform:`translate(${distance(s.score,top)}px,${n%2?-1:0}px) rotate(${n%2?2:0}deg)`
      })),{duration:2400,delay:120,fill:'backwards'});
    });
  }
  // Each frame is reconstructed from the same sweep and gravity trace as a live cast.
  const point = Sea.cells.map(({x,y})=>[350+x*100,311+y*100]);
  function frame(chart, run, n, landed, animate) {
    const info = run.casts[n], trace = [];
    const state = landed ? Sea.land(chart,run.history[n],info,trace) : run.history[n];
    const dir = chart.turns[n].dir, [q,r] = Sea.DIR[dir];
    const rays = landed ? '' : info.centers.map((at,i)=>{
      const d = Sea.rays[at].filter(line=>line.length)
        .map(line=>'M'+point[at].join(' ')+'L'+point[line.at(-1)].join(' ')).join('');
      return `<path class="beam" style="animation-delay:${i*95}ms" d="${d}"/><path class="thread" d="${d}"/>`;
    }).join('');
    const shells = point.map(([x,y],i)=>{
      const hit = !landed && info.hit.includes(i), from = trace[i];
      let motion = '';
      if (landed && animate && from!==i) {
        const dx = from<0 ? from*(q+r*.5)*100 : point[from][0]-x;
        const dy = from<0 ? from*r*86.60254 : point[from][1]-y;
        motion = `class="reel-drift" style="--dx:${dx}px;--dy:${dy}px;--start:${from<0?0:1}"`;
      }
      const ring = hit ? `<circle r="45" fill="#13505a" stroke="${i===info.at?'#ffc257':'#ffeab2'}"
        stroke-width="${i===info.at?9:4}"/>` : '';
      return `<g transform="translate(${x} ${y})">
        ${ring}
        <g ${motion}><g class="${hit?'reel-hit':!landed?'reel-muted':''}">
          <use href="#piece${state.board[i]}" transform="scale(.9) translate(-50 -50)"/>
        </g></g>
      </g>`;
    }).join('');
    const echoes = landed ? '' : info.centers.map((i,k)=>`<circle class="reel-echo"
      cx="${point[i][0]}" cy="${point[i][1]}" r="49" style="animation-delay:${k*175}ms"/>`).join('');
    return `<svg viewBox="0 0 700 622" aria-hidden="true">
      <g transform="translate(53 49) rotate(${dir*60})" fill="none" stroke="#aadad6" stroke-width="6">
        <circle r="38" stroke-width="3"/><path d="M-21 0H19M3 -16L20 0L3 16" stroke-linecap="round"/>
      </g>
      <text x="640" y="69" fill="#ffe18b" text-anchor="middle" font-size="54" font-weight="800">+${info.points}</text>
      ${point.map(([x,y])=>`<use href="#pool" x="${x-50}" y="${y-50}"/>`).join('')}
      ${rays}${shells}${echoes}
    </svg>`;
  }
  function replay(chart,runs,{show,results,action,reduced,chord}) {
    let side = 0, highlights = true, index = 0, landed = false, ended = false;
    let running = !reduced() && !document.hidden, timer;
    const run = ()=>runs[side];
    const length = ()=>highlights?3:12;
    const turn = ()=>highlights?run().best[index]:index;
    const step = delta=>{
      running = false;
      index = (index+delta+length())%length();
      display();
    };
    const switchSide = i=>{
      const n = turn();
      side = i;
      // Always compare the very same cast when changing boats.
      if (highlights && !run().best.includes(n)) {
        highlights = false;
        index = n;
      } else if (highlights) index = run().best.indexOf(n);
      running = false;
      display();
    };
    function mode() {
      highlights = !highlights;
      index = 0;
      running = !reduced();
      display();
    }
    function keys(e) {
      if (e.metaKey || e.altKey || e.ctrlKey) return;
      if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
        e.preventDefault();
        step(e.key==='ArrowRight'?1:-1);
      }
    }
    function leave() {
      clearTimeout(timer);
      document.removeEventListener('keydown',keys);
      document.removeEventListener('visibilitychange',stop);
      media.removeEventListener?.('change',stop);
    }
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    show('Tide replay','Best casts',`
      <div class="reel-pair">${runs.map((r,i)=>action('boat'+i,r.name,'soft')).join('')}</div>
      <button id="reel-board" data-cmd="flip"></button>
      <div id="reel-note" role="status" aria-atomic="true"></div>
      <div class="reel-control">
        <button class="soft" aria-label="Previous cast" data-cmd="prev">${icon('left')}</button>
        ${action('play','Play')}
        <button class="soft" aria-label="Next cast" data-cmd="next">${icon('right')}</button>
      </div>
      <div class="post-pair">${action('mode','All 12 casts','soft')}${action('results','Results','plain')}</div>`,{
      boat0:()=>switchSide(0),boat1:()=>switchSide(1),mode,
      prev:()=>step(-1),next:()=>step(1),play,flip,close:results,results,leave
    },'reel');
    const page = document.getElementById('page'), board = page.querySelector('#reel-board');
    const button = key=>page.querySelector('[data-cmd="'+key+'"]');
    document.addEventListener('keydown',keys);
    document.addEventListener('visibilitychange',stop);
    media.addEventListener?.('change',stop);
    function stop() {
      running = false;
      clearTimeout(timer);
      draw(landed);
    }
    function flip() {
      running = false;
      clearTimeout(timer);
      draw(!landed);
    }
    function play() {
      if (reduced()) return flip();
      if (running) return stop();
      if (ended) index = 0;
      running = true;
      display();
    }
    function controls() {
      button('play').innerHTML = reduced() ? (landed?'See sweep':'See landing') :
        running?icon('pause')+' Pause':icon('play')+(ended?' Replay':' Play');
    }
    function draw(after,animate=false) {
      const n = turn(), info = run().casts[n];
      landed = after;
      board.classList.remove('reel-pop');
      board.innerHTML = frame(chart,run(),n,after,animate && !reduced());
      board.setAttribute('aria-label',after?'Show sweep':'Show landing');
      const detail = info.pearls ? info.pearls+' pearl'+(info.pearls===1?'':'s')+' echoed' :
        info.creates ? 'Pearl made' : info.count+' caught';
      page.querySelector('#reel-note').innerHTML = `
        <span class="sr">Cast ${n+1}. ${run().name}, ${info.points} points. </span>
        <b>${after?'Landing':'Shell '+(info.at+1)}</b> · ${detail}`;
      controls();
    }
    function display() {
      clearTimeout(timer);
      ended = false;
      const n = turn();
      page.querySelector('#sheet-title').textContent = 'Cast '+(n+1)+' of 12';
      page.querySelector('.eyebrow').textContent =
        (side?'Your':'Friend’s')+(highlights?' best · '+(index+1)+' of 3':' tide');
      button('mode').textContent = highlights?'All 12 casts':'Best 3 casts';
      runs.forEach((r,i)=>{
        const tab = button('boat'+i);
        tab.setAttribute('aria-pressed',side===i);
        tab.innerHTML = `<span>${r.name} <b>+${r.casts[n].points}</b></span><small>${r.history[n+1].score} total</small>`;
      });
      draw(false);
      if (running) timer = setTimeout(()=>{
        board.classList.add('reel-pop');
        chord(run().casts[n]);
        timer = setTimeout(()=>{
          draw(true,true);
          timer = setTimeout(()=>{
            if (index+1===length()) {
              ended = true;
              running = false;
              controls();
            } else {
              index++;
              display();
            }
          },1300);
        },315);
      },1600);
    }
    display();
  }
  return {bottle, inlet, compare, sail, replay};
})();
