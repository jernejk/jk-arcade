// Grandstands beside the start line. They hover next to the road, follow its bend
// and its slope, and every circuit builds them its own way: sails over the harbour,
// ice in the north, pagoda roofs on the Moon.
//
//   const {seats,ribbons}=stands(group,course)
//
// A stand is [side, from, to, off, rows]: side −1 is left of the road in its original
// direction, from and to are metres along it, and off is how far its front is from
// the rail. The numbers come from measuring what is free beside each start line. If
// new scenery needs that place, move the stand here.
import * as T from './three.mjs'
import { Section } from './city-geometry.mjs'
import { rand } from './tracks.mjs'

const { min, max, round, sin, cos, atan2, hypot, PI } = Math

// One step of a stand is `deep` by `rise`. The first floor lies a little below the
// road, so that nobody in the front row blocks the view of the second.
const deep=2.15, rise=1.3, foot=-.45, lip=1.1
const both=(from,to,off,rows)=>[[-1,from,to,off,rows],[1,from,to,off,rows]]

export const venues={
  brisbane:{ stands:[[-1,-17,21,6],[1,-26,21,6]], roof:'sail', hull:0x2c3766, seat:[0x46558e,0x3c4a80], cloth:[0xfff3df,0x2fb5a8,0xff8a63], hat:'cap', held:'flag',
    colors:['#ffc845','#9c1f46','#35d0c0'], tops:[0x9c1f46,0xffc845,0xf4f1ea,0x2fb5c4,0x35568f,0xff7a59] },
  dream:{ stands:[[-1,-17,21,6],[1,-26,21,6]], roof:'sail', hull:0x2c3766, seat:[0x46558e,0x3c4a80], cloth:[0xfff3df,0x2fb5a8,0xff8a63], hat:'cap', held:'flag',
    colors:['#ffc845','#9c1f46','#35d0c0'], tops:[0x9c1f46,0xffc845,0xf4f1ea,0x2fb5c4,0x35568f,0xff7a59] },
  lagoon:{ stands:both(-22,50,7), roof:'leaf', hull:0xa5723f, seat:[0xd2a566,0xc2945a], cloth:[0x2f9e57,0x5cc25e,0x1f8a58], hat:'straw', held:'flag',
    colors:['#ff6f59','#ffe14a','#2fd4c5'], tops:[0xff6f59,0xffc94a,0x2fc4b5,0xf4f1ea,0xff8fc2,0x4e9ae8], light:true },
  maribor:{ stands:[[-1,0,25,6,4],[1,3,25,6,4]], roof:'awning', hull:0x5f4a3a, seat:[0x94734f,0x856645], cloth:[0x9c2443,0xfff3df], hat:'straw', held:'flag',
    colors:['#2f9e57','#fff3df','#9c2443'], tops:[0x9c2443,0x3f8f5a,0xf4e3c0,0x4a6aa8,0xffb54a,0xf4f1ea] },
  frost:{ kind:'penguins', stands:both(-24,46,6), roof:'ice', hull:0x4f7ac2, seat:[0x8fbdf0,0x7dabe2], cloth:[0x5a9be0,0xd9f7ff], held:'flag',
    colors:['#72ffff','#ff8fc2','#ffe27a'], tops:[0xff5f7a,0x2fd4c5,0xffc94a,0x8f73e6] },
  tokyo:{ stands:both(-38,21,6), roof:'neon', hull:0x20224c, seat:[0x33366e,0x2b2e60], cloth:['#ff5fae','#4fe0ff','#a77bff'], hat:'short', held:'stick', hold:.5,
    colors:['#ff6bb6','#5fe8ff','#ffe14a'], tops:[0x4a4f94,0xff6bb6,0x6a74e0,0xf4f1ea,0x34c3d8,0xffb54a] },
  forge:{ stands:[[-1,-32,19,6],[1,-26,39,6]], roof:'steel', hull:0x47323c, seat:[0x6e4c50,0x614348], cloth:[0x7a5058,0x5c3f49], hat:'helmet', held:'stick',
    colors:['#ffb13b','#ff7a2e','#ffe27a'], tops:[0xe0662c,0xffb13b,0x6a5a78,0x4a6a88,0xd8cbb8] },
  circuit:{ kind:'robots', stands:[[-1,-28,46,9],[1,-30,21,9]], roof:'neon', hull:0x15204e, seat:[0x23327a,0x1d2a68], cloth:['#4afff9','#8a7bff','#ffb545'], held:'stick', hold:.4,
    colors:['#4afff9','#ffb545','#a596ff'], tops:[0xe8f2ff,0x3a63d8,0x23b6c8,0xffb545,0x8a7bff] },
  canyon:{ kind:'cacti', stands:[[-1,-42,18,6],[1,14,62,6]], roof:'awning', hull:0x95603c, seat:[0xc88650,0xb67846], cloth:[0xd8573a,0xffdfae,0x2f9a8a,0xffdfae], size:2.7, light:true },
  haven:{ stands:[[-1,-25,27,6],[1,21,64,6]], roof:'leaf', hull:0xe6dfcc, seat:[0xc9d9ae,0xb9cc9b], cloth:[0x53b86a,0x8fd67c,0xffb3cb], hat:'leaf', held:'flag',
    colors:['#ffe36b','#ff9ac0','#7fe8c8'], tops:[0xffe08a,0xff9ac0,0x6fcf9a,0xf4f1ea,0x7fb8f0,0xffb27a], light:true },
  cloud:{ kind:'birds', stands:both(-30,52,7), roof:'sail', hull:0xf6eaf1, seat:[0xe9d3ec,0xdcc3e2], cloth:[0xfff3e4,0xffce55,0xffaecb], tops:[0xffce55,0xff8fb8,0xf7f1ff,0x7fc4f0,0xc79af0], size:2.2, light:true },
  nexus:{ kind:'robots', stands:[[-1,-34,29,7],[1,-30,54,7]], roof:'neon', hull:0x1e2862, seat:[0x32408a,0x2a377a], cloth:['#beff79','#7fe8ff','#ff8ad0'], held:'stick', hold:.4,
    colors:['#beff79','#7fe8ff','#ff8ad0'], tops:[0xe8f2ff,0x7fd84a,0x4a7ae8,0xff8ad0,0xb7bfe0] },
  prism:{ kind:'stars', stands:both(-26,66,7), roof:'ice', hull:0x45338f, seat:[0x6b57c4,0x5b49b0], cloth:[0xff6fae,0xffd0ea, 0xffb04a,0xfff0c8, 0x4fd8a8,0xd8fff0, 0x5a9bff,0xd8ecff, 0xa56bff,0xead8ff],
    tops:[0xffd84a,0xff8fd0,0x7fe8ff,0xb79aff,0xa8f0a0,0xffa86a], size:2.6 },
  celje:{ stands:both(-26,42,4.5,3), roof:'awning', hull:0x4c4c6c, seat:[0x74769c,0x676a8e], cloth:[0x2f56b8,0xffd23f], hat:'short', held:'flag',
    colors:['#ffd23f','#3a6ee6','#ffd23f'], tops:[0x2f56b8,0xffd23f,0xf4f1ea,0xc8483a,0x4a9a70,0x8a6ab0] },
  chermside:{ stands:both(-32,48,6), roof:'sail', hull:0x34376a, seat:[0x505496,0x464a86], cloth:[0x2fb5a8,0xffd78a,0xf2607a], hat:'cap', held:'flag',
    colors:['#59f7d5','#ffd23f','#ff6f59'], tops:[0x2fb5a8,0xffd23f,0xf4f1ea,0xf2607a,0x4e7ae8,0xff9a4a] },
  // The street is full already.
  valley:{ stands:[], hull:0x2a1f4e },
  clock:{ stands:[[-1,-34,40,15.3,3],[1,-34,40,14,4]], roof:'awning', hull:0x3a2a62, seat:[0x5d4892,0x523f84], cloth:[0x6a3f8f,0xf0dfb4], hat:'bowler', coat:true, held:'flag',
    colors:['#5dfbe3','#ff7fa8','#ffd692'], tops:[0x4a3f7a,0x8a4a5e,0xc9a86a,0x3f6a78,0x6a5a4a,0xd8d0e8] },
  chongqing:{ stands:both(-44,4,4.5,4), roof:'eave', hull:0x45203c, seat:[0x74324e,0x662b46], cloth:[0xa8283a,0xc83a40], hat:'short', held:'lantern',
    colors:['#ff6a48','#ffb13b','#ff8a5a'], tops:[0xd83a3a,0xffb13b,0x2f8a8a,0xf4f1ea,0x5a4a9a,0xe86a8a] },
  sf:{ stands:both(-34,40,14,4), roof:'sail', hull:0x8e3a26, seat:[0xb8553a,0xa84b33], cloth:[0xfff3df,0xff7a4a,0x2f6fa8], hat:'beanie', held:'flag',
    colors:['#ff7a4a','#ffd23f','#5aa8f0'], tops:[0x2f6fa8,0xff7a4a,0xf4f1ea,0xffc94a,0x5a7a5a,0x9a5aa0] },
  // The footpath is wide enough for everybody.
  melbourne:{ stands:both(-52,30,3.4,2), kerb:true, hull:0x2c2a4c, hat:'beanie', coat:true, held:'flag',
    colors:['#ffffff','#7fd0ff','#ffb54a'], tops:[0x2f3458,0x8a2f4a,0x4a6a8a,0xc9a05a,0x5a5a6a,0xd8d0c8] },
  sydney:{ stands:both(-48,6,3.6,3), roof:'shell', hull:0x2f5f80, seat:[0x5a90b0,0x4e82a2], cloth:[0xffffff,0xfff1dc], rim:'#ffd98a', rib:'#ffe9c4', hat:'straw', held:'flag',
    colors:['#ffd23f','#2f9e57','#ffd23f'], tops:[0xffd23f,0x2f9e57,0xf4f1ea,0x4e9ae8,0xff7a59,0x35568f], light:true },
  asgard:{ stands:both(-34,42,9), roof:'banner', hull:0x8f6a34, seat:[0xc79a4e,0xb48a44], cloth:[0x5a3aa8,0xffd27a,0x2f9ac0], hat:'hood', coat:true, held:'flag',
    colors:['#ffd97a','#ff6aa8','#7fd8ff'], tops:[0x8f3a6a,0x3a5ab0,0xd8a84a,0x4a8a7a,0xf0e4c8,0x6a4aa8] },
  atlantis:{ kind:'fish', stands:both(-30,44,7), roof:'shell', hull:0x1f6a84, seat:[0x3a98a8,0x318a9a], cloth:[0xffb7c8,0xffe6d4], rim:'#ff8fc6', rib:'#7dffe0', held:'stick', hold:.3,
    colors:['#7dffe0','#ffd27a','#ff9ad6'], tops:[0xff8a5a,0xffd24a,0x4a9aff,0x9a6aff,0x3fd0a8,0xff6f9a], size:2.5 },
  wakanda:{ stands:both(-28,48,7), roof:'banner', hull:0x43294e, seat:[0x7a4a68,0x6c405c], cloth:[0x4b2a8b,0xffa04f,0x1fa088], hat:'wrap', coat:true, held:'flag',
    colors:['#b98fff','#ffad5f','#3fe0b0'], tops:[0x5a3aa0,0xffa04f,0x1fa088,0xd8483a,0xf0d08a,0x2f6ab0] },
  moon:{ kind:'rabbits', stands:both(-32,38,7), roof:'eave', hull:0x353075, seat:[0x5a51a8,0x4e4698], cloth:[0x4a3a96,0x5f4cb4], held:'lantern',
    colors:['#ffd98a','#a8e8ff','#ffb3dc'], tops:[0x8f73e6,0x4a9ad8,0xff8fb4,0xffd27a,0x6ac8a8], size:2.2 }
}
export const venueOf=course=>venues[course.base?.id??course.id]??{ stands:[], hull:0x2a2f58 }

