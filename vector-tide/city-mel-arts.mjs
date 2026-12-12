import {Section,TAU,sides,lampGlow} from './city-geometry.mjs'
import {DynamicDrawUsage} from './three.mjs'

const {sin,cos}=Math
const ivory='#fff9df',gold='#ffbb48',rose='#ff69a8',mint='#55ffeb',indigo='#171736'
const amber=0xdb853e,concrete=0xbb9e97,iron=0x353055

function theatre(city){
  const b=new Section(),strings=new Section()
  const x=-88,z=104
  b.drum(0x754c60,0,5,0,51,49,6,36)
  b.drum(0x573854,0,11,0,44,44,15,36)
  b.drum(amber,0,26,0,49,54,3,36)
  b.drum(gold,0,29,0,54,54,.72,36)
  b.drum(0xc56841,0,29.72,0,54,43,3.41,36)
  const p=(i,r,h)=>[r*cos(i*TAU/36),h,r*sin(i*TAU/36)]
  for(let i=0;i<36;i++){
    b.beam(concrete,p(i,46,11),p(i,46,26),1.24)
    b.beam(gold,p(i,44,14),p(i,44,24),.41)
    b.face(i%4===0?0x654a61:'#e36a5b',p(i,44,15),p(i+1,44,15),p(i+1,44,23),p(i,44,23))
    b.beam(amber,p(i,54,29),p(i+2,42,36),.73)
    b.beam(amber,p(i,54,29),p(i-2,42,36),.73)
  }
  // A splayed skirt knits into a needle. The paired diagonal ribs share
  // vertices at the hoops so there are no floating joints in silhouette.
  const ribs=[[55,30],[37,36],[25,44],[17,54],[12,65],[9,78],[7,92],[5,109],[3.3,129],[1.68,148],[.37,166]]
  const ranges=[]
  for(let j=1;j<ribs.length;j++){
    const start=strings.lights.colors.length
    for(let k=0;k<12;k++){
      const a=p(k*3,...ribs[j-1]),e=p(k*3,...ribs[j]),f=p(k*3+3,...ribs[j])
      b.beam(j<=3?gold:ivory,a,e,j<5?1.16:.69)
      b.beam(j<=3?amber:ivory,e,f,j<5?.76:.48)
      strings.beam(mint,a,f,j<5?.93:.56)
      strings.beam(rose,a,p(k*3-3,...ribs[j]),j<5?.84:.51)
    }
    ranges.push({start,end:strings.lights.colors.length,height:ribs[j][1]})
  }
  b.drum(ivory,0,166,0,1.02,.34,5.23)
  b.drum(rose,0,171,0,.84,.81,1.42)
  const hall=city.place(b,x,0,z)
  hall.name='Arts Centre'
  lampGlow(hall,[[0,171,0,rose]],12)
  const light=city.place(strings,x,0,z,0,true)
  light.name='Spire lights'
  // Move light up the fibre-optic tracery with one colour buffer.
  const geometry=light.children[0].geometry
  const color=geometry.attributes.color.setUsage(DynamicDrawUsage)
  const rest=color.array.slice()
  let last
  return t=>{
    if(last===t)return
    last=t
    for(const {start,end,height} of ranges){
      const pulse=.72+.28*cos(height*.11-t*TAU*.55)
      for(let i=start;i<end;i++)color.array[i]=rest[i]*pulse
    }
    color.needsUpdate=true
  }
}

function stage(b,heads){
  b.block(0x794863,0,10,-7,79,10,44)
  b.block(0xe1a983,0,15,-7,80,1.32,45)
  b.block(gold,0,14,15.3,80,.76,.76)
  b.block(indigo,0,27,-22,76,24,3)
  for(let j=-8;j<=8;j++){
    const x=j*4.21,h=8+12*cos(.58*j)**2
    b.block([rose,mint,gold][(j+9)%3],x,16+h*.5,-20,2.8,h,.68)
  }
  for(const s of sides){
    b.block(iron,s*33,25,3,7.81,20,8)
    for(let i=0;i<3;i++){
      b.block(indigo,s*33,19+i*6,7.11,6.47,5.22,.81)
      b.block(mint,s*33,19+i*6,7.55,3.53,.39,.24)
    }
  }
  // A three-piece electronic band, with a miniature drum kit and keys.
  for(let j=-1;j<=1;j++){
    const x=j*18,y=j?23:25,z=j?2:-6
    const coat=[rose,gold,mint][j+1]
    b.block(coat,x,y-3,z,5,7.9,4.31)
    heads.block('#f9f6dc',x,y+4,z,8,6.68,6.18)
    heads.block(indigo,x,y+4,z+3.14,6.9,4.71,.76)
    for(const s of sides){
      heads.block(mint,x+s*1.51,y+4.2,z+3.55,.91,1.49,.32)
      heads.block(coat,x+s*4.41,y+4,z,1.71,3.95,3.22)
      b.beam(coat,[x+s*2,y,z],[x+s*4,y-2,z+5],1.57)
      b.block(0xffebde,x+s*4,y-2,z+5,2.23,2.22,2.56)
    }
    if(j===0){
      for(const k of [-6,0,6]){
        b.drum(iron,k,16,z+8,2.72,2.72,6.22,9)
        b.drum(rose,k,21.42,z+8,2.86,2.86,.67,9)
        b.drum(ivory,k,22.16,z+8,2.79,2.79,.41,9)
      }
      for(const s of sides)b.beam(0xffbe89,[x+s*4,y-2,z+5],[x+s*2.4,y+.73,z+8.12],.47)
    }else{
      b.block(iron,x,19,z+7,14,2,6)
      for(let i=0;i<11;i++){
        const u=x+(i-5)*1.11
        b.block(ivory,u,20,z+7,.99,.39,4.98)
        if(i%4!==1)b.block(iron,u+.51,20.38,z+6,.49,.48,2.81)
      }
      for(const s of sides)b.block(iron,x+s*5.27,17,z+7,.6,4,1)
    }
  }
}

