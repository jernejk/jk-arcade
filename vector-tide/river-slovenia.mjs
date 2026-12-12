import {Section, sides, TAU} from './city-geometry.mjs'

const {cos,sin}=Math
const amber='#ffc453', pearl='#ffefc6', scarlet=0xc73449, walnut=0x6c3844
const ink=0x212348, gold=0xffb53f, ivory=0xffefd6, purple=0x532981, spruce=0x23675b

export const sloveniaStops={
  maribor:[{
    at:.038, title:'Puppet Pier',
    hint:'Who is pulling the strings of Pohorje’s golden fox?',
    eye:[39,16,-85],end:[24,13,-119],look:[86,25,-139],fov:62
  },{
    at:.568,title:'Drava regatta',
    hint:'Look back towards Stari most as the paddlers round the turn.',
    eye:[-158,6,-84],end:[-135,4,-100],look:[-70,7,-108],fov:42
  }],
  celje:[{
    at:.588,title:'The leather bridge',
    hint:'A black crow carries a star across the bridge of the Counts.',
    eye:[-693,58,336],end:[-656,31,324],look:[-603,42,240],fov:52
  },{
    at:.775,title:'Gregorjevo',
    hint:'A little house of light welcomes spring on the Savinja.',
    eye:[-352,2.4,277],end:[-354.5,1.85,274],look:[-362,8.35,236],fov:33.5,portraitFov:75
  }]
}

// Leave stationary architecture in the city batches to pick up reflections.
// Each moving part has its own bounds and includes all its carved details.
function part(city,parent,section,x=0,y=0,z=0){
  const node=city.place(section,x,y,z,0,true)
  parent.add(node)
  return node
}

// Low-poly lathe with elliptical cross-sections. Both ends taper into points.
function oval(b,c,x,y,z,rx,ry,rz,n=8){
  const p=(i,h,r)=>[x+r*rx*cos(i*TAU/n),y+h*ry,z+r*rz*sin(i*TAU/n)]
  for(let i=0;i<n;i++){
    const a=p(i,-.44,.91),u=p(i,.44,.91),d=p(i+1,-.44,.91),v=p(i+1,.44,.91)
    b.face(c,a,u,v,d)
    b.face(c,[x,y+ry,z],v,u)
    b.face(c,[x,y-ry,z],a,d)
  }
}

function medal(b,x,y,z,r,depth=.26){
  const tip=i=>[x+sin(i*TAU/12)*r*(i%2?.47:1),y+cos(i*TAU/12)*r*(i%2?.47:1),z]
  for(let i=0;i<12;i++){
    b.face(i%2?amber:pearl,[x,y,z+r*depth],tip(i+1),tip(i))
    b.face(amber,[x,y,z-r*depth],tip(i),tip(i+1))
  }
}

