import {Section, sides} from './city-geometry.mjs'
import {bayLife} from './city-sf-life.mjs'
import {land} from './city-sf-land.mjs'
import {ridge} from './city-sf-ridge.mjs'
import {civic} from './city-sf-civic.mjs'
import {skyline} from './city-sf-skyline.mjs'
import {bells} from './city-sf-bell.mjs'
import {neighbourhoods} from './city-sf-park.mjs'
import {harbor} from './city-sf-harbor.mjs'
import {BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, DoubleSide} from './three.mjs'

const orange=0xdf4325, shade=0x9b3132, lip=0xff6936, amber='#ffdb82'

// The towers get narrower by one shoulder at every beam. Highlight the
// flutes and stepped haunches even on the side away from the rising sun.
function portal(b,z) {
  b.block(0x6a5461,0,3,z,56,7,21)
  b.block(0xb98466,0,7,z,52,2.1,18)
  for(const sign of sides){
    const x=sign*20
    b.block(0xc79772,x,10,z,13,5,15)
    const levels=[10,28,63,86,103,117,125]
    for(let i=0;i<levels.length-1;i++){
      const y=levels[i],h=levels[i+1]-y,w=8-i*.64
      b.block(orange,x,y+h/2,z,w,h,w*1.22)
      for(const face of sides){
        const f=z+face*w*.61
        b.block(shade,x,y+h/2,f,w*.58,h,.34)
        for(const k of sides)b.block(lip,x+k*w*.36,y+h/2,f,w*.153,h,.55)
        b.block(lip,x+face*w/2,y+h/2,z,.32,h,w*.46)
      }
    }
    b.block(orange,x,125,z,6.2,2.9,7.4)
    b.block(amber,x,126.6,z,1.42,.62,1.58)
    b.block(0x9d2d2d,x,128,z,.3,3.5,.3)
    b.block('#ff5730',x,130,z,.69,.8,.69)
  }
  for(const [y,h,w] of [[26,6,7],[63,4.1,6.7],[86,3.8,6.1],[103,3.4,5.4],[117,3.1,4.9]]){
    b.block(shade,0,y,z,35.6,h,w)
    for(const k of sides){
      b.block(orange,0,y+k*h*.38,z,36,h*.27,w+.55)
      b.block(lip,0,y+h*.55,z+k*w*.5,35,.35,.71)
      for(let i=0;i<3;i++){
        b.block(orange,k*(15.17+i),y-h*.46-i*.97,z,5.4-i*1.45,1.9,w+.15)
      }
    }
  }
}

function suspension(city){
  const b=new Section()
  for(const z of [-69,-313])portal(b,z)
  // Two catenaries, each with its own outer anchorage runs.
  b.block(shade,0,29.3,-192,37.85,3.44,416)
  for(const sign of sides){
    const x=sign*19.8
    for(const z of [-405,22]){
      b.block(0x885049,x,16,z,6.6,33,15)
      b.block(0xcd7550,x,32,z,6.94,3.2,16.3)
      b.block(lip,x,35.4,z,4.23,5.8,8.2)
      b.block(amber,x,38.47,z,3.63,.6,7.64)
    }
    b.block(orange,sign*18,30,-191,1.45,5.4,422)
    b.block(shade,sign*19.05,30,-191,.39,4.4,422)
    b.block(lip,sign*19.34,29.9,-191,.4,.3,422)
    b.block(orange,sign*18.4,33.1,-191,4.18,1.46,422)
    b.block(lip,sign*18.1,34.38,-191,.64,1.2,422)
    for(let z=-395;z<=15;z+=10){
      b.beam(orange,[sign*19.27,28,z],[sign*19.27,32,z+5],.59)
      b.beam(orange,[sign*19.27,32,z+5],[sign*19.27,28,z+10],.59)
    }
    for(const [start,end,n,y] of [
      [23,-69,12,t=>33+91*t*t],
      [-69,-313,36,t=>43+81*(2*t-1)**2],
      [-313,-407,12,t=>33+91*(t-1)**2]
    ]){
      let previous
      for(let i=0;i<=n;i++){
        const t=i/n,z=start+t*(end-start),h=y(t),p=[x,h,z]
        if(previous)b.beam(orange,previous,p,1.37)
        if(i&&i!==n){
          b.beam(orange,[x,32,z],p,.44)
          b.beam(orange,[x,32,z],[sign*18,29,z],.65)
          b.block(lip,x,h,z,1.66,1.43,.89)
          if(i%3===0)b.block(amber,x,h+1,z,.73,.64,.6)
        }
        previous=p
      }
    }
    for(let z=-391;z<20;z+=22){
      b.block(orange,sign*18.1,37.9,z,.31,8.3,.36)
      b.block(lip,sign*17.89,41.87,z,.86,.7,.76)
      b.block(amber,sign*17.6,41.78,z,.51,1.26,.56)
      b.block(amber,sign*18.11,34.99,z,.42,.45,4)
    }
  }
  city.place(b,0,0,0).name='International orange'
}

// Low ribbons of morning marine layer. Baked vertex opacity falls to
// zero at both shores of each ribbon. No texture sampling or screen pass.
function mist(city){
  const positions=[],rgba=[],index=[]
  const rows=[[98,-187,246,91,10],[-129,-307,284,120,15],[-90,76,271,54,12]]
  for(const [x,z,width,depth,h] of rows){
    const n=32,base=positions.length/3
    for(let i=0;i<=n;i++){
      const u=i/n,fall=Math.sin(Math.PI*u)
      for(let j=0;j<7;j++){
        const v=(j-3)/3,rim=1-v*v,alpha=rim*fall
        const crest=Math.sin(25*u+v)+.7*Math.cos(56*u+5*v)
        const y=h*(.5+.64*alpha)+1.95*crest
        positions.push(x+(2*u-1)*width,y,z+depth*v+16*Math.sin(32*u)+14*Math.cos(23*u+v))
        rgba.push(.91,.83,.95,Math.min(.88,.92*alpha))
        const a=base+i*7+j
        if(i&&j)index.push(a,a-1,a-8,a,a-8,a-7)
      }
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new Float32BufferAttribute(rgba,4))
  geo.setIndex(index)
  const layer=new Mesh(geo,new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true}))
  layer.userData.dynamic=true
  layer.name='Morning banks'
  city.group.add(layer)
  return t=>{layer.position.x=13*Math.sin(t*.135);layer.position.y=.6*Math.sin(t*.34)}
}

export function sf(city){
  const level=land(city)
  ridge(city,level)
  civic(city)
  skyline(city)
  neighbourhoods(city,level)
  suspension(city)
  bayLife(city)
  harbor(city)
  const fog=mist(city),cars=bells(city)
  return (t,dt,trigger)=>{fog(t);cars(t,trigger)}
}
