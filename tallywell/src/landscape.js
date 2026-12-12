// A small cut-paper view of the creek. Hills, trees, reflections and wildlife
// are drawn in one coordinate system so the waterline stays put at any size.
const skies = [
  ['#91cfcb','#faebbb','#fffae0','#92b9a0','#5c917b','#357365','#154c44','#a8dacc','#3c978c','#fef1be','#e39a5a'],
  ['#78bfdb','#f8ebbc','#fffac9','#99ba9c','#68976e','#246854','#0c473e','#a0e2dc','#248e93','#ebf7cf','#f7ba56'],
  ['#7ac0b7','#ffdc96','#fff4b5','#a6b376','#78934e','#446751','#163f3c','#a9d8aa','#388179','#ffe999','#e89755'],
  ['#a48ab0','#ffb081','#fff1ba','#d78670','#a45454','#633e56','#312f49','#f09978','#7a5c82','#ffd6a3','#ffc076'],
  ['#192e55','#788ab1','#fff4c9','#5f688e','#394c75','#233b5a','#102a40','#577ba0','#17455d','#bfe5e2','#89bdd2'],
];

const scatter = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

function gum(x, y, size, facing, bark, leaves, light) {
  return `<g transform="translate(${x} ${y}) scale(${size * facing} ${size})">
    <path fill="${bark}" d="M-20 6Q-1-10-6-56L-31-117-26-151-20-116-5-86-6-148-19-176-1-154 6-117 34-143 42-180 42-140 6-100 7-67 39-88 81-87 116-115 89-82 44-79 9-51 11-9 34 5Z"/>
    <path fill="${light}" opacity=".7" d="M-6 0Q2-14 0-53L-20-108-5-82 4-56 5-15 11 1ZM0-119-4-143 2-131 4-116 19-127 4-109Z"/>
    ${[[-26,-157,55], [16,-182,57], [58,-163,42], [105,-115,47], [63,-98,28]].map(([a,b,r],j)=>`
      <g transform="translate(${a} ${b}) scale(${r/48})">
        <path fill="${leaves}" d="M-51 2q-2-13 15-14-2-11 13-7Q-14-36 1-23q21-8 25 6 17-3 17 11 14 5 5 13-3-9-11 3l-2-5-7 18-2-16-8 11 1-17Q7 3 2 12 6 6-6 11L-8 27l-5-20-9 7-5-10-14 14 4-11-14 5Z"/>
        <path fill="${light}" opacity="${j%2 ? '.32':'.55'}" d="M-45-6q12-11 19-9-2-9 13-7l8-6 19 4 13 8-14-2-8 8-12-6 2 9-16-6-8 7Z"/>
        <path fill="none" stroke="${leaves}" stroke-width="2" d="M-40 1q9 11 4 25M-34 4l3 15M39 1q-9 18-3 31M44 1l-2 18M26-1q-5 10-4 22"/>
      </g>`).join('')}
  </g>`;
}

function rushes(x, y, size, dark, light) {
  return `<g transform="translate(${x} ${y}) scale(${size})">
    <path fill="${dark}" d="M-28 0l-16-42 23 32-17-63 28 61-5-59 13 60 11-78-1 70 18-45-9 51 25-32L23 0Z"/>
    <path fill="${light}" d="M-12 1l-15-36 16 21 2-39L0-4l22-31L9 1Z"/>
    <path fill="none" stroke="${dark}" stroke-width="2" d="M-4-8l-20-87M5-8l16-100M13-6l19-75"/>
    <path stroke="${light}" stroke-linecap="round" stroke-width="6" d="M-22-86l-3-13M20-99l2-15M30-73l3-13"/>
  </g>`;
}

const kingfisher = `<g transform="translate(137 208)">
  <path d="M-23 28l-6 13m17-16-6 13" stroke="#b45031" stroke-width="5"/>
  <g class="fisher">
    <path fill="#115170" d="M-25 6l-42 38 40-15L-6 8Z"/>
    <path fill="#ec893d" d="M-40 19Q-29-8-9-23C-4-48 35-41 28-12Q13-2 15 16C12 28-22 39-40 19Z"/>
    <path fill="#fff3d4" d="M-14-20L24-27 26-15 16-5 12 10 6-9-2-6Z"/>
    <path fill="#0c6c8a" d="M-14-17Q-12-49 14-47 29-44 32-28L20-26 4-17-5-20-6-13Z"/>
    <path fill="#123d51" d="M14-26 66-22 21-18-3-24Z"/>
    <path fill="#44c7cc" d="M-10-33Q0-47 15-41L6-38 2-34Z"/>
    <circle cx="15" cy="-30" r="5.2" fill="#153041" stroke="#f6c975" stroke-width="1.8"/>
    <circle cx="16" cy="-32" r="1.8" fill="white"/>
    <path fill="#08779b" d="M-49 25Q-22-22-5-15Q15 8-49 25Z"/>
    <path fill="#3bc2da" d="M-44 19Q-22-17-7-10L-13-4-8-3-15 0-9 1-21 6Z"/>
    <path d="M-14 7l-15 10M-12 2l-21 13" stroke="#86d6d2" stroke-width="2"/>
  </g>
</g>`;

