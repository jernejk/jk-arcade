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
  return t=>{
    const u=.39*t,x=-265+16.8*sin(u),y=71+5*sin(u*1.6),z=-458-12*cos(u)
    mother(t,0,x,y,z,2.52+.31*sin(u))
    a(t,1,x-22,y+11.3,z+24,2.91+.41*cos(u))
    b(t,2,x+19,y+4.2,z+31,2.71+.39*cos(u))
  }
}

// Cut each little fish from eight triangles. Two bright facets and a forked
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
      b.face(colour,shoulder,top,nose)
      b.face('#bbeeff',shoulder,nose,bottom)
      b.face('#69dce7',shoulder,bottom,tail)
      b.face(colour,shoulder,tail,top)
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
  const family=hatchlings(city)
  const schools=[
    [9,66,-464,1.06,36,.53,42,mint],[-125,81,-369,1.15,54,.43,33,flame],
    [112,103,-281,1.47,52,.38,32,'#ffe07d'],[286,108,-145,1.12,43,.48,38,mint],
    [-378,124,-338,1.27,53,.41,28,'#ffb889'],[-123,90,79,.94,48,.51,36,mint]
  ].map(row=>shoal(city,...row))
  return t=>{
    family(t)
    for(const move of schools)move(t)
  }
}
