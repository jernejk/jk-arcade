import {Section,sides} from './city-geometry.mjs'

const {cos,sin}=Math
const cream=0xffeed3,steel=0x455775,sunlight=0xffb657,red=0xf25245

// A second, cool grey span frames the eastern horizon. Carry the deck
// all the way into the headlands so it still joins up from above.
function span(city){
  const b=new Section()
  b.block(steel,0,26,-160,19,5,1090)
  b.block(0xb8a7a3,0,28.64,-160,20.6,.64,1090)
  for(const z of [-576,-458,-286,15,207,308]){
    for(const s of sides)b.block(steel,6*s,11,z,5.65,29,12)
    b.block(0x8f776a,0,.68,z,33,3,25)
  }
  for(const z of [-286,15]){
    for(const s of sides){
      b.beam(0x66789a,[s*10,18,z],[s*8,98,z],4.27,6.33)
      b.block(0xb5bcce,s*8,97,z,5.31,1.8,7.13)
      b.block('#ff873c',s*8,98,z,.79,1,1.83)
    }
    for(let h=44;h<94;h+=15){
      b.block(steel,0,h,z,16.23,1.86,5.46)
      if(h<89)for(const k of sides)b.beam(0x798299,[k*8,h,z],[-k*8,h+15,z],1.59)
    }
  }
  for(const [start,end,amplitude,height] of [[-458,-286,0,68],[-286,15,54,0],[15,207,0,-68]]){
    let prev
    for(let j=0;j<=24;j++){
      const t=j/24,z=start+(end-start)*t
      const y=amplitude?95-amplitude+amplitude*(2*t-1)**2:28+Math.abs(height)*(height>0?t:1-t)**2
      const p=[-9.4,y,z]
      if(prev)b.beam(steel,prev,p,1.57)
      if(j%2===1)b.beam(0x8b8da1,[-9.4,28,z],p,.86)
      prev=p
    }
  }
  city.place(b,1028,0,-18,.108).name='Eastern crossing'
}

function yacht(city,x,z,yaw,size,paint){
  const b=new Section()
  const keel=[[-12,0,-2],[10,0,-1.5],[13,0,.5],[-12,0,2]]
  const edge=[[-12,3,-3.69],[9,3,-3],[15,3,.6],[-12,3,3.69]]
  b.hull(paint,keel,edge)
  b.hull(cream,edge,edge.map(([x,y,z])=>[x,y+.41,z]))
  b.block(0xf4cda5,-3,3.97,0,7.61,1.71,5.2)
  b.block(steel,-3,4.36,0,7.73,.58,5.31)
  b.block(steel,2,17,0,.32,30,.36)
  // Two bowed sails. The panels are part of the batched scenery.
  for(const s of sides){
    const dx=s<0?-13:11
    const p=(u,v)=>[2+s*.31+dx*u,5+v*(s<0?26:21),3.83*u*(1-u-v)]
    for(let j=0;j<4;j++){
      const a=j*.25,q=(j+1)*.25
      b.face(j===1?paint:cream,p(a,0),p(a,1-a),p(q,1-q),p(q,0))
    }
  }
  b.face(red,[2,32,0],[-4,30.6,0],[2,29,0])
  const group=city.place(b,x,-.34,z,yaw)
  group.scale.setScalar(size)
  group.name='Morning sail'
}

function seaside(city){
  for(const [x,z,r,size,tone] of [
    [950,-342,.75,1.1,red],[956,-230,.32,.79,steel],[912,-112,-.93,.81,sunlight],
    [949,-146,1,.66,red],[949,117,.94,1.41,0x397275],[819,130,.54,.77,steel],
    [895,98,-.69,.56,red],[769,-504,.72,1.29,steel],[717,-474,.56,1,sunlight],
    [117,-261,1.46,.83,red],[169,-194,1.31,1.18,steel],[246,-286,.93,.74,sunlight]
  ])yacht(city,x,z,r,size,tone)
  const pier=new Section()
  for(const [x,z,style] of [[901,-430,0],[956,-461,1],[845,-453,2],[899,-524,0]]){
    const tone=[0x876157,steel,0xd97250][style]
    pier.block(0x70454a,x,.83,z,39,4,77)
    pier.block(0xdea37a,x,2.9,z,40,1,78)
    pier.block(tone,x,10,z,28,15,50)
    for(const s of sides){
      pier.face(cream,[x+s*15,17,z-25],[x+s*15,17,z+25],[x,23,z+25],[x,23,z-25])
      pier.face(tone,[x-14,17,z+s*25],[x,23,z+s*25],[x+14,17,z+s*25])
      for(let j=-2;j<=2;j++)pier.block(0x38415a,x+14*s,11,z+9*j,.63,6,5.5)
      pier.block(cream,x,16,z+s*25,.4,1.2,2)
      pier.block(0x343653,x,8.6,z+s*25,15,11,1.35)
      pier.block(red,x,14,z+s*25,19,1,4)
    }
  }
  city.place(pier,0,0,0).name='Fish sheds'
}

function pelicans(city){
  // A formation of low, gliding birds. Single draw including the beaks.
  const b=new Section()
  for(const [x,y,z] of [[0,1,0],[7,4,6],[-8,-1,5],[14,.1,14],[-12,3,15]]){
    b.beam(cream,[x,y,z+2],[x,y+.43,z-1],1.27)
    b.beam(sunlight,[x,y+.61,z-.9],[x,y+.14,z-3.62],.7)
    for(const s of sides){
      const v=[x,y,z+1.33],k=[x+s*3.29,y+.68,z-.95]
      b.face(cream,v,[x,y,z-1.13],k)
      b.face(steel,v,k,[x+s*5.32,y-.39,z+.77])
      b.face(cream,k,[x,y,z-1.13],v)
      b.face(steel,k,v,[x+s*5.32,y-.39,z+.77])
    }
  }
  const flock=city.place(b,0,0,0,0,true)
  flock.name='Gliders'
  city.wakes.push((t,cam)=>{
    flock.visible=!cam||cam.position.x>352
    if(!flock.visible)return
    const a=t*.093
    flock.position.set(913+42*sin(a),39+4*sin(2*a),-145+198*cos(a))
    flock.rotation.set(.06*sin(a),Math.atan2(-42*cos(a),198*sin(a)),.19*cos(a))
  })
}

export function harbor(city){
  span(city)
  seaside(city)
  pelicans(city)
}
