// What hangs in the night air: steam, sparks, fireworks and the soft edge of
// every lamp. All of it is one additive draw, moved in the vertex shader from the
// time alone. Searchlights are a second one.
//
//   const air=vapour(ctx.group)
//   air.halo([x,y,z],'#ffac36',6)
//   air.steam([x,y,z],{rise:7,size:3,puffs:9,during:[16,2,6]})   // born from second 2 to 6 of every 16
//   air.shell([x,y,z],{color:'#ff4e9c',radius:30,every:7,phase:.3})
//   air.ray([x,y,z],{color:'#ff8ad0',pitch:1.1,yaw:.4,swing:[.2,.4],seconds:16})
//   air.finish(); air.tick(time)
import * as T from './three.mjs'
import { tone } from './city-valley-kit.mjs'
import { rand } from './tracks.mjs'
import { flareValue, glowValue } from './tune.mjs'

const { sin, cos, sqrt, PI } = Math

export function vapour(parent,{name='Night air',seed=88}={}) {
  const at=[],color=[],way=[],life=[],gate=[], rays=[], r=rand(seed), tick={value:0}
  const push=(p,rgb,power,w,l,g)=>{ at.push(...p); color.push(rgb[0]*power,rgb[1]*power,rgb[2]*power); way.push(...w); life.push(...l); gate.push(...g) }
  const air={
    halo(p,c,size=6,power=.85) { push(p,tone(c),power,[0,0,0,0],[1,0,size,size],[0,0,0,3]) },
    steam([x,y,z],{rise=6,spread=1,size=2.6,puffs=8,seconds=3.2,color:c='#ffe6cf',power=.16,drift=[0,0],during}={}) {
      for(let i=0;i<puffs;i++) {
        const u=(r()-.5)*spread,v=(r()-.5)*spread
        push([x+u,y,z+v],tone(c),power,[u*.8+drift[0],rise*(.8+.4*r()),v*.8+drift[1],0],[seconds*(.85+.3*r()),(i+r()*.6)/puffs,size*.35,size*(1+.5*r())],
          during?[during[0],during[1],during[2],0]:[0,0,0,0])
      }
    },
    // Small bright things that fly up and fall: sparks, popped corn, splashes.
    spray([x,y,z],{up=5,out=2,fall=7,size=.5,n=10,seconds=1.2,color:c='#ffc14a',power=1,during}={}) {
      for(let i=0;i<n;i++) {
        const a=r()*PI*2,d=out*sqrt(r())
        push([x,y,z],tone(c),power,[cos(a)*d,up*(.7+.5*r()),sin(a)*d,fall],[seconds*(.8+.4*r()),(i+r())/n,size,size*.4],during?[during[0],during[1],during[2],2]:[0,0,0,2])
      }
    },
    // A rocket that climbs and opens into a ball, a ring or a willow. Every star
    // draws a tail: the same way again, a moment later and fainter.
    shell([x,y,z],{color:c='#ff4e9c',second=c,radius=26,every=8,phase=0,n=70,shape='ball',from=-50,size=5,tail=4}={}) {
      for(let i=0;i<n;i++) {
        const h=1-2*(i+.5)/n, a=i*2.39996, k=sqrt(1-h*h)
        const [dx,dy,dz]=shape==='ring'?[cos(i/n*PI*2),.28*sin(i/n*PI*2),sin(i/n*PI*2)]:[k*cos(a),h,k*sin(a)]
        const far=radius*(shape==='willow'?.75+.25*r():.9+.16*r())
        for(let j=0;j<tail;j++)push([x,y,z],tone(i%3?c:second),1/(1+.9*j),[dx*far,dy*far,dz*far,shape==='willow'?radius*.9:radius*.3],[every,phase,size*(1-.14*j),size*.35],[0,shape==='willow'?3.4:2.6,j*(shape==='willow'?.05:.034),1])
      }
      // The climb: a short streak that ends where the ball opens.
      for(let i=0;i<5;i++)push([x,y+from,z],tone('#ffe9b0'),.7,[0,-from,0,0],[every,phase+(1.15-i*.05)/every,size*(.6-i*.07),size*.2],[0,1.15,0,1.5])
    },
    // A searchlight aimed `pitch` above the horizon towards `yaw`. It sways up to
    // `swing` [up, round] to either side, there and back in `seconds`.
    ray(p,{color:c='#ff8ad0',power=.34,pitch=1.1,yaw=0,swing=[.16,.3],seconds=16,phase=0,length=90,from=.7,to=8}={}) {
      rays.push({p,rgb:tone(c).map(v=>v*power),aim:[pitch,yaw,...swing],beam:[length,from,to,seconds],phase})
    },
    get count() { return at.length/3 },
    finish() {
      if(rays.length)parent.add(searchlights(rays,tick))
      if(!at.length)return null
      const dots=new Uint8Array(32*32*4).fill(255)
      for(let i=0;i<1024;i++)dots[i*4+3]=Math.round(255*Math.max(0,1-Math.hypot(i%32-15.5,Math.floor(i/32)-15.5)/16)**2.5)
      const map=new T.DataTexture(dots,32,32)
      map.magFilter=map.minFilter=T.LinearFilter
      map.needsUpdate=true
      const geometry=new T.BufferGeometry()
      for(const [key,list,n] of [['position',at,3],['color',color,3],['way',way,4],['life',life,4],['gate',gate,4]])geometry.setAttribute(key,new T.Float32BufferAttribute(list,n))
      const material=new T.PointsMaterial({map,size:1,vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending})
      material.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,{tick,airGlow:flareValue,lampGlow:glowValue})
        shader.vertexShader=shader.vertexShader
          .replace('void main() {','attribute vec4 way,life,gate;uniform float tick,lampGlow;varying float vFade;\nvoid main() {')
          .replace('#include <begin_vertex>',`
 float age=fract(tick/life.x+life.y);
 vec3 transformed=position;
 vFade=1.;
 if(gate.w<.5){                 // steam: slows as it climbs, and curls
  transformed+=way.xyz*(1.-(1.-age)*(1.-age))+vec3(sin(age*5.+life.y*40.),0.,cos(age*4.+life.y*70.))*life.w*.3*age;
  vFade=smoothstep(0.,.2,age)*pow(1.-age,1.3);
 }else if(gate.w<1.25){         // a shell opens fast and hangs; while its stars lie on top of each other they hold back
  age=age*life.x/gate.y-gate.z;
  vFade=0.;
  if(age>0.&&age<1.){
   transformed+=way.xyz*(1.-exp(-3.6*age))*1.03-vec3(0.,way.w*age*age,0.);
   vFade=pow(1.-age,1.1)*(1.-.62*exp(-9.*age))*(.4+.6*lampGlow);
  }
 }else if(gate.w<1.75){         // its rocket on the way up
  age=age*life.x/gate.y;
  if(age<1.)transformed+=way.xyz*(1.-(1.-age)*(1.-age));
  vFade=age<1.?smoothstep(0.,.1,age):0.;
 }else if(gate.w<2.5){          // sparks and splashes
  transformed+=way.xyz*age-vec3(0.,way.w*age*age,0.);
  vFade=smoothstep(0.,.06,age)*(1.-age*age);
 }else{                         // a halo steps back where the renderer draws bloom itself
  vFade=1./(.3+.7*lampGlow*lampGlow);
 }
 // Some of it is only born during a part of a longer act.
 if(gate.x>0.&&gate.w<2.5&&(gate.w<.5||gate.w>1.75)){float born=mod(tick-age*life.x,gate.x);vFade*=step(gate.y,born)*step(born,gate.z);}
 float girth=mix(life.z,life.w,gate.w>2.5?0.:age);`)
          .replace('gl_PointSize = size;','if(gate.w<2.5)vFade*=exp(-dot(mvPosition.xyz,mvPosition.xyz)*3.2e-6);\n gl_PointSize = vFade>.002?girth:0.;')
        shader.fragmentShader=shader.fragmentShader
          .replace('void main() {','varying float vFade;uniform float airGlow;\nvoid main() {')
          .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a*=vFade;diffuseColor.rgb*=airGlow;')
      }
      material.customProgramCacheKey=()=>'valley-air'
      const points=new T.Points(geometry,material)
      points.name=name
      points.frustumCulled=false
      points.userData.dynamic=true
      parent.add(points)
      return points
    },
    tick(time) { tick.value=time }
  }
  return air
}

