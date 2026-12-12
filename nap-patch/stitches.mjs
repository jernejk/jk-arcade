// Work entirely from the cloth and pencil marks. The daily and custom
// puzzles need neither an answer key nor a call to the built-in hint solver.
export function inspect(n,patches,placed,marked) {
  const cells=Array.from({length:n*n},(_,i)=>i);
  const axes=[i=>Math.floor(i/n),i=>i%n,i=>patches[i]];
  const [row,col]=axes;
  const near=(a,b)=>Math.abs(row(a)-row(b))<=1 && Math.abs(col(a)-col(b))<=1;
  const clash=(a,b)=>near(a,b) || axes.some(axis=>axis(a)===axis(b));
  const groupName=(k,id)=>['row '+(id+1),'column '+(id+1),'its patch'][k];
  const single=new Map(),tips=[];
  const conflict=(cells,title)=>({single:new Map(),tips:[{warn:cells,title}]});
  for (const i of placed) {
    const j=placed.find(j=>i!==j && clash(i,j));
    if (j!==undefined) return conflict([i,j],'Two critters clash · check the rings');
  }
  const open=cells.filter(i=>!marked.has(i) && !placed.some(j=>clash(i,j)));
  const groups=[];
  for (const [k,axis] of axes.entries()) {
    const units=[];
    groups.push(units);
    for (let id=0;id<n;id++) {
      if (placed.some(i=>axis(i)===id)) continue;
      const spots=open.filter(i=>axis(i)===id);
      if (!spots.length) {
        const name=k===2?'one patch':groupName(k,id);
        return conflict(cells.filter(i=>axis(i)===id),'No room in '+name+' · check marks');
      }
      if (spots.length===1) single.set(spots[0],groupName(k,id));
      units.push({id,spots});
    }
  }
  if (single.size) return {single,tips};
  const seen=new Set();
  function tip(source,cross,title) {
    const key=cross.join(',');
    if (!cross.length || seen.has(key)) return;
    seen.add(key);
    tips.push({source,cross,title});
  }
  // If k rows can only use k columns, nothing outside the rows can take
  // those columns. The same argument works both ways, including patches.
  const nouns=['row','column','patch'];
  const plural=['rows','columns','patches'];
  for (const count of [1,2,3]) {
    for (const [k,units] of groups.entries()) {
      if (units.length<=count) continue;
      function visit(start,picked) {
        if (picked.length<count) {
          for (let i=start;i<units.length;i++) visit(i+1,[...picked,units[i]]);
          return;
        }
        const source=picked.flatMap(u=>u.spots);
        for (const [other,axis] of axes.entries()) {
          if (other===k) continue;
          const locked=new Set(source.map(axis));
          if (locked.size!==count) continue;
          const cross=open.filter(i=>locked.has(axis(i)) && !source.includes(i));
          const title=count===1?
            (k===2?'Patch':nouns[k]+' '+(picked[0].id+1))+' needs '+
              (other===2?'this patch':nouns[other]+' '+([...locked][0]+1)):
            count+' '+plural[k]+' need '+count+' '+plural[other];
          tip(source,cross,title[0].toUpperCase()+title.slice(1));
        }
      }
      visit(0,[]);
    }
  }
  for (const [k,units] of groups.entries()) {
    for (const {id,spots} of units) {
      const outside=open.filter(i=>!spots.includes(i));
      const name=k===2?'this patch':groupName(k,id);
      tip(spots,outside.filter(i=>spots.every(j=>near(i,j))),'× touches every spot in '+name);
      tip(spots,outside.filter(i=>spots.every(j=>clash(i,j))),'× leaves no room in '+name);
    }
  }
  return {single,tips};
}