// How many of the last rows have a roof so low that no flag fits under it.
const covered={ sail:3, awning:3, leaf:3, eave:3, steel:3, shell:1 }

const mixed=(a,b,k)=>{ const mix=n=>round((a>>n&255)*(1-k)+(b>>n&255)*k)<<n; return mix(16)|mix(8)|mix(0) }
const lighter=(c,k)=>mixed(c,0xffffff,k), darker=(c,k)=>mixed(c,0x0a0c20,k)

// What stands over the last rows. a and b are the ends of a bay, back is how deep the
// stand is, and ridge(v) is just above the raised hands of whoever sits at v.
const roofs={
  // A sail for each bay, high at one corner and low at the next.
  sail({ s,P,a,b,i,back,top,ridge,cloth,metal }) {
    const tone=cloth[i%cloth.length], front=deep*1.9, n=4, [l,r]=i%2?[2.9,.3]:[.3,2.9]
    const at=(j,k)=>{
      const u=j/n, w=k/n, v=back+.7+(front-back-.7)*w
      const lift=(1-w)*(l*(1-u)+r*u)+w*.6*(r*(1-u)+l*u)
      return P(a+.3+(b-a-.6)*u,v,ridge(v)+lift-1.1*sin(PI*u)*sin(PI*w))
    }
    for(let j=0;j<n;j++)for(let k=0;k<n;k++)s.face(k===n-1?darker(tone,.16):tone,at(j,k),at(j+1,k),at(j+1,k+1),at(j,k+1))
    for(const [u,high] of [[a+.3,l],[b-.3,r]])s.beam(metal,P(u,back+1.1,top-.6),P(u,back+.7,ridge(back+.7)+high+.5),.24)
  },
  // Striped cloth with a cut edge, as on every market.
  awning({ s,P,a,b,i,n,back,top,ridge,cloth,metal }) {
    const strips=6, front=deep*1.9, w=(b-a)/strips, high=ridge(back)+1.7, low=ridge(front)+.9
    for(let j=0;j<strips;j++) {
      const tone=cloth[(i*strips+j)%cloth.length], l=a+j*w, r=l+w
      s.face(tone,P(l,back+1,high),P(r,back+1,high),P(r,front,low),P(l,front,low))
      s.face(darker(tone,.12),P(l,front,low),P(r,front,low),P(r-w*.22,front-.12,low-.95),P(l+w*.22,front-.12,low-.95))
    }
    for(const u of i===n-1?[a+.1,b-.1]:[a+.1]) {
      s.beam(metal,P(u,back+1.05,top-.6),P(u,back+1.05,high),.26)
      s.beam(metal,P(u,back+1,ridge(back)-1.6),P(u,front+1.4,low+.2),.16)
    }
  },
  // Hoops of light with nothing between them.
  neon({ s,P,a,b,i,n,back,top,ridge,cloth,metal }) {
    const front=deep*1.2, line=[[back+1.05,top-.4],[back+1.35,ridge(back)+.6],[back*.72,ridge(back*.72)+2.7],[front,ridge(front)+2.2],[front-1.2,ridge(front)+.7]]
    for(const [u,k] of i===n-1?[[a,i],[b,i+1]]:[[a,i]])for(let j=1;j<line.length;j++) {
      const [p,q]=[P(u,...line[j-1]),P(u,...line[j])]
      s.beam(metal,p,q,.34,.5);s.beam(cloth[k%cloth.length],P(u,line[j-1][0]-.34,line[j-1][1]-.1),P(u,line[j][0]-.34,line[j][1]-.1),.17)
    }
    s.beam(metal,P(a,...line[2]),P(b,...line[2]),.2);s.beam(cloth[(i+1)%cloth.length],P(a,line[3][0],line[3][1]+.1),P(b,line[3][0],line[3][1]+.1),.13)
  },
  // It grew here. Pairs of colours: the foot of a crystal and its tip.
  ice({ s,P,a,b,i,back,top,cloth,random }) {
    for(let j=0;j<4;j++) {
      const u=a+(j+.2+.6*random())/4*(b-a), k=2*((i*4+j)%(cloth.length/2)), high=5.2+random()*7*(j%2?1:.6), wide=1+random()*.7, turn=random()*1.5
      const lean=(random()-.5)*2.4, tip=P(u+lean,back+2.1+random()*1.4,top+high)
      const ring=(r,y)=>[0,1,2,3,4].map(m=>P(u+lean*(y/high)*.6+r*cos(turn+m/5*2*PI),back+1.5+r*.8*sin(turn+m/5*2*PI),top-1+y)), low=ring(wide*.7,0), waist=ring(wide,high*.55)
      for(let m=0;m<5;m++) {
        const next=(m+1)%5, light=mixed(cloth[k],cloth[k+1],m%2?.35:.75)
        s.face([cloth[k],light,light,cloth[k]],low[m],waist[m],waist[next],low[next])
        s.face([light,cloth[k+1],light],waist[m],tip,waist[next])
      }
    }
  },
  // Plates like teeth, hot along the edge, and a chimney now and then.
  steel({ s,P,a,b,i,back,top,ridge,cloth,metal }) {
    const front=deep*1.9, high=ridge(back)+2.9, low=ridge(front)+1.6
    s.face(cloth[i%2],P(a,back+1.2,high),P(b,back+1.2,high-2),P(b,front,low-1.3),P(a,front,low))
    s.beam('#ff8a34',P(a,front-.1,low),P(b,front-.1,low-1.3),.2)
    s.face(darker(cloth[1],.3),P(a,back+1.2,high),P(a,back+1.2,high-2),P(a,front,low-1.3),P(a,front,low))
    s.beam(metal,P(a+.2,back+1.2,top-.6),P(a+.2,back+1.2,high),.4)
    if(i%2) {
      const [x,y,z]=P((a+b)/2,back+2.6,top-2)
      s.drum(metal,x,y,z,1.1,.75,13,7);s.drum('#ff9a3c',x,y+11.4,z,.84,.82,.5,7)
    }
  },
  // Half a scallop behind each bay.
  shell({ s,P,a,b,back,top,cloth,venue }) {
    const mid=(a+b)/2, wide=(b-a)*.56, n=9, lean=[1.1,1.35]
    const at=(j,r)=>{
      const turn=-1.42+2.84*j/n, fan=1-.13*turn*turn, bend=j%2?.32:-.32
      return P(mid+sin(turn)*wide*r*fan,back+lean[0]-r*r*2.6+bend*r,top+1.4+cos(turn)*7.4*r*fan*lean[1]*.8)
    }
    for(let j=0;j<n;j++)for(const [r,q,tone] of [[.12,.62,cloth[1]],[.62,1,cloth[0]]])s.face(j%2?tone:darker(tone,.1),at(j,r),at(j+1,r),at(j+1,q),at(j,q))
    // Mother-of-pearl inside: light runs along the ribs and round the edge.
    const front=(j,r)=>{ const [x,y,z]=at(j,r), [u,,w]=P(mid,0,0), [k,,m]=P(mid,1,0); return [x+(u-k)*.12,y,z+(w-m)*.12] }
    for(let j=1;j<n;j++)s.beam(venue.rib,front(j,.2),front(j,.94),.13)
    for(let j=0;j<n;j++)s.beam(venue.rim,front(j,1),front(j+1,1),.24)
  },
  // Tiles, a curl at the corners, and lamps under the edge.
  eave({ s,P,a,b,back,top,ridge,cloth,metal,venue }) {
    const mid=(a+b)/2, lines=[[back+1.3,ridge(back)+3.1,.2],[back*.66,ridge(back*.66)+1.7,.5],[deep*1.7,ridge(deep*1.7)+1,1],[deep*1.1,ridge(deep*1.1)+1.6,1.7]]
    const at=(u,[v,y,curl])=>P(u,v,y+(u===mid?0:curl))
    for(let j=1;j<4;j++)for(const [l,r] of [[a+.15,mid],[mid,b-.15]])s.face(j%2?cloth[0]:cloth[1],at(l,lines[j-1]),at(r,lines[j-1]),at(r,lines[j]),at(l,lines[j]))
    for(const [l,r] of [[a+.15,mid],[mid,b-.15]]) { s.beam(0xffc45a,at(l,lines[3]),at(r,lines[3]),.24);s.beam(0xffc45a,at(l,lines[0]),at(r,lines[0]),.34) }
    for(const u of [a+.3,b-.3])s.beam(metal,P(u,back+1.1,top-.6),P(u,back+1.1,ridge(back)+3),.26)
    for(const [j,u] of [a+1.5,mid,b-1.5].entries()) {
      const [x,y,z]=P(u,deep*1.45,ridge(deep*1.45)-.1), tone=venue.colors[j%venue.colors.length]
      s.beam(metal,[x,y+1.4,z],[x,y+.5,z],.06);s.drum(tone,x,y,z,.24,.42,.28,6);s.drum(tone,x,y+.28,z,.42,.22,.26,6)
    }
  },
  // Cloth on tall poles, each with its own pattern.
  banner({ s,P,a,b,i,back,top,cloth,trim }) {
    const w=(b-a)/2
    for(let j=0;j<2;j++) {
      const u=a+w*(j+.5), k=i*2+j, ground=cloth[k%3], mark=cloth[(k+1)%3], line=cloth[(k+2)%3], high=top+(k%2?11.4:12.8), wide=w*.36, v=back+.9
      s.beam(0xd8a84a,P(u,v+.3,top-.6),P(u,v+.3,high+.9),.26);s.beam(0xd8a84a,P(u-wide-.3,v,high),P(u+wide+.3,v,high),.2)
      const [x,y,z]=P(u,v+.3,high+.9);s.drum(trim,x,y,z,.42,0,1.1,5)
      const at=(p,q)=>P(u+p*wide,v-.25*sin(q*3),high-q*7.2)
      s.face(ground,at(-1,0),at(1,0),at(1,.82),at(-1,.82));s.face(ground,at(-1,.82),at(1,.82),at(0,1.02))
      const front=(p,q)=>P(u+p*wide,v-.25*sin(q*3)-.07,high-q*7.2)
      for(const [q,tone] of [[.12,line],[.34,mark],[.56,line]]) { s.face(tone,front(-.86,q),front(0,q+.13),front(0,q+.25),front(-.86,q+.12));s.face(tone,front(.86,q),front(0,q+.13),front(0,q+.25),front(.86,q+.12)) }
    }
  },
  // Leaves as long as a bus.
  leaf({ s,P,a,b,i,back,top,ridge,cloth,random }) {
    for(let j=0;j<3;j++) {
      const u=a+(b-a)*(j+.5)/3+(random()-.5), tone=cloth[(i*3+j)%2], reach=back-deep*(.9+random()*.9), swing=(random()-.5)*3, high=2.2+random()*1.4, wide=1.7+random()*.5, n=5
      const spine=t=>{ const v=back+1-reach*t; return [u+swing*t,v,ridge(v)+.5+high*sin(PI*min(1,t*.8+.12))-1.6*t*t] }
      const at=(t,k)=>{ const [x,v,y]=spine(t), w=wide*sin(PI*min(1,.1+.9*t)); return P(x+k*w,v,y-(k?.55*w:0)) }
      for(let m=0;m<n;m++)for(const k of [-1,1])s.face(k>0?tone:darker(tone,.18),at(m/n,0),at((m+1)/n,0),at((m+1)/n,k),at(m/n,k))
      s.beam(0x8a6a42,P(u,back+1.1,top-.6),P(u,back+1,ridge(back+1)+1.2),.3)
      // Blossom where the third colour is no green.
      if(cloth[2]>0x800000) {
        const [x,y,z]=P(u+.8,back+.9,ridge(back)+1.9)
        for(let m=0;m<5;m++) { const q=m/5*2*PI; s.face(cloth[2],[x,y,z],[x+cos(q-.5)*.8,y+.45,z+sin(q-.5)*.8],[x+cos(q)*1.25,y+.3,z+sin(q)*1.25],[x+cos(q+.5)*.8,y+.45,z+sin(q+.5)*.8]) }
      }
    }
  }
}

