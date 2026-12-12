// Moon Mint. The playfield is 360 × 500 in both orientations. All speeds are
// in table units per second. A substep travels less than half a coin radius.
export const DT = 1/180;
export const R = 9;
const bumper = (x,y,r=20,travel=0)=>({x,y,r,travel});
const table = (name,art,goal,seals,pegs,extras={})=>({
  name,art,goal,seals,pegs,gravity:690,gate:2,coins:3,prize:1,...extras,
});
const pair = (x,y,r=20,t=0)=>[bumper(x,y,r,t),bumper(360-x,y,r,-t)];
const crown = [...pair(90,148),bumper(180,222)];
const kite = [bumper(180,100),...pair(86,181),bumper(180,285)];
const arch = [...pair(82,196),...pair(128,101)];
const fan = [...pair(81,116,19),...pair(104,257,18),bumper(180,173,21)];
const wings = [...pair(76,138,18,29),...pair(126,248,20,-34)];
const banks = pair(88,278,12);
const high = pair(114,90,12);
export const tables = [
  table('First bell',0,2,crown,banks,{gate:1}),
  table('Twin moons',1,3,arch,[bumper(180,251,15)],{gate:1}),
  table('High water',2,3,kite,[],{gravity:520}),
  table('Afterglow',3,4,fan,[],{gate:1}),
  table('Bell tower',4,3,crown,banks,{order:true,coins:4}),
  table('Moon ferry',5,3,wings,[bumper(180,88,13)],{gravity:590}),
  table('North star',1,4,[kite[0],kite[1],kite[3],kite[2]],[],{order:true,coins:4,gate:1,prize:2}),
  table('Spring tide',0,4,[...pair(120,151,19,27),...pair(98,252,20,33)],high,{gravity:760,prize:2}),
  table('Two harbours',3,4,arch,[bumper(180,251,15,62)],{order:true,coins:4,prize:2}),
  table('Slipstream',2,5,[...pair(87,113,18,33),bumper(180,184,21,61),...pair(112,265,18,-28)],[],{gravity:555,prize:2}),
  table('Night passage',5,4,wings,high,{order:true,coins:4,gate:1,prize:2}),
  table('Midnight sun',4,5,[fan[0],fan[2],bumper(180,173,21,49),fan[1],fan[3]],[],{order:true,coins:5,gravity:720,prize:3}),
];
export function dailyTable(date) {
  let seed = 1;
  for (const c of date) seed = Math.imul(31,seed)+c.charCodeAt(0)>>>0;
  const base = tables[seed%tables.length];
  return {...base,name:'Golden hour',gravity:545+(seed>>>7)%204,art:(seed>>>4)%6,
    seals:base.seals.map(p=>({...p,x:seed%5<2?360-p.x:p.x}))};
}

export const guides = [
  [16,75,67,18],[293,18,344,75],
  [16,348,97,414],[344,348,263,414],
];
export const gates = [{x:39,y:229},{x:321,y:229}];
export const bank = [{x:72,y:340,r:14},{x:288,y:340,r:14}];
const paddle = side=>({side,x:side===1?97:263,y:414,angle:.48,omega:0,hold:0,recovery:0,power:1});
export const tip = f=>({x:f.x+f.side*68*Math.cos(f.angle),y:f.y+68*Math.sin(f.angle)});

