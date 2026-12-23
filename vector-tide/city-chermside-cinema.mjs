// Nova Cinemas: a marquee across the road, a round foyer, two screens as big as an
// apartment block and a garden full of dinner. Who comes on a Saturday evening, and what
// has happened to the popcorn, is in city-chermside-nova.mjs.
import {sides, TAU, lampGlow} from './city-geometry.mjs'
import {Mason} from './city-valley-kit.mjs'
import {Mesh, MeshBasicMaterial, PlaneGeometry} from './three.mjs'
import {texture} from './world.mjs'

const ink=0x151328, steel=0x999eb2, glass=0x203454, silver=0xf2e1cc
const cherry='#ff242d', ruby='#ae1134', honey='#ffbf50', bulb='#fff2b4', mint='#86fff2'

// Backlit letters on the skybridge. The same marquee reads from both grids.
function letters(node) {
  if(typeof document==='undefined')return
  const map=texture(1024,192,p=>{
    const bg=p.createLinearGradient(0,0,0,192)
    bg.addColorStop(0,'#5c0d27')
    bg.addColorStop(.42,'#160c1e')
    bg.addColorStop(.78,'#130b20')
    bg.addColorStop(1,'#510921')
    p.fillStyle=bg
    p.fillRect(0,0,1024,192)
    p.textAlign='center'
    p.font='900 148px Arial, sans-serif'
    p.shadowColor='#ff0e15'
    p.shadowBlur=30
    p.fillStyle='#ff3429'
    p.fillText('NOVA',229,147,420)
    p.shadowBlur=9
    p.fillText('NOVA',229,147,420)
    p.font='bold 113px Arial, sans-serif'
    p.fillStyle='#fff2d9'
    p.fillText('CINEMAS',741,135,520)
  })
  const geo=new PlaneGeometry(57,14)
  const material=new MeshBasicMaterial({map})
  for(const a of sides) {
    const m=new Mesh(geo,material)
    m.position.set(a*16.16,54.5,-450)
    m.rotation.y=a*Math.PI/2
    node.add(m)
  }
}

function marquee(s,glow) {
  s.block(ink,0,54.5,-450,32,18,85)
  for(const a of sides) {
    const z=-450+34*a
    s.block(ink,0,23.5,z,15,47,15,false)
    for(let i=-1;i<=1;i++) {
      const x=i*3.8, h=65-3*Math.abs(i)
      s.block(steel,x,h/2,z-a*5,2.8,h,4,false)
      s.block(cherry,x,h/2,z-a*7.2,1.35,h,.7,false)
    }
    for(const y of [45.9,63.1]) {
      s.block(cherry,0,y,-450,34,1.7,81)
      s.block(bulb,0,y,-450,34.35,.35,81.4)
      for(let j=-19;j<=19;j++) {
        const lamp=[16.5*a,y+(y>50?-1:1),-450+2*j]
        s.block(bulb,...lamp,.63,.69,.79,false)
        if(j%2===0)glow.push([17.15*a,lamp[1],lamp[2],'#ff3824'])
      }
    }
    for(let j=0;j<3;j++) {
      const h=61-j*3
      s.block(steel,12*a,h/2,z+j*a*2.1,8.38,h,2,false)
      s.block(j%2?bulb:cherry,16.5*a,h/2,z+j*a*2.1,1,h,1.84,false)
    }
  }
  for(let j=-6;j<=6;j++)s.block(j%2?ink:bulb,2.1*j,44.98,-450,1,.32,56)
}

