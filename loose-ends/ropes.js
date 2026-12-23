// The cords you can choose. A set has a kind for each of the seven letters in a knot. Every kind has two colours and a
// weave of its own, so nobody has to tell red from green. weave: [strands, twist, pattern, how close].
// Patterns: 0 plain, 1 one strand in the second colour, 2 bands, 3 diamonds, 4 every other strand.
const WEAVES = [[3, 3.2, 0, 0], [3, 3.2, 1, 0], [3, 3.2, 0, 0], [4, 3.2, 3, 3.2], [3, 3.2, 2, 2.1], [3, 3.2, 1, 0], [4, 3.2, 4, 0]];
const set = (id, name, at, ...pairs) => ({id, name, at, kinds: pairs.map(([word, a, b], i) => ({name: word, a, b, weave: WEAVES[i]}))});
// `at`: how many buttons it takes to get them.
export const ROPES = [
  set('sail', 'Sail lines', 0, ['red', 0xd2382e, 0xf7e9d8], ['blue', 0x2a56c4, 0xf4efe4], ['yellow', 0xf3bd1d, 0x7a4a12], ['green', 0x2f9a58, 0xe9f2d0], ['purple', 0x7d3fb2, 0xf0c9ee], ['orange', 0xf07d23, 0xffe0b0], ['teal', 0x23a9bd, 0x0e4f66]),
  set('sweet', 'Sweet shop', 12, ['pink', 0xee5a92, 0xffeaf2], ['sky blue', 0x4fb0ec, 0xffffff], ['lemon', 0xf9dc4a, 0xc98a1e], ['mint', 0x45c49a, 0xf4fff4], ['lilac', 0xa77be6, 0xfbeaff], ['peach', 0xff9a62, 0xfff3dc], ['liquorice', 0x4b3d57, 0xff94bf]),
  set('wool', 'Old jumpers', 36, ['brick', 0xb4473a, 0xe8c3a8], ['denim', 0x41648f, 0xe6e4d6], ['mustard', 0xd9a32c, 0x6e4a10], ['moss', 0x6d8c3c, 0xedeccb], ['plum', 0x7d3f64, 0xe9bfcf], ['rust', 0xd0702f, 0xf3dcb4], ['slate', 0x5c6a74, 0xd3dbdc]),
  set('party', 'Street party', 75, ['hot pink', 0xff2f86, 0xffd9ea], ['electric blue', 0x2b6cff, 0xffffff], ['sunny', 0xffd21c, 0xff6a13], ['lime', 0x86cf1c, 0xf7ffcf], ['violet', 0x8a3cff, 0xffd0ff], ['tangerine', 0xff7a1c, 0xfff0b8], ['aqua', 0x08c2c0, 0x084f7a]),
  set('frost', 'First snow', 130, ['berry', 0xb4222f, 0xffffff], ['ice blue', 0x74b4da, 0xffffff], ['honey', 0xdba93a, 0x74500f], ['pine', 0x1f6d4a, 0xe9f5e6], ['heather', 0x8d5a96, 0xf3dff3], ['cinnamon', 0xa85c2c, 0xffe6c6], ['silver', 0x98a5b3, 0x3b4857]),
  set('stage', 'Curtain call', 200, ['ruby', 0xa8142c, 0xf3c763], ['sapphire', 0x1a3a9c, 0xf3c763], ['topaz', 0xe6a51b, 0x5e300a], ['emerald', 0x0f7d4c, 0xf3c763], ['amethyst', 0x64289a, 0xf3c763], ['copper', 0xc8662f, 0xffe3ac], ['onyx', 0x2d313d, 0xf3c763]),
];
export const kindsOf = id => (ROPES.find(r => r.id === id) ?? ROPES[0]).kinds;
