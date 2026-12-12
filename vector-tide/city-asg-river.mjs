import {Color} from './three.mjs'
import {Section, sides, TAU, lampGlow} from './city-geometry.mjs'
import {skerry} from './city-asg-halls.mjs'
import {oval} from './festival-mb-band.mjs'

const {cos,sin}=Math
const water=['#036a99','#128caf','#2282aa','#209faf','#328bba','#237bb1']
const foam=['#8cfcff','#defff8','#60e8e2','#4cceda']
const gold='#ffcd69',amber='#b35734',wood='#5c2a46'

// Paint a continuous gradient across adjoining facets on the suspended river.
function surface(b,points,colors){
  b.face(water[0],...points)
  const rgb=b.lights.colors
  for(let i=0;i<4;i++)colors[i].toArray(rgb,rgb.length-12+i*3)
}

// Clinker-built ship. Each strake sweeps up at the ends, carrying the
// gilded rail into the long neck and curled tail of a sea creature.
function ship(city){
  const b=new Section()
  const deck=(x,k,s)=>[x,1+k*1.54+7*(x/37)**4,s*(4+k*1.4)*(1-(x/37)**2)]
  for(const s of sides){
    for(let i=0;i<16;i++){
      const x=(i-8)*37/8,v=x+37/8
      for(let k=-1;k<3;k++){
        const a=deck(x,k,s),c=deck(v,k,s),d=deck(x,k+1,s),e=deck(v,k+1,s)
        if(s>0)b.face(k%2?amber:wood,a,d,e,c)
        else b.face(k%2?amber:wood,c,e,d,a)
        b.beam(k===2?gold:amber,d,e,k===2?.76:.3)
      }
      if(s>0)b.face('#d98247',deck(x,3,-1),deck(x,3,1),deck(v,3,1),deck(v,3,-1))
    }
    for(let j=-5;j<=5;j++){
      const x=j*4.57,z=s*(8.54*(1-(x/37)**2)),y=4+7*(x/37)**4
      oval(b,gold,x,y,z,2.17,2.17,.51)
      oval(b,j%2?'#2e3273':'#933b5e',x,y,z+s*.28,1.8,1.8,.37)
      oval(b,'#ffe8a9',x,y,z+s*.68,.51,.51,.37,6)
    }
    b.beam(gold,[0,40,0],[s*23,6,0],.22)
    b.beam(gold,[0,41,0],[0,6,s*7.9],.24)
  }
  const prow=[[-35,10],[-38,15],[-36,21],[-39,25],[-44,24],[-46,21]]
  const tail=[[35,10],[40,15],[40,19],[37,21],[35,18],[37,17]]
  for(const curve of [prow,tail]){
    for(let j=1;j<curve.length;j++){
      const [x,y]=curve[j-1],[u,v]=curve[j]
      b.beam(gold,[x,y,0],[u,v,0],3.7-.49*j)
    }
  }
  for(const s of sides){
    b.beam(gold,[-39,25,0],[-36,29,s*2],.87)
    oval(b,'#9dffff',-40,25,s*1.4,.87,.87,.52,5)
  }
  b.drum(wood,0,5,0,1,.53,41)
  const rig=new Section()
  rig.beam(amber,[0,40,-16],[0,40,16],1.29)
  b.beam(gold,[0,45,0],[11,45,0],.4)
  b.face('#ff587e',[0,45,0],[13,43,0],[0,41,0])
  b.face('#ff587e',[0,41,0],[13,43,0],[0,45,0])
  const stripes=['#674abc','#7463e6','#638dff','#54d8ff','#45ffe0','#a8ffad','#ffec83']
  const sail=(i,j)=>[-.8-8*sin(j*Math.PI/8)*(1-.24*((i-7)/7)**2),40-j*3.4,(i-7)*2]
  for(let i=0;i<14;i++){
    for(let j=0;j<8;j++){
      const c=stripes[(Math.abs(6-i)+Math.floor(j*.48))%7]
      const a=sail(i,j),u=sail(i+1,j),v=sail(i+1,j+1),w=sail(i,j+1)
      rig.face(c,a,u,v,w)
      rig.face(c,a,w,v,u)
      if(i%2===0||i===13)rig.beam(i%2?gold:'#d9ffff',a,w,.17)
    }
  }
  // A radial sun compass embroidered on both curves of the sail.
  for(const k of sides){
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      const p=(d,t)=>{
        const yy=26.4+d*sin(t),z=d*cos(t)
        return [-.8-8*cos((yy-26.4)*Math.PI/27.2)*(1-.24*(z/14)**2)+k*.44,yy,z]
      }
      const d=i%2?7:10
      for(let j=0;j<3;j++)rig.beam('#fff7c5',p(d*j/3,a),p(d*(j+1)/3,a),.76)
      rig.beam('#fff7c5',p(6,a),p(6,a+TAU/8),.76)
    }
    for(let i=0;i<7;i++){
      const z=(i*1.35+4)*k
      b.beam(foam[i%4],[20+i*2,.34,z],[38+i*2,.34,z+3*k],.44)
    }
  }
  const boat=city.place(b,459,24,87,0,true)
  const yard=city.place(rig,0,0,0,0,true)
  boat.add(yard)
  boat.name='Star sail'
  return t=>{
    boat.position.set(459-51*sin(t*.087),24.45+.36*sin(t*1.28),87+14*cos(t*.087))
    boat.rotation.y=Math.atan2(-14*sin(t*.087),51*cos(t*.087))
    boat.rotation.x=.028*cos(t*.82)
    // The yard stays trimmed to the wind while the hull comes about.
    yard.rotation.y=1.23+.14*sin(t*.51)-boat.rotation.y
  }
}