// Faceted, striped popcorn tubs on the two entrance canopies. The eastern one is full.
// The western one is not finished.
export const popped=[0xffd05c,bulb,0xffeda1]
export function kernel(s,c,x,y,z,k,turn=0,flies=false) {
  s.drum(c,x,y-1.1*k,z,.86*k,k,.75*k,5,turn,flies?2:0)
  s.drum(c,x,y-.35*k,z,k,.37*k,.75*k,5,turn,1)
}
function popcorn(s,x,z,full) {
  const rim=(i,r,y)=>[x+r*Math.cos(i*TAU/22),y,z+r*Math.sin(i*TAU/22)]
  for(let i=0;i<22;i++) {
    s.face(i%2?cherry:silver,rim(i,5.4,30),rim(i,8,47),rim(i+1,8,47),rim(i+1,5.4,30))
  }
  s.drum(bulb,x,46.4,z,8.1,8.35,1.1,22,0,1)
  if(!full)return
  s.drum(honey,x,47.5,z,8,2,5,12,0,1)
  for(let i=0;i<29;i++) {
    const r=Math.sqrt(i)*1.33
    kernel(s,popped[i%3],x+r*Math.sin(i*2.4),53-r*.57+(i%3)*.52,z+r*Math.cos(i*2.4),2,i)
  }
}

function foyer(s,glow) {
  s.block(ink,0,21,-553,321,42,68,false)
  s.block(steel,0,9.8,-505,314,19.5,39,false)
  for(const a of sides) {
    s.block(glass,a*105,26,-517,110,15,5,false)
    for(let j=0;j<23;j++) {
      const x=(54+4.65*j)*a
      s.block(j%3?steel:cherry,x,27,-513.9,.5,16,1,false)
      s.block(j%4?honey:bulb,x+2.3*a,25.1,-514.25,3.6,5,.6,false)
      s.block(ink,x+2.3*a,25.1,-513.8,.29,5,.4,false)
      s.block(j%3?steel:ink,x,38.5,-518,3.6,8,3,false)
    }
    for(const [y,c,w] of [[31,ink,24],[32.2,cherry,25],[33.4,bulb,27],[42,cherry,9]]) {
      s.block(c,106*a,y,-517,110,1.19,w)
    }
    for(const x of [77,110,143]) {
      s.drum(ink,x*a,19,-505,4,4,12,10,0,0)
      s.drum(cherry,x*a,19,-505,4.12,4.12,.78,10,0,1)
      s.drum(steel,x*a,30,-505,4,9.3,1.4,12)
    }
    popcorn(s,103*a,-502,a>0)
  }
  // Wrap the high black entrance in sweeping crimson bands, lifting at the wings.
  s.drum(glass,0,0,-532,52,52,56,40,0,1)
  for(const [y,r,c] of [[20,55,steel],[30,57,ink],[31.2,57,cherry],[32.5,56,bulb],[54,54,cherry],[55.3,53,steel]]) {
    s.drum(c,0,y,-532,r,r,1.1,40)
  }
  for(let i=-17;i<=17;i++) {
    const p=(j,y,r)=>[Math.sin(j*.105)*r,y,-532+Math.cos(j*.105)*r]
    const [x,,z]=p(i,0,52.1)
    s.block(steel,x,25.3,z,.64,9.7,.64,false)
    const top=36+i*i*.043
    s.beam(i%4?ink:steel,p(i,33.6,52.3),p(i,54,52.3),2,1.2,false)
    for(let j=0;j<3;j++) {
      const y=top+j*1.98
      s.beam(j===1?ruby:cherry,p(i,y,54),p(i+1,y+(2*i+1)*.043,54),1.42,1.42,false)
    }
    const lamp=p(i,29.7,56.7)
    s.block(bulb,...lamp,.88,.8,.89)
    glow.push([...lamp,honey])
  }
}

