// The pieces share one SVG sprite sheet. Each uses a 100 × 100 design grid.
const pieces = `
<svg class="defs" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<defs>
  <radialGradient id="well" cx=".46" cy=".68" r=".72">
    <stop stop-color="#1a757c"/><stop offset=".69" stop-color="#0d5362"/><stop offset="1" stop-color="#053447"/>
  </radialGradient>
  <linearGradient id="well-edge" x2=".25" y2="1">
    <stop stop-color="#b5fff1" stop-opacity=".64"/><stop offset=".42" stop-color="#50c1be" stop-opacity=".1"/>
    <stop offset="1" stop-color="#6af2dd" stop-opacity=".42"/>
  </linearGradient>
  <g id="pool">
    <circle cx="50" cy="52" r="46" fill="#032534" opacity=".8"/>
    <circle cx="50" cy="49" r="45" fill="url(#well)" stroke="url(#well-edge)" stroke-width="2"/>
    <path d="M16 28Q23 14 40 11M76 78Q70 85 59 87" stroke="#a3f4dc" opacity=".42" fill="none" stroke-width="3" stroke-linecap="round"/>
  </g>
  <linearGradient id="peach" x2=".13" y2="1">
    <stop stop-color="#ffde9c"/><stop offset=".33" stop-color="#ff9470"/><stop offset=".72" stop-color="#ff6658"/><stop offset="1" stop-color="#e3474c"/>
  </linearGradient>
  <path id="fan" d="M40 81Q31 85 29 78L30 70Q16 63 13 49Q11 41 17 37Q14 26 25 25Q28 16 37 18Q41 11 50 12Q59 11 64 18Q76 16 77 26Q87 26 84 37Q93 41 87 53Q82 64 70 70L71 78Q71 85 60 81Q50 87 40 81Z"/>
  <g id="piece0" transform="rotate(-13 50 50)">
    <use href="#fan" fill="#941f39" stroke="#052a3f" stroke-width="4" transform="translate(0 5)"/>
    <use href="#fan" fill="url(#peach)" stroke="#ffd3a5" stroke-width="2"/>
    <g stroke-linecap="round" fill="none">
      <path d="M16 38Q22 54 40 68M26 25Q27 44 45 68M37 18Q38 39 48 68M63 18Q62 39 52 68M76 25Q73 44 55 68M85 38Q78 54 60 68" stroke="#c63442" stroke-width="4.3"/>
      <path d="M19 38Q22 47 30 55M29 26Q31 40 39 52M41 22L45 47M59 22L55 47M73 26Q69 40 61 52M82 38Q78 47 71 55" stroke="#ffe1a9" stroke-width="3.6"/>
      <path d="M33 71Q50 79 67 71" stroke="#a62b41" stroke-width="4"/>
      <path d="M34 69Q50 76 66 69" stroke="#ffbd91" stroke-width="2.8"/>
      <path d="M44 18Q48 14 55 17" stroke="#fff2ca" stroke-width="3"/>
    </g>
  </g>
  <radialGradient id="honey" cx=".44" cy=".35" r=".73">
    <stop stop-color="#fff9a4"/><stop offset=".5" stop-color="#ffcf43"/><stop offset="1" stop-color="#fc8c1e"/>
  </radialGradient>
  <path id="starfish" d="M46 14Q51 2 55 14L62 35L85 38Q97 39 87 48L69 61L74 82Q76 93 66 87L49 73L28 85Q17 90 21 79L29 59L11 44Q3 36 15 36L37 35Z"/>
  <g id="piece1" transform="rotate(13 50 50) translate(0 -1)">
    <use href="#starfish" transform="translate(0 5)" fill="#ba5514" stroke="#062b36" stroke-width="3.5"/>
    <use href="#starfish" fill="url(#honey)" stroke="#ffe689" stroke-width="2.3"/>
    <path d="M50 18L55 42L80 43L58 50L69 77L50 58L27 79L42 52L19 41L46 42Z" fill="#ee791a" opacity=".6"/>
    <g fill="#fff6ad">
      <circle cx="49" cy="49" r="5"/><circle cx="50" cy="37" r="3"/><circle cx="50" cy="29" r="2.2"/>
      <circle cx="38" cy="45" r="3"/><circle cx="30" cy="43" r="2.2"/>
      <circle cx="61" cy="46" r="3"/><circle cx="69" cy="45" r="2.2"/>
      <circle cx="56" cy="58" r="3"/><circle cx="61" cy="65" r="2.2"/>
      <circle cx="42" cy="58" r="3"/><circle cx="36" cy="65" r="2.2"/>
    </g>
  </g>
  <linearGradient id="jade" x2=".35" y2="1">
    <stop stop-color="#d7ffcc"/><stop offset=".55" stop-color="#5df5c0"/><stop offset="1" stop-color="#09bfaf"/>
  </linearGradient>
  <path id="whorl" d="M34 80Q8 69 13 42C17 18 44 8 62 17C79 24 88 41 84 57Q80 71 90 79Q77 86 61 79Q45 85 34 80Z"/>
  <g id="piece2" transform="rotate(-10 50 50)">
    <use href="#whorl" transform="translate(0 5)" fill="#007879" stroke="#062735" stroke-width="4"/>
    <use href="#whorl" fill="url(#jade)" stroke="#acffe6" stroke-width="2.4"/>
    <g fill="none" stroke-linecap="round">
      <path d="M63 78C36 89 13 58 29 38C45 19 71 32 68 52C64 74 36 65 42 49Q45 42 53 45" stroke="#037379" stroke-width="7"/>
      <path d="M64 76C36 85 17 58 32 41C47 25 68 36 65 52Q62 65 50 60" stroke="#e8ffd1" stroke-width="3.5"/>
      <path d="M45 15L47 24M61 19L57 26M74 29L67 34M82 43L74 45M81 57L74 54M28 23L34 30M20 35L24 37M69 65Q72 74 79 76" stroke="#0dafa0" stroke-width="3"/>
      <path d="M23 29Q28 22 39 20" stroke="#f0ffda" stroke-width="4"/>
    </g>
  </g>
  <linearGradient id="mauve" x2=".18" y2="1">
    <stop stop-color="#ffe1fc"/><stop offset=".4" stop-color="#e2b6ff"/><stop offset="1" stop-color="#9d6be8"/>
  </linearGradient>
  <path id="bell" d="M14 48C14 30 31 14 50 14C71 14 85 31 85 48Q86 62 73 60Q64 60 61 54Q50 67 38 54Q35 60 26 60Q14 62 14 48Z"/>
  <path id="arms" d="M25 53C28 62 15 70 26 77M42 55C48 65 30 76 42 85M58 55C66 67 49 72 58 81M74 52C80 63 64 65 72 74"/>
  <g id="piece3" transform="rotate(11 50 50)">
    <g stroke-linecap="round" fill="none">
      <use href="#arms" stroke="#332d63" stroke-width="11" transform="translate(0 3)"/>
      <use href="#arms" stroke="#c497ff" stroke-width="7.5"/>
      <use href="#arms" stroke="#f5ddff" stroke-width="2.2" transform="translate(-1)"/>
    </g>
    <use href="#bell" fill="#6c47bb" stroke="#242451" stroke-width="4" transform="translate(0 4)"/>
    <use href="#bell" fill="url(#mauve)" stroke="#f9deff" stroke-width="2.4"/>
    <g fill="none" stroke-linecap="round">
      <path d="M37 51Q35 34 46 22M62 51Q64 34 54 22" stroke="#ae70de" stroke-width="4"/>
      <path d="M24 35Q29 25 39 22" stroke="#fff3fb" stroke-width="4.5"/>
    </g>
    <g fill="#ffdbf2"><circle cx="22" cy="46" r="3"/><circle cx="71" cy="40" r="3.8"/><circle cx="76" cy="49" r="2.6"/><circle cx="49" cy="47" r="4"/></g>
  </g>
  <radialGradient id="opal" cx=".38" cy=".28" r=".76">
    <stop stop-color="#fff"/><stop offset=".35" stop-color="#fffbd6"/>
    <stop offset=".57" stop-color="#ffcfa1"/><stop offset=".73" stop-color="#eeb1cc"/>
    <stop offset=".89" stop-color="#84d8e5"/><stop offset="1" stop-color="#feffbc"/>
  </radialGradient>
  <radialGradient id="aura"><stop stop-color="#fffabe"/><stop offset=".72" stop-color="#ffbd41" stop-opacity=".52"/><stop offset="1" stop-color="#ffda67" stop-opacity="0"/></radialGradient>
  <path id="glint" d="M0-10 Q1-1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10" fill="currentColor"/>
  <g id="piece4">
    <circle cx="50" cy="50" r="52" fill="url(#aura)"/>
    <circle cx="50" cy="50" r="43" fill="none" stroke="#ffe1a2" stroke-width="2.5" stroke-dasharray="25 9"/>
    <circle cx="50" cy="52" r="32" fill="#ad6229"/>
    <circle cx="50" cy="49" r="31" fill="url(#opal)" stroke="#fff9bd" stroke-width="3"/>
    <path d="M31 44Q33 34 43 31" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g color="#fffacc"><use href="#glint" transform="translate(73 22) scale(1.9)"/><use href="#glint" transform="translate(18 70) scale(1.3)"/></g>
    <use href="#glint" transform="translate(56 49) scale(1.65)" color="white"/>
  </g>
  <path id="marker" d="M12 1L15.4 8.1 23 9.2 17.4 14.6 18.7 22 12 18.5 5.2 22 6.5 14.6 1 9.2 8.6 8.1Z" stroke-linejoin="round" stroke-width="1.8"/>
</defs>
</svg>`;
