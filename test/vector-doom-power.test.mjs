// Highway to Doom: dangerous things light up when they are used (doom-power.mjs). Which stone is
// lit where, that everything is dark again afterwards, that eyes burn only round a blow, what the
// light costs, that reduced motion holds still, and that a jump finds the same light as a ride.
import assert from 'node:assert/strict';
import test from 'node:test';
import {Color,DirectionalLight,FogExp2,Group,HemisphereLight,Mesh,MeshBasicMaterial,PerspectiveCamera,PlaneGeometry,Scene,Vector3} from '../vector-tide/three.mjs';
import {createDoomVisit} from '../vector-tide/doom-visit.mjs';
import {battleground} from '../vector-tide/war-ground.mjs';
import {raise} from '../vector-tide/war.mjs';
import {rand} from '../vector-tide/tracks.mjs';
import * as power from '../vector-tide/doom-power.mjs';
import * as diver from '../vector-tide/field-diver.mjs';
import {map} from '../vector-tide/doom-reels-map.mjs';

const {stonesAt,stoneWake,handStonesAt,handWake,restoredAt,restoreWake,axeEyes,stormEyes,lineBlows,stormBlows,fieldBlows,relayCatches,blow,flicker,breathe}=power;

test('the stones wake one after another, purple first and the large one last, and are dark again afterwards',()=>{
 for(const [name,at,wake,gap,after] of [['his hand on the first lap',stonesAt,stoneWake,.0003,.634],
  ['the green giant’s hand',restoredAt,restoreWake,.0004,1.2410],['the last hand',handStonesAt,handWake,.0003,1.858]]){
  assert.ok(at(wake[0]-.0002).every(w=>w===0),name+': all asleep before the first');
  for(let i=0;i<6;i++){
   const lit=at(wake[i]+gap);
   assert.ok(lit[i]>.99,`${name}: stone ${i} awake at ${(wake[i]+gap).toFixed(5)}`);
   if(i<5)assert.equal(lit[i+1],0,`${name}: stone ${i+1} still asleep then`);
   for(let j=0;j<i;j++)assert.ok(lit[j]>.99,`${name}: stone ${j} stays awake`);
  }
  assert.ok(at(after).every(w=>w===0),name+': all dark again at '+after);
 }
 // Purple is the first socket, the large one in the middle the last.
 assert.ok(stoneWake.every((p,i)=>!i||p>stoneWake[i-1]));
 assert.deepEqual(stoneWake.map(p=>+p.toFixed(5)),[.62185,.62253,.62322,.6239,.62459,.62527]);
 assert.ok(Math.abs(handWake[0]-1.84148)<1e-6&&Math.abs(handWake[5]-1.8461)<1e-6);
});

test('eyes burn only from half a second before a blow to a second after it',()=>{
 const {parry}=lineBlows;
 for(let S=0;S<20;S+=.01){
  const near=S>=parry-.5&&S<=parry+1;
  if(!near)assert.equal(axeEyes(S),0,'the axe-holder’s eyes at '+S.toFixed(2));
 }
 assert.ok(axeEyes(parry)>.9&&axeEyes(parry-.25)>0&&axeEyes(parry+.9)>0);
 // The storm: from the catch to the moment he walks on.
 assert.equal(stormEyes(stormBlows.caught-.31),0);assert.equal(stormEyes(45.91),0);
 assert.ok(stormEyes(stormBlows.answer)>.5);
 // With reduced motion the same window, one steady level.
 assert.equal(axeEyes(parry-.4,true),.7);assert.equal(axeEyes(parry+1.1,true),0);
});

