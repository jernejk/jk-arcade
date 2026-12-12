import * as T from './three.mjs'
import { Section, sides, TAU, lampGlow } from './city-geometry.mjs'
import { carving, gold, grapes, ink, oval, red, rosette, white } from './festival-mb-band.mjs'

const {sin,cos,PI}=Math

function starling(group) {
  const b=new Section()
  for(const s of sides) {
    b.beam('#e96926',[s*.82,0,0],[s*.88,1.8,0],.29)
    for(const u of sides)b.beam(gold,[s*.82,0,0],[s*.82+.45*u,-.05,.87],.23)
  }
  oval(b,['#130e30','#28204e','#245395','#4784a1'],0,3.04,0,2.58,2.16,2.13)
  oval(b,['#273171','#5a5fad','#83cdca','#79ffe1'],0,3.01,1.07,1.78,1.94,1.25)
  for(const s of sides){
    oval(b,['#251e5d','#342667','#50489b','#8854b2'],2.18*s,3.3,-.58,1.08,1.43,1.87,6)
    for(let j=0;j<3;j++)b.beam(j===2?gold:'#2e1743',[s*(1.84+j*.48),2.77,-1],[s*(1.45+j*.41),3.13,-3.32],.36)
  }
  for(let i=-2;i<=2;i++) {
    const y=2.75-.48*Math.abs(i),n=3-Math.abs(i)
    for(let j=0;j<n;j++) {
      const x=.72*i
      b.beam(white,[x-.15,y+j*.46,2.29-.22*Math.abs(i)],[x,y+j*.46-.19,2.32-.22*Math.abs(i)],.093)
      b.beam(white,[x+.15,y+j*.46,2.29-.22*Math.abs(i)],[x,y+j*.46-.19,2.32-.22*Math.abs(i)],.093)
    }
  }
  const bird=carving(group,'The grape thief',b,-11.2,-13,18.7)
  const h=new Section()
  oval(h,['#241543','#322463','#354282','#596abd'],0,1.25,.21,2.42,2.19,2.18,10)
  for(const s of sides) {
    oval(h,gold,s*1.17,1.7,1.94,.76,.83,.36)
    oval(h,ink,s*1.17,1.7,2.07,.66,.76,.4)
    oval(h,'#fffbee',s*1.12,1.98,2.45,.21,.21,.1)
    oval(h,'#f86e7d',s*1.64,.9,1.73,.43,.19,.22,6)
  }
  for(let i=0;i<3;i++)h.beam(i===1?'#6ff5bf':'#73a1ee',[0,2.95,-.22],[0,3.56+i*.34,-2.99+i*.69],.61,.31)
  h.face(gold,[-.71,1.03,2.21],[0,1.49,2.35],[0,.74,3.93])
  h.face('#ffa336',[.71,1.03,2.21],[0,.74,3.93],[0,1.49,2.35])
  h.face('#f77632',[.71,1.03,2.21],[0,.42,2.13],[0,.74,3.93])
  h.face('#ff8f27',[-.71,1.03,2.21],[0,.74,3.93],[0,.42,2.13])
  h.beam('#80cf39',[0,.87,3.57],[.09,0,3.58],.11)
  oval(h,['#9224bc','#c247e7','#e368fd','#ffb6ff'],.09,-.34,3.58,.64,.61,.63)
  oval(h,white,-.12,-.06,4.07,.12,.13,.12,5)
  const head=carving(bird,'Starling · just one',h,0,4.54,.26)
  return t=>{
    const hop=Math.max(0,sin(PI*t))
    bird.position.y=-13+1.28*hop*hop
    bird.rotation.y=.16+.25*sin(PI*t)
    head.rotation.y=.36*sin(PI*t-1.63)
    head.rotation.z=.19*cos(TAU*t)
  }
}

