// Those who came to watch. A whole stand is one draw, and nobody in it costs a
// line of JavaScript: the graphics card moves every arm from the time, the mood
// and where the ship is. Heads follow the ship, and a wave runs along with it.
//
//   const crowd=fans(parent,seats,{kind:'people',hat:'cap',held:'flag',colors:[…]})
//   crowd.set(time,{ship:-20,near:1,mood:.4,joy:0})
//
// A seat is {at:[x,y,z],yaw,along,away,size}. `along` is its place on the road in
// metres and `away` its distance from the middle of it, below zero on the right.
// Optional: `role` 0–1 (below `hold` they hold something up, above that they cheer,
// then clap, then film) and `color` for what they hold.
// mood 0–1 is how loud they are, joy 0–1 makes everybody jump.
//
// The build is the one of crowd.mjs: 1.8 tall, on y=0, facing +Z, left is +X.
// Numbers are lit and hex strings glow, as in every Section.
import * as T from './three.mjs'
import { Section, TAU } from './city-geometry.mjs'
import { rand } from './tracks.mjs'
import { glowValue, tune } from './tune.mjs'
import { noShadow } from './unmake.mjs'

const { sin, cos, floor, min, max, ceil } = Math
const white=0xffffff
// The joints a part can hang on, as the shader counts them.
const joints={legs:0,torso:1,head:2,armL:3,armR:4,held:5,phone:6}

const box=(w0,d0,w1,d1,y0,y1,z=0)=>[[w0,d0,y0],[w1,d1,y1]].map(([w,d,y])=>[[-w,y,z-d],[w,y,z-d],[w,y,z+d],[-w,y,z+d]])
const ring=(n,r,y,z=0,flat=1,x=0)=>Array.from({length:n},(_,i)=>{ const a=-(i+.5)/n*TAU; return [x+r*sin(a),y,z+r*flat*cos(a)] })
// Open sleeves of rings, closed at the top only: nobody sees them from below.
function shell(s,tone,rings,cap=true) {
  for(let i=1;i<rings.length;i++)s.hull(Array.isArray(tone)?tone[i-1]:tone,rings[i-1],rings[i],false)
  const top=rings.at(-1), last=Array.isArray(tone)?tone.at(-1):tone
  if(cap)for(let i=1;i<top.length-1;i++)s.face(last,top[0],top[i+1],top[i])
}
const flat=(s,tone,points)=>{ for(let i=1;i<points.length-1;i++)s.face(tone,points[0],points[i],points[i+1]) }
// A bib: rows of [height, half its width, how far out], bent where the body bends.
const bib=(s,tone,rows)=>{ for(let i=1;i<rows.length;i++) { const [[y,w,z],[v,h,o]]=[rows[i-1],rows[i]]; s.face(tone,[-w,y,z],[w,y,z],[h,v,o],[-h,v,o]) } }
const disc=(s,tone,x,y,z,r,n=6)=>flat(s,tone,Array.from({length:n},(_,i)=>[x+r*cos(i/n*TAU),y+r*sin(i/n*TAU),z]))

// Hats and hair. Each fan wears one of the variants a kind offers.
const hats={
  short:s=>shell(s,0x2c1d24,[ring(5,.125,1.62,-.02),ring(5,.13,1.7,-.02),ring(5,.07,1.79,-.02)]),
  long:s=>{ shell(s,0x6b3a2a,[ring(5,.125,1.62,-.02),ring(5,.13,1.7,-.02),ring(5,.07,1.79,-.02)]); s.hull(0x6b3a2a,...box(.1,.03,.12,.05,1.34,1.68,-.09),false) },
  fair:s=>shell(s,0xd9a35c,[ring(5,.13,1.58,-.02),ring(5,.135,1.7,-.02),ring(5,.07,1.8,-.02)]),
  cap:s=>{ shell(s,white,[ring(5,.135,1.66,-.012),ring(5,.128,1.74,-.012),ring(5,.06,1.81,-.012)]); s.face(white,[-.1,1.675,.08],[.1,1.675,.08],[.075,1.655,.25],[-.075,1.655,.25]) },
  straw:s=>{ shell(s,0xf0cf86,[ring(7,.3,1.67),ring(7,.13,1.71),ring(7,.11,1.82)]) },
  helmet:s=>{ shell(s,0xffcf3a,[ring(6,.175,1.64),ring(6,.15,1.68),ring(6,.12,1.78),ring(6,.05,1.84)]); s.face('#fff3c4',[-.035,1.7,.16],[.035,1.7,.16],[.035,1.76,.14],[-.035,1.76,.14]) },
  bowler:s=>shell(s,0x2b2440,[ring(7,.2,1.68),ring(7,.13,1.7),ring(7,.13,1.8),ring(7,.07,1.86)]),
  leaf:s=>{ shell(s,0x3fae5c,[ring(5,.17,1.63),ring(5,.09,1.8),ring(5,.015,2.0,-.05)]); s.beam(0x2c7d49,[0,2,-.05],[.05,2.09,-.09],.02) },
  hood:s=>shell(s,white,[ring(6,.15,1.44,-.015),ring(6,.155,1.66,-.03),ring(6,.03,1.88,-.07)]),
  beanie:s=>{ shell(s,white,[ring(5,.135,1.64,-.012),ring(5,.13,1.74,-.012),ring(5,.06,1.83,-.012)]); s.block(0xfff4e0,0,1.86,-.012,.07,.07,.07) },
  wrap:s=>shell(s,white,[ring(6,.13,1.64,-.02),ring(6,.165,1.74,-.03),ring(6,.11,1.86,-.05)])
}