function stand(s,course,venue,[side,from,to,off,rows=5],random,seats,ribbons) {
  const { hull, seat, roof, cloth, kerb, size=2.3 }=venue, trim=course.accent, known=new Map()
  const at=m=>{
    let f=known.get(m)
    if(!f) {
      const { p, right, width }=course.at(m), long=hypot(right.x,right.z)
      f={ x:p.x, y:p.y, z:p.z, ox:side*right.x/long, oz:side*right.z/long, edge:width/2+.55+off }
      known.set(m,f)
    }
    return f
  }
  const P=(m,v,y)=>{ const f=at(m), d=f.edge+v; return [f.x+f.ox*d,f.y+y,f.z+f.oz*d] }
  const step=kerb?.3:rise, low=kerb?.02:foot, back=rows*deep, top=low+(rows-1)*step, n=max(2,round((to-from)/9)), wide=(to-from)/n
  const ridge=v=>low+v/deep*step+5.6
  const rim=lighter(hull,.24), dark=darker(hull,.4), metal=darker(lighter(hull,.14),.2)
  // From the parapet down to the keel and up to the back.
  const under=[[-.35,low-1.5],[2.6,low-2.9],[back*.72,low-1.9],[back+.7,top-1]]
  const keel=v=>{ let j=1; while(j<under.length-1&&under[j][0]<v)j++; const [[v0,y0],[v1,y1]]=[under[j-1],under[j]]; return y0+(y1-y0)*(v-v0)/(v1-v0) }
  for(let i=0;i<n;i++) {
    const a=from+i*wide, b=a+wide, strip=(tone,v0,y0,v1,y1)=>s.face(tone,P(a,v0,y0),P(b,v0,y0),P(b,v1,y1),P(a,v1,y1))
    strip(hull,-.35,kerb?.02:low-1.5,-.35,lip);strip(rim,-.35,lip,-.02,lip);strip(dark,-.02,lip,-.02,low)
    ribbons.push({ side, a, b, corners:[P(a,-.43,kerb?.12:low+.02),P(b,-.43,kerb?.12:low+.02),P(b,-.43,lip-.08),P(a,-.43,lip-.08)], high:kerb?.9:lip-.08-low-.02 })
    if(!kerb) {
      strip(trim,-.42,low-.62,-.42,low-.46)
      for(let j=1;j<under.length;j++)strip(j===2?dark:hull,...under[j-1],...under[j])
      for(let r=0;r<rows;r++) {
        const y=low+r*step, v=(r+1)*deep
        strip(seat[r%2],r*deep,y,v,y)
        if(r<rows-1)strip(dark,v,y,v,y+step)
        // Stairs, with a light at every step.
        if(i&&r<rows-1) {
          s.face(rim,P(a-.6,v-.75,y+step/2),P(a+.6,v-.75,y+step/2),P(a+.6,v,y+step/2),P(a-.6,v,y+step/2))
          s.face(rim,P(a-.6,v-.75,y),P(a+.6,v-.75,y),P(a+.6,v-.75,y+step/2),P(a-.6,v-.75,y+step/2))
          s.face('#ffe2ac',P(a-.3,v-.82,y+.2),P(a+.3,v-.82,y+.2),P(a+.3,v-.82,y+.34),P(a-.3,v-.82,y+.34))
        }
      }
      // The wall behind the last row leans back.
      strip(hull,back,top,back+1,top+4.6);strip(rim,back+1,top+4.6,back+1.3,top+4.6);strip(dark,back+1.3,top+4.6,back+.7,top-1)
      // Something has to hold it up.
      const [x,y,z]=P((a+b)/2,back*.42,low-3.5)
      s.drum(dark,x,y,z,.95,1.5,1,7);s.drum(trim,x,y-.16,z,.62,.72,.16,7)
      roofs[roof]?.({ s, P, a, b, i, n, back, top, rows, ridge, cloth, metal, trim, random, venue })
    }
  }
  if(!kerb)for(const m of [from,to]) {
    s.face(hull,P(m,-.35,lip),P(m,-.02,lip),P(m,-.02,keel(0)),P(m,-.35,low-1.5))
    for(let r=0;r<rows;r++) { const y=low+r*step, l=r*deep, v=l+deep; s.face(hull,P(m,l,y),P(m,v,y),P(m,v,keel(v)),P(m,l,keel(l))) }
    s.face(hull,P(m,back,top),P(m,back+1,top+4.6),P(m,back+1.3,top+4.6),P(m,back+.7,top-1))
  }
  for(let r=0;r<rows;r++)for(let m=from+1.1+(r%2)*1.05;m<to-.8;m+=2.1) {
    const along=(m-from)%wide
    if(!kerb&&(min(along,wide-along)<1.15&&m-from>1.2&&to-m>1.2)||random()<.05)continue
    const u=m+(random()-.5)*.5, v=(r+.5)*deep+(random()-.5)*.35, f=at(u)
    seats.push({ at:P(u,v,low+r*step), yaw:atan2(-f.ox,-f.oz), along:u, away:-side*(f.edge+v), size, role:r>=rows-(covered[roof]??0)?.36+.64*random():undefined })
  }
}

// Builds every stand of a circuit into `group`. Returns the places for its fans and
// the ribbons along the front that carry the screens.
export function stands(group,course) {
  const base=course.base??course, venue=venueOf(course), random=rand(base.seed^0x51a7), seats=[], ribbons=[]
  if(!venue.stands.length)return { venue, seats, ribbons }
  const lit=new T.MeshLambertMaterial({ vertexColors:true, side:T.DoubleSide }), bright=new T.MeshBasicMaterial({ vertexColors:true, side:T.DoubleSide })
  for(const spot of venue.stands) {
    const s=new Section(), node=new T.Group()
    stand(s,base,venue,spot,random,seats,ribbons)
    node.name='Grandstand'
    s.lit.mesh(node,lit);s.lights.mesh(node,bright)
    group.add(node)
  }
  return { venue, seats, ribbons }
}