test('every blow gathers, peaks on the blow and is gone soon after; no more than three in a second',()=>{
 for(const at of [10,48.22]){
  assert.equal(blow(at-.51,at),0);assert.ok(blow(at-.25,at)<blow(at-.05,at));
  assert.ok(blow(at,at)>.99);assert.ok(blow(at+.5,at)<blow(at+.1,at));assert.equal(blow(at+1.01,at),0);
 }
 for(const list of [fieldBlows,relayCatches,Object.values(lineBlows),[stormBlows.caught,stormBlows.answer,stormBlows.last]]){
  const sorted=[...list].sort((a,b)=>a-b);
  for(let i=3;i<sorted.length;i++)assert.ok(sorted[i]-sorted[i-3]>=1,'four blows within a second: '+sorted.join(', '));
 }
 // Reduced motion: no flicker, a breath that holds still.
 assert.equal(flicker(0,3),0);assert.equal(breathe(0),.8);
});

test('a blow placed on the road gathers on the road’s clock: nothing jumps where its window opens',()=>{
 const {titanFlare,titanBlow,runwayLight,runwayBlow}=power;
 // The giant's flare gathers over .0022 of the road, about .35 s: the same shape as a blow of .35 s on the clock.
 for(let u=0;u<=1;u+=.01){
  const road=titanFlare(titanBlow-.0022*(1-u)),clock=blow(10-.35*(1-u),10,.35);
  assert.ok(Math.abs(road-clock)<.01,`at ${u.toFixed(2)} of the way: ${road.toFixed(3)} on the road, ${clock.toFixed(3)} on the clock`);
 }
 assert.ok(titanFlare(titanBlow-.0022+1e-6)<.01,'it opens dark');
 assert.ok(titanFlare(titanBlow)>.99,'and is full on the blow');
 // The palm on the runway grows from the size it had.
 const site=new Group(),light=runwayLight(site),points=site.children[0],spot=new Vector3();
 const palm=d=>{light(1,d,{palm:spot,chest:spot,wind:1});return points.geometry.attributes.size.getX(0)};
 const open=runwayBlow-.0031;
 assert.ok(Math.abs(palm(open+1e-6)-palm(open-1e-6))<.05,`${palm(open-1e-6)} → ${palm(open+1e-6)}`);
 assert.ok(palm(runwayBlow)>8.9);
});

test('the diver’s blow stays at S 32.1, and his lamps are brightest on it',()=>{
 assert.equal(diver.hit,32.1);assert.equal(diver.q,1.532);
 assert.equal(diver.diverLight(diver.hit-.03).burst,0);
 assert.ok(diver.diverLight(diver.hit+.03).burst>.9);
 const own=()=>({ring:new Float32Array(7),beam:0,cells:new Float32Array(5),burst:0});
 const before=diver.diverLight(diver.hit-3.5,own()),on=diver.diverLight(diver.hit+.05,own());
 assert.ok(before.ring.every(w=>w===0)&&before.beam===0,'dark before he draws back');
 assert.ok(on.ring.every(w=>w>.5)&&on.beam>1,'all lamps and the lens on the blow');
 assert.ok(diver.diverLight(diver.hit+6).burst<.01);
});

// --- in the whole ride ---------------------------------------------------------------------------

const course=createDoomVisit(),length=course.length,field=raise(battleground(course),length),{clock}=field;
const pen=new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>pen})};
const group=new Group(),scene=new Scene(),sky=Object.fromEntries(['topColor','midColor','sunColor','seaColor','haze'].map(id=>[id,{value:new Color(0x506070)}]));
{
 const road=new Group(),posts=new Group(),deck=new Mesh(new PlaneGeometry(),new MeshBasicMaterial());
 deck.name='Race deck';posts.name='Road markers';road.add(deck);sky.dark={value:0};
 scene.fog=new FogExp2(0x334455,.0018);scene.add(new DirectionalLight(),new HemisphereLight(),road,posts,group);
}
const draw=course.scenery({course,group,scene,sky,camera:new PerspectiveCamera(60,16/9,1,1100),random:rand(course.seed)});
const show=(p,t)=>{draw(t,1/60,{s:p*length});group.updateMatrixWorld(true)};
const ours=['The six wait','Arcs on the hammer','Chest and palm on the runway','Stones awake','The stones on his hand','Light on the line','Lightning on the axe',
 'The glove changes hands','Lamps of Bellows Nine','Light of the storm on him','Lightning stays on him','The purple stone in his guard','His armour in flight','His own stones'];
