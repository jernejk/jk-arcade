// Hand-drawn parts for the keycaps and the supervisor. All geometry is local.
(function () {
  const ink = '#302038', cream = '#fff6d7'
  const paint = [
    [], ['#ff876b','#ffb28c','#bf4354','#ffded3'],
    ['#57ddc2','#a7f3d6','#238f98','#baffde'],
    ['#ffc84c','#ffe690','#dc783d','#fff49f'],
    ['#b596ff','#dcc5ff','#8051b7','#ebd5ff'],
    ['#74c4fc','#b5eaff','#3e73c0','#a9efff'],
    ['#ff94c8','#ffc4dd','#d94b8d','#ffd0eb']
  ]
  const names = ['','Kit','Sprout','Volt','Bun','Byte','Dot']
  const svg = (s,box='0 0 100 100')=>`<svg viewBox="${box}" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`
  const star = '<path d="M12 2l3 6.4 7 1-5 5 .9 7-5.9-3.2-6 3.2 1-7-5-5 7-1z"/>'
  const icons = {
    star, undo:'<path d="M9 4L3 10l6 6M4 10h10c8 0 8 10 0 10h-3"/>',
    hint:'<path d="M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4zM10 21h4M12 17v-5l-2-2m2 2 2-2"/>',
    reset:'<path d="M3 9a9 9 0 1 1 1 8M3 3v6h6"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
    muted:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 9l6 6m0-6-6 6"/>',
    shifts:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    day:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v5m10-5v5M3 10h18m-13 5 3 3 5-5"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    branch:'<path d="M6 7v10m12-9c0 6-12 1-12 9"/><circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/>',
    arrow:'<path fill="currentColor" d="M9 3h6v10h5l-8 8-8-8h5z"/>',
    help:'<path d="M7 8a5 5 0 1 1 8 4q-3 2-3 4M12 20v.2" stroke-width="3.5"/>',
    next:'<path d="M3 12h17m-7-7 7 7-7 7"/>'
  }
  function icon(which) {
    return `<svg aria-hidden="true" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="currentColor" stroke-width="2.4">${icons[which]}</svg>`
  }
  function cap(i) {
    const [body,light,shadow,led] = paint[i]
    const ears = [
      '', `<path fill="${body}" d="M18 41L19 16Q19 12 24 14L44 29H56L75 14Q81 10 81 19L82 41Z"/><path fill="${shadow}" stroke="none" d="M25 22L37 30H25M75 22L63 30H75"/>`,
      `<path d="M49 32Q52 13 38 13Q26 12 36 22L48 26Q63 25 65 13Q53 10 49 25" fill="${body}"/>`,
      `<path d="M48 28V19"/><path d="M52 8L39 19H49L45 27L60 15H50Z" fill="${cream}" stroke-width="2.6"/>`,
      `<path d="M33 35C12 7 37 1 39 29M59 29C62 1 87 7 65 35" fill="${body}"/>`,
      `<path fill="${light}" d="M24 36v-8l8-8h36l8 8v9"/><path d="M40 24h20M49 18v-3"/><circle cx="49" cy="13" r="4" fill="#ff815d"/>`,
      `<path d="M35 31L26 19M65 31L74 19"/><circle cx="26" cy="18" r="5" fill="${body}"/><circle cx="74" cy="18" r="5" fill="${body}"/>`
    ]
    const eyes = [
      '', '<path d="M35 48v5M65 48v5" stroke-width="6"/><path d="M44 55q3 5 6 0 3 5 6 0" stroke-width="2.5"/>',
      '<path d="M30 52q5-9 10 0M60 52q5-9 10 0" stroke-width="4"/><path d="M46 54q4 6 8 0" stroke-width="2.5"/>',
      '<path d="M32 47l6 4-6 3M68 47l-6 4 6 3" stroke-width="4.5"/><path d="M46 51h8q-1 8-4 8t-4-8" fill="currentColor" stroke-width="2"/>',
      '<circle cx="35" cy="50" r="3"/><circle cx="65" cy="50" r="3"/><path d="M46 55q4-4 8 0"/>',
      '<path d="M31 50h8m23-1 8 2m-25 3h10" stroke-width="4"/>',
      '<path d="M34 46v6m25-1 6-4 4 4" stroke-width="5"/><path d="M45 53q4 6 9 0"/>'
    ]
    return svg(`<rect x="2" y="5" width="96" height="93" rx="21" fill="${shadow}" stroke-width="3.5"/>
      <path d="M8 81l6-7m78 7-6-7" stroke-width="5" stroke="${body}"/>
      <rect x="3" y="2" width="94" height="86" rx="20" fill="${body}"/>
      <rect x="7" y="6" width="86" height="78" rx="17" stroke="${light}" stroke-width="5"/>
      <path d="M14 23q0-9 9-9" stroke="${cream}" stroke-width="4"/>
      <path d="M75 80h4M84 77l2-2" stroke="${shadow}"/>
      <ellipse cx="50" cy="76" rx="27" ry="5" fill="${shadow}" stroke="none"/>
      <path d="M32 66v10h10v-7m16 0v7h10V65" fill="${cream}"/>
      <rect x="10" y="43" width="80" height="16" rx="6" fill="${shadow}"/>
      ${ears[i]}
      <rect x="17" y="28" width="66" height="44" rx="16" fill="${light}"/>
      <path d="M27 65h4M69 65h4" stroke="${shadow}" stroke-width="4"/>
      <rect x="23" y="35" width="54" height="28" rx="${i===5?6:12}" fill="${ink}" stroke="none"/>
      <path d="M30 42q2-3 8-3h13" stroke="#594057" stroke-width="2.5"/>
      <g stroke="${led}" color="${led}" class="blink">${eyes[i]}</g>
      <path d="M31 57h4M65 57h4" stroke="#ff9596" stroke-width="2.2"/>
    `)
  }
  const screw = svg('<circle cx="50" cy="50" r="31" fill="#68445b" stroke-width="5"/><circle cx="50" cy="46" r="28" fill="#b9a6ad" stroke-width="5"/><path d="M29 45q3-17 19-19" stroke="#ffedd8" stroke-width="5"/><path d="M37 33l26 26m0-26L37 59" stroke-width="10"/>')
  // Pip, the cat-shaped shift supervisor, in a pair of foam headphones.
  const pip = svg(`
    <g stroke-width="5">
      <path d="M74 108C50 85 72 6 160 6S266 68 248 105" stroke-width="20"/>
      <path d="M74 108C50 85 72 6 160 6S266 68 248 105" stroke="#ff9562" stroke-width="10"/>
      <path d="M71 94L62 32Q60 21 72 24L121 47Q164 38 200 47L249 24Q260 21 258 34L250 99" fill="#ffd27b"/>
      <path d="M82 78L75 39L115 61M239 78L245 39L205 61" fill="#f57f62" stroke="none"/>
      <rect x="46" y="74" width="222" height="62" rx="26" fill="#f78365"/>
      <rect x="62" y="45" width="196" height="130" rx="57" fill="#e5894e"/>
      <rect x="62" y="44" width="196" height="119" rx="55" fill="#ffd47c" stroke="none"/>
      <path d="M99 57q12-8 36-8" stroke="#ffefae" stroke-width="7"/>
      <path d="M148 46l6 12m9-12 4 10m10-10 3 8" stroke="#d97c43" stroke-width="6"/>
      <rect x="79" y="65" width="162" height="82" rx="39" fill="#ffebb0"/>
      <rect x="85" y="72" width="150" height="69" rx="32" fill="#34263c"/>
      <path d="M100 91q7-10 23-10h34m7 0h7" stroke="#69546b"/>
      <g class="blink" stroke="#a7ffde" stroke-width="11"><path d="M122 99v11M198 99v11"/></g>
      <path d="M146 111q7 12 14 0 7 12 14 0" stroke="#a7ffde"/>
      <path d="M111 120h10m78 0h10" stroke="#fc9690" stroke-width="7"/>
      <rect x="50" y="74" width="27" height="65" rx="13" fill="#68d7c9"/>
      <rect x="243" y="74" width="27" height="65" rx="13" fill="#68d7c9"/>
      <path d="M58 100V89m194 11V89" stroke="#e3ffdc"/>
      <path d="M259 133q7 21-58 21"/>
      <rect x="182" y="146" width="29" height="15" rx="7" fill="#ff7b6a"/>
      <g fill="#ffce75"><path d="M67 172c-18-36 51-38 51 0Z"/><path d="M202 172c0-38 69-36 51 0Z"/></g>
      <path d="M82 163v7m15-7v7m126-7v7m15-7v7" stroke-width="3"/>
      <path d="M26 63V28l-14 3 24-23 7 33-13-6" fill="#ffcf54" stroke-width="3" transform="rotate(-42 27 45)"/>
      <path d="M293 39q-3 17-16 20 13 2 16 18 2-16 16-18-14-3-16-20Z" fill="#ffdf77" stroke-width="3"/>
      <path d="M24 105l-15 10m22 7-4 10m259-45 12-1" stroke="#fff3d2" stroke-width="6"/>
    </g>`, '0 -6 320 181')
  window.PalsArt={icon, caps:paint.map((_,i)=>i?cap(i):''), names, screw, pip}
})()
