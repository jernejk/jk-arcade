import {Section,TAU,lampGlow,sides} from './city-geometry.mjs'
import {oval} from './festival-mb-band.mjs'
import {mesa,acacia,copper,gold,mint,violet,ivory,ink,jade} from './city-wak-land.mjs'

const {sin,cos}=Math
const purple=['#462573','#723bcb','#aa6bff','#e8a6ff','#8244df','#c951fb']

function crystal(b,x,y,z,h,lean){
  const p=(i,r,k)=>[x+lean*h*k+h*r*cos(i*TAU/6),y+k*h,z+h*r*sin(i*TAU/6)]
  for(let i=0;i<6;i++){
    b.face(purple[i],p(i,.09,0),p(i,.142,.75),p(i+1,.142,.75),p(i+1,.09,0))
    b.face(i%2?ivory:violet,p(i,.142,.75),p(i,0,1),p(i+1,.142,.75))
    if(i%2===1)b.beam('#edbeff',p(i,.092,0),p(i,.144,.75),.24)
  }
}

function mine(city){
  const b=new Section(),lit=[],rocks=[]
  mesa(b,463,197,-369,104,196,city.random,23,'#54377e')
  mesa(b,451,218,-454,10,50,city.random,12,'#b46077')
  b.drum(copper,451,217,-456,8,7,2.8,12)
  b.drum(gold,451,219.8,-456,7,7,.55,12)
  for(let i=0;i<28;i++){
    const a=i*2.4,r=Math.sqrt((i+1)/28)*83
    const x=464+r*cos(a),z=-369+r*sin(a)
    if(z<-411&&Math.abs(x-451)<35)continue
    const h=32+city.random()*71
    crystal(b,x,196,z,h,.14*cos(a))
    for(const s of sides)crystal(b,x+s*6,196,z+6,h*.55,s*.42)
    lit.push([x+.14*h*cos(a),196+h,z,violet])
  }
  // The look-out sits on its own ledge. Small fragments rise in a slow
  // current between that ledge and the much taller interior needles.
  const garden=city.place(b,0,0,0)
  garden.name='Vibranium garden'
  lampGlow(garden,lit,38)
  for(let i=0;i<8;i++){
    const b=new Section(),r=3.1+i%3
    b.drum('#8142dc',0,-r*2,0,.03,r,r*2,5)
    b.drum(violet,0,0,0,r,0,r*1.61,5)
    const shard=city.place(b,0,0,0,0,true)
    shard.name='Violet current'
    rocks.push(shard)
  }
  return t=>rocks.forEach((rock,i)=>{
    const a=TAU*i/8+.27*t
    rock.position.set(470+36*cos(a),250+19*sin(t+i*2),-395+38*sin(a))
    rock.rotation.set(.18*cos(a),t+i,.24*sin(a))
  })
}

const kites=['#fc566e',gold,mint,'#fe9bea','#6c4fe3','#fd8e37']
function market(city){
  const b=new Section(),sky=[]
  mesa(b,371,16,176,66,19,city.random,18,'#ca6737')
  for(let j=0;j<12;j++){
    const a=j*TAU/12,x=371+45*cos(a),z=176+44*sin(a)
    const c=kites[j%6],h=27+5*cos(j)
    for(const s of sides)for(const k of sides)b.drum(ink,x+7*s,16,z+6*k,.42,.39,h-16,5)
    b.block(jade,x,18,z,16,4,14)
    b.block(gold,x,20,z,16.7,.64,14.5)
    for(let i=-2;i<=2;i++)for(let k=-1;k<=1;k++){
      const u=x+2.75*i,v=z+3*k
      oval(b,kites[(j+i+3)%6],u,21,v,1.23,1.29,1.24,6)
    }
    for(let i=0;i<10;i++){
      const p=(m,r,y)=>[x+r*cos(m*TAU/10),y,z+r*sin(m*TAU/10)]
      b.face(i%2?c:ivory,p(i,11,h),[x,h+8,z],p(i+1,11,h))
      b.face(c,p(i,11,h-2),p(i,11,h),p(i+1,11,h),p(i+1,11,h-2))
      b.beam(gold,p(i,11,h),p(i+1,11,h),.33)
    }
  }
  // Pennants are on the same bridle as the diamond, so the whole tail
  // moves with the kite while the line ends at the central market mast.
  b.drum(copper,371,16,176,2,1.1,22)
  b.drum(ivory,371,37,176,1.8,0,4)
  city.place(b,0,0,0).name='Kite market'
  for(let j=0;j<10;j++){
    const k=new Section(),a=j*TAU/10,c=kites[j%6]
    const x=55*cos(a),y=22+5*(j%3)+31*(j%2),z=48*sin(a)
    k.beam('#ffe0aa',[0,0,0],[x,y,z],.2)
    for(const s of sides){
      const left=[x+s*10,y+3,z],top=[x,y+13,z],mid=[x,y+3,z+3],base=[x,y-12,z]
      for(const [u,v] of [[top,mid],[mid,base]]){
        const tone=(u===mid)===(s>0)?c:ivory
        k.face(tone,u,v,left)
        k.face(tone,v,u,left)
      }
      k.beam(ink,left,top,.54)
      k.beam(c,left,base,.53)
      const tail=i=>[x+i*1.95+s*(2+sin(i*1.2)),y-12-2.12*i,z+3*sin(i*.57)]
      for(let i=0;i<9;i++)k.beam(i%3?c:ivory,tail(i),tail(i+1),.75)
    }
    const kite=city.place(k,371,38,176,0,true)
    kite.name='Silk kite'
    sky.push(kite)
  }
  return t=>sky.forEach((kite,i)=>{
    kite.rotation.x=.1*sin(1.37*t+i)
    kite.rotation.z=.11*cos(t*.8+i)
    kite.rotation.y=.19*sin(.89*t+i*2.38)
  })
}