// DUCKS IN SPACE, built in relief. A banked racer glides in front of a ringed planet
// while its wingtips and engine trails break the frame. Then something yellow comes up
// from behind the planet. It is a good deal larger than the racer.
const FILM=15
function feature({place,signs},a) {
  const s=new Mason(4000), ship=new Mason(300), duck=new Mason(700)
  const yaw=a*1.95, x=309+a*35, y=45, z=-380
  s.block(ink,0,0,-3.5,77,44,7)
  for(const k of sides) {
    s.block(steel,0,21.6*k,-2,77.4,1.2,7)
    s.block(cherry,0,21.6*k,1.6,77.4,.6,.4)
    s.block(mint,37.5*k,0,.3,.54,42,.8)
    s.block(steel,30*k,-30,-2,2,20,3,false)
  }
  const sky=['#ff9360','#f55471','#bd397f','#7035ac','#482097','#261978','#1b1154','#110c3c']
  for(let i=0;i<sky.length;i++) {
    const h=i*5-20
    s.face(sky[i],[-36,h,.2],[36,h,.2],[36,h+5,.2],[-36,h+5,.2])
  }
  for(let i=0;i<97;i++) {
    const u=34*Math.sin(i*21.3),v=18-(i*7.72%24),r=i%5?.21:.55
    s.face(i%3?bulb:mint,[u-r,v,.4],[u,v-1.6*r,.4],[u+r,v,.4],[u,v+1.6*r,.4])
  }
  const planet=(i,r,d)=>[-15+r*Math.cos(i*TAU/48),4+r*Math.sin(i*TAU/48),d]
  for(let i=0;i<48;i++) {
    const c=i<20?'#b1ffff':'#4bdeff'
    s.face(c,planet(i,12,.64),planet(i,13,.64),planet(i+1,13,.64),planet(i+1,12,.64))
    s.face('#348bf5',planet(0,0,.67),planet(i,12.1,.67),planet(i+1,12.1,.67))
    if(i>=12 && i<36) {
      const shadow=j=>[-15+8*Math.cos(j*TAU/48),4+12*Math.sin(j*TAU/48),.71]
      s.face('#5953cb',planet(i,12,.71),shadow(i),shadow(i+1),planet(i+1,12,.71))
    }
    const ring=(j,r)=>{
      const u=r*Math.cos(j*TAU/48)
      return [-15+u,4+u*.28+r*.19*Math.sin(j*TAU/48),i<24?.55:.95]
    }
    s.face(i<24?'#31b8ee':mint,ring(i,15),ring(i,20),ring(i+1,20),ring(i+1,15))
  }
  for(const [u,v,r] of [[-30,13,2],[8,8,1.6],[15,12,2.4]]) {
    const p=i=>[u+r*Math.sin(i*TAU/12),v+r*Math.cos(i*TAU/12),.77]
    for(let i=0;i<12;i++)s.face(i>8?'#f36b79':bulb,[u,v,.77],p(i+1),p(i))
  }
  for(let i=0;i<18;i++) {
    const u=i*4-36,v=-8+3*Math.sin(i*13.3)
    s.face('#50175c',[u,-20,1],[u+4,-20,1],[u+4,v-3,1],[u,v,1])
    s.face('#261546',[u,-20,1.15],[u+4,-20,1.15],[u+4,v-9,1.15],[u,v-3,1.15])
  }
  const screen=place(s,x,y,z,yaw), front=[Math.sin(yaw),Math.cos(yaw)]
  signs.add({w:56,h:6.6,at:[x+1.5*front[0],y-15.6,z+1.5*front[1]],yaw,px:12,lines:[{text:'DUCKS IN SPACE',color:'#ffe04a',font:'wide',size:.96}]})
  for(const k of sides) {
    const tip=[18,0,0],wing=[-10,7.3*k,0],root=[-4,1.7*k,2]
    const motor=[-9,2.7*k,1]
    const triangle=(c,...v)=>ship.face(c,...(k>0?v:v.reverse()))
    triangle('#fff7cf',tip,root,[-6,0,3])
    triangle('#f94423',tip,wing,root)
    triangle('#c51c54',root,wing,motor)
    triangle('#fff4c4',[-3,2*k,1.6],[-9,6*k,.1],[-7,2*k,1.7])
    triangle('#ffc932',motor,[-14,7.3*k,.5],[-6,3*k,2])
    triangle('#ff5f29',[-7,1*k,1],[-9,4*k,1],[-28,2.4*k,.1])
    triangle('#fff6bb',[-8,1.7*k,1.5],[-9,3.1*k,1.5],[-22,2.4*k,.6])
    triangle('#172062',[10,0,1.45],[-1,1.4*k,2.65],[-4,0,4])
    triangle(mint,[8,0,1.9],[0,.85*k,3.15],[-3,0,4.15])
  }
  const actor=place(ship,6,-2,3,0,true)
  screen.add(actor)
  // A rubber duck in flat discs, one in front of the other, like everything on a screen.
  const disc=(c,u,v,r,d,q=1)=>{ for(let i=0;i<16;i++)duck.face(c,[u,v,d],[u+r*Math.cos(i*TAU/16),v+q*r*Math.sin(i*TAU/16),d],[u+r*Math.cos((i+1)*TAU/16),v+q*r*Math.sin((i+1)*TAU/16),d]) }
  duck.face('#f2a21c',[-8,-3,.2],[-6,-6,.2],[-4,0,.2],[-13,2.4,.2]); disc('#ffbe2a',0,-4,9,.4,.72); disc('#ffd84a',.6,-2.8,7.6,.5,.62); disc('#f2a21c',-1.6,-3.4,4.6,.6,.6)
  disc('#ffbe2a',5.4,4.6,5.6,.7); disc('#ffd84a',5.9,5.3,4.6,.8); disc('#ffffff',7,6.2,1.5,.9); disc('#20123c',7.4,6.2,.8,1)
  duck.face('#ff6a2a',[9.4,4.9,.9],[14.6,3.9,.9],[14.2,2.7,.9],[9.4,2.9,.9]); duck.face('#ff8a3a',[9.4,6.1,.95],[14.8,4.9,.95],[14.6,3.9,.95],[9.4,4.6,.95])
  const star=place(duck,0,0,4,0,true)
  screen.add(star)
  return t=>{
    const u=t/FILM-Math.floor(t/FILM), near=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(u-.34)/.6))))**1.6
    actor.position.x=1+4*Math.cos(t*.95)-13*near
    actor.position.y=.5+3*Math.sin(t*1.9)+7*near
    actor.rotation.z=.13+.20*Math.cos(t*1.9)+.5*near
    actor.rotation.x=.27*Math.sin(t*1.9)
    star.position.set(-13+27*near,4-5*near+.7*Math.sin(t*1.3),3.2)
    star.scale.setScalar(Math.max(.001,1.15*near))
    star.rotation.z=.1*Math.sin(t*1.3)
  }
}