// Maribor’s Summer Puppet Pier meets Zlata lisica, the Golden Fox ski race.
// The theatre is a floating ski slope. Slalom gates and tiny firs frame the
// skier. The backdrop is painted onto actual scenery flats cut to the peaks.
function pier(){
  const b=new Section()
  b.block(ink,0,.26,0,47,1.95,15)
  b.block(0xd57447,0,1.54,0,47.8,.72,15.7)
  b.block(amber,0,1.2,7.62,47,.25,.25)
  b.block(purple,0,2.29,0,44,.72,12)
  b.block(0x90bde4,0,3,0,41,1,10)
  b.block(0xf5f8ff,0,3.56,0,41.2,.31,10.3)
  for(let i=-3;i<=3;i++){
    const x=i*6
    b.block(walnut,x,.2,7.98,1,3.9,.89)
    b.block(pearl,x,2.28,7.98,1.14,.39,.96)
  }
  b.block(ink,0,15.2,-5,41,25,.76)
  for(let i=0;i<5;i++){
    const x=-16+8*i,y=[15,19,13,17,21][i],z=-4.5+i*.26
    b.face(i%2?0x6483cf:0x4e5aaa,[x-8,3,z],[x+8,3,z],[x,y,z])
    b.face(0xe9efff,[x-3.2,3+(y-3)*.6,z+.11],[x+2.2,3+(y-3)*.725,z+.11],[x,y,z+.11])
  }
  for(const s of sides){
    // Folds in the side curtains and a pair of tiebacks.
    for(let i=0;i<4;i++){
      const x=s*(16.1+1.42*i),shade=i%2?scarlet:0x97264d
      // Alternate the depth to keep the folds distinct at grazing angles.
      const z=i%2?2.21:1.85
      b.beam(shade,[x,27,z],[s*2+x,11,z],1.68,1.48)
      b.beam(shade,[s*2+x,11,z],[x,3.2,z],1.6,1.32)
    }
    b.block(gold,s*20.1,11,2,6.35,1.13,2.09)
    b.block(walnut,s*22,15,-.3,2.1,27,5)
    b.drum(gold,s*22,28,-.3,1.42,0,3.25,6)
    b.block(amber,s*22,15,2.29,.32,26,.26)
    for(let k=0;k<2;k++){
      const x=s*(14.7-3*k),h=7.8-2.4*k
      b.drum(spruce,x,3.75,-.8,2.28,0,h,6)
      b.drum(0xadcfe2,x,3.75+h*.46,-.8,1.67,0,h*.66,6)
    }
    const pole=s*13
    for(let i=0;i<2;i++) b.block(ivory,pole+s*i*2.72,7,4.45,.28,6.87,.24)
    b.block(s<0?0x266efe:scarlet,pole+s*1.36,8.66,4.46,2.98,2.07,.33)
    for(let j=0;j<4;j++){
      // A ribbon of pennants along the wharf.
      const x=s*(2.55+j*5)
      b.face(j%2?amber:scarlet,[x-1.78,1.15,7.68],[x,.16,7.68],[x+1.78,1.15,7.68])
    }
  }
  b.block(purple,0,27.7,0,46,3.77,8)
  b.block(gold,0,29.7,0,46.4,.66,8.33)
  b.block(0x84355b,0,25.7,0,43,1.4,6)
  for(let i=-7;i<=7;i++){
    b.drum(i%2?pearl:amber,i*2.98,27.1,4.01,.65,.65,1.26,6)
    b.face(scarlet,[i*3-1.5,26.1,3.26],[i*3,24.15,3.26],[i*3+1.5,26.1,3.26])
  }
  for(const s of sides){
    b.beam(0xc3395c,[s*21,27,-4],[s*19,4.1,-6.42],1.82,1.21)
    b.block(gold,s*21,26.98,4.25,.91,2,.38)
  }
  return b
}

// The stagehand is a mobile bunch of grapes, a wink at the Old Vine on Lent.
function stagehand(){
  const b=new Section()
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)
    oval(b,(i+j)%2?0x773eb4:0xac61dc,2.31*(j-1+i*.5),34.32-i*1.72,4.46,1.84,1.72,1.81)
  for(const s of sides){
    b.beam(0x91d55a,[0,35.41,4.47],[s*4.36,36.99,4.23],1.86,1.78)
    b.beam(0x724792,[s*1.69,33.24,4.38],[s*3.85,30.34,4.27],.88)
    oval(b,ivory,s*1.12,33.55,5.63,.87,1.16,.83)
    oval(b,ink,s*1.12,33.15,6.18,.51,.72,.45)
    oval(b,ivory,s*3.77,30.62,4.68,1.19,1.14,.97)
    b.beam(ink,[s*.46,32.16,5.82],[0,31.85,5.85],.28)
  }
  b.block(0x573246,0,30.13,4.32,10.1,.87,.87)
  b.beam(spruce,[0,35.46,4.42],[.65,37.84,4.42],.74)
  return b
}

