import {Section,TAU,sides} from './city-geometry.mjs'
import {type} from './city-bne-gardens.mjs'

const {sin,cos,PI}=Math
const soot=0x21213c,burgundy=0xa4404d,blush='#ff6785',lemon='#ffce5a',ivory='#fff6bf'
const teal='#3af4cf',grape='#6749cb',indigo='#161235'

function disc(b,tint,x,y,z,w,h=w){
  const p=i=>[x+w*cos(i*TAU/24),y+h*sin(i*TAU/24),z]
  for(let i=0;i<24;i++)b.face(tint,[x,y,z],p(i),p(i+1))
}

function face(b){
  for(const s of sides){
    const ear=(tint,a,d,e)=>b.face(tint,s>0?a:e,d,s>0?e:a)
    ear(indigo,[9*s,4,0],[7*s,13,0],[s*.65,7,0])
    ear(blush,[s*7.89,4.41,.1],[s*6.71,10.83,.1],[s*3.5,6,.1])
  }
  disc(b,'#eb5832',0,-3,.3,9,6.4)
  disc(b,lemon,0,-2,.4,7,5.8)
  disc(b,'#a3a0ca',0,1,.5,8.9,7.52)
  for(const s of sides){
    disc(b,indigo,s*3.38,1.19,.6,2.39,3.1)
    disc(b,ivory,s*3.38-.61,2.2,.7,.78)
    disc(b,blush,s*5.79,-1.47,.8,1.18,.66)
    disc(b,ivory,s*1.33,-2.48,.9,2.2,1.53)
  }
  disc(b,indigo,0,-1.47,1,1.84,1.12)
  disc(b,ivory,-.52,-1,1.11,.53,.28)
}

function wing(b,s){
  const knots=[[1,2],[9,10],[23,13],[31,11],[39,5],[30,3],[26,-5],[19,-4],[15,-10],[11,-8],[6,-11],[2,-4]]
  const p=([x,y])=>[x*s,y,0]
  const hub=p([12,5])
  for(let j=0;j<knots.length;j++){
    const a=p(knots[j]),c=p(knots[(j+1)%knots.length])
    b.face([grape,teal,'#416bde',indigo,blush,grape][j%6],s>0?c:a,s>0?a:c,hub)
    b.beam(indigo,a,c,.58)
    if(j===2||j===6||j===8)b.beam(ivory,hub,a,.49)
  }
}

// A Yarra Bend flying fox breaks free of its mural at dusk. Painting the
// wings and face twice keeps the joke legible in reduced motion as well.
function flyout(city){
  const b=new Section()
  b.block(0x582a53,0,56,-18,142,106,36)
  b.block(indigo,0,72,0,139,68,.55)
  for(let i=0;i<33;i++){
    const c=[blush,grape,'#29508f','#ff8244'][i%4]
    const x=-69+4*i,y=49+13*sin(.38*i)
    b.face(c,[x,y,.53],[x+5,y,.53],[x+7,45,.53],[x+3,45,.53])
    b.face(c,[x,y,.53],[x+5,y,.53],[x+19,104,.53])
  }
  disc(b,'#fe775f',-19,76,.69,27)
  for(let i=-3;i<=3;i++){
    const y=74+i*6
    b.block(lemon,-19,y,.8,51-i*i*1.74,2.56,.17)
  }
  for(let i=0;i<24;i++){
    const u=sin(i*6.63)*60,y=72+cos(i*5.7)*27,r=1+i%3
    b.face(ivory,[u-r,y,1],[u,y+1.78*r,1],[u+r,y,1],[u,y-1.78*r,1])
  }
  type(b,'AFTER DARK',0,29,1,1.45,teal)
  for(const s of sides){
    b.block(blush,s*70,74,.29,1.3,66,1.6)
    b.block('#c974b6',0,73+s*35,.23,141,1.11,1.43)
  }
  city.place(b,443,0,-675).name='Mural wall'
  const paint=new Section()
  face(paint)
  for(const k of sides)wing(paint,k)
  const stencil=city.place(paint,406,82,-672)
  stencil.name='Painted fox'
  stencil.rotation.z=-.14
  stencil.scale.setScalar(.67)
  const head=new Section()
  face(head)
  const fox=city.place(head,463,96,-651,0,true)
  fox.name='Night flight'
  const pair=sides.map(s=>{
    const b=new Section()
    wing(b,s)
    const joint=city.place(b,0,0,-.25,0,true)
    fox.add(joint)
    return joint
  })
  return t=>{
    const phase=t*TAU*132/120
    fox.position.set(459+10*sin(phase*.16),101+3.4*sin(phase*.5),-652+3.2*cos(phase*.25))
    fox.rotation.set(0,-.32+.31*sin(phase*.27),.1+.15*sin(phase*.17))
    for(let j=0;j<2;j++)pair[j].rotation.z=sides[j]*(.11+.27*sin(phase))
  }
}

