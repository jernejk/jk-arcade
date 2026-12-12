'use strict';
const Forge = (() => {
  const worlds = ['dusk','lagoon','aurora','ember'];
  const heroes = ['moth','fox','ray','frog'];
  const rules = ['gather','toggle','chorus'];
  const gates = ['','+','-','>','!'];
  const keys = 'v title world hero rule limit nodes links bells lit rests notes sigil'.split(' ');
  const utf8 = new TextEncoder();
  const bytes = text => utf8.encode(text).length;
  const need = (ok, why) => { if (!ok) throw new Error(why); };
  const bit = id => 1 << (id-1);
  const has = (bits, id) => !!(bits & bit(id));
  const count = bits => bits.toString(2).split('1').length - 1;
  const other = (edge,id) => edge.a===id ? edge.b : edge.a;

  function distance(p,a,b) {
    const dx=b.x-a.x, dy=b.y-a.y;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));
    return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);
  }

  function compile(raw) {
    need(raw && typeof raw==='object' && !Array.isArray(raw), 'Expected a single JSON object.');
    for (const key of keys) need(Object.hasOwn(raw,key),'Missing the “'+key+'” field.');
    need(Object.keys(raw).length===keys.length, 'Remove extra fields. Only the 13 v1 fields are allowed.');
    const game=Object.fromEntries(keys.map(k=>[k,raw[k]]));
    const {v,title,world,hero,rule,limit,nodes,links,bells,lit,rests,notes,sigil}=game;
    need(v===1,'Use recipe version 1.');
    need(typeof title==='string' && title===title.trim() && bytes(title)<=32 &&
      /^[\p{L}\p{M}\p{N} .,!?'’:&()\-+]+$/u.test(title) && /[\p{L}\p{N}]/u.test(title),
      'Use a short title, up to 32 UTF-8 bytes, with letters, numbers and simple punctuation.');
    need(worlds.includes(world),'Choose dusk, lagoon, aurora or ember.');
    need(heroes.includes(hero),'Choose moth, fox, ray or frog.');
    need(rules.includes(rule),'Choose gather, toggle or chorus.');
    need(Number.isInteger(limit) && limit>=2 && limit<=24,'Set a hop limit from 2 to 24.');
    need(Array.isArray(nodes) && nodes.length>=4 && nodes.length<=9,'Use 4 to 9 islands.');
    const n=nodes.length;
    const points=[null], edges=[], paths=Array.from({length:n+1},()=>[]);
    for (const node of nodes) {
      const id=points.length;
      need(typeof node==='string' && /^[0-8][0-6]$/.test(node),'Island '+id+' needs xy digits from 00 to 86.');
      const p={id,x:+node[0],y:+node[1]};
      for (const q of points.slice(1)) need(Math.hypot(p.x-q.x,p.y-q.y)>=2,
        'Move islands '+p.id+' and '+q.id+' at least 2 units apart.');
      points.push(p);
    }
    need(Array.isArray(links) && links.length>=n-1 && links.length<=14,'Use '+(n-1)+' to 14 links.');
    let burns=0;
    for (const link of links) {
      need(typeof link==='string' && /^[1-9][1-9][+!>\-]?$/.test(link),'A link needs two island numbers and at most one of + − > !.');
      const a=+link[0], b=+link[1], gate=link[2]||'';
      need(a!==b && a<=n && b<=n,'Check the island numbers in link '+link+'.');
      need(!paths[a].some(e=>other(e,a)===b),'Remove the duplicate link '+link+'.');
      for (const p of points.slice(1)) if (p.id!==a && p.id!==b)
        need(distance(p,points[a],points[b])>=.9,'Link '+link+' passes too close to island '+p.id+'.');
      const edge={a,b,gate,burn:gate==='!' ? 1<<burns++ : 0};
      edges.push(edge);
      paths[a].push(edge);
      paths[b].push(edge);
    }
    need(burns<=4,'Use at most four single-use links.');
    const connected=new Set([1]);
    for (const id of connected) for (const edge of paths[id]) connected.add(other(edge,id));
    need(connected.size===n,'Connect every island to the map.');
    function mask(digits,label) {
      need(typeof digits==='string' && /^[1-9]*$/.test(digits) && digits.length<=n,
        'Use island digits for '+label+'.');
      let bits=0, last=0;
      for (const d of digits) {
        need(+d<=n && +d>last,'Use increasing island numbers without repeats for '+label+'.');
        bits|=bit(+d);
        last=+d;
      }
      return bits;
    }
    const target=mask(bells,'bells'), startLit=mask(lit,'lit'), hold=mask(rests,'rests');
    need(target && !(target & (bit(1)|bit(n))), 'Put at least one bell between the start and arch. Leave both endpoints clear.');
    need(!(startLit & ~target) && startLit!==target,'Only prelight existing bells. Leave at least one dark.');
    need(typeof notes==='string' && notes.length===n && /^[1-8]+$/.test(notes),'Give every island one note from 1 to 8.');
    need(Array.isArray(sigil) && sigil.length===7 && sigil.every(s=>typeof s==='string' && /^[.#]{9}$/.test(s)),
      'Draw seven rows of nine dots or # marks.');
    const ink=sigil.join('').split('#').length-1;
    need(ink>=4 && ink<=56,'Light 4 to 56 pixels in the final picture.');
    const effect=paths.map((es,id)=>{
      if (!id) return 0;
      const neighbours=rule==='chorus' ? es.reduce((m,e)=>m|bit(other(e,id)),0) : 0;
      return target & (bit(id)|neighbours);
    });
    return {game,n,points,edges,paths,target,hold,effect,start:{at:1,lit:startLit,moon:false,burnt:0,hops:0}};
  }

  const won = (map,s) => s.at===map.n && s.lit===map.target;
  function open(edge,s) {
    return !(edge.burn & s.burnt) && !(edge.gate==='>' && s.at===edge.b) &&
      !(edge.gate==='+' && s.moon) && !(edge.gate==='-' && !s.moon);
  }
  function options(map,s) {
    if (won(map,s) || s.hops>=map.game.limit) return [];
    return map.paths[s.at].filter(e=>open(e,s)).map(e=>other(e,s.at));
  }
  function move(map,s,to) {
    if (!options(map,s).includes(to)) return null;
    const edge=map.paths[s.at].find(e=>other(e,s.at)===to);
    return {at:to,lit:map.game.rule==='gather' ? s.lit|map.effect[to] : s.lit^map.effect[to],
      moon:has(map.hold,to) ? s.moon : !s.moon, burnt:s.burnt|edge.burn,hops:s.hops+1};
  }
  // At most 9 positions × 128 bell masks × 2 phases × 16 burnt-link masks.
  // A later visit to the same state can never buy more moves.
  function solve(map,start=map.start) {
    const key=s=>s.at | s.lit<<4 | +s.moon<<13 | s.burnt<<14;
    const seen=new Set([key(start)]), queue=[{state:start,route:''}];
    for (let i=0;i<queue.length;i++) {
      const {state,route}=queue[i];
      if (won(map,state)) return {route,examined:i+1};
      for (const id of options(map,state)) {
        const next=move(map,state,id), code=key(next);
        if (!seen.has(code)) {
          seen.add(code);
          queue.push({state:next,route:route+id});
        }
      }
    }
    return null;
  }
  function verify(raw) {
    const map=compile(raw), proof=solve(map);
    need(proof,'No win in '+map.game.limit+' hops. Check the gates, bell rule or budget.');
    let s=map.start;
    for (const d of proof.route) s=move(map,s,+d);
    need(won(map,s),'The witness failed its replay.');
    return {...map,proof};
  }

  // Compact binary cartridge. CRC-32 catches transfer errors. It is not a signature.
  function crc(data) {
    let c=-1;
    for (const b of data) {
      c^=b;
      for (let i=0;i<8;i++) c=(c>>>1)^((c&1)?0xedb88320:0);
    }
    return (~c)>>>0;
  }
  const hex = n => n.toString(16).padStart(8,'0').toUpperCase();
  function pack(map) {
    const {game:g,n,edges}=map, name=utf8.encode(g.title);
    const data=[worlds.indexOf(g.world)*16 + heroes.indexOf(g.hero)*4 + rules.indexOf(g.rule),
      g.limit,n*16+edges.length,name.length,...name];
    for (let i=1;i<=n;i++) {
      const p=map.points[i];
      data.push(p.x*16+p.y, +g.notes[i-1]+16*has(map.target,i)+32*has(map.start.lit,i)+64*has(map.hold,i));
    }
    for (const {a,b,gate} of edges) data.push(a*16+b,gates.indexOf(gate));
    const pixels=g.sigil.join('').replaceAll('.','0').replaceAll('#','1')+'0';
    for (let i=0;i<64;i+=8) data.push(parseInt(pixels.slice(i,i+8),2));
    const sum=crc(data);
    data.push(sum>>>24,(sum>>>16)&255,(sum>>>8)&255,sum&255);
    const code='F1-'+btoa(String.fromCharCode(...data)).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'');
    return {code,id:hex(sum)};
  }
  function unpack(code) {
    const bad='Damaged game code. Copy it again or open the original recipe.';
    need(typeof code==='string' && /^F1-[a-zA-Z0-9_-]{40,136}$/.test(code), bad);
    let data;
    try { data=Uint8Array.from(atob(code.slice(3).replaceAll('_','/').replaceAll('-','+')),s=>s.charCodeAt(0)); }
    catch { throw new Error(bad); }
    need(new DataView(data.buffer).getUint32(data.length-4)===crc(data.subarray(0,-4)),bad);
    const [style,limit,shape,len]=data, n=shape>>4, e=shape&15;
    need(data.length===4+len+2*n+2*e+8+4,bad);
    const title=new TextDecoder('utf-8',{fatal:true}).decode(data.subarray(4,4+len));
    let j=4+len, bells='',lit='',rests='',notes='',pixels='';
    const nodes=[],links=[];
    for (let i=1;i<=n;i++) {
      const xy=data[j++], flags=data[j++];
      nodes.push(String(xy>>4)+(xy&15));
      notes+=flags&15;
      if (flags&16) bells+=i;
      if (flags&32) lit+=i;
      if (flags&64) rests+=i;
    }
    for (let i=0;i<e;i++) {
      const ab=data[j++];
      links.push(String(ab>>4)+(ab&15)+gates[data[j++]]);
    }
    for (let i=0;i<8;i++) pixels+=data[j++].toString(2).padStart(8,'0');
    const sigil=pixels.slice(0,63).replaceAll('0','.').replaceAll('1','#').match(/.{9}/g);
    const map=verify({v:1,title,world:worlds[style>>4],hero:heroes[(style>>2)&3],rule:rules[style&3],
      limit,nodes,links,bells,lit,rests,notes,sigil});
    need(pack(map).code===code,bad);
    return map;
  }
  return {worlds,heroes,rules,verify,solve,move,open,options,other,won,pack,unpack,has,count};
})();
globalThis.Forge=Forge;