function foxFace(){
  const b=new Section(), orange=0xff7c21
  // The last ring of the forehead tapers into the jaw. The two triangles on
  // each ear are carved back into the orange rim.
  oval(b,orange,0,0,0,5.18,4.15,3.5,10)
  for(const s of sides){
    b.drum(orange,s*3.19,1.44,-.1,2.65,0,5.71,4)
    const a=[s*1.75,2.16,1.54],c=[s*4.6,2.16,1.54],d=[s*3.2,5.61,.77]
    b.face(0x65264d,...(s>0?[a,c,d]:[c,a,d]))
    oval(b,ivory,s*2,-1.18,2.05,2.88,1.85,1.76)
    oval(b,ink,s*1.78,.38,3.04,.62,1.12,.44)
    oval(b,ivory,s*1.78-.11,.76,3.45,.25,.29,.12,6)
    oval(b,0xff9388,s*2.98,-.84,3.46,.69,.39,.25,6)
    // Gold-rimmed goggles pushed up under the ears.
    b.block(gold,s*1.49,2.45,2.16,2.94,1.61,1.25)
    b.block(ink,s*1.49,2.45,2.81,2.58,1.24,.22)
    b.block(0x49dade,s*1.49,2.47,2.98,2.27,.89,.2)
    b.beam(ivory,[s*1.42,2.06,3.1],[s*1.42+.68,2.9,3.1],.17)
    b.beam(ink,[0,-1.68,3.79],[s*.72,-1.97,3.73],.18)
    b.beam(ink,[s*.72,-1.97,3.73],[s*1.29,-1.59,3.83],.18)
  }
  oval(b,ink,0,-1.15,3.74,.93,.69,.8)
  return b
}

function foxSuit(){
  const b=new Section()
  b.drum(purple,0,1.76,0,2.39,1.78,4.67)
  b.drum(scarlet,0,5.56,0,2.44,2.31,1.38)
  b.block(ivory,0,3.89,2.19,.38,3.09,.38)
  b.beam(scarlet,[-1.84,5.9,.19],[-4.78,4.44,2.46],1.07,.6)
  // Bushy tail with a white tip.
  b.beam(0xef6325,[1,1.89,-.44],[5.05,1.59,-1.26],2.23)
  b.beam(0xff7c21,[4.64,1.4,-1.26],[7.49,4.1,-1.69],2.6)
  b.beam(ivory,[7.39,3.69,-1.69],[7.32,6.61,-1.89],2.12)
  for(const s of sides){
    const x=s*1.38
    b.block(ink,x,1.6,0,1.16,2.8,1.3)
    b.block(0xef4f45,x,.73,.45,1.44,1.11,2.23)
    b.block(0x22e4dc,x,0,.64,1.17,.34,8.16)
    b.beam(0x22e4dc,[x,0,4.68],[x,.68,5.69],1.2,.35)
    b.beam(purple,[s*1.41,4.59,0],[s*4.8,3.49,1.7],1.42)
    b.beam(ink,[s*5.7,-.1,0],[s*4.63,4.71,2.23],.24)
    oval(b,scarlet,s*4.87,3.61,1.89,1.15,1.11,1.06,6)
  }
  return b
}

function marionette(city){
  city.place(pier(),86,0,-139,-1.01).scale.setScalar(1.21)
  const stage=city.place(new Section(),86,0,-139,-1.01,true)
  stage.name='Summer Puppet Pier'
  stage.scale.setScalar(1.21)
  const operator=part(city,stage,stagehand())
  const rig=part(city,stage,new Section())
  const suit=part(city,rig,foxSuit())
  const head=part(city,suit,foxFace(),0,8.73,.07)
  head.children[0].userData.waterMirror=true
  const strings=new Section()
  for(const s of sides){
    strings.block(ivory,s*4.87,.5,1.86,.14,1,.14)
    strings.block(walnut,s*1.6,.5,-.42,.14,1,.14)
  }
  const line=part(city,rig,strings)
  const animate=t=>{
    const u=t*1.45, jump=(1+cos(2*u))*.5
    rig.position.set(4.65*sin(u),4.96+4.92*jump,0)
    operator.position.x=rig.position.x
    operator.position.y=.31*jump
    // The strings shorten during each hop. The skier changes edge on landing.
    line.position.y=3.54
    line.scale.y=26-rig.position.y-line.position.y
    suit.rotation.z=.065*cos(u)
    suit.rotation.y=.13*sin(u)
    head.rotation.y=.3*cos(u)
    head.rotation.z=.08*sin(u)
    head.rotation.x=.073*sin(u*2)
  }
  return {node:stage,animate}
}