export function game(board) {
  return {board,t:0,score:0,reserve:board.coins,balls:[],hits:0,flips:0,lit:[],saves:0,
    phase:'ready',flippers:[paddle(1),paddle(-1)],portal:false,jackpots:0,events:[],round:1,
    charge:0,powered:false,trips:0,streak:0,last:-5,shield:0,shots:0,lift:false};
}
export function bonusBoard(coins,base,round) {
  const next=tables[(base+(round-1)*5)%tables.length];
  return {...next,coins,gravity:Math.min(900,next.gravity+round*28)};
}
// After banking a win, keep the live coins for a harder field. No refills.
// Seals carry a score multiplier but the table's campaign medal is already safe.
export function playOn(s,base) {
  if (s.phase!=='end' || s.jackpots<s.board.prize) return false;
  s.round++;
  s.board=bonusBoard(s.board.coins,base,s.round);
  Object.assign(s,{phase:'play',hits:0,lit:[],portal:false,charge:0,jackpots:0,
    powered:false,events:[],shield:2,streak:0,last:-5});
  s.balls.forEach((b,i)=>{
    Object.assign(b,coin(110+i*70,42,(i-1)*70,65));
  });
  return true;
}
const coin = (x,y,vx,vy)=>({x,y,vx,vy,lock:0,trail:[],still:0});
export function launch(s,aim=0) {
  if (s.phase!=='ready' || !Number.isFinite(aim)) return;
  s.phase = 'play';
  s.reserve--;
  s.shots++;
  s.lift = true;
  s.shield = 3.5;
  s.powered = false;
  s.streak = 0;
  s.balls.push(coin(180+Math.max(-1,Math.min(1,aim))*103,47,aim*56,95));
}
function emit(s,type,x,y,text='') {
  s.events.push({type,x,y,text,time:s.t});
}

// A single upward current per drop. It affects the whole field, including
// multiball, but never charges the sun or counts as a flipper return.
export function lift(s) {
  if (s.phase!=='play' || !s.lift || !s.balls.length) return false;
  s.lift=false;
  for (const b of s.balls) {
    b.vx=Math.max(-360,Math.min(360,b.vx*.72+(180-b.x)*1.42));
    b.vy=Math.max(-715,Math.min(-430,b.vy-325));
    b.still=0;
    emit(s,'lift',b.x,b.y,'LIFT');
  }
  return true;
}
export function bumpers(s) {
  const {board,t} = s;
  function place(p,i,seal) {
    const travel = p.travel*Math.sin(1.37*t);
    return {...p,x:p.x+travel,vx:p.travel*1.37*Math.cos(1.37*t),i,seal};
  }
  const seals = s.hits>=board.goal ? [bumper(180,178,32,72)] : board.seals;
  return [...seals.map((p,i)=>place(p,i,true)),...board.pegs.map((p,i)=>place(p,i,false)),...bank];
}

function pay(s,p) {
  const complete = s.hits>=s.board.goal;
  s.streak = s.t-s.last < 1.5 ? Math.min(5,s.streak+1) : 1;
  s.last = s.t;
  const stamp = p.seal && !complete && !s.lit.includes(p.i) && (!s.board.order || p.i===s.hits);
  let points = 25*s.streak;
  let type = 'bump';
  if (p.seal && complete && s.powered) {
    s.powered = false;
    s.jackpots++;
    type = 'gold';
    points = 1200;
  } else if (stamp) {
    s.lit.push(p.i);
    s.hits++;
    points = 300;
    type = s.hits===s.board.goal?'clear':'seal';
  }
  if (stamp || type==='gold') s.charge++;
  if (s.charge>=s.board.gate || (stamp && s.hits===s.board.goal)) s.portal = true;
  points *= (s.balls.length>1?2:1)*s.round;
  s.score += points;
  emit(s,type,p.x,p.y,'+'+points);
}

