import {Section, sides, TAU} from './city-geometry.mjs'
import {type} from './city-bne-gardens.mjs'

const {sin,cos,PI}=Math
const biscuit='#ffb444', butter='#ffe38e', tile=0xb75839, mint='#38c59b', copper=0x206467
const trim='#ffc768', lamp='#ffedb2', soot=0x25213c, glass=0x394265

function dial(b,x,y,z,r,minute){
  const p=(a,d,t)=>[x+r*d*sin(a),y+r*d*cos(a),z+t]
  const large=r>2,n=large?36:16
  for(let j=0;j<n;j++){
    const a=j*TAU/n,d=(j+1)*TAU/n
    b.face(soot,p(a,1.16,0),p(0,0,0),p(d,1.16,0))
    b.face('#fff9d5',p(a,1,.09),p(0,0,.09),p(d,1,.09))
    if(j%(large?3:4)===0){
      const l=(j*4)%n===0?.73:.83
      b.face(soot,p(a-.064,l,.13),p(a+.064,l,.13),p(a+.064,.95,.13),p(a-.064,.95,.13))
    }
  }
  for(const [angle,l] of [[-.96,.58],[minute,.82]]){
    b.face(soot,p(angle-PI/2,.12,.17),p(angle+PI,.17,.17),p(angle+PI/2,.12,.17),p(angle,l,.17))
  }
}

function entrance(city){
  const b=new Section()
  b.block(biscuit,0,15,0,42,31,39)
  b.block(tile,0,3.7,0,43,7.6,40)
  b.block(butter,0,30,0,44,1.7,41)
  b.block(tile,0,31.5,0,43,1.3,40)
  for(let i=0;i<6;i++)b.block(0xd7aa97,0,i*.41,23-i*.5,32,.52,6-i*.63)
  for(const s of sides){
    b.block(tile,17*s,17,19.99,6,27,1.4)
    for(const k of sides){
      const x=s*17+k*2
      b.block(butter,x,15,20.7,1.71,26,1.56)
      for(const y of [5,26,28])b.block(trim,x,y,20.91,2.18,.61,1.95)
    }
    for(let i=0;i<3;i++)b.block(glass,s*17,7+i*7,20.9,2.2,5,.42)
    b.block(biscuit,s*17,31,19.71,7.6,6.31,5.91)
    b.drum(copper,s*17,34.11,19.71,4.19,4.05,1.33)
    b.drum(mint,s*17,35.44,19.71,4.05,1.94,2.47)
    b.drum(trim,s*17,37.91,19.71,1.08,0,4.03)
    b.face(biscuit,[0,42,20.61],[17*s,29,20.61],[17*s,28,20.61],[0,28,20.61])
    b.beam(tile,[0,42,20.77],[17*s,30,20.77],2.16)
    b.beam(butter,[0,43,21.19],[17*s,31,21.19],1.08)
    // Vermilion festival banners hang between the paired columns.
    b.block('#b6283b',s*17,16,21.44,2.54,16,.23)
    for(let j=0;j<3;j++){
      const x=s*17,y=11+4.54*j
      b.face(j===1?butter:trim,[x-1.26,y,21.6],[x,y-2.22,21.6],[x+1.26,y,21.6],[x,y+2.22,21.6])
    }
  }
  for(let i=-2;i<=2;i++){
    const z=i*7.4
    b.block(tile,21,15,z+3.58,1.4,29,1.28)
    for(let j=0;j<3;j++){
      const y=7+j*8.79
      b.block(soot,21.15,y,z,1.04,6.94,4.9)
      b.block((j+i)%3?trim:glass,21.73,y,z,.17,5.84,3.94)
      b.block(copper,21.91,y,z,.24,6,.56)
    }
  }
  b.block(soot,0,9,20.08,28,14,1.09)
  for(let i=-4;i<=4;i++){
    const x=i*3.1
    b.block(glass,x,6,20.82,2.81,7.1,.55)
    b.block(trim,x,8.63,21.14,2.51,.72,.31)
    dial(b,x,11.81,21.33,1.32,i*.69)
  }
  // Fanlight with radial glazing bars above the row of departure clocks.
  const fan=(i,r,z)=>[r*cos(i*PI/18),16+r*sin(i*PI/18),z]
  for(let i=0;i<18;i++){
    b.face(i%3===0?'#ec8553':'#77374a',fan(i,12.5,20.84),fan(i+1,12.5,20.84),[0,16,20.84])
    b.beam(butter,fan(i,13.17,21.16),fan(i+1,13.17,21.16),1.47)
    b.beam(soot,fan(i,1,21.09),fan(i,12.62,21.09),.46)
    b.beam(copper,fan(i,7,21.27),fan(i+1,7,21.27),.4)
  }
  b.block(copper,0,15.2,21.48,30.81,3.31,4.5)
  type(b,'FLINDERS STREET STATION',0,15.24,23.78,.201,lamp)
  for(const y of [13.58,16.89])b.block(trim,0,y,21.52,30.94,.27,4.76)
  dial(b,0,34.59,22.04,3.91,1.06)
  // Shrinking copper rings with raised meridian seams and a lantern.
  const rings=[[30,19],[36,19],[42,18.8],[48,16.9],[53,13.4],[56,9.2],[58,5.1]]
  for(let i=1;i<rings.length;i++){
    const [y,r]=rings[i-1],[v,s]=rings[i]
    for(let j=0;j<16;j++){
      const a=TAU*j/16,d=TAU*(j+1)/16
      const tint=['#1b886f','#2aad8b',mint,'#78dbac','#61dbac',mint,'#2aad8b','#118976']
      const p=(r,y,a)=>[r*cos(a),y,1+r*sin(a)]
      b.face(i===1?copper:tint[j%8],p(r,y,a),p(s,v,a),p(s,v,d),p(r,y,d))
      b.beam(copper,p(r,y,a),p(s,v,a),.61)
    }
  }
  b.drum(copper,0,58,1,5.6,5.6,1.41,12)
  b.drum(lamp,0,59.4,1,3.34,3.34,4.68,10)
  for(let j=0;j<10;j++)b.block(copper,3.28*cos(TAU*j/10),61.81,1+3.28*sin(TAU*j/10),.65,4.92,.67)
  b.drum(copper,0,64,1,4.8,1.45,4.41,10)
  b.drum(trim,0,68.4,1,.77,.29,6.7)
  const corner=city.place(b,-73,13,-242,.55)
  corner.name='Under the clocks'
  corner.scale.set(1.36,1.13,1.24)
}