function shop(city,x,z,yaw,w,h,n,label){
  const b=new Section(),lit=[lemon,teal,blush,'#86b0ff'][n%4]
  const stone=[0xb8504e,0x84415b,0xc66d5b,0xd48a6c][n%4]
  b.block(stone,0,h*.5,-12,w,h,24)
  b.block(0xe99f6c,0,h-.84,-12,w+.42,1.6,25)
  b.block(soot,0,h-2,-12,w+.2,.71,24.6)
  b.block(0x3a2949,0,20,0,w-2,12,.71)
  b.block(lit,0,21,.61,w-4,.83,.63)
  const bays=Math.floor(w/8)
  for(let i=0;i<bays;i++){
    const u=w/bays*(i+.5)-w*.5
    b.block(i%2?'#ed914e':'#92517a',u,18,.59,w/bays-1.19,4.56,.72)
    b.block(soot,u,18,1,.44,5,.38)
    for(let y=38;y<h-4;y+=9){
      const pane=(color,d,r,h)=>b.face(color,[u-r,y-h,d],[u+r,y-h,d],[u+r,y+h,d],[u-r,y+h,d])
      pane(soot,.15,w/bays*.5-1,3.23)
      pane(i%3===1?lit:0x585081,.25,w/bays*.5-1.5,2.69)
      pane(soot,.36,.18,2.73)
    }
  }
  b.block(soot,0,31,1,w-.71,5.91,2.2)
  type(b,label,0,31,2.28,Math.min(.55,(w-2)/(label.length*6)),lit)
  for(const s of sides)b.block(lit,0,31+s*2.96,1.2,w+.22,.38,2.07)
  for(let i=0;i<10;i++){
    const tint=i%2?0xf8dabb:burgundy,u=w*(i/10-.45)
    b.block(tint,u,23.6,2.6,w/10,.83,5.3)
    b.block(tint,u,22.8,5.1,w/10,1.29,.46)
  }
  city.place(b,x,0,z,yaw).name=label
}

function cafe(city){
  const b=new Section()
  // A saucer big enough for a roof garden, a heart in the foam and
  // a smaller coffee on the awning by the edge of Pip's landing pad.
  b.drum(0xffe2b6,0,43,0,7,13,2.28,16)
  b.drum(0x83a7c1,0,45,0,5.16,6,1.47,16)
  b.drum('#fff3d2',0,46,0,6,10,11,16)
  b.drum(0xa84526,0,56.94,0,9.35,9.35,.43,16)
  for(let i=0;i<14;i++){
    const p=j=>[8.14+6.64*cos(-2.23+3.84*j/14),51.83+4.92*sin(-2.23+3.84*j/14),0]
    b.beam('#fff3d2',p(i),p(i+1),1.63)
  }
  for(const s of sides){
    b.drum(ivory,s*2,57.41,0,2.77,2.77,.17,9)
    b.face(ivory,[s*4.79,57.53,0],[0,57.53,5],[0,57.53,0])
    for(let i=0;i<10;i++){
      const p=j=>[s*3+1.57*sin(j*.74),58+1.41*j,0]
      b.beam('#ffc875',p(i),p(i+1),.81)
    }
  }
  for(const s of sides){
    disc(b,indigo,s*2.91,50.68,8.63,1.07,1.52)
    disc(b,ivory,s*2.91-.23,51.22,8.71,.45)
    disc(b,blush,s*5.23,50,8.58,1.38,.59)
    b.beam(indigo,[0,48.26,8.61],[s*1.47,49.17,8.61],.56)
  }
  city.place(b,176,0,-541).name='Latte art'
  const c=new Section()
  c.drum(0xe4ad84,0,23.9,0,2.73,2.75,.42,12)
  c.drum(ivory,0,24.29,0,2.47,2.47,.16,12)
  for(const s of sides){
    c.drum(0xfdf2d0,5.13*s,24.1,0,.83,1.27,2,9)
    c.drum(0x803322,5.13*s,26.12,0,1.19,1.19,.14,9)
    c.drum(blush,5.13*s,24.97,0,1.1,1.2,.5,9)
  }
  city.place(c,176,0,-524).name='A quick break'
}

function festoons(city){
  const b=new Section()
  for(const [x,z,y] of [[119,-494,46],[146,-494,48],[205,-494,47],[230,-494,48]]){
    const p=i=>[x,y-6*cos(i*PI/20),z+3.34*i]
    for(let i=-10;i<10;i++){
      b.beam(soot,p(i),p(i+1),.32)
      const [u,v,w]=p(i)
      b.block(soot,u,v-.61,w,.52,1.28,.52)
      b.drum(i%3?lemon:blush,u,v-2.01,w,.76,1,1.41,5)
    }
  }
  city.place(b,0,0,0).name='Laneway lights'
}

export function lanes(city){
  // Brick lanes close in before the climb. The short names stay readable
  // over the awnings from the cockpit as well as from an overhead camera.
  for(const lot of [
    [18,-474,1.21,45,52,2,'WAX LAB'],[51,-510,.54,42,43,1,'HUM'],
    [97,-528,.13,38,51,0,'VINYL'],[134,-528,0,34,56,3,'TWANG'],
    [176,-528,0,48,44,0,'DOZE BEAN'],[219,-528,0,35,56,1,'PLAY'],
    [257,-539,.34,37,50,2,'NEON JAM'],[292,-561,.65,39,58,3,'IN FLUX'],
    [120,-464,PI,38,47,2,'SLICE'],[159,-464,PI,39,61,1,'LOOP'],
    [202,-464,PI,44,55,3,'HIGH NOTE'],[248,-464,PI,41,68,0,'WATTLE'],
    [288,-476,-2.8,40,58,2,'DUSK'],[325,-497,-2.52,33,71,1,'TIDE'],
    [353,-620,.76,49,77,0,'CHORUS'],[542,-649,-.63,74,102,2,'NIGHT SHIFT']
  ])shop(city,...lot)
  cafe(city)
  festoons(city)
  return flyout(city)
}
