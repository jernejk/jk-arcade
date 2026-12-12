import {Section,sides,TAU} from './city-geometry.mjs'
import {gem,flame,mint} from './city-atl-palace.mjs'

const {sin,cos}=Math
const fin='#0ba898',skin='#27ccb1',eye='#111b41',rim='#ffdd83'

// Broad, flattened shell plates follow a domed carapace. The front
// flippers row from the shoulders; the two shorter rear flippers steer.
function turtle(city,k){
  const b=new Section(),paddles=[]
  gem(b,'#ffe1a2',0,-.5,-2,12,4.3,14,14,6)
  gem(b,'#154865',0,1,-2,12.45,5.42,14.43,14,6)
  gem(b,'#218970',0,1.94,-2,11.74,5.16,13.54,14,6)
  gem(b,fin,0,.58,9,5.84,4.32,6.65)
  gem(b,skin,0,1.68,14.33,7.83,6.41,7.36,12,7)
  gem(b,'#fff0b4',0,-.92,15.82,6.83,3.37,6.11,12,6)
  for(const s of sides){
    gem(b,eye,s*4.73,3.02,18.8,2.63,3.06,2.7,10,6)
    gem(b,'#ffffff',s*4.93-.29,4.14,21.04,.97,.98,.88,6,4)
    gem(b,'#ffab92',s*6.07,.16,18.17,1.31,.79,1.02,6,4)
    b.beam(eye,[0,-.75,21.85],[s*2.51,-.46,21.67],.42)
    b.beam(eye,[s*2.51,-.46,21.67],[s*3.6,.17,21.36],.39)
    b.beam(fin,[s*6,-1,-11],[s*11,-1.87,-18.22],4.2,2.69)
    const wing=new Section()
    wing.beam(fin,[0,0,0],[s*6,.7,1.27],3.1,6.92)
    wing.beam(skin,[s*6,.7,1.27],[s*13,-1.32,-4],2.51,6.82)
    gem(wing,skin,s*13,-1.32,-4,2.12,1.41,3.51,7,4)
    for(let i=0;i<4;i++)gem(wing,mint,s*(3+i*2.21),1.6-i*.28,2.93-i*.7,.94,.68,.89,5,3)
    const paddle=city.place(wing,s*8,-1,4.65,0,true)
    paddle.name='Green flipper'
    paddles.push(paddle)
  }
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    gem(b,i%2===0?'#39c76e':'#5cde88',7.5*cos(a),5.63,8.77*sin(a)-2,3.17,1.56,3.32,6,3)
    gem(b,rim,11.27*cos(a),2,13.25*sin(a)-2,1.2,.85,1.18,6,3)
  }
  gem(b,'#78eaa2',0,7.13,-2,4.2,1.61,5,7,3)
  const body=city.place(b,0,0,0,0,true)
  body.scale.setScalar(k)
  body.name=k>1?'Reef turtle':'Hatchling'
  body.add(...paddles)
  return (t,i,x,y,z,yaw)=>{
    const a=t*(1.91+i*.34)+1.7*i
    body.position.set(x,y+1.25*sin(a),z)
    body.rotation.set(.12*cos(a),yaw,.085*sin(a*.72),'YXZ')
    paddles[0].rotation.z=.48*sin(a)+.17
    paddles[1].rotation.z=-paddles[0].rotation.z
  }
}

function hatchlings(city){
  const mother=turtle(city,1.15),a=turtle(city,.54),b=turtle(city,.44)
  for(let i=0;i<7;i++){
    const star=new Section(),r=3.2+.94*sin(i*1.42)
    const p=j=>{
      const a=j*TAU/10+.24*i,d=j%2?r*.48:r
      return [d*sin(a),d*cos(a),0]
    }
    for(const s of sides)for(let j=0;j<10;j++){
      star.face(j%2?flame:'#ff9f31',p(j),p(j+1),[0,0,s*r*.52])
    }
    city.place(star,-251+12.6*i,54+4*cos(i),-490-9*i,2.19).name='Star trail'
  }
  return t=>{
    const u=.39*t,x=-265+16.8*sin(u),y=71+5*sin(u*1.6),z=-458-12*cos(u)
    mother(t,0,x,y,z,2.52+.31*sin(u))
    a(t,1,x-22,y+11.3,z+24,2.91+.41*cos(u))
    b(t,2,x+19,y+4.2,z+31,2.71+.39*cos(u))
  }
}

