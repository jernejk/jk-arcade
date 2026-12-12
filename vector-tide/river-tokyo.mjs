import * as T from './three.mjs'
import {Section, TAU, sides, lampGlow} from './city-geometry.mjs'

export const tokyoStops=[
  {at:.033,title:'Lantern cruise',hint:'A lucky cat welcomes the evening boats with one paw.',
   eye:[104,14,-7],end:[111,9,-43],look:[59,9,-45],fov:49,portraitFov:64},
  {at:.081,title:'Carp in the wind',hint:'Watch three koinobori swim into the evening breeze.',
   eye:[102,40,-130],end:[98,38,-168],look:[43,42,-163],fov:53,portraitFov:65}
]
const pearl='#fff2d3',gold='#ffb941',amber='#ff7638',red='#ef3642',navy=0x24214b

// Open-mouthed fabric tubes. A single draw call flexes the whole family.
// The scale motif follows the cloth around both sides, even on the folds.
function streamers(city){
  const p=[],uv=[],ids=[],colors=[],phase=[]
  const b=new Section()
  b.drum(0x26345c,0,-.5,0,5,4,6,10)
  b.drum(gold,0,5,0,4.2,4.2,.38,10)
  b.drum(0x9c362c,0,5,0,.92,.4,54,10)
  b.drum(pearl,0,59,0,.52,.52,3,8)
  b.drum(gold,0,61,0,.67,1.68,1.11,8)
  b.drum(gold,0,62.1,0,1.68,.71,1.45,8)
  for(const [i,base] of ['#3c51ac','#ff304f','#00d8dd'].entries()){
    const y=[51,39,28][i],scale=1-.14*i,colour=new T.Color(base)
    const length=34*scale, radius=5.1*scale
    b.drum(gold,0,y-.52,0,.82,.82,1.04,8)
    for(const s of sides)b.beam(pearl,[0,y,0],[0,y+s*.78*radius,5.1],.137)
    const first=p.length/3, long=26, around=16
    for(let j=0;j<=long;j++){
      const u=j/long,tail=T.MathUtils.smoothstep(u,.77,1)
      const r=radius*(.75+.33*Math.sin(.39+u*4.8)-.26*u+.58*tail)
      for(let k=0;k<=around;k++){
        const a=k/around*TAU
        const gap=tail*(1-Math.abs(Math.sin(a)))*.13
        p.push(Math.cos(a)*r*(.74-.54*tail),y+Math.sin(a)*r,5.1+length*(u-gap))
        uv.push(u,k/around);colors.push(colour.r,colour.g,colour.b);phase.push(i)
        const v=first+j*(around+1)+k
        if(j<long&&k<around)ids.push(v,v+1,v+around+1,v+1,v+around+2,v+around+1)
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setIndex(ids)
  for(const [key,data,n] of [['position',p,3],['color',colors,3],['uv',uv,2],['phase',phase,1]]){
    geometry.setAttribute(key,new T.Float32BufferAttribute(data,n))
  }
  geometry.computeBoundingSphere()
  geometry.boundingSphere.radius+=9
  const time={value:0}
  const silk=new T.ShaderMaterial({
    uniforms:{time},side:T.DoubleSide,vertexColors:true,
    vertexShader:`
      uniform float time;
      attribute float phase;
      varying vec2 cloth;
      varying vec3 paint;
      void main(){
        float u=uv.x;
        vec3 p=position;
        float wave=2.8*time+phase*1.94-u*7.;
        p.x+=u*(4.6*sin(wave)+2.*cos(1.2*time-phase)+1.8);
        p.y+=u*(2.3*sin(wave*.64)+1.4*sin(wave*1.47)-2.);
        cloth=uv;
        paint=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 cloth;
      varying vec3 paint;
      void main(){
        float u=cloth.x;
        float v=fract(cloth.y*2.+.5)-.5;
        vec3 cream=vec3(1.,.91,.67),ink=vec3(.012,.009,.074),gold=vec3(1.,.53,.04);
        vec3 c=paint;
        if(u<.04)c=cream;
        else if(u<.07)c=gold;
        else if(u<.35){
          vec2 p=vec2((u-.186)*3.6,v);
          float d=length(p);
          if(d<.213)c=cream;
          if(d<.162)c=gold;
          if(d<.124)c=ink;
          if(length(p+vec2(.039,-.056))<.037)c=vec3(1.);
          if(abs(u-.31+v*v*.33)<.016)c=cream;
        }else if(u<.81){
          vec2 g=vec2(9.*u,5.*v);
          float a=fract(g.y)-.5;
          float b=fract(g.x+.5*mod(floor(g.y),2.)+a*a*1.8);
          c=mix(paint*.45,paint,b);
          if(b>.77)c=mix(cream,paint,.37);
          if(abs(v-.02)+abs(u-.42)*1.6<.132)c=gold;
        }else if(fract(v*7.)>.62)c=mix(cream,paint,.22);
        c*=.87+.19*sin(cloth.y*6.283185)+.12*cos(18.*u);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
  city.place(b,42,0,-182)
  const fish=new T.Mesh(geometry,silk)
  fish.position.set(42,0,-182)
  fish.userData.dynamic=true
  city.group.add(fish)
  return t=>{time.value=t}
}

// A low yakatabune, with a curved roof, a line of paper lanterns and
// shoji panels. The boat drifts between the rainbow span and the wharves.
function cruise(city){
  const b=new Section(),lamps=[]
  const cedar=0x75333b,ink=0x152140
  const ring=(w,y,l)=>[[-w,y,-l],[w,y,-l],[w,y,l],[-w,y,l]]
  b.hull(navy,ring(3.8,-1,16),ring(5,2,19))
  b.block(gold,0,2,0,10.1,.29,38.2)
  b.block(cedar,0,2.37,0,10,.61,38)
  b.block(ink,0,4.43,0,7.65,3.91,25.3)
  for(const s of sides){
    const x=s*3.91
    for(let j=-4;j<=4;j++){
      const z=j*2.72
      b.block(j%3?pearl:gold,x,4.41,z,.22,2.82,2.46)
      b.block(cedar,x+s*.15,4.42,z,.18,2.84,.11)
      b.block(cedar,x+s*.11,5.03,z,.13,.15,2.47)
    }
    b.block(cedar,s*4.93,3.05,0,.22,.24,35.9)
    for(let j=-6;j<=6;j++)b.block(cedar,s*4.92,2.8,j*2.9,.21,1.1,.22)
    for(let j=-5;j<=5;j++){
      const z=2.8*j,y=5.27+.03*j*j,x=s*5.35
      b.drum(red,x,y-.86,z,.49,.86,.43,8)
      b.drum(j%2?amber:red,x,y-.43,z,.86,.86,1.06,8)
      b.drum(j%2?pearl:gold,x,y,z,.87,.87,.25,8)
      b.drum(red,x,y+.63,z,.86,.52,.44,8)
      b.drum(ink,x,y+1.07,z,.42,.42,.58,8)
      lamps.push([x,y,z,'#ffa540'])
    }
    const eave=j=>[5.8*s,6.44+.023*j*j,2*j]
    const ridge=j=>[0,8.54+.016*j*j,2*j]
    for(let j=-8;j<8;j++){
      const points=[eave(j),ridge(j),ridge(j+1),eave(j+1)]
      b.face(j%2?0x1a3560:0x284372,...(s>0?points:points.reverse()))
      b.beam(gold,eave(j),eave(j+1),.28)
    }
    b.beam(cedar,eave(-8),ridge(-8),.6)
    b.beam(cedar,eave(8),ridge(8),.6)
  }
  const boat=city.place(b,59,0,-49,0,true)
  boat.name='Lantern cruise'
  boat.userData.waterMirror=true
  lampGlow(boat,lamps,5.55)
  const pet=new Section(),paw=new Section()
  const white='#fff1d4',blush='#ff7860'
  pet.drum(red,0,7.9,0,3.16,3.16,.6,12)
  pet.drum(white,0,8.5,0,2.4,2,3.58,10)
  pet.drum(red,0,11.3,0,2.35,2.35,.71,10)
  pet.block(gold,2.38,11.21,0,.92,1.03,1.05)
  pet.drum(white,0,11.91,0,2.28,3,1.25,12)
  pet.drum(white,0,13.16,0,3,2.86,1.61,12)
  pet.drum(white,0,14.77,0,2.86,1.73,1.24,12)
  for(const s of sides){
    pet.drum(white,0,14.56,1.76*s,1.53,.08,2.85,6)
    pet.drum(blush,1.01,15.03,1.83*s,.81,.01,1.57,6)
    pet.beam(ink,[2.89,13.62,s*.63],[2.93,14,s*.97],.21)
    pet.beam(ink,[2.93,14,s*.97],[2.72,13.63,s*1.45],.21)
    pet.block(blush,2.57,13.05,1.72*s,.2,.25,.68)
    pet.beam(ink,[3.04,13.03,0],[3,12.79,s*.31],.14)
    pet.beam(ink,[3,12.79,s*.31],[2.98,12.99,s*.59],.14)
    for(const y of [-1,1])pet.beam(ink,[2.53,13+y*.18,s*1.62],[2.48,13+y*.49,s*2.65],.09)
  }
  pet.block(blush,3,13.23,0,.28,.32,.47)
  pet.block(ink,2.87,11.03,0,.12,.32,.22)
  pet.block(ink,2.87,11.16,0,.12,.1,.77)
  pet.block(ink,1.95,9.65,-.72,.27,1.23,1.15)
  paw.beam(white,[0,0,0],[.76,2,0],1.2)
  paw.drum(white,.84,1.51,0,.91,.74,1.55,8)
  paw.block(blush,1.72,2.3,0,.19,.77,.87)
  const mascot=city.place(pet,0,0,2,0,true)
  const wave=city.place(paw,.7,10.6,5.18,0,true)
  boat.add(mascot,wave)
  const point=new T.Vector3(59,0,-49)
  return (t,camera=city.camera)=>{
    boat.visible=!camera||point.distanceToSquared(camera.position)<480*480
    if(!boat.visible)return
    boat.position.set(59+Math.sin(.34*t)*3,.08*Math.sin(1.4*t),-49+Math.sin(.19*t)*9)
    boat.rotation.y=-.28+.18*Math.cos(.27*t)
    boat.rotation.z=.018*Math.sin(t)
    wave.rotation.z=-.25+.55*Math.cos(3.2*t)
  }
}

export function tokyoLife(city){
  const cloth=streamers(city),cat=cruise(city)
  return (time,camera)=>{cloth(time);cat(time,camera)}
}
