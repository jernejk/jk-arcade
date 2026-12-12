'use strict'
const assert=require('node:assert/strict')
const R=require('../pals-rules.js')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8')
const shell=fs.readFileSync(path.join(root,'index.html'),'utf8')
assert.ok(shell.includes('name="sm-build" content="'+sw.match(/const VERSION = '([^']+)'/)[1]+'"'))
for(const url of JSON.parse(sw.match(/const PRECACHE = (\[[^\n]+\]);/)[1])) {
  assert.ok(fs.existsSync(path.resolve(root,url)),url)
}
function state(cells,pattern) {
  return {n:Math.sqrt(cells.length),cells,pattern,ids:cells.map((x,i)=>x>0?i+1:0),turn:0,score:0,left:cells.filter(x=>x>0).length/2}
}
const sample=state([1,2,1,3,-1,2,3,0,0],'D')
assert.equal(R.link(sample,0,2),3)
assert.equal(R.link(sample,0,0),0)
assert.equal(R.link(sample,1,5),0)
assert.equal(R.link(sample,4,7),0)
assert.equal(R.play(sample,1,5),null)
assert.deepEqual(R.play(sample,0,2).cells,[0,2,0,3,-1,0,3,0,2])
assert.deepEqual(R.play({...sample,pattern:'U'},0,2).cells,[3,2,2,3,-1,0,0,0,0])
assert.deepEqual(R.play({...sample,pattern:'R'},0,2).cells,[0,0,2,3,-1,2,0,0,3])
assert.deepEqual(R.play({...sample,pattern:'L'},0,2).cells,[2,0,0,3,-1,2,3,0,0])
assert.equal(R.solve(state([1,2,2,1],'R')).path,null)
assert.equal(R.solve(sample,0).exhausted,true)
const keys=[...R.shifts.map((_,i)=>String(i+1)),
  ...Array.from({length:366},(_,i)=>new Date(Date.UTC(2028,0,i+1)).toISOString().slice(0,10)),
  ...Array.from({length:150},(_,i)=>'extra'+(i+1))]
let traps=0,choices=0
for(const key of keys) {
  const board=R.generate(key)
  assert.deepEqual(R.generate(key),board)
  let game=board.start
  assert.ok(new Set(game.cells.filter(x=>x>0)).size>=3,key)
  if (R.options(game).length>1) choices++
  for(const [a,b,value] of board.path) {
    assert.equal(R.link(game,a,b),value)
    const old=JSON.stringify(game)
    const next=R.play(game,a,b)
    assert.equal(JSON.stringify(game),old)
    assert.equal(next.left,game.left-1)
    assert.equal(next.score,game.score+value)
    assert.equal(next.ids.filter(Boolean).length,next.left*2)
    for(let i=0;i<game.cells.length;i++) {
      if (game.cells[i]===-1) assert.equal(next.cells[i],-1)
      if (next.ids[i]) assert.equal(next.cells[i],board.start.cells[next.ids[i]-1])
    }
    game=next
  }
  assert.equal(game.left,0)
  assert.equal(board.target,game.score)
  assert.equal(R.stars(board,game.score),3)
  game=board.start
  while(game.left){
    const best=R.options(game)[0]
    if (!best){traps++;break}
    game=R.play(game,...best)
  }
}
assert.ok(traps>0)
console.log(keys.length,'deterministic clears at three stars;',choices,'opening choices;',traps,'longest-first dead ends. Cache and slide checks passed.')