const pad = (x, y, scale, bloom, leaf, glow, petals = '#ffad99') => `
  <g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse rx="27" ry="3" cy="4" fill="${glow}" opacity=".5"/>
    <path d="M0 0 23-4A25 7 0 1 0 25 2Z" fill="${leaf}"/>
    ${bloom ? `<g class="flower">
      <path fill="${petals}" d="M0-21Q10-10 7-3l10-12Q15 0 0 1T-17-15L-6-3Q-10-13 0-21Z"/>
      <path fill="#fff1d9" d="M-22-9Q-6-11 0-1 7-11 22-9 7 6-8 1Z"/>
      <ellipse rx="5" ry="3" cy="-3" fill="#f5b24e"/>
    </g>` : ''}
  </g>`;

const turtle = `
  <g transform="translate(496 228)">
    <ellipse cx="6" cy="12" rx="60" ry="4" fill="#d3edb1"/>
    <path fill="#564531" d="M-49 10q13-15 70-9l52-10-16 17Z"/>
    <path d="M-24-5q13-36 52-5l8 9-54 2Z" fill="#344e35"/>
    <path fill="#b9b557" d="M-16-10q6-9 14-9v7l-9 5ZM2-20l11 2 3 7-11 1ZM17-15l12 10-9-3Z"/>
    <path fill="#699456" d="M-7-6 6-8 20-4ZM-34-7q-10 1-11-8 3-11 13-7l11 12q6 2 17 2l-11 12-8-1 4-8-13-1Z"/>
    <circle cx="-38" cy="-17" r="3.5" fill="#fff2aa"/><circle cx="-39" cy="-17" r="2" fill="#203227"/>
    <path stroke="#d3d683" stroke-width="2.5" fill="none" d="M-38-11q11 8 24 6"/>
  </g>`;

const egret = `
  <g transform="translate(490 211)">
    <ellipse cy="10" rx="42" ry="3" fill="#ffd89b" opacity=".7"/>
    <path stroke="#472e43" stroke-width="3" fill="none" d="M0 11l1-17 9-39M9 11l6-21-6-26"/>
    <path fill="#fff5cb" d="M-24-92q14-5 15 6l-2 9q-4 11 5 21l3 2q15-8 42 27L1-30Q-19-35-13-75l-15-6Z"/>
    <path fill="#f69866" d="M-21-90l-37 13 33-4Z"/>
    <circle cx="-19" cy="-86" r="2.8" fill="#322e42"/>
    <path fill="#e5b49b" d="M2-49q15 3 31 18L9-39l13 7Q5-35 2-49Z"/>
  </g>`;

// Each bend changes an aspect of the habitat as well as the time of day.
function habitat(stage, progress, colors) {
  const [, , , , mid, bank, ink, shallows, , glow, gold] = colors;
  if (stage === 1) {
    return `<path fill="${bank}" d="M420 188l9-41 21-6 6-29 44-12 75 31 22 65Z"/>
      <path fill="${mid}" d="M452 117l50-16 55 23-34-3-10 14-52-2ZM413 177l43-28 12 14-20 23Z"/>
      <path fill="${shallows}" d="M458 130Q473 162 434 200l91 1q-34-50-19-71Z"/>
      <path class="falls" stroke="${glow}" stroke-width="4" stroke-linecap="round" fill="none" d="M466 134q8 21-18 63M476 133l-6 70M485 133l5 68M493 133q-5 32 14 65"/>
      <path fill="${glow}" d="M423 205q0-13 17-10 6-11 17-2 11-18 21-1 8-10 17 0 9-9 20 1 20-4 15 11Z"/>
      <ellipse rx="65" ry="4" cx="474" cy="204" fill="${glow}"/>
      ${scatter(progress + 1, i => rushes(562-i*11,208, .56-i*.05,bank,gold))}`;
  }
  if (stage === 2) {
    return `${scatter(progress + 5, i => rushes(591-i*15,204-i*2, .84-i*.06,bank,gold))}${turtle}`;
  }
  if (stage === 3) {
    return `<path fill="${bank}" d="M562 150q-21 32-47 37 19 0 31-7l-17 19q22-11 33-27l13 27-1-27 25 23-17-46Z"/>
      ${scatter(progress + 2, i => rushes(605-i*10,210, .32+i*.03,ink,mid))}${egret}`;
  }
  if (stage === 4) {
    return `<path fill="${ink}" d="M650 191H472l14-4 7-30 17 2 4 13 39-10 17 12Z"/>
      <path fill="#f7d59d" d="M491 161h9v10h-9Z"/>
      <path fill="${gold}" opacity=".35" d="M491 163l-151-32-5 30 156 6Z"/>
      ${scatter(progress+9, i => `<g class="firefly" style="animation-delay:-${i*.45}s">
        <circle cx="${179+i*89%393}" cy="${130+i*53%101}" r="8" fill="#ffe389" opacity=".15"/>
        <circle cx="${179+i*89%393}" cy="${130+i*53%101}" r="2.6" fill="#fff0aa"/>
      </g>`)}`;
  }
  return progress >= 4 ? turtle : '';
}