// Two seated leopards guard the steps. Their curled tails echo the line of
// the river and the spots turn into stars in the night relay.
function sentinel(city,x,z,scale,yaw){
  const b=new Section(),body=['#170f32','#211b3b','#382e5c','#64558c']
  b.drum(copper,0,0,0,8,7.4,1.6,10)
  b.drum(gold,0,1.6,0,7.5,7.5,.36,10)
  oval(b,body,0,7,-2,5.2,5.4,5.7,10)
  oval(b,body,0,11,1,4.8,7,4.8,10)
  oval(b,body,0,17,3,5.2,4.7,5,12)
  for(const s of sides){
    oval(b,body,s*3.68,6,-2,3.13,4.17,4.76)
    oval(b,body,s*2.37,7,3.42,1.67,5.97,1.81)
    oval(b,body,s*2.37,3.22,5.18,2.13,1.48,2.62)
    oval(b,body,s*3.53,20.16,1.42,2.1,2.41,1.43)
    oval(b,copper,s*3.62,20.66,2.49,1.35,1.49,.51)
    oval(b,gold,s*2.07,17.78,7.44,1.17,.61,.5)
    oval(b,ink,s*2.07,17.78,7.92,.23,.5,.19)
    oval(b,body,s*1.18,15.52,7.09,1.91,1.48,2)
    for(let j=0;j<7;j++){
      const a=j*.83
      oval(b,j%2?ink:copper,s*(4.8+.36*cos(a)),5.4+2.1*sin(a),1.64+.48*cos(a),.61,.47,.4,6)
    }
  }
  oval(b,copper,0,16.5,8.86,1.34,.67,.61)
  const tail=i=>[7*cos(i*.32),2.74,-1+6*sin(i*.32)]
  for(let j=-6;j<4;j++)b.beam(j===3?gold:body[1],tail(j),tail(j+1),1.48)
  const cat=city.place(b,x,49,z,yaw)
  cat.name='Grove guardian'
  cat.scale.setScalar(scale)
}