const lights=[];group.traverse(o=>{if(ours.includes(o.name))lights.push(o)});
const seen=node=>{for(let o=node;o;o=o.parent)if(!o.visible)return false;return true};
// What of ours is drawn now: draws and triangles (an arc is a ribbon; a halo is a point).
function cost(){
 let draws=0,triangles=0,points=0;
 for(const o of lights){
  if(!seen(o))continue;
  if(o.isPoints){const n=o.geometry.drawRange.count;if(n>0){draws++;points+=n}}
  else if(o.geometry.instanceCount>0){draws++;triangles+=o.geometry.index.count/3*o.geometry.instanceCount}
 }
 return {draws,triangles,points};
}
// The light of this moment, as numbers.
function picture(){
 const out=[];
 for(const o of lights){
  if(!seen(o)){out.push(o.name+' hidden');continue}
  if(o.isPoints){const n=o.geometry.drawRange.count;out.push(o.name,n);for(const key of ['position','color','size'])out.push(...o.geometry.attributes[key].array.slice(0,n*o.geometry.attributes[key].itemSize).map(x=>+x.toFixed(4)))}
  else out.push(o.name,o.geometry.instanceCount);
 }
 return out;
}
// Every scene of the brief, by place on the road.
const scenes=[['1 · six on the street',.0031,.04],['2 · the runway',.384,.39],['3 · the stones',.604,.634],['4 · the green giant',1.2197,1.2558],
 ['5 · three against one',1.329,1.3808],['6 · the glove changes hands',1.4392,1.4787],['7 · Bellows Nine',1.4998,1.5228],['8 · the storm',1.5472,1.5995],
 ['9 · the field',1.6204,1.6616],['10 · the last flight',1.679,1.858]];

test('all fourteen lights are in the ride, and each scene stays within four draws and 3,000 triangles',t=>{
 assert.equal(new Set(lights.map(o=>o.name)).size,ours.length,'found: '+lights.map(o=>o.name).join(', '));
 let worst={draws:0,triangles:0,points:0,at:0};
 for(const [name,from,to] of scenes){
  let most={draws:0,triangles:0,points:0};
  for(let p=from;p<to;p+=(to-from)/240){
   show(p,160*p);const c=cost();
   assert.ok(c.draws<=4,`${name} at ${p.toFixed(5)}: ${c.draws} draws`);
   assert.ok(c.triangles<=3000,`${name} at ${p.toFixed(5)}: ${c.triangles} triangles`);
   most={draws:Math.max(most.draws,c.draws),triangles:Math.max(most.triangles,c.triangles),points:Math.max(most.points,c.points)};
   if(c.draws>worst.draws||c.draws===worst.draws&&c.triangles>worst.triangles)worst={...c,at:p};
  }
  t.diagnostic(`${name}: at most ${most.draws} draws, ${most.triangles} triangles, ${most.points} points`);
 }
 t.diagnostic(`heaviest at p ${worst.at.toFixed(4)}: ${worst.draws} draws, ${worst.triangles} triangles, ${worst.points} points`);
});

test('a jump finds the same light as a ride there, also after a step back',()=>{
 const marks=[.0102,.3866,.6219,.6258,1.2318,1.3407,1.4427,1.5143,1.5736,1.6351,1.8432,1.8466];
 const rode=marks.map(p=>{show(p-.0004,160*(p-.0004));show(p,160*p);return picture()});
 for(const i of [5,0,11,3,8,1,10,2,7,4,9,6]){show(marks[(i+4)%marks.length],1);show(marks[i],160*marks[i]);assert.deepEqual(picture(),rode[i],'at '+marks[i])}
});

test('with reduced motion nothing crawls or flickers: one place, one steady picture',()=>{
 for(const [name,from,to] of scenes){
  for(let p=from;p<to;p+=(to-from)/40){
   show(p,0);const first=picture();
   for(const o of lights)if(!o.isPoints&&seen(o))assert.equal(o.geometry.instanceCount,0,`${name}: ${o.name} crawls at ${p.toFixed(4)}`);
   show(from+(to-from)*.5,0);show(p,0);
   assert.deepEqual(picture(),first,`${name}: the same picture at ${p.toFixed(4)}`);
  }
 }
});

