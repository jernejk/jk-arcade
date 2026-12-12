// The Old Vine House at the back of the stage is the existing Lent building.
// Enamel, foil and wood are painted facet by facet so each moving part of a
// puppet can be drawn as a single mesh, including its tiny illuminated bits.
import * as T from './three.mjs'
import { Section, sides, TAU, lampGlow } from './city-geometry.mjs'

const {sin,cos,PI}=Math
export const gold='#ffd16d', white='#fff6cf', ink='#190f32', red='#f33d53'
const brass=['#9b4d2e','#ffa44c',gold,white]
const glaze=['#7460a0','#aea4e0','#f9d9e1','#fff7df']

export function carving(parent,name,b,x=0,y=0,z=0) {
  b.lights.mesh(parent,new T.MeshBasicMaterial({vertexColors:true}))
  const node=parent.children.at(-1)
  node.name=name
  node.position.set(x,y,z)
  return node
}

// Lathed forms with a baked top light. Radii are independent on each axis.
export function oval(b,palette,x,y,z,w,h,d,n=8) {
  const ring=(i,k)=>[x+w*cos(k)*cos(i*TAU/n),y+h*sin(k),z+d*cos(k)*sin(i*TAU/n)]
  for(let i=0;i<n;i++) {
    for(let j=0;j<4;j++) {
      const a=(j-2)*PI/4,u=a+PI/4
      const c=Array.isArray(palette)?palette[j]:palette
      if(j===0)b.face(c,[x,y-h,z],ring(i,u),ring(i+1,u))
      else if(j===3)b.face(c,ring(i,a),[x,y+h,z],ring(i+1,a))
      else b.face(c,ring(i,a),ring(i,u),ring(i+1,u),ring(i+1,a))
    }
  }
}

export function rosette(b,x,y,z,r,hue=red) {
  for(let i=0;i<6;i++) {
    const u=i*TAU/6
    const p=(a,w)=>[x+w*r*cos(a),y+w*r*sin(a),z]
    b.face(hue,[x,y,z+.06*r],p(u-.5,.48),p(u,1),p(u+.5,.48))
  }
  oval(b,gold,x,y,z+.05*r,.28*r,.28*r,.2*r,5)
}

// Repeated carved vine frieze. Fruit is solid on the sides as well as the face.
export function grapes(b,x,y,z,r) {
  for(let row=0;row<3;row++) {
    for(let i=0;i<3-row;i++) {
      const u=x+(i-1+row*.5)*r*.82,v=y-row*r*.74
      const c=(row+i)%2?'#aa54fa':'#d670ff'
      b.drum('#6721b3',u,v-r*.5,z,.08*r,.48*r,.51*r,5)
      b.drum(c,u,v,z,.48*r,.25*r,.39*r,5)
    }
  }
  for(const s of sides){
    const p=(a,h,d)=>[x+s*a*r,y+h*r,z+d*r]
    const leaf=[p(0,.37,0),p(.41,.92,0),p(1.5,1.03,0),p(1.17,.45,0),p(.62,.23,0)]
    if(s===1)leaf.reverse()
    for(let i=0;i<5;i++)b.face(i<2?'#86d657':'#259b64',p(.64,.63,.23),leaf[i],leaf[(i+1)%5])
  }
}

function hat(b,reeds) {
  const pine=reeds?'#8d2456':'#0a6955',light=reeds?'#db3454':'#21846a'
  b.drum(ink,0,10.06,0,3.73,3.77,.26,14)
  b.drum(pine,0,10.32,0,3.82,2.45,.43,14)
  b.drum(light,0,10.72,0,2.8,1.9,1.18,12)
  b.drum(pine,0,11.9,0,1.91,1.46,.18,12)
  b.drum(gold,0,10.73,0,2.88,2.77,.2,12)
  b.drum(reeds?'#233151':red,0,10.93,0,2.76,2.55,.32,12)
  const s=reeds?1:-1
  // Cut feather behind the rosette, with a split vane and a bright spine.
  const p=(u,h)=>[s*(2.08+u),10.72+h,1.74-h*.19]
  for(let j=0;j<8;j++) {
    const u=j*.185,v=j*.39,r=.9*sin(.16+PI*j/8)
    b.beam(j%2?white:'#ffe7ab',p(u-r*.55,v+.49),p(u+r,v),.22,.24)
  }
  b.beam(gold,p(0,0),p(1.48,3.39),.16)
  rosette(b,s*2.18,10.98,1.98,.88,reeds?'#ffefe3':red)
}