// Celje tells of a hanging bridge of leather linking the Old Castle to St
// Nicholas' hill. This imagined crossing joins its two banks above the race.
// Local +X runs from the chapel gate to the castle's curtain wall.
const span=Math.hypot(152,85)
function chapel(b){
  b.drum(0x34385b,-10,-1,0,30,23,25,9)
  b.drum(0x486364,-10,24,0,23,17,23,9)
  b.drum(0x4e775d,-10,47,0,17,16,5,9)
  b.drum(0xf1bc85,-10,51,0,15,15,3,12)
  b.block(ivory,-14,61,0,15,14,14)
  b.block(0xeee0b6,-4.5,67,0,8,26,9)
  for(const s of sides){
    b.beam(0xbc5050,[-14,67,8*s],[-14,73,0],16.12,1.22)
    b.block(0x277a90,-14,63,7.02*s,2.92,5,.42)
    b.block(walnut,-4.5,76,4.5*s,2.92,5,.42)
  }
  b.block(walnut,-.48,60,0,.6,9,3.74)
  b.block(0xfab164,-4.5,80,0,9.5,1.3,10)
  b.drum(0x2e5e72,-4.5,80.4,0,7.4,3.4,7,4,.785)
  b.drum(0x408a85,-4.5,87.4,0,3.4,4.3,4,8)
  b.drum(0x408a85,-4.5,91.4,0,4.3,0,10,8)
  b.block(amber,-4.5,101.6,0,.54,6.16,.54)
  b.block(amber,-4.5,102,0,3.2,.54,.54)
  for(let j=0;j<14;j++){
    const a=j*2.399,r=29-j*.8
    const x=-10+r*cos(a),z=r*sin(a)
    const h=14+j%4*3
    b.drum(spruce,x,3+j*3,z,6,0,h,6)
    b.drum(0x449065,x,5+j*3+h*.33,z,4.68,0,h*.7,6)
  }
}

function crossing(){
  const b=new Section()
  chapel(b)
  // Two stitched leather rails, a split deck and little brass tacks.
  const count=28, height=t=>54+43*t-161*t*(1-t)
  const p=(i,d,z)=>[span*i/count,height(i/count)+d,z]
  for(let i=0;i<count;i++){
    for(const s of sides){
      const shade=i%2?0x924838:0xaf5d3a
      b.beam(shade,p(i,0,2.74*s),p(i+1,0,2.74*s),.92,5.55)
      b.beam(walnut,p(i,4.38,5.51*s),p(i+1,4.38,5.51*s),1,.78)
      b.beam(amber,p(i,3.84,5.48*s),p(i+1,3.84,5.48*s),.3,.33)
      b.beam(0x794138,p(i,0,5.5*s),p(i,4.9,5.5*s),.74)
      b.beam(0xe1a566,p(i,-.41,5.52*s),p(i+1,-.41,5.52*s),.65,.35)
      const [x,y,z]=p(i,5.35,5.5*s)
      b.block(amber,x,y,z,.84,1,.84)
      if(i%4===1){
        b.block(ink,x,y+1.41,z,1.33,2.88,1.33)
        b.block(pearl,x,y+1.44,z,2.31,2,2.31)
        b.drum(0x2c476a,x,y+2.9,z,2.21,0,2.55,4,.78)
      }
    }
    if(!(i%2))b.beam(0x503244,p(i,-.46,-6),p(i,-.46,6),.69,.7)
  }
  // The three heraldic stars on each waymarker have the six points of Celje.
  for(const [x,y] of [[7,50],[span-14,80]]){
    for(const s of sides){
      const z=s*6.9
      b.drum(0x9c7564,x,y-13,z,3.92,2.24,16,7)
      b.drum(0xe3ba88,x,y+3,z,2.47,2.47,11,7)
      b.drum(0xa4423c,x,y+14,z,3.64,0,6,7)
      b.block(ink,x,y+18,z,.48,16,.48)
    }
    b.block(0x1c3aa1,x+4.66,y+22,6.9,9.34,7.08,.4)
    for(const [u,v] of [[-1.97,1.41],[1.97,1.41],[0,-1.38]])
      medal(b,x+4.66+u,y+22+v,7.14,1.35)
  }
  return b
}