// Palm fronds are folded down their midribs to catch the evening light.
function palm(s,x,z,h) {
  s.drum(0x78525b,x,21,z,.78,.41,h,7,0,0)
  s.drum(silver,x,20,z,3.5,4,2.4,9,0,0)
  s.drum(0x288260,x,22,z,4.2,2.1,1.5,9,0,1)
  for(let i=0;i<11;i++) {
    const a=i*2.4+x, r=6+i%4, lift=i%2?2:-1
    const p=(u,y,v=0)=>[x+Math.sin(a)*u+Math.cos(a)*v,21+h+y,z+Math.cos(a)*u-Math.sin(a)*v]
    const tip=p(r,lift-3), mid=p(r*.55,lift+2)
    for(const k of sides) {
      const edge=p(r*.53,lift+.9,k*1.4)
      s.face(k>0?0x1d7352:0x65af54,p(0,0),mid,edge)
      s.face(k>0?0x49904b:0x228165,mid,tip,edge)
    }
  }
}

// Radial white tensile canopies rise out of the planters like open fans.
function pavilion(s,x,z) {
  s.drum(steel,x,20,z,1,1.7,12,7,0,0)
  for(let i=0;i<20;i++) {
    const p=(j,r,y)=>[x+r*Math.cos(TAU*j/20),y,z+r*Math.sin(TAU*j/20)]
    const rim=j=>p(j,19,j%2?37:42)
    const c=i%2?0xfff1d3:0xd1d9dc
    s.face(c,p(i,1,32),p(i+1,1,32),rim(i+1),rim(i))
    s.beam(bulb,rim(i),rim(i+1),.28,.28,false)
    if(!(i%2))s.beam(silver,p(i,1,27),rim(i),.55,.55,false)
  }
}

