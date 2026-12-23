// The cords you can choose. A set has a kind for each of the seven letters in a knot. Every kind has two colours and a
// weave of its own, so nobody has to tell red from green. weave: [strands, twist, pattern, how close].
// Patterns: 0 plain, 1 one strand in the second colour, 2 bands, 3 diamonds, 4 every other strand.
const WEAVES = [[3, 3.2, 0, 0], [3, 3.2, 1, 0], [3, 3.2, 0, 0], [4, 3.2, 3, 3.2], [3, 3.2, 2, 2.1], [3, 3.2, 1, 0], [4, 3.2, 4, 0]];
const set = (id, name, at, ...pairs) => ({id, name, at, kinds: pairs.map(([word, a, b], i) => ({name: word, a, b, weave: WEAVES[i]}))});
export const ROPES = [
  set('sail', 'Sail lines', 0, ['red', 0xd2382e, 0xf7e9d8], ['blue', 0x2a56c4, 0xf4efe4], ['yellow', 0xf3bd1d, 0x7a4a12], ['green', 0x2f9a58, 0xe9f2d0], ['purple', 0x7d3fb2, 0xf0c9ee], ['orange', 0xf07d23, 0xffe0b0], ['teal', 0x23a9bd, 0x0e4f66]),
];
export const kindsOf = id => (ROPES.find(r => r.id === id) ?? ROPES[0]).kinds;