const sleeve=(part,side,dye=1)=>{
  const k=side==='L'?1:-1, r=(size,x,y,z)=>ring(3,size,y,z,1,x)
  part('arm'+side,s=>s.hull(white,r(.046,k*.25,1.13,-.02),r(.062,k*.21,1.43,0),false),{dye})
  part('arm'+side,s=>shell(s,white,[r(.028,k*.225,.86,.12),r(.044,k*.25,1.14,-.02)],false),{dye:3})
}
function people(part,{hat='short',coat=false}) {
  part('legs',s=>s.hull(white,...box(.125,.075,.135,.085,.2,1),false),{dye:2})
  part('torso',s=>{
    s.hull(white,...box(coat?.235:.175,coat?.16:.128,.2,.12,coat?.6:.86,1.3),false)
    shell(s,white,box(.2,.12,.075,.06,1.3,1.47))
  },{dye:1})
  part('head',s=>{ shell(s,white,[ring(5,.075,1.5,.02),ring(5,.12,1.6,.012),ring(5,.112,1.72,.008)],false); s.face(white,[-.022,1.59,.11],[.022,1.59,.11],[0,1.645,.145]) },{dye:3})
  for(const side of ['L','R'])sleeve(part,side)
  // The hat of the place, and every third fan came without one.
  const named=[hat,hat,hat==='short'?'long':'short']
  if(hat==='short')named[1]='fair'
  named.forEach((name,i)=>part('head',hats[name],{dye:['cap','hood','beanie','wrap'].includes(name)?1:0,only:i+1}))
}
// Round little machines with a screen for a face.
function robots(part) {
  part('legs',s=>shell(s,0x39415f,[ring(5,.14,.2),ring(5,.09,.75)],false))
  part('torso',s=>shell(s,white,[ring(6,.12,.72),ring(6,.22,.98),ring(6,.2,1.25),ring(6,.08,1.36)]),{dye:1})
  part('torso',s=>disc(s,'#fff2b8',0,1.08,.2,.05,5))
  part('head',s=>{ shell(s,white,[ring(6,.13,1.36,0,.8),ring(6,.21,1.46,0,.8),ring(6,.2,1.68,0,.8),ring(6,.1,1.78,0,.8)]) },{dye:1})
  part('head',s=>s.face(0x121a34,[-.15,1.45,.158],[.15,1.45,.158],[.15,1.68,.152],[-.15,1.68,.152]))
  // Three moods for the same screen.
  part('head',s=>{ for(const k of [-1,1])s.face('#8ff9ff',[k*.075-.022,1.53,.166],[k*.075+.022,1.53,.166],[k*.075+.022,1.63,.163],[k*.075-.022,1.63,.163]) },{only:1})
  part('head',s=>{ for(const k of [-1,1]) { s.face('#ffe27a',[k*.075-.04,1.55,.166],[k*.075,1.605,.166],[k*.075,1.635,.164],[k*.075-.04,1.58,.166]); s.face('#ffe27a',[k*.075,1.605,.166],[k*.075+.04,1.55,.166],[k*.075+.04,1.58,.166],[k*.075,1.635,.164]) } },{only:2})
  part('head',s=>{ for(const k of [-1,1])disc(s,'#ff9ad6',k*.075,1.58,.166,.034,5) },{only:3})
  part('head',s=>{ s.beam(0x7f8bb3,[0,1.77,0],[0,1.94,0],.022); s.block('#ffb545',0,1.97,0,.06,.06,.06) })
  for(const [side,k] of [['L',1],['R',-1]]) {
    part('arm'+side,s=>s.beam(0x8f9bc4,[k*.21,1.24,0],[k*.29,1.02,.02],.05),{})
    part('arm'+side,s=>s.beam(white,[k*.29,1.04,.02],[k*.27,.82,.12],.085),{dye:1})
  }
}
// Ears first. They bounce a moment after the rest.
function rabbits(part) {
  part('legs',s=>shell(s,white,[ring(5,.17,.25),ring(5,.19,.72)],false),{dye:3})
  part('torso',s=>shell(s,white,[ring(5,.265,.56),ring(5,.25,.95),ring(5,.1,1.3)]),{dye:1})
  part('head',s=>shell(s,white,[ring(6,.1,1.26),ring(6,.21,1.42),ring(6,.19,1.6),ring(6,.08,1.7)]),{dye:3})
  part('head',s=>{ for(const k of [-1,1])disc(s,0x2a1c3c,k*.085,1.5,.195,.03,5); s.face(0xff8fb4,[-.025,1.44,.212],[.025,1.44,.212],[0,1.41,.212]) })
  for(const [k,only] of [[-1,0],[1,1],[1,2]]) {
    part('head',s=>shell(s,white,[ring(4,.045,1.66,0,.6,k*.09),ring(4,.07,1.88,0,.6,k*.11),ring(4,.02,2.12,0,.6,k*.13)]),{dye:3,only,wag:1})
    part('head',s=>s.face(0xffa9c6,[k*.09-.02,1.7,.032],[k*.09+.025,1.7,.032],[k*.12+.02,1.92,.044],[k*.12-.03,1.92,.044]),{only,wag:1})
  }
  // One in three has a folded ear.
  part('head',s=>{ s.hull(white,...box(.04,.03,.06,.04,1.66,1.86),false); s.beam(white,[.12,1.85,0],[.28,1.68,.02],.07,.05) },{dye:3,only:3})
  for(const [side,k] of [['L',1],['R',-1]])part('arm'+side,s=>s.beam(white,[k*.2,1.2,0],[k*.24,.86,.14],.09),{dye:1})
}
// They have stood here longer than the road has.
function cacti(part) {
  part('legs',s=>shell(s,0x2f9a63,[ring(7,.2,.1),ring(7,.24,.9)],false))
  part('torso',s=>shell(s,0x37ab6d,[ring(7,.24,.88),ring(7,.25,1.3)],false))
  part('torso',s=>{ for(let i=0;i<4;i++)s.face(0x8ff0b4,[-.12+.08*i-.008,.3,.245],[-.12+.08*i+.008,.3,.245],[-.12+.08*i+.008,1.25,.255],[-.12+.08*i-.008,1.25,.255]) })
  part('head',s=>shell(s,0x37ab6d,[ring(7,.25,1.28),ring(7,.23,1.6),ring(7,.12,1.76)]))
  part('head',s=>{ for(const k of [-1,1])s.face(0x1c2030,[k*.09-.07,1.47,.238],[k*.09+.07,1.47,.238],[k*.09+.075,1.56,.232],[k*.09-.075,1.56,.232]); s.face(0x1c2030,[-.03,1.53,.24],[.03,1.53,.24],[.03,1.55,.238],[-.03,1.55,.238]) },{only:1})
  part('head',s=>{ for(const k of [-1,1])disc(s,0x1c2030,k*.08,1.5,.238,.028,5); disc(s,0xe8604c,0,1.4,.246,.04,5) },{only:2})
  part('head',s=>{ for(const k of [-1,1])disc(s,0x1c2030,k*.08,1.5,.238,.028,5) },{only:3})
  part('head',s=>shell(s,0xf0cf86,[ring(7,.36,1.69),ring(7,.17,1.72),ring(7,.13,1.9)]),{only:1})
  part('head',s=>{ for(let i=0;i<5;i++) { const a=i/5*TAU; s.face(0xff5f9e,[0,1.79,0],[.14*cos(a-.4),1.84,.14*sin(a-.4)],[.17*cos(a),1.88,.17*sin(a)],[.14*cos(a+.4),1.84,.14*sin(a+.4)]) } s.block(0xffd84a,0,1.84,0,.07,.05,.07) },{only:2})
  for(const [side,k] of [['L',1],['R',-1]])part('arm'+side,s=>{ s.beam(0x2f9a63,[k*.2,1.12,0],[k*.44,1.1,0],.15); s.beam(0x37ab6d,[k*.43,1.05,0],[k*.45,1.46,0],.16) })
}
// Upright, in evening dress, with a scarf.
function penguins(part) {
  part('legs',s=>{ shell(s,0x232c4d,[ring(6,.24,.12),ring(6,.27,.74)],false); bib(s,0xf7f9ff,[[.24,.1,.23],[.74,.15,.255]]) })
  part('torso',s=>{ shell(s,0x232c4d,[ring(6,.285,.66),ring(6,.24,1.2),ring(6,.14,1.34)],false); bib(s,0xf7f9ff,[[.655,.15,.27],[1.2,.11,.23]]) })
  part('legs',s=>{ for(const k of [-1,1])s.face(0xffa62b,[k*.04,.1,.16],[k*.2,.1,.16],[k*.21,.08,.36],[k*.05,.08,.36]) })
  part('head',s=>shell(s,0x232c4d,[ring(6,.14,1.3),ring(6,.18,1.46),ring(6,.15,1.62),ring(6,.05,1.7)]))
  part('head',s=>{ for(const k of [-1,1])disc(s,0xf7f9ff,k*.075,1.5,.158,.055,6); for(const k of [-1,1])disc(s,0x10142a,k*.07,1.505,.166,.024,5)
    s.face(0xffa62b,[-.05,1.43,.155],[.05,1.43,.155],[0,1.41,.3]); s.face(0xffc25c,[-.05,1.43,.155],[0,1.47,.16],[0,1.41,.3]); s.face(0xffc25c,[.05,1.43,.155],[0,1.41,.3],[0,1.47,.16]) })
  part('torso',s=>{ shell(s,white,[ring(6,.19,1.24),ring(6,.2,1.36)],false); s.hull(white,...box(.05,.03,.06,.03,.92,1.28,.24),false) },{dye:1})
  part('head',hats.beanie,{dye:1,only:1})
  for(const [side,k] of [['L',1],['R',-1]])part('arm'+side,s=>s.hull(0x2f3a63,[[k*.3-.03,.72,-.05],[k*.3+.03,.72,-.05],[k*.3+.03,.72,.05],[k*.3-.03,.72,.05]],[[k*.21-.04,1.26,-.1],[k*.21+.04,1.26,-.1],[k*.21+.04,1.26,.1],[k*.21-.04,1.26,.1]]))
}
// The regulars of the upper air. They came by themselves.
function birds(part) {
  part('legs',s=>{ for(const k of [-1,1])s.beam(0xffa62b,[k*.09,.1,0],[k*.09,.6,0],.035) })
  part('torso',s=>shell(s,white,[ring(6,.1,.5),ring(6,.27,.78),ring(6,.24,1.12),ring(6,.12,1.32)],false),{dye:1})
  part('torso',s=>bib(s,0xfff6e6,[[.6,.07,.17],[.78,.13,.25],[1.12,.1,.222]]))
  part('torso',s=>s.face(white,[-.09,.7,-.2],[.09,.7,-.2],[.14,.5,-.55],[-.14,.5,-.55]),{dye:2})
  part('head',s=>shell(s,white,[ring(6,.12,1.28),ring(6,.18,1.44),ring(6,.15,1.62),ring(6,.05,1.7)]),{dye:1})
  part('head',s=>{ s.hull(0xffb52e,[[-.05,1.42,.14],[.05,1.42,.14],[.05,1.42,.16],[-.05,1.42,.16]],[[-.045,1.5,.15],[.045,1.5,.15],[.045,1.5,.17],[-.045,1.5,.17]]); s.face(0xffb52e,[-.05,1.42,.15],[.05,1.42,.15],[0,1.4,.34]); s.face(0xffd06a,[-.045,1.5,.16],[0,1.4,.34],[.045,1.5,.16]) })
  part('head',s=>{ for(const k of [-1,1]) { disc(s,0x6b3f2a,k*.08,1.55,.158,.068,6); disc(s,'#bdf4ff',k*.08,1.55,.166,.046,6) } },{only:1})
  part('head',s=>{ for(const k of [-1,1])disc(s,0x221a30,k*.08,1.54,.162,.03,5) },{only:2})
  part('head',s=>{ for(const k of [-1,1])disc(s,0x221a30,k*.08,1.54,.162,.03,5); s.face(white,[-.02,1.66,0],[.02,1.66,0],[.03,1.9,-.1],[-.01,1.86,-.06]) },{dye:0,only:3})
  part('head',s=>shell(s,0x7a4a30,[ring(6,.185,1.58,-.02),ring(6,.16,1.68,-.02),ring(6,.05,1.76,-.02)]),{only:1})
  for(const [side,k] of [['L',1],['R',-1]])part('arm'+side,s=>{ s.face(white,[k*.22,1.22,.05],[k*.3,.66,.08],[k*.36,.62,-.12],[k*.24,1.2,-.12]); s.face(white,[k*.36,.62,-.12],[k*.3,.66,.08],[k*.4,.44,-.04]) },{dye:2})
}
// Seats below the waves are given by the row.
function fish(part) {
  part('legs',s=>{ shell(s,white,[ring(6,.05,.42,0,.6),ring(6,.2,.85,0,.7)],false); s.face(white,[0,.46,0],[-.3,.1,-.02],[-.05,.3,.02]); s.face(white,[0,.46,0],[.05,.3,.02],[.3,.1,-.02]) },{dye:1})
  part('torso',s=>shell(s,white,[ring(6,.2,.83,0,.7),ring(6,.27,1.2,0,.75)],false),{dye:1})
  part('torso',s=>{ for(const y of [.82,1.02])s.hull(white,ring(6,.225+.05*(y-.82)*5,y,0,.74),ring(6,.24+.05*(y-.82)*5,y+.07,0,.75),false) },{dye:2})
  part('head',s=>shell(s,white,[ring(6,.27,1.18,0,.75),ring(6,.24,1.5,0,.78),ring(6,.1,1.72,0,.8)]),{dye:1})
  part('head',s=>{ for(const k of [-1,1]) { disc(s,0xfffbe8,k*.13,1.47,.19,.075,7); disc(s,0x141a30,k*.12,1.47,.2,.034,5) } flat(s,0xff8a8a,[[-.07,1.27,.215],[.07,1.27,.215],[.05,1.32,.215],[-.05,1.32,.215]]) })
  part('head',s=>s.face(white,[0,1.4,-.2],[0,1.3,-.34],[0,1.92,-.12],[0,1.7,0]),{dye:2,only:1,wag:1})
  part('head',s=>{ s.beam(0x2b4a66,[0,1.7,0],[0,2.02,.16],.02); s.block('#c8fff0',0,2.02,.2,.09,.09,.09) },{only:2,wag:1})
  part('head',s=>{ for(let i=-1;i<2;i++)s.face(white,[i*.07-.03,1.68,0],[i*.07+.03,1.68,0],[i*.13,1.94-.04*Math.abs(i),-.02]) },{dye:2,only:3,wag:1})
  for(const [side,k] of [['L',1],['R',-1]])part('arm'+side,s=>{ s.face(white,[k*.22,1.2,.02],[k*.24,1.0,.04],[k*.44,.72,.1],[k*.42,.98,.02]); },{dye:2})
}
// Someone has to applaud out here.
function stars(part) {
  const point=(a,r,z)=>[r*sin(a),1.05+r*cos(a),z], face=(s,i,z)=>s.face(white,[0,1.05,z*1.9],point((i-.5)/5*TAU,.27,z),point(i/5*TAU,.62,0))
  const arm=(s,i)=>{ for(const z of [.1,-.1]) { face(s,i,z); s.face(white,[0,1.05,z*1.9],point(i/5*TAU,.62,0),point((i+.5)/5*TAU,.27,z)) } }
  part('torso',s=>{ arm(s,0); arm(s,2); arm(s,3) },{dye:1})
  part('armL',s=>arm(s,1),{dye:1})
  part('armR',s=>arm(s,4),{dye:1})
  part('torso',s=>{ for(const k of [-1,1])disc(s,0x2a1840,k*.085,1.1,.2,.034,6); s.face(0x2a1840,[-.05,.98,.2],[.05,.98,.2],[.03,.95,.2],[-.03,.95,.2]) })
  part('torso',s=>{ for(const k of [-1,1])disc(s,'#ffb3dc',k*.15,1.02,.19,.03,5) })
}
const kinds={people,robots,rabbits,cacti,penguins,birds,fish,stars}
// How far each kind can lift its arms, and how much of the head turn is the neck.
const reach={people:1,robots:1,rabbits:.92,cacti:.16,penguins:.8,birds:.95,fish:.7,stars:.3}

