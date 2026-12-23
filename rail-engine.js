// Starlight Line rules. No clock, DOM, storage or random global state.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Rail = factory();
})(globalThis, () => {
  'use strict';
  const key = 'jk-arcade:night-train:1';
  const seasons = ['Summer lights', 'Amber fall', 'First snow', 'Cherry bloom'];
  const seasonOf = d => Math.floor(((d.getMonth() + 1) % 12) / 3);
  const dayKey = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const dateOK = s => typeof s === 'string' && /^(19|20|21)\d\d-\d\d-\d\d$/.test(s)
    && Number.isFinite(Date.parse(s + 'T12:00:00Z')) && new Date(s + 'T12:00:00Z').toISOString().slice(0,10) === s;
  const stops = [
    { name:'Tideline', id:'tideline', key:'tideline.v1', goal:'Finish twelve casts', url:'tideline/#daily', book:'history',
      record(entry) {
        const n = entry?.best;
        return Number.isSafeInteger(n) && n >= 0 && 'Docked · ' + n.toLocaleString() + ' pts';
      } },
    { name:'Jewel Swap', id:'jewel-swap', key:'jewel-swap.v2', goal:'Make today’s brooch', url:'jewel-swap/#today', book:'days',
      record(entry) {
        if (!Number.isSafeInteger(entry?.m) || entry.m < 1) return false;
        return [1,2,3].includes(entry.s) ? 'Made · ' + '★'.repeat(entry.s) : 'Made';
      },
      // Version 1 keeps its own save. A picture sorted there still counts.
      first:{ key:'jewel-swap:v3', book:'daily',
        record(entry) {
          if (!Number.isSafeInteger(entry?.moves) || entry.moves < 1) return false;
          return [1,2,3].includes(entry.stars) ? 'Sorted · ' + '★'.repeat(entry.stars) : 'Sorted';
        } } },
    { name:'Sky Mail', id:'piece-by-pixel', key:'piece-by-pixel:mail:1', goal:'Deliver the postcard', url:'piece-by-pixel/#mail@', book:'done',
      record: n => [1,2].includes(n) && (n === 2 ? 'Delivered · ★' : 'Delivered') },
    { name:'Key Pals', id:'squash-merge', key:'squash-merge:key-pals:v1', goal:'Pair every desk bot', url:'squash-merge/?pals#daily', book:'games',
      record(entry) {
        const n = entry?.best;
        return Number.isSafeInteger(n) && n > 0 && 'Cleared · ' + n.toLocaleString() + ' pts';
      } },
  ];
  // Every save a stamp can come from: the four stops, then the first editions of games that were remade.
  const sources = [...stops.map((s,i)=>({...s,stop:i})), ...stops.flatMap((s,i)=>s.first ? [{...s.first,stop:i}] : [])];
  // journals holds one parsed save for each source, in the same order.
  const stamp = (journals,i,day) => sources.reduce((got,s,n)=>got || s.stop===i && s.record(journals[n]?.[s.book]?.[day]), false);
  // Each guest's two middle errands can be played in either order.
  const islands = [
    { name:'Moonlit Pier', guest:'Pip', species:'puffin', role:'lighthouse keeper', tint:'#72efd1',
      gifts:['A spare wick','Sea glass','A fog bell','A tiny lens','A brass clapper','A bottle of dawn'],
      letters:[
        'The lamp caught on the first try. Three little boats blinked back.',
        'These green shards will make a fine window for a bird my size.',
        'I hung it at the end of the pier. Now we just need a tongue for it.',
        'Look through the green glass. See that little island walking away? It’s a turtle!',
        'One peal and every seal in the harbour sang the same note.',
        'I poured in the dawn. Now the very last boat can follow a sunrise home.',
      ] },
    { name:'Firefly Hill', guest:'Fern', species:'fox', role:'orchard keeper', tint:'#c9f694',
      gifts:['A pear seed','A silk ladder','A box of rain','A paper crown','A jar of bees','Seven picnic rugs'],
      letters:[
        'The seed sneezed, sent out two leaves and went right back to sleep.',
        'I tied all the rungs together. Even a beetle can climb to the canopy.',
        'One drop per branch. The pears are growing with lights inside!',
        'We crowned the smallest beetle. She declared a holiday for everybody.',
        'They wrote the way to the best fruit in a little dance.',
        'We ate by pear light. Every year the hill will throw a feast on this night.',
      ] },
    { name:'Pearl Bay', guest:'Cove', species:'otter', role:'diving instructor', tint:'#7cedff',
      gifts:['A red float','A silver spoon','A diving mask','A tuning fork','A silk net','An empty shell'],
      letters:[
        'My first pupil is a rock. It floats now. I’m so proud.',
        'Tap a shell with this and it hums. I’ve found six notes so far.',
        'There’s a whole orchestra down here in the eelgrass.',
        'The smallest clam was a little flat. We fixed that together.',
        'We lifted a pearl as big as the moon. My rock kept watch overhead.',
        'Hold this to your ear. It’s the first recording of our underwater concert.',
      ] },
    { name:'Cloud Harbour', guest:'Wisp', species:'rabbit', role:'wind surveyor', tint:'#ffbc90',
      gifts:['A windsock','A roll of maps','A patch of silk','A long pencil','A kite reel','A cloud anchor'],
      letters:[
        'The wind here blows up. Good thing I tied my boots on.',
        'There’s a blank bit between the mills. I’ll chart it from above.',
        'I’ve sewn up the balloon with a patch shaped like a carrot.',
        'It took the whole pencil to draw one cloud. It kept changing its mind.',
        'We reeled in the balloon, plus two lost hats and a very pleased gull.',
        'The cloud stays put now. I’ve marked it on your map as a place to rest.',
      ] },
    { name:'Bellflower Lake', guest:'Moss', species:'bear', role:'clock mender', tint:'#dfb5ff',
      gifts:['A minute hand','A gold spring','A little brush','A pocket watch','A waltz score','An extra hour'],
      letters:[
        'The tower is running backwards. At least now I can tell how fast.',
        'It bounced right out of the case and into the lily pond.',
        'Seven sleepy moths dusted off the chimes with me.',
        'I fished out the spring. The watch ticks in time with the waterfall.',
        'Our bells ring in three-four time. Every swan on the lake is dancing.',
        'We tucked the spare hour between two ticks. Come back when you need it.',
      ] },
    { name:'Paper Lanterns', guest:'Kiko', species:'cat', role:'parade maker', tint:'#ff9992',
      gifts:['A paper moon','A red ribbon','A pot of ink','A little drum','A whisker brush','A matchbox sun'],
      letters:[
        'We folded a hundred boats out of the scraps. Where will they go?',
        'I made a tail long enough to curl round the tea house.',
        'One paw print per boat, so the whole fleet knows where home is.',
        'The tail swished on the first beat. Our dragon is waking up.',
        'I painted two bright eyes. Now the boats all turn to watch the parade.',
        'The dragon swallowed the sun and breathed a thousand lanterns into the sky.',
      ] },
    { name:'Starfall Point', guest:'Nova', species:'owl', role:'star listener', tint:'#ffe293',
      gifts:['A star chart','A copper horn','A blue mirror','A blank record','A crystal lens','A lullaby'],
      letters:[
        'I circled a star that wasn’t there yesterday. Tonight it’s moved again.',
        'Something up there is singing low enough to rattle the teacups.',
        'I tilted it to catch the starlight. A huge blue shadow crossed the glass.',
        'I caught the song in the groove. It sounds like the sea in winter.',
        'A whale! She’s been swimming through the constellations all this time.',
        'She knows that tune. Look up when you unfold the sky. She’ll follow you home.',
      ] },
  ];
  const cars = [
    {name:'Night local', needs:'Always ready', perk:'Standard rails', colour:'#ef7954', bonus:0},
    {name:'Reef glass', needs:'Finish a daily tide', perk:'Water costs 1 rail', colour:'#40e2db', bonus:0},
    {name:'Ruby salon', needs:'Make a daily brooch', perk:'+1 rail per star', colour:'#ff6ba9', bonus:0},
    {name:'Air post', needs:'Deliver daily Sky Mail', perk:'+2 rails at the gift', colour:'#9baaff', bonus:0},
    {name:'Clockwork', needs:'Clear daily Key Pals', perk:'Open every lock', colour:'#c99bff', bonus:0},
    {name:'Moon sleeper', needs:'Earn a ticket', perk:'Start with 1 extra rail', colour:'#a7dbff', bonus:1},
    {name:'Sun chaser', needs:'Earn a gold ticket', perk:'Start with 2 extra rails', colour:'#ffc643', bonus:2},
    {name:'Star whale', needs:'Visit all seven islands', perk:'Water costs 1 · +1 rail', colour:'#89f8c2', bonus:1},
  ];
  const column = 6, size = 30, total = islands.length * 6, limit = 1000000;
  const row = i => Math.floor(i / column);
  const distance = (a,b) => Math.abs(a % column - b % column) + Math.abs(row(a)-row(b));
  const range = n => Array.from({length:n},(_,i)=>i);
  const neighbours = range(size).map(i => range(size).filter(j=>distance(i,j)===1));
  const isExtra = id => id >= total;
  const islandOf = id => isExtra(id) ? (id-total) % 7 : Math.floor(id / 6);
  const stepOf = id => isExtra(id) ? 1 + ((id-total) % 5) : id % 6;
  const price = id => isExtra(id) ? 0 : [0,0,0,4,4,6][stepOf(id)];
  const prerequisites = id => isExtra(id) ? [] : [[],[0],[0],[1],[2],[3,4]][stepOf(id)].map(s=>islandOf(id)*6+s);
  const count = mask => (mask&1) + (mask>>1&1) + (mask>>2&1) + (mask>>3&1);
  const yieldOf = mask => count(mask) + Math.max(0,count(mask)-2);
  function fresh() {
    return {version:1, stamps:{}, lines:{}, excursions:0, draft:null, last:null, car:0};
  }
  function account(save) {
    const posted = Object.keys(save.lines).map(Number);
    const masks = Object.values(save.stamps);
    let fuel = save.excursions, seen = 0, best = 0;
    for (const m of masks) {
      fuel += yieldOf(m);
      seen |= m;
      best = Math.max(best,count(m));
    }
    for (const id of posted) fuel -= price(id);
    const visits = new Set(posted.map(islandOf)).size;
    return {fuel, visits, posted:posted.length, available:[true,!!(seen&1),!!(seen&2),!!(seen&4),!!(seen&8),best>=3,best===4,visits===7]};
  }
  function canBuild(save,id) {
    if (!integer(id,0,total+limit-1)) return false;
    if (isExtra(id)) return id === total + save.excursions;
    return !!save.lines[id] || (prerequisites(id).every(i=>save.lines[i]) && account(save).fuel >= price(id));
  }
  // Journal keys only. Campaign numbers, incomplete runs and unplayed dates don't count.
  function collect(save,journals,today) {
    let changed = 0;
    sources.forEach((s,n) => {
      const journal = journals[n]?.[s.book];
      if (!object(journal)) return;
      for (const day of Object.keys(journal)) {
        if (day > today || !dateOK(day) || !s.record(journal[day])) continue;
        const before = save.stamps[day] || 0;
        const after = before | (1<<s.stop);
        if (after !== before) {
          changed += yieldOf(after) - yieldOf(before);
          save.stamps[day] = after;
        }
      }
    });
    return changed;
  }

  function random(seed) {
    return n => {
      seed = Math.imul(seed,1664525) + 1013904223 >>> 0;
      return Math.floor(n * seed / 4294967296);
    };
  }
  function shuffle(list,rnd) {
    for (let j=list.length-1;j>0;j--) {
      const k = rnd(j+1);
      [list[k],list[j]] = [list[j],list[k]];
    }
    return list;
  }
  // Lay a guaranteed ride first. Then add sidings, rock, water and fixed curves.
  // IDs define permanent blueprints. Changing the generator would need a save migration.
  function spine(id,level,rnd) {
    if (id===0) return [18,19,13,7,8,9,15,21,22,23,17,11];
    const min = [9,11,12,14,15,17][level];
    const path = [column * rnd(5)];
    function draw() {
      const end = path.at(-1);
      if (path.length > min && end % column === 5) return true;
      if (path.length > min + 4) return false;
      for (const next of shuffle(neighbours[end].slice(),rnd)) {
        if (path.includes(next)) continue;
        if (path.length + 5 - next % column > min+4) continue;
        path.push(next);
        if (draw()) return true;
        path.pop();
      }
      return false;
    }
    if (!draw()) throw Error('Unreachable terminal');
    return path;
  }
  const cache = new Map();
  function plan(id) {
    if (cache.has(id)) return cache.get(id);
    const level = stepOf(id), rnd = random(Math.imul(id+1009,0x9e3779b1));
    const guide = spine(id,level,rnd);
    const n = guide.length-1;
    const cell = k => guide[Math.round(n*k)];
    const gift = cell(.49), stars = id === 0 ? [7,22] : [cell(.22),cell(.79)];
    const spare = shuffle(range(size).filter(i=>!guide.includes(i)),rnd);
    const rocks = id === 0 ? [1,4,20,26] : spare.splice(0,Math.min(4+rnd(3),Math.ceil(spare.length/2)));
    const sockets = shuffle(guide.slice(1,-1).filter(i=>i!==gift && !stars.includes(i)),rnd);
    let key = -1, lock = -1;
    if (level >= 3) {
      key = sockets.find(i=>guide.indexOf(i)<n*.5);
      lock = sockets.find(i=>guide.indexOf(i)>n*.55);
      sockets.splice(sockets.indexOf(key),1);
      sockets.splice(sockets.indexOf(lock),1);
    }
    const fixed = {};
    if (level >= 2) {
      for (const i of sockets.splice(0,[0,0,2,1,2,3][level])) {
        const p = guide.indexOf(i);
        fixed[i] = [guide[p-1],guide[p+1]];
      }
    }
    const water = level ? [...sockets.slice(0,level>3?3:1),...spare.slice(0,level>3?4:2)] : [];
    const b = {id,guide,start:guide[0],end:guide[n],gift,stars,rocks,water,key,lock,fixed,
      budget:n+guide.filter(i=>water.includes(i)).length};
    // Keep only a little slack above the cheapest three-star solution.
    const ideal = solve(b,[b.start],0,true);
    b.budget = Math.min(b.budget,used(b,ideal,0)+(level===0 ? 2 : level<3 ? 1 : 0));
    b.guide = ideal;
    if (cache.size>80) cache.delete(cache.keys().next().value);
    cache.set(id,b);
    return b;
  }
  function cost(b,i,car) {
    if (b.water.includes(i) && car!==1 && car!==7) return 2;
    if (car===2 && b.stars.includes(i)) return 0;
    if (car===3 && i===b.gift) return -1;
    return 1;
  }
  function used(b,path,car) {
    return path.slice(1).reduce((sum,i)=>sum+cost(b,i,car),0);
  }
  function left(b,path,car) {
    return b.budget + cars[car].bonus - used(b,path,car);
  }
  function blocked(b,path,i,car,balance=left(b,path,car)) {
    const head = path.at(-1);
    if (head === b.end) return 'At the flag. Depart or rewind.';
    if (!neighbours[head].includes(i)) return 'Choose a glowing neighbour.';
    if (path.includes(i)) return 'Rails cannot cross.';
    if (b.rocks.includes(i)) return 'Take a detour around the rocks.';
    if (i===b.lock && !path.includes(b.key) && car!==4) return 'Pick up the violet key first.';
    if ((b.fixed[head] && !b.fixed[head].includes(i)) || (b.fixed[i] && !b.fixed[i].includes(head))) return 'Follow the fixed silver rails.';
    if (i===b.end && !path.includes(b.gift)) return 'Collect the gift before the flag.';
    if (cost(b,i,car)>balance) return 'Out of rails. Rewind or try a hint.';
    return '';
  }
  function rating(b,path) {
    return path.at(-1)===b.end && path.includes(b.gift) ? 1 + b.stars.filter(i=>path.includes(i)).length : 0;
  }
  // Depth-first search with an admissible distance bound. Hint tries to keep the
  // player's own line, even when it's quite different from the original design.
  function solve(b,prefix,car,shortest=false) {
    let best = null, ceiling = b.budget + cars[car].bonus;
    const path = prefix.slice();
    const walk = spent => {
      const head = path.at(-1);
      if (head===b.end) {
        if (rating(b,path)===3 && spent<=ceiling) {
          best=path.slice();
          ceiling=spent-1;
        }
        return;
      }
      const need = [b.gift,...b.stars].filter(j=>!path.includes(j));
      const refund = car===2 ? need.filter(i=>b.stars.includes(i)).length : car===3 && need.includes(b.gift) ? 2 : 0;
      if (spent+Math.max(distance(head,b.end), ...need.map(i=>distance(head,i)+distance(i,b.end))) - refund > ceiling) return;
      for (const i of neighbours[head]) {
        if (blocked(b,path,i,car,b.budget+cars[car].bonus-spent)) continue;
        path.push(i);
        walk(spent+cost(b,i,car));
        path.pop();
        if (best && !shortest) return;
      }
    };
    walk(used(b,path,car));
    return best;
  }
  function suggest(b,path,car) {
    if (rating(b,path)===3) return b.end;
    const win = solve(b,path,car);
    if (win) return win[path.length];
    // The guide is only one way to get three stars. Keep the longest part
    // of this player's track that can still get there with this carriage.
    for (let n=path.length-1;n>1;n--) {
      if (solve(b,path.slice(0,n),car)) return path[n-1];
    }
    return b.start;
  }
  function validPath(b,path,car) {
    if (!Array.isArray(path) || path.length>size || path[0]!==b.start) return false;
    return path.every((cell,i)=>integer(cell,0,size-1) && (!i || !blocked(b,path.slice(0,i),cell,car)));
  }
  function finish(save,run,day,season) {
    if (!canBuild(save,run.id) || !account(save).available[run.car]) return false;
    const b = plan(run.id);
    if (!validPath(b,run.path,run.car) || !rating(b,run.path)) return false;
    const old = save.lines[run.id];
    if (isExtra(run.id)) save.excursions++;
    else {
      if (!old || rating(b,run.path)>=rating(b,old.path)) {
        save.lines[run.id]={car:run.car,path:run.path.slice(),day,season};
      }
      save.last=run.id;
    }
    save.draft=null;
    return true;
  }

  function integer(n,lo,hi) {return Number.isSafeInteger(n) && n>=lo && n<=hi;}
  function object(o) {return !!o && typeof o==='object' && !Array.isArray(o);}
  function exact(o,keys) {
    return object(o) && Object.keys(o).length===keys.length && keys.every(k=>Object.hasOwn(o,k));
  }
  function valid(save) {
    if (!exact(save,Object.keys(fresh())) || save.version!==1 || !object(save.stamps) || !object(save.lines)
      || !integer(save.excursions,0,limit) || !integer(save.car,0,cars.length-1)) return false;
    if (Object.keys(save.stamps).length>36525 || !Object.entries(save.stamps).every(([day,m])=>dateOK(day) && integer(m,1,15))) return false;
    const ids = Object.keys(save.lines);
    if (ids.length>total || ids.some(id=>!range(total).map(String).includes(id))) return false;
    if (ids.length ? !integer(save.last,0,total-1) || !save.lines[save.last] : save.last!==null) return false;
    const {available,fuel} = account(save);
    if (fuel<0 || !available[save.car]) return false;
    const goodRun = (id,r) => integer(r.car,0,cars.length-1) && available[r.car] && validPath(plan(id),r.path,r.car);
    for (const k of ids) {
      const id=Number(k), r=save.lines[k];
      if (!exact(r,['day','path','season','car']) || !dateOK(r.day) || !integer(r.season,0,3) ||
          !prerequisites(id).every(i=>save.lines[i]) || !goodRun(id,r) || !rating(plan(id),r.path)) return false;
    }
    const d = save.draft;
    return d===null || (exact(d,['id','path','car']) && canBuild(save,d.id) && goodRun(d.id,d));
  }
  const maxFile = 1024*1024;
  function checksum(value) {
    let h=2166136261;
    for (const c of JSON.stringify(value)) h = Math.imul(h ^ c.charCodeAt(0),16777619);
    return (h>>>0).toString(16).padStart(8,'0');
  }
  function pack(save) {
    if (!valid(save)) throw Error('Cannot export this railway.');
    return JSON.stringify({game:'jk-night-train',version:1,checksum:checksum(save),save});
  }
  function unpack(raw) {
    if (typeof raw!=='string' || !raw.length || raw.length>maxFile) throw Error('Choose a Night Train backup under 1 MB.');
    try {
      const data = JSON.parse(raw);
      if (exact(data,['game','version','save','checksum']) && data.game==='jk-night-train' && data.version===1
          && valid(data.save) && checksum(data.save)===data.checksum) return data.save;
    } catch { /* Malformed, truncated or excessively nested. Never apply a partial save. */ }
    throw Error('Not a valid Night Train backup. Your railway is unchanged.');
  }
  return {key, stops, sources, stamp, cars, islands, seasons, seasonOf, dayKey, fresh, collect, account, count, yieldOf, canBuild,
    column, size, total, limit, neighbours, isExtra, islandOf, stepOf, price, prerequisites,
    plan, left, cost, blocked, rating, solve, suggest, validPath, finish, random, maxFile, pack, unpack};
});
