// Bottle Post v1. One chart key, then twelve base-37 shell indices, most significant first.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./sea.js'));
  else root.Bottle = factory(root.Sea);
})(globalThis, function (Sea) {
  'use strict';
  const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const maxInput = 40;
  function digits(value) {
    let s = '';
    do {
      s = alphabet[Number(value % 32n)] + s;
      value /= 32n;
    } while (value);
    return s;
  }
  function validKey(key) {
    if (typeof key !== 'string') return false;
    if (/^[1-9]\d{0,15}$/.test(key)) return Number.isSafeInteger(Number(key));
    if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(key)) return false;
    const date = new Date(key + 'T00:00:00Z');
    return Number.isFinite(+date) && date.toISOString().slice(0,10) === key;
  }
  // Sea.replay deliberately recovers a valid prefix for old saves. Mail must be exact.
  function legal(key, moves) {
    if (!validKey(key) || !Array.isArray(moves) || moves.length > 12 ||
        !moves.every(i => Number.isInteger(i) && i >= 0 && i < 37)) return false;
    return Sea.replay(Sea.chart(key), moves).length === moves.length + 1;
  }
  function seal(key, moves) {
    if (!legal(key, moves) || moves.length !== 12) return null;
    let value = BigInt(key.replaceAll('-', '')) * 2n + BigInt(key.includes('-'));
    for (const at of moves) value = value * 37n + BigInt(at);
    const body = digits(value);
    // Three check digits catch copying mistakes. The rules, never the check digits,
    // decide whether the route is possible and how much it scored.
    const check = digits(BigInt(Sea.hash('TL1/' + body) & 32767)).padStart(3, '0');
    return 'TL1-' + (body + check).match(/.{1,5}/g).join('-');
  }
  function read(input) {
    if (typeof input !== 'string' || input.length > maxInput) return null;
    const code = input.trim();
    if (!/^TL1-[A-Z0-9]{5}(?:-[A-Z0-9]{5}){2,4}(?:-[A-Z0-9]{1,5})?$/i.test(code)) return null;
    const normalized = code.toUpperCase();
    const body = normalized.slice(4).replaceAll('-', '').slice(0,-3);
    let value = 0n;
    for (const c of body) {
      const digit = alphabet.indexOf(c);
      if (digit < 0) return null;
      value = value * 32n + BigInt(digit);
    }
    const moves = [];
    for (let i = 0; i < 12; i++) {
      moves.unshift(Number(value % 37n));
      value /= 37n;
    }
    let key = String(value / 2n);
    if (value % 2n) {
      if (key.length !== 8) return null;
      key = key.slice(0,4) + '-' + key.slice(4,6) + '-' + key.slice(6);
    }
    // Require the canonical spelling, grouping, version, checksum and a full legal replay.
    return seal(key, moves) === normalized ? {key, moves, code:normalized} : null;
  }
  function resume(raw) {
    if (typeof raw !== 'string' || raw.length > 128) return null;
    try {
      const {code, moves} = JSON.parse(raw);
      const friend = read(code);
      if (friend && legal(friend.key, moves)) return {friend, moves};
    } catch { /* Discard just the damaged bottle. */ }
    return null;
  }
  return {seal, read, resume, maxInput};
});