// What they brought. It points out of the right hand, away from the elbow.
const hand=[-.225,.86,.12]
const things={
  none(){},
  // A pole with a cloth of two colours. `wave` is how far a corner can swing.
  flag(part) {
    const [x,y,z]=hand
    part('held',s=>s.beam(0xf4eee0,[x,y+.12,z-.06],[x,y-1.02,z+.42],.024))
    const at=(u,v)=>[x-.62*u,y-.98+.44*v,z+.41-.17*v]
    for(const [i,dye] of [[0,4],[1,0]])for(let j=0;j<3;j++)part('held',s=>s.face(dye?white:0xfff4e0,at(j/3,i*.5),at((j+1)/3,i*.5),at((j+1)/3,i*.5+.5),at(j/3,i*.5+.5)),{dye,wave:[j/3,(j+1)/3,(j+1)/3,j/3]})
  },
  // Lights for the night. They glow in the colour the fan came for.
  stick(part) {
    const [x,y,z]=hand
    part('held',s=>s.beam(0x2a3150,[x,y+.05,z-.03],[x,y-.08,z+.03],.05))
    part('held',s=>s.beam('#ffffff',[x,y-.08,z+.03],[x,y-.62,z+.26],.062),{dye:4})
  },
  // Paper on a wire.
  lantern(part) {
    const [x,y,z]=hand
    part('held',s=>s.beam(0x3a2a30,[x,y+.1,z-.05],[x,y-.52,z+.22],.022))
    part('held',s=>shell(s,'#ffffff',[ring(5,.06,y-.98,z+.3,1,x),ring(5,.14,y-.8,z+.27,1,x),ring(5,.06,y-.6,z+.24,1,x)]),{dye:4})
  }
}