function player(parent,reeds) {
  const b=new Section()
  for(const s of sides) {
    const x=1.14*s
    b.drum('#3f2750',x,.4,0,.59,.6,2.2)
    oval(b,['#19102c','#341838','#552750','#994360'],x,.68,.45,1.02,.69,1.4)
    b.block(gold,x,.87,1.67,.66,.33,.18)
    b.drum(white,x,.98,0,.67,.74,.78)
    oval(b,glaze,s*2.32,5.22,.2,1.18,1.17,1.13)
    // A pair of large brass headphones with enamel inlays.
    oval(b,brass,3.07*s,8.33,0,.54,1.14,1.24)
    oval(b,ink,3.45*s,8.33,0,.22,.78,.81)
    oval(b,'#52ffcb',3.59*s,8.33,0,.15,.42,.48)
  }
  b.drum(reeds?'#821645':'#2b2347',0,1.67,0,2.82,2.01,1.46,12)
  b.drum(gold,0,1.86,0,2.82,2.73,.17,12)
  b.drum(reeds?'#e7385e':'#195849',0,2.08,0,2.63,1.82,1,12)
  b.drum(ink,0,3,0,2.01,1.95,.42,12)
  b.drum(reeds?'#157464':'#c52443',0,3.41,0,1.96,2.25,2.48,12)
  for(const s of sides)b.beam(gold,[s*1.27,5.82,1.87],[s*.32,3.41,2.06],.18)
  for(let j=0;j<4;j++)b.block(white,0,3.85+j*.51,2.15,.23,.22,.15)
  oval(b,glaze,0,8.5,0,3.31,2.67,2.35,12)
  oval(b,'#533469',0,8.46,.8,3.16,2.13,2.03,12)
  oval(b,ink,0,8.51,.97,3.05,1.99,2.04,12)
  const led=reeds?'#ffce64':'#70ffe3'
  for(const s of sides) {
    b.block('#fc5977',s*1.91,7.99,2.54,.63,.19,.14)
    if(reeds) {
      oval(b,led,s*1.27,8.89,2.89,.31,.59,.17)
      b.block(white,s*1.27,9.11,3.03,.18,.2,.09)
    } else {
      b.beam(led,[s*1.69,8.76,2.79],[s*1.25,9.18,2.91],.22)
      b.beam(led,[s*1.25,9.18,2.91],[s*.84,8.76,2.98],.22)
      b.beam(led,[s*.64,8.1,3],[0,7.73,2.99],.17)
    }
  }
  if(reeds)oval(b,led,0,7.96,2.99,.33,.31,.19)
  hat(b,reeds)
  const body=carving(parent,reeds?'Lent · Clarinet':'Lent · Accordion',b,reeds?5.36:-5.36)
  body.rotation.y=reeds?-.32:.16
  return body
}

function clarinet(parent) {
  const b=new Section()
  // Local origin at the mouthpiece, bell extending down local -Y.
  b.drum(ink,0,-6.22,0,.42,.31,6.23)
  for(const h of [-.9,-1.2,-3.42,-5.98])b.drum(gold,0,h,0,.44,.44,.16)
  b.drum('#35163d',0,-7.51,0,.98,.37,1.53,9)
  b.drum(gold,0,-7.52,0,1.04,1.04,.29,9)
  b.drum(ink,0,-7.55,0,.85,.84,.16,9)
  b.beam(white,[.28,-1.5,.34],[.28,-5.8,.43],.1)
  for(let i=0;i<8;i++){
    const y=-1.65-i*.55
    oval(b,brass,.17*(i%2?1:-1),y,.42,.17,.17,.08,5)
  }
  for(const s of sides) {
    const h=-3.4-s*.92
    b.beam('#bdb2e7',[s*2.47,-1.19,-2.37],[s*1.87,h,-.76],.81)
    b.beam(white,[s*1.87,h,-.76],[s*.54,h,0],.76)
    oval(b,brass,s*.55,h,0,.48,.55,.49)
    for(let i=-1;i<2;i++)b.block(white,s*.46,h+i*.31,.44,.53,.19,.19)
  }
  return carving(parent,'Bell and keys',b,0,7.96,3.1)
}