// Reflect the relative velocity against a moving surface normal, then
// resolve penetration. A raised bat can cradle a coin against the guide.
function contact(b,x,y,r,elastic,vx=0,vy=0,min=0) {
  const dx = b.x-x, dy = b.y-y;
  const d2 = dx*dx+dy*dy;
  if (d2 >= (R+r)**2) return false;
  const d = Math.sqrt(d2), nx = d?dx/d:0, ny = d?dy/d:-1;
  b.x += nx*(R+r-d);
  b.y += ny*(R+r-d);
  const into = (b.vx-vx)*nx+(b.vy-vy)*ny;
  if (into>=0) return false;
  const impulse = Math.max(min-into,-(1+elastic)*into);
  b.vx += impulse*nx;
  b.vy += impulse*ny;
  return true;
}
function rail(b,x,y,x2,y2,f) {
  const dx = x2-x, dy = y2-y;
  const u = Math.max(0,Math.min(1,((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy)));
  const v = f ? f.side*f.omega : 0;
  const hit = contact(b,x+u*dx,y+u*dy,f?9:5,f ? .42 : .68,-v*u*dy,v*u*dx);
  if (hit && f && f.omega<0 && b.y<y+u*dy) {
    // A short spring stroke still sends a heel catch back up the table.
    b.vy = Math.min(b.vy,-(440+u*210)*f.power);
    b.vx += f.side*(.6-u)*155;
    return true;
  }
  return false;
}
function passage(s,b,p) {
  const side = p.x<180?1:-1;
  b.x = 360-p.x; b.y = p.y;
  b.vx = -side*235; b.vy = -395; b.lock = .75;
  b.trail.length = 0;
  const extra = coin(p.x,p.y,side*222,-302);
  extra.lock = .75;
  if (s.balls.length<3) s.balls.push(extra);
  s.trips++;
  s.charge = 0;
  s.portal = false;
  s.score += 500;
  emit(s,'passage',180,228,'MULTIBALL');
}

export function tick(s,input=[false,false]) {
  if (s.phase!=='play') return;
  s.t += DT;
  s.shield -= DT;
  s.events = s.events.filter(e=>s.t-e.time<.8);
  s.flippers.forEach((f,i)=>{
    f.recovery = Math.max(0,f.recovery-DT);
    if (input[i] && !f.down) {
      // Each spring winds independently. Early flips still defend the
      // drain, but only a full stroke can light the jackpot.
      f.power = 1-f.recovery*1.45;
      f.recovery = .42;
      f.hold = .09;
      s.flips++;
      emit(s,'flip',f.x,f.y);
    }
    f.down = input[i];
    f.hold -= DT;
    const change = (input[i] || f.hold>0) ? -.53-f.angle : .48-f.angle;
    f.omega = Math.max(-15*f.power,Math.min(10,change/DT));
    f.angle += f.omega*DT;
  });
  const targets = bumpers(s);
  for (const b of [...s.balls]) {
    b.trail.push({x:b.x,y:b.y});
    if (b.trail.length>20) b.trail.shift();
    b.lock -= DT;
    b.vy += s.board.gravity*DT;
    b.x += b.vx*DT; b.y += b.vy*DT;
    if (b.y<18+R) { b.y=18+R; b.vy=Math.abs(b.vy)*.8; }
    if (b.x<16+R || b.x>344-R) {
      b.x = Math.max(16+R,Math.min(344-R,b.x));
      b.vx = (b.x<180?1:-1)*Math.abs(b.vx)*.86;
    }
    for (const wall of guides) rail(b,...wall);
    for (const f of s.flippers) {
      const end = tip(f);
      if (rail(b,f.x,f.y,end.x,end.y,f)) {
        if (s.hits>=s.board.goal && f.power===1) s.powered = true;
        emit(s,'return',b.x,b.y);
      }
    }
    if (s.portal && b.lock<=0) {
      const p = gates.find(p=>Math.hypot(p.x-b.x,p.y-b.y)<23);
      if (p) passage(s,b,p);
    }
    for (const p of targets) {
      if (contact(b,p.x,p.y,p.r,.87,p.vx||0,0,p.seal?278:235)) {
        // A hit may have changed the entire pattern mid-step.
        if (!p.seal || targets[0].r===32 || s.hits<s.board.goal) pay(s,p);
      }
    }
    // Break perfectly vertical returns from a centred serve.
    if (Math.abs(b.vx)<2 && b.y<64) b.vx = 13;
    const speed = Math.hypot(b.vx,b.vy);
    if (speed>825) { b.vx *= 825/speed; b.vy *= 825/speed; }
    b.still = speed<18?b.still+DT:0;
    if (b.still>1.5) { b.vy = -295; b.vx = b.x<180?140:-140; }
    if (b.y>490 && s.shield>0 && s.balls.length===1) {
      b.y = 464; b.vy = -755; b.vx = 92;
      s.shield = 0; s.saves++;
      emit(s,'save',180,429,'SAVED');
    }
  }
  s.balls = s.balls.filter(b=>b.y<510);
  if (s.jackpots>=s.board.prize) { s.phase = 'end'; return; }
  if (!s.balls.length) {
    s.lift=false;
    s.phase = s.reserve?'ready':'end';
    s.flippers = [paddle(1),paddle(-1)];
    s.events = [];
  }
}
