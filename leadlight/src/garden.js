import {DIRS,key} from './hex.js';
import {makeRng} from './rng.js';

// Pigments mix as a set: duplicate panes deepen the same colour. A shutter
// (bit 8) blocks everything behind it. Each bit in "left" is one pane.
export const hues = ['clear','ruby','blue','violet','yellow','orange','green','smoke','shutter'];
export const dyes = ['#fffbd8','#ff455e','#408bff','#b676ff','#ffd247','#ff8b3a','#36df90','#a79789','#393145'];
export const recipe = hue=>[1,2,4].filter(i=>hue&i).map(i=>hues[i]).join(' + ');

export function cells(radius) {
  const result=[];
  for(let q=-radius;q<=radius;q++) for(let r=-radius;r<=radius;r++) {
    if (Math.abs(q+r)<=radius) result.push([q,r]);
  }
  return result;
}
function ray(radius,q,r,d) {
  const [x,y]=DIRS[d], line=[];
  while (Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=radius) {
    line.push([q,r]);
    q+=x;
    r+=y;
  }
  return line;
}
// A line is identified by any cell on it, a travel direction and a goal hue.
export function windowOf({name,mode='keep',radius=2,glass,lights}) {
  const positions=new Map(glass.map(([q,r],i)=>[key(q,r),i]));
  const panes=glass.map(([q,r,d,hue],i)=>{
    const path=ray(radius,q,r,d).slice(1);
    const blockers=path.reduce((mask,c)=>{
      const other=positions.get(key(...c));
      return mask | (other===undefined?0:1<<other);
    },0);
    return {q,r,d,hue,i,blockers};
  });
  const rays=lights.map(([q,r,d,goal])=>{
    const first=ray(radius,q,r,(d+3)%6).at(-1);
    const line=ray(radius,...first,d);
    const filters=line.map(c=>positions.get(key(...c))).filter(i=>i!==undefined);
    const [x,y]=DIRS[d], last=line.at(-1);
    return {line,filters,d,goal,start:[first[0]-x,first[1]-y],end:[last[0]+x,last[1]+y]};
  });
  return {name,mode,radius,panes,rays,all:(1<<rays.length)-1};
}
export function colour(w,beam,left) {
  let hue=0;
  for(const i of beam.filters) if (left & 1<<i) hue|=w.panes[i].hue;
  return hue;
}
function illuminate(w,left,lit=0) {
  if (w.mode==='duet') {
    // A chord needs both pigments at once. Once struck, it stays in bloom
    // while the player borrows panes for the other pair.
    for (let i=0;i<w.rays.length;i+=2) {
      const a=w.rays[i],b=w.rays[i+1];
      if (colour(w,a,left)===a.goal && colour(w,b,left)===b.goal) lit|=3<<i;
    }
    return {left,lit};
  }
  if (w.mode==='together') lit=0;
  for(let i=0;i<w.rays.length;i++) {
    const beam=w.rays[i];
    if (colour(w,beam,left)===beam.goal) lit|=1<<i;
    if (w.mode==='order' && !(lit & 1<<i)) break;
  }
  return {left,lit};
}
export const start=w=>illuminate(w,(1<<w.panes.length)-1);
export function slide(w,state,index) {
  if (!Number.isInteger(index) || !w.panes[index] || !(state.left & 1<<index)
      || state.left & w.panes[index].blockers || state.lit===w.all) return null;
  return illuminate(w,state.left ^ (1<<index),state.lit);
}
export function lost(w,state) {
  return w.rays.some((beam,i)=>!(state.lit & 1<<i) && (colour(w,beam,state.left)&beam.goal)!==beam.goal);
}

// Find a shortest remaining route. Two removals can leave the same glass
// but different flowers lit, so both bit sets belong in the visited key.
export function solution(w,state=start(w)) {
  const queue=[{...state,path:[]}],seen=new Set();
  for(let head=0;head<queue.length;head++) {
    const current=queue[head];
    if(current.lit===w.all) return current.path;
    for(let i=0;i<w.panes.length;i++) {
      const next=slide(w,current,i);
      if (!next) continue;
      const id=next.left*16+next.lit;
      if(seen.has(id) || lost(w,next)) continue;
      seen.add(id);
      queue.push({...next,path:[...current.path,i]});
    }
  }
  return null;
}

const defaults = {radius:2,panes:12,count:3,depth:5,mode:'keep',mixed:true};
// Draw a set of distinct border lights. Prefer intersecting paths, clear
// spaces around each flower and legal alternatives to the shortest route.
export function compose(seed,options={}) {
  const {radius,panes,count,depth,mode,mixed}={...defaults,...options};
  const rng=makeRng('light/'+seed);
  for (let attempt=0;attempt<160;attempt++) {
    const lines=rng.shuffle([0,1,5].flatMap(d=>[-1,0,1].map(j=>[d===5?j:0,d===5?0:j,d])));
    const ends=new Set(),lights=[];
    for(const [q,r,dir] of lines) {
      const d=rng.int(2)?dir:(dir+3)%6;
      const [a,b]=[d,(d+3)%6].map(k=>{
        const [u,v]=ray(radius,q,r,k).at(-1);
        return key(u+DIRS[k][0],v+DIRS[k][1]);
      });
      if(ends.has(a)||ends.has(b)) continue;
      ends.add(a);ends.add(b);
      lights.push([q,r,d,0]);
      if(lights.length===count) break;
    }
    if (lights.length<count) continue;
    const populated=new Set(),glass=[];
    for(const [q,r] of rng.shuffle(cells(radius)).slice(0,panes)) {
      const dirs=[0,1,2,3,4,5].filter(d=>!ray(radius,q,r,d).some(c=>populated.has(key(...c))));
      if(!dirs.length) continue;
      // Build from the last slide backwards, favouring arrows through the window.
      const long=dirs.filter(d=>ray(radius,q,r,d).length>2);
      const d=rng.pick(long.length && rng.int(4)?long:dirs);
      glass.push([q,r,d,rng.pick([1,1,2,2,4,4,8])]);
      populated.add(key(q,r));
    }
    const w=windowOf({mode,radius,glass,lights});
    let ok=true;
    for(const [i,beam] of w.rays.entries()) {
      const present=colour(w,beam,(1<<glass.length)-1);
      const allowed=(mixed?[1,2,4,3,5,6]:[1,2,4]).filter(c=>(present&c)===c && c!==present);
      if (!allowed.length) {ok=false; break;}
      beam.goal=lights[i][3]=rng.pick(allowed);
    }
    if (!ok || mixed && !w.rays.some(b=>[3,5,6].includes(b.goal))) continue;
    const route=solution(w);
    if (route && route.length>=depth) return {mode,radius,glass,lights};
  }
  return null;
}

export function dailyGarden(date) {
  const mode=['keep','order','together'][makeRng(date).int(3)];
  for (let batch=0;batch<8;batch++) {
    const spec=compose(date+'-'+batch,{mode});
    if (spec) return {...spec,name:'Daily garden'};
  }
  return {...compose(0),name:'Daily garden'};
}
