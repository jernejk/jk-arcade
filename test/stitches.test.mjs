import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inspect} from '../nap-patch/v1/stitches.mjs';

const {packs}=JSON.parse(readFileSync(new URL('../nap-patch/v1/data/bank.json',import.meta.url)));
for (const [name,puzzles] of Object.entries(packs)) {
  test(name+' · all clues respect every stored solution',t=>{
    let solved=0, clues=0;
    for (const {n,r,s,id} of puzzles) {
      const solution=new Set(Array.from(s,(c,i)=>i*n+parseInt(c,36)));
      const patches=Array.from(r,c=>parseInt(c,36));
      const placed=[],marked=new Set();
      while (placed.length<n) {
        const {single,tips}=inspect(n,patches,placed,marked);
        assert.ok(placed.length || marked.size || single.size || tips.length,id);
        for (const i of single.keys()) {
          assert.ok(solution.has(i) && !placed.includes(i),id+' false single '+i);
          placed.push(i);
          clues++;
        }
        for (const tip of tips) {
          assert.ok(!tip.warn && tip.source.length && tip.cross.length,id+' '+tip.title);
          for (const i of tip.cross) assert.ok(!solution.has(i) && !marked.has(i),id+' false cross '+i);
          clues++;
        }
        if (tips.length) for (const i of tips[0].cross) marked.add(i);
        else if (!single.size) break;
      }
      if (placed.length===n) solved++;
    }
    t.diagnostic(clues+' deductions, '+solved+'/'+puzzles.length+' finished using only the first suggestion');
  });
}
test('an empty row, an empty patch and two touching animals warn instead of suggesting a move',()=>{
  const {n,r}=packs.doze[0], patches=Array.from(r,Number);
  for (const [placed,marked] of [[[],[0,1,2,3,4]],[[],[14]],[[0,6],[]]]) {
    const result=inspect(n,patches,placed,new Set(marked));
    assert.equal(result.single.size,0);
    assert.ok(result.tips[0].warn.length);
  }
});
