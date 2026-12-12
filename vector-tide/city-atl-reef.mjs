import {Section,TAU,sides} from './city-geometry.mjs'
import {gem,basalt,jade,flame,mint} from './city-atl-palace.mjs'

const {sin,cos}=Math
const corals=[
  [0xb21b5d,'#ff4671','#ffb685'],[0xe8502a,'#ffa838','#fff893'],
  [0x624ec2,'#d663ff','#ffcaff'],[0x027c87,'#20cec0','#aaffea']
]

// One antler-shaped fan. Two planes of growth keep the branches filling
// out the reef even on a low approach down the far side of the bank.
function fan(b,x,y,z,h,k,yaw){
  const [bark,branch,tip]=corals[k]
  const p=(u,v,w=0)=>[x+h*(u*cos(yaw)+w*sin(yaw)),y+h*v,z+h*(w*cos(yaw)-u*sin(yaw))]
  // Taper the antlers around the bends and pinch off each growing tip.
  function sprout(stations){
    let prev
    for(let i=0;i<stations.length;i++){
      const [u,v,w,r,tone]=stations[i]
      const a=stations[i-1]||stations[i],q=stations[i+1]||stations[i]
      const axis=Math.atan2(q[1]-a[1],q[0]-a[0])
      const ring=Array.from({length:5},(_,j)=>{
        const t=j*TAU/5,d=r*cos(t)
        return p(u-d*sin(axis),v+d*cos(axis),w+r*sin(t))
      })
      if(prev)for(let j=0;j<5;j++){
        const next=(j+1)%5
        if(r)b.face(tone,prev[j],ring[j],ring[next],prev[next])
        else b.face(tone,prev[j],ring[j],prev[next])
      }
      prev=ring
    }
  }
  sprout([[0,0,0,.097],[.034,.4,0,.068,bark],[-.035,.82,.03,.051,branch],
    [0,.974,.05,.033,tip],[.021,1,.04,0,tip]])
  for(const s of sides)for(let i=0;i<3;i++){
    const top=.58+.16*i+.05*s
    const a=s*(.44-.09*i),w=sin(s*2+i)*.124
    sprout([[0,top-.37,0,.057-.005*i],[a*.92,top-.25,w,.049,i?branch:bark],
      [a,top-.02,w,.038,branch],[a*.91,top+.074,w,.026,tip],[a*.86,top+.1,w,0,tip]])
    sprout([[a*.62,top-.29,w*.7,.039],[a*.47,top-.083,w+.08,.031,branch],
      [a*.58,top+.01,w+.07,.019,tip],[a*.62,top+.03,w+.07,0,tip]])
  }
}

function cathedral(city){
  for(const [i,m] of [966,1037,1106,1215,1282,1344].entries()){
    const b=new Section(),f=city.course.at(m)
    for(const s of sides){
      const x=s*(35+i%2*2),h=28+(i*11+3*s)%9
      const k=(i+s+1)%4
      const foot=f.p.y+22
      b.drum(basalt,x,-foot,0,9.4,5.76,foot+1,7)
      b.drum(jade,x*1.55,-foot,10,13,7.45,foot-.7,7)
      fan(b,x,0,0,h,k,.79*s)
      fan(b,x*1.55,-2,10,h*1.31,(k+1)%4,-.34*s)
      if(i%2===0){
        const c=corals[k][1],a=[s*22,15,0],u=[s*16,19,2]
        b.beam(c,[x,8,0],a,3.41)
        b.beam(c,a,u,3.4)
        b.beam(c,u,[s*4,26,0],2.67)
        b.beam(c,[s*11,22,0],[s*6,18,0],1.34)
        b.beam(c,[s*13,21,0],[s*15,31,0],1.96)
        b.beam(corals[k][2],[s*4,26,0],[s*1,31,0],2.29)
        b.beam(flame,[s*6,18,0],[s*4,16,0],1.21)
      }
    }
    const node=city.place(b,...f.p.toArray())
    node.quaternion.copy(f.q)
    node.name='Coral cathedral'
  }
}