export function landscape(stage, progress, flowers, catching = false, garden = []) {
  const [sky, horizon, sun, far, mid, bank, ink, shallows, deep, glow, gold] = skies[stage];
  const night = stage === 4;
  const x = 338 + Math.min(10, progress) * 8;
  const y = (stage === 3 ? 128 : 91) - Math.min(10, progress) * 2;
  const treeCount = 8 + stage;
  return `<svg viewBox="0 0 700 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${horizon}"/></linearGradient>
      <linearGradient id="stream" x2="0" y2="1"><stop stop-color="${shallows}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
    </defs>
    <path fill="url(#sky)" d="M0 0H700V192H0Z"/>
    <circle cx="${x}" cy="${y}" r="53" fill="${sun}" opacity=".15"/>
    <circle cx="${x}" cy="${y}" r="${night ? 31:39}" fill="${sun}"/>
    ${night ? scatter(34, i => `<circle cx="${(i*151)%700}" cy="${(i*i*23)%120}" r="${i%2+1}" fill="#fff5c4" opacity=".68"/>`) : ''}
    <path fill="${sun}" opacity=".54" d="M50 72q18-16 46-15 21-42 77-10 27-3 33 10l80 15ZM397 106l80-8q20-29 62-10l80 18ZM117 98l79-6 84 6Z"/>
    <path fill="${far}" d="M0 77Q71 58 157 96L287 148 429 113Q556 61 700 83V189H0Z"/>
    <path fill="${mid}" d="M0 93Q122 101 179 144L353 162Q455 166 531 120L700 99V192H0Z"/>
    <path fill="url(#stream)" d="M0 177H700V340H0Z"/>
    ${scatter(treeCount, i => gum(481 + i * 26, 173 + i * 1.2, .2 + i * .026, -1, bank, mid, far))}
    ${scatter(9, i => gum(i * 32, 170 + i, .45 - i * .03, 1, ink, bank, mid))}
    <path fill="${bank}" d="M0 144Q104 161 254 173l54 10-68 4 48 6-189 28H0ZM700 141L453 168 376 183Q479 190 550 212H700Z"/>
    <path fill="${gold}" d="M0 210l262-17-62 12 36 3-136 10H0ZM491 184h128l81 33-103-11-54-13 22-3Z"/>
    <path fill="${ink}" opacity=".32" d="M0 215l235-10-28 6-87 10 56 5-145 23H0ZM700 207l-146-10 68 13-33 3 111 18Z"/>
    <g fill="${glow}">
      ${scatter(12, i => `<ellipse cx="${x + (i*37 % 35) - 17}" cy="${185+i*7}" rx="${10 + (i*37 % 32)}" ry="1.6" opacity="${.85-i*.05}"/>`)}
    </g>
    ${scatter(32, i => `<path class="glint" style="animation-delay:-${i*.37}s" stroke="${glow}" stroke-width="${i%3+1}" opacity=".64" stroke-linecap="round" d="M${i*127%660} ${193+(i*53%147)}h${5+i*7%33}"/>`)}
    <path fill="${bank}" d="M700 228q-51 6-112 33l-70 13 57 5-51 26-107 35H700Z"/>
    ${habitat(stage, progress, skies[stage])}
    ${gum(643, 257, 1.45, -1, ink, bank, mid)}
    ${gum(45, 245, 1.21, 1, ink, bank, mid)}
    <path fill="${ink}" d="M0 224L58 236 143 245l59-13-45 22-39 8 25 24 91 18 57 36H0Z"/>
    <path fill="${mid}" d="M46 238l100 7 44-8-42 12-74-1Z"/>
    ${kingfisher}
    ${rushes(632,317,1.48,ink,gold)}${rushes(584,315,.91,bank,gold)}
    ${rushes(34,320,1.3,ink,gold)}${rushes(110,338,.95,bank,gold)}
    <path fill="${ink}" d="M700 268Q652 285 583 301L458 340H700Z"/>
    <g class="pads">${scatter(6, i => pad(248+i*47, 276+(i*67%48), .75+(i%3)*.24, i < flowers, bank, glow,
      ['#f98091', '#ffe063', '#f38652', '#ceb0ff'][garden[i]]))}
    </g>
    ${catching ? pad(351,232,1.5,true,bank,glow) : ''}
    <path d="M198 95q10-5 16 5 5-10 14-7M225 74q9-4 14 5 5-9 12-6M252 90q6-3 11 4 3-6 10-5" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
  </svg>`;
}