export function vineyard(root,scene) {
  // Bind the festival paint to the existing klopotec. Its shaft is driven
  // by the world clock and the camera cuts by the independent music clock.
  let rotor
  scene.traverse(n=>{
    if(n.userData.dynamic&&n.position.x===-208&&n.position.z===334)rotor=n
  })
  if(!rotor)return ()=>{}
  const group=new T.Group()
  root.add(group)
  group.position.copy(rotor.position)
  group.rotation.y=rotor.rotation.y
  const b=new Section(),lights=[]
  for(let i=0;i<4;i++) {
    const u=i*TAU/4
    const p=(r,w,z=6.27)=>[r*cos(u)-w*sin(u),r*sin(u)+w*cos(u),z]
    for(const s of sides) {
      b.beam(gold,p(1,0),p(13,1.73*s),.21)
      b.beam(red,p(4,0),p(13,1.4*s),.31)
      b.beam('#c42251',p(4,.52*s,4.1),p(13,1.6*s,4.1),.33,3.62)
      b.beam('#ffd182',p(5,.54*s),p(12.8,1.34*s),.24)
    }
    for(let k=0;k<3;k++){
      const r=6+k*2.51,w=.43+k*.22
      b.face(i%2?'#ab2478':'#83276c',p(r-1,0,6.14),p(r,-w,6.14),p(r+1,0,6.14),p(r,w,6.14))
      b.beam(white,p(r-.27,0),p(r+.27,0),.42)
      lights.push([...p(r,0,6.54),gold])
    }
    b.beam(white,p(12.91,-1.59),p(12.91,1.59),.22)
  }
  for(let i=0;i<4;i++)rosette(b,0,0,6.61+i*.2,3.1-i*.75,[gold,red,'#ad1f68',white][i])
  const wheel=carving(group,'Embroidered paddles',b)
  lampGlow(wheel,lights,6)
  const haze=wheel.children.at(-1)
  const v=new Section()
  // Vines on the hillside below the wheel, with lit rosette tie points.
  for(let i=-3;i<=3;i++){
    const x=i*7
    v.block('#632d42',x,-25,18.7,.82,25,.89)
    v.block(gold,x,-13,18.7,.94,.38,.94)
    rosette(v,x,-13.39,19.26,.69)
    if(i===3)continue
    v.beam('#85414d',[x,-13.37,18.7],[x+7,-13.37,18.7],.6,.72)
    for(let j=0;j<2;j++) {
      const c=x+1.74+j*3.32
      grapes(v,c,-14.49-.53*sin(c),19.16,1.27)
      v.beam(gold,[c-.96,-13.66,19.01],[c+.94,-13.66,19.01],.11)
    }
  }
  carving(group,'Harvest trellises',v)
  const sing=starling(group)
  return (t,visible,saver)=>{
    group.visible=visible
    if(!visible)return
    wheel.rotation.z=rotor.rotation.z
    haze.visible=!saver
    sing(t)
  }
}

