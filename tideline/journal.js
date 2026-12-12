// Illustrated tide marks earned for finishing distinct charts, in any order.
const Journal = (() => {
  const rewards = [
    [1,'First light','A brass lamp from the keeper’s stairs. There is still a little warmth in the glass.',
      '<path d="M29 77H71L65 70H35ZM33 36H67L63 64H37ZM29 33H71L57 23H43Z"/><path d="M43 23C39 11 61 11 57 23M35 69V36M65 69V36" fill="none"/><path fill="#fff8b8" d="M50 42L56 55L50 60L44 55Z"/>'],
    [3,'Tangerine crab','A tiny stowaway from the red cliffs. One claw still grips a thread of the old fishing net.',
      '<path d="M35 49Q14 51 17 27L28 36L32 23Q45 38 35 49M65 49Q86 51 83 27L72 36L68 23Q55 38 65 49"/><ellipse cx="50" cy="55" rx="21" ry="15"/><path d="M33 57Q20 55 19 65M36 65Q25 63 27 74M67 57Q80 55 81 65M64 65Q75 63 73 74"/><circle cx="43" cy="50" r="2"/><circle cx="57" cy="50" r="2"/>'],
    [6,'Bottle post','The tide wore away the address. A drawing inside shows the long way around the moon.',
      '<g transform="rotate(30 50 50)"><path d="M43 24V39Q32 42 32 51V76H68V51Q68 42 57 39V24Z"/><path fill="#e48751" d="M40 17H60V28H40Z"/><path fill="#fff1b7" d="M38 50H62V70H38Z"/><path d="M44 57H56M44 63H52"/></g>'],
    [10,'Sea kite','It slipped over the reef without a sound, folding and unfolding a pair of midnight wings.',
      '<path d="M53 32Q66 45 85 46Q63 54 57 65L50 57L42 65Q34 54 14 46Q34 45 47 32L44 24L50 28L56 24Z"/><path d="M50 57Q46 77 63 82" fill="none"/><path d="M34 47L42 48M58 48L66 47"/>'],
    [15,'Weather glass','A polished compass needle spins north when a storm rolls in. On quiet nights it points home.',
      '<circle cx="50" cy="50" r="29"/><path d="M50 21V26M50 74V79M21 50H26M74 50H79"/><path fill="#ffe5b0" d="M66 30L56 56L33 69L43 43Z"/><path fill="#ef6446" d="M66 30L56 56L43 43Z"/>'],
    [21,'Little drifter','A turtle asleep on the current. A single pink barnacle travels on its back.',
      '<ellipse cx="50" cy="26" rx="8" ry="10"/><path d="M41 41Q18 24 17 52Q31 48 39 53M59 41Q82 24 83 52Q69 48 61 53M39 61Q23 62 29 75L43 68M61 61Q77 62 71 75L57 68"/><ellipse cx="50" cy="53" rx="16" ry="21"/><path d="M50 42L58 49L56 60L45 61L41 50Z"/>'],
    [28,'Brass anchor','The name of the boat has vanished. Two sets of initials survive beneath a patch of rust.',
      '<circle cx="50" cy="27" r="8"/><path fill="none" stroke-width="7" d="M50 35V76M34 43H66M24 55Q50 96 76 55"/><path d="M18 49L34 55L20 64ZM82 49L66 55L80 64Z"/>'],
    [36,'Wanderer','A bright little fish with half a map in its stripes. It turns silver in the morning.',
      '<path d="M35 48L16 35L19 64L35 54Q59 79 84 50Q59 21 35 48Z"/><path d="M45 40Q56 50 45 60M57 37Q68 50 57 63" fill="none"/><circle cx="71" cy="48" r="2"/>'],
    [45,'Coral crown','A branch as fine as lace washed up in a cove where the water runs warm even in winter.',
      '<path d="M50 78Q41 59 49 27M48 54Q21 57 21 36M36 51L34 26M47 47Q69 49 64 21M47 63Q79 70 78 36M69 60L61 55" fill="none" stroke-width="7"/>'],
    [55,'The way back','A boat built from driftwood, with two sails stitched from faded signal flags.',
      '<path d="M18 62H82L69 76H31ZM47 19L23 56H47ZM54 28L75 56H54Z"/><path fill="#fff1bc" d="M48 16L69 22L48 28Z"/>'],
    [66,'Blue giant','For a moment, the horizon itself took a breath. Then the blue slipped beneath the waves.',
      '<path d="M17 49C17 25 49 24 58 47Q65 58 72 49L66 35L77 41L87 34Q85 49 78 52Q69 74 41 68Q19 68 17 49Z"/><path d="M19 55Q28 61 36 53M43 52L55 63M34 25Q36 16 46 17M33 24Q29 17 24 19" fill="none"/><circle cx="30" cy="46" r="2"/>'],
    [78,'Keeper of the light','The lantern room has a spare key. The keeper left your name on it just before dawn.',
      '<path d="M29 79L38 34H62L71 79ZM32 34V29H68V34ZM33 26L50 15L67 26Z"/><path fill="#fff6bb" d="M37 43H63L65 56H34ZM32 68H67L70 77H30Z"/><path fill="#fff6bb" d="M37 28L16 23V35ZM63 28L84 23V35Z"/>']
  ].map(([at,name,story,path],i)=>({at,name,story,path,ink:['#ffca65','#ff8160','#68e6bf','#c69cff'][i%4]}));
  function stamp(r) {
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="${r.ink}" stroke="#ffe4ae" stroke-width="3"/>
      <circle cx="50" cy="50" r="42" fill="#155563" stroke="#0a3747" stroke-width="2"/>
      <g stroke="#092e40" fill="${r.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${r.path}</g>
    </svg>`;
  }
  return {rewards, find:n=>rewards.find(r=>r.at===n), stamp};
})();