// One body with everything any fan of this kind can wear or hold.
export function bodyOf(kind,held='none',options={}) {
  const xyz=[],tones=[],limb=[],bare=[],index=[]
  function part(joint,draw,{dye=0,only=0,wag=0,wave=null}={}) {
    const s=new Section()
    draw(s)
    for(const [surface,lamp] of [[s.lit,0],[s.lights,1]]) {
      const first=xyz.length/3, n=surface.positions.length/3
      for(const v of surface.positions)xyz.push(v)
      for(const v of surface.colors)tones.push(v)
      for(const v of surface.indices)index.push(first+v)
      for(let i=0;i<n;i++) { limb.push(joints[joint],dye,only,wag||(wave?wave[i%wave.length]:0)); bare.push(lamp) }
    }
  }
  kinds[kind](part,options)
  things[held](part)
  // Some film it. An arm held out turns what hung below the hand to the front, so
  // that is where the lens is.
  if(kind==='people'||kind==='robots')part('phone',s=>{
    const [x,y,z]=hand, low=y-.062
    s.hull(0x1d2236,...box(.055,.1,.055,.1,low,y-.035,z+.08).map(r=>r.map(([a,b,c])=>[a+x,b,c])))
    s.face('#e6f6ff',[x+.008,low-.004,z+.12],[x+.042,low-.004,z+.12],[x+.042,low-.004,z+.155],[x+.008,low-.004,z+.155])
  })
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  geometry.setAttribute('limb',new T.Float32BufferAttribute(limb,4))
  geometry.setAttribute('bare',new T.Float32BufferAttribute(bare,1))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

// limb: joint, dye, which variant wears it, how much it wags or waves.
// who: two random numbers, the place along the road, and how far away it is.
const pose=`
attribute vec4 limb,who;
attribute float bare;
uniform vec4 fanMood;   // mood, joy, how much the ship matters, reach of the arms
uniform vec2 fanAt;     // time, the ship along the road
uniform float fanHold;  // the share that holds something up
vec3 fanX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 fanY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
vec3 fanZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
vec3 fanSpot,fanFace;
void fan(){
 fanSpot=position;fanFace=normal;
 float a=who.x,b=who.y,joint=floor(limb.x+.5),only=floor(limb.z+.5);
 bool holds=a<fanHold;
 // What else a fan does is decided by the rest of the first number.
 float role=holds?0.:(a-fanHold)/max(.001,1.-fanHold);
 if(only>.5&&abs(only-1.-floor(b*2.999))>.5||joint>5.5&&role<.85||abs(joint-5.)<.5&&!holds){fanSpot=vec3(0.);return;}
 float d=fanAt.y-who.z,near=exp(-d*d/500.)*fanMood.z;
 float loud=clamp(fanMood.x*(.7+.6*b)+.8*near+fanMood.y,0.,1.);
 float run=fanAt.x+a*17.,busy=smoothstep(.18+.34*b,.42+.4*b,loud);
 // Toward the ship: the head first, the shoulders less.
 float look=clamp(atan(d,abs(who.w)),-1.2,1.2)*sign(who.w)*fanMood.z+(1.-fanMood.z)*.5*sin(run*.31);
 float hop=abs(sin(run*(4.4+1.1*b)));
 float lift=.2*hop*smoothstep(.62,.95,loud)*step(role,.85);
 float raise[2];float open=.22,close=0.;
 if(holds){
  // The hand with the thing stays up and swings. The other joins in.
  raise[1]=mix(1.9,2.75,busy)+.2*sin(run*(2.1+2.2*busy));raise[0]=mix(.2,2.6,busy*step(.5,b))+.12*sin(run*2.7);
 }else if(role<.5){
  raise[0]=mix(.22,2.72,busy)+.2*busy*sin(run*7.3);raise[1]=mix(.22,2.72,busy)+.2*busy*sin(run*7.3+1.4);
  open=mix(.12,.34,busy);
 }else if(role<.85){
  raise[0]=raise[1]=mix(.5,1.5,busy);close=.42+.3*sin(run*mix(5.,11.,busy));
 }else{
  // Somebody has to film it.
  raise[0]=raise[1]=1.75;close=.36;
 }
 if(limb.w>0.&&joint>1.5&&joint<2.5){
  // Ears, crests and lures follow late.
  float late=limb.w*max(0.,fanSpot.y-1.66);
  fanSpot.x+=late*(.16*sin(run*2.3)+.5*(hop-.6)*step(.62,loud));fanSpot.z-=late*.4*lift*5.*(1.-hop);
 }
 if(abs(joint-5.)<.5&&limb.w>0.){
  float swing=sin(fanAt.x*6.2-limb.w*3.4+a*31.);
  fanSpot.z+=.13*limb.w*swing;fanFace=normalize(fanFace+vec3(.55*swing,0.,0.)*limb.w);
 }
 if(joint>2.5){
  float side=joint<3.5?1.:-1.,up=(joint<3.5?raise[0]:raise[1])*fanMood.w;
  vec3 pivot=vec3(side*.21,joint>4.5?1.42:1.4,0.);
  fanSpot=fanY(fanZ(fanX(fanSpot-pivot,-up),side*open*cos(up)),-side*close)+pivot;
  fanFace=fanY(fanZ(fanX(fanFace,-up),side*open*cos(up)),-side*close);
 }
 if(joint>1.5&&joint<2.5){
  vec3 neck=vec3(0.,1.46,0.);float nod=.1*sin(run*1.9)*(.4+busy)-.14*busy;
  fanSpot=fanY(fanX(fanSpot-neck,nod),look*.62)+neck;fanFace=fanY(fanX(fanFace,nod),look*.62);
 }
 if(joint>.5){
  vec3 waist=vec3(0.,.9,0.);float lean=.05+.05*sin(run*1.1)-.1*busy,roll=.05*sin(run*1.7);
  fanSpot=fanY(fanZ(fanX(fanSpot-waist,lean),roll),look*.38)+waist;fanFace=fanY(fanZ(fanX(fanFace,lean),roll),look*.38);
 }
 fanSpot.y+=lift;
 fanSpot.x+=.035*sin(run*1.7);
}
`
function dress(material,uniforms) {
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms,{fanGlow:glowValue})
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>'+pose)
      .replace('void main() {','attribute vec3 dyeA,dyeB,dyeC,dyeD;\nvarying float vBare;\nvoid main() {\n fan();')
      .replace('#include <color_vertex>','vColor=color*(limb.y<.5?vec3(1.):limb.y<1.5?dyeA:limb.y<2.5?dyeB:limb.y<3.5?dyeC:dyeD);vBare=bare;')
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=fanFace;')
      .replace('#include <begin_vertex>','vec3 transformed=fanSpot;')
    shader.fragmentShader=shader.fragmentShader.replace('void main() {','varying float vBare;\nuniform float fanGlow;\nvoid main() {')
      .replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*fanGlow,vBare);\n#include <opaque_fragment>')
  }
  material.customProgramCacheKey=()=>'fans'
  return material
}

