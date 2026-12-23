// The effects of the racers: exhausts, trails, power-ups and pickups. No browser
// is needed: the real race and the real effects run here, and the tests read the
// numbers a frame would send to the graphics card.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Color,Group,PerspectiveCamera,Vector3} from '../vector-tide/three.mjs';
import {flareValue} from '../vector-tide/tune.mjs';
import {pickSpots,spotUniforms} from '../vector-tide/spots.mjs';
import {buildCourse,tracks,wrap} from '../vector-tide/tracks.mjs';
import {Race,clamp,items,step} from '../vector-tide/race.mjs';
import {makeShip,pilots} from '../vector-tide/ships.mjs';
import {backfire,fiercest,plumes,steady} from '../vector-tide/plasma.mjs';
import {trails} from '../vector-tide/fx-ribbons.mjs';
import {shapes} from '../vector-tide/fx-rings.mjs';
import {createFX,charge} from '../vector-tide/fx.mjs';
import {drive,engine,pose,revs} from '../vector-tide/fx-engine.mjs';
import {warning} from '../vector-tide/item-fx.mjs';
import {effectStatus,nearFinish,raceBanners} from '../vector-tide/instruments.mjs';
import {dressing} from '../vector-tide/pickups.mjs';
import {arches} from '../vector-tide/relay-arches.mjs';
import {dispose} from '../vector-tide/world.mjs';

const roads=new Map();
function road(id){
 if(!roads.has(id))roads.set(id,buildCourse(tracks.find(t=>t.id===id)));
 return roads.get(id);
}
// A race with its ships and effects, posed the way the renderer poses it. Like there,
// the last one lets go of its lamps when the next one comes on.
let last=null;
function stage({id='valley',course=road(id),pilot=0,format='race',motion=true,ghost=null,beside=false}={}){
 if(!beside)last?.free();
 const race=new Race(course,pilots,{pilot,format}),{me}=race;
 const crew=new Group(),cam=new PerspectiveCamera(66,16/9,1,1100);
 const objects=race.racers.map(a=>{
  const group=new Group(),body=makeShip(a.id);
  group.add(body);crew.add(group);
  return {group,body};
 });
 if(ghost)crew.add(ghost);
 const pickups=(race.relay?arches:dressing)(crew,race),fx=last=createFX(crew,race);
 let t=0,owed=0;
 const s={race,me,crew,cam,objects,fx,
  frame(dt){
   t+=dt;
   pickups(motion?t:0,me.s,motion,null);
   for(const [i,a] of race.racers.entries()){
    const o=objects[i],d=wrap(a.s-me.s+18,course.length)-18;
    o.group.visible=a===me||d<330&&(d>-3||Math.abs(a.x-me.x)>4);
    if(!o.group.visible)continue;
    const f=course.at(a.s,a.x);
    o.group.position.copy(f.p);o.group.quaternion.copy(f.q);
    o.body.position.y=1.29;
    o.body.rotation.set(.012,-a.vx*.011-a.steer*(a.drifting?.28:.055),-a.steer*(a.drifting?.43:.29));
    o.body.userData.update(t,clamp(a.speed/101),clamp(a.boost*4),a.steer);
   }
   const f=course.at(me.s),ahead=course.at(me.s+15);
   cam.position.copy(f.p).addScaledVector(f.right,me.x*.86).addScaledVector(f.forward,-9.4).addScaledVector(f.up,4.24);
   cam.up.copy(f.up);cam.lookAt(ahead.p.addScaledVector(ahead.right,me.x*.81).addScaledVector(ahead.up,1.6));
   cam.updateMatrixWorld();
   fx(t,dt,cam,objects,motion);
   crew.updateMatrixWorld(true); // as the first thing of a render
  },
  // `each` may change the race before every step of its own clock, `after` looks
  // at every frame.
  run(seconds,{fps=60,input=null,each,after}={}){
   for(let n=Math.round(seconds*fps);n>0;n--){
    for(owed+=1/fps;owed>=step-1e-9;owed-=step){each?.(race);race.tick(input)}
    s.frame(1/fps);after?.();
   }
   return s;
  },
  // Me alone on a straight, with nobody and nothing around.
  alone(speed=78){
   race.time=8;race.layout.length=0;
   for(const a of race.racers)if(a!==me)Object.assign(a,{s:course.length*.05+a.grid*30,wait:0,speed:60});
   Object.assign(me,{s:course.length*.55,x:0,vx:0,speed,wait:0});
   return s;
  },
  mesh:name=>crew.getObjectByName(name),
  // How many of a kind the last frame drew.
  count(name){const m=crew.getObjectByName(name);return m.visible?m.geometry.instanceCount:0},
  row(name,i,size=20){
   const {data}=Object.values(crew.getObjectByName(name).geometry.attributes).find(a=>a.isInterleavedBufferAttribute);
   return [...data.array.subarray(i*size,(i+1)*size)];
  },
  picture:()=>picture(crew)
 };
 return s;
}
const numbers=v=>v?.toArray?v.toArray():Array.isArray(v)?v.map(numbers):typeof v==='number'?v:null;
function shown(o){for(;o;o=o.parent)if(!o.visible)return false;return true}
// Everything a frame would draw: which meshes, where, how many, and each number.
function picture(crew){
 const all=[];
 crew.traverse(o=>{
  if(!o.isMesh||!shown(o))return;
  const g=o.geometry,entry={name:o.name,at:o.matrixWorld.toArray(),count:g.instanceCount??null,range:g.drawRange.count};
  const row=Object.values(g.attributes).find(a=>a.isInterleavedBufferAttribute)?.data;
  if(row)entry.data=row.array.slice(0,(g.instanceCount+1)*row.stride);
  else if(g.attributes.tide)entry.data=g.attributes.position.array.slice();
  if(o.material.isShaderMaterial)entry.uniforms=Object.fromEntries(Object.entries(o.material.uniforms).map(([k,u])=>[k,numbers(u.value)]));
  all.push(entry);
 });
 return all;
}
const triangles=o=>{
 const g=o.geometry,n=Math.min(g.drawRange.count,(g.index??g.attributes.position).count);
 return n/3*(g.isInstancedBufferGeometry?g.instanceCount:o.isInstancedMesh?o.count:1);
};
// Everybody uses everything as often as the rules allow.
function mayhem(race){
 const keys=Object.keys(items);
 for(const [i,a] of race.racers.entries()){
  if(!(a.boost>0)){a.charge=100;a.cooldown=0;race.boost(a)}
  if(!a.item&&Math.round(race.time*120+i*17)%130===0){a.item=keys[(i+Math.floor(race.time))%5];race.use(a)}
 }
}

