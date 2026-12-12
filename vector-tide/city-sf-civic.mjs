import {Section,sides,TAU} from './city-geometry.mjs'
import {tree,palm} from './city-sf-land.mjs'

const {sin,cos,PI}=Math
const cream=0xffdb98,ivory=0xffedc1,gold='#ffcf72',tile=0xbd583b,dark=0x46394c,verdigris=0x327677

// Arch faces out from its panel on either side of the hall.
function arch(b,x,y,z,w,h,tint){
  const r=w*.5,f=y+h-r
  const d=z<0?-r:r
  b.face(tint,[x-d,y,z],[x+d,y,z],[x+d,f,z],[x-d,f,z])
  for(let i=0;i<8;i++){
    const q=j=>[x+d*cos(PI*j/8),f+r*sin(PI*j/8),z]
    b.face(tint,[x,f,z],q(i),q(i+1))
  }
}

function dial(b,x,y,z,s){
  const point=(a,r,d)=>[x+r*sin(a),y+r*cos(a),z+d*s]
  for(let i=0;i<24;i++){
    const a=i*TAU/24,f=(i+1)*TAU/24
    b.face(dark,point(a,6.11,.07),point(f,6.11,.07),[x,y,z+.07*s])
    b.face('#fff0c3',point(a,5.41,.3),point(f,5.41,.3),[x,y,z+.3*s])
    if(!(i%2))b.beam(dark,point(a,4.17,.54),point(a,5.11,.54),.32)
  }
  b.beam(dark,point(0,0,.77),point(-.97,3.18,.77),.61)
  b.beam(dark,point(0,0,.95),point(1.11,4.63,.95),.41)
  b.block(tile,x,y,z+s*1.06,.93,.93,.37)
}

function ferryHall(city) {
  const b=new Section()
  b.block(0x685154,0,.6,2,175,6,48)
  b.block(0xc6a177,0,3.18,2,177,1.6,49)
  b.block(cream,0,13,0,156,19,26)
  b.block(ivory,0,20.33,0,158,1.47,27)
  b.block(0x7f5142,0,21.56,0,159,.85,28.4)
  for(const s of sides){
    b.face(tile,[-79,22,s*14],[79,22,s*14],[79,27,0],[-79,27,0])
    b.face(0xf6ad69,[79*s,22,-14],[79*s,22,14],[79*s,27,0])
  }
  for(let i=-8;i<=8;i++){
    const x=9*i
    for(const s of sides){
      const z=13*s
      arch(b,x,4,z+s*.21,7,14.91,0xe68d5c)
      arch(b,x,4,z+s*.4,6,14.37,0x283c5a)
      b.block(ivory,x+4.48,11.65,z+s*.31,.8,15.46,.82)
      b.block(0xffc481,x,11.83,z+s*.58,6.61,.38,.37)
      for(const k of sides){
        b.block(gold,x+k,10.17,z+s*.57,.21,12,.21)
        b.block('#faa358',x+k*1.32,6.42,z+s*.6,1.27,3.21,.3)
      }
      b.beam(0xda7344,[x,22.05,s*14],[x,27.1,0],.41)
    }
  }
  b.block(ivory,0,22.39,0,18,37.5,29)
  for(const s of sides){
    b.block(cream,0,22.28,s*14.25,20,6.8,3.68)
    b.block(ivory,0,25,s*14.25,21.75,1,4.33)
    arch(b,0,4,14.78*s,13.08,16.5,0x3d455e)
    arch(b,0,4,15*s,11.94,15.88,0x5885a4)
    b.block(verdigris,0,10.78,s*15.67,14.21,.85,2.1)
    for(const k of sides)b.block(gold,k*2,11.74,s*15.18,.26,14,.32)
    for(let k=-1;k<=1;k++)arch(b,k*4.4,28.44,14.75*s,2.51,8.1,0x59637a)
  }
  b.block(0xbd7f60,0,39,4,21,2.45,24)
  b.block(ivory,0,48.26,4,17.61,17.81,17.61)
  b.block(cream,0,56.3,4,19.44,1.19,19.44)
  for(const s of sides){
    dial(b,0,48.1,4+s*8.96,s)
    for(const k of sides)b.block(ivory,k*5.62,60,4+s*5.62,1.92,7.31,1.92)
    b.block(0x784b41,0,62.21,4+s*5.62,12.28,.66,1)
  }
  b.drum(0xe2a449,0,57.61,4,2.47,1.16,3.57)
  b.block(cream,0,63.21,4,15,1.47,15)
  b.drum(verdigris,0,63.86,4,10.55,0,13.45,4,.25*PI)
  b.drum(gold,0,74.76,4,1.08,.25,5.1)
  b.drum(dark,0,79,4,.22,.21,7.2,6)
  b.face('#ee5939',[0,86,4],[7,84,4],[0,82.4,4])
  for(let i=-5;i<=5;i++){
    const x=i*15.7
    b.block(verdigris,x,8,22,.41,8,.45)
    b.block('#fff5ba',x,12,22,1.37,1.63,1.37)
    if(i%2)palm(b,x+5,3.75,20.6,11,i>0?1:-1)
  }
  city.place(b,724,0,-111,PI*.5).name='Ferry hall'
  // The short ends and side clock faces are visible from the track.
  const ends=new Section()
  for(const s of sides){
    for(let j=-1;j<=1;j++){
      const u=j*8.2
      arch(ends,u,4,s*78.18,7.09,14.9,tile)
      arch(ends,u,4,s*78.44,6.07,14.32,dark)
      ends.block(cream,u,12.09,s*78.68,6.15,.34,.36)
      for(const k of sides)ends.block(gold,u+k,10.3,s*78.67,.27,12.3,.24)
    }
    ends.block(verdigris,0,20.43,79*s,23,.85,1.3)
    dial(ends,4,48.1,8.93*s,s)
  }
  city.place(ends,724,0,-111).name='Ferry entrances'
}

