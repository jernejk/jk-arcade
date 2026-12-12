// A wide screen print. The central 420 units contain the lighthouse and boat.
// Distant islands extend beyond that central crop on wider screens.
const horizon = (() => {
  const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
  const rand = Sea.random(302114);
  const ridge = (y, h, fill) => {
    let d = 'M-1700 159';
    for (let x=-1700; x<2150; x+=18) {
      const a = Math.max(0, Math.min(1,(Math.abs(x-205)-93)/150));
      d += ' L'+x+' '+(y-Math.round(a*(h*.58+h*.25*Math.sin(x/50)+rand(h*.44))));
    }
    return '<path fill="'+fill+'" d="'+d+'V159Z"/>';
  };
  return `<svg id="land" aria-hidden="true" viewBox="0 0 420 232" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sunset" x2="0" y2="1">
      <stop stop-color="var(--zenith)"/><stop offset=".51" stop-color="var(--sky)"/><stop offset="1" stop-color="var(--haze)"/>
    </linearGradient>
    <linearGradient id="water" x2="0" y2="1">
      <stop stop-color="var(--water)"/><stop offset=".33" stop-color="var(--shallows)"/><stop offset=".76" stop-color="var(--ocean)"/>
      <stop offset="1" stop-color="var(--ocean)" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="glow" x2="0" y2="1">
      <stop stop-color="#fffab4"/><stop offset="1" stop-color="#ffb270" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="beam"><stop stop-color="#fffec9" stop-opacity="0"/><stop offset="1" stop-color="#ffffcb" stop-opacity=".68"/></linearGradient>
    <radialGradient id="sunhalo">
      <stop stop-color="#ffe292" stop-opacity=".9"/><stop offset="1" stop-color="#ffbd45" stop-opacity="0"/>
    </radialGradient>
    <path id="pine" d="M-1 0V-4H-9L-3-11L-7-10L-2-17L-5-16L0-27L5-16L2-17L7-10L3-11L9-4H1V0" fill="currentColor"/>
    <path id="tern" d="M-11-4Q-3-4 0-1Q5-7 13-5Q7-4 0 3Q-4-2-11-4" fill="currentColor"/>
    <path id="cloud" d="M0 0C9-1 13-2 20-6Q27-10 35-8Q44-19 57-16Q66-15 74-9Q92-11 101-5L126 0Z"/>
  </defs>
  <path fill="url(#sunset)" d="M-1800-1H2220V147H-1800Z"/>
  <circle cx="205" cy="133" r="116" fill="url(#sunhalo)"/>
  <g fill="var(--cloud)" opacity=".69">
    <use href="#cloud" transform="translate(-45 91) scale(1.1 .75)"/>
    <use href="#cloud" transform="translate(266 70) scale(.84 .42)"/>
    <use href="#cloud" transform="translate(358 83) scale(1.45 1.38)"/>
    <use href="#cloud" transform="translate(85 105) scale(.65 .42)"/>
    ${repeat(18,i=>`<use href="#cloud" transform="translate(${i<9?-200-i*167:480+(i-9)*167} ${40+rand(73)}) scale(${1+rand(15)/10} ${.6+rand(16)/10})"/>`)}
    <path d="M45 93H122L84 97ZM284 76H325L294 79ZM135 86L189 84L179 87Z"/>
  </g>
  <circle cx="205" cy="132" r="42" fill="var(--sun)"/>
  <path fill="var(--sky)" opacity=".82" d="M112 114H194L165 117ZM226 107L326 109L242 111ZM227 124L281 125L213 127ZM144 130H186L151 133Z"/>
  <g color="var(--far)">
    ${ridge(143,48,'var(--far)')}
    <path fill="currentColor" d="M-5 122L28 105L55 111L73 108L126 129L160 131L184 146H-5ZM210 145L243 133L256 133L298 112L330 113L362 97L408 101L424 88V146Z"/>
  </g>
  ${ridge(146,26,'var(--mid)')}
  <path fill="var(--mid)" d="M-2 115L29 117L72 133L105 135L123 146H-2ZM245 146L292 130L316 129L337 117L373 114L388 102L433 109V149Z"/>
  <g color="var(--ink)">
    <use href="#tern" transform="translate(226 72) rotate(15) scale(.79)"/>
    <use href="#tern" transform="translate(248 57) rotate(-9) scale(.56)"/>
    <use href="#tern" transform="translate(252 82) rotate(-17) scale(.41)"/>
    <use href="#tern" transform="translate(135 116) rotate(-12) scale(.4)"/>
  </g>
  <path fill="url(#water)" d="M-1800 145H2220V232H-1800Z"/>
  <path fill="var(--sun)" d="M-1600 145H2020V146H-1600Z" opacity=".78"/>
  <path opacity=".92" fill="url(#glow)" d="M163 145L247 145L238 149L262 151L174 152L230 154L216 157L247 158L189 160L219 163L200 166L223 171L185 179L211 183L181 191L192 179L171 176L181 169L151 163L194 158L164 155L192 153L154 149Z"/>
  ${repeat(200,i=>{
    const x = i<122 ? rand(490)-25 : (i%2 ? -rand(1400)-80 : 455+rand(1400));
    const y=147+rand(52);
    return `<path d="M${x} ${y}l${rand(45)+7} -.6 -${rand(12)+4} ${rand(25)/10+1}Z" fill="${i%2?'var(--ink)':'var(--sun)'}" opacity="${(201-y)/125}"/>`;
  })}
  <g fill="var(--sun)">
    ${repeat(28,i=>`<rect x="${152+rand(84)}" y="${147+rand(40)}" width="${5+rand(23)}" height="1.4" rx=".7" opacity="${.2+rand(61)*.01}"/>`)}
  </g>

  <!-- The keeper's point -->
  <g transform="translate(-52 0)">
  <g color="var(--ink)" fill="currentColor">
    ${repeat(11,i=>`<use href="#pine" transform="translate(${353+i*7} ${125-i*.65}) scale(${.36+rand(75)/100})"/>`)}
    <use href="#pine" transform="translate(297 128) scale(.47)"/>
    <use href="#pine" transform="translate(289 129) scale(.34)"/>
    <path d="M247 152L263 148L266 141L281 138L283 127L308 124L317 117L336 114L358 121L390 112L443 110L485 125L520 130L551 140L577 145L581 153L483 159L315 163L301 156Z"/>
    <path d="M296 150L312 132L318 131L322 121L346 123L362 137L366 132L396 127L434 147L430 160L335 160Z" fill="var(--rock)"/>
    <path d="M273 146L282 138L288 128L301 127L290 136L287 137ZM302 150L307 145L316 136L326 130L313 144ZM327 136L328 127L340 128L344 139L338 133Z" fill="var(--litrock)"/>
    <path d="M246 152L275 152L286 150L310 158L362 164L396 155L442 157L453 168L375 174L349 171L358 170L287 164L311 163L266 155Z"/>
    <path d="M225 157L241 154L249 158Z M273 167L284 161L302 164L309 170Z M316 178L325 174L339 179Z"/>
    <path d="M238 152L289 156L259 155ZM257 161L304 159L278 162ZM306 174L370 175L332 177Z" fill="#ffd896" opacity=".86"/>
  </g>
  <g transform="translate(331 70)">
    <path d="M0 3L-116 7L-164 40Z" fill="url(#beam)" opacity=".72"/>
    <path d="M-8 9H8L14 54H-14Z" fill="#ffdda0" stroke="var(--ink)" stroke-width="2.5"/>
    <path d="M-9 19H9L10.5 31H-10.5ZM-12 43H12L13 52H-13Z" fill="#e74633"/>
    <path d="M0 10H8L14 53H0Q6 31 0 10" fill="#642337" opacity=".59"/>
    <path d="M-11 11L-14 6H14L11 11ZM-9-5L-12-6L-3-12H3L12-6L9-5ZM-4 44V38Q-1 35 0 38V44ZM-3 30V25H1V30Z" fill="var(--ink)"/>
    <path d="M0-11V-18M-12 7V1M12 7V1M-13 3H13" fill="none" stroke="var(--ink)" stroke-width="1.5"/>
    <path fill="#fff6a7" stroke="var(--ink)" stroke-width="2.6" d="M-7-6H7V6H-7Z"/>
    <circle cx="-2" cy="0" r="15" fill="url(#sunhalo)"/>
    <use href="#glint" transform="translate(-2) scale(1.5 .9)" color="#ffffda"/>
    <path d="M0-18L11-16L0-13Z" fill="#dd432e"/>
  </g>
  <g transform="translate(300 112)" stroke="var(--ink)" stroke-width="1.8">
    <path d="M0 16V5L6-1H22L27 6V16Z" fill="#ffbb6a"/>
    <path d="M-2 6L5-2H22L28 6H12L5-2L0 6Z" fill="#bb412f"/>
    <path d="M12 7V16H28V7Z" fill="var(--ink)"/>
    <path d="M4 10H7V16H4Z" fill="#9a472e"/>
    <path d="M15 9H18V13H15ZM21 9H24V13H21Z" stroke="none" fill="#fff293"/>
  </g>
  <g color="var(--ink)">
    <path fill="currentColor" d="M-207 147L-155 121L-126 121L-87 114L-57 116L-21 122L9 118L40 128L51 141L72 146L85 154L61 157L13 159L26 162L-14 164L-60 157Z"/>
    ${repeat(20,i=>`<use href="#pine" transform="translate(${-105+i*8} ${125+Math.max(0,i-13)*2.5}) scale(${.28+rand(50)/100})"/>`)}
    <path fill="var(--rock)" d="M-10 126L27 133L44 145L24 139L8 140L5 135L-33 132ZM45 146L63 148L80 154L58 152Z"/>
    <path fill="var(--litrock)" d="M-10 122L32 128L44 136L27 131Z"/>
    <path fill="currentColor" d="M-52 167L32 165L47 171L71 173L13 177ZM42 161L58 156L74 161Z"/>
    <path d="M22 155L96 154L78 157ZM7 168L81 164L53 168Z" fill="#ffd896" opacity=".8"/>
  </g>
  </g>
  <g id="skiff" transform="translate(107 155)">
    <path d="M-22 0L22-2L13 5H-13Z" fill="var(--ink)"/>
    <path d="M2-33V1" stroke="var(--ink)" stroke-width="1.7"/>
    <path d="M0-31Q-7-19-18-4L0-5Z" fill="#fff5bc"/>
    <path d="M5-27L16-5L5-6Z" fill="#ef5534"/>
    <path d="M-19 1H14L-11 2Z" fill="#f4803c"/>
    <path d="M2-35L-7-32L2-31Z" fill="var(--ink)"/>
    <path d="M-28 5L29 4L-12 7Z" fill="#fff7bc"/>
    <path d="M-15 10L16 9L5 11ZM-8 14L8 13L-5 16Z" fill="var(--ink)" opacity=".64"/>
  </g></svg>`;
})();