function concourse(city){
  const b=new Section()
  b.block(biscuit,-166,25.5,-256,159,25,40)
  b.block(copper,-166,39,-256,162,3,42)
  b.block(tile,-166,42,-256,157,3,38)
  for(const s of sides){
    for(let i=0;i<15;i++){
      const x=-112-9*i,z=-256+s*20
      const pane=(c,u,y,d,w,h)=>{
        const pt=(a,v)=>[x+u+a*s,y+v,z+d*s]
        b.face(c,pt(-w,-h),pt(w,-h),pt(w,h),pt(-w,h))
      }
      pane(tile,4,25,.81,1.03,12)
      for(let k=0;k<3;k++){
        const y=17+7.65*k
        pane(k===1?0x39415a:0x632f40,0,y,.16,2.57,3.02)
        pane(i%3?trim:glass,0,y,.33,2,2.49)
        pane(tile,0,y,.48,.24,2.55)
      }
    }
    b.block(butter,-165,29,-256+21*s,161,.84,1.26)
    b.block(trim,-165,37,-256+21*s,161,.38,1.26)
  }
  // A secondary, square clock tower at the far end of the station.
  b.block(tile,-247,34,-256,22,43,26)
  b.block(biscuit,-247,54,-256,19,11,22)
  b.block(butter,-247,60,-256,21,1.7,24)
  dial(b,-247,54,-244.8,4.1,-2.26)
  b.drum(copper,-247,60.84,-256,15.5,4.2,12,4,PI*.25)
  b.drum(trim,-247,72.84,-256,.66,.31,6)
  for(let j=0;j<3;j++){
    const z=-225+j*11.5
    b.block(soot,-246,14.23,z,276,2.44,10.2)
    b.block(0x537c87,-246,20.78,z,276,1.13,10.3)
    for(let i=0;i<10;i++){
      const x=-120-27*i
      b.block(copper,x,17.7,z,.82,5.88,.9)
      b.block(lamp,x,19.96,z,19,.64,8.77)
    }
  }
  city.place(b,0,0,0).name='Flinders Street Station'
}

