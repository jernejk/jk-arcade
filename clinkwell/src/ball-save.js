import {game,tables,dailyTable,bonusBoard} from './moon.js';

// One slot per table and a rolling slot for Golden hour. Scores and campaign
// medals stay in the existing journal. Never trust a stored board definition.
export const slot = id=>'clinkwell.moon.ball.v1.'+(typeof id==='number'?id:'daily');
const count=(n,limit=1e10)=>Number.isSafeInteger(n) && n>=0 && n<=limit;
const finite=(n,limit=1e7)=>Number.isFinite(n) && Math.abs(n)<=limit;

export function freeze(id,s,aim) {
  if(!s.shots || s.phase==='end') return null;
  const {board,events,balls,flippers,...turn}=s;
  return JSON.stringify({id,aim,turn,
    balls:balls.map(({x,y,vx,vy,still,lock})=>[x,y,vx,vy,still,lock]),
    flippers:flippers.map(({angle,omega,hold,recovery,power,down})=>[angle,omega,hold,recovery,power,!!down])});
}

export function thaw(id,raw) {
  if (!raw || raw.length>5000) return null;
  try {
    const {id:key,aim,turn,balls,flippers}=JSON.parse(raw);
    if (key!==id || !finite(aim,1) || !count(turn.round,1000) || !turn.round ||
        !['ready','play'].includes(turn.phase)) return null;
    const daily=typeof id==='string';
    let board=daily?dailyTable(id):tables[id];
    for(let round=2;round<=turn.round;round++) {
      board=bonusBoard(board.coins,daily?board.art:id,round);
    }
    const s=game(board);
    for(const key of ['score','reserve','hits','flips','saves','jackpots','round','charge','trips','streak','shots']) {
      if(!count(turn[key])) return null;
      s[key]=turn[key];
    }
    for(const key of ['lift','portal','powered']) {
      if(typeof turn[key]!=='boolean') return null;
      s[key]=turn[key];
    }
    if(!s.shots || s.reserve+s.shots!==board.coins || s.jackpots>=board.prize ||
        s.hits>board.goal || !Array.isArray(turn.lit) || turn.lit.length!==s.hits ||
        new Set(turn.lit).size!==s.hits || !turn.lit.every(i=>count(i,board.seals.length-1)) ||
        !finite(turn.t) || turn.t<0 || !finite(turn.shield) || !finite(turn.last)) return null;
    s.t=turn.t; s.last=turn.last; s.shield=turn.shield; s.lit=turn.lit; s.phase=turn.phase;
    if(!Array.isArray(balls) || balls.length>3 || (s.phase==='play')!==!!balls.length ||
        (!balls.length && !s.reserve) || !Array.isArray(flippers) || flippers.length!==2) return null;
    for(const [x,y,vx,vy,still,lock] of balls) {
      if(![x,y,vx,vy].every(n=>finite(n,1100)) || !finite(still) || !finite(lock)) return null;
      s.balls.push({x,y,vx,vy,still,lock,trail:[]});
    }
    for(const [i,[angle,omega,hold,recovery,power,down]] of flippers.entries()) {
      if(!finite(angle,1) || !finite(omega,20) || !finite(hold) || !finite(recovery,1) ||
          !finite(power,1) || typeof down!=='boolean') return null;
      Object.assign(s.flippers[i],{angle,omega,hold,recovery,power,down});
    }
    return {s,aim};
  } catch { return null; }
}