function cascade(city){
  const b=new Section(),random=city.random,lamps=[]
  skerry(b,74,158,random,27)
  for(let i=0;i<16;i++){
    const a=.45+random()*2.38,x=56*cos(a),z=-56*sin(a),h=12+random()*58
    b.drum(i%2?'#255d91':'#504c92',x,-6,z,14,8,h,6)
    b.drum(i%2?'#65eee6':'#cad4ff',x,h-6,z,8,0,18,6)
    b.drum(gold,x,h-8,z,9,9,2,6)
  }
  b.drum('#2ac2dc',0,.18,8,53,53,1,32)
  const spray=new Section()
  for(let i=0;i<40;i++){
    const x=i*2.4-48,z=37-x*x*.009
    const p=(s,j)=>{
      const u=x+s*2.4
      return [u,[1.2,.78,-6,-25,-84,-150,-161][j],37-u*u*.009+[0,32,45,50,54,60,72][j]]
    }
    const c=['#64ffff','#8affff','#4ac8fc','#2895f2','#2971d8','#55ebff','#e2ffff']
      .map(h=>new Color(h).multiplyScalar(.62+random()*.78))
    for(let j=0;j<6;j++){
      surface(b,[p(0,j),p(0,j+1),p(1,j+1),p(1,j)],[c[j],c[j+1],c[j+1],c[j]])
      if(i%4===0)b.beam(foam[i%4],p(.5,j),p(.5,j+1),.73)
    }
    if(i%2===0){
      const d=-16*random()
      for(let k=0;k<3;k++)spray.beam(foam[i%3],[x,d-k*36,z+58+4*k],[x,d-k*36-9,z+61+4*k],.67)
    }
    oval(b,[water[3],foam[3],foam[0],foam[1]],x,-157+random()*2,z+68,8,6+random()*5,12,6)
    if(i%4===0)lamps.push([x,-147,z+77,foam[i%4]])
  }
  const ledge=city.place(b,777,181,-122)
  ledge.name='Falls'
  lampGlow(ledge,lamps,22)
  const flow=city.place(spray,777,181,-122,0,true)
  flow.name='Flying foam'
  return t=>{flow.position.y=156-(t*32)%36}
}

export function river(city){
  const b=new Section(),random=city.random
  // The stream has no banks. At the edge it freezes into tapering
  // crystal teeth, then pours off the edge of the world at its western end.
  const point=(i,j,h=0)=>[844-i*14,24+h,18+sin(i*.21)*28+j*(17+sin(i*.37+j*.2)*1.55)]
  const shade=(i,j)=>new Color('#194396')
    .lerp(new Color('#24c9d8'),.39+.18*cos(j*1.3+sin(i*.57))+.18*cos(i*.39+j*.72))
    .lerp(new Color('#70fff6'),(j/8)**12*.8)
    .multiplyScalar(.84+.14*cos(i*.81+j*2.4)+.19*sin(i*.24))
  for(let i=0;i<42;i++){
    for(let j=-8;j<8;j++){
      surface(b,[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],
        [shade(i,j),shade(i+1,j),shade(i+1,j+1),shade(i,j+1)])
    }
    for(const s of sides){
      const p=(k,h)=>point(i+k,8*s,h)
      b.face('#20508d',p(0,0),p(1,0),p(1,-8),p(0,-8))
      b.beam(foam[i%4],p(0,0),p(1,0),1.3)
      const [x,y,z]=p(0,0),h=7+random()*37
      b.drum(i%2?'#3aa9bc':'#796be2',x,y-h-2,z,.1,8,h,6)
    }
  }
  for(let j=-8;j<8;j++){
    const p=(k,h)=>point(42,j+k,h)
    b.face(water[(j+8)%6],p(0,0),p(1,0),p(1,-170),p(0,-170))
    b.beam(foam[(j+8)%4],p(0,0),p(0,-131),.72)
  }
  const glints=new Section()
  for(let i=0;i<362;i++){
    const [x,y,z]=point(random()*39,random()*14-7,.26)
    const u=x-1-random()*12,v=z+random()*.6,w=.07+random()*.17
    glints.face(foam[i%4],[x,y,z-w],[u,y,v-w],[u,y,v+w],[x,y,z+w])
  }
  city.place(b,0,0,0).name='Star river'
  const wave=city.place(glints,0,0,0,0,true)
  wave.name='Current'
  const falls=cascade(city),boat=ship(city)
  return t=>{falls(t);boat(t);wave.position.x=-14-14*sin(t*.56)}
}
