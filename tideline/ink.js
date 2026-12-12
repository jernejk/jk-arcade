const Ink = (() => {
  const marks = {
    help:'<circle cx="12" cy="12" r="9.7"/><path d="M8.9 9a3.2 3.2 0 1 1 5.5 2.2c-1.4 1.1-2.4 1.1-2.4 3M12 17.3v.2"/>',
    settings:'<path d="M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10"/><circle cx="11" cy="6" r="2.1"/><circle cx="16" cy="12" r="2.1"/><circle cx="8" cy="18" r="2.1"/>',
    undo:'<path d="M3 10h10a6.2 6.2 0 0 1 0 12H9M3 10l6-6M3 10l6 6" transform="translate(0 -1.5)"/>',
    log:'<path d="M2.5 5Q8 3 12 6Q16 3 21.5 5V20Q16 18 12 21Q8 18 2.5 20ZM12 6V21M5.5 9h3M5.5 12h3M15 9h3M15 12h3"/>',
    compass:'<circle cx="12" cy="12" r="9.5"/><path d="M17 7L14 14L7 17L10 10ZM10 10L14 14" fill="currentColor" fill-opacity=".3"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3V7M16 3V7M3 10H21M8 14H9M14 14H15M8 17H9M14 17H15"/>',
    arrow:'<path d="M3 12H21M14 5L21 12L14 19"/>',
    down:'<path d="M5 9L12 16L19 9"/>',
    close:'<path d="M5 5L19 19M5 19L19 5"/>',
    again:'<path d="M5 8a8.5 8.5 0 1 1-1 6M4 3v6h6"/>',
    wave:'<path d="M2 9Q4 10 7 8C12 4 13 15 20 8M2 14Q4 15 7 13C12 9 13 20 20 13"/>',
    check:'<path d="M3 12L9 18L21 6"/>',
    trophy:'<path d="M6 4H18V9C18 17 6 17 6 9ZM6 6H2Q2 12 7 12M18 6H22Q22 12 17 12M12 15V20M7 21H17"/>',
    mute:'<path d="M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15"/>',
    sound:'<path d="M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19"/>',
    tap:'<path d="M7 10V5a2 2 0 0 1 4 0v7M7 6V15L5 13Q2 11 2 14L7 21H18L20 14Q21 11 17 11L12 9M2 5L4 6M4 1L5 3M15 2L14 4"/>',
    left:'<path d="M14.5 5L8 12L14.5 19"/>',
    right:'<path d="M9.5 5L16 12L9.5 19"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M4 16V5Q4 3 6 3H15"/>',
    link:'<path d="M8 10l-3 3a4.2 4.2 0 0 0 6 6l3-3M10 8l3-3a4.2 4.2 0 0 1 6 6l-3 3M9 15l6-6"/>',
    play:'<path fill="currentColor" d="M6 4l13 8-13 8Z"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    star:'<use href="#marker" fill="currentColor"/>',
    unlock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15V17"/>'
  };
  function icon(name) {
    return `<svg class="mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${marks[name]}</svg>`;
  }
  function piece(k) {
    return '<svg class="sample" aria-hidden="true" viewBox="0 0 100 100"><use href="#piece'+k+'"/></svg>';
  }
  const plants = `<path fill="currentColor" d="M0 256C73 207-29 192 4 125C8 164 45 165 24 219Q53 208 44 169C54 198 64 242 5 263Z
    M-4 286C57 231 3 218 27 160C19 198 69 226 24 263C58 229 88 270 110 219C107 277 47 253 36 280Z
    M-5 282C33 214-36 195 6 91C-7 155 51 167 8 273Z"/>
    <g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">
      <path d="M21 284Q63 265 72 215Q73 194 67 178M71 226Q92 214 95 188M94 203Q106 202 115 187M73 207Q50 193 56 179M71 196Q81 188 82 171"/>
    </g>
    <path fill="currentColor" d="M0 248Q44 279 97 250L130 276L148 301L0 302Z"/>`;
  function weeds() {
    const rand = Sea.random(532);
    const water = Array.from({length:76},(_,i)=>{
      const x= i<46?rand(412):rand(1500)-570, y=rand(285);
      return `<circle cx="${x}" cy="${y}" r="${(rand(21)+5)/10}" fill="${i%3?'#9bffef':'none'}" stroke="#a4edea" opacity="${.09+rand(18)/100}"/>`;
    }).join('');
    const fish = `<path fill="currentColor" d="M0 0Q8-7 22-1L28-6Q26 0 28 5L22 1Q10 7 0 0"/>
      <path fill="currentColor" d="M21 13Q28 8 39 12L44 8Q42 12 44 16L39 14Q29 18 21 13M9 23Q13 19 23 22L27 19V26L23 24Q13 26 9 23"/>`;
    return `<svg id="deep" viewBox="0 0 420 310" aria-hidden="true" preserveAspectRatio="none">
      ${water}
      <g color="#052736" opacity=".7">
        <g transform="translate(10 57) scale(1.25)">${fish}</g>
        <g transform="translate(400 186) scale(-1 1)">${fish}</g>
        <g transform="translate(-110 165) scale(2)">${fish}</g>
        <g transform="translate(570 105) scale(-2.5 2.5)">${fish}</g>
      </g>
      <g color="#104c57">
        <g transform="translate(-15 20)">${plants}</g>
        <g transform="translate(449 7) scale(-1.2 1)">${plants}</g>
      </g>
      <g color="#062939" opacity=".83">
        <g transform="translate(-14 88) scale(1.3 .75)">${plants}</g>
        <g transform="translate(410 59) scale(-.62 .87)">${plants}</g>
        <g transform="translate(-251 -130) scale(1.75 1.5)">${plants}</g>
        <g transform="translate(655 -170) scale(-1.9 1.7)">${plants}</g>
        <path fill="currentColor" d="M-1800 241Q-1100 222 -598 235L-335 234Q-173 219 -90 244T84 265Q183 279 257 282T417 252Q496 245 710 237T2100 242V340H-1800Z"/>
      </g>
    </svg>`;
  }
  return {icon, piece, weeds};
})();