function musicBowl(city){
  const b=new Section(),heads=new Section()
  stage(b,heads)
  b.drum(0x4a8877,0,5.55,0,73,73,.46,32)
  b.drum(0x488272,0,5.55,19,62,62,.58,32)
  for(let i=0;i<36;i++){
    const a=TAU*i/36,x=69*cos(a),z=69*sin(a)+6
    b.drum(0x857ca7,x,5.87,z,1.01,.83,2.77,6)
    b.drum(i%2?gold:rose,x,8.66,z,1.12,.98,1.68,6)
  }
  // A cable-supported saddle slopes towards the back wall. View from
  // the crowd, with the city skyline visible over the lip of the bowl.
  function grid(i,j){
    const u=i/10,v=j/8
    return [u*(62-v*14),47+u*u*20-28*v+20*v*v-13*v**3,32-v*73-9*u*u]
  }
  for(let i=-10;i<10;i++){
    for(let j=0;j<8;j++){
      b.face(i%2?0xafbfe5:0xbfd4ed,grid(i,j),grid(i+1,j),grid(i+1,j+1),grid(i,j+1))
      if(j===0)b.beam(ivory,grid(i,j),grid(i+1,j),1.34)
      if(i%2===0)b.beam(0x6f81a7,grid(i,j),grid(i,j+1),.63)
    }
  }
  for(const s of sides){
    const mast=[s*62,85,23]
    b.beam(concrete,[s*62,5,23],mast,2.1)
    b.block(gold,mast[0],85,23,2.41,2.6,2.36)
    for(const u of [0,4,7,10])b.beam(iron,mast,grid(u*s,0),.56)
    b.beam(iron,mast,[s*67,6,-36],.83)
    b.beam(iron,mast,[s*64,6,57],.77)
    for(let j=0;j<8;j++)b.beam(0x7181aa,grid(10*s,j),grid(10*s,j+1),1.33)
  }
  b.block(0x372940,0,15,-45,88,20,4.32)
  for(let j=0;j<6;j++){
    const z=22+6.3*j,w=55+j*6.41,y=6+j*.56
    b.block(0x4f5486,0,y,z,w,1.33+j*1.06,5.8)
    for(let i=-9-j;i<=9+j;i++){
      if(i===-4||i===4)continue
      const x=i*2.9,h=y+j*.55
      const shirt=[0x446781,0xaa7258,0x501933,0x96a3ab][(i+j+20)%4]
      b.block(shirt,x,h+1.58,z,1.68,2.61,1.59)
      b.block(i%3?gold:mint,x,h+3.13,z,1.26,1.17,1.21)
    }
  }
  city.place(b,326,0,190,.77).name='Music Bowl'
  const players=city.place(heads,326,0,190,.77,true)
  players.name='House band'
  return t=>{
    const beat=t*TAU*132/60
    players.position.y=-.37+.46*cos(beat)
    players.rotation.z=.027*sin(beat*.5)
  }
}

// Carry the lighting rig out to the approach, as if the corner itself
// were a sound meter. Each arch follows the grade and camber of the road.
function overture(city){
  const b=new Section()
  const previous=[]
  for(let i=0;i<48;i++){
    const f=city.course.at(2130+7.5*i)
    const pin=(x,h)=>f.p.clone().addScaledVector(f.right,x).addScaledVector(f.up,h).toArray()
    const glow=[mint,gold,rose,ivory][Math.floor(i/12)]
    for(const s of sides){
      const x=s*(f.width*.5+7.1)
      const h=4.4+7.4*(.5+.5*cos(i*.7+s))**2
      b.beam(iron,pin(x,-2.34),pin(x,h+.44),1.84)
      b.beam(glow,pin(x-s*.62,.47),pin(x-s*.62,h),1.24)
      const foot=pin(x,-1.65)
      if(i)b.beam(0x5c548e,foot,previous[s+1],1.61)
      previous[s+1]=foot
      if(i%4===0||i===47)b.beam(iron,foot,pin(s*(f.width*.5-1.1),-4.86),1.45)
      if(i%12!==5||i>36)continue
      const rim=[[21,-2],[21,13],[17,21],[10,25],[0,26]]
      for(let j=1;j<rim.length;j++){
        const [u,v]=rim[j-1],[a,c]=rim[j]
        b.beam(iron,pin(s*u,v),pin(s*a,c),1.95)
        b.beam(glow,pin(s*(u-1),v-1),pin(s*(a-1),c-1),1)
      }
      // A pair of suspended quavers facing each incoming pack.
      b.beam(gold,pin(s*4,16.8),pin(s*4,23),.85)
      b.beam(gold,pin(s*4,22.5),pin(0,22.5),1.1)
      b.beam(iron,pin(s*4,23),pin(s*4,26),.32)
      b.beam(gold,pin(s*4-2,16),pin(s*4,16.75),1.74)
    }
  }
  city.place(b,0,0,0).name='Overture'
}

export function arts(city){
  const band=musicBowl(city),spire=theatre(city)
  overture(city)
  return t=>{band(t);spire(t)}
}