// The crow from a second local legend flies a six-pointed star home. A
// tapered fan of overlapping flight feathers changes angle at the wrist.
function crow(){
  const b=new Section()
  oval(b,0x211f43,0,0,0,5.82,2.51,2.27)
  oval(b,0x252755,3.51,1.72,0,2.72,2.67,2.42)
  b.beam(0xffab32,[5.06,1.79,0],[7.82,1.52,0],1.19,1.57)
  b.beam(0xd17334,[5.28,1.4,0],[7.47,.59,0],.76,1.25)
  for(const s of sides){
    oval(b,ivory,4.03,2.3,1.98*s,.84,.96,.52,6)
    oval(b,ink,4.22,2.37,2.32*s,.53,.64,.3,6)
    b.beam(0x3a3864,[-3,.11,.73*s],[-9,1.3,s*1.72],.86,2.21)
    b.beam(0xffb341,[0,-1.52,.71*s],[-1.89,-2.24,s*1.47],.37,.41)
  }
  b.block(amber,7.3,-.41,0,.26,4,.26)
  medal(b,7.3,-3.57,0,2.61,.54)
  return b
}

function wing(s){
  const b=new Section()
  const point=(x,y,z)=>[x,y,z*s]
  b.beam(0x28214b,point(0,0,0),point(-1,.72,4.84),4.45,.84)
  for(let i=0;i<5;i++){
    const c=[0x6455af,0x28214b,0x3e3d80,0x28214b,0x494789][i]
    const a=point(2.14-i,.53,4),d=point(1.14-i,.53,4)
    const tip=point(1.21-1.89*i,1.7,10.28-i*.64)
    const nick=point(.18-1.75*i,1.28,8.54-i*.61)
    b.face(c,a,d,nick,tip)
    b.face(c,a,tip,nick,d)
  }
  return b
}

function legend(city){
  city.place(crossing(),-666,0,178,-Math.atan2(85,152))
  const bridge=city.place(new Section(),-666,0,178,-Math.atan2(85,152),true)
  bridge.name='Savinja legend'
  const bird=part(city,bridge,crow())
  bird.rotation.order='YXZ'
  const left=part(city,bird,wing(-1),0,0,-1)
  const right=part(city,bird,wing(1),0,0,1)
  const animate=t=>{
    const a=t*.58, flap=.15+.69*sin(t*5.77)
    bird.position.set(81+27*sin(a),42+6*sin(a*2+.28),29+10*cos(a))
    bird.rotation.set(0,Math.atan2(10*sin(a),27*cos(a)),.18*cos(a*2+.28))
    left.rotation.x=flap
    right.rotation.x=-flap
  }
  return {node:bridge,animate}
}