// The lamps the renderer would choose for this moment, and how bright they make the
// road right behind your ship, with the same sums as the shader (spots.mjs).
function lamps(s){
 pickSpots(s.cam.position);
 return spotUniforms.shineSpot.value.map((v,i)=>({at:new Vector3(v.x,v.y,v.z),reach:v.w,tint:spotUniforms.shineTint.value[i].toArray()})).filter(l=>l.reach>0);
}
function lit(s){
 const f=s.race.course.at(s.me.s-4,s.me.x);
 return lamps(s).reduce((sum,{at,reach,tint})=>{
  const d=at.sub(f.p),q=d.lengthSq(),k=q/reach**2;
  return k<1?sum+(tint[0]+tint[1]+tint[2])/3*(1-k)**2*(.16+.84*Math.max(0,d.dot(f.up)/Math.sqrt(q+.01)))/(1+22*k):sum;
 },0);
}

// What one graphics card forgives and the next one doesn't: a shader that looks
// right on this Mac can draw black, or nothing at all, on a phone.
const taken=new Set((
 'abs acos all any asin atan ceil clamp cos cross degrees determinant distance dot equal exp floor fract fwidth inverse inversesqrt length log max min mix mod normalize not pow radians reflect refract round sign sin smoothstep sqrt step tan texture transpose trunc '+
 'active asm cast class common enum extern external filter fixed flat goto half inline input interface invariant long namespace noinline output packed partition precise public resource sample short sizeof static superp template this typedef union unsigned using volatile'
).split(' '));
// From an opening bracket to the one that closes it.
function closing(code,i){for(let depth=0;;i++){if(code[i]==='(')depth++;else if(code[i]===')'&&!--depth)return i}}
function declared(code){
 const names=[],types='float|int|bool|vec[234]|mat[234]',type=new RegExp(`^(?:${types})$`);
 for(const m of code.matchAll(new RegExp(`\\b(?:${types})\\s+(\\w+)`,'g'))){
  names.push(m[1]);
  // And the ones that follow after a comma.
  let depth=0;
  for(let i=m.index+m[0].length;i<code.length;i++){
   const c=code[i];
   if('([{'.includes(c))depth++;
   else if(')]}'.includes(c)&&--depth<0||c===';'&&!depth)break;
   else if(c===','&&!depth){const next=/^\s*(\w+)/.exec(code.slice(i+1))?.[1];if(next&&!type.test(next))names.push(next)}
  }
 }
 return names;
}
function doubts(source,fragment=true){
 const code=source.replace(/\/\/.*$/gm,''),found=[];
 // A step whose first edge is the higher one.
 for(const [all,a,b] of code.matchAll(/\b(?:smoothstep|fall)\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,/g))if(+a>=+b)found.push(all);
 // A power of something that may be below zero.
 const bare=text=>{
  const m=/\b(?:max|clamp|abs|fract|length|distance|smoothstep|fall|step|exp|sqrt)\(/.exec(text);
  return m?text.slice(0,m.index)+'1'+bare(text.slice(closing(text,m.index+m[0].length-1)+1)):text;
 };
 for(const m of code.matchAll(/\bpow\(/g)){
  const all=code.slice(m.index,closing(code,m.index+3)+1);
  let end=4,depth=0;
  for(;depth||all[end]!==',';end++)depth+=all[end]==='('?1:all[end]===')'?-1:0;
  if(/-|\b(?:sin|cos|dot)\(/.test(bare(all.slice(4,end))))found.push(all);
 }
 // A number that was blended across a triangle is hardly ever exactly 3.
 if(fragment)for(const [all] of code.matchAll(/[!=]=\s*-?(?:\d+\.\d*|\.\d+)/g))found.push(all);
 for(const name of declared(code))if(taken.has(name))found.push('a variable called '+name);
 // A slope looks at the pixels next door. After a branch they may be somewhere else.
 const main=code.split(/\bvoid main\(\)/)[1]??'',fork=main.search(/\b(?:if|for|while)\s*\(/);
 if(fork>=0)found.push(...main.slice(fork).match(/\b(?:fwidth|dFdx|dFdy|texture2D)\([^)]*\)/g)??[]);
 return found;
}

// A flash is a rise and a fall of more than a tenth of full light. This returns
// the most that fall into any one second.
function flashes(values,rate){
 const peaks=[];
 let extreme=values[0],rising=null;
 values.forEach((v,i)=>{
  if(rising!==false&&v>extreme||rising===false&&v<extreme)extreme=v;
  else if(rising!==false&&extreme-v>.1){if(rising)peaks.push(i/rate);rising=false;extreme=v}
  else if(rising===false&&v-extreme>.1){rising=true;extreme=v}
  if(rising===null&&v-values[0]>.1)rising=true;
 });
 return Math.max(0,...peaks.map(p=>peaks.filter(q=>q>=p&&q<p+.999).length));
}

test('every ship burns a plasma of its own, and leaves a trail of its own',()=>{
 assert.equal(plumes.length,pilots.length);
 assert.equal(trails.length,pilots.length);
 const form=p=>[p.length,p.girth,p.taper,p.swell,p.tube,p.hoops,p.comb,...p.section,...p.petals.slice(0,3),...p.beads.slice(0,2),...p.wave.slice(0,2),p.rags[0],...p.shocks];
 const hue=hex=>new Color(hex).convertLinearToSRGB().toArray();
 for(let i=0;i<plumes.length;i++)for(let j=0;j<i;j++){
  const a=form(plumes[i]),b=form(plumes[j]),pair=pilots[i].ship+' and '+pilots[j].ship;
  // Without its colour a flame still has a shape that belongs to one ship.
  assert.ok(a.filter((v,k)=>Math.abs(v-b[k])>.07).length>=5,pair+' burn in almost the same shape');
  assert.ok(Math.hypot(...hue(plumes[i].sheath).map((v,k)=>v-hue(plumes[j].sheath)[k]))>.25,pair+' burn in almost the same colour');
 }
 for(const [i,p] of plumes.entries()){
  const body=makeShip(i),flames=[];
  body.traverse(o=>{if(o.name==='Plasma')flames.push(o)});
  assert.equal(flames.length,1,'one draw for all nozzles of '+pilots[i].ship);
  assert.equal(body.userData.jets.length,body.userData.ports.length);
  const u=flames[0].material.uniforms;
  assert.deepEqual(u.petals.value.toArray(),p.petals);
  assert.deepEqual(u.section.value.toArray(),[...p.section,p.core]);
  // Idle, cruise, flat out and boost are four different flames.
  const reach=[steady(i,0,0,0,0),steady(i,0,.55),steady(i,0,.85),steady(i,0,1,1)].map(s=>s.length);
  for(let k=1;k<4;k++)assert.ok(reach[k]>reach[k-1]*1.12,pilots[i].ship+' '+reach.map(v=>v.toFixed(2)));
 }
});

test('no light of a racer flashes more than three times in a second',()=>{
 const rate=240,seconds=(n,fn)=>Array.from({length:n*rate},(_,i)=>fn(i/rate));
 // The meter itself: five beats a second count as five, a soft ripple as none.
 assert.equal(flashes(seconds(3,t=>.5+.5*Math.sin(t*10*Math.PI)),rate),5);
 assert.equal(flashes(seconds(3,t=>.5+.04*Math.sin(t*10*Math.PI)),rate),0);
 for(const [i,p] of plumes.entries()){
  assert.ok(p.rate<3,pilots[i].ship);
  // What streams past one point: the beads, and the finest waves of the gas (see
  // `wisp` in plasma.mjs). The browser test measures the picture itself.
  assert.ok(p.beads[2]<3&&p.rags[2]*p.rags[3]*1.45*1.37/(2*Math.PI)<3,pilots[i].ship);
  for(const v of [0,.6,1]){
   const beat=seconds(4,t=>steady(i,t,v).length),middle=beat.reduce((a,b)=>a+b)/beat.length;
   assert.ok(flashes(beat.map(b=>b/middle),rate)<=3,pilots[i].ship);
  }
 }
 assert.ok(flashes(seconds(6,t=>warning(6-t)),rate)<=3,'the end of a Veil');
 assert.ok(flashes(seconds(4,t=>revs(t)),rate)<=3,'the grid');
 // Somebody plays with the throttle, at any speed, and boosts whenever it goes.
 for(const period of [.1,.16,.22,.28,.36,.45,.6,.9])for(const boosting of [false,true]){
  const race=new Race(road('valley'),pilots,{solo:true,format:'trial'}),{me}=race,e=engine(),body=makeShip(0);
  Object.assign(me,{s:race.course.length*.55,speed:80});race.time=8;
  const u=body.userData.flame.material.uniforms,ball=[],heat=[];
  for(let i=0;i<8*120;i++){
   if(boosting){me.charge=100;race.boost(me)}
   me.speed=Math.max(me.speed,60);me.x=0;
   race.tick({steer:0,gas:race.time%period<period/2?1:0,brake:0,drift:false});
   drive(e,me,race.time,step);
   pose(e,{body},me,0,race.time,race.time,true);
   ball.push(Math.min(1,u.burst.value.z));heat.push(clamp(e.heat));
  }
  assert.ok(flashes(ball,120)<=3,`fireballs at a period of ${period} s`);
  assert.ok(flashes(heat,120)<=3,`boost at a period of ${period} s`);
 }
});

test('a paused race draws exactly the same picture again',()=>{
 const s=stage();
 s.run(4).run(1.2,{each:mayhem});
 Object.assign(s.me,{charge:100,cooldown:0});s.race.boost(s.me);s.run(.25);
 const before=s.picture(),light=lamps(s),names=new Set(before.map(o=>o.name));
 for(const name of ['Plasma','Wakes','Speed','Rings','Comet','Veil','Cords','Pickup lights'])assert.ok(names.has(name),name+' is on');
 assert.ok(light.length>0);
 for(let i=0;i<30;i++)s.frame(0);
 assert.deepEqual(s.picture(),before);
 assert.deepEqual(lamps(s),light);
 // And it goes on from there.
 s.run(.1);
 assert.notDeepEqual(s.picture(),before);
});

test('the same race always looks the same: no dice, no wall clock',async()=>{
 const play=()=>stage({pilot:3}).run(3).run(1.5,{each:mayhem}).picture();
 assert.deepEqual(play(),play());
 for(const file of ['plasma','fx','fx-batch','fx-catch','fx-cords','fx-darts','fx-engine','fx-finish','fx-gates','fx-launch','fx-light','fx-ribbons','fx-rings','fx-ripple','fx-road','fx-shells','fx-sparks','fx-speed','item-fx','pickups','vehicle','relay-arches']){
  const code=await readFile(new URL('../vector-tide/'+file+'.mjs',import.meta.url),'utf8');
  assert.doesNotMatch(code,/Math\.random|Date\.now|performance\.now|setTimeout|https?:/,file);
 }
});

test('every shader of the racers means the same on every graphics card',async()=>{
 // The meter itself.
 assert.equal(doubts('float a=smoothstep(.9,.4,x),b=pow(sin(x),2.),c=pow(1.-x,3.),step=1.;if(a==1.)a=0.;').length,5);
 assert.deepEqual(doubts('float a=1.-smoothstep(.4,.9,x),b=pow(max(0.,sin(x)),2.),wide=1.;if(int(a+.5)==1)a=0.;'),[]);
 assert.deepEqual(doubts('void main() {if(x>.5) a=fwidth(x);}'),['fwidth(x)']);
 assert.deepEqual(doubts('void main() {float s=fwidth(x);if(x>.5) a=s;}'),[]);
 const seen=new Set();
 for(const s of [stage(),stage({id:'brisbane',format:'relay'})])s.crew.traverse(o=>{
  for(const m of [o.material,o.customDepthMaterial]){
   if(!m?.isShaderMaterial||seen.has(m))continue;
   seen.add(m);
   assert.deepEqual(doubts(m.vertexShader,false),[],o.name+', corners');
   assert.deepEqual(doubts(m.fragmentShader),[],o.name+', surface');
   if(m===o.customDepthMaterial)continue;
   // The last step cuts off impossible values, which the bloom would spread.
   assert.match(m.fragmentShader,/#include <colorspace_fragment>/,o.name);
   // With the full heat of a lamp every flame would bleach to white.
   assert.equal(m.uniforms.glow,flareValue,o.name);
  }
 });
 // Sixteen for the flames and the light under them, and ten for all the rest.
 assert.ok(seen.size>=26,seen.size+' shaders');
 for(const file of ['plasma','pickups','item-fx','relay-arches','vehicle','fx','fx-batch','fx-catch','fx-cords','fx-darts','fx-finish','fx-gates','fx-launch','fx-light','fx-ribbons','fx-rings','fx-ripple','fx-shells','fx-sparks','fx-speed'])
  assert.doesNotMatch(await readFile(new URL('../vector-tide/'+file+'.mjs',import.meta.url),'utf8'),/glowValue/,file);
});

test('a boost lights up the road, and no lamp outlives its race',()=>{
 const input={steer:0,gas:1,brake:0,drift:false};
 const boost=(s,seconds)=>{s.me.charge=100;s.race.boost(s.me);return s.run(seconds,{input})};
 const s=stage().alone().run(1,{input}),cruise=lit(s);
 boost(s,.3);
 const full=lit(s);
 assert.ok(cruise>0&&full>cruise*4,cruise+' and '+full);
 s.run(2.5,{input});
 assert.ok(lit(s)<full*.3,'it goes out again');
 // The next race may run on the same road. Whoever clears this one puts its lamps
 // out, and nobody else's: the preparation behind the title has a field of its own.
 boost(s,.3);
 const other=boost(stage({beside:true}).alone(),.3),both=lamps(other).length;
 assert.ok(both>1);
 s.fx.free();
 assert.ok(lamps(other).length>0&&lamps(other).length<both);
 other.fx.free();
 assert.deepEqual(lamps(other),[]);
 // The same goes for a race that is taken off the screen.
 const gone=boost(stage().alone(),.3);
 assert.ok(lamps(gone).length>0);
 gone.crew.clear();
 assert.deepEqual(lamps(gone),[]);
 // The scenes of the story need all four for themselves.
 const story=boost(stage({course:{...road('valley'),storyFinish:.9}}).alone(),.3);
 assert.ok(story.count('Rings')>0);
 assert.deepEqual(lamps(story),[]);
});

test('a retry finds every shader ready, and holds on to nothing else',async()=>{
 // A copy of the module that no other test has raced with.
 const fresh=await import('../vector-tide/fx.mjs?fresh');
 const code=m=>m.vertexShader+m.fragmentShader+JSON.stringify(m.defines);
 const kept=new Set(),raced=options=>{
  const race=new Race(road('valley'),pilots,options),crew=new Group(),worn=new Set(),gone=new Set();
  for(const a of race.racers){const group=new Group();group.add(makeShip(a.id));crew.add(group)}
  dressing(crew,race);fresh.createFX(crew,race);
  crew.traverse(({material:m})=>{if(m?.isShaderMaterial){worn.add(m);m.addEventListener('dispose',()=>gone.add(m))}});
  dispose(crew);
  const stays=[...worn].filter(m=>!gone.has(m)&&!kept.has(m));
  for(const m of stays)kept.add(m);
  // Whatever it wore, one of that kind is still there, and never two.
  const kinds=[...kept].map(code);
  assert.equal(new Set(kinds).size,kinds.length);
  for(const m of worn)assert.ok(kinds.includes(code(m)));
  return stays.length;
 };
 assert.ok(raced({pilot:0})>5);
 assert.equal(raced({pilot:3}),0,'the same grid with another pilot');
 // Fewer ships leave fewer trails, with the same shader.
 assert.equal(raced({pilot:0,solo:true,format:'trial'}),0,'a time trial');
 assert.equal(raced({pilot:5,format:'duel',laps:2}),0,'a duel');
 assert.equal(raced({pilot:2,format:'pure'}),0,'a race without items');
 // What stays must not lead to a ship, or a whole scene would stay with it.
 const seen=new Set(),look=v=>{
  if(!v||typeof v!=='object'||ArrayBuffer.isView(v)||seen.has(v))return;
  seen.add(v);assert.ok(!v.isObject3D&&!v.isBufferGeometry&&!v.isTexture,v.type);
  Object.values(v).forEach(look);
 };
 for(const m of kept)look(m);
});

test('the ghost of your best lap has a flame that burns, and stays see-through',()=>{
 for(const motion of [true,false]){
  // The renderer makes a ship of its own for it, faint all over.
  const ghost=makeShip(3),{material}=ghost.userData.flame,times=new Set();
  ghost.traverse(o=>{if(o.material)o.material.opacity=.28});
  const s=stage({motion,ghost}).run(.5),look=()=>{times.add(material.uniforms.time.value);assert.equal(material.opacity,.28)};
  s.run(1,{after:look});
  assert.ok(motion?times.size>50:times.size===1,times.size+' poses in a second');
  // Behind you it is out of the picture, and nobody has to pose it.
  ghost.visible=false;const {value}=material.uniforms.time;
  s.run(.2);
  assert.equal(material.uniforms.time.value,value);
 }
});

test('the light on the road never flashes more than three times in a second',()=>{
 const input={steer:0,gas:1,brake:0,drift:false},keys=Object.keys(items);
 const steadily=(level,rate,what)=>{
  const most=Math.max(...level),worst=flashes(level.map(v=>v/most),rate);
  assert.ok(most>.5,what+': at most '+most);
  assert.ok(worst<=3,`${what}: ${worst} in a second`);
 };
 for(const [id,pilot] of [['valley',1],['circuit',1],['circuit',4]]){
  // Half a minute of a race with the eight drivers of the game.
  const race=[],s=stage({id,pilot}).run(4);
  s.run(30,{after:()=>race.push(lit(s))});
  steadily(race,60,`a race on ${id}, ship ${pilot}`);
  // And everything that one ship can do, without a pause: boost after boost, one
  // power-up after the other, and a knock on the rail every half a second.
  const own=[],busy=stage({id,pilot}).alone().run(1,{input});
  busy.run(12,{fps:120,input,each(r){
   const n=Math.round(r.time*120),a=busy.me;
   a.x=0;
   if(!(a.boost>0)){a.charge=100;a.cooldown=0;r.boost(a)}
   if(n%60===0)a.wall=.4;
   if(n%130===0){a.item=keys[Math.floor(r.time)%5];r.use(a)}
  },after:()=>own.push(lit(busy))});
  steadily(own,120,`ship ${pilot} alone on ${id}`);
 }
 // Reduced motion: it comes on, stays as it is, and goes.
 const s=stage({motion:false}).alone(),level=[];
 s.run(1,{input});s.me.charge=100;s.race.boost(s.me);s.run(.2,{input});
 s.run(.6,{input,each:race=>{s.me.impact=race.time%.2<.1?.6:0},after:()=>level.push(lit(s))});
 assert.ok(Math.max(...level)/Math.min(...level)<1.06,Math.min(...level)+' to '+Math.max(...level));
});

test('a row of crystals is one catch, with one flash and one ring',()=>{
 for(const speed of [60,90,104]){
  const s=stage(),row=s.race.layout.filter(g=>g.type==='spark').slice(0,3);
  const input={steer:0,gas:1,brake:0,drift:false},white=[],rings=[],caught=[];
  // Fly from one to the next, as fast as it goes.
  const each=()=>Object.assign(s.me,{speed,vx:0,x:(row.find(g=>g.s>s.me.s-1)??row[2]).x});
  s.alone(speed).race.layout.push(...row);
  s.me.s=row[0].s-speed*.4;
  s.run(.2,{input,each}).run(.2+30/speed+1.2,{input,each,after(){
   const n=s.count('Caught crystals');
   caught.push(n);rings.push(s.count('Rings'));
   white.push(Math.max(0,...Array.from({length:n},(_,i)=>s.row('Caught crystals',i,16)[11])));
  }});
  const starts=list=>list.filter((v,i)=>v&&!list[i-1]).length;
  assert.equal(s.me.collected.size,3,'all three were caught');
  assert.equal(flashes(white,60),1,`${speed} m/s: white`);
  assert.equal(starts(rings),1,`${speed} m/s: rings`);
  assert.ok(Math.max(...caught)>=2,'they fly around the ship together');
 }
});

test('only the pickups close to you throw a shadow',()=>{
 for(const at of [.2,.5,.8]){
  const s=stage(),{race,me}=s,L=race.course.length;
  s.run(.1);
  me.s=L*at;s.frame(0);
  let near=0;
  for(const name of ['Floating boxes','Floating crystals']){
   const m=s.mesh(name),all=m.geometry.instanceCount;
   m.onBeforeShadow();
   const low=m.geometry.instanceCount;
   m.onAfterShadow();
   assert.equal(m.geometry.instanceCount,all,'the picture itself keeps them all');
   assert.equal(m.castShadow,low>0,name);
   near+=low;
  }
  const waiting=race.layout.filter(g=>g.type!=='pad'&&wrap(g.s-me.s+35,L)-35<62).length;
  assert.equal(near,waiting,'at '+at);
 }
});

test('a boost looks the same at 30 and at 120 frames a second',()=>{
 const film=fps=>{
  const s=stage().alone(),heat=[],reach=[];
  const flame=s.objects[s.me.grid].body.userData.flame.material.uniforms.drive.value;
  const input={steer:0,gas:1,brake:0,drift:false};
  s.run(1,{fps,input});
  s.me.charge=100;s.race.boost(s.me);
  for(let i=0;i<20;i++){s.run(.1,{fps,input});heat.push(flame.z);reach.push(flame.x)}
  return {heat,reach};
 };
 const slow=film(30),fast=film(120);
 for(let i=0;i<20;i++){
  // A slow screen sees the kick up to one frame later, while it rises steeply.
  const room=i<3?.2:.08;
  assert.ok(Math.abs(slow.heat[i]-fast.heat[i])<room,`heat after ${(i+1)/10} s: ${slow.heat[i]} and ${fast.heat[i]}`);
  assert.ok(Math.abs(slow.reach[i]/fast.reach[i]-1)<room,`length after ${(i+1)/10} s: ${slow.reach[i]} and ${fast.reach[i]}`);
 }
 // It opens within a third of a second, holds, and is gone two seconds later.
 assert.ok(fast.heat[2]>.9&&fast.heat[9]>.8&&fast.heat[19]<.12,fast.heat.map(v=>v.toFixed(2)).join(' '));
});

test('eight ships with everything on stay inside the budget',t=>{
 const s=stage();
 s.run(4);
 let draws=0,most=0;
 s.run(8,{each:mayhem,after(){
  let calls=0,sum=0;
  s.crew.traverse(o=>{
   if(!o.isMesh||!shown(o)||!triangles(o))return;
   sum+=triangles(o);
   let top=o;while(top.parent!==s.crew)top=top.parent;
   if(!top.children[0]?.userData.ports){
    calls++;
    // Both sides of a see-through surface would cost a second draw.
    assert.ok(!o.material.transparent||o.material.side!==2||o.material.forceSinglePass,o.name+' is drawn twice');
   }
  });
  draws=Math.max(draws,calls);most=Math.max(most,sum);
 }});
 t.diagnostic(draws+' draws, '+Math.round(most)+' triangles at most');
 assert.ok(draws<=14,draws+' draws for all effects and pickups');
 assert.ok(most<=60000,Math.round(most)+' triangles for all racers and effects');
 // Nothing piles up: when it is over, the batches are empty again.
 for(const a of s.race.racers)Object.assign(a,{item:null,guard:0,magnet:0,tow:0,stun:0,pulse:0});
 s.run(3,{each:race=>{for(const a of race.racers){a.item=null;a.charge=0}}});
 for(const name of ['Comet','Veil','Ripple','Cords'])assert.ok(!s.mesh(name).visible,name+' is still drawn');
});

test('pickup instructions clear one second from the finish, only on the final lap',()=>{
 const race=new Race(road('lagoon'),pilots,{laps:2}),L=race.course.length;
 Object.assign(race.me,{s:L-10,speed:85});
 assert.equal(nearFinish(race),false);
 race.me.s=2*L-86;
 assert.equal(nearFinish(race),false);
 race.me.s+=1;
 assert.equal(nearFinish(race),true);
 race.me.speed=50;
 assert.equal(nearFinish(race),false);
 race.me.s=2*L-20;
 assert.equal(nearFinish(race),true);
});

test('a burst of blocks counts up without replacing the player’s item result',()=>{
 const element={style:{}},feed=raceBanners(element);
 const at=time=>{feed.paint({time});return element.textContent};
 feed.use(5.8,'Ripple · 2 slowed');
 feed.hit(5.81);
 assert.equal(at(5.85),'Ripple · 2 slowed\nCaught in a ripple');
 feed.block(6.05);feed.block(6.32);feed.block(6.35);
 assert.equal(at(6.36),'Ripple · 2 slowed\nYou were hit · 3 blocked');
 feed.block(6.77);
 assert.equal(at(6.78),'Ripple · 2 slowed\nDeflected ×4');
 assert.equal(at(6.82),'Deflected ×4');
 assert.equal(at(7.8),'');
 feed.block(8);
 assert.equal(at(8.01),'Deflected');
 feed.use(8.02,'Veil active');
 assert.equal(at(8.03),'Veil active\nDeflected');
 assert.equal(at(9.03),'');
});

test('a pickup never resurfaces after use or during the last second',()=>{
 const element={style:{}},feed=raceBanners(element);
 const r={course:{length:1200},laps:1,me:{s:1090,speed:85},time:3};
 feed.show(r.time,'Flux',1.4,'lime',true);feed.paint(r);
 assert.equal(element.textContent,'Flux');
 r.me.s=1120;r.time=3.4;feed.paint(r);
 assert.equal(element.textContent,'');
 feed.show(r.time,'Flux',1.4,'lime',true);feed.paint(r);
 assert.equal(element.textContent,'');
 r.me.s=900;r.time=5;
 feed.show(r.time,'Flux',1.4,'lime',true);feed.use(r.time,'Flux active');feed.paint(r);
 assert.equal(element.textContent,'Flux active');
 r.time=6.1;feed.paint(r);
 assert.equal(element.textContent,'');
});

test('Ripple recovery has its own bar, leaves Flux visible and never draws a Veil',()=>{
 const s=stage({motion:false}).alone().run(.1),{me,race}=s,rival=race.racers.find(a=>a!==me);
 rival.s=me.s+3;rival.item='pulse';race.use(rival);race.time+=.1;s.frame(.1);
 assert.equal(me.guard,1.7);
 assert.deepEqual(effectStatus(me),['Shaken',1]);
 assert.equal(s.count('Veil'),0);
 me.item='flux';race.use();me.magnet=3;
 assert.deepEqual(effectStatus(me),['Flux · 3s',.5]);
 me.item='veil';race.use();race.time+=.1;s.frame(.1);
 assert.deepEqual(effectStatus(me),['Veil · 6s',1]);
 assert.ok(s.count('Veil')>0);
 me.guard=1.5;me.magnet=0;
 assert.deepEqual(effectStatus(me),['Veil · 2s',.25]);
 me.guard=0;race.time+=.1;s.frame(.1);
 assert.equal(s.count('Veil'),0);
});

test('reduced motion keeps every state visible and holds it still',()=>{
 const still=name=>{
  const s=stage({motion:false}).alone(),input={steer:0,gas:1,brake:0,drift:false};
  const rival=s.race.racers.find(a=>a!==s.me);
  const each=()=>{Object.assign(rival,{s:s.me.s+30,x:2.4,vx:0,speed:s.me.speed});s.me.x=0};
  s.run(.5,{input,each});
  return {...s,input,each,rival};
 };
 const look={comet:['Comet',1],veil:['Veil',1],pulse:['Rings',3],tow:['Cords',30],flux:['Cords',100]};
 for(const [key,[name,least]] of Object.entries(look)){
  const s=still(key);
  assert.equal(s.count(name),0,name+' before '+key);
  s.me.item=key;s.race.use(s.me);
  s.run(.3,{input:s.input,each:s.each});
  assert.ok(s.count(name)>=least,`${key}: ${s.count(name)} of ${name}`);
  // The clock runs on while nothing in the race changes: nothing may move.
  const {data}=s.picture().find(o=>o.name===name);
  s.race.time+=.2;s.frame(.2);
  if(key==='pulse')continue; // a short sign that fades by itself
  assert.deepEqual(s.picture().find(o=>o.name===name).data,data,key+' moves');
 }
 // A boost is a longer, hotter flame that does not flicker.
 const s=still(),flame=s.objects[s.me.grid].body.userData.flame.material.uniforms;
 const cruise=flame.drive.value.toArray();
 s.me.charge=100;s.race.boost(s.me);s.run(.2,{input:s.input,each:s.each});
 const boost=flame.drive.value.toArray(),time=flame.time.value;
 assert.ok(boost[0]>cruise[0]*1.5&&boost[2]===1&&cruise[2]===0,cruise+' and '+boost);
 s.frame(.3);
 assert.deepEqual([flame.drive.value.toArray(),flame.time.value],[boost,time]);
 assert.deepEqual(s.fx.screen,{rush:0,shock:0,x:0,y:0});
 // The charge of a drift: a fan with more blades at every step.
 for(const [k,drift] of [.2,charge[0]+.1,charge[1]+.1,charge[2]+.1].entries()){
  const d=still();
  Object.assign(d.me,{drifting:true,drift,steer:.7});d.frame(1/60);
  assert.equal(d.count('Speed'),4+3*k,`${drift} s of drift`);
 }
});

test('a flame answers the throttle, and the screen gets its cues',()=>{
 const s=stage().alone(),input={steer:0,gas:1,brake:0,drift:false};
 const flame=s.objects[s.me.grid].body.userData.flame.material.uniforms;
 s.run(1.5,{input});
 assert.ok(s.fx.screen.rush<.35,'calm at '+s.fx.screen.rush);
 const open=flame.drive.value.x;
 input.gas=0;
 const fireball=[];
 s.run(.7,{input,after:()=>fireball.push(flame.burst.value.z)});
 assert.ok(flame.drive.value.x<open*.75,'coasting is shorter');
 assert.ok(fireball.filter((v,i)=>v>.5&&fireball[i-1]<=.5).length===2,'it pops twice');
 input.gas=1;s.run(1,{input});
 s.me.charge=100;s.race.boost(s.me);s.run(.5,{input});
 assert.ok(s.fx.screen.rush>.8,'boost at '+s.fx.screen.rush);
 // A knock starts a ring on the screen, at the place where it happened.
 const rival=s.race.racers.find(a=>a!==s.me);
 Object.assign(rival,{s:s.me.s+3,x:s.me.x+1.2,vx:0,speed:s.me.speed-15});
 const ring=[];
 s.run(.8,{input,after:()=>ring.push({...s.fx.screen})});
 const seen=ring.filter(r=>r.shock>0);
 assert.ok(seen.length>20&&seen.every((r,i)=>r.shock<1&&Math.abs(r.x)<=1&&Math.abs(r.y)<=1&&(!i||r.shock>seen[i-1].shock)));
 assert.equal(ring.at(-1).shock,0);
});

// The corners of a flame as its shader moves them, and how far they get from the
// middle of the sphere that decides whether it is drawn at all.
function reach({geometry,material}){
 const {position,port,bore}=geometry.attributes,{drive,wave,bend,burst}=material.uniforms,{center}=geometry.boundingSphere,p=new Vector3();
 let most=0;
 for(let i=0;i<position.count;i++){
  const [w,h]=[port.getW(i),bore.getX(i)],r=Math.sqrt(w*h),z=position.getZ(i);
  p.set(port.getX(i),port.getY(i),port.getZ(i));
  if(bore.getZ(i)>.5){
   // The lamp in the mouth turns to the camera, wherever that is.
   p.z+=.1;most=Math.max(most,p.distanceTo(center)+Math.SQRT2*r*(2.1+.9*drive.value.z)+.06);continue;
  }
  const room=(half,wave,bend)=>Math.max(half*drive.value.y*1.55,r*burst.value.y)+wave+.35*Math.abs(bend)+.04;
  p.x+=position.getX(i)*room(w,wave.value.x,bend.value.x)+bend.value.x*z;
  p.y+=position.getY(i)*room(h,wave.value.y,bend.value.y)+bend.value.y*z;
  p.z+=z*Math.max(drive.value.x,burst.value.z>=.01?burst.value.x+burst.value.y*r*1.4:0);
  most=Math.max(most,p.distanceTo(center));
 }
 return most;
}
test('no flame is ever longer than the sphere that decides whether it is drawn',()=>{
 for(const [i,{ship}] of pilots.entries()){
  const body=makeShip(i),{flame}=body.userData,{radius}=flame.geometry.boundingSphere;
  let most=0;
  for(const speed of [0,.5,1])for(const boost of [0,1,fiercest])for(const steer of [-1,0,1])for(let t=0;t<2;t+=.05){
   body.userData.update(t,speed,boost,steer);
   for(const age of [null,.1,.2,.5]){
    if(age!=null)backfire(flame,age,speed);
    most=Math.max(most,reach(flame));
   }
  }
  assert.ok(most<=radius,`${ship} reaches ${most.toFixed(2)} m of ${radius.toFixed(2)}`);
  assert.ok(most>radius*.8,`${ship} has room to spare: ${most.toFixed(2)} m of ${radius.toFixed(2)}`);
 }
 // And in a race where everybody does everything. The hardest kick is a boost that
 // starts while the last one is still burning.
 let kick=0;
 const s=stage().run(4);
 s.run(14,{each(race){mayhem(race);for(const a of race.racers)if(a.boost>0&&Math.round(race.time*120)%53===0){a.charge=100;a.cooldown=0;race.boost(a)}},after(){
  for(const [i,{body}] of s.objects.entries()){
   const {flame}=body.userData;
   assert.ok(reach(flame)<=flame.geometry.boundingSphere.radius,pilots[s.race.racers[i].id].ship);
   const {x}=flame.material.uniforms.drive.value;
   kick=Math.max(kick,x/steady(s.race.racers[i].id,0,1,0).length-1);
  }
 }});
 assert.ok(kick>1,'a boost of '+kick);
});

test('your own Ripple rolls, however many others do at the same moment',()=>{
 // A wave rolls away from its ship in both directions, so the ship is in the middle of
 // all its corners. This is how far the nearest middle is from yours.
 const corners=2*19*14,wave=s=>{
  const {visible,geometry:{attributes:{position},drawRange,index}}=s.mesh('Ripple'),own=s.race.course.at(s.me.s,s.me.x).p;
  let near=Infinity;
  if(visible)for(let w=0;w<drawRange.count/index.count*position.count/corners;w++){
   const middle=new Vector3(),p=new Vector3();
   for(let i=0;i<corners;i++)middle.addScaledVector(p.fromBufferAttribute(position,w*corners+i),1/corners);
   near=Math.min(near,middle.distanceTo(own));
  }
  return near;
 };
 for(let pilot=0;pilot<8;pilot++){
  const s=stage({pilot}).run(2.5);
  // Together on one straight, and then everybody at once.
  for(const [i,a] of s.race.racers.entries()){Object.assign(a,{s:s.race.course.length*.55+(a===s.me?0:14+i*9),x:(i%3-1)*4,speed:70,wait:0,item:'pulse'})}
  s.frame(0);
  for(const a of s.race.racers)s.race.use(a);
  let seen=0;
  s.run(.35,{after(){if(wave(s)<4)seen++}});
  assert.ok(seen>=18,`pilot ${pilot}: in ${seen} of 21 pictures`);
 }
});

test('a ship behind you keeps its trail, and a jump never draws a line across the road',()=>{
 const s=stage().alone(),input={steer:0,gas:1,brake:0,drift:false};
 const rival=s.race.racers.find(a=>a!==s.me),i=s.race.racers.indexOf(rival);
 let gap=-20;
 const hold=(to,pace=60)=>()=>{gap+=Math.max(-pace*step,Math.min(pace*step,to-gap));Object.assign(rival,{s:s.me.s+gap,x:-2.5,vx:0,speed:s.me.speed});s.me.x=0};
 const wakes=s.mesh('Wakes'),row=wakes.geometry.attributes.a0.data,samples=49;
 const first=s.race.racers.slice(0,i).reduce((n,a)=>n+makeShip(a.id).userData.jets.length,0);
 const lane=()=>Array.from({length:samples-1},(_,k)=>row.array.subarray((first*samples+k)*16,(first*samples+k+1)*16)).filter(q=>q[7]>0);
 s.run(1,{input,each:hold(-20)});
 assert.equal(s.objects[i].group.visible,false);
 assert.ok(lane().length>30,'the trail of a hidden ship has '+lane().length+' points');
 // It overtakes, the renderer shows it again, and the trail simply goes on.
 const joined=()=>{
  const points=lane().sort((a,b)=>a[3]-b[3]);
  for(const [k,b] of points.entries())if(k){
   const a=points[k-1];
   assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<4,'a gap in the trail');
  }
  return points.length;
 };
 s.run(.5,{input,each:hold(6)});
 assert.equal(s.objects[i].group.visible,true);
 assert.ok(joined()>40);
 // A sudden jump starts a new trail instead of joining both places.
 gap=70;s.run(.2,{input,each:hold(70)});
 assert.ok(joined()<30);
});

test('a box you cannot take ducks before you touch it, and a Flux leaves it alone',()=>{
 const meet=(item,flux)=>{
  const s=stage({motion:true});
  s.run(.1);
  const box=s.race.layout.find(g=>g.type==='box'&&g.x===0),same=g=>g.s===box.s;
  s.race.layout.forEach((g,k)=>{if(!same(g))s.me.collected.set(k,0)});
  Object.assign(s.me,{item,magnet:flux?4:0,s:box.s-2,x:0});
  s.race.racers.forEach(a=>{if(a!==s.me)a.s=s.me.s-200});
  s.frame(0);
  return s.count('Floating boxes');
 };
 // Three boxes stand in a row; the middle one is right in front of you.
 assert.equal(meet(null),3);
 assert.equal(meet('veil'),2);
 assert.equal(meet('veil',true),0);
});

test('a gate of the Light Relay gives its light away',()=>{
 for(const motion of [true,false])for(const mark of [0,1,2]){
  const s=stage({id:'brisbane',format:'relay',motion}),{relay}=s.race,gate=relay.gates[0];
  s.race.time=8;Object.assign(s.me,{s:gate.s+1,x:gate.x,speed:70});
  s.frame(0);s.frame(0);s.frame(0);s.frame(0);
  const quiet=s.count('Rings');
  relay.marks.push(mark);if(mark)relay.streak=1;
  s.frame(0);
  s.race.time+=.45;s.frame(.45);
  const rings=Array.from({length:s.count('Rings')},(_,k)=>s.row('Rings',k)),stars=rings.filter(r=>Math.floor(r[11])===shapes.star).length;
  assert.equal(quiet,0);
  if(!motion)assert.deepEqual([rings.length,stars],mark?[1,mark===2?1:0]:[0,0],'still, mark '+mark);
  else assert.deepEqual([rings.length>0,stars],[!!mark||rings.length>0,mark===2?1:0],'mark '+mark);
 }
});