// A small curl turns back on itself at the end of each arm. Build the
// rings normal to the centreline so the suckers follow the underside,
// including the part where the end rises back towards the mantle.
function arm(city,i){
  const b=new Section(),n=8
  function centre(j){
    if(j<=8)return [6+2.25*j,-6-14*sin(j*Math.PI/16)]
    const u=j-8,a=u*.406,r=8-.46*u
    return [24+r*sin(a),-12-r*cos(a)]
  }
  let previous
  for(let j=0;j<=20;j++){
    const [r,y]=centre(j),a=centre(j-1),d=centre(j+1)
    const angle=Math.atan2(d[1]-a[1],d[0]-a[0]),w=4.26-.184*j
    const ring=Array.from({length:n},(_,k)=>{
      const u=k*TAU/n
      return [w*sin(u),y+cos(angle)*w*cos(u),r-sin(angle)*w*cos(u)]
    })
    if(j)for(let k=0;k<n;k++){
      const m=(k+1)%n,c=k===3||k===4?'#ff92a8':k===0||k===7?'#fa4689':'#b3369b'
      b.face(c,previous[k],ring[k],ring[m],previous[m])
    }
    if(j>2&&j%3===0)gem(b,'#ffe99b',...ring[4],w*.45,w*.39,w*.45,5,3)
    previous=ring
  }
  const [z,y]=centre(20)
  gem(b,'#ff80b8',0,y,z,.71,.71,.71,5,3)
  const node=city.place(b,0,0,0,0,true)
  node.name='Curling arm'
  node.rotation.order='YXZ'
  node.scale.setScalar(.86+.15*sin(i*2.3)**2)
  return node
}

function octopus(city){
  const b=new Section(),limbs=[]
  gem(b,['#992893','#b3369b','#e33887','#fc5681','#ff7488','#ff897e','#ffac7b'],
    0,1,0,16.53,16.9,15.6,16,7)
  for(const s of sides){
    gem(b,eye,s*9,1.3,11.69,4.74,5.5,4.52,10,6)
    gem(b,'#ffffff',s*9.77-.83,3.07,15.18,1.62,1.74,1.43,7,4)
    gem(b,mint,s*10.52,-1.14,15.43,.86,.91,.76,6,3)
    gem(b,'#ffb789',s*12.15,-4.19,9.4,2.95,1.28,2.13,7,4)
    for(let i=0;i<4;i++){
      gem(b,i%2?flame:'#ffb8a4',s*(2.1+i*2.62),14.32-.31*i*i,9.49,.96,.84,1.53,6,3)
    }
  }
  gem(b,eye,0,-2.89,15.47,2.33,2.14,.84)
  gem(b,'#ff859e',0,-3.53,16.08,1.34,.76,.71,6,3)
  const body=city.place(b,0,0,0,0,true)
  body.name='The garden keeper'
  for(let i=0;i<8;i++)limbs.push(arm(city,i))
  body.add(...limbs)
  return t=>{
    body.position.set(-342+5*sin(.51*t),93+3*sin(1.1*t),201+6*cos(.42*t))
    body.rotation.set(-.16+.1*sin(.91*t),Math.PI+.48*sin(.33*t),.12*sin(.62*t),'YXZ')
    for(let i=0;i<limbs.length;i++){
      limbs[i].rotation.y=i*TAU/8+.087*cos(2*t+i)
      limbs[i].rotation.x=.19*sin(1.76*t+1.6*i)
    }
  }
}

// Cut each little fish from ten triangles. Two bright facets and a forked
// tail stay distinct when the whole school turns against the dark water.
function shoal(city,x,y,z,k,radius,speed,count,colour){
  const b=new Section()
  for(let i=0;i<count;i++){
    const a=TAU*i*.38,u=(city.random()-.5)*19,v=6*cos(a)+2.4*sin(i),w=(city.random()-.5)*45
    const scale=.6+city.random()*.75
    const p=(x,y,z)=>[u+x*scale,v+y*scale,w+z*scale]
    const top=p(0,1.16,0),bottom=p(0,-1.11,0),nose=p(0,0,2.71),tail=p(0,0,-2.6)
    for(const s of sides){
      const shoulder=p(s*.78,.25,.61)
      const face=(c,a,bp)=>s>0?b.face(c,shoulder,a,bp):b.face(c,shoulder,bp,a)
      face(colour,top,nose)
      face('#bbeeff',nose,bottom)
      face('#69dce7',bottom,tail)
      face(colour,tail,top)
      b.face(i%3?flame:mint,tail,p(0,1.38*s,-4.06),p(0,-1.38*s,-4.06))
    }
  }
  const fish=city.place(b,0,0,0,0,true)
  fish.name='Silver school'
  fish.scale.setScalar(k)
  return t=>{
    const a=t*speed+x
    fish.position.set(x+radius*sin(a),y+6*sin(a*1.57),z+radius*cos(a))
    fish.rotation.set(.12*cos(a),a+Math.PI/2,.19*sin(2*a),'YXZ')
  }
}

export function life(city){
  const family=hatchlings(city),keeper=octopus(city)
  const schools=[
    [9,66,-464,1.06,36,.53,42,mint],[-125,81,-369,1.15,54,.43,33,flame],
    [112,103,-281,1.47,52,.38,32,'#ffe07d'],[286,108,-145,1.12,43,.48,38,mint],
    [-378,124,-338,1.27,53,.41,28,'#ffb889'],[-123,90,79,.94,48,.51,36,mint]
  ].map(row=>shoal(city,...row))
  return t=>{
    family(t)
    keeper(t)
    for(const move of schools)move(t)
  }
}