// A scallop at the centre of the reef opens toward the bend. A fluted
// backplate catches the light behind the little diver's helmet.
function shell(city){
  const b=new Section()
  b.drum(basalt,0,3,0,19,14,12,16)
  b.drum(0x2f95a0,0,15,0,14,11,2,16)
  b.drum('#fda786',0,17,0,11,14.5,2,16)
  b.drum(0xffbb92,0,19,0,14.5,13.5,1.42,16)
  b.drum('#ffebad',0,20.4,0,3.1,2.9,.32,12)
  const pt=(j,k)=>{
    const a=(j-12)*.116,r=k*(j%2?20.6:19.1)
    return [r*sin(a),18+r*cos(a),-9+4*k*k+(j%2?1.1:0)*k]
  }
  for(let j=0;j<24;j++){
    const c=j%2?0xf08989:0xffbd8a
    b.face(c,pt(j,0),pt(j,.5),pt(j+1,.5))
    b.face(c,pt(j,.5),pt(j,1),pt(j+1,1),pt(j+1,.5))
    b.beam('#ffe997',pt(j,1),pt(j+1,1),.59)
    if(j%2===0)b.beam('#ffa6af',pt(j,0),pt(j,1),.43)
  }
  for(const s of sides)for(const i of [0,1,2]){
    const x=s*(5.47+i*3.04)
    gem(b,i===1?mint:'#fff4cc',x,21.5,-2-i,1.24+i*.19)
  }
  for(let j=0;j<6;j++)fan(b,-23+j*8,5,-19-9*(j%2),20+j%3*11,j%4,.28*j)
  city.place(b,369,0,-231,1.51).name='Pearl diver'
}

function anemones(city){
  for(const [i,[x,z,y,r]] of [[-367,75,31,28],[-329,106,43,20],[-440,46,20,15],[-380,179,37,18]].entries()){
    const b=new Section()
    b.drum(basalt,0,2,0,r*1.27,r,y-2,11)
    b.drum(jade,0,y,0,r,r*.86,5,11)
    const hue=corals[(i+2)%4]
    for(let j=0;j<26;j++){
      const a=j*2.4,d=r*.84*Math.sqrt(j/26),h=(.45+.37*sin(j*3.61)**2)*r
      const p=(u,k)=>[(d+u)*cos(a),y+4+k*h,(d+u)*sin(a)]
      b.beam(hue[0],p(0,0),p(1.3,.52),r*.11)
      b.beam(hue[1],p(1.3,.52),p(4,1),r*.094)
      gem(b,hue[2],...p(4,1),r*.077,r*.101,r*.077,5,3)
    }
    city.place(b,x,0,z).name='Midnight garden'
  }
}

function clownfish(city){
  const b=new Section()
  for(const [x,y,z,r] of [[0,0,0,1],[-12,7,-4,.63],[11,-3,6,.77]]){
    const body=(c,u,v,w,a,d,e)=>gem(b,c,x+u*r,y+v*r,z+w*r,a*r,d*r,e*r)
    const orange='#ff7323',cream='#fff5c4',ink='#112650'
    body(orange,0,0,0,3.6,5.56,8.88)
    body(ink,0,0,0,3.8,5.9,2.94)
    body(cream,0,0,0,3.94,6,2.04)
    body(cream,0,0,-6,2.92,4.31,1.1)
    body(orange,0,0,-9.48,1.44,4.56,2.14)
    body(orange,0,4.69,-1.5,1.34,2.83,3.33)
    for(const s of sides){
      body(orange,2.95*s,-1.19,-1.9,1.83,1.07,3.97)
      body(ink,2.26*s,1.38,5.69,1.41,1.69,1.42)
      body('#ffffff',2.98*s,1.92,6.47,.51,.59,.52)
    }
  }
  const fish=city.place(b,0,0,0,0,true)
  fish.name='Stripe patrol'
  return t=>{
    const a=.54*t
    fish.position.set(-364+14*sin(a),67+4*sin(1.46*t),66+15*cos(a))
    fish.rotation.set(.12*sin(t*1.4),a+Math.PI/2+.21*cos(5*t),.11*sin(a),'YXZ')
  }
}

export function reef(city){
  shell(city)
  cathedral(city)
  anemones(city)
  return clownfish(city)
}