// A pinwheel of five triangles repeats in zinc, sandstone and glass.
// Shear each wall and fold one corner of the roof up from the deck.
function square(city){
  const b=new Section(),palette=[0xbd8e83,0xd5a18d,0x768ba7,0xffddac,0xc57868,0x325476,0x92c2ce]
  b.block(0x925869,116,11,-246,162,4,108)
  for(let i=0;i<8;i++)b.block(0xcd9781,45+i*1.7,13+i*.48,-244,4,.59+i*.92,71)
  for(const [x,z,w,d,h,t] of [[82,-217,55,35,31,11],[140,-246,58,64,42,-16],[93,-279,71,29,26,-11],[193,-252,41,87,21,6]]){
    const bottom=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
    const top=bottom.map(([u,v],i)=>[u-4,13+h+(i%2?t:0),v+(i===3?8:3)])
    b.face(0x395065,top[0],top[3],top[1])
    b.face(0x609cba,top[1],top[3],top[2])
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      const p=(u,v)=>{
        const [l,r]=bottom[j],[m,n]=bottom[k],a=top[j],e=top[k]
        return [(l+(m-l)*u)*(1-v)+(a[0]+u*(e[0]-a[0]))*v,
          13+v*(a[1]+(e[1]-a[1])*u-13),(r+(n-r)*u)*(1-v)+(a[2]+u*(e[2]-a[2]))*v]
      }
      const across=Math.ceil((j%2?d:w)/9),rows=Math.ceil(h/8)
      for(let l=0;l<across;l++)for(let m=0;m<rows;m++){
        const a=p(l/across,m/rows),q=p((l+1)/across,m/rows)
        const e=p((l+1)/across,(m+1)/rows),f=p(l/across,(m+1)/rows)
        const o=p((l+.39)/across,(m+.58)/rows),r=p((l+.58)/across,m/rows)
        const tint=(m*3+l*5+j)%7
        b.face(palette[tint],a,o,r)
        b.face(palette[(tint+1)%7],r,o,q)
        b.face(palette[(tint+4)%7],q,o,e)
        b.face(palette[(tint+2)%7],e,o,f)
        b.face(palette[(tint+5)%7],f,o,a)
      }
      b.beam('#ffdf9e',top[j],top[k],.47)
    }
  }
  city.place(b,0,0,0).name='Federation Square'
}

function cathedral(city){
  const b=new Section(),sand=0xedb27f
  b.block(sand,0,15,-14,51,32,84)
  for(const s of sides){
    b.face(0x495873,[s*26,31,28],[s*26,31,-56],[0,46,-56],[0,46,28])
    b.face(sand,[s*26,31,28],[0,46,28],[0,31,28])
    for(let i=0;i<7;i++){
      const z=16-i*10
      b.block(0x65384b,s*25.62,17,z,1.07,18,4.71)
      b.block(trim,s*26.19,16,z,.42,14.78,2.39)
      b.block(0xd6936c,s*26,15,z-4.88,3.48,30,1.98)
    }
  }
  for(const [x,z,h,r] of [[-19,25,40,7],[19,25,40,7],[0,-20,56,11]]){
    b.block(sand,x,h*.5,z,2*r,h,2*r)
    for(let i=1;i<7;i++)b.block(0xad644b,x,h*i/7,z,2*r+.39,1.42,2*r+.39)
    for(const s of sides)for(const k of sides){
      b.block(0xd79c75,x+s*r,h*.54,z+k*r,1.88,h*1.07,1.88)
      b.drum(0xf4b076,x+s*r,h*1.07,z+k*r,1.6,0,7.88,5)
      for(const [u,v] of [[s*.38,k],[s,k*.38]]){
        b.block(soot,x+u*r,h-7,z+v*r,2.86,11,2.86)
        b.block(trim,x+u*(r+.72),h-7,z+v*(r+.72),1.54,8.62,1.54)
      }
    }
    b.drum(0xbe765d,x,h,z,r*1.24,0,.93*h)
    b.drum(trim,x,h*1.91,z,.44,.1,5)
  }
  city.place(b,74,13,-359,-PI/2).name='St Paul’s'
}

export function squareMile(city){
  entrance(city)
  concourse(city)
  square(city)
  cathedral(city)
}