function hill(city) {
  const b=new Section()
  // Base, fluted concrete shaft, colonnaded crown and inset arch lights.
  b.drum(0x985843,0,-2,0,53,47,15,14)
  b.drum(0x446544,0,13,0,46.98,31,22,14)
  b.drum(0xa47362,0,34,0,31.61,31,2.4,14)
  b.drum(0xd6a475,0,36,0,30.81,27.13,2.41,14)
  b.drum(0xb28f6e,0,38.2,0,23.47,23,1.6,16)
  b.drum(ivory,0,39.4,0,19,17.71,7.62,16)
  b.drum(cream,0,46.72,0,19.56,17.25,1.02,16)
  b.drum(0xdfb890,0,47,0,10.41,7.87,40,24)
  const shafts=16
  for(let i=0;i<shafts;i++){
    const a=i*TAU/shafts,c=cos(a),s=sin(a)
    b.beam(ivory,[10.43*c,47.91,10.43*s],[7.98*c,87.4,7.98*s],1.13)
    b.beam(ivory,[8.07*c,86.91,8.07*s],[9.82*c,91,9.82*s],1.01)
    b.drum(ivory,9.32*c,91,9.32*s,.71,.84,6.75,6)
    if(i%2){
      b.drum(0x41465c,17.91*c,40.6,17.91*s,1.62,1.62,4.48)
      b.drum(0x507045,23*c,38,23*s,2.32,1.1,3.52,6)
    }
  }
  b.drum(ivory,0,87,0,8.12,10.42,4.32,24)
  b.drum(dark,0,91,0,7.26,7.1,6.23,16)
  b.drum(cream,0,97,0,10.65,10.6,1.42,32)
  b.drum(ivory,0,98.2,0,10.7,10.1,1.23,32)
  b.drum(0xceac89,0,99,0,6.28,5.71,2.3,16)
  for(let i=0;i<16;i++){
    const a=i*TAU/16
    tree(b,36*sin(a),17,36*cos(a),18+8*sin(3*a))
  }
  city.place(b,529,0,-212).name='Telegraph Hill'
}

function rotunda(city) {
  const b=new Section(),column=0xffd299,clay=0xb9765e
  b.drum(clay,0,5,0,32,28,23,16)
  b.drum(0xe6b582,0,27.8,0,27.96,26.11,1.4,16)
  b.drum(0xffdea3,0,29,0,25.6,24.9,1.45,16)
  function post(x,y,z,h,r){
    b.drum(clay,x,y,z,r*1.47,r*1.47,1.48,8)
    b.drum(cream,x,y+1.45,z,r*1.26,r,1.73,8)
    b.drum(column,x,y+3,z,r,r*.84,h-5,8)
    b.drum(0x935343,x,y+h-2.34,z,1.14*r,1.14*r,.55,8)
    b.drum(0xffedbd,x,y+h-1.8,z,.93*r,r*1.43,2,8)
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*PI/4
    post(18*cos(a),30,18*sin(a),24,2.09)
  }
  b.drum(clay,0,54,0,22,22,2.67,16)
  b.drum(cream,0,56.59,0,23,23,1.26,16)
  b.drum(0xb08468,0,57.7,0,20,20,2.97,16)
  for(let i=0;i<32;i++){
    const a=i*TAU/32
    b.drum(cream,20*cos(a),58,20*sin(a),.43,.36,2.67,5)
  }
  // A series of narrow drums keeps a dome silhouette from both directions.
  for(let j=0;j<6;j++){
    const a=j*PI/12,d=a+PI/12
    b.drum(j?0xac5a48:cream,0,60.45+14*sin(a),0,21.38*cos(a),j===5?0:21.38*cos(d),14*(sin(d)-sin(a)),24)
  }
  for(let i=0;i<16;i++){
    const angle=TAU*i/16
    const p=j=>[21.37*cos(angle)*cos(j*PI/12),60.51+14*sin(j*PI/12),21.37*sin(angle)*cos(j*PI/12)]
    for(let j=0;j<6;j++)b.beam(0xef9e6e,p(j),p(j+1),.31)
  }
  b.drum(gold,0,73.5,0,1.03,0,3.97)
  for(const side of sides){
    b.block(0xb47856,35*side,19,-2,27,21,13)
    b.block(cream,35*side,29.42,-2,27.5,.67,13.4)
    for(let j=0;j<=3;j++)post(side*(25+j*6.56),29,-2,13,1.33)
    b.block(0xbe7351,35*side,42.46,-2,26,1.23,6)
    b.block(cream,35*side,43.58,-2,26.2,1.11,6.3)
    tree(b,side*38,24,2,26.1)
  }
  city.place(b,102,0,119,.1).name='Palace rotunda'
}

export function civic(city) {
  ferryHall(city)
  hill(city)
  rotunda(city)
}