// Six kitchens along the garden, from the marquee outwards: first the western side, which
// keeps its sky open for the screen, then the eastern one with its two canopies.
const kitchens=[[['CHIP HAPPENS','#0f5a58','#ffe9a8'],['GELATO OVERFLOW','#a3262a','#fff6e4'],['DEEP FRIED LEARNING','#8a4a12','#ffe9a8']],[['PHO LOOP','#0f5a58','#fff6e4'],['SCREEN SAVER SALADS','#a3262a','#d9f5b0'],['CTRL ALT DELIGHT','#8a4a12','#fff6e4']]]
function garden({signs},s,glow) {
  s.block(0x645060,0,10,-375,332,20,78,false)
  s.block(silver,0,19.8,-375,334,1,79,false)
  s.block(honey,0,19,-414,332,.44,1)
  s.block(ink,0,40,-379,35,42,69,false)
  for(const k of sides) {
    for(let i=0;i<3;i++) {
      const x=k*(78+34*i), c=[0x228281,0xff5451,0xe29139][i], [name,plate,color]=kitchens[k>0?1:0][i]
      s.block(0x7c4053,x,27,-354,34,15,32,false)
      s.block(ink,x,26,-371,33,12,2.3,false)
      s.block(c,x,32.3,-371.5,34,4.1,3)
      signs.add({w:25,h:3.3,at:[309+x,32.4,-373.2],yaw:Math.PI,px:16,plate,lines:[{text:name,color,font:'round',size:.76}]})
      for(let j=-6;j<=6;j++) {
        const u=x+j*2.5, cloth=j%2?silver:c
        s.face(cloth,[u-1.25,28,-379],[u-1.25,31,-373],[u+1.25,31,-373],[u+1.25,28,-379])
        s.face(0x5a4452,[u-1.25,28,-379],[u+1.25,28,-379],[u+1.25,30.9,-373],[u-1.25,30.9,-373])
        s.block(cloth,u,27.4,-379,2.5,1.2,.4,false)
        s.block(j%3?honey:bulb,u,25,-372.3,1.93,5,.42,false)
      }
      if(i!==0&&k>0)pavilion(s,x,-387)
      for(const j of sides) {
        if(k>0?i||j===k:i===2&&j<0)palm(s,x+j*9,-401+Math.sin(x+j)*2,i?11+4*Math.sin(j+x*7):8)
        // Nothing tall in front of the western screen.
        else if(k<0) { s.drum(silver,x+j*13,20,-401,3.2,3.7,2.2,9,0,0); s.ball(0x3f8f52,x+j*13,22.6,-401,2.9,8,4,2.2) }
        const u=x+j*7
        s.drum(0x603553,u,20,-397,.31,.31,2,5,0,0)
        s.drum(silver,u,21.8,-397,2.63,2.7,.5,8)
        for(const a of sides) {
          s.block(c,u+a*3,21,-397,1.35,2,3.6,false)
          s.block(c,u+a*3.6,22,-397,.41,1.9,3.6,false)
        }
      }
      s.drum(steel,x,20,-411,.26,.26,10,6,0,0)
      if(i===2)continue
      const strand=j=>[x+k*j*2.125,30-3*Math.sin(j*Math.PI/16),-411]
      for(let j=0;j<16;j++) {
        s.beam(ink,strand(j),strand(j+1),.12,.12,false)
        const [u,y,z]=strand(j)
        s.drum(bulb,u,y-.72,z,.41,.24,.72,4,0,2)
        glow.push([u,y-.6,z,honey])
      }
    }
  }
}

export function cinema(ctx) {
  const s=new Mason(40000), glow=[]
  marquee(s,glow)
  foyer(s,glow)
  garden(ctx,s,glow)
  const centre=ctx.place(s,309,0,0)
  letters(centre)
  lampGlow(centre,glow,6.5)
  const west=feature(ctx,-1), east=feature(ctx,1)
  return t=>{ west(t); east(t) }
}
