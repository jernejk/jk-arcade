const level = (name, rows, supply = '') => ({
  name,
  wells: rows.flatMap((row) => row.trim().split(/\s+/)).map((well) => {
    if (well === '#') return null;
    return well === '.' ? [] : [...well];
  }),
  supply: [...supply],
});

// Read the tray row by row. Each stack lists its top first.
// s seed, r ripple, n notch, d ridge, o ring, f fern, u sun, w wave.
// A dot is an empty well, and # is sealed for the entire level.
export const LEVELS = [
  level('First bend', [
    '. .  .  . .',
    '. sr r  . .',
    '. .  .  . .',
  ], 's'),
  level('Pebble bank', [
    '. r  .  s .',
    '. sn rn . .',
    '. .  .  . .',
  ], 'nsns'),
  level('Slow current', [
    '. ds .  r .',
    'n s  rn d .',
    '. .  .  . .',
  ], 'nsrdrdns'),
  level('Clay shelf', [
    '# ds r  ro #',
    'n on sn d  .',
    '. .  .  .  #',
  ], 'nosrddrso'),
  level('Fern gully', [
    '# d  of .  #',
    'f rs od nn s',
    '. fo r  .  #',
  ], 'osfs'),
  level('Sandbar', [
    '# u  sr n  #',
    'f rf do ds uo',
    '. n  ou f  #',
  ], 'usrfosr'),
  level('After rain', [
    'w wu  #  rodo #',
    'f rs  #  ds   uo',
    '# nnf ou .    #',
  ], 'osuwsrwro'),
  level('Paperbark pool', [
    '# fw # sr #',
    'u rs # do #',
    '# n  # w  .',
  ], 'ownossnudrufwruon'),
  level('Eddy line', [
    'fwu #  uds #   #',
    'sd  #  rn  wuo #',
    '#   od n   .   #',
  ], 'wdnossnuwufwuwro'),
  level('Quiet water', [
    '# dww #  sruu #',
    '# wn  #  ruo  #',
    '# nfd of .    #',
  ], 'wdfnossnuwwnusuworndwrf'),
];