// A miniature gregorček. Long ago craftsmen floated their lamps away when
// the days grew longer. Here the window lattice and roof are cut from card.
function lanternHouse(){
  const b=new Section()
  const end=(s,y)=>[8.7*s,y,0]
  for(const s of sides){
    const a=[-4,-.34,s*2.9],d=[4,-.34,s*2.9]
    const u=[-6,2.12,s*3.94],v=[6,2.12,s*3.94]
    const tone=s>0?'#fd9b55':'#ffce6f'
    const folded=(c,...p)=>b.face(c,...(s>0?p:p.reverse()))
    folded(tone,a,d,v,u)
    folded('#f56b39',a,u,end(-1,4.38))
    folded('#ffc365',a,end(-1,4.38),end(-1,-.34))
    folded('#f56b39',d,end(1,4.38),v)
    folded('#ffc365',d,end(1,-.34),end(1,4.38))
    folded('#9f3f47',u,v,[6,2.32,s*3.94],[-6,2.32,s*3.94])
    for(const r of sides){
      const points=[[6*r,2.12,s*3.94],end(r,4.38),end(r,1.45)]
      b.face('#f77157',...(r*s>0?points:points.reverse()))
    }
    // A six-point star shines on both sides of the hull.
    medal(b,0,1.17,3.99*s,1.03)
    for(const x of [-2.45,0,2.45]){
      b.block('#ffbd49',x,4.3,s*2.03,1.9,2.91,.25)
      b.block('#bf4740',x,4.3,s*2.22,.19,2.91,.24)
      b.block('#bf4740',x,4.64,s*2.22,1.81,.15,.24)
    }
    b.block('#ffae39',s*3.52,4.2,0,.3,2.8,2.55)
    b.block('#d45332',s*3.68,4.2,0,.18,2.8,.17)
    b.block('#d45332',s*3.68,4.54,0,.18,.18,2.62)
    const eave=[s*3.54,6.2,-2.01],ridge=[s*3.54,8.84,0],edge=[s*3.54,6.2,2.01]
    b.face('#ffb52e',...(s>0?[eave,ridge,edge]:[edge,ridge,eave]))
    b.beam(s>0?'#d34145':'#fc6950',[0,6.09,2.69*s],[0,8.84,0],8.55,.56)
  }
  b.block('#973c43',0,2.18,0,12.1,.32,7.85)
  b.block('#fff5ae',0,4.26,0,7,4,4)
  b.block('#944254',-2.29,8.34,1,1.09,3,1.16)
  b.block('#ff9a46',-2.29,9.9,1,1.5,.34,1.66)
  return b
}

// Origami birds nod to the spring folk saying that the birds marry on
// Gregorjevo. The two paper folds have different colours on each side.
function paperBirds(){
  const b=new Section()
  for(const i of sides){
    const x=12.5*i,z=1+2*i
    const p=(u,y,v)=>[x-u*i,y,z+i*v]
    for(const s of sides){
      const breast=p(1.54,1.55,0),tail=p(-3.35,2.72,0)
      const hip=p(-.87,-.45,1.08*s),wingtip=p(-2.6,3.54,2.17*s)
      for(const [a,d,c] of [[hip,tail,breast],[hip,wingtip,breast]]){
        b.face('#f4ddff',a,d,c)
        b.face('#fff1ce',d,a,c)
      }
    }
    b.beam('#dbf4ff',p(1.03,1.24,0),p(1.63,3.47,0),.58,.55)
    b.beam('#feb03e',p(1.63,3.47,0),p(2.8,3.24,0),.55,.65)
  }
  return b
}

function spring(city){
  const node=city.place(lanternHouse(),-363,0,236,0,true)
  node.name='Gregorjevo'
  node.children[0].userData.waterMirror=true
  const birds=part(city,node,paperBirds())
  const animate=t=>{
    node.position.set(-363+2.62*sin(t*.39),.12+.09*sin(t*1.34),236+4*sin(t*.32))
    node.rotation.set(.026*cos(t*1.09),-.2+.17*sin(t*.51),.039*cos(t*1.34))
    birds.rotation.y=.17*sin(t*.68)
    birds.position.y=.09*cos(t*1.7)
    birds.rotation.z=-node.rotation.z
  }
  return {node,animate}
}

export function sloveniaLife(city){
  const pieces=city.course.id==='maribor'?[marionette(city)]:[legend(city),spring(city)]
  for(const piece of pieces)piece.animate(0)
  let previous=0
  return (time,camera=city.camera)=>{
    for(const piece of pieces){
      const {node}=piece
      const wasVisible=node.visible
      node.visible=!camera||camera.position.distanceToSquared(node.position)<610*610
      if(node.visible&&(!wasVisible||time!==previous))piece.animate(time)
    }
    previous=time
  }
}