// A path of cast paw prints leads to a quiet, luminous tree. The petals
// rise at the foot of the trunk and drift away on the river breeze.
function grove(city){
  const b=new Section(),lamps=[]
  mesa(b,93,49,247,62,51,city.random,22,'#31204d')
  sentinel(city,71,237,1.14,-.56)
  sentinel(city,113,264,.87,-1.12)
  const palette=['#522269','#7730ad','#b35cf2','#f7a2ef']
  acacia(b,102,49,237,62,.84,palette)
  for(const [x,z,h] of [[61,223,22],[122,275,32],[123,207,27],[56,255,19]])acacia(b,x,49,z,h,x,palette)
  for(let i=0;i<12;i++){
    const x=92+49*cos(i*TAU/12),z=247+48*sin(i*TAU/12)
    b.drum(ink,x,49,z,2.2,1.08,6,6)
    b.drum(gold,x,55,z,1.15,2.4,1.72,6)
    b.drum(ivory,x,56.72,z,1.8,0,4.22,6)
    lamps.push([x,58,z,gold])
  }
  for(let i=0;i<4;i++)b.drum(i%2?copper:ink,93,49+i*1.62,249,17-i*2.2,17-i*2.2,1.62,18)
  const heart=[93,67,249]
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    const petal=(v,h,r)=>[93+r*cos(a+v),h,249+r*sin(a+v)]
    const tip=petal(0,67+(i%2)*4,10)
    const C=i%2?violet:'#fa7df5'
    const l=petal(-.27,61,6),r=petal(.27,61,6)
    b.face(C,[93,54,249],l,tip,r)
    b.face(C,[93,54,249],r,tip,l)
    b.beam(ivory,l,tip,.39)
    b.beam(ivory,r,tip,.39)
    lamps.push([...tip,violet])
  }
  oval(b,ivory,...heart,3.6,3.6,3.6,10)
  lamps.push([...heart,gold])
  // Bronze and gold tracks across the jetty facing the approaching driver.
  for(let i=0;i<5;i++){
    const x=59+i*5,z=278-i*3.52+(i%2?2:-2)
    oval(b,gold,x,49.25,z,2.3,.27,1.68)
    for(let j=-1.5;j<2;j++)oval(b,ivory,x+j*1.47,49.29,z-3+.63*j*j,.62,.24,.86,6)
  }
  const plinth=city.place(b,0,0,0)
  plinth.name='Remembrance grove'
  lampGlow(plinth,lamps,20)
  const drift=new Section()
  for(let j=0;j<68;j++){
    const a=j*2.4,r=10+21*city.random()
    oval(drift,j%3?gold:violet,cos(a)*r,city.random()*35,sin(a)*r,.71,1.2,.34,5)
  }
  const petals=city.place(drift,93,57,249,0,true)
  petals.name='Fireflies'
  return t=>{petals.rotation.y=.22*t;petals.position.y=57+4*sin(.88*t)}
}

// Raised seams of crystal line the high turn. The cut faces on one side
// catch the sunlight while the other side recedes into the violet rock.
function ridge(city){
  const course=city.course.base||city.course
  for(const s of sides){
    const b=new Section(),lamps=[]
    for(let i=0;i<21;i++){
      const d=2310+38*i
      if(s===1&&i>=4&&i<=9)continue
      const p=course.at(d,s*(37+4*cos(i))).p
      const h=21+23*(1+sin(i*.65+s*2))
      const base=p.y-24
      b.drum(ink,p.x,0,p.z,6,14,base,7)
      b.drum(copper,p.x,base,p.z,15,13,4,7)
      b.drum(gold,p.x,base+4,p.z,13,13,.91,7)
      crystal(b,p.x,base+4,p.z,h+15,.077*s)
      for(const k of sides)crystal(b,p.x+5*k,base+4,p.z+5*k,h*.56+6,.24*k)
      lamps.push([p.x+(h+15)*.077*s,base+h+19,p.z,violet])
    }
    const node=city.place(b,0,0,0)
    node.name='Crystal ridge'
    lampGlow(node,lamps,20)
  }
  // Asymmetrical woven banners steer the eye around the last two bends.
  for(const d of [3180,3250,3320,3410,3500,3600,3690,3780,3870,3950,4010]){
    const b=new Section()
    for(const s of sides){
      const {p,forward}=course.at(d,s*27)
      b.drum(ink,p.x,-1,p.z,2.5,1.14,p.y+31,6)
      b.drum(ivory,p.x,p.y+30,p.z,1.73,0,4,6)
      const point=(j,h)=>[p.x+forward.x*j,p.y+h,p.z+forward.z*j]
      for(let j=0;j<5;j++){
        const y=29-5*j
        const u=point(0,y),v=point(9,y-2),w=point(8,y-6),z=point(0,y-5)
        const hue=kites[(j+Math.round(d/70)+(s>0?2:0))%6]
        b.face(hue,u,v,w,z)
        b.face(hue,z,w,v,u)
        b.beam(ink,v,point(5,y-4),.64)
        b.beam(ink,point(5,y-4),u,.64)
      }
    }
    city.place(b,0,0,0).name='Festival banners'
  }
}

export function gardens(city){
  ridge(city)
  const crystals=mine(city),silk=market(city),petals=grove(city)
  return t=>{crystals(t);silk(t);petals(t)}
}
