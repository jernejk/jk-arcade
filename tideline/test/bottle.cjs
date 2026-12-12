// Run with node test/bottle.cjs. No browser or filesystem access required.
'use strict';
const assert = require('node:assert/strict');
const Sea = require('../sea.js');
const Bottle = require('../bottle.js');

const key = '2026-12-12', moves = [20,23,1,7,23,8,5,18,16,12,22,25];
const code = 'TL1-6WN03-XGS6A-262P6-239RD-Y';
assert.equal(Bottle.seal(key, moves), code);
assert.deepEqual(Bottle.read(' '+code.toLowerCase()+' '), {key, moves, code});
assert.equal(Sea.replay(Sea.chart(key),Bottle.read(code).moves).at(-1).score,131);
for (const seed of ['1','2','3','4','5','6','2028-02-29','9999-12-31',String(Number.MAX_SAFE_INTEGER)]) {
  const chart = Sea.chart(seed);
  const casts = Sea.goals(chart).captain.moves;
  const text = Bottle.seal(seed,casts);
  assert.ok(text.length<=36);
  assert.deepEqual(Bottle.read(text),{key:seed,moves:casts,code:text});
  for (let i=0;i<text.length;i++) {
    assert.equal(Bottle.read(text.slice(0,i)+(text[i]==='0'?'1':'0')+text.slice(i+1)),null);
  }
}
for (const seed of ['0','-1','01','2026-02-29','2025-13-12','0000-02-29','9999999999999999',{},1]) {
  assert.equal(Bottle.seal(seed,moves),null);
}
for (const bad of [null,[],{},'3','__proto__','https://example.invalid/#bottle='+code,'<svg>',code+'-0',
  code+'.131',code.slice(0,-1),code.replace('TL1','TL2'),'TL1-'+'A'.repeat(100000)]) {
  assert.equal(Bottle.read(bad),null);
}
for (const bad of [[],moves.slice(1),[...moves,0],...[-1,37,1.2,'20',null,NaN,3].map(v=>[v,...moves.slice(1)])]) {
  assert.equal(Bottle.seal(key,bad),null);
}
// A forged but correctly checksummed transcript starting on a pearl is still invalid.
function forged(positions) {
  const letters = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const pack = n=>n<32n?letters[Number(n)]:pack(n/32n)+letters[Number(n%32n)];
  const raw=pack(positions.reduce((v,i)=>v*37n+BigInt(i),20261212n*2n+1n));
  const check=pack(BigInt(Sea.hash('TL1/'+raw)&32767)).padStart(3,'0');
  return 'TL1-'+(raw+check).match(/.{1,5}/g).join('-');
}
assert.equal(forged(moves),code);
const illegal = [3,...moves.slice(1)];
assert.equal(Bottle.read(forged(illegal)),null);
const lastPearl = Sea.replay(Sea.chart(key),moves)[11].board.indexOf(Sea.PEARL);
assert.ok(lastPearl>=0);
assert.equal(Bottle.read(forged([...moves.slice(0,11),lastPearl])),null);
for (const bad of [null, 'null', '{', ' '.repeat(129), JSON.stringify({code,moves:illegal}),
  JSON.stringify({code,moves:[...moves,0]}),JSON.stringify({code,moves:['1']})]) {
  assert.equal(Bottle.resume(bad),null);
}
assert.deepEqual(Bottle.resume(JSON.stringify({code,moves:[20],score:999})),{
  friend:{key,moves,code},moves:[20]
});
console.log('Bottle v1 passed all seas, daily dates, voyage bounds, legal replay, corruption and resume checks.');