const skins=[0xf3c7a2,0xe0a57c,0xc98a5e,0x9a6242,0x6f4430,0xf8d7bd]
const legs=[0x35406a,0x4a6190,0x6a6474,0xc8b28e,0x2c3350,0x7a4b3a,0x54708a]
const furs=[0xf7f1ff,0xe7d8f5,0xcfc3e6,0xfbe9da,0xb9b3d8]

export function fans(parent,seats,{kind='people',hat='short',coat=false,held='none',hold=.34,tops=[0xff6f59,0x2fb5c4,0xffc94a,0xf4f1ea,0x8f73e6,0x4e7ae8],colors=['#ffd54a'],seed=11,name='Fans'}={}) {
  const geometry=bodyOf(kind,held,{hat,coat}), n=seats.length, r=rand(seed), pick=list=>list[floor(r()*list.length)]
  const spread=(key,size)=>{ const a=new T.InstancedBufferAttribute(new Float32Array(n*size),size); geometry.setAttribute(key,a); return a }
  const who=spread('who',4), dyes=['dyeA','dyeB','dyeC','dyeD'].map(key=>spread(key,3)), tone=new T.Color(), at=new T.Object3D()
  const uniforms={fanMood:{value:new T.Vector4(.3,0,1,reach[kind])},fanAt:{value:new T.Vector2(0,-9999)},fanHold:{value:held==='none'?0:hold}}
  const mesh=new T.InstancedMesh(geometry,dress(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),uniforms),n)
  const low=new T.Vector3(Infinity,Infinity,Infinity), high=low.clone().negate()
  // Mixed once, so that a lighter mode thins the stand out evenly. Whoever has a job
  // to do comes first and always stays.
  const order=seats.map(seat=>[seat.first?-1:r(),seat]).sort((a,b)=>a[0]-b[0])
  order.forEach(([,{at:[x,y,z],yaw,along,away,size=2.3,role,color}],i)=>{
    at.position.set(x,y,z);at.rotation.set(0,yaw+(r()-.5)*.22,0);at.scale.setScalar(size*(.92+.16*r()));at.updateMatrix()
    mesh.setMatrixAt(i,at.matrix)
    low.min(at.position);high.max(at.position)
    who.setXYZW(i,role??r(),r(),along,away)
    const fur=kind==='rabbits'?furs:skins
    ;[pick(tops),kind==='people'?pick(legs):pick(tops),pick(fur),color??pick(colors)].forEach((c,k)=>{ tone.set(c);dyes[k].setXYZ(i,tone.r,tone.g,tone.b) })
  })
  mesh.boundingSphere=new T.Sphere(low.clone().add(high).multiplyScalar(.5),low.distanceTo(high)/2+7)
  mesh.name=name
  mesh.userData.dynamic=true
  // Nobody can tell whose shadow lies where in a stand. That is one draw less.
  mesh.customDepthMaterial=noShadow
  parent.add(mesh)
  // From the other end of the circuit a stand is a few dots of colour. A quarter of
  // them will do, and they come and go one by one.
  let full=n
  mesh.onBeforeRender=(renderer,scene,camera)=>{
    const away=low.copy(mesh.boundingSphere.center).applyMatrix4(mesh.matrixWorld).distanceTo(camera.position)
    mesh.count=max(1,ceil(full*(1-.75*min(1,max(0,away-280)/140))))
  }
  return {
    mesh, triangles:geometry.index.count/3,
    set(time,{ship=-9999,near=1,mood=.3,joy=0}={}) {
      uniforms.fanAt.value.set(time,ship)
      uniforms.fanMood.value.set(mood,joy,near,reach[kind])
      mesh.count=full=max(1,ceil(n*min(1,tune.crowd)))
    }
  }
}
export const fanKinds=Object.keys(kinds), fanHats=Object.keys(hats)