// Every beam is one flat strip that always turns its broad side to the lens. All
// four corners start at the lamp, and the shader pulls the strip out from there.
function searchlights(rays,tick) {
  const xyz=[],rgb=[],aim=[],beam=[],corner=[],ids=[]
  rays.forEach((ray,i)=>{
    for(const [side,along] of [[-1,0],[1,0],[1,1],[-1,1]]) {
      xyz.push(...ray.p); rgb.push(...ray.rgb); aim.push(...ray.aim); beam.push(...ray.beam); corner.push(side,along,ray.phase)
    }
    ids.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)
  })
  const geometry=new T.BufferGeometry().setIndex(ids)
  for(const [key,list,n] of [['position',xyz,3],['color',rgb,3],['aim',aim,4],['beam',beam,4],['corner',corner,3]])geometry.setAttribute(key,new T.Float32BufferAttribute(list,n))
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true})
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{tick,airGlow:flareValue})
    shader.vertexShader=shader.vertexShader
      .replace('void main() {','attribute vec4 aim,beam;attribute vec3 corner;uniform float tick;varying vec3 vRay;varying float vHaze;\nvoid main() {')
      .replace('#include <project_vertex>',`
 float sway=6.28318*(tick/beam.w+corner.z);
 float pitch=aim.x+aim.z*sin(sway),turn=aim.y+aim.w*sin(sway*.73+1.3);
 vec4 low=modelViewMatrix*vec4(position,1.),high=modelViewMatrix*vec4(position+beam.x*vec3(cos(pitch)*sin(turn),sin(pitch),cos(pitch)*cos(turn)),1.);
 vec4 mvPosition=mix(low,high,corner.y);
 float girth=mix(beam.y,beam.z,corner.y);
 mvPosition.xyz+=normalize(cross(high.xyz-low.xyz,mvPosition.xyz)+1e-5)*corner.x*girth;
 vRay=vec3(corner.x*girth,girth,corner.y);
 vHaze=exp(-dot(low.xyz,low.xyz)*3.2e-6);
 gl_Position=projectionMatrix*mvPosition;`)
    shader.fragmentShader=shader.fragmentShader
      .replace('void main() {','varying vec3 vRay;varying float vHaze;uniform float airGlow;\nvoid main() {')
      .replace('#include <color_fragment>',`#include <color_fragment>
 float side=1.-min(1.,abs(vRay.x)/vRay.y),out_=1.-vRay.z;
 diffuseColor.a*=side*side*(3.-2.*side)*out_*sqrt(out_)*vHaze;diffuseColor.rgb*=airGlow;`)
  }
  material.customProgramCacheKey=()=>'valley-rays'
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Searchlights'
  mesh.frustumCulled=false
  mesh.userData.dynamic=true
  return mesh
}
