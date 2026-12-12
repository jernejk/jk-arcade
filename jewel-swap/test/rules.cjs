const assert=require('node:assert/strict');
const fs=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const R=require('../light.js');
const {N,CAP,near,moves,runs,best,play,deal,stars,today}=R;
assert.ok(!near(6,7) && !near(-1,0) && near(0,7));
const grid=Array.from({length:49},(_,i)=>(R.col(i)+2*R.row(i))%5);
assert.equal(runs(grid).length,0);
const square=grid.slice();
for(const i of [0,1,7,8])square[i]=5;
assert.deepEqual(runs(square),[{dir:0,ids:[0,1,7,8]}]);
const start=deal(1);
assert.equal(play(start,[0]),null);
assert.equal(play(start,[99,100]),null);
assert.equal(play(start,[-1]),null);
assert.equal(play({...start,charge:CAP},[null]),null);
assert.equal(play(start,[0,2]),null);
assert.equal(play(start,[1,2]),null);
assert.equal(play({...start,turn:start.limit},best(start)),null);
const byColour=play({...start,charge:CAP},[0],true).frames[0];
assert.ok(start.board.every((v,i)=>v!==start.board[0] || byColour.hits.includes(i)));
const original=JSON.stringify(start);
const result=play(start,best(start),true);
assert.ok(result.combo>1);
assert.equal(JSON.stringify(start),original);
assert.deepEqual(result,play(start,best(start),true));
const allIds=Array.from({length:R.LEVELS},(_,i)=>i+1);
for(let i=0;i<366;i++)allIds.push(today(new Date(2028,0,i+1,12)));
const seen=new Set();
let max=0,min=Infinity,flights=0,squares=0,beams=0,shuffles=0,chains=0;
for(const id of allIds){
  let s=deal(id);
  const fingerprint=s.board.join('')+s.lamps.join('');
  assert.ok(!seen.has(fingerprint));
  seen.add(fingerprint);
  assert.equal(s.left,s.total);
  assert.ok(s.limit>s.par && s.par>=s.waves);
  max=Math.max(max,s.par);min=Math.min(min,s.par);
  while(s.left){
    assert.equal(runs(s.board).length,0);
    assert.ok(moves(s.board,true).length);
    assert.equal(s.lamps.filter(Boolean).length+(s.waves-s.wave)*s.total/s.waves,s.left);
    const a=best(s);
    if(a.length===1)flights++;
    const outcome=play(s,a,true);
    assert.ok(outcome && outcome.state.turn===s.turn+1);
    if(outcome.reshuffle)shuffles++;
    for(const f of outcome.frames){
      assert.equal(f.hits.length,new Set(f.hits).size);
      assert.ok(f.hits.length>=3 || f.flight!==null);
      for(const [off,step] of f.rays)for(let k=0;k<N;k++)assert.ok(f.hits.includes(off+k*step));
      for(let i=0;i<49;i++){
        assert.ok(f.after[i]>=0 && f.after[i]<s.kinds);
        if(!f.hits.includes(i)){
          const below=f.hits.filter(k=>k>i && k%7===i%7).length;
          assert.equal(f.after[i+below*7],f.before[i]);
        }
      }
      beams+=f.rays.length;squares+=f.blooms.length;
      if(f.lit.length>1)chains++;
    }
    s=outcome.state;
    assert.ok(s.charge>=0 && s.charge<=CAP);
    assert.ok(s.turn<=s.par);
  }
  assert.equal(stars(s),3);
  assert.equal(s.turn,s.par);
  assert.equal(play(s,[0,1]),null);
}
assert.ok(flights && squares && beams && chains);
const worker=fs.readFileSync(join(__dirname,'..','sw.js'),'utf8');
const paths=vm.runInNewContext(worker+'\nPRECACHE',{self:{addEventListener(){}}});
for(const p of paths)assert.ok(fs.existsSync(join(__dirname,'..',p)),p);
console.log({unique:seen.size,gardens:R.LEVELS,days:366,min,max,flights,squares,beams,chains,shuffles,assets:paths.length});