function accordion(parent) {
  const b=new Section(),bass=new Section(),folds=new Section()
  for(const s of sides) {
    const part=s===1?bass:b,x=s===1?0:-2.74
    part.block('#781b42',x,0,0,1.8,3.64,1.91)
    part.block(red,x,.05,.76,1.86,3.29,.63)
    for(const h of [-1.7,1.7])part.block(gold,x,h,0,1.83,.16,1.94)
    part.block(ink,x,0,1.09,1.42,3.04,.11)
    part.beam('#abb2df',[x+.94*s,.25,-2.35],[x+1.18*s,-.22,-.25],.83)
    oval(part,brass,x+1.11*s,-.23,0,.64,.73,.92)
  }
  for(let i=0;i<10;i++){
    const y=-1.33+i*.3
    b.block(white,-2.74,y,1.19,1.2,.26,.12)
    if(i%5!==0&&i%5!==3)b.block(ink,-3.02,y+.15,1.3,.73,.16,.15)
    for(const s of sides)bass.block(i%2?white:gold,.39*s,y,1.21,.2,.18,.18)
  }
  rosette(bass,0,0,1.3,.45)
  // Hinge spacing changes, but the keys and bass buttons never stretch.
  for(let i=0;i<11;i++){
    const x=i/11
    folds.block('#431637',x+.045,0,0,.093,3.2,1.59)
    folds.block(i%2?gold:'#f75d5e',x,0,0,.037,3.36,1.75)
  }
  const shell=carving(parent,'Ivories',b,0,4.16,2.86)
  const pleats=carving(shell,'Bellows',folds,-1.91)
  const left=carving(shell,'Bass buttons',bass)
  return extent=>{
    pleats.scale.x=extent
    left.position.x=extent-1.03
    shell.rotation.z=-.07+.05*(extent-3.4)
  }
}

export function band(parent) {
  const group=new T.Group()
  parent.add(group)
  group.position.set(-44,8.2,-205)
  group.rotation.y=.1
  const b=new Section(), lights=[]
  b.block('#4d2147',0,-1.84,0,37,3.13,10)
  for(let i=0;i<11;i++)b.block(i%2?'#ab5244':'#bd5b46',0,-.21,i-5,37,.4,.98)
  b.block('#681737',0,-1.49,5.12,37,2.19,.37)
  for(const h of [-.57,-2.41])b.block('#ffbe6e',0,h,5.34,37,.11,.09)
  for(let i=-7;i<=7;i++) {
    const x=i*2.5
    rosette(b,x,-1.49,5.39,.8,i%2?'#ff7065':'#fbaa44')
  }
  for(const s of sides) {
    b.block('#743243',s*17,8.6,-3,.49,21.5,.57)
    b.drum(gold,s*17,19.34,-3,.11,.42,.69)
    for(let i=0;i<2;i++){
      const x=s*(12.8+i*3.52)
      b.drum('#692842',x,0,1,1.74,2.15,3.05,10)
      for(const h of [.47,2.4])b.drum(gold,x,h,1,1.88+h*.14,1.92+h*.14,.16,10)
      grapes(b,x,1.72,3.06,.87)
      for(let n=-1;n<=1;n++)grapes(b,x+n*1.12,3.66+.22*n,1.07,1.13)
    }
  }
  const point=i=>[i*17/13,15.88+3.4*(i/13)**2,-3]
  for(let i=-13;i<=13;i++) {
    const p=point(i)
    if(i<13)b.beam('#4f2950',p,point(i+1),.072)
    const c=i%3?gold:white
    b.block('#8d4d33',p[0],p[1]-.2,p[2],.17,.4,.16)
    b.drum(c,p[0],p[1]-.64,p[2],.07,.21,.39,6)
    lights.push([p[0],p[1]-.57,p[2]+.17,c])
  }
  carving(group,'Festival Lent · grape harvest',b)
  lampGlow(group,lights,3.1)
  const glow=group.children.at(-1)
  const lead=player(group,false), reeds=player(group,true)
  const breathe=accordion(lead), sway=clarinet(reeds)
  return (t,visible,saver)=>{
    group.visible=visible
    if(!visible)return
    glow.visible=!saver
    const beat=t*TAU
    lead.rotation.z=.047*sin(beat)
    reeds.rotation.z=.064*sin(beat-.86)
    lead.position.y=.21*(1-cos(beat*2))
    reeds.position.y=.17*(1-cos(beat*2-.66))
    breathe(3.36+.91*sin(t*PI+.53))
    sway.rotation.x=-.48-.13*sin(beat*.5)
    sway.rotation.z=-.31+.14*cos(beat)
  }
}