// Hand-drawn, slanted logotype with a dry-brush terminal.
const lettering = `<svg id="logotype" role="img" aria-label="Tideline" viewBox="0 0 272 104">
  <defs>
    <path id="letters" d="M15 35Q11 17 58 20Q91 22 101 14M55 22Q43 45 39 67Q37 84 61 64
    M71 42Q49 90 85 61M77 29L77.5 28
    M109 47C100 29 79 51 84 68Q90 82 110 53L129 12Q107 57 109 68Q112 78 129 62
    M129 60C164 55 152 30 137 43C120 57 128 88 162 60
    M162 60C183 41 194 12 183 12C171 12 156 59 163 69Q168 78 184 60
    M194 42Q174 88 205 63M201 28L201.5 27
    M214 42L203 71Q238 20 231 55Q221 83 243 63
    M243 59C267 54 266 31 251 43C235 57 240 88 264 61"/>
    <path id="tail" d="M44 89Q114 72 213 84L242 91L219 89L230 94Q126 80 38 97Z"/>
  </defs>
  <g transform="rotate(-3 133 55)" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <g stroke="#092c3c" stroke-width="18"><use href="#letters" y="5"/><use href="#letters"/></g>
    <use href="#tail" stroke="#092c3c" stroke-width="8" fill="#092c3c"/>
    <use href="#letters" stroke="#eba86a" stroke-width="10" y="2.6"/>
    <use href="#letters" stroke="#fff6d5" stroke-width="10"/>
    <use href="#tail" fill="#ffcd67"/>
  </g>
</svg>`;
