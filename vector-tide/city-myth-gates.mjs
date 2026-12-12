import {Section,TAU,sides,lampGlow} from './city-geometry.mjs'
import {lettering} from './city-mb-campus.mjs'

const gold='#ffbc48',ice='#bfffff',ink='#23194b',jade='#194969'
const spectrum=['#ff3d83','#ff862b','#ffeb5b','#53f5a0','#43faff','#649bff','#cf73ff']
const ease=k=>k<=0?0:k>=1?1:k*k*(3-2*k)

// The observatory is fixed to the slope of the Bifröst, independent of lap
// direction. Nine lenses turn inside the dial. Even at rest the beams leave
// the whole racing envelope clear, including the outside chase camera.
export function observatory(city){
  const f=city.course.at(272,0,6)
  const b=new Section(),rim=new Section(),light=new Section(),stars=[]
  const polar=(a,r,z)=>[r*Math.sin(a),r*Math.cos(a),z]
  function strip(section,c,a,k,r,w,z){
    const point=(t,d)=>polar(a+k*t,r+d*w,z)
    section.face(c,point(0,0),point(1,0),point(1,1),point(0,1))
    section.face(c,point(0,1),point(1,1),point(1,0),point(0,0))
  }
  for(let i=0;i<63;i++){
    const k=TAU/63,a=k*i
    strip(b,ink,a,k,29,4,0)
    strip(b,gold,a,k,32.2,.8,.21)
    strip(b,gold,a,k,29,.5,.21)
    strip(b,i%7?gold:ice,a,k*.4,29.7,i%7?.8:2,.24)
    strip(rim,spectrum[Math.floor(i/9)],a,k,21,1.3,0)
    strip(light,spectrum[i%7],a,k*.82,18.3,.95,0)
    if(i%7===0){
      const p=(t,r)=>polar(a+t*k,r,0)
      for(const s of sides){
        rim.face(s<0?ice:'#5adeec',p(0,19.6),p(s*1.3,23),p(0,26.2))
        rim.face(s<0?ice:'#5adeec',p(0,26.2),p(s*1.3,23),p(0,19.6))
      }
      stars.push([...p(0,23),ice])
    }
  }
  for(const s of sides){
    b.beam(gold,[s*34,-31,0],[s*30,0,0],3.6,5)
    b.beam(jade,[s*38,-34,0],[s*34,2,0],4,6)
    b.beam(gold,[s*34,0,0],[s*37,17,0],2.4,4)
    b.beam(ice,[s*37,17,0],[s*39,23,0],1,2)
  }
  // Read the destination in each direction. The two routes lead to
  // different worlds, 616 on the climb and 838 on the way back.
  b.block(gold,0,33,0,14,7.1,1.8)
  b.block(ink,0,33,0,13,6,2.1)
  for(const s of sides)for(const x of [-4,0,4]){
    if(s>0&&!x){
      b.block(ice,0,33,1.2,.62,4.42,.27)
      b.beam(ice,[0,35,1.2],[-1.2,34.3,1.2],.53,.27)
      continue
    }
    const c=s>0?ice:gold
    for(const y of [31,33,35])b.block(c,x,y,s*1.2,2.81,.56,.27)
    if(x)b.block(c,x-s*1.13,33,s*1.2,.59,4.1,.27)
    b.block(c,x+s*1.13,s>0?32:33,s*1.2,.59,s>0?2.1:4.1,.27)
  }
  const mount=city.place(b,...f.p.toArray(),0,true)
  mount.name='Heimdall’s watch'
  mount.quaternion.copy(f.q)
  const ring=city.place(rim,0,0,0,0,true),iris=city.place(light,0,0,0,0,true)
  mount.add(ring,iris)
  ring.name='Nine lenses'
  lampGlow(ring,stars,26)
  return t=>{
    const near=t&&city.camera?ease((164-city.camera.position.distanceTo(f.p))/112):0
    ring.position.z=3+near*8
    ring.scale.setScalar(1+.1*near)
    ring.rotation.z=t*.14+near*.62
    iris.position.z=-3-near*10
    iris.scale.setScalar(1+near*.35)
    iris.rotation.z=-t*.3-near*.88
  }
}

// A rotating music roll, with a different name inlaid on its underside.
// Turn it over once every four bars of Pearl Diver. The still pose gives
// the second inscription to players who prefer reduced motion.
export function musicRoll(city){
  const roll=city.place(new Section(),3,22,-476.9,0,true)
  roll.name='Organ roll'
  for(const [index,word] of ['NAMOR','ROMAN'].entries()){
    const panel=new Section()
    panel.block(jade,0,0,1.33,37,8,2.66)
    panel.block(ink,0,0,2.71,36,7.39,.34)
    for(const s of sides){
      panel.block(gold,0,3.73*s,2.98,36,.48,.64)
      panel.block(gold,s*18,0,2.98,.54,7.9,.64)
    }
    lettering(panel,word,index?gold:ice,0,0,3.13,27,4.13)
    const plate=city.place(panel,0,0,0,0,true)
    plate.rotation.x=index*Math.PI
    roll.add(plate)
  }
  const wings=new Section()
  for(const s of sides){
    wings.beam(gold,[s*18,0,0],[s*24,0,0],1.42)
    wings.block(ink,s*23,0,-2,5.3,9,6)
    for(let i=0;i<4;i++){
      wings.beam(i%2?ice:gold,[s*21,1-i*1.4,2],[s*(30-i*1.5),5-i*2,2],1.13)
    }
  }
  city.place(wings,3,22,-476.9).name='Winged score'
  return t=>{
    const beat=t*144/60%32
    roll.rotation.x=Math.PI*(ease((beat-4)/2)+ease((beat-20)/2))
  }
}