function fox(root) {
  const b=new Section()
  const amber=['#c23542','#f65a2a','#ff882e','#ffb74d']
  const pearl=['#f8a950','#ffd591','#ffeda8','#ffffdc']
  // A procession lantern formed from nested panels of translucent-looking
  // paper. The vertical ribs and hanging gold charms reveal the construction.
  oval(b,amber,0,0,0,3.88,3.42,3.17,10)
  oval(b,pearl,0,-.4,1.38,2.52,2.63,2.22,10)
  for(const s of sides) {
    oval(b,amber,s*2.54,-2.29,1.24,1.54,1.9,1.43)
    oval(b,ink,s*2.29,-3.77,2.34,1.24,.72,1.53)
    for(let j=0;j<3;j++)b.block(gold,s*2.29+(j-1)*.53,-3.62,3.69-.25*Math.abs(j-1),.28,.23,.2)
    oval(b,amber,s*1.71,-.74,2.73,.79,1.15,1.03)
    oval(b,ink,s*1.7,-1.31,3.39,.74,.78,.69)
  }
  b.drum('#801b62',0,1.26,0,4.07,4.34,1.21,12)
  b.drum(gold,0,1.45,0,4.18,4.26,.29,12)
  rosette(b,0,1.58,4.26,1.15,white)
  // Pinched diamond-shaped cheeks, a paper muzzle and triangular ears.
  oval(b,amber,0,5.57,.3,6.19,4.84,4.49,12)
  for(const s of sides) {
    const edge=[s*6.48,12.76,.81],out=[s*5.74,6.2,1.63],inner=[s*1.63,9.11,3.1]
    const a=s<0?out:inner,d=s<0?inner:out
    const mid=[s*5.18,7.69,-.54]
    b.face('#ff962a',a,d,edge)
    b.face('#ec4937',edge,d,mid)
    b.face('#c62d45',edge,mid,a)
    b.face('#ffc05c',a,mid,d)
    const p=[s*5.91,11.32,1.64],u=[s*5.34,7.35,2.64],v=[s*2.64,9.31,3.16]
    b.face('#ff5360',s<0?u:v,s<0?v:u,p)
    b.beam(ink,[s*6.64,13.02,.81],[s*6.21,11.97,.89],.81,.65)
    for(const [x,y,r] of [[3.31,4.28,2.23],[5.02,4.39,1.47]])oval(b,pearl,s*x,y,2.25,r,r*.86,r*.95)
    oval(b,'#ff7046',s*4.02,4.51,4.28,.84,.31,.22)
    oval(b,ink,s*2.48,6.28,4.31,.7,1,.33)
    oval(b,white,s*2.33,6.66,4.61,.24,.28,.14)
    b.beam('#c63137',[s*1.86,7.63,3.92],[s*2.95,7.95,3.61],.28)
    b.beam(white,[s*6.21,5.44,2.68],[s*4.19,4,4.43],.19)
    b.beam('#ec7544',[s*5.46,3.49,2.91],[s*5.46,1.79,2.91],.11)
    oval(b,gold,s*5.46,1.76,2.91,.43,.67,.43)
  }
  oval(b,pearl,0,4.32,4.34,2.79,1.84,1.83,10)
  oval(b,ink,0,5.06,5.98,.85,.58,.43)
  oval(b,'#ffd685',-.27,5.31,6.31,.22,.12,.1)
  b.beam(ink,[0,4.56,6.19],[0,4.08,6.21],.14)
  for(const s of sides){
    b.beam(ink,[0,4.08,6.21],[s*.86,4.36,6.13],.14)
  }
  rosette(b,0,8.72,3.99,1.23,white)
  const body=carving(root,'The golden fox',b)
  const tail=new Section()
  const rings=[[-1,0,0,1.01],[-4,-.7,-1,2.27],[-7,.28,-1,2.82],[-9,2.51,-1,2.27],[-10,5,-1,1.67],[-9.66,7.76,-.7,.07]]
  const point=([x,y,z,r],a,u)=>[x+cos(a)*r*cos(u),y+sin(a)*r*cos(u),z+r*sin(u)]
  for(let i=0;i<5;i++) {
    const a=[1.45,1.61,2.16,2.71,3.08,3.41]
    const p=(k,j)=>point(rings[k],a[k],j*TAU/10)
    for(let j=0;j<10;j++){
      const color=i<3?amber[j<3?3:1]:pearl[j<3?3:1]
      tail.face(color,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
    }
  }
  const plume=carving(body,'Swishing tail',tail,-1.53,-1.04,-1.12)
  return (t,y,z,show)=>{
    body.position.set(-29,y,z)
    body.rotation.y=(show?-1.39:1.54)+.21*sin(t*PI)
    body.rotation.z=.108*sin(t*TAU)
    plume.rotation.z=.27*sin(t*PI)
  }
}

export function parade(root) {
  const group=new T.Group()
  root.add(group)
  const dance=fox(group)
  const b=new Section(),lights=[]
  for(let i=-4;i<=4;i++) {
    if(!i)continue
    const x=15*i, y=2.2*sin(i*.73)
    const c=i%2?gold:'#fb47ac'
    b.drum(ink,x,y-4.3,0,.9,1.08,6.91)
    b.drum(c,x,y-3.62,0,1,2.09,1.4,10)
    b.drum(c,x,y-2.23,0,2.09,2.09,2.54,10)
    b.drum(c,x,y+.3,0,2.09,1,1.93,10)
    // Gold ribs around the grape cartouche. The lamps turn with the train.
    for(const s of sides) {
      const u=x+s*1.59
      b.beam(gold,[u,y-2.23,1.42],[u,y+.3,1.42],.095)
      b.beam(gold,[u,y+.3,1.42],[x+s*.8,y+2.23,.72],.095)
      b.beam(gold,[u,y-2.23,1.42],[x+s*.8,y-3.68,.72],.095)
    }
    for(const h of [-3.67,2.15])b.drum('#9f1756',x,y+h,0,1.1,1.12,.5)
    b.beam(gold,[x,y-4,0],[x,y-7,0],.14)
    b.drum(gold,x,y-8,0,.5,.15,1.53)
    grapes(b,x,y-.5,2.1,.82)
    lights.push([x,y,2.2,c])
  }
  const lanterns=carving(group,'Paper procession',b)
  lampGlow(lanterns,lights,13)
  const haze=lanterns.children.at(-1)
  return (t,visible,saver,show)=>{
    group.visible=visible
    if(!visible)return
    const z=-118+5*cos(t*PI/6)
    const y=29.5+1.22*sin(t*PI)
    // Face the river audience in the film and the oncoming pilots in a race.
    dance(t,y,z,show)
    lanterns.rotation.y=show?-PI/2:PI/2
    lanterns.position.set(-26,34+.84*cos(t*PI),z)
    haze.visible=!saver
  }
}