// The second of the ride at a place on the road, as the score is cut to it.
const second=p=>{
 const r=map.road;let i=0;
 while(i<r.length-4&&r[i+2]<p)i+=2;
 return r[i+1]+(p-r[i])/(r[i+2]-r[i])*(r[i+3]-r[i+1]);
};
// How much light a halo throws: its brightest channel times its area.
function glow(o){
 if(!seen(o)||!o.isPoints)return 0;
 const {color,size}=o.geometry.attributes,n=o.geometry.drawRange.count;
 let sum=0;
 for(let i=0;i<n;i++)sum+=Math.max(color.getX(i),color.getY(i),color.getZ(i))*size.getX(i)**2;
 return sum;
}
test('with reduced motion no light flashes, place after place through every blow of every light',t=>{
 // A flash: a light rises and falls again (or dips and comes back) by a quarter of its brightest
 // within a third of a second of the ride. Less is a light gathering and dying with its blow, the
 // same in both versions: the green giant's last stone and veins swell 15% and fade over 0.34 s.
 // A step of .00005 laps is under a hundredth of a second.
 const step=.00005,found=[];
 let checked=0;
 for(const [name,from,to] of scenes){
  const series=lights.filter(o=>o.isPoints).map(o=>({o,v:[]})),when=[];
  for(let p=from;p<to;p+=step){show(p,0);when.push(second(p));for(const s of series)s.v.push(glow(s.o))}
  for(const {o,v} of series){
   const top=Math.max(...v);if(top<.01)continue;
   const tenth=top*.25;checked++;
   flash:for(let i=1;i<v.length-1;i++)for(const sign of [1,-1]){
    // The last place before i a tenth away on the same side, and the first after it.
    let j=i-1,k=i+1;
    while(j>=0&&when[i]-when[j]<=1/3&&sign*(v[i]-v[j])<tenth)j--;
    while(k<v.length&&when[k]-when[i]<=1/3&&sign*(v[i]-v[k])<tenth)k++;
    if(j>=0&&k<v.length&&when[k]-when[j]<=1/3){found.push(`${name}: ${o.name} ${sign>0?'flashes':'dips'} at p ${(from+i*step).toFixed(5)} (${v[j].toFixed(2)} → ${v[i].toFixed(2)} → ${v[k].toFixed(2)})`);break flash}
   }
  }
 }
 t.diagnostic(`${checked} lights looked at`);
 assert.deepEqual(found,[]);
});

test('once its scene is over, every light of ours is out',()=>{
 for(const p of [.05,.42,1.27,1.9,2.05]){show(p,160*p);assert.equal(cost().draws,0,'at '+p)}
 // While the giant is still there after the snap, his stones only glow in their settings.
 show(.64,102.4);
 const stones=lights.find(o=>o.name==='Stones awake'),glow=stones.geometry.attributes.color.array;
 assert.ok(Array.from(glow.slice(0,18)).every(x=>x<.2),'asleep after the snap: '+Array.from(glow.slice(0,18)).map(x=>x.toFixed(2)));
});

// --- the air -------------------------------------------------------------------------------------

test('the water on the runway sees the air of this very moment, also right after a jump into the dust or out of it',()=>{
 const wet=group.getObjectByName('Wet concrete').material.uniforms.thick,thick=()=>Math.max(0,scene.fog.density-.0026);
 for(const from of [.2,.3458,.37])for(const p of [.34577,.35,.36,.37]){
  show(from,1);show(p,1);
  assert.equal(wet.value,thick(),`at ${p}, coming from ${from}`);
 }
 show(.34577,1);assert.ok(wet.value>.05,'nothing mirrors in the thick of it: '+wet.value);
 show(.37,1);assert.equal(wet.value,0);
});
