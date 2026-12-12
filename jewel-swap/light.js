// Mothlight • pure deterministic rules, shared by the game and its route tests.
(function (root) {
'use strict';
const N = 7, LEN = N*N, CAP = 18, LEVELS = 96;
const gardens = ['Bluebell Vale','Rosewater','Honey Hollow','Silver Fern','Wisteria Pass','Jade Lagoon','Cinder Wood','Moonspire'];
const gems = ['rose','aqua','amber','leaf','violet','sapphire'];
const row = i => Math.floor(i/N), col = i => i%N;
const valid = i => Number.isInteger(i) && i>=0 && i<LEN;
const near = (i,j) => valid(i) && valid(j) && Math.abs(row(i)-row(j))+Math.abs(col(i)-col(j))===1;
function seedFor(id) {
  let h = 2166136261;
  for (const c of 'mothlight.1.'+id) h = Math.imul(h^c.charCodeAt(0),16777619);
  return h>>>0;
}
function random(s, n) {
  s.seed = (Math.imul(s.seed,1664525)+1013904223)>>>0;
  return Math.floor(s.seed / 4294967296 * n);
}
function shuffled(s, list) {
  for(let i=list.length-1;i>0;i--){
    const j=random(s,i+1);
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
function runs(b) {
  const lines=[];
  for(let i=0;i<LEN;i++){
    const c=b[i], x=col(i);
    if(x<N-1 && i<LEN-N && c===b[i+1] && c===b[i+N] && c===b[i+N+1])
      lines.push({dir:0,ids:[i,i+1,i+N,i+N+1]});
    for(const dir of [1,N]){
      if(dir===1 ? x>N-3 || (x>0 && b[i-1]===c) : i>=LEN-2*N || b[i-N]===c) continue;
      if(c!==b[i+dir] || c!==b[i+dir*2]) continue;
      const ids=[i,i+dir,i+dir*2];
      for(let j=i+3*dir;j<LEN && (dir===N || row(j)===row(i)) && b[j]===c;j+=dir) ids.push(j);
      lines.push({dir,ids});
    }
  }
  return lines;
}
function swap(b,a,z){[b[a],b[z]]=[b[z],b[a]]}
function moves(b, first=false) {
  const list=[];
  for(let i=0;i<LEN;i++){
    for(const j of [i+1,i+N]){
      if(!near(i,j) || b[i]===b[j]) continue;
      swap(b,i,j);
      const hit=runs(b).length>0;
      swap(b,i,j);
      if(hit) list.push([i,j]);
      if(first && hit) return list;
    }
  }
  return list;
}
function fill(s){
  const b=s.board;
  do {
    for(let i=0;i<LEN;i++){
      const x=col(i);
      let c=random(s,s.kinds);
      while((x>=2 && b[i-1]===c && b[i-2]===c) || (b[i-N]===c && b[i-2*N]===c) ||
        (x>0 && b[i-1]===c && b[i-N]===c && b[i-N-1]===c)) c=(c+1)%s.kinds;
      b[i]=c;
    }
  } while(!moves(b,true).length);
}
function start(id) {
  const daily=typeof id==='string';
  const s={id,seed:seedFor(id),board:[],lamps:Array(LEN).fill(0),score:0,turn:0,charge:0};
  s.garden=daily ? random(s,8) : Math.floor((id-1)/12);
  const stage=daily? 4+random(s,8) : (id-1)%12;
  s.kinds=s.garden>=3 && stage%3!==0 ? 6 : 5;
  s.total=5+Math.floor(s.garden/3)+Math.floor(stage/3);
  fill(s);
  // A thread of linked lamps, with extra independent lights further up the trail.
  const locations=shuffled(s,Array.from({length:LEN},(_,i)=>i));
  const first=moves(s.board);
  const [a,b]=first[random(s,first.length)];
  swap(s.board,a,b);
  const lead=runs(s.board)[0].ids[0];
  swap(s.board,a,b);
  const axis=random(s,2)?1:N;
  s.lamps[lead]=axis;
  const along=(i,j,dir)=>dir===1?row(i)===row(j):col(i)===col(j);
  const next=locations.find(i=>i!==lead && along(i,lead,axis));
  s.lamps[next]=axis===1?N:1;
  let count=2;
  for(const i of locations){
    if(count===s.total) break;
    if(s.lamps[i]) continue;
    // Keep some lamps outside the opening chain and avoid long parallel overlaps.
    if(s.lamps.some((d,j)=>d && along(i,j,d)) && locations.indexOf(i)<32) continue;
    const dir=random(s,2)?1:N;
    s.lamps[i]=s.lamps.some((d,j)=>d===dir && along(i,j,d)) ? (dir===1?N:1) : dir;
    count++;
  }
  s.wave=1;
  s.waves=2+Number(stage>=5 || s.garden>=2)+Number(s.garden>=5 || stage===11);
  s.layouts=[s.lamps.slice()];
  // Lanterns advance in flocks. Each follows a different flight across the
  // same garden. Save the next pattern before any refill consumes randomness.
  for(let wave=1;wave<s.waves;wave++){
    const other=Array(LEN).fill(0);
    const dx=random(s,N),dy=random(s,N);
    s.lamps.forEach((d,i)=>{
      if(!d) return;
      const x=(row(i)+dx)%N, y=(N-1-col(i)+dy)%N;
      other[y*N+x]=(d===1)!==(wave%2===1)?1:N;
    });
    s.layouts.push(other);
  }
  s.left=s.total=count*s.waves;
  return s;
}
function clear(board,lamps,lines,flight) {
  const hits=new Set(), rays=[], lit=[], blooms=[];
  const colour=c=>board.forEach((v,i)=>{if(v===c) hits.add(i)});
  function beam(i,d){
    const a=d===1 ? i-col(i) : col(i);
    if(rays.some(r=>r[0]===a && r[1]===d)) return;
    rays.push([a,d,i]);
    for(let j=0;j<N;j++) hits.add(a+j*d);
  }
  if(flight!=null) colour(board[flight]);
  for(const {dir,ids} of lines) {
    ids.forEach(i=>hits.add(i));
    if(!dir) {
      blooms.push(ids[0]);
      for(const i of ids) for(const j of [i-1,i+1,i-N,i+N]) if(near(i,j)) hits.add(j);
    } else if(ids.length>=5) colour(board[ids[0]]);
    else if(ids.length===4) beam(ids[0],dir);
  }
  // Set iteration visits appended entries. A crossed lamp fires once, including
  // lamps struck by other lamps, regardless of how many beams touch it.
  for(const i of hits) if(lamps[i]){
    lit.push(i);
    beam(i,lamps[i]);
    lamps[i]=0;
  }
  return {hits:[...hits],rays,lit,blooms};
}
function fall(s,hits) {
  const b=s.board, drops=Array(LEN).fill(0);
  for(const i of hits) b[i]=-1;
  for(let x=0;x<N;x++){
    let dest=LEN-N+x;
    for(let i=dest;i>=0;i-=N) if(b[i]>=0) {
      b[dest]=b[i]; drops[dest]=(dest-i)/N; dest-=N;
    }
    const height=row(dest)+1;
    for(;dest>=0;dest-=N) {b[dest]=random(s,s.kinds);drops[dest]=height}
  }
  return drops;
}
// A one-index move spends a full flight. Illegal actions return null and never
// advance the random stream. All mutation is confined to a clone of the input.
function play(state,action,animate=false) {
  if(!state.left || state.turn>=state.limit || !Array.isArray(action)) return null;
  const [a,b]=action;
  let flight=action.length===1 ? a : null;
  if(!valid(a) || (action.length===1 ? state.charge<CAP :
      action.length!==2 || !near(a,b) || state.board[a]===state.board[b])) return null;
  const s={...state,board:state.board.slice(),lamps:state.lamps.slice()};
  if(flight===null) swap(s.board,a,b);
  else s.charge=0;
  let lines=runs(s.board);
  if(!lines.length && flight===null) return null;
  const frames=[];
  let combo=0,reshuffle=false;
  s.turn++;
  while(lines.length || flight!==null){
    const before=animate?s.board.slice():null, lamps=animate?s.lamps.slice():null;
    const fx=clear(s.board,s.lamps,lines,flight);
    s.left-=fx.lit.length;
    combo++;
    const points=10*fx.hits.length*Math.min(combo,6)+60*fx.lit.length;
    s.score+=points;
    if(flight===null) s.charge=Math.min(CAP,s.charge+fx.hits.length);
    const drops=fall(s,fx.hits);
    if(animate) frames.push({...fx,before,after:s.board.slice(),lamps,drops,points,flight});
    flight=null;
    lines=runs(s.board);
    if(combo>=32 || (!lines.length && !moves(s.board,true).length)){
      fill(s);reshuffle=true;break;
    }
  }
  if(s.left && !s.lamps.some(Boolean)) s.lamps=s.layouts[s.wave++].slice();
  if(!s.left && s.limit) s.score+=100*(s.limit-s.turn);
  return {state:s,frames,combo,reshuffle};
}
function best(s) {
  let score=-Infinity, choice;
  const choices=moves(s.board);
  if(s.charge===CAP) for(const c of new Set(s.board)) choices.push([s.board.indexOf(c)]);
  for(const a of choices){
    const result=play(s,a);
    if(!result) continue;
    const next=result.state;
    const rank=(s.left-next.left)*10000+next.score-s.score+next.charge*5;
    if(rank>score){score=rank;choice=a}
  }
  return choice;
}
function deal(id){
  const base=start(id);
  let test=base;
  while(test.left && test.turn<64) test=play(test,best(test)).state;
  if(test.left) throw new Error('Unreachable garden');
  base.par=test.turn;
  base.limit=test.turn+Math.max(3,6-Math.floor(base.garden/2));
  return base;
}
function stars(s){return s.left ? 0 : s.turn<=s.par ? 3 : s.turn<=Math.ceil((s.limit+s.par)/2) ? 2 : 1}
function today(d=new Date()){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
const api={N,CAP,LEVELS,gardens,gems,row,col,near,runs,moves,play,best,deal,stars,today};
if(typeof module!=='undefined') module.exports=api;
else root.Light=api;
})(globalThis);
